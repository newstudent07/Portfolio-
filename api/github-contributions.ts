declare const process: {
  env: Record<string, string | undefined>;
};

export type ContributionLevel =
  | 'NONE'
  | 'FIRST_QUARTILE'
  | 'SECOND_QUARTILE'
  | 'THIRD_QUARTILE'
  | 'FOURTH_QUARTILE';

export interface ContributionDay {
  date: string;
  weekday: number;
  contributionCount: number;
  contributionLevel: ContributionLevel;
}

export interface ContributionWeek {
  contributionDays: ContributionDay[];
}

export interface ContributionMonth {
  name: string;
  year: number;
  firstDay: string;
  totalWeeks: number;
}

export interface GitHubContributionCalendar {
  username: string;
  profileUrl: string;
  from: string;
  to: string;
  totalContributions: number;
  weeks: ContributionWeek[];
  months: ContributionMonth[];
  fetchedAt: string;
}

export interface ServiceResult {
  status: number;
  body: GitHubContributionCalendar | { error: string; code: string };
  cacheHit: boolean;
}

interface CacheEntry {
  data: GitHubContributionCalendar;
  expiresAt: number;
}

interface VercelRequestLike {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
}

interface VercelResponseLike {
  status: (code: number) => VercelResponseLike;
  setHeader: (name: string, value: string) => void;
  json: (body: unknown) => void;
}

const DEFAULT_USERNAME = 'newstudent07';
const GITHUB_GRAPHQL_URL = 'https://api.github.com/graphql';
const DEFAULT_CACHE_TTL_MS = 15 * 60 * 1000;
const USERNAME_PATTERN = /^[a-zA-Z0-9-]{1,39}$/;

const LEVEL_BY_DIGIT: Record<string, ContributionLevel> = {
  '0': 'NONE',
  '1': 'FIRST_QUARTILE',
  '2': 'SECOND_QUARTILE',
  '3': 'THIRD_QUARTILE',
  '4': 'FOURTH_QUARTILE',
};

const MONTH_SHORT_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const CONTRIBUTION_QUERY = `
  query UserContributionCalendar($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      url
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          totalContributions
          months {
            name
            year
            firstDay
            totalWeeks
          }
          weeks {
            contributionDays {
              date
              weekday
              contributionCount
              contributionLevel
            }
          }
        }
      }
    }
  }
`;

const memoryCache = new Map<string, CacheEntry>();

export function getRollingYearWindow(now = new Date()): {
  from: string;
  to: string;
} {
  const to = new Date(now);
  const from = new Date(now);
  from.setUTCDate(from.getUTCDate() - 364);
  from.setUTCHours(0, 0, 0, 0);
  return {
    from: from.toISOString(),
    to: to.toISOString(),
  };
}

function extractAttr(tag: string, name: string): string | null {
  const match = tag.match(new RegExp(`${name}="([^"]+)"`));
  return match ? match[1] : null;
}

function parseTooltipCount(text: string): number {
  const match = text.trim().match(/^(\d[\d,]*)\s+contribution/i);
  if (!match) return 0;
  return Number.parseInt(match[1].replace(/,/g, ''), 10) || 0;
}

