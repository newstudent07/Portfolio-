import React from 'react';
import { GitHubActivitySection } from './GitHubActivitySection';

interface SkillTile {
  code: string;
  label: string;
}

interface SkillGroup {
  title: string;
  items: SkillTile[];
}

const SKILL_GROUPS: SkillGroup[] = [
  {
    title: 'UI / UX',
    items: [
      { code: 'FIGMA', label: 'Figma' },
      { code: 'STITCH', label: 'Stitch' },
      { code: 'FLOW', label: 'Google Flow' },
    ],
  },
  {
    title: 'Frontend & Core',
    items: [
      { code: 'HTML', label: 'HTML' },
      { code: 'CSS', label: 'CSS' },
      { code: 'JS', label: 'JavaScript' },
      { code: 'TS', label: 'TypeScript' },
    ],
  },
  {
    title: 'Backend & Databases',
    items: [
      { code: 'NODE', label: 'Node.js' },
      { code: 'PY', label: 'Python' },
      { code: 'MYSQL', label: 'MySQL' },
      { code: 'MONGO', label: 'MongoDB' },
    ],
  },
  {
    title: 'Cloud, Hosting & Git',
    items: [
      { code: 'GCP', label: 'GCP' },
      { code: 'AWS', label: 'AWS' },
      { code: 'VERCEL', label: 'Vercel' },
      { code: 'NTL', label: 'Netlify' },
      { code: 'NC', label: 'Namecheap' },
      { code: 'HOST', label: 'Hostinger' },
      { code: 'GIT', label: 'Git & GitHub' },
    ],
  },
  {
    title: 'AI & ML',
    items: [
      { code: 'GEMINI', label: 'Gemini' },
      { code: 'CLAUDE', label: 'Claude' },
      { code: 'GPT', label: 'ChatGPT' },
      { code: 'GROK', label: 'Grok' },
      { code: 'HF', label: 'Hugging Face' },
      { code: 'TF', label: 'TensorFlow' },
    ],
  },
  {
    title: 'IDE / Editors',
    items: [
      { code: 'AGY', label: 'Antigravity' },
      { code: 'VSC', label: 'VS Code' },
      { code: 'CURSOR', label: 'Cursor' },
    ],
  },
];

export const TechStackPage: React.FC = () => {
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
        </div>

        <div className="tech-workbench">
          <div className="tech-skills" aria-labelledby="tools-skills-heading">
            <div className="tech-skills__header">
              <span className="tech-skills__emblem" aria-hidden="true" />
              <h3 id="tools-skills-heading" className="tech-skills__title">
                Tools &amp; Skills
              </h3>
            </div>

            <div className="tech-skills__groups">
              {SKILL_GROUPS.map((group) => (
                <div key={group.title} className="tech-skills__group">
                  <div className="tech-skills__group-label">{group.title}</div>
                  <div className="tech-skills__row">
                    {group.items.map((skill) => (
                      <div key={skill.code} className="tech-skill-tile">
                        <span className="tech-skill-tile__code">
                          {skill.code}
                        </span>
                        <span className="tech-skill-tile__label">
                          {skill.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <GitHubActivitySection embedded />
        </div>
      </div>
    </section>
  );
};
