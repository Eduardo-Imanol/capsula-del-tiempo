import { useCallback, useEffect, useRef, useState } from "react";

export type BlowStatus = "idle" | "calibrating" | "listening" | "denied" | "unsupported";
export type MicPermission = "unknown" | "preparing" | "granted" | "denied" | "unsupported";

type Refs = {
  source?: MediaStreamAudioSourceNode;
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
    const analyser = context.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.55;
    analyser.minDecibels = -95;
    analyser.maxDecibels = -25;
    source.connect(analyser);
    refs.current = { source, analyser, cancelled: false };

    const frequencyData = new Uint8Array(analyser.frequencyBinCount);
    const timeData = new Uint8Array(analyser.fftSize);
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

    const spectralFlatness = () => {
      const from = binIndex(350);
      const to = Math.max(from + 1, binIndex(6500));
      const range = analyser.maxDecibels - analyser.minDecibels;
      let logSum = 0;
      let linearSum = 0;
      let count = 0;
      for (let index = from; index < to; index += 1) {
        const db = analyser.minDecibels + (frequencyData[index] / 255) * range;
        const magnitude = Math.pow(10, db / 20);
        logSum += Math.log(magnitude + 1e-9);
        linearSum += magnitude;
        count += 1;
      }
      if (count === 0 || linearSum === 0) return 0;
      return Math.exp(logSum / count) / (linearSum / count);
    };

    const calibration: number[] = [];
    const calibrationFrames = 30;
    let noiseFloor = 0.02;
    let calibrated = false;
    let candidateSince = 0;
    let lastTrigger = 0;

    updateStatus("calibrating");

    const tick = () => {
      const current = refs.current;
      if (current.cancelled || !current.analyser) return;

      current.analyser.getByteTimeDomainData(timeData);
      current.analyser.getByteFrequencyData(frequencyData);

      let sumSquares = 0;
      let crossings = 0;
      let previousSign = 0;
      for (let index = 0; index < timeData.length; index += 1) {
        const sample = (timeData[index] - 128) / 128;
        sumSquares += sample * sample;
        const sign = sample >= 0 ? 1 : -1;
        if (index > 0 && sign !== previousSign) crossings += 1;
        previousSign = sign;
      }

      const rms = Math.sqrt(sumSquares / timeData.length);
      const zcr = crossings / timeData.length;

      const low = bandAverage(80, 400);
      const mid = bandAverage(400, 2000);
      const high = bandAverage(2000, 8000);
      const total = low + mid + high + 1e-5;
      const highRatio = high / total;
      const flatness = spectralFlatness();

      if (!calibrated) {
        calibration.push(rms);
        if (calibration.length >= calibrationFrames) {
          calibration.sort((a, b) => a - b);
          noiseFloor = Math.max(0.008, calibration[Math.floor(calibration.length * 0.2)]);
          calibrated = true;
          updateStatus("listening");
        }
      } else {
        const now = performance.now();
        const loud = rms > Math.max(0.025, noiseFloor * 2.5);
        const noisy = flatness > 0.22;
        const hissy = highRatio > 0.1;
        const unvoiced = zcr > 0.13;
        const blowing = loud && noisy && hissy && unvoiced;

        if (blowing) {
          if (candidateSince === 0) candidateSince = now;
          if (now - candidateSince >= 200 && now - lastTrigger > 700) {
            lastTrigger = now;
            candidateSince = 0;
            onBlowRef.current();
          }
        } else {
          candidateSince = 0;
        }

        if (!blowing) {
          if (rms < noiseFloor) noiseFloor = noiseFloor * 0.82 + rms * 0.18;
          else noiseFloor = noiseFloor * 0.999 + rms * 0.001;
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
        current.source?.disconnect();
      } catch {
      }
      refs.current = { cancelled: false };
      releaseStream();
    };
  }, []);

  return { status, start, stop };
}
