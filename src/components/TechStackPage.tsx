import React from 'react';
import { GitHubActivitySection } from './GitHubActivitySection';
import { SectionErrorBoundary } from './SectionErrorBoundary';

interface SkillTile {
  code: string;
  label: string;
  icon?: string;
}

interface SkillGroup {
  title: string;
  items: SkillTile[];
}

const SKILL_GROUPS: SkillGroup[] = [
  {
    title: 'UI / UX',
    items: [
      { code: 'FIGMA', label: 'Figma', icon: '/icons/figma-logo.png' },
      { code: 'STITCH', label: 'Stitch' },
      { code: 'FLOW', label: 'Google Flow', icon: '/icons/flow-logo.png' },
    ],
  },
  {
    title: 'Frontend & Core',
    items: [
      { code: 'HTML', label: 'HTML', icon: '/icons/html-logo.png' },
      { code: 'CSS', label: 'CSS', icon: '/icons/css-logo.png' },
      { code: 'JS', label: 'JavaScript', icon: '/icons/js-logo.png' },
      { code: 'TS', label: 'TypeScript', icon: '/icons/ts-logo.png' },
    ],
  },
  {
    title: 'Backend & Databases',
    items: [
      { code: 'NODE', label: 'Node.js', icon: '/icons/node-logo.png' },
      { code: 'PY', label: 'Python', icon: '/icons/python-logo.png' },
      { code: 'MYSQL', label: 'MySQL', icon: '/icons/mysql-logo.png' },
      { code: 'MONGO', label: 'MongoDB', icon: '/icons/mongo-logo.png' },
      { code: 'SUPA', label: 'Supabase', icon: '/icons/supabase-logo.png' },
    ],
  },
  {
    title: 'Cloud, Hosting & Git',
    items: [
      { code: 'GCP', label: 'GCP', icon: '/icons/gcp-logo.png' },
      { code: 'AWS', label: 'AWS', icon: '/icons/aws-logo.png' },
      { code: 'VERCEL', label: 'Vercel', icon: '/icons/vercel-logo.png' },
      { code: 'NTL', label: 'Netlify', icon: '/icons/netlify-logo.png' },
      { code: 'NC', label: 'Namecheap', icon: '/icons/namecheap-logo.png' },
      { code: 'HOST', label: 'Hostinger', icon: '/icons/hostinger-logo.png' },
      { code: 'GIT', label: 'Git & GitHub', icon: '/icons/git-logo.png' },
    ],
  },
  {
    title: 'AI & ML',
    items: [
      { code: 'GEMINI', label: 'Gemini', icon: '/icons/gemini-logo.png' },
      { code: 'CLAUDE', label: 'Claude', icon: '/icons/claude-logo.png' },
      { code: 'GPT', label: 'ChatGPT', icon: '/icons/gpt-logo.png' },
      { code: 'GROK', label: 'Grok', icon: '/icons/grok-logo.png' },
      { code: 'HF', label: 'Hugging Face', icon: '/icons/huggingface-logo.png' },
      { code: 'TF', label: 'TensorFlow', icon: '/icons/tensorflow-logo.png' },
    ],
  },
  {
    title: 'IDE / Editors',
    items: [
      { code: 'AGY', label: 'Antigravity', icon: '/icons/antigravity-logo.png' },
      { code: 'VSC', label: 'VS Code', icon: '/icons/vscode-logo.png' },
      { code: 'CURSOR', label: 'Cursor', icon: '/icons/cursor-logo.png' },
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
                        {skill.icon ? (
                          <img
                            src={skill.icon}
                            alt=""
                            className="tech-skill-tile__icon"
                            loading="lazy"
                            aria-hidden="true"
                          />
                        ) : (
                          <span className="tech-skill-tile__code">
                            {skill.code}
                          </span>
                        )}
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

          <SectionErrorBoundary>
            <GitHubActivitySection embedded />
          </SectionErrorBoundary>
        </div>
      </div>
    </section>
  );
};
