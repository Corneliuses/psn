import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import type { PlayerSnapshot } from 'psn';
import { describe, expect, it, vi } from 'vitest';

import { App } from '../App';
import type * as Data from '../data';
import { PICK_PATH, TOGETHER_PATH, playerPairings } from '../routes';

// CI runs this suite after a dry-run sync has replaced data/ with fixtures, so
// the page gets its own library rather than depending on what we really play.
vi.mock('../data', async (importOriginal) => {
  const original = await importOriginal<typeof Data>();
  return {
    ...original,
    snapshotByKey: (key: string): PlayerSnapshot | undefined => {
      const snapshot = original.snapshotByKey(key);
      const template = snapshot?.playedTitles[0];
      return (
        snapshot &&
        template && {
          ...snapshot,
          playedTitles: ['NBA 2K27', 'Goat Simulator 3', 'Horizon Zero Dawn'].map((name) => ({ ...template, name })),
        }
      );
    },
  };
});

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('PickPage', () => {
  it('starts with the first configured player choosing from the two-player games both have', () => {
    renderAt(PICK_PATH);
    expect(screen.getByRole('heading', { level: 1, name: 'Pick a game' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: `${playerPairings[0]!.a.displayName}, what are you up for?` }),
    ).toBeInTheDocument();
    // Horizon is shared too, but nobody can play it together.
    const options = screen.getAllByRole('button', { pressed: false }).map((button) => button.textContent);
    expect(options).toHaveLength(2);
    expect(options.join()).toMatch(/NBA 2K27.*Goat Simulator 3/);
  });

  it('is linked from Together', () => {
    renderAt(TOGETHER_PATH);
    expect(screen.getByRole('link', { name: /Pick a game/ })).toHaveAttribute('href', PICK_PATH);
  });
});
