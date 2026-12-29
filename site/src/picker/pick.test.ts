import type { PlayerSnapshot } from 'psn';
import { nameKey } from 'psn/stats';
import { describe, expect, it } from 'vitest';

import { companions } from '../companions';
import { PICK_PATH, companionPath, playerPairings } from '../routes';
import { snapshotByKey } from '../data';
import { pickerGames, type PickerGame } from './games';
import { MAX_PICKS, matches, middleGrounds, randomItem, sharedPickerGames, togglePick } from './pick';

function game(id: string, vibes: PickerGame['vibes'], play: PickerGame['play'] = 'couch'): PickerGame {
  return { id, name: id, psnTitleNames: [id], play, vibes };
}

function snapshot(titles: Record<string, number>): PlayerSnapshot {
  return {
    schemaVersion: 1,
    player: { key: 'x', displayName: 'X' },
    capturedAt: '2026-01-01T00:00:00Z',
    playedTitles: Object.entries(titles).map(([name, playDurationMinutes]) => ({
      titleId: name,
      name,
      category: 'ps5_native_game',
      playCount: 1,
      playDurationMinutes,
      firstPlayed: '2026-01-01T00:00:00Z',
      lastPlayed: '2026-01-01T00:00:00Z',
    })),
    trophyTitles: [],
  } as unknown as PlayerSnapshot;
}

describe('sharedPickerGames', () => {
  const games = [game('one', ['silly']), game('two', ['sports']), game('three', ['story'])];

  it('keeps only games both have played, most combined playtime first', () => {
    const shared = sharedPickerGames(games, snapshot({ ONE: 5, two: 50, three: 9 }), snapshot({ one: 5, 'Two™': 1 }));
    expect(shared.map((g) => g.id)).toEqual(['two', 'one']);
  });

  it('is empty for an empty snapshot', () => {
    expect(sharedPickerGames(games, snapshot({}), snapshot({ one: 5 }))).toEqual([]);
  });
});

describe('togglePick', () => {
  it('adds in order, removes, and stops at the cap', () => {
    expect(togglePick(['a'], 'b')).toEqual(['a', 'b']);
    expect(togglePick(['a', 'b'], 'a')).toEqual(['b']);
    const full = Array.from({ length: MAX_PICKS }, (_, i) => `${i}`);
    expect(togglePick(full, 'extra')).toBe(full);
  });
});

describe('matches and randomItem', () => {
  it('finds overlap and picks within it', () => {
    const [x, y, z] = [game('x', []), game('y', []), game('z', [])];
    expect(matches([x, y], [z, y])).toEqual([y]);
    expect(randomItem([x, y], () => 0.99)).toBe(y);
    expect(randomItem([], () => 0)).toBeUndefined();
  });
});

describe('middleGrounds', () => {
  const hoops = game('hoops', ['sports']);
  const goat = game('goat', ['silly', 'open world']);

  it('ranks games bridging two different vibes, couch before online, and explains why', () => {
    const online = game('online', ['sports', 'silly'], 'online');
    const couch = game('couch', ['sports', 'silly']);
    const oneSided = game('one-sided', ['silly']);
    const result = middleGrounds([hoops, goat, online, oneSided, couch], [hoops], [goat]);
    expect(result.map((m) => m.game.id)).toEqual(['couch', 'online']);
    expect(result[0]).toMatchObject({ a: { vibe: 'sports', pick: hoops }, b: { vibe: 'silly', pick: goat } });
  });

  it('is empty when nothing bridges the two', () => {
    expect(middleGrounds([hoops, goat], [hoops], [goat])).toEqual([]);
  });
});

describe('the game list', () => {
  it('has unique ids, and at least one vibe and title name each', () => {
    expect(new Set(pickerGames.map((g) => g.id)).size).toBe(pickerGames.length);
    for (const g of pickerGames) {
      expect(g.vibes.length, g.name).toBeGreaterThan(0);
      expect(g.psnTitleNames.length, g.name).toBeGreaterThan(0);
    }
  });

  it('uses spellings that match real PSN titles', () => {
    const { a, b } = playerPairings[0]!;
    const played = new Set([a, b].flatMap((p) => snapshotByKey(p.key)!.playedTitles.map((t) => nameKey(t.name))));
    for (const g of pickerGames) {
      expect(g.psnTitleNames.some((name) => played.has(nameKey(name))), g.name).toBe(true);
    }
  });

  it('does not shadow a companion page', () => {
    expect(companions.map((c) => companionPath(c.slug))).not.toContain(PICK_PATH);
  });
});
