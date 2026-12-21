import { fetchGitHubContributions } from './_lib/githubContributions.ts';

declare const process: {
  env: Record<string, string | undefined>;
};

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
    // Cache at Vercel Edge CDN for 1h and serve stale-while-revalidate for 24h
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
