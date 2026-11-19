import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import giftData from "../config/giftData";
import { GiftBoxArt } from "../components/GiftBoxArt";
import { ParticleBackground } from "../components/ParticleBackground";
import { HeartIcon, MicIcon, SparkleIcon } from "../components/Icons";
import { useMicPermission } from "../hooks/useBlowDetector";
import { useMusicActions } from "../hooks/useMusic";
import { burstGift } from "../lib/confetti";

export function GiftBoxStage({ onOpen }: { onOpen: () => void }) {
  const { start } = useMusicActions();
  const { permission, request } = useMicPermission();
  const reduceMotion = useReducedMotion();
  const [opening, setOpening] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  const micLabel =
    permission === "granted"
      ? giftData.intro.micReady
      : permission === "denied"
        ? giftData.intro.micDenied
        : permission === "unsupported"
          ? giftData.intro.micUnsupported
          : giftData.intro.micTitle;

  const micHint =
    permission === "granted"
      ? giftData.intro.micReadyHint
      : permission === "denied" || permission === "unsupported"
        ? null
        : giftData.intro.micBody;

  const showMicButton = permission === "unknown" || permission === "preparing";

  const micCardClassName =
    "flex w-full items-center gap-2.5 rounded-[18px] border border-[#c9a671]/45 bg-white/40 px-3 py-2 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_10px_24px_-18px_rgba(122,90,56,0.6)] backdrop-blur-sm";

  const micCardContent = (
    <>
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
          permission === "granted"
            ? "bg-[#c9a671]/25 text-[#7b5626]"
            : "bg-[#a97a3f]/10 text-[#8a612f]"
        }`}
        aria-hidden
      >
        {permission === "granted" ? <SparkleIcon size={14} /> : <MicIcon size={15} />}
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-[9px] font-semibold uppercase leading-tight tracking-[0.14em] text-[#5c3f22]">
          {micLabel}
        </span>
        {micHint && (
          <span className="mt-0.5 block text-[9.5px] leading-snug text-[#6d583f]/85">
            {micHint}
          </span>
        )}
      </span>

      {showMicButton && (
        <span className="flex min-h-[32px] shrink-0 items-center justify-center rounded-full border border-[#a97a3f]/35 bg-[#f3e3c6]/70 px-3 text-[8px] font-semibold uppercase tracking-[0.12em] text-[#5c3f22]">
          {permission === "preparing" ? giftData.intro.micPreparing : giftData.intro.micCta}
        </span>
      )}
    </>
  );

  useEffect(() => {
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    start();
    void burstGift();
    timeoutRef.current = window.setTimeout(onOpen, reduceMotion ? 620 : 1180);
  };

  return (
    <section className="relative isolate flex min-h-[100dvh] flex-col overflow-hidden bg-[radial-gradient(120%_90%_at_50%_-10%,#fffaf0_0%,#f9efdf_32%,#f2e2cc_62%,#e8d0b3_88%,#e0c3a2_100%)]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_40%_at_50%_0%,rgba(230,220,238,0.5),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] bg-[radial-gradient(80%_70%_at_50%_100%,rgba(216,180,160,0.36),transparent_72%)]" />
      <ParticleBackground />

      <div className="shell relative z-10 flex min-h-[100dvh] flex-col px-6 pb-[max(1.4rem,env(safe-area-inset-bottom))] pt-[max(1.8rem,env(safe-area-inset-top))]">
        <header className="flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-3"
          >
            <span className="hairline-gold h-px w-8" />
            <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#7a5a38]">
              {giftData.intro.kicker}
            </p>
            <span className="hairline-gold h-px w-8" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 max-w-[320px] text-balance bg-[linear-gradient(106deg,#6b4b28_0%,#a67c42_34%,#c99a4c_52%,#8a612f_100%)] bg-clip-text font-display text-[clamp(2.1rem,9.6vw,2.85rem)] font-medium leading-[1.06] tracking-[-0.015em] text-transparent"
          >
            {giftData.intro.title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.32 }}
            className="mt-3 font-serif text-[17px] italic text-[#6d583f]"
          >
            {giftData.intro.subtitle}
          </motion.p>
        </header>

        <div className="flex min-h-0 flex-1 items-center justify-center py-2">
          <div className="relative w-[min(84vw,352px)]">
            <div className="pointer-events-none absolute left-1/2 top-[48%] aspect-square w-[136%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(243,217,139,0.38)_0%,rgba(243,217,139,0.12)_46%,transparent_70%)]" />
            <div className="pointer-events-none absolute left-1/2 top-[48%] aspect-square w-[92%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#b8894b]/25" />
            <div className="pointer-events-none absolute left-1/2 top-[48%] aspect-square w-[114%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#c9a671]/20" />
            <div className="soft-pulse pointer-events-none absolute left-1/2 top-[48%] aspect-square w-[118%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#e5c158]/30" />

            <motion.button
              type="button"
              onClick={handleOpen}
              aria-label={giftData.intro.openLabel}
              disabled={opening}
              whileTap={reduceMotion ? undefined : { scale: 0.97 }}
              className="relative z-10 block w-full cursor-pointer rounded-[32px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a97a3f]/70 focus-visible:ring-offset-4 focus-visible:ring-offset-[#f7ecdc] disabled:cursor-default"
            >
              <motion.div
                animate={
                  reduceMotion || opening
                    ? { y: 0, rotate: 0, scale: 1, opacity: opening ? 0 : 1 }
                    : { y: [0, -9, 0], rotate: [0, 0.7, 0, -0.7, 0], scale: 1, opacity: 1 }
                }
                transition={
                  reduceMotion || opening
                    ? { duration: 0.45, ease: "easeOut" }
                    : { duration: 7.5, repeat: Infinity, ease: "easeInOut" }
                }
              >
                <GiftBoxArt opening={opening} />
              </motion.div>
            </motion.button>

            <span className="pointer-events-none absolute left-[4%] top-[28%] font-serif text-lg text-[#b8894b]/70 soft-pulse" aria-hidden>
              ✦
            </span>
            <span
              className="pointer-events-none absolute right-[2%] top-[54%] font-serif text-sm text-[#b8894b]/60 soft-pulse"
              style={{ animationDelay: "1.6s" }}
              aria-hidden
            >
              ✦
            </span>
          </div>
        </div>

        <footer className="flex flex-col items-center gap-2.5">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: opening ? 0 : 1, y: opening ? 8 : 0 }}
            transition={{ duration: 0.6, delay: 0.22 }}
            aria-live="polite"
            className="w-full max-w-[312px]"
          >
            {showMicButton ? (
              <button
                type="button"
                onClick={() => void request()}
                disabled={permission === "preparing"}
                className={`${micCardClassName} transition-transform active:scale-[0.99] disabled:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a612f]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f4e4cf]`}
              >
                {micCardContent}
              </button>
            ) : (
              <div className={micCardClassName}>{micCardContent}</div>
            )}
          </motion.div>

          <motion.button
            type="button"
            onClick={handleOpen}
            disabled={opening}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: opening ? 0 : 1, y: opening ? 10 : 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            whileTap={reduceMotion ? undefined : { scale: 0.97 }}
            className="shimmer-sweep relative flex min-h-[54px] w-full max-w-[312px] items-center justify-center gap-2.5 overflow-hidden rounded-full border border-white/70 bg-[linear-gradient(100deg,#f9ecc9_0%,#f1d797_34%,#e3bd6f_68%,#d3aa5e_100%)] px-6 text-[13px] font-semibold uppercase tracking-[0.18em] text-[#46321e] shadow-[0_18px_44px_-16px_rgba(184,137,75,0.75),inset_0_1px_0_rgba(255,255,255,0.85)] transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a612f]/60 focus-visible:ring-offset-4 focus-visible:ring-offset-[#f4e4cf] disabled:pointer-events-none"
          >
            <SparkleIcon size={14} className="text-[#7b5626]" />
            {giftData.intro.cta}
          </motion.button>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: opening ? 0 : 1 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="flex max-w-[340px] items-center justify-center gap-1.5 text-center text-[11px] font-medium uppercase leading-none tracking-[0.09em] text-[#5c3f22] min-[360px]:whitespace-nowrap"
          >
            <HeartIcon size={10} className="shrink-0 text-[#a97a3f]" />
            {giftData.intro.hint}
          </motion.p>
        </footer>
      </div>

      <motion.div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-30 bg-[radial-gradient(circle_at_50%_52%,rgba(255,250,235,0.9)_0%,rgba(255,244,214,0.35)_38%,transparent_66%)]"
        initial={{ opacity: 0 }}
        animate={{ opacity: opening ? [0, 0.9, 0] : 0 }}
        transition={{ duration: 1.05, ease: "easeOut" }}
      />
    </section>
  );
}
