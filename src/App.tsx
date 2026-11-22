import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GiftBoxStage } from "./stages/GiftBoxStage";
import { PhaseLoader } from "./components/PhaseLoader";
import { MusicProvider } from "./hooks/useMusic";

const TimelineStage = lazy(() =>
  import("./stages/TimelineStage").then((module) => ({ default: module.TimelineStage })),
);
const CakeBlowStage = lazy(() =>
  import("./stages/CakeBlowStage").then((module) => ({ default: module.CakeBlowStage })),
);
const FinalLetterStage = lazy(() =>
  import("./stages/FinalLetterStage").then((module) => ({ default: module.FinalLetterStage })),
);

const preloadTimeline = () => import("./stages/TimelineStage");
const preloadCake = () => import("./stages/CakeBlowStage");
const preloadLetter = () => import("./stages/FinalLetterStage");

type Phase = "gift" | "timeline" | "cake" | "letter";

const themeColor: Record<Phase, string> = {
  gift: "#eadfd5",
  timeline: "#f5eade",
  cake: "#2c1e16",
  letter: "#2c1e16",
};

export default function App() {
  const [phase, setPhase] = useState<Phase>("gift");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void preloadTimeline();
    }, 2400);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", themeColor[phase]);
  }, [phase]);

  useEffect(() => {
    if (phase !== "cake") return;
    void preloadLetter();
  }, [phase]);

  const handleGiftOpen = useCallback(() => {
    void preloadTimeline();
    void preloadCake();
    setPhase("timeline");
  }, []);

  const handleContinue = useCallback(() => {
    void preloadLetter();
    setPhase("cake");
  }, []);

  const handleComplete = useCallback(() => {
    setPhase("letter");
  }, []);

  const handleReplay = useCallback(() => {
    setPhase("timeline");
  }, []);

  return (
    <MusicProvider>
      <div className="min-h-[100dvh] overflow-x-hidden bg-[#eadfd5]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.main
            key={phase}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="min-h-[100dvh]"
          >
            <Suspense fallback={<PhaseLoader />}>
              {phase === "gift" && <GiftBoxStage onOpen={handleGiftOpen} />}
              {phase === "timeline" && (
                <TimelineStage onBack={() => setPhase("gift")} onContinue={handleContinue} />
              )}
              {phase === "cake" && (
                <CakeBlowStage onComplete={handleComplete} onBack={() => setPhase("timeline")} />
              )}
              {phase === "letter" && <FinalLetterStage onReplay={handleReplay} />}
            </Suspense>
          </motion.main>
        </AnimatePresence>
      </div>
    </MusicProvider>
  );
}
