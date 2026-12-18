import React, { useEffect, useRef } from 'react';

interface ExperienceItem {
  id: string;
  monogram: string;
  iconSrc?: string;
  company: string;
  role: string;
  period: string;
  highlights: string[];
  tags: string[];
}

const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'google-student-ambassador',
    monogram: 'GSA',
    iconSrc: '/icons/gsa-logo.png',
    company: 'Google Student Ambassador',
    role: 'Google — Campus & Developer Community',
    period: '2026',
    highlights: [
      'Represented Google technologies and developer programs on campus through workshops and technical sessions.',
      'Mentored student builders on modern web engineering, AI tools, and collaborative project delivery.',
    ],
    tags: ['Leadership', 'Community', 'Google'],
  },
  {
    id: 'rizz-club',
    monogram: 'RC',
    iconSrc: '/icons/rizz-club-logo.png',
    company: 'RIZZ CLUB',
    role: 'Team Lead — Hackathon Team',
    period: '2025 — PRESENT',
    highlights: [
      'Led a multi-disciplinary hackathon squad from rapid ideation and system architecture to working full-stack builds.',
      'Directed product scope, frontend motion engineering, and live pitch presentations under tight sprint deadlines.',
    ],
    tags: ['Team Lead', 'Hackathons', 'Rapid Prototyping'],
  },
];

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export const ExperienceTimeline: React.FC = () => {
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const railTrackRef = useRef<HTMLDivElement | null>(null);
  const railFillRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const timeline = timelineRef.current;
    const railTrack = railTrackRef.current;
    const railFill = railFillRef.current;
    if (!timeline || !railTrack || !railFill) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let smoothedProgress = 0;
    let rafId = 0;

    const syncRailGeometryAndProgress = () => {
      const items = Array.from(
        timeline.querySelectorAll<HTMLElement>('.timeline-item'),
      );
      const nodes = Array.from(
        timeline.querySelectorAll<HTMLElement>('.timeline-node'),
      );
      const firstNode = nodes[0];
      const lastNode = nodes[nodes.length - 1];
      if (!firstNode || !lastNode) return;

      const timelineRect = timeline.getBoundingClientRect();
      const firstRect = firstNode.getBoundingClientRect();
      const lastRect = lastNode.getBoundingClientRect();

      const startCenterY =
        firstRect.top + firstRect.height * 0.5 - timelineRect.top;
      const endCenterY = lastRect.top + lastRect.height * 0.5 - timelineRect.top;
      const trackHeight = Math.max(1, endCenterY - startCenterY);
      const centerX =
        firstRect.left + firstRect.width * 0.5 - timelineRect.left;

      railTrack.style.top = `${startCenterY.toFixed(1)}px`;
      railTrack.style.height = `${trackHeight.toFixed(1)}px`;
      railTrack.style.left = `${centerX.toFixed(1)}px`;

      // Viewport reading line: 58% down viewport, blending smoothly to bottom near page end
      const vh = window.innerHeight;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
      const scrollRemaining = Math.max(0, maxScroll - window.scrollY);
      const bottomZone = vh * 0.45;
      const bottomBlend =
        scrollRemaining < bottomZone && maxScroll > 0
          ? 1 - scrollRemaining / bottomZone
          : 0;

      const baseTriggerY = vh * 0.58;
      const trackStartViewportY = firstRect.top + firstRect.height * 0.5;
      const trackEndViewportY = lastRect.top + lastRect.height * 0.5;
      const triggerY =
        baseTriggerY +
        (Math.max(baseTriggerY, trackEndViewportY + 4) - baseTriggerY) *
          bottomBlend;

      const targetProgress = clamp01(
        (triggerY - trackStartViewportY) / trackHeight,
      );

      if (prefersReducedMotion) {
        smoothedProgress = targetProgress;
      } else {
        const diff = targetProgress - smoothedProgress;
        if (Math.abs(diff) < 0.0005) {
          smoothedProgress = targetProgress;
        } else {
          smoothedProgress += diff * 0.16;
        }
      }

      railFill.style.transform = `scaleY(${smoothedProgress.toFixed(4)})`;

      const fillHeadViewportY =
        trackStartViewportY + smoothedProgress * trackHeight;

      nodes.forEach((node, idx) => {
        const item = items[idx];
        if (!item) return;

        const nRect = node.getBoundingClientRect();
        const nodeCenterY = nRect.top + nRect.height * 0.5;
        const reached =
          idx === 0
            ? smoothedProgress > 0.002 || fillHeadViewportY >= nodeCenterY - 2
            : fillHeadViewportY >= nodeCenterY - 3;

        item.classList.toggle('timeline-item--reached', reached);
      });
    };

    const tick = () => {
      syncRailGeometryAndProgress();
      rafId = window.requestAnimationFrame(tick);
    };

    syncRailGeometryAndProgress();
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [EXPERIENCES.length]);

  return (
    <section
      id="achievements"
      className="experience-section"
      aria-labelledby="achievements-heading"
    >
      <div className="experience-section__inner">
        <div className="experience-grid">
          <div className="experience-intro">
            <div className="experience-intro__eyebrow">02 / MILESTONES</div>
            <h2 id="achievements-heading" className="experience-intro__title">
              Achievements
            </h2>
            <p className="experience-intro__desc">
              Key milestones across campus leadership, hackathon team direction,
              and creative engineering.
            </p>
            <div className="experience-intro__note">2 MILESTONES // 2025 — 2026</div>
          </div>

          <div ref={timelineRef} className="experience-timeline" role="list">
            <div
              ref={railTrackRef}
              className="experience-rail"
              aria-hidden="true"
            >
              <div ref={railFillRef} className="experience-rail__fill" />
            </div>

            {EXPERIENCES.map((item, idx) => (
              <article
                key={item.id}
                role="listitem"
                className={`timeline-item ${idx === 0 ? 'timeline-item--reached' : ''}`}
              >
                <div className="timeline-item__rail" aria-hidden="true">
                  {idx === 0 ? (
                    <span className="timeline-node timeline-node--featured">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="timeline-node__icon"
                      >
                        <rect x="3" y="7" width="18" height="13" rx="2" />
                        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                    </span>
                  ) : (
                    <span className="timeline-node timeline-node--dot" />
                  )}
                </div>

                <div className="timeline-item__content">
                  <div className="timeline-item__header">
                    <span className="timeline-item__monogram" aria-hidden="true">
                      {item.iconSrc ? (
                        <img
                          src={item.iconSrc}
                          alt=""
                          className="timeline-item__logo"
                          decoding="async"
                        />
                      ) : (
                        item.monogram
                      )}
                    </span>
                    <div>
                      <h3 className="timeline-item__company">{item.company}</h3>
                      <p className="timeline-item__role">{item.role}</p>
                    </div>
                  </div>

                  <div className="timeline-item__period">{item.period}</div>

                  <ul className="timeline-item__list">
                    {item.highlights.map((point) => (
                      <li key={point} className="timeline-item__point">
                        {point}
                      </li>
                    ))}
                  </ul>

                  <div className="timeline-item__tags">
                    {item.tags.map((tag) => (
                      <span key={tag} className="timeline-item__tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
