import React, { useEffect, useState } from 'react';
import { BackgroundAudioState } from '../hooks/useBackgroundAudio';

interface NavbarProps {
  audio: BackgroundAudioState;
}

const NAV_ITEMS = [
  { href: '#overview', index: '01', label: 'Overview' },
  { href: '#modules', index: '02', label: 'Modules' },
  { href: '#achievements', index: '03', label: 'Achievements' },
  { href: '#tech-stack', index: '04', label: 'Tech Stack' },
  { href: '#projects', index: '05', label: 'Projects' },
  { href: '#github-activity', index: '06', label: 'GitHub' },
];

export const Navbar: React.FC<NavbarProps> = ({ audio }) => {
  const active = audio.isPlaying && !audio.isMuted;
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  return (
    <>
      <header className="site-nav">
        <nav aria-label="Primary navigation" className="site-nav__right">
          <ul className="site-nav__links">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="site-nav__link">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={audio.toggleMute}
            className={`sound-toggle ${active ? 'sound-toggle--active' : ''}`}
            aria-label={active ? 'Mute background music' : 'Play background music'}
            aria-pressed={active}
          >
            <span className="sound-toggle__bars" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span className="sound-toggle__label">
              {audio.isMuted ? 'MUTED' : 'SOUND'}
            </span>
          </button>

          <button
            type="button"
            className={`nav-menu-toggle ${menuOpen ? 'nav-menu-toggle--open' : ''}`}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            <span>{menuOpen ? 'CLOSE' : 'MENU'}</span>
          </button>
        </nav>
      </header>

      {menuOpen && (
        <div
          id="mobile-navigation-drawer"
          className="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          data-lenis-prevent
          onClick={() => setMenuOpen(false)}
        >
          <ul
            className="mobile-nav-drawer__list"
            onClick={(e) => e.stopPropagation()}
          >
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="mobile-nav-drawer__link"
                  onClick={() => setMenuOpen(false)}
                >
                  <span className="mobile-nav-drawer__index">{item.index}</span>
                  <span>{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
};
