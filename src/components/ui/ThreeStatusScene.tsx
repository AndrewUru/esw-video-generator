"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { cx } from "@/lib/classnames";

type ThreeStatusVariant = "idle" | "processing" | "failed";

interface ThreeStatusSceneProps {
  variant?: ThreeStatusVariant;
  density?: "compact" | "wide";
  className?: string;
}

const STATUS_CONFIG = {
  idle: {
    accent: 0x67e8f9,
    core: 0xbef264,
    emissive: 0x365314,
    particle: 0xfafafa,
    speed: 0.62,
  },
  processing: {
    accent: 0x38bdf8,
    core: 0xa3e635,
    emissive: 0x4d7c0f,
    particle: 0xd9f99d,
    speed: 1.1,
  },
  failed: {
    accent: 0xfbbf24,
    core: 0xf87171,
    emissive: 0x7f1d1d,
    particle: 0xffedd5,
    speed: 0.48,
  },
} as const;

function createParticlePositions(count: number, radius: number): Float32Array {
  const positions = new Float32Array(count * 3);

  for (let index = 0; index < count; index += 1) {
    const angle = index * 2.399963229728653;
    const y = 1 - (index / Math.max(count - 1, 1)) * 2;
    const spread = Math.sqrt(Math.max(0, 1 - y * y));
    const jitter = 0.88 + ((index % 9) / 9) * 0.2;

    positions[index * 3] = Math.cos(angle) * spread * radius * jitter;
    positions[index * 3 + 1] = y * radius * 0.7;
    positions[index * 3 + 2] = Math.sin(angle) * spread * radius * jitter;
  }

  return positions;
}

export function ThreeStatusScene({
  variant = "idle",
  density = "wide",
  className,
}: ThreeStatusSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const containerElement = container;
    const config = STATUS_CONFIG[variant];
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
      preserveDrawingBuffer: true,
    });
    const group = new THREE.Group();
    const disposables: Array<{ dispose: () => void }> = [];
    let animationFrame = 0;

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.setAttribute("aria-hidden", "true");
    renderer.domElement.style.display = "block";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.width = "100%";
    containerElement.appendChild(renderer.domElement);

    camera.position.set(0, 0, 7.2);
    scene.add(new THREE.AmbientLight(0xffffff, 0.56));

    const keyLight = new THREE.PointLight(config.core, 3.4, 10);
    keyLight.position.set(2.7, 2.4, 4);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(config.accent, 2.2, 10);
    rimLight.position.set(-3.2, -1.4, 3.4);
    scene.add(rimLight);

    scene.add(group);

    const frameGeometry = new THREE.PlaneGeometry(3.35, 1.88);
    const frameEdges = new THREE.EdgesGeometry(frameGeometry);
    const frameMaterials = [0.2, 0.13, 0.08].map(
      (opacity) =>
        new THREE.LineBasicMaterial({
          color: config.accent,
          transparent: true,
          opacity,
        }),
    );
    disposables.push(frameGeometry, frameEdges, ...frameMaterials);

    frameMaterials.forEach((material, index) => {
      const frame = new THREE.LineSegments(frameEdges, material);
      frame.position.set((index - 1) * 0.18, (1 - index) * 0.08, -0.8 - index * 0.34);
      frame.rotation.set(0.08 * (index - 1), -0.18 + index * 0.16, 0.04);
      group.add(frame);
    });

    const coreGeometry = new THREE.IcosahedronGeometry(0.94, 1);
    const coreMaterial = new THREE.MeshStandardMaterial({
      color: config.core,
      emissive: config.emissive,
      emissiveIntensity: 0.5,
      metalness: 0.42,
      roughness: 0.28,
      transparent: true,
      opacity: 0.9,
    });
    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    group.add(core);
    disposables.push(coreGeometry, coreMaterial);

    const wireGeometry = new THREE.WireframeGeometry(coreGeometry);
    const wireMaterial = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.28,
    });
    const wire = new THREE.LineSegments(wireGeometry, wireMaterial);
    wire.scale.setScalar(1.012);
    core.add(wire);
    disposables.push(wireGeometry, wireMaterial);

    const ringGeometry = new THREE.TorusGeometry(1.56, 0.01, 8, 128);
    const ringMaterials = [
      new THREE.MeshBasicMaterial({
        color: config.accent,
        transparent: true,
        opacity: 0.52,
      }),
      new THREE.MeshBasicMaterial({
        color: config.core,
        transparent: true,
        opacity: 0.34,
      }),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.16,
      }),
    ];
    const rings = ringMaterials.map((material, index) => {
      const ring = new THREE.Mesh(ringGeometry, material);
      ring.rotation.set(
        Math.PI / 2 + index * 0.72,
        index * 0.62,
        Math.PI / 7 + index * 0.3,
      );
      group.add(ring);
      return ring;
    });
    disposables.push(ringGeometry, ...ringMaterials);

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(
        createParticlePositions(density === "compact" ? 72 : 132, 2.86),
        3,
      ),
    );
    const particleMaterial = new THREE.PointsMaterial({
      color: config.particle,
      depthWrite: false,
      size: density === "compact" ? 0.028 : 0.022,
      transparent: true,
      opacity: 0.48,
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);
    disposables.push(particleGeometry, particleMaterial);

    function resize() {
      const width = Math.max(containerElement.clientWidth, 1);
      const height = Math.max(containerElement.clientHeight, 1);

      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = height > width * 1.12 ? 9.4 : 7.2;
      camera.updateProjectionMatrix();
      group.scale.setScalar(height > width * 1.12 ? 0.62 : 1);
      particles.scale.setScalar(height > width * 1.12 ? 0.72 : 1);
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(containerElement);
    resize();

    const startedAt = performance.now();

    function render() {
      const elapsed = (performance.now() - startedAt) / 1000;
      const speed = config.speed;

      group.rotation.y = elapsed * 0.18 * speed;
      group.rotation.x = Math.sin(elapsed * 0.32 * speed) * 0.08;
      core.rotation.x = elapsed * 0.34 * speed;
      core.rotation.y = elapsed * 0.52 * speed;
      particles.rotation.y = -elapsed * 0.035 * speed;
      particles.rotation.x = Math.sin(elapsed * 0.18) * 0.05;

      rings.forEach((ring, index) => {
        ring.rotation.z += (0.003 + index * 0.0018) * speed;
        ring.rotation.x += (0.0015 + index * 0.0008) * speed;
      });

      renderer.render(scene, camera);

      if (!prefersReducedMotion) {
        animationFrame = requestAnimationFrame(render);
      }
    }

    render();

    return () => {
      cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      disposables.forEach((item) => item.dispose());
      renderer.dispose();

      if (renderer.domElement.parentElement === containerElement) {
        containerElement.removeChild(renderer.domElement);
      }
    };
  }, [density, variant]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={cx("pointer-events-none overflow-hidden", className)}
    />
  );
}