function parsePublicContributionsHtml(
  html: string,
  username: string,
  nowMs: number,
): GitHubContributionCalendar | null {
  const tooltipCounts = new Map<string, number>();
  const tooltipRegex = /<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]+)<\/tool-tip>/g;
  for (const match of html.matchAll(tooltipRegex)) {
    tooltipCounts.set(match[1], parseTooltipCount(match[2]));
  }

  const days: ContributionDay[] = [];
  const tdRegex = /<td[^>]*data-date="\d{4}-\d{2}-\d{2}"[^>]*>/g;
  for (const match of html.matchAll(tdRegex)) {
    const tag = match[0];
    const date = extractAttr(tag, 'data-date');
    const id = extractAttr(tag, 'id');
    const levelDigit = extractAttr(tag, 'data-level') ?? '0';
    if (!date) continue;

    const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
    const contributionCount = id ? (tooltipCounts.get(id) ?? 0) : 0;
    const contributionLevel = LEVEL_BY_DIGIT[levelDigit] ?? 'NONE';

    days.push({
      date,
      weekday,
      contributionCount,
      contributionLevel,
    });
  }

  if (days.length === 0) {
    return null;
  }

  days.sort((a, b) => a.date.localeCompare(b.date));

  const weeks: ContributionWeek[] = [];
  let currentWeek: ContributionDay[] = [];
  for (const day of days) {
    if (currentWeek.length > 0 && day.weekday === 0) {
      weeks.push({ contributionDays: currentWeek });
      currentWeek = [];
    }
    currentWeek.push(day);
  }
  if (currentWeek.length > 0) {
    weeks.push({ contributionDays: currentWeek });
  }

  const months: ContributionMonth[] = [];
  for (const week of weeks) {
    const firstDay = week.contributionDays[0]?.date;
    if (!firstDay) continue;
    const [yearStr, monthStr] = firstDay.split('-');
    const year = Number(yearStr);
    const monthName = MONTH_SHORT_NAMES[Number(monthStr) - 1] ?? monthStr;
    const prev = months[months.length - 1];
    if (prev && prev.name === monthName && prev.year === year) {
      prev.totalWeeks += 1;
    } else {
      months.push({
        name: monthName,
        year,
        firstDay,
        totalWeeks: 1,
      });
    }
  }

  const headingMatch = html.match(
    /id="js-contribution-activity-description"[^>]*>([\s\S]*?)<\/h2>/i,
  );
  let totalContributions = days.reduce(
    (sum, d) => sum + d.contributionCount,
    0,
  );
  if (headingMatch) {
    const numMatch = headingMatch[1].replace(/,/g, '').match(/(\d+)/);
    if (numMatch) {
      totalContributions = Number.parseInt(numMatch[1], 10);
    }
  }

  const firstDate = days[0].date;
  const lastDate = days[days.length - 1].date;

  return {
    username,
    profileUrl: `https://github.com/${username}`,
    from: `${firstDate}T00:00:00.000Z`,
    to: `${lastDate}T23:59:59.999Z`,
    totalContributions,
    weeks,
    months,
    fetchedAt: new Date(nowMs).toISOString(),
  };
}

async function fetchViaPublicCalendar(options: {
  username: string;
  doFetch: typeof fetch;
  nowMs: number;
}): Promise<ServiceResult> {
  const { username, doFetch, nowMs } = options;
  const url = `https://github.com/users/${encodeURIComponent(username)}/contributions`;

  let response: Response;
  try {
    response = await doFetch(url, {
      method: 'GET',
      headers: {
        Accept: 'text/html',
        'User-Agent': 'AryanBose-Portfolio/1.0',
      },
    });
  } catch {
    return {
      status: 502,
      body: {
        error: 'Failed to reach GitHub contributions service.',
        code: 'UPSTREAM_UNREACHABLE',
      },
      cacheHit: false,
    };
  }

  if (response.status === 404) {
    return {
      status: 404,
      body: {
        error: `GitHub user "${username}" was not found.`,
        code: 'USER_NOT_FOUND',
      },
      cacheHit: false,
    };
  }

  if (!response.ok) {
    return {
      status: response.status,
      body: {
        error: `GitHub returned HTTP ${response.status}.`,
        code: 'UPSTREAM_HTTP_ERROR',
      },
      cacheHit: false,
    };
  }

  const html = await response.text();
  const parsed = parsePublicContributionsHtml(html, username, nowMs);
  if (!parsed) {
    return {
      status: 502,
      body: {
        error: 'Unable to parse GitHub contribution calendar response.',
        code: 'PARSE_ERROR',
      },
      cacheHit: false,
    };
  }

  return {
    status: 200,
    body: parsed,
    cacheHit: false,
  };
}

