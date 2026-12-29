import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState, AppStateStatus, Platform } from 'react-native';
import {
  AudioPlayer,
  createAudioPlayer,
  setAudioModeAsync,
} from 'expo-audio';

const BACKGROUND_MUSIC_SOURCE = require('@/assets/audio/nastelbom-happy-birthday-495860.mp3');
const BACKGROUND_MUSIC_VOLUME = 0.75;

interface BackgroundMusicContextValue {
  isMuted: boolean;
  isPlaying: boolean;
  toggleMute: () => void;
  restartMusic: () => void;
}

const BackgroundMusicContext = createContext<BackgroundMusicContextValue>({
  isMuted: false,
  isPlaying: false,
  toggleMute: () => {},
  restartMusic: () => {},
});

/**
 * Provides app-wide looping background music playback using `expo-audio`.
 */
export const BackgroundMusicProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const playerRef = useRef<AudioPlayer | null>(null);
  const isMutedRef = useRef(false);
  const isInBackgroundRef = useRef(false);
  const audioModeReadyRef = useRef(false);
  const hasStartedPlaybackRef = useRef(false);
  const wasPausedByBackgroundRef = useRef(false);

  // Create player, configure audio session, and start looping playback when ready.
  useEffect(() => {
    let cancelled = false;
    audioModeReadyRef.current = false;
    hasStartedPlaybackRef.current = false;

    const player = createAudioPlayer(BACKGROUND_MUSIC_SOURCE, {
      // On iOS/Android dev builds, Metro serves assets via extensionless URLs that AVPlayer
      // cannot infer; downloading first ensures a local file:// URI with the .mp3 extension.
      downloadFirst: Platform.OS !== 'web',
      updateInterval: 250,
    });
    player.loop = true;
    player.volume = BACKGROUND_MUSIC_VOLUME;
    playerRef.current = player;

    const tryStartPlayback = () => {
      if (
        cancelled ||
        !audioModeReadyRef.current ||
        isMutedRef.current ||
        isInBackgroundRef.current ||
        hasStartedPlaybackRef.current
      ) {
        return;
      }

      if (Platform.OS === 'web' || player.isLoaded) {
        hasStartedPlaybackRef.current = true;
        player.play();
      }
    };

    const statusSub = player.addListener('playbackStatusUpdate', (status) => {
      if (cancelled) return;
      setIsPlaying(status.playing);

      if (status.error) {
        console.warn('[BackgroundMusic] playback error:', status.error);
      }

      if (status.isLoaded && !status.playing) {
        tryStartPlayback();
      }
    });

    const initAudio = async () => {
      try {
        await setAudioModeAsync({
          playsInSilentMode: true,
          interruptionMode: 'mixWithOthers',
          shouldPlayInBackground: false,
        });
      } catch {
        // Ignore audio mode errors on platforms where a setting is unsupported
      }

      if (cancelled) return;
      audioModeReadyRef.current = true;
      tryStartPlayback();
    };

    void initAudio();

    return () => {
      cancelled = true;
      statusSub.remove();
      playerRef.current = null;
      player.remove();
    };
  }, []);

  // On web, browsers block autoplay until a trusted user activation (click/touchend/pointerup/keydown).
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    if (isMuted || isPlaying) return;

    const resumeOnGesture = () => {
      const player = playerRef.current;
      if (player && !isMutedRef.current && !isInBackgroundRef.current) {
        player.play();
      }
    };

    const events: (keyof WindowEventMap)[] = [
      'click',
      'touchend',
      'pointerup',
      'mousedown',
      'keydown',
    ];
    for (const eventName of events) {
      window.addEventListener(eventName, resumeOnGesture, {
        capture: true,
        passive: true,
      });
    }

    return () => {
      for (const eventName of events) {
        window.removeEventListener(eventName, resumeOnGesture, {
          capture: true,
        });
      }
    };
  }, [isMuted, isPlaying]);

  // Pause background music when the app leaves the foreground and resume on return.
  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      (nextState: AppStateStatus) => {
        const player = playerRef.current;

        if (nextState === 'background') {
          isInBackgroundRef.current = true;
          if (player?.playing) {
            wasPausedByBackgroundRef.current = true;
          }
          player?.pause();
        } else if (nextState === 'active') {
          isInBackgroundRef.current = false;
          if (
            player &&
            wasPausedByBackgroundRef.current &&
            !isMutedRef.current
          ) {
            wasPausedByBackgroundRef.current = false;
            player.play();
          }
        }
      }
    );

    return () => {
      subscription.remove();
    };
  }, []);

  const toggleMute = useCallback(() => {
    const nextMuted = !isMutedRef.current;
    isMutedRef.current = nextMuted;
    setIsMuted(nextMuted);

    const player = playerRef.current;
    if (!player) return;

    player.muted = nextMuted;
    if (nextMuted) {
      wasPausedByBackgroundRef.current = false;
      player.pause();
    } else {
      hasStartedPlaybackRef.current = true;
      player.play();
    }
  }, []);

  const restartMusic = useCallback(() => {
    isMutedRef.current = false;
    wasPausedByBackgroundRef.current = false;
    setIsMuted(false);

    const player = playerRef.current;
    if (!player) return;

    player.loop = true;
    player.volume = BACKGROUND_MUSIC_VOLUME;
    player.muted = false;

    if (Platform.OS === 'web' || player.isLoaded) {
      hasStartedPlaybackRef.current = true;
      void player
        .seekTo(0)
        .catch(() => {})
        .finally(() => {
          if (!isMutedRef.current && !isInBackgroundRef.current) {
            player.play();
          }
        });
    } else {
      hasStartedPlaybackRef.current = false;
    }
  }, []);

  const value = useMemo(
    () => ({
      isMuted,
      isPlaying,
      toggleMute,
      restartMusic,
    }),
    [isMuted, isPlaying, toggleMute, restartMusic]
  );

  return (
    <BackgroundMusicContext.Provider value={value}>
      {children}
    </BackgroundMusicContext.Provider>
  );
};

/**
 * Access background music mute/playback state and toggle control.
 */
export function useBackgroundMusic(): BackgroundMusicContextValue {
  return useContext(BackgroundMusicContext);
}
