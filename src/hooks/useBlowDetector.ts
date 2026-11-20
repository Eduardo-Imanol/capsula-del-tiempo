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

// Parámetros ajustables del detector de soplido.
const BLOW_TUNING = {
  // Ganancia antes del analizador: más alto = detecta soplidos más suaves.
  gain: 1.35,

  // Ventana FFT y suavizado: más grande = más resolución, respuesta más lenta.
  fftSize: 2048,
  smoothing: 0.55,
  minDb: -95,
  maxDb: -25,

  // Calibración del ruido ambiente.
  calibrationFrames: 24,
  baselinePercentile: 0.1,
  baseRmsCap: 0.028,
  baseRmsMin: 0.004,
  baseLowCap: 0.11,
  baseLowMin: 0.009,
  baseAirCap: 0.09,
  baseAirMin: 0.007,

  // Umbral de volumen: RMS > max(piso absoluto, base * multiplicador).
  loudFloor: 0.0055,
  loudMultiplier: 1.3,

  // Banda grave: debe subir respecto a la base.
  lowFloor: 0.018,
  lowMultiplier: 1.22,
  lowFromHz: 100,
  lowToHz: 500,

  // Banda de aire: debe subir respecto a la base.
  airFloor: 0.014,
  airMultiplier: 1.15,
  airFromHz: 600,
  airToHz: 3000,

  // Timbre: planitud espectral y cruces por cero.
  flatnessFloor: 0.22,
  flatnessFromHz: 500,
  flatnessToHz: 3500,
  zcrFloor: 0.07,

  // Tiempo mínimo sostenido y enfriamiento entre disparos.
  sustainMs: 130,
  cooldownMs: 600,

  // Adaptación de la línea base cuando no se está soplando.
  noiseAdaptation: 0.005,
  noiseCapMultiplier: 2,
  decayMultiplier: 1.5,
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
    gain.gain.value = BLOW_TUNING.gain;
    const analyser = context.createAnalyser();
    analyser.fftSize = BLOW_TUNING.fftSize;
    analyser.smoothingTimeConstant = BLOW_TUNING.smoothing;
    analyser.minDecibels = BLOW_TUNING.minDb;
    analyser.maxDecibels = BLOW_TUNING.maxDb;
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
    const calibrationFrames = BLOW_TUNING.calibrationFrames;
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
      const low = bandAverage(BLOW_TUNING.lowFromHz, BLOW_TUNING.lowToHz);
      const air = bandAverage(BLOW_TUNING.airFromHz, BLOW_TUNING.airToHz);
      const flatness = spectralFlatness(BLOW_TUNING.flatnessFromHz, BLOW_TUNING.flatnessToHz);

      const loud = rms > Math.max(BLOW_TUNING.loudFloor, baseRms * BLOW_TUNING.loudMultiplier);
      const lowRise = low > Math.max(BLOW_TUNING.lowFloor, baseLow * BLOW_TUNING.lowMultiplier);
      const airRise = air > Math.max(BLOW_TUNING.airFloor, baseAir * BLOW_TUNING.airMultiplier);
      const breathy = flatness > BLOW_TUNING.flatnessFloor;
      const unvoiced = zcr > BLOW_TUNING.zcrFloor;
      const blowing = calibrated && loud && lowRise && airRise && (breathy || unvoiced);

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
            BLOW_TUNING.baseRmsCap,
            Math.max(
              BLOW_TUNING.baseRmsMin,
              percentile(calibration.map((sample) => sample.rms), BLOW_TUNING.baselinePercentile),
            ),
          );
          baseLow = Math.min(
            BLOW_TUNING.baseLowCap,
            Math.max(
              BLOW_TUNING.baseLowMin,
              percentile(calibration.map((sample) => sample.low), BLOW_TUNING.baselinePercentile),
            ),
          );
          baseAir = Math.min(
            BLOW_TUNING.baseAirCap,
            Math.max(
              BLOW_TUNING.baseAirMin,
              percentile(calibration.map((sample) => sample.air), BLOW_TUNING.baselinePercentile),
            ),
          );
          calibrated = true;
          updateStatus("listening");
        }
      } else {
        const now = performance.now();
        const delta = lastFrameAt > 0 ? Math.min(64, now - lastFrameAt) : 16;
        lastFrameAt = now;

        if (blowing) blowTime += delta;
        else blowTime = Math.max(0, blowTime - delta * BLOW_TUNING.decayMultiplier);

        if (blowTime >= BLOW_TUNING.sustainMs && now - lastTrigger > BLOW_TUNING.cooldownMs) {
          lastTrigger = now;
          blowTime = 0;
          onBlowRef.current();
        }

        if (!blowing) {
          const adaptation = BLOW_TUNING.noiseAdaptation;
          baseRms =
            baseRms * (1 - adaptation) +
            Math.min(rms, baseRms * BLOW_TUNING.noiseCapMultiplier) * adaptation;
          baseLow =
            baseLow * (1 - adaptation) +
            Math.min(low, baseLow * BLOW_TUNING.noiseCapMultiplier) * adaptation;
          baseAir =
            baseAir * (1 - adaptation) +
            Math.min(air, baseAir * BLOW_TUNING.noiseCapMultiplier) * adaptation;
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
