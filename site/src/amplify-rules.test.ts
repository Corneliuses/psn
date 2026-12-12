import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import rules from '../amplify-rules.json';
import { companions } from './companions';
import {
  COMPARE_PATH,
  DISCOVER_PATH,
  HELP_PATH,
  TOGETHER_PATH,
  companionPath,
  comparePath,
  playerPairings,
  playerPaths,
} from './routes';

// site/amplify-rules.json is the Amplify app's custom rewrite set, applied by
// site/deploy/amplify-rules.sh. Amplify writes a regex source as `</…/>`;
// JavaScript's RegExp has the same lookahead semantics, so check it here.
const [spa] = rules;
if (!spa) throw new Error('amplify-rules.json has no rules');
const pattern = new RegExp(spa.source.replace(/^<\//, '').replace(/\/>$/, ''));

const routes = [
  '/',
  COMPARE_PATH,
  DISCOVER_PATH,
  TOGETHER_PATH,
  HELP_PATH,
  ...playerPaths,
  ...playerPairings.map(({ a, b }) => comparePath(a.key, b.key)),
  ...companions.map((companion) => companionPath(companion.slug)),
  `${HELP_PATH}/`,
  '/no-such-page',
];

const publicDir = resolve(import.meta.dirname, '../public');
const files = [
  ...readdirSync(publicDir).map((name) => `/${name}`),
  // What `vite build` emits besides public/: hashed bundles and self-hosted fonts.
  '/assets/index-AbC123.js',
  '/assets/index-AbC123.css',
  '/assets/source-sans-3-latin-wght-normal-AbC123.woff2',
  '/assets/index-AbC123.js.map',
];

describe('Amplify SPA rewrite', () => {
  it('rewrites to /index.html with a 200, not a 404 rewrite', () => {
    expect(spa.target).toBe('/index.html');
    expect(spa.status).toBe('200');
  });

  it.each(routes)('sends the app route %s to index.html', (route) => {
    expect(pattern.test(route)).toBe(true);
  });

  it.each(files)('serves the real file %s instead of index.html', (file) => {
    expect(pattern.test(file)).toBe(false);
  });
});
