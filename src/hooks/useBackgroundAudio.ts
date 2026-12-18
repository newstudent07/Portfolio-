import { useCallback, useEffect, useRef, useState } from 'react';

export interface BackgroundAudioState {
  isPlaying: boolean;
  isMuted: boolean;
  toggleMute: () => void;
}

const TARGET_VOLUME = 0.45;

/**
 * Connects to the pre-declared `#bg-music` HTMLAudioElement in index.html
 * (or creates a fallback instance) so the audio stream starts downloading
 * before the 180-frame image queue and avoids React StrictMode teardowns.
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
    const domAudio = document.getElementById('bg-music');
    const isDomElement = domAudio instanceof HTMLAudioElement;
    const audio = isDomElement ? domAudio : new Audio(src);

    audio.loop = true;
    audio.preload = 'auto';
    audio.autoplay = true;
    audio.muted = false;
    if (audio.paused) {
      audio.volume = TARGET_VOLUME;
    }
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

    const syncPlayingState = () => {
      if (cancelled) return;
      setIsPlaying(!audio.paused && !audio.muted);
      if (!audio.paused) {
        needsGestureRef.current = false;
        removeListeners();
      }
    };

    const attemptPlay = async (fromGesture = false) => {
      if (cancelled || userMutedRef.current) return;
      if (!audio.paused) {
        audio.volume = TARGET_VOLUME;
        syncPlayingState();
        return;
      }
      try {
        audio.muted = false;
        audio.volume = fromGesture ? 0.14 : TARGET_VOLUME;
        await audio.play();
        if (cancelled) return;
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

    audio.addEventListener('playing', syncPlayingState);
    audio.addEventListener('canplay', handleCanPlay, { once: true });

    void attemptPlay(false);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(fadeRafRef.current);
      audio.removeEventListener('playing', syncPlayingState);
      audio.removeEventListener('canplay', handleCanPlay);
      removeListeners();
      if (!isDomElement) {
        audio.pause();
        audio.removeAttribute('src');
      }
      audioRef.current = null;
    };
  }, [src, fadeVolumeTo]);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (needsGestureRef.current && !userMutedRef.current) {
      audio.muted = false;
      audio.volume = 0.14;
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
      audio.volume = 0.14;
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
