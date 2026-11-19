import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import giftData from "../config/giftData";

type YouTubePlayerInstance = {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  destroy: () => void;
};

type YouTubeEvent = {
  target: YouTubePlayerInstance;
  data: number;
};

type YouTubeOptions = {
  videoId: string;
  playerVars?: Record<string, string | number>;
  events?: {
    onReady?: (event: YouTubeEvent) => void;
    onStateChange?: (event: YouTubeEvent) => void;
    onError?: (event: YouTubeEvent) => void;
  };
};

type YouTubeNamespace = {
  Player: new (element: HTMLElement | string, options: YouTubeOptions) => YouTubePlayerInstance;
};

declare global {
  interface Window {
    YT?: YouTubeNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YouTubeNamespace> | null = null;
let scriptRequested = false;

function loadYouTubeApi(): Promise<YouTubeNamespace> {
  if (apiPromise) return apiPromise;

  apiPromise = new Promise<YouTubeNamespace>((resolve, reject) => {
    if (window.YT?.Player) {
      resolve(window.YT);
      return;
    }

    const previous = window.onYouTubeIframeAPIReady;
    let settled = false;
    const timeout = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new Error("YouTube API timeout"));
    }, 12000);

    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      if (window.YT?.Player) resolve(window.YT);
      else reject(new Error("YouTube API unavailable"));
    };

    if (!scriptRequested) {
      scriptRequested = true;
      const existing = document.querySelector<HTMLScriptElement>(
        'script[src="https://www.youtube.com/iframe_api"]',
      );
      if (!existing) {
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        script.async = true;
        document.head.appendChild(script);
      }
    }
  }).catch((error: unknown) => {
    apiPromise = null;
    scriptRequested = false;
    throw error;
  });

  return apiPromise;
}

type MusicActions = {
  start: () => void;
  toggle: () => void;
  toggleMute: () => void;
  pause: () => void;
  resume: () => void;
};

type MusicState = {
  isPlaying: boolean;
  isMuted: boolean;
  isReady: boolean;
  isUnavailable: boolean;
  progress: number;
};

type MusicContextValue = MusicActions & MusicState;

const MusicActionsContext = createContext<MusicActions | null>(null);
const MusicStateContext = createContext<MusicState | null>(null);

export function MusicProvider({ children }: { children: ReactNode }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YouTubePlayerInstance | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [isUnavailable, setIsUnavailable] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    void loadYouTubeApi().catch(() => {
    });
  }, []);

  const createPlayer = useCallback(() => {
    if (playerRef.current) return true;
    const YT = window.YT;
    const mount = mountRef.current;
    if (!YT?.Player || !mount) return false;

    const host = document.createElement("div");
    host.setAttribute("aria-hidden", "true");
    mount.appendChild(host);

    try {
      const player = new YT.Player(host, {
        videoId: giftData.youtubeVideoId,
        playerVars: {
          autoplay: 1,
          loop: 1,
          playlist: giftData.youtubeVideoId,
          playsinline: 1,
          controls: 0,
          rel: 0,
          modestbranding: 1,
          disablekb: 1,
          fs: 0,
        },
        events: {
          onReady: (event) => {
            setIsReady(true);
            try {
              event.target.playVideo();
            } catch {
            }
          },
          onStateChange: (event) => {
            if (event.data === 1) {
              setIsPlaying(true);
              setIsUnavailable(false);
            } else if (event.data === 2) {
              setIsPlaying(false);
            } else if (event.data === 0) {
              setIsPlaying(false);
              try {
                event.target.playVideo();
              } catch {
              }
            }
          },
          onError: () => {
            setIsPlaying(false);
            setIsUnavailable(true);
          },
        },
      });
      playerRef.current = player;
      return true;
    } catch {
      setIsUnavailable(true);
      return false;
    }
  }, []);

  const start = useCallback(() => {
    if (playerRef.current) {
      try {
        playerRef.current.playVideo();
      } catch {
      }
      return;
    }

    if (window.YT?.Player) {
      createPlayer();
      return;
    }

    void loadYouTubeApi()
      .then(() => {
        createPlayer();
      })
      .catch(() => setIsUnavailable(true));
  }, [createPlayer]);

  const toggle = useCallback(() => {
    const player = playerRef.current;
    if (!player) {
      start();
      return;
    }
    try {
      if (isPlaying) {
        player.pauseVideo();
        setIsPlaying(false);
      } else {
        player.playVideo();
        setIsPlaying(true);
      }
    } catch {
      start();
    }
  }, [isPlaying, start]);

  const toggleMute = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    try {
      if (player.isMuted()) {
        player.unMute();
        setIsMuted(false);
      } else {
        player.mute();
        setIsMuted(true);
      }
    } catch {
    }
  }, []);

  const pause = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    try {
      player.pauseVideo();
      setIsPlaying(false);
    } catch {
    }
  }, []);

  const resume = useCallback(() => {
    const player = playerRef.current;
    if (!player) {
      start();
      return;
    }
    try {
      player.playVideo();
      setIsPlaying(true);
    } catch {
      start();
    }
  }, [start]);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      try {
        const duration = player.getDuration();
        const current = player.getCurrentTime();
        if (duration > 0) setProgress(Math.min(1, Math.max(0, current / duration)));
      } catch {
      }
    }, 500);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  useEffect(() => {
    return () => {
      const player = playerRef.current;
      playerRef.current = null;
      try {
        player?.destroy();
      } catch {
      }
    };
  }, []);

  const actions = useMemo<MusicActions>(
    () => ({ start, toggle, toggleMute, pause, resume }),
    [start, toggle, toggleMute, pause, resume],
  );

  const state = useMemo<MusicState>(
    () => ({ isPlaying, isMuted, isReady, isUnavailable, progress }),
    [isPlaying, isMuted, isReady, isUnavailable, progress],
  );

  return (
    <MusicActionsContext.Provider value={actions}>
      <MusicStateContext.Provider value={state}>
        {children}
        <div
          aria-hidden
          className="pointer-events-none fixed bottom-0 left-0 h-px w-px overflow-hidden opacity-0"
        >
          <div ref={mountRef} />
        </div>
      </MusicStateContext.Provider>
    </MusicActionsContext.Provider>
  );
}

export function useMusicActions(): MusicActions {
  const context = useContext(MusicActionsContext);
  if (!context) throw new Error("useMusicActions must be used within MusicProvider");
  return context;
}

export function useMusic(): MusicContextValue {
  const actions = useContext(MusicActionsContext);
  const state = useContext(MusicStateContext);
  if (!actions || !state) throw new Error("useMusic must be used within MusicProvider");
  return { ...actions, ...state };
}
