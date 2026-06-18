import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const ROOT_DIR = process.cwd();
const REPORT_ROOT = join(ROOT_DIR, ".maintenance", "reports");

function timestamp() {
  return new Date().toISOString().replace(/[:.]/g, "-");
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

function runCommand(name, command, args, options = {}) {
  return new Promise((resolve) => {
    const startedAt = Date.now();
    const spawnedCommand = commandForSpawn(command, args);
    const child = spawn(spawnedCommand.command, spawnedCommand.args, {
      cwd: ROOT_DIR,
      env: {
        ...process.env,
        AI_VIDEO_MOCK_MODE: process.env.AI_VIDEO_MOCK_MODE || "true",
      },
      windowsHide: true,
    });
    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("close", (code) => {
      resolve({
        args,
        code,
        command,
        durationMs: Date.now() - startedAt,
        name,
        ok: code === 0 || options.allowFailure,
        stderr,
        stdout,
      });
    });
  });
}

function fenced(value) {
  const trimmed = value.trim();
  return trimmed.length > 0 ? `\n\`\`\`txt\n${trimmed}\n\`\`\`\n` : "\n_No output._\n";
}

function renderCommandResult(result) {
  const status = result.code === 0 ? "PASS" : result.ok ? "WARN" : "FAIL";

  return `## ${result.name}

- Status: ${status}
- Exit code: ${result.code}
- Duration: ${(result.durationMs / 1000).toFixed(1)}s
- Command: \`${[result.command, ...result.args].join(" ")}\`

### stdout
${fenced(result.stdout)}

### stderr
${fenced(result.stderr)}
`;
}

async function main() {
  const runId = `weekly-${timestamp()}`;
  const reportDir = join(REPORT_ROOT, runId);
  const uiReportDir = join(reportDir, "ui");

  await mkdir(reportDir, { recursive: true });

  const commands = [
    ["Lint", npmCommand(), ["run", "lint"]],
    ["Build", npmCommand(), ["run", "build"]],
    ["Dependency freshness", npmCommand(), ["outdated", "--long"], { allowFailure: true }],
    ["Security audit", npmCommand(), ["audit"], { allowFailure: true }],
    [
      "UI/UX browser audit",
      process.execPath,
      [join("scripts", "ui-ux-audit.mjs"), "--report-dir", uiReportDir],
    ],
  ];
  const results = [];

  for (const [name, command, args, options] of commands) {
    console.log(`Running ${name}...`);
    results.push(await runCommand(name, command, args, options));
  }

  const blockingFailures = results.filter((result) => !result.ok);
  const report = `# Weekly Maintenance Report

- Created: ${new Date().toISOString()}
- Status: ${blockingFailures.length === 0 ? "PASS" : "FAIL"}
- UI report: ${uiReportDir}

${results.map(renderCommandResult).join("\n")}
`;

  await writeFile(join(reportDir, "report.md"), report);
  await writeFile(join(reportDir, "summary.json"), JSON.stringify(results, null, 2));

  console.log(`Weekly maintenance report: ${join(reportDir, "report.md")}`);

  if (blockingFailures.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
