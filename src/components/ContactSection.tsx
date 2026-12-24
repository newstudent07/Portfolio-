import React, { useState } from 'react';

interface ContactChannel {
  id: string;
  label: string;
  value: string;
  href?: string;
  external?: boolean;
  copyable?: boolean;
  pending?: boolean;
}

const CONTACT_CHANNELS: ContactChannel[] = [
  {
    id: 'github',
    label: 'GITHUB',
    value: '@newstudent07',
    href: 'https://github.com/newstudent07',
    external: true,
  },
  {
    id: 'linkedin',
    label: 'LINKEDIN',
    value: 'Add LinkedIn profile URL',
    pending: true,
  },
  {
    id: 'phone',
    label: 'CONTACT NO.',
    value: '+91 6291211959',
    href: 'tel:+916291211959',
    copyable: true,
  },
  {
    id: 'instagram',
    label: 'INSTAGRAM',
    value: '@its_aryan_bose',
    href: 'https://www.instagram.com/its_aryan_bose/',
    external: true,
  },
];

export const ContactSection: React.FC = () => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (id: string, value: string) => {
    if (!navigator.clipboard) return;
    void navigator.clipboard.writeText(value).then(() => {
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === id ? null : curr));
      }, 1800);
    });
  };

  return (
    <section
      id="contact"
      className="contact-section"
      aria-labelledby="contact-heading"
    >
      <div className="contact-section__inner">
        <div className="contact-layout">
          <div className="contact-intro">
            <div className="contact-intro__eyebrow">05 / DIRECT CONTACT</div>
            <h2 id="contact-heading" className="contact-intro__title">
              Let&apos;s <span>Connect.</span>
            </h2>
            <p className="contact-intro__subtitle">
              Available for product builds, hackathon collaborations, and
              creative engineering work.
            </p>
            <div className="contact-intro__slit" aria-hidden="true" />
          </div>

          <ul className="contact-list" aria-label="Contact channels">
            {CONTACT_CHANNELS.map((item) => (
              <li key={item.id} className="contact-row">
                <span className="contact-row__label">{item.label}</span>

                {item.href ? (
                  <div className="contact-row__action-group">
                    <a
                      href={item.href}
                      target={item.external ? '_blank' : undefined}
                      rel={item.external ? 'noopener noreferrer' : undefined}
                      className="contact-row__link"
                    >
                      <span
                        className={`contact-row__value${item.id === 'phone' ? ' contact-row__value--mono' : ''}`}
                      >
                        {item.value}
                      </span>
                      <span className="contact-row__arrow" aria-hidden="true">
                        ↗
                      </span>
                    </a>

                    {item.copyable && (
                      <button
                        type="button"
                        className="contact-row__copy"
                        onClick={() => handleCopy(item.id, item.value)}
                      >
                        {copiedId === item.id ? 'COPIED' : 'COPY'}
                      </button>
                    )}
                  </div>
                ) : (
                  <span className="contact-row__pending">{item.value}</span>
                )}
              </li>
            ))}
          </ul>
        </div>

        <blockquote className="contact-quote">
          <p className="contact-quote__text">
            &ldquo;The best way to predict the future is to invent it.&rdquo;
          </p>
          <footer className="contact-quote__author">— ALAN KAY</footer>
        </blockquote>
      </div>
    </section>
  );
};
