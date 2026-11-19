import giftData from "../config/giftData";
import { useMusic } from "../hooks/useMusic";
import { HeartIcon, PauseIcon, PlayIcon, SpeakerIcon, SpeakerMutedIcon } from "./Icons";

const bars = [
  { height: 7, duration: 0.9 },
  { height: 12, duration: 1.15 },
  { height: 9, duration: 0.75 },
  { height: 14, duration: 1.3 },
];

export function MusicPlayerBar() {
  const { isPlaying, isMuted, progress, toggle, toggleMute } = useMusic();

  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-40 flex justify-center px-3"
      style={{ bottom: "max(0.9rem, calc(env(safe-area-inset-bottom) + 0.4rem))" }}
    >
      <div className="glass glass-blur pointer-events-auto flex w-full max-w-[406px] items-center gap-2.5 rounded-[26px] px-2.5 py-2.5">
        <button
          type="button"
          onClick={toggle}
          aria-label={isPlaying ? giftData.music.pauseLabel : giftData.music.playLabel}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/60 bg-[linear-gradient(135deg,#f6e3b2_0%,#e7c578_48%,#cf9f4f_100%)] text-[#41301c] shadow-[0_8px_18px_-6px_rgba(184,137,75,0.7),inset_0_1px_0_rgba(255,255,255,0.8)] transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a612f]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f8efe2]"
        >
          {isPlaying ? <PauseIcon size={17} /> : <PlayIcon size={17} className="translate-x-[1px]" />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="flex h-3 items-end gap-[2px]" aria-hidden>
              {bars.map((bar, index) => (
                <span
                  key={bar.height}
                  className={`w-[2px] origin-bottom rounded-full bg-[#b8894b] ${isPlaying && !isMuted ? "animate-eq" : ""}`}
                  style={{
                    height: bar.height,
                    animationDuration: `${bar.duration}s`,
                    animationDelay: `${index * 0.12}s`,
                    transform: isPlaying && !isMuted ? undefined : "scaleY(0.35)",
                    opacity: isPlaying && !isMuted ? 1 : 0.55,
                  }}
                />
              ))}
            </span>
            <p className="truncate text-[11px] font-semibold tracking-[0.02em] text-[#3f2f1f]">
              {giftData.music.title}
            </p>
            <HeartIcon
              size={10}
              className={`shrink-0 text-[#b8894b] ${isPlaying && !isMuted ? "soft-pulse" : "opacity-50"}`}
              fill={isPlaying && !isMuted ? "currentColor" : "none"}
            />
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-[#a98b63]/20">
              <div
                className="h-full origin-left rounded-full bg-[linear-gradient(90deg,#b8894b,#e5c158)] transition-transform duration-500 ease-linear"
                style={{ transform: `scaleX(${Math.max(progress, 0.015)})` }}
              />
            </div>
            <span className="max-w-[86px] truncate text-[8px] uppercase tracking-[0.16em] text-[#8a6a45]/80">
              {giftData.music.artist}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? giftData.music.unmuteLabel : giftData.music.muteLabel}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#c9a671]/35 bg-white/30 text-[#7b5c38] transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a612f]/50"
        >
          {isMuted ? <SpeakerMutedIcon size={17} /> : <SpeakerIcon size={17} />}
        </button>
      </div>
    </div>
  );
}
