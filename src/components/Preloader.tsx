import React, { useEffect, useRef, useState } from 'react';

interface PreloaderProps {
  progress: number;
  loadedCount: number;
  totalFrames: number;
  ready: boolean;
  onRevealStart?: () => void;
}

type Phase = 'loading' | 'exiting' | 'done';

export const Preloader: React.FC<PreloaderProps> = ({
  progress,
  loadedCount,
  totalFrames,
  ready,
  onRevealStart,
}) => {
  const [displayProgress, setDisplayProgress] = useState(0);
  const [phase, setPhase] = useState<Phase>('loading');
  const targetProgressRef = useRef(0);
  const readyRef = useRef(false);
  const revealCalledRef = useRef(false);

  targetProgressRef.current = Math.min(1, Math.max(0, progress));
  readyRef.current = ready;

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (prefersReducedMotion) {
      setDisplayProgress(1);
      setPhase('done');
      if (!revealCalledRef.current) {
        revealCalledRef.current = true;
        onRevealStart?.();
      }
      return;
    }

    const startTime = performance.now();
    const minDurationMs = 420;
    let current = 0;
    let rafId = 0;
    let exitTimer = 0;
    let revealTimer = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const timeCap = Math.min(1, elapsed / minDurationMs);
      const effectiveTarget = readyRef.current
        ? timeCap
        : Math.min(targetProgressRef.current, timeCap * 0.92);

      current += (effectiveTarget - current) * 0.32;
      if (effectiveTarget >= 0.999 && current > 0.985) {
        current = 1;
      }

      setDisplayProgress(current);

      if (readyRef.current && timeCap >= 1 && current >= 1) {
        setPhase('exiting');
        if (!revealCalledRef.current) {
          revealCalledRef.current = true;
          revealTimer = window.setTimeout(() => {
            onRevealStart?.();
          }, 90);
        }
        exitTimer = window.setTimeout(() => {
          setPhase('done');
        }, 500);
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(exitTimer);
      window.clearTimeout(revealTimer);
    };
  }, [onRevealStart]);

  if (phase === 'done') {
    return null;
  }

  const clamped = Math.min(1, Math.max(0, displayProgress));
  const percent = Math.round(clamped * 100);
  const isExiting = phase === 'exiting';

  return (
    <div
      className={`preloader ${isExiting ? 'preloader--exiting' : ''}`}
      aria-hidden={isExiting}
      role="status"
      aria-label="Loading portfolio sequence"
    >
      {/* Split obsidian shutter curtains parting from the crimson eye-line */}
      <div className="preloader__curtain preloader__curtain--top" />
      <div className="preloader__curtain preloader__curtain--bottom" />

      {/* Horizontal crimson slit beam */}
      <div className="preloader__slit-axis">
        <div
          className="preloader__slit-beam"
          style={{ transform: `scaleX(${clamped.toFixed(4)})` }}
        />
        <div
          className="preloader__slit-flare"
          style={{ opacity: isExiting ? 0 : 0.35 + clamped * 0.65 }}
        />
      </div>

      {/* Centered telemetry & brand mark */}
      <div className="preloader__center">
        <div className="preloader__brand">
          <span className="preloader__brand-dot" aria-hidden="true" />
          <span>AryanBose</span>
        </div>

        <div className="preloader__percent">
          {String(percent).padStart(3, '0')}
          <span>%</span>
        </div>

        <div className="preloader__meta">
          <span>
            INITIALIZING FRAMES // {String(loadedCount).padStart(3, '0')}–
            {String(totalFrames).padStart(3, '0')}
          </span>
        </div>
      </div>
    </div>
  );
};
