import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import giftData from "../config/giftData";
import { formatEventDate } from "../lib/date";
import { ParticleBackground } from "../components/ParticleBackground";
import { Flourish, GoldDivider } from "../components/Ornaments";
import { FlowerHeartIcon, ShareIcon, SparkleIcon, StarIcon } from "../components/Icons";

export function FinalLetterStage({ onReplay }: { onReplay: () => void }) {
  const [copied, setCopied] = useState(false);
  const toastTimer = useRef<number | null>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const showCopied = () => {
    setCopied(true);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setCopied(false), 2600);
  };

  const handleShare = async () => {
    const url = window.location.href;
    const payload = {
      title: giftData.letter.shareTitle,
      text: giftData.letter.shareText,
      url,
    };

    if (navigator.share) {
      try {
        await navigator.share(payload);
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(`${giftData.letter.shareText} ${url}`);
      showCopied();
    } catch {
      showCopied();
    }
  };

  return (
    <section className="relative isolate min-h-[100dvh] overflow-x-hidden bg-[radial-gradient(130%_90%_at_50%_-8%,#6d4a2e_0%,#543a26_30%,#3b2a1d_62%,#251911_100%)]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[42%] bg-[radial-gradient(75%_60%_at_50%_0%,rgba(216,180,160,0.34),transparent_74%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[40%] bg-[radial-gradient(80%_70%_at_50%_100%,rgba(15,9,6,0.5),transparent_70%)]" />
      <div className="pointer-events-none absolute left-1/2 top-[26%] h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(243,217,139,0.14),transparent_66%)]" />
      <ParticleBackground fallingStars />

      <div className="shell relative z-10 px-4 pb-[max(2rem,calc(env(safe-area-inset-bottom)+1.4rem))] pt-[max(2rem,calc(env(safe-area-inset-top)+1.2rem))]">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mb-5 flex flex-col items-center gap-2 text-center"
        >
          <div className="flex items-center gap-2 text-[#f3d98b]/80">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#e5c158]/50" />
            <StarIcon size={12} />
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#e5c158]/50" />
          </div>
          <p className="text-[9px] font-medium uppercase tracking-[0.34em] text-[#e8d3b0]/65">
            {giftData.letter.eyebrow}
          </p>
        </motion.div>

        <motion.article
          initial={{ opacity: 0, y: 30, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="relative rounded-[32px] border border-[#e5c158]/40 bg-[linear-gradient(158deg,rgba(83,58,38,0.7)_0%,rgba(54,38,26,0.64)_52%,rgba(40,27,19,0.7)_100%)] p-[6px] shadow-[0_44px_100px_-42px_rgba(0,0,0,0.85)] backdrop-blur-md"
        >
          <div className="pointer-events-none absolute inset-0 rounded-[32px] bg-[radial-gradient(110%_60%_at_50%_0%,rgba(243,217,139,0.12),transparent_60%)]" />

          <div className="relative overflow-hidden rounded-[26px] border border-[#e5c158]/30 px-5 pb-7 pt-7">
            <span className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l border-t border-[#e5c158]/45" />
            <span className="pointer-events-none absolute right-3 top-3 h-4 w-4 border-r border-t border-[#e5c158]/45" />
            <span className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b border-l border-[#e5c158]/45" />
            <span className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b border-r border-[#e5c158]/45" />

            <div className="flex justify-center text-[#e5c158]/75">
              <Flourish className="h-6 w-[150px]" />
            </div>

            <header className="mt-4 text-center">
              <h1 className="text-balance font-serif text-[clamp(1.65rem,7.2vw,2.05rem)] font-medium leading-[1.12] tracking-[0.01em] text-[#faf0df]">
                {giftData.letter.title}
              </h1>
              <p className="mt-3 text-[9.5px] font-medium uppercase tracking-[0.26em] text-[#e9c98b]">
                {formatEventDate(giftData.eventDate)}
              </p>
            </header>

            <GoldDivider tone="light" className="mt-5" />

            <div className="mt-5 space-y-4">
              {giftData.letter.paragraphs.map((paragraph, index) => (
                <motion.p
                  key={paragraph.slice(0, 24)}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.65,
                    delay: reduceMotion ? 0.15 : 0.38 + index * 0.16,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={[
                    "break-words font-serif text-[16.5px] leading-[1.72] text-[#f4e8d6]/95 [text-wrap:pretty]",
                    index === 0
                      ? "first-letter:float-left first-letter:mr-1.5 first-letter:mt-1 first-letter:font-serif first-letter:text-[42px] first-letter:font-medium first-letter:leading-[0.76] first-letter:text-[#f3d98b]"
                      : "",
                  ].join(" ")}
                >
                  {paragraph}
                </motion.p>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.7,
                delay: reduceMotion ? 0.2 : 0.95,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-6 flex flex-col items-center text-center"
            >
              <span className="h-px w-16 bg-gradient-to-r from-transparent via-[#e5c158]/45 to-transparent" />
              <FlowerHeartIcon className="mt-3 text-[#e5c158]/90" size={42} />
              <p className="mt-2 text-balance font-serif text-[21px] italic leading-snug text-gold-light">
                {giftData.letter.signoff}
              </p>
              <p className="mt-1.5 text-[8.5px] font-medium uppercase tracking-[0.28em] text-[#e8d3b0]/65">
                {giftData.letter.tagline}
              </p>
              <span className="mt-3 block h-1 w-1 rotate-45 bg-[#e5c158]/55" />
            </motion.div>

            <div className="mt-3 flex justify-center text-[#e5c158]/55">
              <Flourish className="h-6 w-[150px]" flip />
            </div>
          </div>
        </motion.article>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 flex flex-col items-center gap-3"
        >
          <motion.button
            type="button"
            onClick={() => void handleShare()}
            whileTap={reduceMotion ? undefined : { scale: 0.97 }}
            className="flex min-h-[52px] w-full max-w-[320px] items-center justify-center gap-2.5 rounded-full border border-[#fff3cf]/50 bg-[linear-gradient(102deg,#f7e6b6_0%,#ebcc86_42%,#d7ad61_100%)] px-6 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#41301c] shadow-[0_18px_40px_-16px_rgba(184,137,75,0.65),inset_0_1px_0_rgba(255,255,255,0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3d98b]/80 focus-visible:ring-offset-4 focus-visible:ring-offset-[#3b2a1d]"
          >
            <ShareIcon size={15} />
            {giftData.letter.share}
          </motion.button>

          <motion.button
            type="button"
            onClick={onReplay}
            whileTap={reduceMotion ? undefined : { scale: 0.97 }}
            className="flex min-h-[48px] w-full max-w-[320px] items-center justify-center gap-2 rounded-full border border-[#f3d98b]/30 bg-white/[0.05] px-6 text-[9.5px] font-medium uppercase tracking-[0.18em] text-[#f3e3c6] transition-colors hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3d98b]/60"
          >
            <SparkleIcon size={12} className="text-[#e5c158]" />
            {giftData.letter.replay}
          </motion.button>
        </motion.div>
      </div>

      <AnimatePresence>
        {copied && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.28 }}
            role="status"
            className="fixed bottom-[max(1.5rem,calc(env(safe-area-inset-bottom)+1rem))] left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#f3d98b]/35 bg-[#2c1e16]/90 px-5 py-2.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#f7e8c6] shadow-lg"
          >
            {giftData.letter.copied}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