export async function fetchGitHubContributions(options: {
  username: string;
  token?: string;
  forceRefresh?: boolean;
  fetchImpl?: typeof fetch;
  now?: Date;
}): Promise<ServiceResult> {
  const username = options.username.trim();
  if (!USERNAME_PATTERN.test(username)) {
    return {
      status: 400,
      body: { error: 'Invalid GitHub username.', code: 'INVALID_USERNAME' },
      cacheHit: false,
    };
  }

  const nowMs = (options.now ?? new Date()).getTime();
  const cacheKey = username.toLowerCase();
  const cached = memoryCache.get(cacheKey);
  if (!options.forceRefresh && cached && cached.expiresAt > nowMs) {
    return {
      status: 200,
      body: cached.data,
      cacheHit: true,
    };
  }

  const doFetch = options.fetchImpl ?? fetch;
  const token = options.token?.trim();

  if (!token) {
    const publicResult = await fetchViaPublicCalendar({
      username,
      doFetch,
      nowMs,
    });
    if (publicResult.status === 200 && 'weeks' in publicResult.body) {
      memoryCache.set(cacheKey, {
        data: publicResult.body,
        expiresAt: nowMs + DEFAULT_CACHE_TTL_MS,
      });
    }
    return publicResult;
  }

  const { from, to } = getRollingYearWindow(options.now);

  let response: Response;
  try {
    response = await doFetch(GITHUB_GRAPHQL_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        Accept: 'application/vnd.github+json',
        'User-Agent': 'AryanBose-Portfolio/1.0',
      },
      body: JSON.stringify({
        query: CONTRIBUTION_QUERY,
        variables: { login: username, from, to },
      }),
    });
  } catch {
    return {
      status: 502,
      body: {
        error: 'Failed to reach GitHub GraphQL API.',
        code: 'UPSTREAM_UNREACHABLE',
      },
      cacheHit: false,
    };
  }

  if (!response.ok) {
    const code =
      response.status === 401
        ? 'INVALID_TOKEN'
        : response.status === 403
          ? 'RATE_LIMITED'
          : 'UPSTREAM_HTTP_ERROR';
    return {
      status: response.status === 401 ? 502 : response.status,
      body: {
        error: `GitHub GraphQL API returned HTTP ${response.status}.`,
        code,
      },
      cacheHit: false,
    };
  }

  interface GraphQLResponse {
    data?: {
      user?: {
        url?: string;
        contributionsCollection?: {
          contributionCalendar?: {
            totalContributions: number;
            months: ContributionMonth[];
            weeks: ContributionWeek[];
          };
        };
      } | null;
    };
    errors?: Array<{ message?: string }>;
  }

  const payload = (await response.json()) as GraphQLResponse;

  if (payload.errors && payload.errors.length > 0) {
    return {
      status: 502,
      body: {
        error:
          payload.errors[0]?.message || 'GitHub GraphQL query returned errors.',
        code: 'GRAPHQL_ERROR',
      },
      cacheHit: false,
    };
  }

  const user = payload.data?.user;
  const calendar = user?.contributionsCollection?.contributionCalendar;
  if (!user || !calendar) {
    return {
      status: 404,
      body: {
        error: `GitHub user "${username}" was not found.`,
        code: 'USER_NOT_FOUND',
      },
      cacheHit: false,
    };
  }

  const result: GitHubContributionCalendar = {
    username,
    profileUrl: user.url || `https://github.com/${username}`,
    from,
    to,
    totalContributions: calendar.totalContributions,
    weeks: calendar.weeks,
    months: calendar.months,
    fetchedAt: new Date(nowMs).toISOString(),
  };

  memoryCache.set(cacheKey, {
    data: result,
    expiresAt: nowMs + DEFAULT_CACHE_TTL_MS,
  });

  return {
    status: 200,
    body: result,
    cacheHit: false,
  };
}

export default async function handler(
  req: VercelRequestLike,
  res: VercelResponseLike,
): Promise<void> {
  if (req.method && req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({ error: 'Method not allowed.', code: 'METHOD_NOT_ALLOWED' });
    return;
  }

  const rawUser = req.query?.username;
  const username =
    (Array.isArray(rawUser) ? rawUser[0] : rawUser) ||
    process.env.GITHUB_USERNAME ||
    DEFAULT_USERNAME;

  const rawRefresh = req.query?.refresh;
  const forceRefresh =
    (Array.isArray(rawRefresh) ? rawRefresh[0] : rawRefresh) === '1';

  const result = await fetchGitHubContributions({
    username,
    token: process.env.GITHUB_TOKEN,
    forceRefresh,
  });

  if (result.status === 200) {
    res.setHeader(
      'Cache-Control',
      forceRefresh
        ? 'no-store'
        : 'public, s-maxage=3600, stale-while-revalidate=86400',
    );
    res.setHeader('X-Cache', result.cacheHit ? 'HIT' : 'MISS');
  } else {
    res.setHeader('Cache-Control', 'no-store');
  }

  res.status(result.status).json(result.body);
}
