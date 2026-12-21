import React, { useMemo, useRef, useState } from 'react';
import {
  ContributionDay,
  ContributionLevel,
  useGitHubContributions,
} from '../hooks/useGitHubContributions';

const GITHUB_USERNAME = 'newstudent07';
const GITHUB_PROFILE_URL = `https://github.com/${GITHUB_USERNAME}`;

const LEVEL_CLASS: Record<ContributionLevel, string> = {
  NONE: 'gh-cell--0',
  FIRST_QUARTILE: 'gh-cell--1',
  SECOND_QUARTILE: 'gh-cell--2',
  THIRD_QUARTILE: 'gh-cell--3',
  FOURTH_QUARTILE: 'gh-cell--4',
};

const WEEKDAY_LABELS = [
  { row: 2, label: 'Mon' },
  { row: 4, label: 'Wed' },
  { row: 6, label: 'Fri' },
];

interface TooltipState {
  day: ContributionDay;
  x: number;
  y: number;
}

function formatContributionDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dateObj = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dateObj);
}

function formatContributionLabel(day: ContributionDay): string {
  const countText =
    day.contributionCount === 0
      ? 'No contributions'
      : day.contributionCount === 1
        ? '1 contribution'
        : `${day.contributionCount} contributions`;
  return `${countText} on ${formatContributionDate(day.date)}`;
}

interface GitHubActivitySectionProps {
  embedded?: boolean;
}

