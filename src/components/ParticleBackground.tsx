import { useEffect, useRef, type CSSProperties } from "react";

type Tone = "light" | "dark";

type Orb = {
  x: number;
  y: number;
  radius: number;
  color: [number, number, number];
  alpha: number;
  phase: number;
  speed: number;
  driftX: number;
  driftY: number;
  pulse: number;
};

type Mote = {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  phase: number;
  speed: number;
  driftX: number;
  driftY: number;
};

const TAU = Math.PI * 2;

const seededRandom = (seed: number) => {
  let value = seed;
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296;
    return value / 4294967296;
  };
};

const PALETTES: Record<Tone, Array<[number, number, number]>> = {
  light: [
    [255, 231, 190],
    [255, 250, 242],
    [208, 195, 235],
    [247, 207, 176],
    [232, 214, 195],
  ],
  dark: [
    [255, 222, 168],
    [255, 244, 222],
    [196, 178, 226],
    [245, 201, 166],
    [255, 236, 205],
  ],
};

function makeOrbs(count: number, tone: Tone): Orb[] {
  const random = seededRandom(tone === "light" ? 9271 : 4317);
  const palette = PALETTES[tone];

  return Array.from({ length: count }, () => ({
    x: random(),
    y: random(),
    radius: 18 + random() * 58,
    color: palette[Math.floor(random() * palette.length)],
    alpha: (tone === "light" ? 0.16 : 0.2) + random() * (tone === "light" ? 0.3 : 0.34),
    phase: random() * TAU,
    speed: 0.08 + random() * 0.18,
    driftX: 10 + random() * 34,
    driftY: 8 + random() * 30,
    pulse: 0.04 + random() * 0.12,
  }));
}

function makeMotes(count: number, tone: Tone): Mote[] {
  const random = seededRandom(tone === "light" ? 611 : 977);

  return Array.from({ length: count }, () => ({
    x: random(),
    y: random(),
    radius: 0.7 + random() * 1.5,
    alpha: (tone === "light" ? 0.26 : 0.32) + random() * 0.34,
    phase: random() * TAU,
    speed: 0.16 + random() * 0.22,
    driftX: 8 + random() * 26,
    driftY: 10 + random() * 34,
  }));
}

const ORB_COUNT = 30;
const LIGHT_MOTES = 18;
const DARK_MOTES = 24;

const stars = Array.from({ length: 9 }, (_, index) => {
  const random = seededRandom(3300 + index * 17);
  return {
    left: random() * 100,
    size: 3 + random() * 3.5,
    duration: 11 + random() * 12,
    delay: -random() * 20,
    drift: -44 + random() * 88,
    opacity: 0.18 + random() * 0.26,
  };
});

type ParticleBackgroundProps = {
  fallingStars?: boolean;
  tone?: Tone;
};

export function ParticleBackground({
  fallingStars = false,
  tone = "light",
}: ParticleBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const orbsRef = useRef<Orb[]>([]);
  const motesRef = useRef<Mote[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return;

    orbsRef.current = makeOrbs(ORB_COUNT, tone);
    motesRef.current = makeMotes(tone === "light" ? LIGHT_MOTES : DARK_MOTES, tone);

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let raf = 0;
    let last = 0;

    const draw = (time: number) => {
      context.clearRect(0, 0, width, height);
      context.globalCompositeOperation = tone === "dark" ? "lighter" : "source-over";

      for (const orb of orbsRef.current) {
        const x = orb.x * width + Math.sin(time * orb.speed + orb.phase) * orb.driftX;
        const y = orb.y * height + Math.cos(time * orb.speed * 0.82 + orb.phase * 1.3) * orb.driftY;
        const radius =
          orb.radius * (1 + Math.sin(time * orb.speed * 1.6 + orb.phase) * orb.pulse);
        const [r, g, b] = orb.color;

        const gradient = context.createRadialGradient(
          x,
          y,
          Math.max(1, radius * 0.08),
          x,
          y,
          radius,
        );
        gradient.addColorStop(0, `rgba(${r},${g},${b},${orb.alpha * 0.8})`);
        gradient.addColorStop(0.54, `rgba(${r},${g},${b},${orb.alpha * 0.46})`);
        gradient.addColorStop(0.82, `rgba(${r},${g},${b},${orb.alpha * 0.62})`);
        gradient.addColorStop(1, `rgba(${r},${g},${b},0)`);

        context.fillStyle = gradient;
        context.beginPath();
        context.arc(x, y, radius, 0, TAU);
        context.fill();
      }

      for (const mote of motesRef.current) {
        const x = mote.x * width + Math.sin(time * mote.speed + mote.phase) * mote.driftX;
        const y = mote.y * height + Math.cos(time * mote.speed * 0.7 + mote.phase) * mote.driftY;
        const glow = context.createRadialGradient(x, y, 0, x, y, mote.radius * 5);
        const color = tone === "light" ? "255, 236, 199" : "255, 226, 174";
        glow.addColorStop(0, `rgba(${color},${mote.alpha})`);
        glow.addColorStop(0.4, `rgba(${color},${mote.alpha * 0.35})`);
        glow.addColorStop(1, `rgba(${color},0)`);
        context.fillStyle = glow;
        context.beginPath();
        context.arc(x, y, mote.radius * 5, 0, TAU);
        context.fill();
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(0);
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (document.hidden || motionQuery.matches) return;
      if (now - last < 33) return;
      last = now;
      draw(now / 1000);
    };

    resize();
    window.addEventListener("resize", resize);

    if (!motionQuery.matches) {
      raf = requestAnimationFrame(frame);
    }

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(raf);
    };
  }, [tone]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      {fallingStars &&
        stars.map((star, index) => (
          <span
            key={`star-${index}`}
            className="falling-star"
            style={
              {
                left: `${star.left}%`,
                top: `${-4 - (index % 3)}%`,
                width: star.size,
                height: star.size,
                animationDuration: `${star.duration}s`,
                animationDelay: `${star.delay}s`,
                "--drift": `${star.drift}px`,
                "--o": star.opacity,
              } as CSSProperties & Record<`--${string}`, string | number>
            }
          />
        ))}
    </div>
  );
}
