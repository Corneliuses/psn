import { expect, test, type Page } from '@playwright/test';

import psnConfig from '../../psn.config.json' with { type: 'json' };
import { companions } from '../src/companions';

/** Escape a game name so it can be matched literally inside a RegExp. */
const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Player keys come from psn.config.json (never hardcode them — see AGENTS.md),
 * so this smoke test tracks whichever players the site is configured for.
 */
const playerKeys: string[] = psnConfig.players.map((p) => p.key);

/** The four stat sections PlayerPage renders, as level-2 headings. */
const SECTION_HEADINGS = ['Recent games', 'Most played', 'Most trophies', 'Platinum games'];

/**
 * The placeholder fixture snapshots point game icons at https://image.example/…,
 * which does not resolve; those load failures are expected until real snapshots
 * land in #8. Any other console error or uncaught page error is a real
 * regression.
 *
 * Snapshots that have really synced (data/dad, data/braidan) reference
 * image.api.playstation.com instead, which is NOT allowlisted — so this suite
 * needs outbound access to that host and fails in sandboxed/offline
 * environments. See #51.
 *
 * A failed resource load surfaces as a console `error` whose *text* is generic
 * ("Failed to load resource: net::ERR_…") — the offending URL lives only in
 * `msg.location().url`. So the placeholder failures must be matched against the
 * location URL, not just the text, or the allowlist silently never matches.
 */
const PLACEHOLDER_IMAGE_HOST = 'image.example';
const isExpected = (...parts: string[]): boolean =>
  parts.some((p) => p.includes(PLACEHOLDER_IMAGE_HOST));

/** Attach listeners that collect only the *unexpected* console/page errors. */
function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const url = msg.location().url;
    if (isExpected(msg.text(), url)) return;
    errors.push(`console: ${msg.text()}${url ? ` (${url})` : ''}`);
  });
  page.on('pageerror', (err) => {
    if (!isExpected(err.message)) {
      errors.push(`pageerror: ${err.message}`);
    }
  });
  return errors;
}

for (const key of playerKeys) {
  test(`player page /${key} renders its stat sections against the production build`, async ({
    page,
  }) => {
    const errors = collectErrors(page);

    // Wait for the network to settle so every load-time error (including the
    // tolerated placeholder-image failures) has actually surfaced before we
    // assert on `errors`; asserting after only `load` races those failures.
    await page.goto(`/${key}`, { waitUntil: 'networkidle' });

    // All four section headings render (level-2 headings from SectionHeader).
    for (const heading of SECTION_HEADINGS) {
      await expect(page.getByRole('heading', { level: 2, name: heading })).toBeVisible();
    }

    // At least one computed metric appears: a play-time duration (formatMinutes,
    // e.g. "210h 4m") or a trophy count (e.g. "66 trophies"). Either proves the
    // src/stats → data/*/latest.json path ran in a real browser.
    const metric = page.getByText(/\d+h \d+m|\d+ trophies/).first();
    await expect(metric).toBeVisible();

    // No unexpected console/page errors (placeholder image load failures are
    // tolerated by host, real JS/render/asset errors are not).
    expect(errors, `unexpected browser errors on /${key}`).toEqual([]);
  });
}

/**
 * The splash page (/): the help-desk call to action up top, then one portal
 * per configured player carrying their trophy-tier counts. Clicking the CTA lands
 * on the help desk.
 */
test('the splash page leads with the help CTA and a stats portal per player', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/', { waitUntil: 'networkidle' });

  // Scoped to <main>: the header nav also has a link per player.
  const main = page.getByRole('main');
  for (const player of psnConfig.players) {
    const portal = main.getByRole('link', { name: new RegExp(escapeRegExp(player.displayName)) });
    await expect(portal).toBeVisible();
    // A synced snapshot shows the four trophy-tier badges.
    await expect(portal.getByRole('img', { name: /platinum troph/ })).toBeVisible();
  }

  const help = page.getByRole('link', { name: 'Get help with your game' });
  await expect(help).toBeVisible();
  await help.click();
  await expect(page).toHaveURL(/\/help$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Game help' })).toBeVisible();

  expect(errors, 'unexpected browser errors on /').toEqual([]);
});

/**
 * The companion apps (/together). Driven here rather than only in jsdom because
 * the map is a percentage-positioned layer over an SVG backdrop — real layout,
 * real hit-testing. Titles come from the companion registry, so this tracks
 * whichever games are registered.
 */
test('the together section lists every companion and opens one', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/together', { waitUntil: 'networkidle' });

  await expect(page.getByRole('heading', { level: 1, name: 'Together' })).toBeVisible();
  for (const companion of companions) {
    await expect(page.getByRole('link', { name: new RegExp(escapeRegExp(companion.name)) })).toBeVisible();
  }

  const first = companions[0]!;
  await page.getByRole('link', { name: new RegExp(escapeRegExp(first.name)) }).click();
  await expect(page.getByRole('heading', { level: 1, name: first.name })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Our time in this one' })).toBeVisible();

  expect(errors, 'unexpected browser errors on /together').toEqual([]);
});

