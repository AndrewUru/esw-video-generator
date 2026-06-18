import { spawn } from "node:child_process";
import { createWriteStream, existsSync } from "node:fs";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createServer } from "node:net";

const ROOT_DIR = process.cwd();
const DEFAULT_URL = "http://localhost:3000";
const REPORTS_DIR = join(ROOT_DIR, ".maintenance", "reports");
const BENIGN_CONSOLE_PATTERNS = [
  "Download the React DevTools",
  "[HMR]",
  "[Fast Refresh]",
];

function timestamp() {
  return new Date().toISOString().replace(/[:.]/g, "-");
}

function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    url: process.env.AUDIT_URL || DEFAULT_URL,
    reportDir: join(REPORTS_DIR, `ui-audit-${timestamp()}`),
    keepBrowser: false,
  };

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];

    if (arg === "--url" && args[index + 1]) {
      options.url = args[index + 1];
      index += 1;
      continue;
    }

    if (arg === "--report-dir" && args[index + 1]) {
      options.reportDir = resolve(args[index + 1]);
      index += 1;
      continue;
    }

    if (arg === "--keep-browser") {
      options.keepBrowser = true;
    }
  }

  return options;
}

async function isReachable(url) {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1400);
    const response = await fetch(url, {
      cache: "no-store",
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response.ok || response.status < 500;
  } catch {
    return false;
  }
}

async function waitForUrl(url, timeoutMs = 60000) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < timeoutMs) {
    if (await isReachable(url)) {
      return;
    }

    await new Promise((resolvePromise) => setTimeout(resolvePromise, 600));
  }

  throw new Error(`Timed out waiting for ${url}`);
}

function npmCommand() {
  return "npm";
}

function quoteWindowsArg(value) {
  if (/^[a-zA-Z0-9_./:=\\-]+$/.test(value)) {
    return value;
  }

  return `"${value.replace(/(["^&|<>])/g, "^$1")}"`;
}

function commandForSpawn(command, args) {
  if (process.platform !== "win32" || command !== "npm") {
    return { args, command };
  }

  return {
    args: ["/d", "/s", "/c", [command, ...args].map(quoteWindowsArg).join(" ")],
    command: process.env.ComSpec || "cmd.exe",
  };
}

function stopProcessTree(childProcess) {
  if (!childProcess || childProcess.killed) {
    return;
  }

  if (process.platform === "win32") {
    spawn("taskkill", ["/pid", String(childProcess.pid), "/T", "/F"], {
      stdio: "ignore",
    });
    return;
  }

  childProcess.kill("SIGTERM");
}

async function ensureDevServer(baseUrl, reportDir) {
  if (await isReachable(baseUrl)) {
    return null;
  }

  const stdout = createWriteStream(join(reportDir, "dev-server.out.log"));
  const stderr = createWriteStream(join(reportDir, "dev-server.err.log"));
  const devCommand = commandForSpawn(npmCommand(), ["run", "dev"]);
  const child = spawn(devCommand.command, devCommand.args, {
    cwd: ROOT_DIR,
    env: {
      ...process.env,
      AI_VIDEO_MOCK_MODE: process.env.AI_VIDEO_MOCK_MODE || "true",
    },
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  });

  child.stdout.pipe(stdout);
  child.stderr.pipe(stderr);
  await waitForUrl(baseUrl);

  return child;
}

function chromeCandidates() {
  const candidates = [];

  if (process.env.CHROME_PATH) {
    candidates.push(process.env.CHROME_PATH);
  }

  if (process.platform === "win32") {
    const programFiles = process.env.ProgramFiles;
    const programFilesX86 = process.env["ProgramFiles(x86)"];
    const localAppData = process.env.LOCALAPPDATA;

    if (programFiles) {
      candidates.push(join(programFiles, "Google", "Chrome", "Application", "chrome.exe"));
    }

    if (programFilesX86) {
      candidates.push(join(programFilesX86, "Google", "Chrome", "Application", "chrome.exe"));
    }

    if (localAppData) {
      candidates.push(join(localAppData, "Google", "Chrome", "Application", "chrome.exe"));
    }
  } else if (process.platform === "darwin") {
    candidates.push(
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      "/Applications/Chromium.app/Contents/MacOS/Chromium",
    );
  } else {
    candidates.push(
      "/usr/bin/google-chrome-stable",
      "/usr/bin/google-chrome",
      "/usr/bin/chromium-browser",
      "/usr/bin/chromium",
    );
  }

  return candidates;
}

function findChrome() {
  const chromePath = chromeCandidates().find((candidate) => existsSync(candidate));

  if (!chromePath) {
    throw new Error(
      "Chrome was not found. Set CHROME_PATH to a Chrome or Chromium executable.",
    );
  }

  return chromePath;
}

