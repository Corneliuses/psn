import { motion } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import { accentForKey } from '../config/accents';
import type { PlayerConfig } from '../config/players';
import { fadeRise } from '../motion/presets';
import type { PickerGame } from '../picker/games';
import { MAX_PICKS, matches, middleGrounds, randomItem, togglePick, type MiddleGround } from '../picker/pick';
import { readNextTurn, saveNextTurn } from '../picker/turns';
import { GlassCard } from './GlassCard';

/*
 * Settles what two people play. They choose in turn on one phone, and the second
 * never sees the first's list, so nobody picks defensively. Then: a game on both
 * lists wins; failing that it offers a middle ground, and a take-turns option
 * where whoever loses the flip goes first next time.
 */

const PRIMARY_BUTTON =
  'rounded-pill bg-ps-blue-fill px-6 py-3 text-lg font-bold text-foreground transition-colors ' +
  'hover:bg-ps-blue-fill-hover disabled:cursor-not-allowed disabled:opacity-50';
const SECONDARY_BUTTON =
  'rounded-pill border border-border-strong px-5 py-2.5 font-semibold text-foreground transition-colors hover:bg-surface-3';

type Step = 'a' | 'b' | 'result';

interface Turn {
  first: PlayerConfig;
  second: PlayerConfig;
  /** True when `first` was owed this turn, false when it came from the flip. */
  owed: boolean;
}

export interface GamePickerProps {
  a: PlayerConfig;
  b: PlayerConfig;
  /** Two-player games both have played. */
  games: PickerGame[];
  /** Injectable for tests; returns [0, 1). */
  random?: () => number;
}

function playLabel(game: PickerGame): string {
  return game.play === 'couch' ? 'Same couch' : 'Online, two consoles';
}

