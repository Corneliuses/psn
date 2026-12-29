import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { App } from '../App';
import { PICK_PATH, TOGETHER_PATH, playerPairings } from '../routes';

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('PickPage', () => {
  it('starts with the first configured player choosing from real shared games', () => {
    renderAt(PICK_PATH);
    expect(screen.getByRole('heading', { level: 1, name: 'Pick a game' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: `${playerPairings[0]!.a.displayName}, what are you up for?` }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('button', { pressed: false }).length).toBeGreaterThan(5);
  });

  it('is linked from Together', () => {
    renderAt(TOGETHER_PATH);
    expect(screen.getByRole('link', { name: /Pick a game/ })).toHaveAttribute('href', PICK_PATH);
  });
});
