// Turkey Run — tuning constants. One place for every number the game
// balances on, so the run can be tuned without touching the logic.
export const CANVAS = { width: 1280, height: 720 };
export const GROUND_Y = 600;
export const STEP = 1 / 60;
export const BEST_KEY = 'turkey-run-best';

// The turkey's screen position: it stays put while the world scrolls past.
export const TURKEY_X = 300;
export const TURKEY = {
  width: 86,
  height: 78,
  jumpVelocity: -1080,
  gravity: 2700,
  dashSpeed: 340,
  dashTime: 0.35,
  dashCooldown: 2.4,
  hideTime: 2.0,
};

// The farmer starts this far behind the turkey, in pixels on screen.
export const FARMER = {
  startGap: 210,
  stumbleGain: 46,
  cornGain: 9,
  goldenCornGain: 18,
  cleanRunGain: 16,
  hideLoss: 70,
  lungeGap: 95,
};

// Three stages, farmyard to kitchen, each harder and faster than the last.
export const STAGES = [
  {
    name: 'FARMYARD',
    from: 0,
    to: 400,
    speed: 340,
    spawnEvery: [520, 780],
    kinds: ['fence', 'haybale', 'puddle', 'haystack', 'corn'],
    sky: ['#ffd9a0', '#ff9e5e'],
    ground: '#8a5a2b',
    grass: '#7fae4c',
  },
  {
    name: 'THE BARN',
    from: 400,
    to: 900,
    speed: 405,
    spawnEvery: [430, 660],
    kinds: ['fence', 'crate', 'haybale', 'knife', 'haystack', 'corn'],
    sky: ['#e8b06a', '#a35a3a'],
    ground: '#6e4520',
    grass: '#5d7f3a',
  },
  {
    name: 'THE KITCHEN',
    from: 900,
    to: 1400,
    speed: 470,
    spawnEvery: [420, 620],
    kinds: ['oven', 'pot', 'knife', 'fence', 'corn'],
    sky: ['#f7c873', '#c96a3f'],
    ground: '#7a4a28',
    grass: '#8a6a4a',
  },
];
export const ESCAPE_DISTANCE = 1400;
export const METERS_PER_PX = 1 / 24;

export const SCORE = {
  perMeter: 2,
  corn: 25,
  goldenCorn: 60,
  stageBonus: 500,
  escapeBonus: 1000,
};

export const LIVES = 3;

// Autumn palette shared by the renderer.
export const PALETTE = {
  turkeyBody: '#8b5a2b',
  turkeyDark: '#6e4520',
  turkeyHead: '#d97b4f',
  wattle: '#c0392b',
  beak: '#f39c12',
  tailFeather: ['#c96a1e', '#e67e22', '#d35400', '#f39c12', '#a04000'],
  farmerHat: '#5d4037',
  farmerShirt: '#c0392b',
  farmerOveralls: '#2e5aa8',
  farmerSkin: '#e8b88a',
  corn: '#f1c40f',
  cornHusk: '#27ae60',
  knifeBlade: '#d5dbdb',
  knifeHandle: '#4a235a',
  ovenBody: '#5d6d7e',
  ovenFire: ['#f39c12', '#e74c3c', '#f1c40f'],
  cream: '#fff8e7',
  ink: '#3e2723',
};
