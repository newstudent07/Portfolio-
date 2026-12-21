import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fetchGitHubContributions } from './api/_lib/githubContributions.ts';

declare const process: {
  cwd: () => string;
  env: Record<string, string | undefined>;
};

function githubContributionsDevPlugin(env: Record<string, string>): Plugin {
  return {
    name: 'github-contributions-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/github-contributions', async (req, res, next) => {
        if (req.method !== 'GET') {
          if (req.method === 'HEAD') {
            res.statusCode = 200;
            res.end();
            return;
          }
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Method not allowed.', code: 'METHOD_NOT_ALLOWED' }));
          return;
        }

        try {
          const url = new URL(req.url || '/', 'http://localhost');
          const username =
            url.searchParams.get('username') ||
            env.GITHUB_USERNAME ||
            process.env.GITHUB_USERNAME ||
            'newstudent07';
          const forceRefresh = url.searchParams.get('refresh') === '1';

          const token = env.GITHUB_TOKEN || process.env.GITHUB_TOKEN;
          const result = await fetchGitHubContributions({
            username,
            token,
            forceRefresh,
          });

          res.statusCode = result.status;
          res.setHeader('Content-Type', 'application/json');
          res.setHeader(
            'Cache-Control',
            result.status === 200 && !forceRefresh
              ? 'public, max-age=300'
              : 'no-store',
          );
          res.end(JSON.stringify(result.body));
        } catch {
          next();
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Server-only env load (empty prefix loads GITHUB_TOKEN without exposing to client)
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react(), githubContributionsDevPlugin(env)],
    server: {
      port: 5173,
      strictPort: false,
    },
  };
});
