import { useEffect, useState } from "react";

export type WebGLSupport = "checking" | "supported" | "unsupported";

type NavigatorWithMemory = Navigator & { deviceMemory?: number };

function detectWebGL(): WebGLSupport {
  if (typeof window === "undefined") return "unsupported";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) return "unsupported";

  const nav = navigator as NavigatorWithMemory;
  const lowPower = (nav.deviceMemory ?? 8) <= 4 || (nav.hardwareConcurrency ?? 8) <= 4;
  if (lowPower) return "unsupported";

  const canvas = document.createElement("canvas");
  const gl =
    canvas.getContext("webgl2", { powerPreference: "high-performance" }) ??
    canvas.getContext("webgl", { powerPreference: "high-performance" });

  if (!gl) return "unsupported";

  const lose = gl.getExtension("WEBGL_lose_context");
  lose?.loseContext();

  return "supported";
}

export function useCanRender3D(): WebGLSupport {
  const [support, setSupport] = useState<WebGLSupport>("checking");

  useEffect(() => {
    setSupport(detectWebGL());
  }, []);

  return support;
}