async function freePort() {
  return new Promise((resolvePromise, reject) => {
    const server = createServer();

    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      server.close(() => {
        if (typeof address === "object" && address?.port) {
          resolvePromise(address.port);
          return;
        }

        reject(new Error("Could not allocate a free port"));
      });
    });
  });
}

async function launchChrome(baseUrl) {
  const chromePath = findChrome();
  const port = await freePort();
  const userDataDir = join(tmpdir(), `esw-ui-audit-${Date.now()}`);
  const child = spawn(chromePath, [
    "--headless=new",
    "--disable-gpu",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDataDir}`,
    "--no-first-run",
    "--no-default-browser-check",
    baseUrl,
  ], {
    stdio: "ignore",
  });

  await waitForUrl(`http://127.0.0.1:${port}/json/list`, 30000);

  return {
    child,
    port,
    userDataDir,
  };
}

async function connectToPage(port) {
  if (typeof WebSocket === "undefined") {
    throw new Error("This audit requires Node.js with a global WebSocket.");
  }

  const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then((response) =>
    response.json(),
  );
  const pageTarget = targets.find((target) => target.type === "page") ?? targets[0];

  if (!pageTarget?.webSocketDebuggerUrl) {
    throw new Error("Chrome DevTools page target was not available.");
  }

  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  const pending = new Map();
  const consoleMessages = [];
  let messageId = 0;

  ws.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);

    if (message.id && pending.has(message.id)) {
      pending.get(message.id)(message);
      pending.delete(message.id);
      return;
    }

    if (message.method === "Runtime.consoleAPICalled") {
      consoleMessages.push({
        type: message.params.type,
        text: message.params.args
          .map((arg) => arg.value ?? arg.description ?? "")
          .join(" "),
      });
    }

    if (message.method === "Log.entryAdded") {
      consoleMessages.push({
        type: message.params.entry.level,
        text: message.params.entry.text,
      });
    }
  });

  await new Promise((resolvePromise, reject) => {
    ws.addEventListener("open", resolvePromise, { once: true });
    ws.addEventListener("error", reject, { once: true });
  });

  function send(method, params = {}) {
    const id = ++messageId;
    ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolvePromise) => pending.set(id, resolvePromise));
  }

  async function evaluate(expression) {
    const result = await send("Runtime.evaluate", {
      awaitPromise: true,
      expression,
      returnByValue: true,
    });

    if (result.result?.exceptionDetails) {
      throw new Error(result.result.exceptionDetails.text || "Evaluation failed");
    }

    return result.result?.result?.value;
  }

  return {
    close: () => ws.close(),
    consoleMessages,
    evaluate,
    send,
  };
}

const probeExpression = `(() => {
  const doc = document.documentElement;
  const body = document.body;
  const canvases = [...document.querySelectorAll("canvas")];
  const canvasPixels = canvases.map((canvas) => {
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");

    if (!gl) {
      return { hasContext: false };
    }

    const width = gl.drawingBufferWidth;
    const height = gl.drawingBufferHeight;
    const pixels = new Uint8Array(width * height * 4);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);

    let nonBlank = 0;
    let samples = 0;
    const step = Math.max(4, Math.floor(pixels.length / 2400 / 4) * 4);

    for (let index = 0; index < pixels.length; index += step) {
      samples += 1;

      if (
        pixels[index] > 3 ||
        pixels[index + 1] > 3 ||
        pixels[index + 2] > 3 ||
        pixels[index + 3] > 3
      ) {
        nonBlank += 1;
      }
    }

    const rect = canvas.getBoundingClientRect();

    return {
      hasContext: true,
      height,
      nonBlank,
      ratio: samples ? nonBlank / samples : 0,
      rect: {
        height: rect.height,
        left: rect.left,
        top: rect.top,
        width: rect.width,
      },
      samples,
      width,
    };
  });
  const overflowingControls = [...document.querySelectorAll("button, [role='tab'], select, input, textarea")]
    .filter((element) => element.clientWidth > 0 && element.scrollWidth > element.clientWidth + 2)
    .slice(0, 12)
    .map((element) => ({
      tag: element.tagName.toLowerCase(),
      text: (element.textContent || element.getAttribute("aria-label") || element.id || "").trim().slice(0, 80),
      clientWidth: element.clientWidth,
      scrollWidth: element.scrollWidth,
    }));

  return {
    canvasCount: canvases.length,
    canvasPixels,
    hasHorizontalOverflow: doc.scrollWidth > doc.clientWidth || body.scrollWidth > body.clientWidth,
    overflowingControls,
    page: {
      bodyClientWidth: body.clientWidth,
      bodyScrollWidth: body.scrollWidth,
      docClientWidth: doc.clientWidth,
      docScrollWidth: doc.scrollWidth,
      text: body.innerText.slice(0, 1000),
    },
  };
})()`;

