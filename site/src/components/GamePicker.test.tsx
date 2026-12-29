import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import type { PickerGame } from '../picker/games';
import { GamePicker } from './GamePicker';

const a = { key: 'ann', displayName: 'Ann' };
const b = { key: 'bob', displayName: 'Bob' };

function game(name: string, vibes: PickerGame['vibes']): PickerGame {
  return { id: name, name, psnTitleNames: [name], play: 'couch', vibes };
}
const games = [
  game('Hoops', ['sports']),
  game('Goat', ['silly']),
  game('Street Hoops', ['sports', 'silly']),
  game('Saga', ['story']),
];

async function play(picksA: string[], picksB: string[], random = () => 0) {
  const user = userEvent.setup();
  const view = render(<GamePicker a={a} b={b} games={games} random={random} />);
  for (const name of picksA) await user.click(screen.getByRole('button', { name: new RegExp(`^${name}`) }));
  await user.click(screen.getByRole('button', { name: 'Done, pass to Bob' }));
  // Bob starts with nothing pressed: Ann's picks are not given away.
  expect(screen.queryAllByRole('button', { pressed: true })).toHaveLength(0);
  expect(screen.getByRole('heading', { name: 'Bob, what are you up for?' })).toHaveFocus();
  for (const name of picksB) await user.click(screen.getByRole('button', { name: new RegExp(`^${name}`) }));
  await user.click(screen.getByRole('button', { name: 'See what we’re playing' }));
  return { user, view };
}

describe('GamePicker', () => {
  beforeEach(() => localStorage.clear());

  it('needs at least one pick to move on', () => {
    render(<GamePicker a={a} b={b} games={games} />);
    expect(screen.getByRole('button', { name: 'Done, pass to Bob' })).toBeDisabled();
    // First load leaves focus alone; only later steps move it.
    expect(document.body).toHaveFocus();
  });

  it('announces a game both picked', async () => {
    await play(['Hoops', 'Saga'], ['Goat', 'Saga']);
    expect(screen.getByRole('heading', { name: 'You both picked Saga' })).toBeInTheDocument();
  });

  it('offers a middle ground when nothing matches', async () => {
    await play(['Hoops'], ['Goat']);
    expect(screen.getByText('Street Hoops')).toBeInTheDocument();
    expect(screen.getByText('It’s sports like Hoops and silly like Goat.')).toBeInTheDocument();
  });

  it('flips for it, then owes the loser the next turn', async () => {
    const { user, view } = await play(['Hoops'], ['Goat']);
    await user.click(screen.getByRole('button', { name: 'Flip for it' }));
    expect(screen.getByText(/Ann won the flip\. Bob goes first next time\./)).toBeInTheDocument();
    view.unmount();

    // random() still favours Ann, but Bob is owed.
    const next = await play(['Hoops'], ['Goat']);
    await next.user.click(screen.getByRole('button', { name: 'Play Bob’s pick' }));
    expect(screen.getByText(/It was Bob’s turn\. Ann goes first next time\./)).toBeInTheDocument();
  });

  it('still offers turns when there is no middle ground, and can start over', async () => {
    const { user } = await play(['Hoops'], ['Saga']);
    expect(screen.queryByRole('heading', { name: 'Meet in the middle' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Take turns' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Start over' }));
    expect(screen.getByRole('heading', { name: 'Ann, what are you up for?' })).toHaveFocus();
  });

  it('explains an empty list', () => {
    render(<GamePicker a={a} b={b} games={[]} />);
    expect(screen.getByText(/haven’t both played a two-player game yet/)).toBeInTheDocument();
  });
});
