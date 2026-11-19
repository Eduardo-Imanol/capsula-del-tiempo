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

const countFor = (mobile: number, desktop: number) => (isLowEnd() ? mobile : desktop);

export async function burstGift(): Promise<void> {
  if (prefersReducedMotion()) return;
  const confetti = await loadConfetti();
  const main = countFor(68, 112);
  const side = countFor(16, 28);
  const drizzle = countFor(26, 44);

  confetti({
    particleCount: main,
    spread: 82,
    startVelocity: 33,
    origin: { x: 0.5, y: 0.56 },
    scalar: 0.85,
    ticks: 200,
    gravity: 0.95,
    colors: palette,
    shapes: ["star", "circle", "square"],
    disableForReducedMotion: true,
  });

  window.setTimeout(() => {
    confetti({
      particleCount: side,
      angle: 62,
      spread: 58,
      startVelocity: 36,
      origin: { x: 0.03, y: 0.64 },
      scalar: 0.78,
      ticks: 190,
      colors: palette,
      shapes: ["star", "circle"],
      disableForReducedMotion: true,
    });
    confetti({
      particleCount: side,
      angle: 118,
      spread: 58,
      startVelocity: 36,
      origin: { x: 0.97, y: 0.64 },
      scalar: 0.78,
      ticks: 190,
      colors: palette,
      shapes: ["star", "circle"],
      disableForReducedMotion: true,
    });
  }, 140);

  window.setTimeout(() => {
    confetti({
      particleCount: drizzle,
      spread: 114,
      startVelocity: 18,
      decay: 0.93,
      origin: { x: 0.5, y: 0.44 },
      scalar: 0.6,
      ticks: 220,
      colors: palette,
      shapes: ["star", "circle"],
      disableForReducedMotion: true,
    });
  }, 420);
}

export async function starShower(): Promise<void> {
  if (prefersReducedMotion()) return;
  const confetti = await loadConfetti();
  const count = countFor(34, 58);
  const follow = Math.round(count * 0.52);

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
      particleCount: follow,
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
      particleCount: follow,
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
  const main = countFor(46, 78);
  const side = countFor(16, 28);
  const drizzle = countFor(24, 40);

  confetti({
    particleCount: main,
    spread: 360,
    startVelocity: 24,
    origin: { x: 0.5, y: 0.42 },
    scalar: 0.78,
    ticks: 190,
    gravity: 0.55,
    colors: palette,
    shapes: ["star", "circle"],
    disableForReducedMotion: true,
  });

  window.setTimeout(() => {
    confetti({
      particleCount: side,
      angle: 64,
      spread: 62,
      startVelocity: 38,
      origin: { x: 0.02, y: 0.7 },
      scalar: 0.74,
      ticks: 180,
      colors: palette,
      shapes: ["star", "circle"],
      disableForReducedMotion: true,
    });
    confetti({
      particleCount: side,
      angle: 116,
      spread: 62,
      startVelocity: 38,
      origin: { x: 0.98, y: 0.7 },
      scalar: 0.74,
      ticks: 180,
      colors: palette,
      shapes: ["star", "circle"],
      disableForReducedMotion: true,
    });
  }, 220);

  window.setTimeout(() => {
    confetti({
      particleCount: drizzle,
      angle: 270,
      spread: 124,
      startVelocity: 12,
      gravity: 0.4,
      drift: 0.4,
      origin: { x: 0.5, y: -0.02 },
      scalar: 0.72,
      ticks: 220,
      colors: palette,
      shapes: ["star", "circle"],
      disableForReducedMotion: true,
    });
  }, 560);
}
