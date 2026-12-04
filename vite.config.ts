// Builds the public documentation site, and publishes /api/content.json
// so the Figma plugin can read the published docs without any account.
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync, readdirSync } from 'node:fs';
import { flatten } from './scripts/tokens-lib.mjs';

function content() {
  const dir = (d: string) => readdirSync(d).filter(f => f.endsWith('.json')).map(f => JSON.parse(readFileSync(`${d}/${f}`, 'utf8')));
  return {
    generatedAt: new Date().toISOString(),
    repository: process.env.GITHUB_REPOSITORY || null,
    tokens: flatten(JSON.parse(readFileSync('tokens/tokens.json', 'utf8'))),
    components: dir('docs/components'),
    pages: dir('docs/pages')
  };
}

function contentApi(): Plugin {
  return {
    name: 'content-api',
    configureServer(server) {
      server.middlewares.use('/api/content.json', (_req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.end(JSON.stringify(content()));
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'api/content.json', source: JSON.stringify(content()) });
    }
  };
}

export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react(), contentApi()],
  build: { outDir: 'dist/site', emptyOutDir: true }
});
