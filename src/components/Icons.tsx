import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

const base = (size = 24) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

export function ArrowLeftIcon({ size, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M14.5 5.5 8 12l6.5 6.5" />
    </svg>
  );
}

export function PlayIcon({ size, ...props }: IconProps) {
  return (
    <svg {...base(size)} fill="currentColor" stroke="none" {...props}>
      <path d="M8.4 5.6c0-.9 1-1.4 1.7-.9l8.1 6.4c.6.5.6 1.3 0 1.8l-8.1 6.4c-.7.5-1.7 0-1.7-.9V5.6Z" />
    </svg>
  );
}

export function PauseIcon({ size, ...props }: IconProps) {
  return (
    <svg {...base(size)} fill="currentColor" stroke="none" {...props}>
      <rect x="7" y="5.4" width="3.6" height="13.2" rx="1.2" />
      <rect x="13.4" y="5.4" width="3.6" height="13.2" rx="1.2" />
    </svg>
  );
}

export function MicIcon({ size, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <rect x="9.2" y="3.4" width="5.6" height="10.2" rx="2.8" />
      <path d="M5.8 11.4a6.2 6.2 0 0 0 12.4 0" />
      <path d="M12 17.8v2.8M9.2 20.6h5.6" />
    </svg>
  );
}

export function SpeakerIcon({ size, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M4.5 9.6h3.1L12 6.2v11.6l-4.4-3.4H4.5z" />
      <path d="M15.4 9.4a3.6 3.6 0 0 1 0 5.2M17.8 7a7 7 0 0 1 0 10" />
    </svg>
  );
}

export function SpeakerMutedIcon({ size, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M4.5 9.6h3.1L12 6.2v11.6l-4.4-3.4H4.5z" />
      <path d="m15.8 9.8 4.4 4.4M20.2 9.8l-4.4 4.4" />
    </svg>
  );
}

export function HeartIcon({ size, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M12 20.1s-7.4-4.3-7.4-9.3a4.2 4.2 0 0 1 7.4-2.7 4.2 4.2 0 0 1 7.4 2.7c0 5-7.4 9.3-7.4 9.3Z" />
    </svg>
  );
}

export function SparkleIcon({ size, ...props }: IconProps) {
  return (
    <svg {...base(size)} fill="currentColor" stroke="none" {...props}>
      <path d="M12 2.6l2 7.4 7.4 2-7.4 2-2 7.4-2-7.4-7.4-2 7.4-2z" />
    </svg>
  );
}

export function ShareIcon({ size, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M12 15.8V4.6M8.4 8.2 12 4.6l3.6 3.6" />
      <path d="M5.4 12.8v5.2c0 .9.7 1.6 1.6 1.6h10c.9 0 1.6-.7 1.6-1.6v-5.2" />
    </svg>
  );
}

export function NoteIcon({ size, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M9.6 17.2V6.4l8-1.8v10.8" />
      <circle cx="7" cy="17.4" r="2.6" />
      <circle cx="15" cy="15.6" r="2.6" />
    </svg>
  );
}

export function StarIcon({ size, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="m12 3.4 2.6 5.4 6 .8-4.4 4.2 1.1 5.9-5.3-2.9-5.3 2.9 1.1-5.9L3.4 9.6l6-.8z" />
    </svg>
  );
}

export function FlowerHeartIcon({ size = 40, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      <path d="M24 41S13.4 34.6 13.4 27.3a6.4 6.4 0 0 1 10.6-4.9 6.4 6.4 0 0 1 10.6 4.9C34.6 34.6 24 41 24 41Z" />
      <path d="M24 22.4v-4.6" />
      <g transform="translate(24 12.6)">
        {[0, 72, 144, 216, 288].map((angle) => (
          <ellipse key={angle} cx="0" cy="-5.1" rx="3.1" ry="4.2" transform={`rotate(${angle})`} />
        ))}
        <circle r="2.1" fill="currentColor" stroke="none" />
      </g>
    </svg>
  );
}
