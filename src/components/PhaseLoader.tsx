import giftData from "../config/giftData";

export function PhaseLoader() {
  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden bg-[radial-gradient(120%_80%_at_50%_0%,#3b2a1e_0%,#2c1e16_70%,#241811_100%)]">
      <div className="flex flex-col items-center gap-5 text-center">
        <span className="relative flex h-16 w-16 items-center justify-center">
          <span className="absolute inset-0 rounded-full border border-amber-200/30" />
          <span className="absolute inset-0 animate-ping rounded-full border border-amber-200/20" />
          <svg width="22" height="22" viewBox="0 0 24 24" className="text-amber-200/90" fill="currentColor" aria-hidden>
            <path d="M12 1.6l2.3 8.1L22.4 12l-8.1 2.3L12 22.4l-2.3-8.1L1.6 12l8.1-2.3z" />
          </svg>
        </span>
        <p className="font-serif text-lg italic text-amber-100/80">{giftData.ui.loading}</p>
      </div>
    </div>
  );
}