function seedHistoryExpression() {
  const now = new Date().toISOString();

  return `(() => {
    localStorage.setItem("esw-ai-video-history-v1", JSON.stringify([
      {
        id: "audit-processing",
        providerJobId: "audit-processing",
        mode: "text-to-video",
        prompt: "Video vertical de producto premium con camara lenta, luz limpia y transiciones fluidas.",
        model: "sora-2",
        status: "in_progress",
        progress: 58,
        size: "720x1280",
        aspectRatio: "9:16",
        seconds: "8",
        createdAt: "${now}",
        updatedAt: "${now}",
        favorite: true,
        mockMode: false,
        objective: "Auditar estado de carga",
        tags: ["ui", "threejs", "motion"]
      },
      {
        id: "audit-completed",
        providerJobId: "audit-completed",
        mode: "text-to-video",
        prompt: "Escena de equipo creativo revisando una campana digital con metricas y ritmo editorial.",
        model: "sora-2-pro",
        status: "completed",
        progress: 100,
        size: "1280x720",
        aspectRatio: "16:9",
        seconds: "4",
        createdAt: "${now}",
        updatedAt: "${now}",
        completedAt: "${now}",
        outputUrl: "",
        favorite: false,
        mockMode: false,
        objective: "Auditar tarjetas de historial",
        tags: ["historial", "demo"]
      }
    ]));
    return true;
  })()`;
}

async function captureScreenshot(session, reportDir, fileName) {
  const shot = await session.send("Page.captureScreenshot", {
    format: "png",
    fromSurface: true,
  });
  const outputPath = join(reportDir, fileName);
  await writeFile(outputPath, Buffer.from(shot.result.data, "base64"));
  return outputPath;
}

async function runAudit(options) {
  await mkdir(options.reportDir, { recursive: true });
  const startedDevServer = await ensureDevServer(options.url, options.reportDir);
  let chrome = null;
  let session = null;

  try {
    chrome = await launchChrome(options.url);
    session = await connectToPage(chrome.port);
    await session.send("Runtime.enable");
    await session.send("Log.enable");
    await session.send("Page.enable");
    await session.send("Emulation.setEmulatedMedia", { features: [] });

    await session.send("Emulation.setDeviceMetricsOverride", {
      deviceScaleFactor: 1,
      height: 768,
      mobile: false,
      width: 1365,
    });
    await session.send("Page.navigate", { url: options.url });
    await new Promise((resolvePromise) => setTimeout(resolvePromise, 2600));
    const desktopEmpty = await session.evaluate(probeExpression);
    await captureScreenshot(session, options.reportDir, "desktop-empty.png");

    await session.evaluate(seedHistoryExpression());
    await session.send("Page.reload", { ignoreCache: true });
    await new Promise((resolvePromise) => setTimeout(resolvePromise, 2400));
    await session.evaluate(`(() => {
      document.querySelector("article button")?.click();
      return true;
    })()`);
    await new Promise((resolvePromise) => setTimeout(resolvePromise, 700));
    const desktopProcessing = await session.evaluate(probeExpression);
    await captureScreenshot(session, options.reportDir, "desktop-processing.png");

    await session.send("Emulation.setDeviceMetricsOverride", {
      deviceScaleFactor: 2,
      height: 844,
      mobile: true,
      width: 390,
    });
    await session.send("Page.reload", { ignoreCache: true });
    await new Promise((resolvePromise) => setTimeout(resolvePromise, 2400));
    await session.evaluate(`(() => {
      const historyTab = [...document.querySelectorAll("[role='tab']")]
        .find((tab) => tab.textContent.includes("Historial"));
      historyTab?.click();
      return Boolean(historyTab);
    })()`);
    await new Promise((resolvePromise) => setTimeout(resolvePromise, 400));
    await session.evaluate(`(() => {
      document.querySelector("article button")?.click();
      return true;
    })()`);
    await new Promise((resolvePromise) => setTimeout(resolvePromise, 700));
    const mobileResult = await session.evaluate(probeExpression);
    await captureScreenshot(session, options.reportDir, "mobile-result.png");

    const seriousConsoleMessages = session.consoleMessages.filter((message) => {
      if (!["error", "warning"].includes(message.type)) {
        return false;
      }

      return !BENIGN_CONSOLE_PATTERNS.some((pattern) =>
        message.text.includes(pattern),
      );
    });

    const states = {
      desktopEmpty,
      desktopProcessing,
      mobileResult,
    };
    const allCanvasSamples = Object.values(states).flatMap((state) =>
      state.canvasPixels ?? [],
    );
    const blankCanvasCount = allCanvasSamples.filter(
      (sample) => sample.hasContext && sample.nonBlank === 0,
    ).length;
    const hasPageOverflow = Object.values(states).some(
      (state) => state.hasHorizontalOverflow,
    );
    const hasCanvas = allCanvasSamples.some(
      (sample) => sample.hasContext && sample.nonBlank > 0,
    );
    const failedChecks = [
      hasPageOverflow ? "Horizontal page overflow detected." : null,
      !hasCanvas ? "No visible WebGL canvas content was detected." : null,
      blankCanvasCount > 0 ? `${blankCanvasCount} canvas checks were blank.` : null,
      seriousConsoleMessages.some((message) => message.type === "error")
        ? "Browser console errors detected."
        : null,
    ].filter(Boolean);
    const warningChecks = [
      seriousConsoleMessages.some((message) => message.type === "warning")
        ? "Browser console warnings detected."
        : null,
      Object.values(states).some((state) => state.overflowingControls.length > 0)
        ? "Some controls have internal text overflow."
        : null,
    ].filter(Boolean);
    const status = failedChecks.length > 0 ? "fail" : warningChecks.length > 0 ? "warn" : "pass";
    const summary = {
      createdAt: new Date().toISOString(),
      failedChecks,
      options,
      seriousConsoleMessages,
      states,
      status,
      warningChecks,
    };
    const report = renderReport(summary);

    await writeFile(
      join(options.reportDir, "summary.json"),
      JSON.stringify(summary, null, 2),
    );
    await writeFile(join(options.reportDir, "report.md"), report);

    if (status === "fail") {
      process.exitCode = 1;
    }

    console.log(`UI audit ${status}: ${join(options.reportDir, "report.md")}`);
  } finally {
    session?.close();

    if (chrome) {
      stopProcessTree(chrome.child);

      if (!options.keepBrowser) {
        await rm(chrome.userDataDir, {
          force: true,
          recursive: true,
        }).catch(() => undefined);
      }
    }

    if (startedDevServer) {
      stopProcessTree(startedDevServer);
    }
  }
}

