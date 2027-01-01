/*
 * The games the picker can offer: titles two people can play *together*.
 *
 * PSN snapshots say what each of us has played, not whether a game has a
 * two-player mode, so that part is hand-kept here. The picker only shows a title
 * once both players' snapshots contain it, so listing one here is safe even if
 * nobody owns it yet.
 */

/** What a game feels like. Shared vibes are how the picker finds a middle ground. */
export type Vibe = 'sports' | 'silly' | 'brawler' | 'story' | 'building' | 'open world' | 'shooter' | 'party';

export interface PickerGame {
  id: string;
  name: string;
  /** Every spelling PSN uses for the played title; matched with `nameKey`. */
  psnTitleNames: string[];
  /** `couch`: two controllers, one console. `online`: each player needs a console. */
  play: 'couch' | 'online';
  /** Most defining first. */
  vibes: Vibe[];
}

export const pickerGames: PickerGame[] = [
  { id: 'nba-2k27', name: 'NBA 2K27', psnTitleNames: ['NBA 2K27'], play: 'couch', vibes: ['sports'] },
  {
    id: 'nba-2k-playgrounds-2',
    name: 'NBA 2K Playgrounds 2',
    psnTitleNames: ['NBA 2K Playgrounds 2'],
    play: 'couch',
    vibes: ['sports', 'silly'],
  },
  { id: 'nba-bounce', name: 'NBA Bounce', psnTitleNames: ['NBA BOUNCE'], play: 'couch', vibes: ['sports', 'silly', 'party'] },
  {
    id: 'super-mega-baseball-4',
    name: 'Super Mega Baseball 4',
    psnTitleNames: ['Super Mega Baseball 4'],
    play: 'couch',
    vibes: ['sports'],
  },
  { id: 'skate', name: 'skate.', psnTitleNames: ['skate.'], play: 'online', vibes: ['sports', 'silly', 'open world'] },
  {
    id: 'goat-simulator-3',
    name: 'Goat Simulator 3',
    psnTitleNames: ['Goat Simulator 3'],
    play: 'couch',
    vibes: ['silly', 'open world'],
  },
  {
    id: 'goat-simulator',
    name: 'Goat Simulator',
    psnTitleNames: ['Goat Simulator'],
    play: 'couch',
    vibes: ['silly', 'open world'],
  },
  { id: 'lego-party', name: 'LEGO Party!', psnTitleNames: ['LEGO Party!'], play: 'couch', vibes: ['party', 'silly'] },
  {
    id: 'split-fiction',
    name: 'Split Fiction',
    psnTitleNames: ['Split Fiction'],
    play: 'couch',
    vibes: ['story'],
  },
  {
    id: 'it-takes-two',
    name: 'It Takes Two',
    psnTitleNames: ['It Takes Two PS4 & PS5', 'It Takes Two'],
    play: 'couch',
    vibes: ['story', 'silly'],
  },
  {
    id: 'sackboy',
    name: 'Sackboy: A Big Adventure',
    psnTitleNames: ['Sackboy: A Big Adventure'],
    play: 'couch',
    vibes: ['story', 'silly'],
  },
  {
    id: 'tmnt-shredders-revenge',
    name: 'TMNT: Shredder’s Revenge',
    psnTitleNames: ["Teenage Mutant Ninja Turtles: Shredder's Revenge"],
    play: 'couch',
    vibes: ['brawler'],
  },
  {
    id: 'marvel-cosmic-invasion',
    name: 'Marvel Cosmic Invasion',
    psnTitleNames: ['MARVEL Cosmic Invasion'],
    play: 'couch',
    vibes: ['brawler'],
  },
  { id: 'injustice-2', name: 'Injustice 2', psnTitleNames: ['Injustice 2'], play: 'couch', vibes: ['brawler'] },
  {
    id: 'lego-batman-legacy',
    name: 'LEGO Batman: Legacy of the Dark Knight',
    psnTitleNames: ['LEGO Batman: Legacy of the Dark Knight'],
    play: 'couch',
    vibes: ['story', 'open world', 'brawler'],
  },
  {
    id: 'lego-dc-super-villains',
    name: 'LEGO DC Super-Villains',
    psnTitleNames: ['LEGO DC Super-Villains'],
    play: 'couch',
    vibes: ['story', 'silly', 'open world'],
  },
  {
    id: 'lego-marvel-super-heroes-2',
    name: 'LEGO Marvel Super Heroes 2',
    psnTitleNames: ['LEGO MARVEL Super Heroes 2'],
    play: 'couch',
    vibes: ['story', 'silly', 'open world'],
  },
  {
    id: 'lego-movie-2',
    name: 'The LEGO Movie 2',
    psnTitleNames: ['The LEGO Movie 2 - Videogame'],
    play: 'couch',
    vibes: ['story', 'silly', 'building'],
  },
  {
    id: 'lego-horizon-adventures',
    name: 'LEGO Horizon Adventures',
    psnTitleNames: ['LEGO Horizon Adventures'],
    play: 'couch',
    vibes: ['story', 'silly'],
  },
  {
    id: 'lego-worlds',
    name: 'LEGO Worlds',
    psnTitleNames: ['LEGO Worlds'],
    play: 'couch',
    vibes: ['building', 'open world'],
  },
  {
    id: 'pvz-neighborville',
    name: 'Plants vs. Zombies: Battle for Neighborville',
    psnTitleNames: ['Plants vs. Zombies: Battle for Neighborville'],
    play: 'couch',
    vibes: ['shooter', 'silly'],
  },
  {
    id: 'hypercharge-unboxed',
    name: 'Hypercharge: Unboxed',
    psnTitleNames: ['Hypercharge: Unboxed'],
    play: 'couch',
    vibes: ['shooter', 'building'],
  },
  {
    id: 'grounded-2',
    name: 'Grounded 2',
    psnTitleNames: ['Grounded 2'],
    play: 'online',
    vibes: ['building', 'open world'],
  },
  {
    id: 'grounded',
    name: 'Grounded',
    psnTitleNames: ['Grounded PS4 & PS5', 'Grounded'],
    play: 'online',
    vibes: ['building', 'open world'],
  },
  {
    id: 'gta-v',
    name: 'Grand Theft Auto V',
    psnTitleNames: ['Grand Theft Auto V (PlayStation5)', 'Grand Theft Auto V'],
    play: 'online',
    vibes: ['open world', 'shooter'],
  },
];
