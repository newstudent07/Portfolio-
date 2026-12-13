import React, { useCallback, useEffect, useState } from 'react';
import Lenis from 'lenis';
import { useFrameSequence } from './hooks/useFrameSequence';
import { useBackgroundAudio } from './hooks/useBackgroundAudio';
import { Preloader } from './components/Preloader';
import { Navbar } from './components/Navbar';
import { ScrollSequenceHero } from './components/ScrollSequenceHero';
import { PortfolioExtensionStubs } from './components/PortfolioExtensionStubs';

const TOTAL_FRAMES = 180;

export const App: React.FC = () => {
  const { frames, loadedCount, totalFrames, progress, isInitialReady } =
    useFrameSequence(TOTAL_FRAMES);
  const audio = useBackgroundAudio('/audio/bg-music.mp3');
  const [heroEntered, setHeroEntered] = useState(false);

  const handleRevealStart = useCallback(() => {
    setHeroEntered(true);
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.25,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.4,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    // Handle smooth anchor clicks in Navbar
    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      const section = document.querySelector(hash);
      if (section instanceof HTMLElement) {
        e.preventDefault();
        lenis.scrollTo(section, { duration: 1.35 });
      }
    };

    document.addEventListener('click', handleAnchorClick);

    return () => {
      document.removeEventListener('click', handleAnchorClick);
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <>
      <div className="film-grain" aria-hidden="true" />
      <Preloader
        progress={progress}
        loadedCount={loadedCount}
        totalFrames={totalFrames}
        ready={isInitialReady}
        onRevealStart={handleRevealStart}
      />
      <Navbar audio={audio} />
      <ScrollSequenceHero
        frames={frames}
        totalFrames={totalFrames}
        ready={heroEntered}
      />
      <PortfolioExtensionStubs />
    </>
  );
};

export default App;
