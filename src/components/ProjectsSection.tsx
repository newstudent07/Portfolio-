import React, { useEffect, useState } from 'react';

interface ProjectItem {
  id: string;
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
}

const PROJECTS: ProjectItem[] = [
  {
    id: 'aryanbose-portfolio',
    index: 'PRJ // 01',
    year: '2026',
    category: 'Interactive Motion',
    title: 'AryanBose Sequence',
    tagline: 'Scroll-scrubbed 180-frame cinema portfolio',
    summary:
      'A high-frame-rate portrait experience pairing HiDPI HTML5 Canvas scrubbing, adaptive mobile/ultrawide reframing, and synchronized ambient audio.',
    role: 'Design & Creative Engineering',
    highlights: [
      '8-worker priority frame decoder with nearest-loaded fallback to prevent blank flashes during rapid scroll.',
      'Direct DOM ref updates inside requestAnimationFrame for zero React re-renders during 60/120fps scrubbing.',
      'Sub-1s crimson slit aperture preloader and continuous scroll-filling achievement timeline.',
    ],
    stack: ['React 19', 'TypeScript', 'Canvas 2D', 'Lenis'],
    status: 'LIVE // PHASE 02',
  },
  {
    id: 'rizz-club-builds',
    index: 'PRJ // 02',
    year: '2025 — PRESENT',
    category: 'Hackathon Systems',
    title: 'RIZZ CLUB Builds',
    tagline: 'Rapid full-stack hackathon prototypes',
    summary:
      'End-to-end hackathon products engineered under tight 24–48 hour sprints as Team Lead, bridging applied AI APIs with responsive frontend polish.',
    role: 'Team Lead & Full-Stack Builder',
    highlights: [
      'Led product scoping, system architecture, and task delegation across design and engineering tracks.',
      'Built real-time web interfaces backed by Node.js/Python endpoints and structured cloud persistence.',
      'Delivered live technical walkthroughs and pitch demos for judging panels.',
    ],
    stack: ['Node.js', 'Python', 'Gemini AI', 'PostgreSQL'],
    status: 'ACTIVE SQUAD',
  },
  {
    id: 'gsa-developer-hub',
    index: 'PRJ // 03',
    year: '2026',
    category: 'Campus Community',
    title: 'GSA Workshop Kit',
    tagline: 'Hands-on developer labs & AI starter templates',
    summary:
      'Curated technical session blueprints and starter repositories built to help campus developers ship modern web and AI workflows faster.',
    role: 'Google Student Ambassador',
    highlights: [
      'Structured progressive labs covering TypeScript UI architecture and multimodal Gemini integrations.',
      'Guided student teams from local prototype setup through clean Git/GitHub collaboration.',
    ],
    stack: ['TypeScript', 'Gemini', 'Vite', 'GitHub'],
    status: 'CAMPUS 2026',
  },
  {
    id: 'media-vision-pipeline',
    index: 'PRJ // 04',
    year: '2026',
    category: 'Media Tooling',
    title: 'Frame & Audio Kit',
    tagline: 'Automated vision cutout & lossless audio utilities',
    summary:
      'Python-powered media scripts for screen-to-alpha neon logo matting, portrait segmentation, and frame-accurate MP3 trimming for web delivery.',
    role: 'Tooling & Automation',
    highlights: [
      'Screen-to-alpha un-premultiplication preserving neon edge glow over dark surfaces without black halos.',
      'MPEG frame-level MP3 slicing for instant-loading background tracks without re-encoding loss.',
    ],
    stack: ['Python', 'OpenCV', 'Pillow', 'NumPy'],
    status: 'INTERNAL TOOLING',
  },
];

export const ProjectsSection: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  useEffect(() => {
    if (!selectedProject) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProject(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedProject]);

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
            Selected interactive builds, hackathon sprints, and media tooling
            engineered with an emphasis on motion, clarity, and speed.
          </p>
        </div>

        <div className="projects-slit" aria-hidden="true" />

        <div className="projects-grid">
          {PROJECTS.map((project) => (
            <article key={project.id} className="project-card">
              <div className="project-card__meta">
                <span className="project-card__index">{project.index}</span>
                <span className="project-card__year">{project.year}</span>
              </div>

              <div className="project-card__category">{project.category}</div>
              <h3 className="project-card__title">{project.title}</h3>
              <div className="project-card__tagline">{project.tagline}</div>
              <p className="project-card__summary">{project.summary}</p>

              <div className="project-card__footer">
                <div className="project-card__stack">
                  {project.stack.map((tech) => (
                    <span key={tech} className="project-card__chip">
                      {tech}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  className="project-card__action"
                  onClick={() => setSelectedProject(project)}
                >
                  <span>Inspect</span>
                  <span aria-hidden="true">↗</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {selectedProject && (
        <div
          className="project-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="project-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="project-modal__top">
              <span className="project-modal__index">
                {selectedProject.index} // {selectedProject.status}
              </span>
              <button
                type="button"
                className="project-modal__close"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
              >
                ESC / CLOSE
              </button>
            </div>

            <h3 id="project-modal-title" className="project-modal__title">
              {selectedProject.title}
            </h3>
            <div className="project-modal__role">
              {selectedProject.role} — {selectedProject.year}
            </div>

            <p className="project-modal__summary">{selectedProject.summary}</p>

            <div className="project-modal__subhead">ENGINEERING NOTES</div>
            <ul className="project-modal__list">
              {selectedProject.highlights.map((item) => (
                <li key={item} className="project-modal__point">
                  {item}
                </li>
              ))}
            </ul>

            <div className="project-modal__stack">
              {selectedProject.stack.map((tech) => (
                <span key={tech} className="project-card__chip">
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

