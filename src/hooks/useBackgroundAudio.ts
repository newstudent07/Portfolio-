import { useCallback, useEffect, useRef, useState } from 'react';

export interface BackgroundAudioState {
  isPlaying: boolean;
  isMuted: boolean;
  toggleMute: () => void;
}

const TARGET_VOLUME = 0.45;

/**
 * Streams and loops background music immediately via HTMLAudioElement.
 * Attempts unmuted autoplay on mount and `canplay`, and falls back cleanly
 * to the first user interaction anywhere on the page if blocked by browser
 * autoplay policy.
 */
export function useBackgroundAudio(src: string): BackgroundAudioState {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const userMutedRef = useRef(false);
  const needsGestureRef = useRef(false);
  const fadeRafRef = useRef<number>(0);

  const fadeVolumeTo = useCallback(
    (audio: HTMLAudioElement, target: number, durationMs: number) => {
      window.cancelAnimationFrame(fadeRafRef.current);
      const startVol = audio.volume;
      const startTime = performance.now();

      const step = (now: number) => {
        const t = Math.min(1, (now - startTime) / Math.max(1, durationMs));
        audio.volume = Math.min(
          1,
          Math.max(0, startVol + (target - startVol) * t),
        );
        if (t < 1) {
          fadeRafRef.current = window.requestAnimationFrame(step);
        }
      };

      fadeRafRef.current = window.requestAnimationFrame(step);
    },
    [],
  );

  useEffect(() => {
    let cancelled = false;
    const audio = new Audio(src);
    audio.loop = true;
    audio.preload = 'auto';
    audio.autoplay = true;
    audio.muted = false;
    audio.volume = TARGET_VOLUME;
    audioRef.current = audio;

    const gestureEvents: Array<keyof WindowEventMap> = [
      'pointerdown',
      'mousedown',
      'click',
      'keydown',
      'touchstart',
    ];

    const removeListeners = () => {
      gestureEvents.forEach((evt) =>
        window.removeEventListener(evt, handleGesture, true),
      );
    };

    const attemptPlay = async (fromGesture = false) => {
      if (cancelled || userMutedRef.current) return;
      try {
        audio.muted = false;
        audio.volume = fromGesture ? 0.12 : TARGET_VOLUME;
        await audio.play();
        if (cancelled) {
          audio.pause();
          return;
        }
        if (fromGesture) {
          fadeVolumeTo(audio, TARGET_VOLUME, 180);
        }
        setIsPlaying(true);
        needsGestureRef.current = false;
        removeListeners();
      } catch (err) {
        if (cancelled) return;
        const name = err instanceof DOMException ? err.name : '';
        if (name === 'AbortError' && !fromGesture) {
          return;
        }
        setIsPlaying(false);
        needsGestureRef.current = true;
      }
    };

    const handleGesture = (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest?.('.sound-toggle')) {
        return;
      }
      void attemptPlay(true);
    };

    gestureEvents.forEach((evt) =>
      window.addEventListener(evt, handleGesture, {
        capture: true,
        passive: true,
      }),
    );

    const handleCanPlay = () => {
      if (!cancelled && audio.paused && !userMutedRef.current) {
        void attemptPlay(false);
      }
    };
    audio.addEventListener('canplay', handleCanPlay, { once: true });

    void attemptPlay(false);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(fadeRafRef.current);
      audio.removeEventListener('canplay', handleCanPlay);
      removeListeners();
      audio.pause();
      audio.removeAttribute('src');
      audioRef.current = null;
    };
  }, [src, fadeVolumeTo]);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (needsGestureRef.current && !userMutedRef.current) {
      audio.muted = false;
      audio.volume = 0.12;
      void audio
        .play()
        .then(() => {
          fadeVolumeTo(audio, TARGET_VOLUME, 180);
          setIsPlaying(true);
          needsGestureRef.current = false;
        })
        .catch(() => {
          needsGestureRef.current = true;
        });
      return;
    }

    const nextMuted = !userMutedRef.current;
    userMutedRef.current = nextMuted;
    setIsMuted(nextMuted);

    if (nextMuted) {
      fadeVolumeTo(audio, 0, 140);
      audio.muted = true;
      return;
    }

    audio.muted = false;
    if (audio.paused) {
      audio.volume = 0.12;
      void audio
        .play()
        .then(() => {
          fadeVolumeTo(audio, TARGET_VOLUME, 180);
          setIsPlaying(true);
          needsGestureRef.current = false;
        })
        .catch(() => {
          needsGestureRef.current = true;
        });
    } else {
      fadeVolumeTo(audio, TARGET_VOLUME, 180);
    }
  }, [fadeVolumeTo]);

  return {
    isPlaying,
    isMuted,
    toggleMute,
  };
}