export const GitHubActivitySection: React.FC<GitHubActivitySectionProps> = ({
  embedded = false,
}) => {
  const { data, status, isRefreshing, error, errorCode, refresh } =
    useGitHubContributions(GITHUB_USERNAME);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const monthSpans = useMemo(() => {
    if (!data) return [];
    let colCursor = 1;
    return data.months.map((month) => {
      const startCol = colCursor;
      const span = Math.max(0, month.totalWeeks);
      colCursor += span;
      return {
        key: `${month.year}-${month.name}-${startCol}`,
        name: month.name,
        startCol,
        span,
      };
    });
  }, [data]);

  const showTooltipForCell = (
    target: HTMLElement,
    day: ContributionDay,
  ) => {
    const card = cardRef.current;
    if (!card) return;
    const cardRect = card.getBoundingClientRect();
    const cellRect = target.getBoundingClientRect();
    const rawX = cellRect.left + cellRect.width * 0.5 - cardRect.left;
    const halfTip = Math.min(132, cardRect.width * 0.44);
    const clampedX = Math.min(
      Math.max(halfTip, rawX),
      Math.max(halfTip, cardRect.width - halfTip),
    );
    const y = cellRect.top - cardRect.top;
    setTooltip({ day, x: clampedX, y });
  };

  const totalWeeks = data?.weeks.length ?? 53;

  const cardContent = (
    <div
      ref={cardRef}
      className={`github-card ${embedded ? 'github-card--embedded' : ''}`}
      onMouseLeave={() => setTooltip(null)}
    >
      <div className="github-card__bar">
        <div className="github-card__total">
          {status === 'loading' ? (
            <span className="github-skeleton-text">
              SYNCING CONTRIBUTION GRAPH...
            </span>
          ) : status === 'error' ? (
            <span className="github-card__error-tag">
              UNAVAILABLE // LIVE SYNC PAUSED
            </span>
          ) : (
            <>
              <strong>
                {data?.totalContributions.toLocaleString() ?? 0}
              </strong>{' '}
              contributions in the last year
            </>
          )}
        </div>

        <div className="github-card__controls">
          {data?.fetchedAt && (
            <span className="github-card__updated">
              UPDATED{' '}
              {new Date(data.fetchedAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          )}
          <button
            type="button"
            className={`github-refresh-btn ${isRefreshing ? 'github-refresh-btn--spinning' : ''}`}
            onClick={() => refresh(true)}
            disabled={status === 'loading' || isRefreshing}
            aria-label={
              isRefreshing
                ? 'Syncing GitHub contribution data'
                : 'Refresh GitHub contribution data'
            }
            title={isRefreshing ? 'Syncing...' : 'Refresh'}
          >
            <svg
              className="github-refresh-btn__icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 12a9 9 0 1 1-2.64-6.36" />
              <polyline points="21 3 21 9 15 9" />
            </svg>
          </button>
        </div>
      </div>

      {status === 'loading' && (
        <div
          className="github-heatmap__scroll"
          role="status"
          aria-label="Loading GitHub contribution calendar"
        >
          <div className="github-heatmap__skeleton-grid" aria-hidden="true">
            {Array.from({ length: 53 * 7 }).map((_, idx) => (
              <span key={idx} className="gh-cell gh-cell--skeleton" />
            ))}
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="github-state-box" role="alert">
          <div className="github-state-box__code">
            {errorCode === 'MISSING_TOKEN'
              ? 'CONFIGURATION REQUIRED'
              : `SYNC ERROR // ${errorCode ?? 'UNKNOWN'}`}
          </div>
          <p className="github-state-box__msg">
            {error || 'Could not load authentic GitHub contribution data.'}
          </p>
          <div className="github-state-box__actions">
            <button
              type="button"
              className="github-retry-btn"
              onClick={() => refresh(true)}
            >
              Retry Connection
            </button>
            <a
              href={GITHUB_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="github-profile-link"
            >
              Open GitHub Profile ↗
            </a>
          </div>
        </div>
      )}

      {status === 'success' && data && data.weeks.length === 0 && (
        <div className="github-state-box">
          <div className="github-state-box__code">NO ACTIVITY DATA</div>
          <p className="github-state-box__msg">
            GitHub returned no contribution calendar entries for{' '}
            <code>@{data.username}</code> in the last 365 days.
          </p>
        </div>
      )}

      {status === 'success' && data && data.weeks.length > 0 && (
        <>
          <div
            className="github-heatmap__scroll"
            onScroll={() => setTooltip(null)}
          >
            <div className="github-heatmap">
              <div
                className="github-heatmap__months"
                style={{
                  gridTemplateColumns: `repeat(${totalWeeks}, var(--gh-cell))`,
                }}
                aria-hidden="true"
              >
                {monthSpans.map((m) =>
                  (embedded ? m.span >= 3 : m.span >= 2) ? (
                    <span
                      key={m.key}
                      className="github-heatmap__month"
                      style={{
                        gridColumn: `${m.startCol} / span ${m.span}`,
                      }}
                    >
                      {m.name}
                    </span>
                  ) : null,
                )}
              </div>

              <div className="github-heatmap__body">
                <div className="github-heatmap__weekdays" aria-hidden="true">
                  {WEEKDAY_LABELS.map((wd) => (
                    <span
                      key={wd.label}
                      className="github-heatmap__weekday"
                      style={{ gridRow: wd.row }}
                    >
                      {wd.label}
                    </span>
                  ))}
                </div>

                <div
                  className="github-heatmap__grid"
                  style={{
                    gridTemplateColumns: `repeat(${totalWeeks}, var(--gh-cell))`,
                  }}
                  role="grid"
                  aria-label={`GitHub contributions for ${data.username} over the last 365 days`}
                >
                  {data.weeks.map((week, weekIdx) =>
                    week.contributionDays.map((day) => {
                      const label = formatContributionLabel(day);
                      const isSelected = tooltip?.day.date === day.date;
                      return (
                        <button
                          key={day.date}
                          type="button"
                          className={`gh-cell ${LEVEL_CLASS[day.contributionLevel]} ${
                            isSelected ? 'gh-cell--active' : ''
                          }`}
                          style={{
                            gridColumn: weekIdx + 1,
                            gridRow: day.weekday + 1,
                          }}
                          aria-label={label}
                          onMouseEnter={(e) =>
                            showTooltipForCell(e.currentTarget, day)
                          }
                          onFocus={(e) =>
                            showTooltipForCell(e.currentTarget, day)
                          }
                          onClick={(e) =>
                            showTooltipForCell(e.currentTarget, day)
                          }
                          onBlur={() => setTooltip(null)}
                        />
                      );
                    }),
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="github-card__footer">
            <span className="github-card__hint">
              {tooltip
                ? formatContributionLabel(tooltip.day)
                : data.totalContributions === 0
                  ? '0 recorded contributions in this 365-day window.'
                  : 'Hover or tap any day to inspect activity.'}
            </span>

            <div className="github-legend" aria-label="Contribution intensity legend">
              <span>Less</span>
              <span className="gh-cell gh-cell--0" aria-hidden="true" />
              <span className="gh-cell gh-cell--1" aria-hidden="true" />
              <span className="gh-cell gh-cell--2" aria-hidden="true" />
              <span className="gh-cell gh-cell--3" aria-hidden="true" />
              <span className="gh-cell gh-cell--4" aria-hidden="true" />
              <span>More</span>
            </div>
          </div>
        </>
      )}

      {tooltip && (
        <div
          className="github-tooltip"
          role="tooltip"
          style={{
            left: `${tooltip.x}px`,
            top: `${tooltip.y}px`,
          }}
        >
          <strong>
            {tooltip.day.contributionCount === 0
              ? 'No contributions'
              : tooltip.day.contributionCount === 1
                ? '1 contribution'
                : `${tooltip.day.contributionCount} contributions`}
          </strong>{' '}
          <span>on {formatContributionDate(tooltip.day.date)}</span>
        </div>
      )}
    </div>
  );

  if (embedded) {
    return (
      <div
        id="github-activity"
        className="tech-github"
        aria-labelledby="github-activity-heading"
      >
        <div className="tech-github__header">
          <div className="tech-github__title-row">
            <span className="tech-skills__emblem" aria-hidden="true" />
            <h3 id="github-activity-heading" className="tech-skills__title">
              GitHub Activity
            </h3>
          </div>

          <a
            href={data?.profileUrl || GITHUB_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="github-profile-link github-profile-link--compact"
          >
            <span>@{GITHUB_USERNAME}</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>

        <p className="tech-github__meta">
          Live 365-day contribution cadence via GitHub GraphQL API.
        </p>

        {cardContent}
      </div>
    );
  }

  return (
    <section
      id="github-activity"
      className="github-section"
      aria-labelledby="github-activity-heading"
    >
      <div className="github-section__inner">
        <div className="github-header">
          <div>
            <div className="github-header__eyebrow">05 / OPEN SOURCE PULSE</div>
            <h2 id="github-activity-heading" className="github-header__title">
              GitHub <span>Activity.</span>
            </h2>
            <p className="github-header__subtitle">
              Live contribution cadence across the last 365 days via the GitHub
              GraphQL API.
            </p>
          </div>

          <div className="github-header__actions">
            <a
              href={data?.profileUrl || GITHUB_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="github-profile-link"
            >
              <span>@{GITHUB_USERNAME}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <div className="github-slit" aria-hidden="true" />

        {cardContent}
      </div>
    </section>
  );
};