test('a companion map filters its pins and reveals a pin note', async ({ page }) => {
  const mapped = companions.find((companion) => companion.map);
  test.skip(!mapped, 'no registered companion has a map module');
  const map = mapped!.map!;
  const pin = map.pins[0]!;
  const category = map.categories.find((c) => c.id === pin.categoryId)!;

  await page.goto(`/together/${mapped!.slug}`, { waitUntil: 'networkidle' });

  const pinButton = page.getByRole('button', { name: `${pin.name} — ${category.label}` });
  await expect(pinButton).toBeVisible();

  await pinButton.click();
  if (pin.note) await expect(page.getByText(pin.note)).toBeVisible();

  // Turning the pin's category off removes it from the map entirely.
  await page.getByRole('button', { name: category.label, exact: true }).click();
  await expect(pinButton).toBeHidden();
});

/**
 * The help desk (/help). The production bundle here is served by `vite preview`
 * with no chat server behind it, so this drives the UI up to the point where it
 * learns the API is missing and says so — a non-JSON reply to POST /api/chat
 * must surface as the offline alert, never as a crash or a silent nothing.
 */
test('the help desk renders its form and reports the chat server offline', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/help', { waitUntil: 'networkidle' });

  await expect(page.getByRole('heading', { level: 1, name: 'Game help' })).toBeVisible();
  await page.getByLabel('Game (optional)').fill('Grounded 2');
  await page.getByLabel('Your question').fill('How do I beat the Mantis?');
  await page.getByRole('button', { name: 'Ask' }).click();

  await expect(page.getByRole('alert')).toContainText('The help desk is offline right now');
  // The failed API call is an expected network error here; nothing else may be.
  expect(errors.filter((e) => !e.includes('/api/chat')), 'unexpected browser errors on /help').toEqual([]);
});

/**
 * Every pairwise compare page plus the /compare hub. Pairings are derived from
 * psnConfig.players (all 2-combinations in config order), mirroring
 * `playerPairings` in src/routes.ts, so this tracks the configured roster.
 */
const pairings = psnConfig.players.flatMap((a, i) =>
  psnConfig.players.slice(i + 1).map((b) => ({ a, b })),
);

test('the compare hub lists a matchup card per pairing', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/compare', { waitUntil: 'networkidle' });

  await expect(page.getByRole('heading', { level: 1, name: 'Compare' })).toBeVisible();
  for (const { a, b } of pairings) {
    const card = page.getByRole('link', { name: `Compare ${a.displayName} and ${b.displayName}`, exact: true });
    await expect(card).toBeVisible();
    await expect(card).toHaveAttribute('href', `/compare/${a.key}/${b.key}`);
  }

  // The three-way family scoreboard (#44) renders below the matchups.
  await expect(page.getByRole('heading', { name: 'Family scoreboard', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Played by everyone', exact: true })).toBeVisible();

  expect(errors, 'unexpected browser errors on /compare').toEqual([]);
});

for (const { a, b } of pairings) {
  test(`compare page /compare/${a.key}/${b.key} renders the VS hero`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto(`/compare/${a.key}/${b.key}`, { waitUntil: 'networkidle' });

    await expect(
      page.getByRole('heading', { level: 1, name: `${a.displayName} versus ${b.displayName}`, exact: true }),
    ).toBeVisible();

    expect(errors, `unexpected browser errors on /compare/${a.key}/${b.key}`).toEqual([]);
  });
}

/**
 * The app icon set (site/public, generated by scripts/make-icon.ts) ships with
 * the production build: the favicon links resolve, and every icon the web app
 * manifest names is actually served — a renamed or missing file would otherwise
 * only show up as a broken home-screen icon.
 */
test('the production build serves the favicon, manifest and app icons', async ({ page, request }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute('href', '/icon.svg');
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', '/manifest.json');

  for (const [path, type] of [
    ['/icon.svg', 'image/svg+xml'],
    ['/favicon.ico', 'image/'],
    ['/apple-touch-icon.png', 'image/png'],
    ['/manifest.json', 'application/json'],
  ]) {
    const response = await request.get(path!);
    expect(response.status(), path).toBe(200);
    expect(response.headers()['content-type'], path).toContain(type);
  }

  const manifest = (await (await request.get('/manifest.json')).json()) as { icons: { src: string }[] };
  expect(manifest.icons.length).toBeGreaterThan(0);
  for (const icon of manifest.icons) {
    const response = await request.get(icon.src);
    expect(response.status(), icon.src).toBe(200);
    expect(response.headers()['content-type'], icon.src).toBe('image/png');
  }
});

/** The game picker (/together/pick): both players choose, then a result renders. */
test('the game picker takes two lists and settles on something', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/together', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: /Pick a game/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Pick a game' })).toBeVisible();

  const [a, b] = psnConfig.players;
  const options = page.getByRole('main').locator('button[aria-pressed]');
  await options.first().click();
  await page.getByRole('button', { name: `Done, pass to ${b!.displayName}` }).click();
  await expect(page.getByRole('heading', { name: `${b!.displayName}, what are you up for?` })).toBeVisible();
  await options.first().click();
  await page.getByRole('button', { name: 'See what we’re playing' }).click();
  await expect(page.getByRole('heading', { name: /^You both picked / })).toBeVisible();

  await page.getByRole('button', { name: 'Start over' }).click();
  await expect(page.getByRole('heading', { name: `${a!.displayName}, what are you up for?` })).toBeVisible();
  expect(errors, 'unexpected browser errors on /together/pick').toEqual([]);
});
