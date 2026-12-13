import { useEffect, useRef, useState } from 'react';

export interface SequenceState {
  frames: (HTMLImageElement | null)[];
  loadedCount: number;
  totalFrames: number;
  progress: number;
  isInitialReady: boolean;
  isFullyLoaded: boolean;
}

export function getFrameUrl(index: number): string {
  const padded = String(index + 1).padStart(3, '0');
  return `/frames/ezgif-frame-${padded}.jpg`;
}

/**
 * Progressively preloads and decodes all image sequence frames.
 * Prioritizes key anchor frames first so scrubbing starts smoothly immediately,
 * then fills in every remaining frame in bounded parallel batches.
 */
export function useFrameSequence(totalFrames: number): SequenceState {
  const framesRef = useRef<(HTMLImageElement | null)[]>(
    Array.from({ length: totalFrames }, () => null),
  );
  const [loadedCount, setLoadedCount] = useState(0);
  const [isInitialReady, setIsInitialReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const loadedFlags = new Array<boolean>(totalFrames).fill(false);
    let count = 0;

    // Prioritize anchor frames (every 10th frame first, then remaining frames in order)
    const priorityOrder: number[] = [];
    const seen = new Set<number>();

    for (let i = 0; i < totalFrames; i += 10) {
      priorityOrder.push(i);
      seen.add(i);
    }
    for (let i = 0; i < totalFrames; i += 1) {
      if (!seen.has(i)) {
        priorityOrder.push(i);
      }
    }

    const loadSingleFrame = (index: number): Promise<void> => {
      return new Promise((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = getFrameUrl(index);

        const markDone = (success: boolean) => {
          if (cancelled) {
            resolve();
            return;
          }
          if (success) {
            framesRef.current[index] = img;
          }
          if (!loadedFlags[index]) {
            loadedFlags[index] = true;
            count += 1;
            setLoadedCount(count);
            // Unlock UI immediately once the first frame + initial anchor frames are ready
            if (loadedFlags[0] && count >= Math.min(4, totalFrames)) {
              setIsInitialReady(true);
            }
          }
          resolve();
        };

        img.onload = () => {
          if (typeof img.decode === 'function') {
            img.decode().then(
              () => markDone(true),
              () => markDone(true),
            );
          } else {
            markDone(true);
          }
        };

        img.onerror = () => {
          markDone(false);
        };
      });
    };

    let cursor = 0;
    const concurrency = 8;

    const runWorker = async () => {
      while (!cancelled && cursor < priorityOrder.length) {
        const nextIndex = priorityOrder[cursor];
        cursor += 1;
        await loadSingleFrame(nextIndex);
      }
    };

    // Always ensure frame 0 begins immediately before worker fan-out
    void Promise.all(Array.from({ length: concurrency }, () => runWorker()));

    // Failsafe so slow connections never stall on preloader
    const fallbackTimer = window.setTimeout(() => {
      if (!cancelled) {
        setIsInitialReady(true);
      }
    }, 700);

    return () => {
      cancelled = true;
      window.clearTimeout(fallbackTimer);
    };
  }, [totalFrames]);

  return {
    frames: framesRef.current,
    loadedCount,
    totalFrames,
    progress: totalFrames > 0 ? loadedCount / totalFrames : 1,
    isInitialReady,
    isFullyLoaded: loadedCount >= totalFrames,
  };
}

