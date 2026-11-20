import { useCallback, useEffect, useRef, useState } from "react";

export type BlowStatus = "idle" | "calibrating" | "listening" | "denied" | "unsupported";
export type MicPermission = "unknown" | "preparing" | "granted" | "denied" | "unsupported";

export type BlowMetrics = {
  calibrated: boolean;
  rms: number;
  zcr: number;
  low: number;
  air: number;
  flatness: number;
  baseRms: number;
  baseLow: number;
  baseAir: number;
  loud: boolean;
  lowRise: boolean;
  airRise: boolean;
  breathy: boolean;
  unvoiced: boolean;
  blowing: boolean;
};

const debugBlow =
  typeof window !== "undefined" &&
  new URLSearchParams(window.location.search).get("debug") === "blow";

let lastMetrics: BlowMetrics | null = null;

export function getBlowMetrics(): BlowMetrics | null {
  return lastMetrics;
}

type Refs = {
  source?: MediaStreamAudioSourceNode;
  gain?: GainNode;
  analyser?: AnalyserNode;
  raf?: number;
  cancelled: boolean;
};

const audioConstraints: MediaTrackConstraints = {
  echoCancellation: false,
  noiseSuppression: false,
  autoGainControl: false,
};

const AudioContextClass =
  typeof window !== "undefined"
    ? window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    : undefined;

let sharedStream: MediaStream | null = null;
let sharedCtx: AudioContext | null = null;
let permissionState: MicPermission = "unknown";
let pending: Promise<MicPermission> | null = null;

const isSupported = () =>
  typeof window !== "undefined" &&
  Boolean(AudioContextClass && navigator.mediaDevices?.getUserMedia);

const ensureContext = (): AudioContext | null => {
  if (!AudioContextClass) return null;
  if (sharedCtx && sharedCtx.state !== "closed") return sharedCtx;
  try {
    sharedCtx = new AudioContextClass({ latencyHint: "interactive" });
  } catch {
    sharedCtx = null;
  }
  return sharedCtx;
};

const resumeContext = (context: AudioContext | null) => {
  if (context && context.state === "suspended") {
    void context.resume().catch(() => {});
  }
};

const liveStream = (): MediaStream | null => {
  if (sharedStream?.getAudioTracks().some((track) => track.readyState === "live")) {
    return sharedStream;
  }
  if (sharedStream) {
    sharedStream.getTracks().forEach((track) => track.stop());
    sharedStream = null;
  }
  return null;
};

const releaseStream = () => {
  if (sharedStream) {
    sharedStream.getTracks().forEach((track) => track.stop());
    sharedStream = null;
  }
};

const closeContext = (context: AudioContext | null) => {
  if (context && context.state !== "closed") void context.close().catch(() => {});
  if (sharedCtx === context) sharedCtx = null;
};

export function getMicPermission(): MicPermission {
  return permissionState;
}

export function armMicrophone(): void {
  if (permissionState !== "granted") return;
  resumeContext(ensureContext());
}

export function releaseMicrophone(): void {
  releaseStream();
  closeContext(sharedCtx);
}

if (typeof window !== "undefined") {
  window.addEventListener("pagehide", releaseMicrophone);
}

export async function preflightMicrophone(): Promise<MicPermission> {
  if (permissionState === "granted" || permissionState === "denied" || permissionState === "unsupported") {
    return permissionState;
  }
  if (!isSupported()) {
    permissionState = "unsupported";
    return permissionState;
  }
  if (pending) return pending;

  permissionState = "preparing";
  const context = ensureContext();
  resumeContext(context);

  pending = navigator.mediaDevices
    .getUserMedia({ audio: audioConstraints })
    .then((stream) => {
      stream.getTracks().forEach((track) => track.stop());
      permissionState = "granted";
      if (context && context.state === "running") void context.suspend().catch(() => {});
      return permissionState;
    })
    .catch(() => {
      permissionState = "denied";
      closeContext(context);
      return permissionState;
    })
    .finally(() => {
      pending = null;
    });

  return pending;
}

