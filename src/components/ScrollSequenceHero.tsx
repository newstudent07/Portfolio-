import React, { useEffect, useRef } from 'react';

interface ScrollSequenceHeroProps {
  frames: (HTMLImageElement | null)[];
  totalFrames: number;
  ready: boolean;
}

interface ChapterConfig {
  id: string;
  align: 'left' | 'right' | 'center' | 'hero-split';
  eyebrow?: string;
  titlePrefix: string;
  titleAccent?: string;
  titleSuffix?: string;
  subtitle?: string;
  start: number;
  peakStart: number;
  peakEnd: number;
  end: number;
}

const CHAPTERS: ChapterConfig[] = [
  {
    id: 'hero-name',
    align: 'hero-split',
    titlePrefix: 'ARYAN BOSE',
    start: 0.0,
    peakStart: 0.0,
    peakEnd: 0.17,
    end: 0.26,
  },
  {
    id: 'direction',
    align: 'right',
    eyebrow: '02 / Visual Direction',
    titlePrefix: 'Carved in ',
    titleAccent: 'Crimson',
    titleSuffix: ' Contrast.',
    subtitle:
      'Every transition reacts directly to scroll momentum—merging editorial cinematography with real-time web craft.',
    start: 0.3,
    peakStart: 0.37,
    peakEnd: 0.54,
    end: 0.62,
  },
  {
    id: 'craft',
    align: 'center',
    eyebrow: '03 / Next Chapter',
    titlePrefix: 'Ready for ',
    titleAccent: 'Selected',
    titleSuffix: ' Works.',
    subtitle:
      'Continue scrolling past the final frame to explore case studies, modular components, and contact.',
    start: 0.68,
    peakStart: 0.75,
    peakEnd: 0.91,
    end: 0.99,
  },
];

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function computeChapterOpacity(progress: number, ch: ChapterConfig): number {
  if (progress < ch.start || progress > ch.end) {
    return 0;
  }
  if (progress < ch.peakStart) {
    return ch.peakStart === ch.start
      ? 1
      : clamp01((progress - ch.start) / (ch.peakStart - ch.start));
  }
  if (progress > ch.peakEnd) {
    return ch.end === ch.peakEnd
      ? 1
      : clamp01((ch.end - progress) / (ch.end - ch.peakEnd));
  }
  return 1;
}

function findNearestLoadedFrame(
  frames: (HTMLImageElement | null)[],
  targetIndex: number,
): HTMLImageElement | null {
  const direct = frames[targetIndex];
  if (direct && direct.complete && direct.naturalWidth > 0) {
    return direct;
  }

  for (let offset = 1; offset < frames.length; offset += 1) {
    const prev = targetIndex - offset;
    if (prev >= 0) {
      const candidate = frames[prev];
      if (candidate && candidate.complete && candidate.naturalWidth > 0) {
        return candidate;
      }
    }
    const next = targetIndex + offset;
    if (next < frames.length) {
      const candidate = frames[next];
      if (candidate && candidate.complete && candidate.naturalWidth > 0) {
        return candidate;
      }
    }
  }
  return null;
}

function computeAdaptiveFrameLayout(
  cw: number,
  ch: number,
  iw: number,
  ih: number,
) {
  const viewportAspect = cw / ch;

  // Landscape desktops, laptops, and ultrawides: edge-to-edge cover framing
  if (viewportAspect >= 1.15) {
    const baseScale = Math.max(cw / iw, ch / ih);
    const scale = baseScale * 1.03;
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (cw - dw) * 0.5;
    // Shift anchor slightly higher on ultrawides so eyes and hair stay protected
    const yAnchor = viewportAspect > 1.85 ? 0.34 : 0.42;
    const dy = (ch - dh) * yAnchor;
    return { dx, dy, dw, dh, needsVerticalFeather: dy > 2 || dy + dh < ch - 2 };
  }

  // Portrait mobile & tall tablets: reframe around subject width so face/ears aren't cropped
  const subjectWidthRatio = viewportAspect < 0.65 ? 0.56 : 0.68;
  const scale = Math.min(
    Math.max(cw / (iw * subjectWidthRatio), cw / iw),
    ch / ih,
  );
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = (cw - dw) * 0.5;
  // Align the portrait's eye/crimson-slit line (43% of image) at 44% viewport height
  const dy = ch * 0.44 - dh * 0.43;

  return {
    dx,
    dy,
    dw,
    dh,
    needsVerticalFeather: dy > 2 || dy + dh < ch - 2,
  };
}

