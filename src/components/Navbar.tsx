import React from 'react';
import { BackgroundAudioState } from '../hooks/useBackgroundAudio';

interface NavbarProps {
  audio: BackgroundAudioState;
}

export const Navbar: React.FC<NavbarProps> = ({ audio }) => {
  const active = audio.isPlaying && !audio.isMuted;

  return (
    <header className="site-nav">
      <nav aria-label="Primary navigation" className="site-nav__right">
        <ul className="site-nav__links">
          <li className="site-nav__item--home-anchor">
            <a href="#overview" className="site-nav__link">
              Overview
            </a>
          </li>
          <li className="site-nav__item--home-anchor">
            <a href="#modules" className="site-nav__link">
              Modules
            </a>
          </li>
          <li>
            <a href="#achievements" className="site-nav__link">
              Achievements
            </a>
          </li>
          <li>
            <a href="#tech-stack" className="site-nav__link">
              Tech Stack
            </a>
          </li>
          <li>
            <a href="#projects" className="site-nav__link">
              Projects
            </a>
          </li>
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
      </nav>
    </header>
  );
};
