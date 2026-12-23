import { useCallback, useEffect, useRef, useState } from 'react';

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

export interface UseGitHubContributionsState {
  data: GitHubContributionCalendar | null;
  status: 'loading' | 'success' | 'error';
  isRefreshing: boolean;
  error: string | null;
  errorCode: string | null;
  refresh: (force?: boolean) => void;
}

const REVALIDATE_INTERVAL_MS = 15 * 60 * 1000; // 15 minutes
const STALE_ON_FOCUS_MS = 5 * 60 * 1000; // 5 minutes

export function useGitHubContributions(
  username: string,
): UseGitHubContributionsState {
  const [data, setData] = useState<GitHubContributionCalendar | null>(null);
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);

  const lastFetchMsRef = useRef<number>(0);
  const activeAbortRef = useRef<AbortController | null>(null);
  const hasDataRef = useRef<boolean>(false);

  const load = useCallback(
    async (force = false) => {
      activeAbortRef.current?.abort();
      const controller = new AbortController();
      activeAbortRef.current = controller;

      if (hasDataRef.current) {
        setIsRefreshing(true);
      } else {
        setStatus('loading');
      }

      try {
        const params = new URLSearchParams({ username });
        if (force) {
          params.set('refresh', '1');
        }

        const res = await fetch(
          `/api/github-contributions?${params.toString()}`,
          {
            method: 'GET',
            headers: { Accept: 'application/json' },
            signal: controller.signal,
          },
        );

        const rawText = await res.text();
        let payload: unknown = null;
        try {
          payload = rawText ? (JSON.parse(rawText) as unknown) : null;
        } catch {
          payload = null;
        }

        const isCalendar =
          typeof payload === 'object' &&
          payload !== null &&
          'weeks' in payload &&
          Array.isArray((payload as GitHubContributionCalendar).weeks);

        if (!res.ok || !isCalendar) {
          const obj =
            typeof payload === 'object' && payload !== null
              ? (payload as Record<string, unknown>)
              : null;
          const rawErr = obj?.error;
          let errMsg = `Unable to load GitHub activity (HTTP ${res.status}).`;
          let code =
            typeof obj?.code === 'string' && obj.code
              ? obj.code
              : 'FETCH_ERROR';

          if (typeof rawErr === 'string' && rawErr) {
            errMsg = rawErr;
          } else if (typeof rawErr === 'object' && rawErr !== null) {
            const nested = rawErr as Record<string, unknown>;
            if (typeof nested.message === 'string' && nested.message) {
              errMsg = nested.message;
            }
            if (typeof nested.code === 'string' && nested.code) {
              code = nested.code;
            }
          }

          setError(errMsg);
          setErrorCode(code);
          if (!hasDataRef.current) {
            setStatus('error');
          }
          return;
        }

        lastFetchMsRef.current = Date.now();
        hasDataRef.current = true;
        setData(payload as GitHubContributionCalendar);
        setError(null);
        setErrorCode(null);
        setStatus('success');
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setError('Network error while loading GitHub contribution activity.');
        setErrorCode('NETWORK_ERROR');
        if (!hasDataRef.current) {
          setStatus('error');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsRefreshing(false);
        }
      }
    },
    [username],
  );

  useEffect(() => {
    hasDataRef.current = false;
    void load(false);

    const intervalId = window.setInterval(() => {
      void load(false);
    }, REVALIDATE_INTERVAL_MS);

    const handleVisibility = () => {
      if (
        document.visibilityState === 'visible' &&
        Date.now() - lastFetchMsRef.current > STALE_ON_FOCUS_MS
      ) {
        void load(false);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      activeAbortRef.current?.abort();
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [load]);

  const refresh = useCallback(
    (force = true) => {
      void load(force);
    },
    [load],
  );

  return {
    data,
    status,
    isRefreshing,
    error,
    errorCode,
    refresh,
  };
}