export async function prepareMicrophone(): Promise<MicPermission> {
  if (!isSupported()) {
    permissionState = "unsupported";
    return permissionState;
  }
  if (liveStream()) {
    permissionState = "granted";
    return permissionState;
  }
  if (pending) await pending;
  if (liveStream()) {
    permissionState = "granted";
    return permissionState;
  }

  permissionState = "preparing";
  const context = ensureContext();
  resumeContext(context);

  pending = navigator.mediaDevices
    .getUserMedia({ audio: audioConstraints })
    .then((stream) => {
      sharedStream = stream;
      permissionState = "granted";
      stream.getAudioTracks().forEach((track) => {
        track.addEventListener("ended", () => {
          if (sharedStream === stream) sharedStream = null;
        });
      });
      return permissionState;
    })
    .catch(() => {
      permissionState = "denied";
      closeContext(context);
      return permissionState;
    })
    .finally(() => {
      pending = null;
    });

  return pending;
}

export function useMicPermission() {
  const [permission, setPermission] = useState<MicPermission>(permissionState);

  const request = useCallback(async () => {
    setPermission("preparing");
    const result = await preflightMicrophone();
    setPermission(result);
    return result;
  }, []);

  return { permission, request };
}

export function useBlowDetector(onBlow: () => void) {
  const [status, setStatus] = useState<BlowStatus>("idle");
  const onBlowRef = useRef(onBlow);
  const mountedRef = useRef(true);
  const refs = useRef<Refs>({ cancelled: false });
  const statusRef = useRef<BlowStatus>("idle");

  const updateStatus = useCallback((next: BlowStatus) => {
    statusRef.current = next;
    if (mountedRef.current) setStatus(next);
  }, []);

  useEffect(() => {
    onBlowRef.current = onBlow;
  }, [onBlow]);

  const stop = useCallback(() => {
    const current = refs.current;
    current.cancelled = true;
    if (current.raf) cancelAnimationFrame(current.raf);
    try {
      current.analyser?.disconnect();
      current.gain?.disconnect();
      current.source?.disconnect();
    } catch {
    }
    refs.current = { cancelled: false };
    releaseStream();
    updateStatus("idle");
  }, [updateStatus]);

  const start = useCallback(async () => {
    const isRunning = () =>
      Boolean(refs.current.analyser) ||
      statusRef.current === "calibrating" ||
      statusRef.current === "listening";

    if (isRunning()) return;

    const permission = await prepareMicrophone();
    if (!mountedRef.current) return;
    if (permission !== "granted") {
      updateStatus(permission === "unsupported" ? "unsupported" : "denied");
      return;
    }
    if (isRunning()) return;

    const stream = liveStream();
    const context = ensureContext();
    if (!stream || !context) {
      updateStatus("denied");
      return;
    }

    try {
      if (context.state === "suspended") await context.resume();
    } catch {
    }
    if (!mountedRef.current) return;
    if (context.state !== "running") {
      updateStatus("idle");
      return;
    }

    const source = context.createMediaStreamSource(stream);
    const gain = context.createGain();
    gain.gain.value = 2.4;
    const analyser = context.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.55;
    analyser.minDecibels = -95;
    analyser.maxDecibels = -25;
    source.connect(gain);
    gain.connect(analyser);
    refs.current = { source, gain, analyser, cancelled: false };

    const frequencyData = new Uint8Array(analyser.frequencyBinCount);
    const floatFrequencyData = new Float32Array(analyser.frequencyBinCount);
    const floatTimeData = new Float32Array(analyser.fftSize);
    const binHz = context.sampleRate / analyser.fftSize;

    const binIndex = (hz: number) =>
      Math.min(frequencyData.length - 1, Math.max(1, Math.round(hz / binHz)));

    const bandAverage = (fromHz: number, toHz: number) => {
      const from = binIndex(fromHz);
      const to = Math.max(from + 1, binIndex(toHz));
      let sum = 0;
      for (let index = from; index < to; index += 1) sum += frequencyData[index];
      return sum / (to - from) / 255;
    };

    const spectralFlatness = (fromHz: number, toHz: number) => {
      const from = binIndex(fromHz);
      const to = Math.max(from + 1, binIndex(toHz));
      let logSum = 0;
      let linearSum = 0;
      let count = 0;
      for (let index = from; index < to; index += 1) {
        const db = Math.max(-100, floatFrequencyData[index]);
        const magnitude = Math.pow(10, db / 20);
        logSum += Math.log(magnitude + 1e-12);
        linearSum += magnitude;
        count += 1;
      }
      if (count === 0 || linearSum <= 0) return 0;
      return Math.exp(logSum / count) / (linearSum / count);
    };

    type CalibrationSample = { rms: number; low: number; air: number };
    const calibration: CalibrationSample[] = [];
    const calibrationFrames = 24;
    const percentile = (values: number[], ratio: number) => {
      const sorted = [...values].sort((a, b) => a - b);
      return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * ratio))];
    };
    let baseRms = 0.008;
    let baseLow = 0.02;
    let baseAir = 0.01;
    let calibrated = false;
    let blowTime = 0;
    let lastFrameAt = 0;
    let lastTrigger = 0;

    updateStatus("calibrating");

    const tick = () => {
      const current = refs.current;
      if (current.cancelled || !current.analyser) return;

      current.analyser.getByteFrequencyData(frequencyData);
      current.analyser.getFloatFrequencyData(floatFrequencyData);
      current.analyser.getFloatTimeDomainData(floatTimeData);

      let sumSquares = 0;
      let crossings = 0;
      let previousSign = 0;
      for (let index = 0; index < floatTimeData.length; index += 1) {
        const sample = floatTimeData[index];
        sumSquares += sample * sample;
        const sign = sample >= 0 ? 1 : -1;
        if (index > 0 && sign !== previousSign) crossings += 1;
        previousSign = sign;
      }

      const rms = Math.sqrt(sumSquares / floatTimeData.length);
      const zcr = crossings / floatTimeData.length;
      const low = bandAverage(100, 500);
      const air = bandAverage(600, 3000);
      const flatness = spectralFlatness(500, 3500);

      const loud = rms > Math.max(0.003, baseRms * 1.15);
      const lowRise = low > Math.max(0.012, baseLow * 1.12);
      const airRise = air > Math.max(0.01, baseAir * 1.08);
      const breathy = flatness > 0.16;
      const unvoiced = zcr > 0.04;
      const blowing = calibrated && loud && (lowRise || airRise) && (breathy || unvoiced);

      if (debugBlow) {
        lastMetrics = {
          calibrated,
          rms,
          zcr,
          low,
          air,
          flatness,
          baseRms,
          baseLow,
          baseAir,
          loud,
          lowRise,
          airRise,
          breathy,
          unvoiced,
          blowing,
        };
      }

      if (!calibrated) {
        calibration.push({ rms, low, air });
        if (calibration.length >= calibrationFrames) {
          baseRms = Math.min(
            0.02,
            Math.max(0.003, percentile(calibration.map((sample) => sample.rms), 0.05)),
          );
          baseLow = Math.min(
            0.08,
            Math.max(0.008, percentile(calibration.map((sample) => sample.low), 0.05)),
          );
          baseAir = Math.min(
            0.06,
            Math.max(0.006, percentile(calibration.map((sample) => sample.air), 0.05)),
          );
          calibrated = true;
          updateStatus("listening");
        }
      } else {
        const now = performance.now();
        const delta = lastFrameAt > 0 ? Math.min(64, now - lastFrameAt) : 16;
        lastFrameAt = now;

        if (blowing) blowTime += delta;
        else blowTime = Math.max(0, blowTime - delta * 1.5);

        if (blowTime >= 80 && now - lastTrigger > 500) {
          lastTrigger = now;
          blowTime = 0;
          onBlowRef.current();
        }

        if (!blowing) {
          baseRms = baseRms * 0.995 + Math.min(rms, baseRms * 2) * 0.005;
          baseLow = baseLow * 0.995 + Math.min(low, baseLow * 2) * 0.005;
          baseAir = baseAir * 0.995 + Math.min(air, baseAir * 2) * 0.005;
        }
      }

      current.raf = requestAnimationFrame(tick);
    };

    tick();
  }, [updateStatus]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      const current = refs.current;
      current.cancelled = true;
      if (current.raf) cancelAnimationFrame(current.raf);
      try {
        current.analyser?.disconnect();
        current.gain?.disconnect();
        current.source?.disconnect();
      } catch {
      }
      refs.current = { cancelled: false };
      releaseStream();
    };
  }, []);

  return { status, start, stop };
}
