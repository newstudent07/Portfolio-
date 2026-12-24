import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useOutsideClick } from '../hooks/useOutsideClick';

interface ProjectItem {
  id: string;
  code: string;
  index: string;
  year: string;
  category: string;
  title: string;
  tagline: string;
  summary: string;
  role: string;
  highlights: string[];
  stack: string[];
  status: string;
  url: string;
  ctaText: string;
}

const PROJECTS: ProjectItem[] = [
  {
    id: 'twirl-and-flora',
    code: '01',
    index: 'PRJ // 01',
    year: '2026',
    category: 'Editorial Web Design',
    title: 'Twirl & Flora',
    tagline: 'Curated Botanical Elegance & Everlasting Blooms',
    summary:
      'A bespoke floral showcase and botanical brand experience featuring refined visual hierarchy, curated arrangements, and responsive Vercel hosting.',
    role: 'Frontend Design & Development',
    highlights: [
      'Crafted an editorial botanical presentation focused on warm typography and clean product storytelling.',
      'Built responsive layouts tailored for seamless mobile and desktop browsing.',
      'Deployed live on Vercel edge infrastructure for fast static delivery.',
    ],
    stack: ['HTML', 'CSS', 'JavaScript', 'Vercel'],
    status: 'LIVE SITE',
    url: 'https://twirlandflora.vercel.app/',
    ctaText: 'Live Site',
  },
  {
    id: 'geoshield-ner',
    code: '02',
    index: 'PRJ // 02',
    year: '2026',
    category: 'Disaster AI // SIH 2026',
    title: 'GeoShield-NER',
    tagline: 'AI-Enabled Landslide Risk Monitoring & Early Warning System',
    summary:
      'Proactive landslide risk platform for India’s North Eastern Region (Aizawl & NH-29 corridor), combining rainfall saturation mechanics and spatial gradient boosting for 6–24h early warnings.',
    role: 'AI & Systems Engineering',
    highlights: [
      'Models ~150 high-density pilot cells across Aizawl, Mizoram and the NH-29 arterial mountain corridor.',
      'Integrates live Open-Meteo rainfall feeds with a monsoon scenario engine (0–200 mm simulation).',
      'Designed around Cartosat DEM terrain baselines and offline-resilient hazard validation.',
    ],
    stack: ['Python', 'ML', 'Open-Meteo', 'GitHub'],
    status: 'OPEN SOURCE',
    url: 'https://github.com/newstudent07/GeoShield-NER',
    ctaText: 'GitHub',
  },
  {
    id: 'jeevan-bhoj',
    code: '03',
    index: 'PRJ // 03',
    year: '2026',
    category: 'Social Impact // AI Platform',
    title: 'Jeevan Bhoj',
    tagline: 'Share the Meal. Spread the Smile.',
    summary:
      'AI-powered food redistribution platform built to reduce food waste and fight hunger by connecting donors, shelters, volunteers, and admins in one unified workflow.',
    role: 'Full-Stack & Product Engineering',
    highlights: [
      'Multi-role routes (/donor, /shelter, /volunteer, /admin) supporting coordinated meal handoffs.',
      'Responsive TypeScript and Next.js interface with dark/light theme support.',
      'Deployed live on Vercel for real-time community access.',
    ],
    stack: ['TypeScript', 'Next.js', 'Tailwind', 'Vercel'],
    status: 'LIVE SITE',
    url: 'https://jeevan-bhoj.vercel.app/',
    ctaText: 'Live Site',
  },
  {
    id: 'text-summarizer',
    code: '04',
    index: 'PRJ // 04',
    year: '2025',
    category: 'NLP Utility // Basic Project',
    title: 'Text Summarizer',
    tagline: 'Long-form text condensation in Python',
    summary:
      'A foundational Python project built to condense lengthy text forms into shorter, readable summaries.',
    role: 'Python Developer',
    highlights: [
      'Processes multi-paragraph text input to extract concise key takeaways.',
      'Lightweight, straightforward Python implementation created as a core NLP learning build.',
    ],
    stack: ['Python', 'NLP', 'GitHub'],
    status: 'BASIC PROJECT',
    url: 'https://github.com/newstudent07/summarizer',
    ctaText: 'GitHub',
  },
];

