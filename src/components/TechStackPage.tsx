import React, { useState } from 'react';

type StackCategory =
  | 'All'
  | 'Frontend & Motion'
  | 'Backend & Systems'
  | 'AI & Tooling';

interface StackItem {
  id: string;
  monogram: string;
  name: string;
  category: Exclude<StackCategory, 'All'>;
  role: string;
  description: string;
  tags: string[];
}

const CATEGORIES: StackCategory[] = [
  'All',
  'Frontend & Motion',
  'Backend & Systems',
  'AI & Tooling',
];

const STACK_ITEMS: StackItem[] = [
  {
    id: 'react-ts',
    monogram: 'TS',
    name: 'React 19 & TypeScript',
    category: 'Frontend & Motion',
    role: 'Core UI Architecture',
    description:
      'Strict typed component systems, custom hooks, and zero-re-render ref-driven DOM pipelines.',
    tags: ['Strict TS', 'Hooks', 'SPA'],
  },
  {
    id: 'canvas-motion',
    monogram: '2D',
    name: 'HTML5 Canvas & rAF',
    category: 'Frontend & Motion',
    role: 'Frame-by-Frame Scrubbing',
    description:
      'HiDPI adaptive rendering, progressive frame decoding, and damped scroll interpolation.',
    tags: ['Canvas API', '60/120fps', 'Adaptive'],
  },
  {
    id: 'lenis-css',
    monogram: 'LN',
    name: 'Lenis & Custom CSS',
    category: 'Frontend & Motion',
    role: 'Smooth Scroll & Design Tokens',
    description:
      'Inertia scroll smoothing paired with responsive clamp() typography and CSS color grading.',
    tags: ['Lenis', 'Fluid Layout', 'A11y'],
  },
  {
    id: 'vite',
    monogram: 'VT',
    name: 'Vite 6',
    category: 'Frontend & Motion',
    role: 'Bundling & HMR',
    description:
      'Instant dev server updates, static asset optimization, and clean production chunking.',
    tags: ['ESM', 'Fast Refresh', 'Build'],
  },
  {
    id: 'node-express',
    monogram: 'ND',
    name: 'Node.js & REST APIs',
    category: 'Backend & Systems',
    role: 'Server & Services',
    description:
      'Scalable API endpoints, real-time integrations, and hackathon-ready backend services.',
    tags: ['APIs', 'Auth', 'WebSockets'],
  },
  {
    id: 'python',
    monogram: 'PY',
    name: 'Python & Media Pipelines',
    category: 'Backend & Systems',
    role: 'Automation & Vision',
    description:
      'Scripting, OpenCV/Pillow image processing, audio trimming, and rapid backend prototyping.',
    tags: ['OpenCV', 'NumPy', 'Automation'],
  },
  {
    id: 'databases',
    monogram: 'DB',
    name: 'PostgreSQL & Firebase',
    category: 'Backend & Systems',
    role: 'Persistence & Sync',
    description:
      'Structured relational schemas alongside real-time cloud storage for fast product shipping.',
    tags: ['SQL', 'Realtime', 'Cloud'],
  },
  {
    id: 'gemini-ai',
    monogram: 'AI',
    name: 'Google Gemini & AI Workflows',
    category: 'AI & Tooling',
    role: 'Applied AI Engineering',
    description:
      'Building multimodal workflows, campus workshops, and intelligent developer tooling.',
    tags: ['Gemini', 'Multimodal', 'Agents'],
  },
  {
    id: 'git-deploy',
    monogram: 'GH',
    name: 'Git, GitHub & Deployment',
    category: 'AI & Tooling',
    role: 'Version Control & CI',
    description:
      'Clean branch workflows, static edge deployments, and cross-device performance tuning.',
    tags: ['Git', 'GitHub', 'Edge Hosting'],
  },
];

export const TechStackPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<StackCategory>('All');

  const visibleItems =
    selectedCategory === 'All'
      ? STACK_ITEMS
      : STACK_ITEMS.filter((item) => item.category === selectedCategory);

  return (
    <section
      id="tech-stack"
      className="tech-page"
      aria-labelledby="tech-stack-heading"
    >
      <div className="tech-page__inner">
        <div className="tech-page__header">
          <div className="tech-page__eyebrow">03 / CAPABILITIES &amp; TOOLS</div>

          <h2 id="tech-stack-heading" className="tech-page__title">
            Tech Stack <span>&amp; Craft.</span>
          </h2>

          <p className="tech-page__subtitle">
            Technologies and engineering workflows powering responsive motion,
            real-time interfaces, and rapid hackathon builds.
          </p>

          <div className="tech-page__slit" aria-hidden="true" />

          <div
            className="tech-page__filters"
            role="tablist"
            aria-label="Filter tech stack by category"
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`tech-filter-btn ${active ? 'tech-filter-btn--active' : ''}`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="tech-grid" aria-label="Technology stack items">
          {visibleItems.map((item) => (
            <article key={item.id} className="tech-card">
              <div className="tech-card__top">
                <span className="tech-card__monogram" aria-hidden="true">
                  {item.monogram}
                </span>
                <span className="tech-card__category">{item.category}</span>
              </div>

              <h3 className="tech-card__name">{item.name}</h3>
              <div className="tech-card__role">{item.role}</div>
              <p className="tech-card__desc">{item.description}</p>

              <div className="tech-card__tags">
                {item.tags.map((tag) => (
                  <span key={tag} className="tech-card__tag">
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
