const palette = ["#E5C158", "#F3D98B", "#FFF6DD", "#D8B4A0", "#B8894B"];

type ConfettiFn = typeof import("canvas-confetti");

let confettiPromise: Promise<ConfettiFn> | null = null;

const loadConfetti = (): Promise<ConfettiFn> => {
  if (!confettiPromise) {
    confettiPromise = import("canvas-confetti").then((module) => {
      const namespace = module as unknown as ConfettiFn & { default?: ConfettiFn };
      return namespace.default ?? (module as unknown as ConfettiFn);
    });
  }
  return confettiPromise;
};

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const isLowEnd = () => {
  if (typeof window === "undefined") return true;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return memory <= 4 || window.innerWidth < 480;
};

export async function burstGift(): Promise<void> {
  if (prefersReducedMotion()) return;
  const confetti = await loadConfetti();
  const count = isLowEnd() ? 60 : 110;

  confetti({
    particleCount: count,
    spread: 80,
    startVelocity: 32,
    origin: { x: 0.5, y: 0.56 },
    scalar: 0.85,
    ticks: 190,
    gravity: 0.95,
    colors: palette,
    shapes: ["star", "circle", "square"],
    disableForReducedMotion: true,
  });

  window.setTimeout(() => {
    confetti({
      particleCount: Math.round(count * 0.6),
      spread: 112,
      startVelocity: 20,
      decay: 0.93,
      origin: { x: 0.5, y: 0.48 },
      scalar: 0.62,
      ticks: 210,
      colors: palette,
      shapes: ["star", "circle"],
      disableForReducedMotion: true,
    });
  }, 180);
}

export async function starShower(): Promise<void> {
  if (prefersReducedMotion()) return;
  const confetti = await loadConfetti();
  const count = isLowEnd() ? 34 : 62;

  confetti({
    particleCount: count,
    angle: 270,
    spread: 116,
    startVelocity: 13,
    gravity: 0.46,
    drift: 0.5,
    origin: { x: 0.5, y: -0.02 },
    scalar: 0.86,
    ticks: 200,
    colors: palette,
    shapes: ["star", "circle"],
    disableForReducedMotion: true,
  });

  window.setTimeout(() => {
    confetti({
      particleCount: Math.round(count * 0.5),
      angle: 270,
      spread: 76,
      startVelocity: 10,
      gravity: 0.38,
      origin: { x: 0.24, y: -0.02 },
      scalar: 0.62,
      ticks: 185,
      colors: palette,
      shapes: ["star"],
      disableForReducedMotion: true,
    });
  }, 380);

  window.setTimeout(() => {
    confetti({
      particleCount: Math.round(count * 0.5),
      angle: 270,
      spread: 76,
      startVelocity: 10,
      gravity: 0.38,
      origin: { x: 0.76, y: -0.02 },
      scalar: 0.62,
      ticks: 185,
      colors: palette,
      shapes: ["star"],
      disableForReducedMotion: true,
    });
  }, 640);
}

export async function burstWish(): Promise<void> {
  if (prefersReducedMotion()) return;
  const confetti = await loadConfetti();
  confetti({
    particleCount: isLowEnd() ? 40 : 72,
    spread: 360,
    startVelocity: 22,
    origin: { x: 0.5, y: 0.42 },
    scalar: 0.72,
    ticks: 170,
    gravity: 0.5,
    colors: palette,
    shapes: ["star", "circle"],
    disableForReducedMotion: true,
  });
}