export const ProjectsSection: React.FC = () => {
  const [active, setActive] = useState<ProjectItem | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const headingId = useId();

  const closeModal = useCallback(() => {
    setActive(null);
  }, []);

  useOutsideClick(modalRef, closeModal);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActive(null);
      }
    };

    if (active) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [active]);

  return (
    <section
      id="projects"
      className="projects-section"
      aria-labelledby="projects-heading"
    >
      <div className="projects-section__inner">
        <div className="projects-header">
          <div>
            <div className="projects-header__eyebrow">04 / SELECTED WORKS</div>
            <h2 id="projects-heading" className="projects-header__title">
              Projects <span>in Motion.</span>
            </h2>
          </div>

          <p className="projects-header__subtitle">
            Selected web apps, AI risk-monitoring systems, and foundational
            Python builds. Select any project row to expand engineering notes.
          </p>
        </div>

        <div className="projects-slit" aria-hidden="true" />

        <ul className="expandable-list" aria-label="Selected projects">
          {PROJECTS.map((project) => (
            <li key={project.id}>
              <div
                role="button"
                tabIndex={0}
                className="expandable-row"
                onClick={() => setActive(project)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActive(project);
                  }
                }}
              >
                <div className="expandable-row__left">
                  <div className="expandable-row__thumb" aria-hidden="true">
                    <span className="expandable-row__code">{project.code}</span>
                    <span className="expandable-row__slit" />
                  </div>

                  <div className="expandable-row__info">
                    <div className="expandable-row__meta">
                      <span>{project.category}</span>
                      <span>{project.year}</span>
                    </div>
                    <h3 className="expandable-row__title">{project.title}</h3>
                    <p className="expandable-row__tagline">{project.tagline}</p>
                  </div>
                </div>

                <div className="expandable-row__right">
                  <div className="expandable-row__chips">
                    {project.stack.slice(0, 3).map((tech) => (
                      <span key={tech} className="project-card__chip">
                        {tech}
                      </span>
                    ))}
                  </div>

                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="expandable-row__cta"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span>{project.ctaText}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {active && (
        <div
          className="expandable-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby={headingId}
        >
          <div ref={modalRef} className="expandable-modal" data-lenis-prevent>
            <button
              type="button"
              className="expandable-modal__close"
              onClick={closeModal}
              aria-label="Close expanded project details"
            >
              <svg
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>

            <div className="expandable-modal__hero">
              <div className="expandable-modal__hero-top">
                <span className="expandable-modal__index">
                  {active.index} // {active.status}
                </span>
                <span className="expandable-modal__year">{active.year}</span>
              </div>
              <div className="expandable-modal__hero-title">
                {active.title}
              </div>
              <div className="expandable-modal__hero-slit" aria-hidden="true" />
            </div>

            <div className="expandable-modal__content">
              <div className="expandable-modal__head">
                <div>
                  <h3 id={headingId} className="expandable-modal__title">
                    {active.title}
                  </h3>
                  <p className="expandable-modal__role">
                    {active.role} — {active.category}
                  </p>
                </div>

                <a
                  href={active.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="expandable-modal__cta"
                >
                  <span>{active.ctaText}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>

              <div className="expandable-modal__body" data-lenis-prevent>
                <p className="expandable-modal__summary">{active.summary}</p>

                <div className="expandable-modal__subhead">
                  ENGINEERING NOTES
                </div>
                <ul className="expandable-modal__list">
                  {active.highlights.map((item) => (
                    <li key={item} className="expandable-modal__point">
                      {item}
                    </li>
                  ))}
                </ul>

                <div className="expandable-modal__stack">
                  {active.stack.map((tech) => (
                    <span key={tech} className="project-card__chip">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