function StepCard({ title, focusTitle, children }: { title: string; focusTitle: boolean; children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  // Each step replaces the last, so move focus (and the viewport) to its start,
  // except on first load, where the page's own heading should lead.
  useEffect(() => {
    if (focusTitle) heading.current?.focus();
  }, [focusTitle]);

  return (
    <motion.section variants={fadeRise} initial="hidden" animate="visible">
      <GlassCard className="p-5 sm:p-8">
        <h2 ref={heading} tabIndex={-1} className="scroll-mt-40 text-2xl font-bold text-foreground outline-none">
          {title}
        </h2>
        {children}
      </GlassCard>
    </motion.section>
  );
}

interface ChooseStepProps {
  player: PlayerConfig;
  games: PickerGame[];
  doneLabel: string;
  focusTitle: boolean;
  onDone: (picks: PickerGame[]) => void;
}

function ChooseStep({ player, games, doneLabel, focusTitle, onDone }: ChooseStepProps) {
  const [picks, setPicks] = useState<string[]>([]);
  const accent = accentForKey(player.key);

  return (
    <StepCard title={`${player.displayName}, what are you up for?`} focusTitle={focusTitle}>
      <p className="mt-1 text-foreground-muted">
        Pick up to {MAX_PICKS}, favorite first. Your list stays hidden until you&rsquo;ve both chosen.
      </p>
      <ul className="mt-5 grid list-none grid-cols-1 gap-2 p-0 sm:grid-cols-2">
        {games.map((game) => {
          const rank = picks.indexOf(game.id) + 1;
          const on = rank > 0;
          return (
            <li key={game.id}>
              <button
                type="button"
                aria-pressed={on}
                disabled={!on && picks.length >= MAX_PICKS}
                onClick={() => setPicks((current) => togglePick(current, game.id))}
                className={`flex h-full w-full items-center gap-3 rounded-lg border px-4 py-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                  on ? 'border-ps-blue-text bg-surface-3' : 'border-border-subtle bg-surface-1 hover:border-border-strong'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`flex size-7 shrink-0 items-center justify-center rounded-full border text-sm font-bold ${
                    on ? 'border-transparent bg-ps-blue-fill text-foreground' : `border-border-strong ${accent.text}`
                  }`}
                >
                  {on ? rank : accent.glyph}
                </span>
                <span>
                  <span className="block font-semibold text-foreground">{game.name}</span>{' '}
                  <span className="block text-sm text-foreground-muted">{playLabel(game)}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="sticky bottom-4 mt-6 flex justify-center">
        {/* Opaque backing so the list doesn't show through the disabled button. */}
        <div className="rounded-pill bg-surface-0 shadow-panel">
          <button
            type="button"
            className={PRIMARY_BUTTON}
            disabled={picks.length === 0}
            onClick={() => onDone(picks.flatMap((id) => games.find((game) => game.id === id) ?? []))}
          >
            {doneLabel}
          </button>
        </div>
      </div>
    </StepCard>
  );
}

function reasonFor(middle: MiddleGround): string {
  const { a, b } = middle;
  return a.vibe === b.vibe
    ? `${a.pick.name} and ${b.pick.name} are both ${a.vibe}, and so is this.`
    : `It’s ${a.vibe} like ${a.pick.name} and ${b.vibe} like ${b.pick.name}.`;
}

interface ResultStepProps {
  a: PlayerConfig;
  b: PlayerConfig;
  picksA: PickerGame[];
  picksB: PickerGame[];
  match: PickerGame | undefined;
  middles: MiddleGround[];
  random: () => number;
  onRestart: () => void;
}

function ResultStep({ a, b, picksA, picksB, match, middles, random, onRestart }: ResultStepProps) {
  const [middleIndex, setMiddleIndex] = useState(0);
  const [turn, setTurn] = useState<Turn>();
  const [owedKey] = useState(readNextTurn);
  const owedPlayer = [a, b].find((player) => player.key === owedKey);
  const favorite = (player: PlayerConfig) => (player.key === a.key ? picksA : picksB)[0]!;
  const middle = middles[middleIndex % Math.max(middles.length, 1)];

  function takeTurns() {
    const first = owedPlayer ?? (random() < 0.5 ? a : b);
    const second = first.key === a.key ? b : a;
    saveNextTurn(second.key);
    setTurn({ first, second, owed: owedPlayer !== undefined });
  }

  const restart = (
    <button type="button" className={`mt-6 ${SECONDARY_BUTTON}`} onClick={onRestart}>
      Start over
    </button>
  );

  if (match) {
    return (
      <StepCard title={`You both picked ${match.name}`} focusTitle>
        <p className="mt-1 text-foreground-muted">{playLabel(match)}. Go play.</p>
        {restart}
      </StepCard>
    );
  }

  return (
    <StepCard title="No match, so here’s the deal" focusTitle>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        {[
          { player: a, picks: picksA },
          { player: b, picks: picksB },
        ].map(({ player, picks }) => (
          <div key={player.key} className="rounded-lg border border-border-subtle bg-surface-1 px-4 py-3">
            <dt className="text-sm font-semibold text-foreground-muted">{player.displayName} picked</dt>
            <dd className="text-foreground">{picks.map((game) => game.name).join(', ')}</dd>
          </div>
        ))}
      </dl>

      {middle && (
        <div className="mt-6">
          <h3 className="text-xl font-bold text-foreground">Meet in the middle</h3>
          <div aria-live="polite">
            <p className="mt-2 text-2xl font-bold text-ps-blue-text">{middle.game.name}</p>
            <p className="mt-1 text-foreground">{reasonFor(middle)}</p>
            <p className="mt-1 text-sm text-foreground-muted">{playLabel(middle.game)}</p>
          </div>
          {middles.length > 1 && (
            <button
              type="button"
              className={`mt-3 ${SECONDARY_BUTTON}`}
              onClick={() => setMiddleIndex((index) => (index + 1) % middles.length)}
            >
              Show another
            </button>
          )}
        </div>
      )}

      <div className="mt-8">
        <h3 className="text-xl font-bold text-foreground">{middle ? 'Or take turns' : 'Take turns'}</h3>
        <div aria-live="polite">
          {turn ? (
            <>
              <p className="mt-2 text-2xl font-bold text-ps-blue-text">{favorite(turn.first).name}</p>
              <p className="mt-1 text-foreground">
                {turn.owed ? `It was ${turn.first.displayName}’s turn.` : `${turn.first.displayName} won the flip.`}{' '}
                {turn.second.displayName} goes first next time.
              </p>
            </>
          ) : (
            <p className="mt-1 text-foreground-muted">
              {owedPlayer
                ? `${owedPlayer.displayName} missed out last time, so ${owedPlayer.displayName}’s favorite goes first.`
                : 'Flip for it. Whoever loses goes first next time.'}
            </p>
          )}
        </div>
        {!turn && (
          <button type="button" className={`mt-3 ${PRIMARY_BUTTON}`} onClick={takeTurns}>
            {owedPlayer ? `Play ${owedPlayer.displayName}’s pick` : 'Flip for it'}
          </button>
        )}
      </div>
      {restart}
    </StepCard>
  );
}

export function GamePicker({ a, b, games, random = Math.random }: GamePickerProps) {
  const [step, setStep] = useState<Step>('a');
  const [picksA, setPicksA] = useState<PickerGame[]>([]);
  const [picksB, setPicksB] = useState<PickerGame[]>([]);
  const [match, setMatch] = useState<PickerGame>();
  const [restarted, setRestarted] = useState(false);

  if (games.length === 0) {
    return (
      <GlassCard className="p-8 text-center">
        <p className="text-foreground-muted">
          {a.displayName} and {b.displayName} haven&rsquo;t both played a two-player game yet.
        </p>
      </GlassCard>
    );
  }

  if (step === 'a') {
    return (
      <ChooseStep
        key="a"
        player={a}
        games={games}
        doneLabel={`Done, pass to ${b.displayName}`}
        focusTitle={restarted}
        onDone={(picks) => {
          setPicksA(picks);
          setStep('b');
        }}
      />
    );
  }

  if (step === 'b') {
    return (
      <ChooseStep
        key="b"
        player={b}
        games={games}
        doneLabel="See what we’re playing"
        focusTitle
        onDone={(picks) => {
          setPicksB(picks);
          setMatch(randomItem(matches(picksA, picks), random));
          setStep('result');
        }}
      />
    );
  }

  return (
    <ResultStep
      a={a}
      b={b}
      picksA={picksA}
      picksB={picksB}
      match={match}
      middles={middleGrounds(games, picksA, picksB)}
      random={random}
      onRestart={() => {
        setRestarted(true);
        setStep('a');
      }}
    />
  );
}
