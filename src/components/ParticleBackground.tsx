import type { CSSProperties } from "react";

type Vars = CSSProperties & Record<`--${string}`, string | number>;

const rand = (index: number, salt: number) => {
  const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return value - Math.floor(value);
};

const dust = Array.from({ length: 26 }, (_, index) => {
  const size = 2 + rand(index, 1) * 4.5;
  return {
    left: rand(index, 2) * 100,
    top: rand(index, 3) * 100,
    size,
    duration: 13 + rand(index, 4) * 14,
    delay: -rand(index, 5) * 24,
    drift: -26 + rand(index, 6) * 52,
    rise: -70 - rand(index, 7) * 120,
    opacity: 0.24 + rand(index, 8) * 0.5,
  };
});

const bokeh = [
  { left: -7, top: 15, size: 138, duration: 28, delay: -6, dx: 20, dy: -14, opacity: 0.46 },
  { left: 74, top: 7, size: 112, duration: 23, delay: -13, dx: -16, dy: 12, opacity: 0.38 },
  { left: 80, top: 60, size: 154, duration: 31, delay: -3, dx: -22, dy: -18, opacity: 0.32 },
  { left: -6, top: 71, size: 100, duration: 25, delay: -9, dx: 18, dy: 14, opacity: 0.4 },
];

const stars = Array.from({ length: 10 }, (_, index) => ({
  left: rand(index, 21) * 100,
  size: 3 + rand(index, 22) * 3.5,
  duration: 10 + rand(index, 23) * 12,
  delay: -rand(index, 24) * 20,
  drift: -44 + rand(index, 25) * 88,
  opacity: 0.2 + rand(index, 26) * 0.28,
}));

type ParticleBackgroundProps = {
  fallingStars?: boolean;
};

export function ParticleBackground({ fallingStars = false }: ParticleBackgroundProps) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(80%_50%_at_50%_0%,rgba(255,247,228,0.16),transparent_70%)]" />
      {bokeh.map((orb, index) => (
        <span
          key={`bokeh-${index}`}
          className="bokeh"
          style={
            {
              left: `${orb.left}%`,
              top: `${orb.top}%`,
              width: orb.size,
              height: orb.size,
              animationDuration: `${orb.duration}s`,
              animationDelay: `${orb.delay}s`,
              "--bx": `${orb.dx}px`,
              "--by": `${orb.dy}px`,
              "--o": orb.opacity,
            } as Vars
          }
        />
      ))}
      {dust.map((mote, index) => (
        <span
          key={`dust-${index}`}
          className="dust"
          style={
            {
              left: `${mote.left}%`,
              top: `${mote.top}%`,
              width: mote.size,
              height: mote.size,
              animationDuration: `${mote.duration}s`,
              animationDelay: `${mote.delay}s`,
              "--dx": `${mote.drift}px`,
              "--dy": `${mote.rise}px`,
              "--o": mote.opacity,
            } as Vars
          }
        />
      ))}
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
              } as Vars
            }
          />
        ))}
    </div>
  );
}
