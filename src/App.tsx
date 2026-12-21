import React, { useCallback, useEffect, useState } from 'react';
import Lenis from 'lenis';
import { useFrameSequence } from './hooks/useFrameSequence';
import { useBackgroundAudio } from './hooks/useBackgroundAudio';
import { Preloader } from './components/Preloader';
import { Navbar } from './components/Navbar';
import { ScrollSequenceHero } from './components/ScrollSequenceHero';
import { ExperienceTimeline } from './components/ExperienceTimeline';
import { PortfolioExtensionStubs } from './components/PortfolioExtensionStubs';
import { TechStackPage } from './components/TechStackPage';
import { ProjectsSection } from './components/ProjectsSection';
import { GitHubActivitySection } from './components/GitHubActivitySection';

const TOTAL_FRAMES = 180;

export const App: React.FC = () => {
  const audio = useBackgroundAudio('/audio/bg-music.mp3');
  const { frames, loadedCount, totalFrames, progress, isInitialReady } =
    useFrameSequence(TOTAL_FRAMES);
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
      <main>
        <PortfolioExtensionStubs />
        <ExperienceTimeline />
        <TechStackPage />
        <ProjectsSection />
        <GitHubActivitySection />
      </main>
      <footer className="site-footer">
        <div className="site-footer__inner">
          <span>AryanBose // OBSIDIAN &amp; CRIMSON EDITION</span>
          <span className="site-footer__accent">
            180 FRAMES LOCKED — READY FOR NEXT COMPONENTS
          </span>
        </div>
      </footer>
    </>
  );
};

export default App;
