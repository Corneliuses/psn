import type { PlayerSnapshot } from 'psn';
import { titleStats } from 'psn/stats';

import type { PickerGame, Vibe } from './games';

/*
 * The picker's rules, kept pure (randomness is passed in) so they are testable:
 * a game both people chose wins outright; otherwise look for a middle ground
 * sharing a vibe with each side; and there is always the option of taking turns.
 */

/** How many games each person may choose. */
export const MAX_PICKS = 3;

/** Two-player games both snapshots show as played, most combined playtime first. */
export function sharedPickerGames(games: PickerGame[], a: PlayerSnapshot, b: PlayerSnapshot): PickerGame[] {
  return games
    .flatMap((game) => {
      const statsA = titleStats({ ...a, trophyTitles: [] }, game.psnTitleNames);
      const statsB = titleStats({ ...b, trophyTitles: [] }, game.psnTitleNames);
      return statsA && statsB ? [{ game, minutes: statsA.playtimeMinutes + statsB.playtimeMinutes }] : [];
    })
    .sort((x, y) => y.minutes - x.minutes)
    .map(({ game }) => game);
}

/** Add or remove a pick, keeping order (first pick is the favourite) and the cap. */
export function togglePick(picks: string[], id: string): string[] {
  if (picks.includes(id)) return picks.filter((pick) => pick !== id);
  return picks.length < MAX_PICKS ? [...picks, id] : picks;
}

/** One reason a middle-ground game suits a side: the vibe it shares with their pick. */
export interface CommonGround {
  vibe: Vibe;
  pick: PickerGame;
}

export interface MiddleGround {
  game: PickerGame;
  a: CommonGround;
  b: CommonGround;
}

function commonGrounds(game: PickerGame, picks: PickerGame[]): CommonGround[] {
  return picks.flatMap((pick) =>
    pick.vibes.filter((vibe) => game.vibes.includes(vibe)).map((vibe) => ({ vibe, pick })),
  );
}

/**
 * Games neither side chose that share a vibe with a pick from each. Games that
 * bridge two *different* vibes (sports for one, silly for the other) rank ahead
 * of ones leaning on a single shared vibe, then couch games ahead of online;
 * ties keep the order of `games`.
 */
export function middleGrounds(games: PickerGame[], picksA: PickerGame[], picksB: PickerGame[]): MiddleGround[] {
  const chosen = new Set([...picksA, ...picksB].map((game) => game.id));
  return games
    .filter((game) => !chosen.has(game.id))
    .flatMap((game) => {
      const groundsA = commonGrounds(game, picksA);
      const groundsB = commonGrounds(game, picksB);
      const pairs = groundsA.flatMap((a) => groundsB.map((b) => ({ game, a, b })));
      const best = pairs.find(({ a, b }) => a.vibe !== b.vibe) ?? pairs[0];
      return best ? [best] : [];
    })
    .map((middle) => ({
      middle,
      score: (middle.a.vibe !== middle.b.vibe ? 2 : 0) + (middle.game.play === 'couch' ? 1 : 0),
    }))
    .sort((x, y) => y.score - x.score)
    .map(({ middle }) => middle);
}

/** Games on both lists, in A's order. */
export function matches(picksA: PickerGame[], picksB: PickerGame[]): PickerGame[] {
  const idsB = new Set(picksB.map((game) => game.id));
  return picksA.filter((game) => idsB.has(game.id));
}

/** A uniformly random item; `random` returns [0, 1). */
export function randomItem<T>(items: readonly T[], random: () => number): T | undefined {
  return items[Math.floor(random() * items.length)];
}
