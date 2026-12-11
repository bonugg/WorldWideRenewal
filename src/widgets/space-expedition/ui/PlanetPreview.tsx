"use client";

import { useEffect, useRef } from "react";
import { AmbientLight, DirectionalLight, PerspectiveCamera, Scene, WebGLRenderer } from "three";

import { releaseScene } from "../lib/release-scene";
import { createPlanet } from "../lib/solar-system";
import type { Planet } from "@/entities/planet";

export default function PlanetPreview({ planet }: { planet: Planet }) {
  const element = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = element.current;
    if (!host) {
      return;
    }
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    host.append(renderer.domElement);
    const scene = new Scene();
    const camera = new PerspectiveCamera(35, 1, 0.1, 15);
    const body = createPlanet(planet);
    body.rotation.set(0.12, planet.id === "earth" ? 1.9 : 0.6, -0.14);
    const light = new DirectionalLight("#fff1dc", 3.1);
    light.position.set(-3, 2.5, 2);
    scene.add(body, light, new AmbientLight("#c3cceb", 0.3));
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let lastTime = 0;
    function draw(time: number) {
      const dt = lastTime ? Math.min(time - lastTime, 80) : 0;
      lastTime = time;
      body.rotation.y += motion.matches ? 0 : dt * 0.000038;
      renderer.render(scene, camera);
      frame = requestAnimationFrame(draw);
    }
    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!h || !w) {
        return;
      }
      camera.aspect = w / h;
      camera.position.z = (planet.id === "saturn" ? 5.4 : 4.1) / Math.min(1, camera.aspect);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    function visibility() {
      cancelAnimationFrame(frame);
      lastTime = 0;
      if (!document.hidden) {
        frame = requestAnimationFrame(draw);
        return;
      }
    }
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();
    visibility();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      releaseScene(scene);
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [planet]);
  return <div ref={element} aria-hidden="true" className="absolute inset-0 [&_canvas]:size-full" />;
}
