import { useMemo } from 'react';
import { Link } from 'react-router';

import { GamePicker } from '../components/GamePicker';
import { GlassCard } from '../components/GlassCard';
import { snapshotByKey } from '../data';
import { pickerGames } from '../picker/games';
import { sharedPickerGames } from '../picker/pick';
import { TOGETHER_PATH, playerPairings } from '../routes';

/*
 * Pick a game: settles what the first two configured players play tonight. A
 * thin shell; GamePicker owns the flow and its empty state.
 */
export function PickPage() {
  const pairing = playerPairings[0];
  const games = useMemo(() => {
    const a = pairing && snapshotByKey(pairing.a.key);
    const b = pairing && snapshotByKey(pairing.b.key);
    return a && b ? sharedPickerGames(pickerGames, a, b) : [];
  }, [pairing]);

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <GlassCard className="mb-6 p-6 sm:p-10">
        <Link to={TOGETHER_PATH} className="text-sm font-semibold text-ps-blue-text">
          <span aria-hidden="true">← </span>Together
        </Link>
        <h1 className="mt-2 text-3xl font-bold leading-none text-foreground sm:text-display">Pick a game</h1>
        <p className="mt-2 text-foreground-muted">
          Can&rsquo;t agree? Choose in secret, and this finds the match or a fair way to settle it.
        </p>
      </GlassCard>
      {pairing && <GamePicker a={pairing.a} b={pairing.b} games={games} />}
    </main>
  );
}
