import type { Companion } from './types';

/*
 * Grand Theft Auto VI.
 *
 * HOW TO EDIT: everything below is plain data — add a row, a link or a note and
 * it shows up on /together/grand-theft-auto-vi with no component changes.
 *
 * SOURCING: checked in December 2026, three weeks after launch, against
 * PowerPyx's trophy guide and roadmap, GTA Scoop's and The Click's controls
 * guides, Red Bull's, Output Lag's and GamerBolt's beginner guides, and
 * Wikipedia. The PSN trophy list (55 trophies: 1 platinum, 2 gold, 6 silver,
 * 46 bronze) matches our snapshot. Everything here is written in our own words
 * from those pages; none of it was checked in the game itself, so the in-game
 * Control Scheme screen and counters win any argument. Where the sources
 * disagree, "Our notes" names the disagreement rather than picking silently.
 *
 * There is deliberately no map (it is a single-player game and we have no
 * shared places to pin) and no videos module yet: no video id could be
 * confirmed from a source when this was written, and a guessed id is a wrong
 * video.
 */
export const grandTheftAutoVi: Companion = {
  slug: 'grand-theft-auto-vi',
  name: 'Grand Theft Auto VI',
  tagline: 'Jason and Lucia loose in Leonida',
  blurb:
    'Rockstar’s return to Vice City, out on PS5 since 19 November 2026. A single-player story told through two leads, Jason and Lucia, across the state of Leonida. This page is the controls, habits and trophy numbers worth having on a second screen.',
  psnTitleNames: ['Grand Theft Auto VI'],
  backdrop: 'skyline',
  facts: [
    { label: 'Platform', value: 'PS5' },
    { label: 'Released', value: '19 November 2026' },
    { label: 'Mode', value: 'Single-player, no online yet' },
    { label: 'Trophies', value: '55, all offline' },
  ],

  quickReference: [
    {
      title: 'Controls: on foot',
      items: [
        { term: 'Sprint: click the left stick', detail: 'One click runs, a second sprints. This is the big change from older GTAs, where sprint was Cross.' },
        { term: 'Cross / Circle / Square / Triangle', detail: 'Jump or climb, crouch, melee, and interact.' },
        { term: 'R1', detail: 'Take cover. In cover, Cross moves you around a corner.' },
        { term: 'L1', detail: 'Tap to holster or draw. Hold for the loadout wheel.' },
        { term: 'Focus: click both sticks', detail: 'Slows time with a gun out. With no gun it lasts as long as you like and highlights enemies, things to interact with, and cash.' },
        { term: 'D-pad up', detail: 'Tap for the phone. Hold to open the WAiNK scanner directly.' },
        { term: 'D-pad down', detail: 'Shows the objective and the HUD.' },
        { term: 'Touchpad', detail: 'Opens the map.' },
      ],
    },
    {
      title: 'Controls: combat',
      items: [
        { term: 'L2 and R2', detail: 'Hold L2 to aim, R2 to fire.' },
        { term: 'While aiming', detail: 'Triangle quick-swaps weapons, D-pad left switches shoulder, and D-pad up and down change scope zoom.' },
        { term: 'Silent takedown: Square', detail: 'From behind, unseen. Non-lethal takedowns also keep your Criminal Profile clean.' },
        { term: 'Fists', detail: 'Hold L2 to lock on, Square to punch, hold Square for a heavy hit, hold Cross to block, and tap Cross just before a hit to dodge.' },
        { term: 'Throwables', detail: 'Hold R1 to quick-throw your last explosive.' },
      ],
    },
    {
      title: 'Controls: vehicles',
      items: [
        { term: 'R2 and L2', detail: 'Accelerate, and brake or reverse. Cross is the handbrake, Triangle gets out.' },
        { term: 'L3', detail: 'Horn, or nitrous if the car has it.' },
        { term: 'R1 and L1', detail: 'R1 shoots from the car. L1 draws your sidearm.' },
        { term: 'Hold Circle', detail: 'Duck down in the seat to hide from police.' },
        { term: 'D-pad left', detail: 'Double-tap to toggle the radio. Hold for the vehicle menu.' },
        { term: 'Aircraft', detail: 'Left stick pitches and rolls, R2 and L2 are throttle up and down, Square and Circle yaw left and right, L3 is the landing gear.' },
        { term: 'Parachute', detail: 'Cross opens it, the left stick steers, L2 and R2 brake, Triangle cuts it away.' },
      ],
    },
    {
      title: 'Before you start',
      items: [
        { term: 'Pick a control scheme', detail: 'Default, Classic or Left-Handed. Classic puts run back on Cross, with jump on Square, melee on Circle and crouch on L3. There is no free button remapping.' },
        { term: 'It is 30 fps everywhere', detail: 'There is no performance mode on any console, so turning motion blur down is the main comfort setting.' },
        { term: 'Raise the aim sensitivity', detail: 'Guides suggest nudging look and aim sensitivity up from the default, and setting Movement Speed to run so you are not clicking the stick constantly.' },
        { term: 'Finish the prologue in one sitting', detail: 'Saving is locked until it ends.' },
      ],
    },
    {
      title: 'Money and saving',
      items: [
        { term: 'Pocket cash is lost when you die or get busted', detail: 'Hide it under the loose floorboards in Jason’s bedroom until the mission Buck Me opens a BuckMe bank account, an hour or two in.' },
        { term: 'A new save slot every chapter', detail: 'Missions cannot be replayed, autosave only runs after a mission ends, and you cannot save during one. There are 15 manual slots.' },
        { term: 'Check the mailbox', detail: 'Mission pay often arrives in the mailbox outside Jason’s house.' },
        { term: 'Bought guns are kept, picked-up guns are not', detail: 'Weapons bought at Ammu-Nation come back from any store’s weapon locker. Guns taken off enemies are gone if you die or get arrested.' },
        { term: 'Cheats switch off trophies and saving', detail: 'Use them on a save you do not care about.' },
      ],
    },
    {
      title: 'Police and heat',
      items: [
        { term: 'Six stars, and police need a witness', detail: 'They respond when someone reports a crime or an alarm goes off. Holster with L1 before walking into a crowd.' },
        { term: 'What gives you away', detail: 'Your face, your outfit, a visible weapon, your vehicle, camera footage and your partner. Losing the search means changing those.' },
        { term: 'Keep a spare outfit in the trunk', detail: 'Change clothes and car once you are out of the search area. A hat and bandana during the job, off afterwards.' },
        { term: 'Fit a suppressor early', detail: 'Ammu-Nation in Key Lento sells one right after the tutorial. Loud shots pull police and gang waves to you.' },
        { term: 'Robbing a shop', detail: 'Go in the back, cut the alarm and destroy the camera tapes in the back room. Leave banks and loan stores until Chapter 3, when the dye pack jammer arrives.' },
        { term: 'Criminal Profile', detail: 'Five levels from Professional down to Irredeemable. Killing civilians, police and animals drags it down. At Psycho you can no longer surrender, and Irredeemable is permanent for that character.' },
      ],
    },
    {
      title: 'Stats and getting around',
      items: [
        { term: 'Health, Stamina, Focus', detail: 'Lifting raises Health, cardio raises Stamina, and calm things like fishing or pool raise Focus. Health and Stamina fade if you stop training. Focus stays.' },
        { term: 'A little training every day', detail: 'Gains are capped per in-game day, so short daily sessions beat one long one. The weights are right outside Jason’s house.' },
        { term: 'No map fast travel', detail: 'Call a ride and pay extra to skip the trip, ride the buses and trains, or switch character, since the other one usually waits near your safehouse.' },
        { term: 'Sleep to change the time', detail: 'Some shops shut at night and some missions only run at certain hours. Sleeping at Jason’s house lets you pick the time of day.' },
        { term: 'Stolen cars are not yours', detail: 'Scan a car with WAiNK to see its tracker, sale value and registration cost. Register it and you can call it through the Scooter Bros app.' },
      ],
    },
  ],

  guides: [
    {
      title: 'Counter trophies',
      intro: 'The trophies with a number attached, and how much of the game each one actually asks for. Sorted here by tier. Figures are from PowerPyx’s guide.',
      columns: [
        { id: 'trophy', label: 'Trophy' },
        { id: 'task', label: 'What it wants' },
        { id: 'target', label: 'Target', numeric: true },
        { id: 'tier', label: 'Tier' },
      ],
      rows: [
        { id: 'stunts', cells: { trophy: 'Cunning Stunts', task: 'Stunts completed, out of 397', target: 250, tier: 'Silver' } },
        { id: 'scans', cells: { trophy: 'You WAiNKer!', task: 'Locations scanned with WAiNK, out of 108', target: 100, tier: 'Silver' } },
        { id: 'vaults', cells: { trophy: 'Maximum Withdrawal', task: 'Bank vaults robbed with a clean escape, out of 8', target: 5, tier: 'Silver' } },
        { id: 'strangers', cells: { trophy: 'Strangers & Freaks', task: 'Stranger mission strands finished', target: 8, tier: 'Silver' } },
        { id: 'cards', cells: { trophy: 'Don’t Touch My Deck', task: 'Collectible card sets completed, out of 18', target: 3, tier: 'Silver' } },
        { id: 'actions', cells: { trophy: 'Actions Speak Louder', task: 'Actions that move your Criminal Profile', target: 500, tier: 'Bronze' } },
        { id: 'launder', cells: { trophy: 'Dime on the Dollar', task: 'Dollars of marked bills laundered through fences', target: 250000, tier: 'Bronze' } },
        { id: 'spend', cells: { trophy: 'Treat Yo Self', task: 'Dollars spent across all shops', target: 100000, tier: 'Bronze' } },
        { id: 'vehicles', cells: { trophy: 'Whip It Good', task: 'Vehicles discovered', target: 100, tier: 'Bronze' } },
        { id: 'challenges', cells: { trophy: 'One Last Thing', task: 'Challenges completed, out of 80', target: 50, tier: 'Bronze' } },
        { id: 'races', cells: { trophy: 'Earn Cash, Not Kudos', task: 'Different races won, out of 40', target: 20, tier: 'Bronze' } },
        { id: 'meditate', cells: { trophy: 'Positive Mental Attitude', task: 'Meditation spots used, all of them', target: 18, tier: 'Bronze' } },
        { id: 'drones', cells: { trophy: 'Top Fun', task: 'Drone race locations with a win, all of them', target: 14, tier: 'Bronze' } },
        { id: 'scooter', cells: { trophy: 'On the Spot', task: 'Vehicles registered to the Scooter Bros app', target: 10, tier: 'Bronze' } },
        { id: 'ten-pin', cells: { trophy: 'Ten Pin', task: 'Pedestrians kicked from a bike inside 60 seconds', target: 10, tier: 'Bronze' } },
        { id: 'gangs', cells: { trophy: 'Pest Control', task: 'Gangs with one illegal operation robbed, all of them', target: 9, tier: 'Bronze' } },
        { id: 'activities', cells: { trophy: 'Master of None', task: 'Activity types tried once', target: 9, tier: 'Bronze' } },
        { id: 'garages', cells: { trophy: 'Little Boxes', task: 'Purchasable garages bought, all of them', target: 8, tier: 'Bronze' } },
        { id: 'focus', cells: { trophy: 'Gunslinger', task: 'Enemies downed in one use of Focus', target: 5, tier: 'Bronze' } },
        { id: 'shops', cells: { trophy: 'Retail Therapy', task: 'Shops robbed back to back with your partner', target: 3, tier: 'Bronze' } },
      ],
    },
    {
      title: 'What there is to find',
      intro: 'Totals for the long-tail content, so a counter in the pause menu means something. The gold trophy A Long Road wants 100% completion, which is stricter than the individual trophies above.',
      columns: [
        { id: 'name', label: 'Thing' },
        { id: 'total', label: 'Total', numeric: true },
        { id: 'detail', label: 'Worth knowing' },
      ],
      rows: [
        { id: 'stunts', cells: { name: 'Stunts', total: 397, detail: '130 stunt jumps, 202 under-the-bridge runs, 40 knife flights, 25 base jumps. 100% wants 300' } },
        { id: 'animals', cells: { name: 'Animals to study', total: 255, detail: 'Worth doing as you go during the story' } },
        { id: 'vehicles', cells: { name: 'Base-model vehicles', total: 277, detail: '557 vehicles in all at launch. 100% wants 200 base models scanned' } },
        { id: 'scans', cells: { name: 'WAiNK scan locations', total: 108, detail: '31 landmarks, 35 curiosities, 23 sculptures, 4 billboards, 15 tags' } },
        { id: 'challenges', cells: { name: 'Challenges', total: 80, detail: 'The roadmap aims for 70 on the way to 100%' } },
        { id: 'shooting', cells: { name: 'Shooting range gold medals', total: 42, detail: 'Across 12 ranges. The Shootist silver wants every one' } },
        { id: 'drone-races', cells: { name: 'Drone races', total: 42, detail: 'Across 14 locations' } },
        { id: 'races', cells: { name: 'Unique races', total: 40, detail: '' } },
        { id: 'gang-ops', cells: { name: 'Gang illegal operations', total: 39, detail: 'Run by 9 gangs' } },
        { id: 'card-sets', cells: { name: 'Collectible card sets', total: 18, detail: '' } },
        { id: 'meditation', cells: { name: 'Meditation spots', total: 18, detail: 'At 10 locations. See Our notes about Lucia’s balcony' } },
        { id: 'banks', cells: { name: 'Large bank jobs', total: 8, detail: '' } },
        { id: 'garages', cells: { name: 'Purchasable garages', total: 8, detail: 'Bought through the real estate app once you are out of the Keys' } },
        { id: 'arcade', cells: { name: 'Arcade games', total: 4, detail: 'Finishing any one is a trophy' } },
      ],
    },
  ],

  links: [
    {
      group: 'Trophies',
      label: 'PowerPyx — trophy guide & roadmap',
      href: 'https://www.powerpyx.com/gta-6-grand-theft-auto-vi-trophy-guide-roadmap/',
      note: 'All 55 trophies with a method for each, and the three-step plan to the platinum. Where both tables above come from.',
    },
    {
      group: 'Controls',
      label: 'GTA Scoop — full PS5 button layout',
      href: 'https://gtascoop.com/guides/gta-6-controls/',
      note: 'The most complete layout we found, including aircraft, swimming and parachutes.',
    },
    {
      group: 'Controls',
      label: 'The Click — controls and control schemes',
      href: 'https://www.theclick.gg/gta-6-ps5-and-xbox-controls/',
      note: 'Spells out what the Classic scheme moves, if the new sprint button never feels right.',
    },
    {
      group: 'Tips',
      label: 'Red Bull — beginner’s guide',
      href: 'https://www.redbull.com/us-en/gta-6-beginners-guide',
      note: 'The best explanation of heat, stats, robberies and the Criminal Profile in one place.',
    },
    {
      group: 'Tips',
      label: 'Output Lag — 20 things to know first',
      href: 'https://outputlag.com/guides/gta-6-beginner-tips/',
      note: 'Chapter 1 specifics in play order: saves, the floor stash, and what to do before leaving the Keys.',
    },
    {
      group: 'Tips',
      label: 'GamerBolt — 20 beginner tips',
      href: 'https://www.gamerbolt.com/gta-6-beginners-guide-tips/',
      note: 'A gentler, spoiler-light overview for the first few hours.',
    },
    {
      group: 'Background',
      label: 'Wikipedia — Grand Theft Auto VI',
      href: 'https://en.wikipedia.org/wiki/Grand_Theft_Auto_VI',
      note: 'Release, setting and the state of the online mode, which had no date when we checked.',
    },
  ],

  notes: [
    {
      title: 'Common questions',
      body: 'Is there co-op or online? Not at launch. It is single-player only, and an online mode is expected but has no confirmed date. Does it run at 60 fps? No, 30 on every console. Can a mission be replayed? No, which is why a manual save per chapter matters. Does the platinum need online or a second playthrough? No, all 55 trophies are offline and one playthrough covers them, but it wants 100% completion and guides estimate anywhere from 100 to 200 hours.',
    },
    {
      title: 'Where the sources disagree',
      body: 'Missables: PowerPyx lists none, but Output Lag says Lucia’s balcony meditation after the mission Down to Earth cannot be done later and counts toward Positive Mental Attitude, so do it when it comes up. Switching character: guides agree it is on R1 from the partner menu (hold D-pad right) but not on which early mission unlocks it. Rides: Red Bull describes the RydeMe app with a $100 skip, Output Lag describes calling a taxi from your contacts. Platinum difficulty is rated 4 out of 10 by one guide and 7 by another. Trust the game over this page and fix the page.',
    },
    {
      title: 'Only one of us has it so far',
      body: 'When this page was added, Grand Theft Auto VI was in one library only, so the other stats cards read “Not in this library yet”. That is honest rather than broken, and each one fills in by itself after the first sync that sees that player start it.',
    },
    {
      title: 'Keep this page honest',
      body: 'Checked against PowerPyx, GTA Scoop, The Click, Red Bull, Output Lag, GamerBolt and Wikipedia in December 2026, three weeks after launch. None of it was verified in the game itself, and patches will move things. Correct anything that has drifted in site/src/companions/grand-theft-auto-vi.ts. It is all plain data.',
    },
  ],
};
