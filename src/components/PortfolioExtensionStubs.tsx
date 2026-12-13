import React from 'react';

const UPCOMING_MODULES = [
  {
    index: 'MOD // 01',
    title: 'Selected Works & Case Studies',
    description:
      'Modular showcase slots graded in obsidian & crimson—ready to populate with your project imagery, interactive previews, and role breakdowns.',
  },
  {
    index: 'MOD // 02',
    title: 'About, Stack & Timeline',
    description:
      'Editorial biography and technical capabilities structured to inherit the exact charcoal-and-scarlet typography scale.',
  },
  {
    index: 'MOD // 03',
    title: 'Direct Contact & Socials',
    description:
      'Minimalist inquiry drawer, copy-to-clipboard email, and external links calibrated to complete the scroll narrative.',
  },
];

export const PortfolioExtensionStubs: React.FC = () => {
  return (
    <main className="portfolio-body">
      <div className="portfolio-body__inner">
        <section id="overview" aria-labelledby="overview-heading">
          <div className="portfolio-divider">
            <span>SEQUENCE COMPLETE // 180 FRAMES</span>
            <span className="portfolio-divider__tag">PHASE 01 ACTIVE</span>
          </div>

          <div className="portfolio-intro-grid">
            <h2 id="overview-heading" className="portfolio-intro__heading">
              A scroll-driven visual foundation graded to your{' '}
              <span>crimson slit</span> aesthetic.
            </h2>

            <div className="portfolio-intro__copy">
              <p>
                Every frame from <code>001</code> to <code>180</code> is
                progressively decoded into an offscreen image cache and rendered
                onto a HiDPI canvas with damped scroll inertia—keeping motion
                fluid across 60Hz and 120Hz displays.
              </p>
              <p>
                Below this threshold, the layout transitions cleanly from the
                pinned studio sequence into modular portfolio sections ready for
                the additional components you specify next.
              </p>
            </div>
          </div>
        </section>

        <section
          id="modules"
          className="portfolio-slots"
          aria-label="Upcoming portfolio modules"
        >
          {UPCOMING_MODULES.map((mod) => (
            <article key={mod.index} className="slot-card">
              <div className="slot-card__index">{mod.index}</div>
              <h3 className="slot-card__title">{mod.title}</h3>
              <p className="slot-card__desc">{mod.description}</p>
            </article>
          ))}
        </section>

        <footer className="site-footer">
          <span>AryanBose // OBSIDIAN &amp; CRIMSON EDITION</span>
          <span className="site-footer__accent">
            180 FRAMES LOCKED — READY FOR NEXT COMPONENTS
          </span>
        </footer>
      </div>
    </main>
  );
};

