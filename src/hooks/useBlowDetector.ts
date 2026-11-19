import { useCallback, useEffect, useRef, useState } from "react";

export type BlowStatus = "idle" | "listening" | "denied" | "unsupported";

type Refs = {
  stream?: MediaStream;
  ctx?: AudioContext;
  source?: MediaStreamAudioSourceNode;
  analyser?: AnalyserNode;
  raf?: number;
  cancelled: boolean;
};

export function useBlowDetector(onBlow: () => void) {
  const [status, setStatus] = useState<BlowStatus>("idle");
  const onBlowRef = useRef(onBlow);
  const mountedRef = useRef(true);
  const refs = useRef<Refs>({ cancelled: false });

  useEffect(() => {
    onBlowRef.current = onBlow;
  }, [onBlow]);

  const stop = useCallback(() => {
    const current = refs.current;
    current.cancelled = true;
    if (current.raf) cancelAnimationFrame(current.raf);
    try {
      current.analyser?.disconnect();
      current.source?.disconnect();
    } catch {
    }
    current.stream?.getTracks().forEach((track) => track.stop());
    if (current.ctx && current.ctx.state !== "closed") {
      void current.ctx.close();
    }
    refs.current = { cancelled: false };
    if (mountedRef.current) setStatus("idle");
  }, []);

  const start = useCallback(async () => {
    if (refs.current.ctx) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof window.AudioContext === "undefined") {
      setStatus("unsupported");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      const ctx = new AudioContext();
      await ctx.resume();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);

      Object.assign(refs.current, { stream, ctx, source, analyser, cancelled: false });

      const bins = new Uint8Array(analyser.frequencyBinCount);
      const band = (from: number, to: number) => {
        let sum = 0;
        for (let index = from; index < to; index += 1) sum += bins[index];
        return sum / (to - from) / 255;
      };

      let calibration = 24;
      let baseLow = 0;
      let baseAir = 0;
      let frames = 0;
      let lastTrigger = 0;

      const tick = () => {
        const current = refs.current;
        if (current.cancelled || !current.analyser) return;
        current.analyser.getByteFrequencyData(bins);
        const low = band(1, 5);
        const air = band(15, 60);

        if (calibration > 0) {
          baseLow += low / 24;
          baseAir += air / 24;
          calibration -= 1;
        } else {
          const blowing =
            low > Math.max(0.06, baseLow * 2.2) &&
            air > Math.max(0.04, baseAir * 1.5);
          frames = blowing ? frames + 1 : 0;
          const now = performance.now();
          if (frames >= 3 && now - lastTrigger > 220) {
            lastTrigger = now;
            frames = 0;
            onBlowRef.current();
          }
        }

        current.raf = requestAnimationFrame(tick);
      };

      setStatus("listening");
      tick();
    } catch {
      if (mountedRef.current) setStatus("denied");
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      const current = refs.current;
      current.cancelled = true;
      if (current.raf) cancelAnimationFrame(current.raf);
      try {
        current.analyser?.disconnect();
        current.source?.disconnect();
      } catch {
      }
      current.stream?.getTracks().forEach((track) => track.stop());
      if (current.ctx && current.ctx.state !== "closed") void current.ctx.close();
      refs.current = { cancelled: false };
    };
  }, []);

  return { status, start, stop };
}