export const ScrollSequenceHero: React.FC<ScrollSequenceHeroProps> = ({
  frames,
  totalFrames,
  ready,
}) => {
  const stageRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameCounterRef = useRef<HTMLSpanElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([]);
  const heroLeftWordRef = useRef<HTMLSpanElement | null>(null);
  const heroRightWordRef = useRef<HTMLSpanElement | null>(null);

  const lastDrawnFrameRef = useRef<number>(-1);
  const lastDrawnImageRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let smoothedProgress = 0;
    let targetProgress = 0;
    let rafId = 0;

    const stickyEl = canvas.parentElement;

    const getViewportDimensions = () => ({
      width: stickyEl?.clientWidth || window.innerWidth,
      height: stickyEl?.clientHeight || window.innerHeight,
    });

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { width, height } = getViewportDimensions();
      const targetW = Math.round(width * dpr);
      const targetH = Math.round(height * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        // Force redraw on next tick after resize
        lastDrawnFrameRef.current = -1;
        lastDrawnImageRef.current = null;
      }
    };

    const computeScrollTarget = () => {
      const rect = stage.getBoundingClientRect();
      const { height } = getViewportDimensions();
      const scrollableDistance = Math.max(1, stage.offsetHeight - height);
      const scrolled = -rect.top;
      targetProgress = clamp01(scrolled / scrollableDistance);
    };

    const drawFrame = (frameIndex: number, img: HTMLImageElement) => {
      const cw = canvas.width;
      const ch = canvas.height;
      if (cw === 0 || ch === 0) return;

      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      if (iw === 0 || ih === 0) return;

      const { dx, dy, dw, dh, needsVerticalFeather } =
        computeAdaptiveFrameLayout(cw, ch, iw, ih);

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.fillStyle = '#070607';
      ctx.fillRect(0, 0, cw, ch);
      ctx.drawImage(img, dx, dy, dw, dh);

      // Feather top/bottom borders seamlessly into #070607 on portrait reframing
      if (needsVerticalFeather) {
        const featherSize = dh * 0.24;

        if (dy > 0) {
          const topGrad = ctx.createLinearGradient(0, dy, 0, dy + featherSize);
          topGrad.addColorStop(0, 'rgba(7, 6, 7, 1)');
          topGrad.addColorStop(0.45, 'rgba(7, 6, 7, 0.55)');
          topGrad.addColorStop(1, 'rgba(7, 6, 7, 0)');
          ctx.fillStyle = topGrad;
          ctx.fillRect(0, dy - 2, cw, featherSize + 4);
        }

        const bottomEdge = dy + dh;
        if (bottomEdge < ch) {
          const botGrad = ctx.createLinearGradient(
            0,
            bottomEdge - featherSize,
            0,
            bottomEdge,
          );
          botGrad.addColorStop(0, 'rgba(7, 6, 7, 0)');
          botGrad.addColorStop(0.55, 'rgba(7, 6, 7, 0.55)');
          botGrad.addColorStop(1, 'rgba(7, 6, 7, 1)');
          ctx.fillStyle = botGrad;
          ctx.fillRect(0, bottomEdge - featherSize - 2, cw, featherSize + 4);
        }
      }

      lastDrawnFrameRef.current = frameIndex;
      lastDrawnImageRef.current = img;
    };

    const updateDomOverlays = (progress: number, frameIndex: number) => {
      if (frameCounterRef.current) {
        const frameNum = String(frameIndex + 1).padStart(3, '0');
        const totalNum = String(totalFrames).padStart(3, '0');
        frameCounterRef.current.textContent = `FRM ${frameNum} / ${totalNum}`;
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      CHAPTERS.forEach((chapter, idx) => {
        const el = chapterRefs.current[idx];
        if (!el) return;
        const opacity = computeChapterOpacity(progress, chapter);
        el.style.opacity = opacity.toFixed(3);
        const yShift = (1 - opacity) * 18;
        if (chapter.align === 'hero-split') {
          const splitShift = (1 - opacity) * 38;
          el.style.transform = `translate3d(0, ${yShift.toFixed(1)}px, 0)`;
          if (heroLeftWordRef.current) {
            heroLeftWordRef.current.style.transform = `translate3d(${(-splitShift).toFixed(1)}px, 0, 0)`;
          }
          if (heroRightWordRef.current) {
            heroRightWordRef.current.style.transform = `translate3d(${splitShift.toFixed(1)}px, 0, 0)`;
          }
        } else if (chapter.align === 'center') {
          el.style.transform = `translate3d(-50%, ${yShift.toFixed(1)}px, 0)`;
        } else {
          el.style.transform = `translate3d(0, ${yShift.toFixed(1)}px, 0)`;
        }
      });
    };

    resizeCanvas();
    computeScrollTarget();
    smoothedProgress = targetProgress;

    const tick = () => {
      computeScrollTarget();

      const damping = prefersReducedMotion ? 1 : 0.14;
      const diff = targetProgress - smoothedProgress;
      if (Math.abs(diff) < 0.00015) {
        smoothedProgress = targetProgress;
      } else {
        smoothedProgress += diff * damping;
      }

      const maxIndex = Math.max(0, totalFrames - 1);
      const frameIndex = Math.min(
        maxIndex,
        Math.max(0, Math.round(smoothedProgress * maxIndex)),
      );

      const candidateImg = findNearestLoadedFrame(frames, frameIndex);
      if (
        candidateImg &&
        (lastDrawnFrameRef.current !== frameIndex ||
          lastDrawnImageRef.current !== candidateImg)
      ) {
        drawFrame(frameIndex, candidateImg);
      }

      updateDomOverlays(smoothedProgress, frameIndex);
      rafId = window.requestAnimationFrame(tick);
    };

    let resizeObserver: ResizeObserver | null = null;
    if (stickyEl && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(resizeCanvas);
      resizeObserver.observe(stickyEl);
    }

    window.addEventListener('resize', resizeCanvas, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
      resizeObserver?.disconnect();
    };
  }, [frames, totalFrames]);

  return (
    <section
      id="sequence"
      ref={stageRef}
      className="sequence-stage"
      aria-label="Scroll-animated portrait sequence"
    >
      <div className="sequence-stage__sticky">
        <canvas ref={canvasRef} className="sequence-stage__canvas" />
        <div className="sequence-stage__grade" aria-hidden="true" />
        <div className="sequence-stage__crimson-beam" aria-hidden="true" />

        <div className="sequence-chapters">
          {CHAPTERS.map((chapter, idx) => (
            <div
              key={chapter.id}
              ref={(el) => {
                chapterRefs.current[idx] = el;
              }}
              className={`chapter-card chapter-card--${chapter.align}`}
              style={{ opacity: idx === 0 ? 1 : 0 }}
            >
              {chapter.eyebrow && (
                <div className="chapter-card__eyebrow">
                  <span className="chapter-card__eyebrow-line" aria-hidden="true" />
                  <span>{chapter.eyebrow}</span>
                </div>
              )}
              {idx === 0 ? (
                chapter.align === 'hero-split' ? (
                  <h1
                    className={`chapter-card__hero-split ${
                      ready ? 'chapter-card__hero-split--entered' : ''
                    }`}
                  >
                    <span ref={heroLeftWordRef} className="chapter-card__hero-slot">
                      <span className="chapter-card__hero-word chapter-card__hero-word--left">
                        ARYAN
                      </span>
                    </span>
                    <span ref={heroRightWordRef} className="chapter-card__hero-slot">
                      <span className="chapter-card__hero-word chapter-card__hero-word--right">
                        BOSE
                      </span>
                    </span>
                  </h1>
                ) : (
                  <h1 className="chapter-card__title">
                    {chapter.titlePrefix}
                    {chapter.titleAccent && <em>{chapter.titleAccent}</em>}
                    {chapter.titleSuffix}
                  </h1>
                )
              ) : (
                <h2 className="chapter-card__title">
                  {chapter.titlePrefix}
                  {chapter.titleAccent && <em>{chapter.titleAccent}</em>}
                  {chapter.titleSuffix}
                </h2>
              )}
              {chapter.subtitle && (
                <p className="chapter-card__subtitle">{chapter.subtitle}</p>
              )}
            </div>
          ))}
        </div>

        <div className="sequence-hud">
          <div className="sequence-hud__telemetry">
            <span ref={frameCounterRef} className="sequence-hud__frame">
              FRM 001 / {String(totalFrames).padStart(3, '0')}
            </span>
            <div className="sequence-hud__bar" aria-hidden="true">
              <div
                ref={progressBarRef}
                className="sequence-hud__bar-fill"
                style={{ transform: 'scaleX(0)' }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
