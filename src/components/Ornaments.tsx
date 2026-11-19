type DividerProps = {
  className?: string;
  tone?: "dark" | "light";
};

export function GoldDivider({ className = "", tone = "dark" }: DividerProps) {
  const line = tone === "dark" ? "via-[#b8894b]/50" : "via-[#f3d98b]/55";
  const star = tone === "dark" ? "text-[#b8894b]" : "text-[#f3d98b]";
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden>
      <span className={`h-px w-14 bg-gradient-to-r from-transparent ${line} to-transparent`} />
      <svg width="9" height="9" viewBox="0 0 12 12" className={star} fill="currentColor">
        <path d="M6 0l1.5 4.5L12 6 7.5 7.5 6 12 4.5 7.5 0 6l4.5-1.5z" />
      </svg>
      <span className={`h-px w-14 bg-gradient-to-r from-transparent ${line} to-transparent`} />
    </div>
  );
}

export function Flourish({ className = "", flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 180 34"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="0.9"
      strokeLinecap="round"
      aria-hidden
      style={flip ? { transform: "scaleY(-1)" } : undefined}
    >
      <path d="M4 17c14 0 24-6 33-6 7 0 10 3 10 6s-3 6-9 6c-5 0-8-3-8-6 0-4 4-6 9-6 9 0 14 9 30 9h52" opacity="0.75" />
      <path d="M176 17c-14 0-24-6-33-6-7 0-10 3-10 6s3 6 9 6c5 0 8-3 8-6 0-4-4-6-9-6-9 0-14 9-30 9h-52" opacity="0.75" />
      <path d="M90 6l2.6 8.4L101 17l-8.4 2.6L90 28l-2.6-8.4L79 17l8.4-2.6z" fill="currentColor" stroke="none" opacity="0.9" />
      <circle cx="62" cy="17" r="1.4" fill="currentColor" stroke="none" opacity="0.7" />
      <circle cx="118" cy="17" r="1.4" fill="currentColor" stroke="none" opacity="0.7" />
    </svg>
  );
}

export function CornerFlourish({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" aria-hidden>
      <path d="M46 2C30 4 14 8 8 16 3 23 3 32 8 36" opacity="0.85" />
      <path d="M38 2c-6 6-8 12-6 16 1.6 3.4 6 4 8 1.4 1.8-2.4.8-5.6-2-6.2" opacity="0.65" />
      <path d="M2 46c2-10 6-18 12-21" opacity="0.4" />
      <circle cx="8" cy="36" r="1.1" fill="currentColor" stroke="none" opacity="0.8" />
    </svg>
  );
}
