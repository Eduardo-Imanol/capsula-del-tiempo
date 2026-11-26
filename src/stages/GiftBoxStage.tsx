import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { motion, useReducedMotion } from "framer-motion";
import giftData from "../config/giftData";
import { GiftBoxArt } from "../components/GiftBoxArt";
import { ParticleBackground } from "../components/ParticleBackground";
import { MicIcon, SparkleIcon } from "../components/Icons";
import { useCanRender3D } from "../hooks/useCanRender3D";
import { useMicPermission } from "../hooks/useBlowDetector";
import { useMusicActions } from "../hooks/useMusic";
import { burstGift } from "../lib/confetti";

const GiftBoxScene = lazy(() =>
  import("../components/GiftCoverScene").then((module) => ({ default: module.GiftCoverScene })),
);

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function GiftBoxStage({ onOpen }: { onOpen: () => void }) {
  const { start } = useMusicActions();
  const { permission, request } = useMicPermission();
  const reduceMotion = useReducedMotion();
  const webgl = useCanRender3D();
  const [opening, setOpening] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [sceneFailed, setSceneFailed] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  const show3D = webgl === "supported" && !sceneFailed;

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
    "flex w-full items-center gap-2.5 rounded-[20px] border border-white/60 bg-[linear-gradient(150deg,rgba(255,255,255,0.52)_0%,rgba(255,248,238,0.28)_55%,rgba(238,228,240,0.22)_100%)] px-3 py-2 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_14px_30px_-24px_rgba(94,72,50,0.55)] backdrop-blur-md";

  const micCardContent = (
    <>
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
          permission === "granted"
            ? "border-white/70 bg-white/50 text-[#8A6A44]"
            : "border-white/60 bg-white/40 text-[#8A6A44]"
        }`}
        aria-hidden
      >
        {permission === "granted" ? <SparkleIcon size={14} /> : <MicIcon size={15} />}
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-[9px] font-semibold uppercase leading-tight tracking-[0.16em] text-[#6E5438]">
          {micLabel}
        </span>
        {micHint && (
          <span className="mt-0.5 block text-[9.5px] leading-snug text-[#6E5438]/75">
            {micHint}
          </span>
        )}
      </span>

      {showMicButton && (
        <span className="flex min-h-[32px] shrink-0 items-center justify-center rounded-full border border-white/70 bg-white/45 px-3 text-[8px] font-semibold uppercase tracking-[0.12em] text-[#6E5438]">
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
    <section className="atmosphere-gift relative isolate flex min-h-[100dvh] flex-col overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(58%_36%_at_50%_44%,rgba(245,213,184,0.82)_0%,rgba(245,213,184,0.26)_52%,transparent_72%)]" />
      <ParticleBackground />
      <div className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(120%_100%_at_50%_45%,transparent_52%,rgba(90,72,102,0.16)_100%)]" />

      <div className="shell relative z-10 flex min-h-[100dvh] flex-col px-6 pb-[max(1.4rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))]">
        <header className="flex flex-col items-center text-center">
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="mt-1 max-w-[340px] text-balance font-serif text-[clamp(2.2rem,9.8vw,3rem)] font-normal leading-[1.04] tracking-[0.005em] text-[#9C7E54] [text-shadow:0_0_22px_rgba(255,236,205,0.7),0_1px_0_rgba(255,255,255,0.35)]"
          >
            <span className="block">{giftData.intro.titleLead}</span>
            <span className="block">{giftData.intro.titleAccent}</span>
          </motion.h1>
        </header>

        <div className="relative flex min-h-0 flex-1 items-center justify-center py-1">
          <div className="relative h-[clamp(250px,50dvh,450px)] max-h-full w-[min(94vw,420px)]">
            <div className="pointer-events-none absolute left-1/2 top-[52%] aspect-square w-[126%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(245,213,184,0.72)_0%,rgba(245,213,184,0.22)_44%,transparent_70%)]" />

            <motion.div
              className="absolute inset-0"
              animate={
                reduceMotion || opening
                  ? { y: 0, rotate: 0, opacity: opening ? 0 : 1 }
                  : {
                      y: [0, -7, 0],
                      rotate: [0, 0.5, 0, -0.5, 0],
                      opacity: 1,
                    }
              }
              transition={
                reduceMotion || opening
                  ? { duration: 0.45, ease: "easeOut" }
                  : { duration: 7.5, repeat: Infinity, ease: "easeInOut" }
              }
            >
              <div
                className={`absolute inset-0 transition-opacity duration-700 ${
                  sceneReady ? "opacity-0" : "opacity-100"
                }`}
              >
                <GiftBoxArt opening={opening} />
              </div>

              {show3D && (
                <div
                  className={`absolute inset-0 transition-opacity duration-700 ${
                    sceneReady ? "opacity-100" : "opacity-0"
                  }`}
                  style={{
                    maskImage:
                      "linear-gradient(to right, transparent 0%, #000 4%, #000 96%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 4%, #000 96%, transparent 100%)",
                    WebkitMaskImage:
                      "linear-gradient(to right, transparent 0%, #000 4%, #000 96%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 4%, #000 96%, transparent 100%)",
                    maskComposite: "intersect",
                  }}
                >
                  <SceneBoundary
                    onError={() => {
                      setSceneFailed(true);
                      setSceneReady(false);
                    }}
                  >
                    <Suspense fallback={null}>
                      <GiftBoxScene
                        opening={opening}
                        onReady={() => setSceneReady(true)}
                        onFail={() => {
                          setSceneFailed(true);
                          setSceneReady(false);
                        }}
                      />
                    </Suspense>
                  </SceneBoundary>
                </div>
              )}
            </motion.div>

            <button
              type="button"
              onClick={handleOpen}
              aria-label={giftData.intro.openLabel}
              disabled={opening}
              className="absolute inset-x-[7%] inset-y-[4%] z-20 rounded-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9C7E54]/60 focus-visible:ring-offset-4 focus-visible:ring-offset-transparent disabled:cursor-default"
            />
          </div>
        </div>

        <footer className="flex flex-col items-center gap-3">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: opening ? 0 : 1, y: opening ? 8 : 0 }}
            transition={{ duration: 0.6, delay: 0.22 }}
            aria-live="polite"
            className="w-full max-w-[304px]"
          >
            {showMicButton ? (
              <button
                type="button"
                onClick={() => void request()}
                disabled={permission === "preparing"}
                className={`${micCardClassName} transition-transform active:scale-[0.99] disabled:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9C7E54]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent`}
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
            className="crystal-pill relative flex min-h-[56px] w-full max-w-[312px] items-center justify-center rounded-full border border-white/70 border-t-white/90 border-b-amber-200/50 px-10 py-4 text-[15px] font-medium tracking-[0.01em] text-[#6E5438] transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9C7E54]/50 focus-visible:ring-offset-4 focus-visible:ring-offset-transparent disabled:pointer-events-none"
          >
            {giftData.intro.cta}
          </motion.button>
        </footer>
      </div>

      <motion.div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-30 bg-[radial-gradient(circle_at_50%_52%,rgba(255,250,238,0.92)_0%,rgba(245,213,184,0.42)_38%,transparent_66%)]"
        initial={{ opacity: 0 }}
        animate={{ opacity: opening ? [0, 0.9, 0] : 0 }}
        transition={{ duration: 1.05, ease: "easeOut" }}
      />
    </section>
  );
}