function renderState(name, state) {
  const canvasRows = state.canvasPixels
    .map((sample, index) => {
      if (!sample.hasContext) {
        return `- Canvas ${index + 1}: no WebGL context`;
      }

      return `- Canvas ${index + 1}: ${sample.nonBlank}/${sample.samples} non-blank samples (${(sample.ratio * 100).toFixed(1)}%)`;
    })
    .join("\n");
  const overflowRows =
    state.overflowingControls.length === 0
      ? "- No control text overflow found."
      : state.overflowingControls
          .map(
            (item) =>
              `- ${item.tag} "${item.text}": ${item.scrollWidth}px content in ${item.clientWidth}px box`,
          )
          .join("\n");

  return `### ${name}

- Horizontal overflow: ${state.hasHorizontalOverflow ? "yes" : "no"}
- Document width: ${state.page.docClientWidth}px client / ${state.page.docScrollWidth}px scroll
- Canvas count: ${state.canvasCount}

${canvasRows || "- No canvas found."}

${overflowRows}
`;
}

function renderReport(summary) {
  const statusLabel = summary.status.toUpperCase();
  const failures = summary.failedChecks.length
    ? summary.failedChecks.map((item) => `- ${item}`).join("\n")
    : "- None";
  const warnings = summary.warningChecks.length
    ? summary.warningChecks.map((item) => `- ${item}`).join("\n")
    : "- None";
  const consoleRows = summary.seriousConsoleMessages.length
    ? summary.seriousConsoleMessages
        .map((message) => `- ${message.type}: ${message.text}`)
        .join("\n")
    : "- None";

  return `# UI/UX Audit Report

- Status: ${statusLabel}
- Created: ${summary.createdAt}
- URL: ${summary.options.url}

## Screenshots

- desktop-empty.png
- desktop-processing.png
- mobile-result.png

## Failed Checks

${failures}

## Warnings

${warnings}

## Browser Console

${consoleRows}

## Viewports

${renderState("Desktop empty state", summary.states.desktopEmpty)}

${renderState("Desktop processing state", summary.states.desktopProcessing)}

${renderState("Mobile result state", summary.states.mobileResult)}
`;
}

runAudit(parseArgs()).catch(async (error) => {
  console.error(error);
  process.exitCode = 1;
});
