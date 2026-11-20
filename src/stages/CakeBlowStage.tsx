import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import giftData from "../config/giftData";
import { CakeArt } from "../components/CakeArt";
import { ParticleBackground } from "../components/ParticleBackground";
import { ArrowLeftIcon, MicIcon, SparkleIcon } from "../components/Icons";
import {
  getBlowMetrics,
  getMicPermission,
  useBlowDetector,
  type BlowMetrics,
} from "../hooks/useBlowDetector";
import { useMusic } from "../hooks/useMusic";
import { burstWish, starShower } from "../lib/confetti";

type CandleProps = {
  index: number;
  lit: boolean;
  width: number;
  onExtinguish: (index: number) => void;
};

function Candle({ index, lit, width, onExtinguish }: CandleProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      onClick={() => onExtinguish(index)}
      disabled={!lit}
      whileTap={lit && !reduceMotion ? { scale: 0.92 } : undefined}
      aria-label={`${giftData.cake.candleLabel} ${index + 1}`}
      className="relative flex h-[76px] shrink-0 cursor-pointer flex-col items-center justify-end rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3d98b]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#3a291d] disabled:cursor-default"
      style={{ width }}
    >
      <span className="pointer-events-none absolute inset-x-0 bottom-[44px] flex justify-center">
        <AnimatePresence>
          {lit && (
            <motion.span
              key="flame"
              initial={{ opacity: 0, scale: 0.3, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0, y: -12 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="relative block h-7 w-5"
            >
              <motion.span
                className="absolute left-1/2 top-1/2 block h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,197,98,0.55)_0%,rgba(255,197,98,0.16)_48%,transparent_70%)]"
                animate={
                  reduceMotion
                    ? { opacity: 0.85 }
                    : { opacity: [0.7, 0.95, 0.75, 0.9, 0.7], scale: [1, 1.07, 0.96, 1.04, 1] }
                }
                transition={{
                  duration: 2 + index * 0.16,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: index * 0.13,
                }}
              />
              <motion.svg
                viewBox="0 0 20 30"
                className="relative block h-7 w-5 overflow-visible"
                aria-hidden
                animate={
                  reduceMotion
                    ? undefined
                    : {
                        rotate: [-2.5, 2, -1, 2.5, -2.5],
                        scaleY: [1, 1.07, 0.94, 1.03, 1],
                        scaleX: [1, 0.97, 1.02, 0.99, 1],
                        y: [0, -1, 0, -0.5, 0],
                      }
                }
                transition={{
                  duration: 1.75 + index * 0.14,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: index * 0.1,
                }}
              >
                <path
                  d="M10 1.2c2 7 8 9.2 8 16.2C18 23.6 14.4 29 10 29S2 23.6 2 17.4C2 10.4 8 8.2 10 1.2Z"
                  fill="#F0AE4E"
                />
                <path
                  d="M10 8.4c1.4 3.8 4.4 5.1 4.4 9 0 3.6-2 6.6-4.4 6.6s-4.4-3-4.4-6.6c0-3.9 3-5.2 4.4-9Z"
                  fill="#FFDD8C"
                />
                <path
                  d="M10 15c.7 2.2 2 2.8 2 4.9 0 1.9-1 3.3-2 3.3s-2-1.4-2-3.3c0-2.1 1.3-2.7 2-4.9Z"
                  fill="#FFFCF0"
                />
              </motion.svg>
            </motion.span>
          )}
        </AnimatePresence>
      </span>

      <span className="pointer-events-none absolute inset-x-0 bottom-[43px] flex justify-center">
        {[0, 1, 2].map((puff) => (
          <motion.span
            key={`${lit ? "smoke-lit" : "smoke-out"}-${puff}`}
            initial={lit ? { opacity: 0 } : { opacity: 0, y: 2, scale: 0.4 }}
            animate={
              lit
                ? { opacity: 0 }
                : {
                    opacity: [0, 0.42, 0],
                    y: -30 - puff * 10,
                    x: [0, puff === 0 ? -5 : puff === 1 ? 4 : 0],
                    scale: [0.4, 1.15, 1.55],
                  }
            }
            transition={{ duration: 1.8, delay: puff * 0.14, ease: "easeOut" }}
            className="absolute h-2 w-2 rounded-full bg-[radial-gradient(circle,rgba(255,246,221,0.85)_0%,rgba(229,193,88,0.22)_58%,transparent_74%)]"
          />
        ))}
      </span>

      <span className="relative z-[2] block h-[5px] w-[1.5px] rounded-full bg-[#4a3120]" />
      <span
        className="relative z-[1] block h-11 w-2 rounded-[4px] bg-[linear-gradient(90deg,#a97a3f_0%,#e8cb87_24%,#fff3cf_46%,#e5c158_68%,#a97a3f_100%)] shadow-[inset_-1px_0_1px_rgba(90,60,20,0.35),0_2px_8px_rgba(0,0,0,0.28)]"
        aria-hidden
      >
        <span className="absolute inset-0 rounded-[4px] bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.5)_0px,rgba(255,255,255,0.5)_1.5px,transparent_1.5px,transparent_6px)] opacity-60" />
        <span className="absolute inset-y-0 left-[2px] w-[1px] rounded-full bg-white/50" />
      </span>
    </motion.button>
  );
}

function BlowDebug() {
  const [metrics, setMetrics] = useState<BlowMetrics | null>(null);

  useEffect(() => {
    const interval = window.setInterval(() => setMetrics(getBlowMetrics()), 200);
    return () => window.clearInterval(interval);
  }, []);

  if (!metrics) return null;

  return (
    <div className="pointer-events-none fixed bottom-2 left-2 z-50 max-w-[calc(100%-1rem)] rounded-lg bg-black/75 px-2 py-1.5 font-mono text-[9px] leading-tight text-white/90">
      <div>
        cal={String(metrics.calibrated)} blow={String(metrics.blowing)}
      </div>
      <div>
        rms={metrics.rms.toFixed(3)} zcr={metrics.zcr.toFixed(3)}
      </div>
      <div>
        low={metrics.low.toFixed(3)} air={metrics.air.toFixed(3)}
      </div>
      <div>flat={metrics.flatness.toFixed(3)}</div>
      <div>
        baseR={metrics.baseRms.toFixed(3)} baseL={metrics.baseLow.toFixed(3)} baseA=
        {metrics.baseAir.toFixed(3)}
      </div>
      <div>
        L={String(metrics.loud)} lr={String(metrics.lowRise)} ar={String(metrics.airRise)} b=
        {String(metrics.breathy)} u={String(metrics.unvoiced)}
      </div>
    </div>
  );
}

type CakeBlowStageProps = {
  onComplete: () => void;
  onBack: () => void;
};

export function CakeBlowStage({ onComplete, onBack }: CakeBlowStageProps) {
  const candleCount = Math.max(1, Math.min(6, giftData.cake.candleCount));
  const [lit, setLit] = useState<boolean[]>(() => Array.from({ length: candleCount }, () => true));
  const litRef = useRef(lit);
  const blowTimers = useRef<number[]>([]);
  const completeTimer = useRef<number | null>(null);
  const celebratedRef = useRef(false);
  const blowingRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const reduceMotion = useReducedMotion();
  const { pause, resume, isPlaying } = useMusic();
  const isPlayingRef = useRef(isPlaying);
  const musicPausedRef = useRef(false);
  const autoStartedRef = useRef(false);

  const allOut = lit.every((value) => !value);
  const candleWidth = candleCount >= 6 ? 32 : 40;
  const micPermission = getMicPermission();
  const micBlocked = micPermission === "denied" || micPermission === "unsupported";
  const showBlowDebug =
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("debug") === "blow";

  useEffect(() => {
    litRef.current = lit;
  }, [lit]);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  const pauseMusic = useCallback(() => {
    if (musicPausedRef.current || !isPlayingRef.current) return;
    musicPausedRef.current = true;
    pause();
  }, [pause]);

  const resumeMusic = useCallback(() => {
    if (!musicPausedRef.current) return;
    musicPausedRef.current = false;
    resume();
  }, [resume]);

  const extinguish = useCallback((index: number) => {
    setLit((current) => {
      if (!current[index]) return current;
      const next = [...current];
      next[index] = false;
      return next;
    });
  }, []);

  const handleBlow = useCallback(() => {
    if (blowingRef.current) return;
    blowingRef.current = true;
    const indexes = litRef.current
      .map((isLit, index) => (isLit ? index : -1))
      .filter((index) => index >= 0);

    indexes.forEach((index, order) => {
      const timer = window.setTimeout(() => {
        setLit((current) => {
          if (!current[index]) return current;
          const next = [...current];
          next[index] = false;
          return next;
        });
      }, order * 140);
      blowTimers.current.push(timer);
    });
  }, []);

  const { status, start, stop } = useBlowDetector(handleBlow);

  const statusText = allOut
    ? giftData.cake.wish
    : status === "calibrating"
      ? giftData.cake.calibrating
      : status === "listening"
        ? giftData.cake.listening
        : status === "denied" || (status === "idle" && micPermission === "denied")
          ? giftData.cake.denied
          : status === "unsupported" || (status === "idle" && micPermission === "unsupported")
            ? giftData.cake.unsupported
            : status === "idle"
              ? giftData.cake.micIdle
              : giftData.cake.instruction;

  const beginListening = useCallback(() => {
    pauseMusic();
    void start();
  }, [pauseMusic, start]);

  useEffect(() => {
    pauseMusic();
  }, [pauseMusic]);

  useEffect(() => {
    if (autoStartedRef.current || allOut) return;
    if (getMicPermission() !== "granted") return;
    autoStartedRef.current = true;
    const timer = window.setTimeout(beginListening, 480);
    return () => window.clearTimeout(timer);
  }, [allOut, beginListening]);

  useEffect(() => {
    if (!allOut || celebratedRef.current) return;
    celebratedRef.current = true;
    stop();
    resumeMusic();
    void burstWish();
    void starShower();
    completeTimer.current = window.setTimeout(() => onCompleteRef.current(), 1600);
  }, [allOut, stop, resumeMusic]);

  useEffect(() => {
    return () => {
      blowTimers.current.forEach((timer) => window.clearTimeout(timer));
      if (completeTimer.current) window.clearTimeout(completeTimer.current);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (!musicPausedRef.current) return;
      musicPausedRef.current = false;
      resume();
    };
  }, [resume]);

  const handleBack = () => {
    stop();
    resumeMusic();
    onBack();
  };

  return (
    <section className="relative isolate flex min-h-[100dvh] flex-col overflow-x-hidden bg-[radial-gradient(125%_85%_at_50%_16%,#6e4c2f_0%,#553b27_34%,#3b291d_66%,#281b13_100%)]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[46%] bg-[radial-gradient(80%_60%_at_50%_0%,rgba(216,180,160,0.3),transparent_72%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-[radial-gradient(85%_70%_at_50%_100%,rgba(20,12,8,0.55),transparent_72%)]" />
      <div className="pointer-events-none absolute left-1/2 top-[42%] h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(243,217,139,0.1),transparent_65%)]" />
      <ParticleBackground />

      <div className="shell relative z-10 flex min-h-[100dvh] flex-col px-5 pb-[max(1.4rem,env(safe-area-inset-bottom))] pt-[max(0.9rem,env(safe-area-inset-top))]">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={handleBack}
            aria-label={giftData.ui.backToGift}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#f3d98b]/25 bg-white/[0.06] text-[#f3e3c6] transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3d98b]/60"
          >
            <ArrowLeftIcon size={20} />
          </button>
          <p className="text-[9px] font-medium uppercase tracking-[0.32em] text-[#e8d3b0]/60">
            {giftData.ui.phaseLabel}
          </p>
          <span className="flex h-11 w-11 items-center justify-center text-[#f3d98b]/70" aria-hidden>
            <SparkleIcon size={15} />
          </span>
        </div>

        <header className="mt-5 flex flex-col items-center text-center">
          <h1 className="text-balance font-serif text-[clamp(2.05rem,8.8vw,2.5rem)] font-medium leading-[1.05] tracking-[0.01em] text-[#fbf0dd]">
            {giftData.cake.title}
          </h1>
          <p className="mt-2 max-w-[286px] text-balance font-serif text-[14px] italic leading-snug text-[#ebd7b8]/80">
            {giftData.cake.subtitle}
          </p>
        </header>

        <div className="mt-4 flex flex-col items-center gap-3">
          <div className="glass-dark glass-blur glass-blur-dark flex min-h-[46px] items-center gap-3 rounded-full border-[#f3d98b]/25 px-4 py-2">
            <span className="relative flex h-6 w-6 items-center justify-center text-[#f3d98b]">
              {status === "listening" && (
                <span className="absolute inset-0 animate-ping rounded-full border border-[#f3d98b]/35" />
              )}
              <MicIcon size={17} />
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#fbefd8]">
              {statusText}
            </span>
            {status === "listening" && !allOut && (
              <span className="flex h-4 items-end gap-[2px]" aria-hidden>
                {[0.8, 1.1, 0.7, 1.2].map((duration, index) => (
                  <span
                    key={duration}
                    className="w-[2px] origin-bottom animate-eq rounded-full bg-[#f3d98b]"
                    style={{
                      height: 10 + index * 1.5,
                      animationDuration: `${duration}s`,
                      animationDelay: `${index * 0.1}s`,
                    }}
                  />
                ))}
              </span>
            )}
          </div>

          {status === "idle" && !allOut && !micBlocked && (
            <motion.button
              type="button"
              onClick={beginListening}
              whileTap={reduceMotion ? undefined : { scale: 0.97 }}
              aria-label={giftData.cake.micLabel}
              className="flex min-h-[44px] items-center gap-2 rounded-full border border-[#f3d98b]/45 bg-[#f3d98b]/10 px-5 text-[9.5px] font-medium uppercase tracking-[0.18em] text-[#f7e8c6] shadow-[inset_0_1px_0_rgba(255,244,214,0.18)] transition-colors hover:bg-[#f3d98b]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3d98b]/60"
            >
              <MicIcon size={14} />
              {giftData.cake.micCta}
            </motion.button>
          )}
        </div>

        <div className="flex min-h-0 flex-1 flex-col items-center justify-center py-2">
          <div
            className="relative"
            style={{ width: "min(88vw, 360px, 46dvh)" }}
          >
            <motion.div
              className="pointer-events-none absolute inset-x-[6%] bottom-[50%] h-24 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,199,104,0.34),transparent_70%)]"
              animate={{ opacity: allOut ? 0 : 1 }}
              transition={{ duration: 0.8 }}
            />
            <div className="pointer-events-none absolute left-1/2 top-[48%] aspect-square w-[120%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(243,217,139,0.12),transparent_66%)]" />

            <div className="relative aspect-[320/300] w-full">
              <CakeArt />
              <div
                className="absolute bottom-[54.5%] left-1/2 flex -translate-x-1/2 items-end justify-center"
                style={{ width: `${candleCount * candleWidth}px` }}
              >
                {lit.map((isLit, index) => (
                  <Candle
                    key={index}
                    index={index}
                    lit={isLit}
                    width={candleWidth}
                    onExtinguish={extinguish}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="mt-1 flex items-center gap-2" aria-hidden>
            {lit.map((isLit, index) => (
              <span
                key={index}
                className={`transition-opacity duration-500 ${isLit ? "opacity-100" : "opacity-25"}`}
              >
                <SparkleIcon
                  size={9}
                  className={isLit ? "text-[#f3d98b] drop-shadow-[0_0_6px_rgba(243,217,139,0.7)]" : "text-[#e8d3b0]"}
                />
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center gap-2 pb-1">
          <p className="text-center text-[9px] uppercase tracking-[0.24em] text-[#e8d3b0]/60">
            {allOut ? giftData.cake.remainingZero : giftData.cake.hint}
          </p>
          <div className="flex items-center gap-2 text-[#f3d98b]/45" aria-hidden>
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#f3d98b]/40" />
            <SparkleIcon size={8} />
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#f3d98b]/40" />
          </div>
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {allOut ? giftData.cake.wish : ""}
      </p>

      <AnimatePresence>
        {allOut && (
          <motion.div
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.85, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.9, times: [0, 0.32, 1], ease: "easeOut" }}
            className="pointer-events-none fixed inset-0 z-20 bg-[radial-gradient(circle_at_50%_44%,rgba(255,249,231,0.92)_0%,rgba(255,239,197,0.4)_38%,transparent_66%)]"
          />
        )}
      </AnimatePresence>

      {showBlowDebug && <BlowDebug />}
    </section>
  );
}
