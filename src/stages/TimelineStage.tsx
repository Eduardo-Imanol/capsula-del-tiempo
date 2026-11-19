import { motion, useScroll, useSpring } from "framer-motion";
import giftData from "../config/giftData";
import { formatMonthYear } from "../lib/date";
import { ParticleBackground } from "../components/ParticleBackground";
import { MusicPlayerBar } from "../components/MusicPlayerBar";
import { GoldDivider } from "../components/Ornaments";
import { ArrowLeftIcon, SparkleIcon } from "../components/Icons";
import { armMicrophone } from "../hooks/useBlowDetector";

type TimelineStageProps = {
  onBack: () => void;
  onContinue: () => void;
};

export function TimelineStage({ onBack, onContinue }: TimelineStageProps) {
  const { scrollYProgress } = useScroll();
  const handleContinue = () => {
    armMicrophone();
    onContinue();
  };
  const progress = useSpring(scrollYProgress, {
    stiffness: 130,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <section className="relative isolate min-h-[100dvh] overflow-x-hidden bg-[linear-gradient(180deg,#fffaf1_0%,#fbf1e1_18%,#f6e8d3_46%,#f1dfc4_74%,#f7ecdb_100%)]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[38%] bg-[radial-gradient(90%_70%_at_50%_0%,rgba(255,248,229,0.95),rgba(245,230,211,0))]" />
      <div className="pointer-events-none absolute -left-24 top-[42%] h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(216,180,160,0.28),transparent_68%)]" />
      <div className="pointer-events-none absolute -right-20 top-[68%] h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(243,217,139,0.24),transparent_70%)]" />
      <ParticleBackground fallingStars />

      <header className="fixed inset-x-0 top-0 z-30 flex justify-center px-3">
        <div className="w-full max-w-[406px] rounded-b-[26px] border border-t-0 border-[#e6d0b2]/80 bg-[linear-gradient(180deg,#fffbf4_0%,#fbf2e4_62%,#f7ebd8_100%)] px-3 pb-3 pt-[max(0.6rem,env(safe-area-inset-top))] shadow-[0_18px_40px_-26px_rgba(74,53,37,0.55)]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              aria-label={giftData.timeline.backLabel}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#dcc3a1]/70 bg-white/55 text-[#6b5338] transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a612f]/50"
            >
              <ArrowLeftIcon size={20} />
            </button>

            <div className="min-w-0 flex-1 text-center">
              <p className="text-[8px] font-medium uppercase tracking-[0.3em] text-[#a07f54]">
                {giftData.timeline.kicker}
              </p>
              <h1 className="mt-0.5 truncate font-serif text-[20px] font-semibold leading-tight text-[#3d2d1c]">
                {giftData.timeline.title}
              </h1>
            </div>

            <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-full border border-[#dcc3a1]/60 bg-white/45 text-[#9a7749]">
              <svg width="9" height="9" viewBox="0 0 12 12" fill="currentColor" aria-hidden>
                <path d="M6 0l1.5 4.5L12 6 7.5 7.5 6 12 4.5 7.5 0 6l4.5-1.5z" />
              </svg>
              <span className="mt-0.5 font-sans text-[8px] font-semibold tracking-[0.08em]">
                {String(giftData.timeline.entries.length).padStart(2, "0")}
              </span>
            </div>
          </div>

          <div className="mt-1.5 flex items-center justify-between gap-3 px-1">
            <p className="text-[8px] uppercase tracking-[0.2em] text-[#96754c]">{giftData.timeline.hint}</p>
            <p className="text-[8px] uppercase tracking-[0.16em] text-[#b08b5c]">{giftData.timeline.range}</p>
          </div>

          <div className="mt-2 h-[2px] w-full overflow-hidden rounded-full bg-[#d8bf9e]/40">
            <motion.div
              className="h-full origin-left rounded-full bg-[linear-gradient(90deg,#b8894b,#e5c158)]"
              style={{ scaleX: progress }}
            />
          </div>
        </div>
      </header>

      <div className="shell relative z-10 px-4 pb-[calc(7.6rem+env(safe-area-inset-bottom))] pt-[calc(max(8.9rem,env(safe-area-inset-top)+8rem))]">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center pb-9 text-center"
        >
          <GoldDivider />
          <p className="mt-4 max-w-[270px] text-balance font-serif text-[20px] italic leading-snug text-[#5d4731]">
            {giftData.timeline.prologue}
          </p>
          <div className="mt-3 flex items-center gap-3">
            <span className="h-px w-6 bg-[#c9a671]/45" />
            <p className="text-[8.5px] uppercase tracking-[0.35em] text-[#a07f54]">{giftData.timeline.range}</p>
            <span className="h-px w-6 bg-[#c9a671]/45" />
          </div>
        </motion.div>

        <ol className="relative mx-auto max-w-[398px]">
          <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[linear-gradient(180deg,transparent_0%,rgba(184,137,75,0.42)_5%,rgba(184,137,75,0.42)_95%,transparent_100%)]" />
          <div className="pointer-events-none absolute inset-y-4 left-1/2 w-[3px] -translate-x-1/2 bg-[linear-gradient(180deg,transparent,rgba(243,217,139,0.35),transparent)] blur-[2px]" />

          {giftData.timeline.entries.map((entry, index) => {
            const isLeft = index % 2 === 0;

            return (
              <li key={entry.id} className="relative pb-7">
                <span
                  className={`pointer-events-none absolute top-[57px] h-px w-[7px] bg-[#c9a671]/45 ${
                    isLeft ? "right-[calc(50%+5px)]" : "left-[calc(50%+5px)]"
                  }`}
                />
                <span
                  className="pointer-events-none absolute left-1/2 top-[57px] z-20 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                  aria-hidden
                >
                  <span className="absolute h-6 w-6 rounded-full border border-[#e5c158]/30" />
                  <span className="h-2.5 w-2.5 rotate-45 border border-[#fff6dc] bg-[linear-gradient(135deg,#e5c158,#b8894b)] shadow-[0_0_12px_rgba(229,193,88,0.85)]" />
                </span>

                <div className="grid grid-cols-2 gap-x-6">
                  <motion.article
                    initial={{ opacity: 0, y: 28, scale: 0.975 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.3, margin: "0px 0px -6% 0px" }}
                    transition={{
                      duration: 0.68,
                      delay: isLeft ? 0 : 0.07,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={[
                      "relative rounded-[22px] p-3",
                      isLeft ? "col-start-1" : "col-start-2",
                      entry.highlight
                        ? "border border-[#d9b471]/85 bg-[linear-gradient(155deg,rgba(255,251,239,0.94),rgba(244,222,182,0.88))] shadow-[0_18px_44px_-20px_rgba(184,137,75,0.65),inset_0_1px_0_rgba(255,255,255,0.8)]"
                        : "glass",
                    ].join(" ")}
                  >
                    <div className="relative mx-auto w-fit">
                      <span className="absolute -inset-[5px] rounded-full border border-[#e5c158]/25" />
                      <div className="rounded-full border border-[#e5c158]/80 bg-[linear-gradient(145deg,#fff8e4,#e4c47f)] p-[3px] shadow-[0_12px_26px_-12px_rgba(184,137,75,0.8)]">
                        <div className="rounded-full border border-[#fff9e8]/90 bg-[#f7ecdc] p-[3px]">
                          <div className="relative h-[clamp(72px,20.5vw,84px)] w-[clamp(72px,20.5vw,84px)] overflow-hidden rounded-full">
                            <img
                              src={entry.photo.src}
                              alt={entry.photo.alt}
                              width={entry.photo.width}
                              height={entry.photo.height}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover saturate-[0.86] sepia-[0.14]"
                            />
                            <span className="pointer-events-none absolute inset-0 rounded-full bg-[linear-gradient(160deg,rgba(255,248,224,0.18)_0%,transparent_42%,rgba(106,74,43,0.18)_100%)]" />
                          </div>
                        </div>
                      </div>
                      <span className="absolute -right-1 bottom-1 flex h-5 w-5 items-center justify-center rounded-full border border-[#fff2cf]/90 bg-[#c99a4c] text-[#fff8e6] shadow-[0_4px_10px_rgba(138,95,43,0.4)]">
                        <svg width="8" height="8" viewBox="0 0 12 12" fill="currentColor" aria-hidden>
                          <path d="M6 0l1.5 4.5L12 6 7.5 7.5 6 12 4.5 7.5 0 6l4.5-1.5z" />
                        </svg>
                      </span>
                    </div>

                    <div className="mt-3 text-center">
                      <p className="text-[8px] font-medium uppercase tracking-[0.22em] text-[#a07f54]">
                        {formatMonthYear(entry.date)}
                      </p>
                      <h2 className="mt-1.5 text-balance font-serif text-[clamp(1.02rem,4.4vw,1.2rem)] font-semibold leading-[1.1] text-[#3a2a1b]">
                        {entry.title}
                      </h2>
                      <span className="mx-auto mt-2 block h-px w-6 bg-[#c9a671]/55" />
                      <p className="mt-2 text-[clamp(0.8rem,3.55vw,0.875rem)] leading-[1.55] text-[#5d4934]/95 [text-wrap:pretty]">
                        {entry.body}
                      </p>
                    </div>
                  </motion.article>
                </div>
              </li>
            );
          })}
        </ol>

        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mt-3 flex flex-col items-center gap-5"
        >
          <GoldDivider />
          <div className="relative w-full max-w-[320px]">
            <div className="pointer-events-none absolute -inset-3 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(243,217,139,0.36),transparent_70%)]" />
            <motion.button
              type="button"
              onClick={handleContinue}
              whileTap={{ scale: 0.97 }}
              className="shimmer-sweep relative flex min-h-[54px] w-full items-center justify-center gap-2.5 overflow-hidden rounded-full border border-[#f8e7b2]/40 bg-[linear-gradient(104deg,#4a3525_0%,#5d4230_45%,#3d2b1d_100%)] px-6 text-[11px] font-medium uppercase tracking-[0.16em] text-[#f7e8c6] shadow-[0_20px_44px_-18px_rgba(74,53,37,0.8),inset_0_1px_0_rgba(255,244,214,0.25)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b8894b]/70 focus-visible:ring-offset-4 focus-visible:ring-offset-[#f4e4cf]"
            >
              <SparkleIcon size={13} className="text-[#f3d98b]" />
              {giftData.timeline.cta}
            </motion.button>
          </div>
          <p className="text-[9px] uppercase tracking-[0.28em] text-[#96754c]/80">{giftData.timeline.hint}</p>
        </motion.div>
      </div>

      <MusicPlayerBar />
    </section>
  );
}
