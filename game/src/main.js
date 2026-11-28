// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps (several in a slow frame, none in a fast one), and the
// renderer paints what is there. The game moves between five screens:
// title, play, paused, caught and escaped.
//
// ?seed=N fixes the run's random pattern. ?shot=title|play|end (with
// &stage=N and &result=escaped|caught) stages that scene instead of
// running the loop, paints it twice and sets window.__shotReady for a
// screenshot.
import { BEST_KEY, FARMER, SCORE, STEP } from './config.js';
import { createRandom } from './random.js';
import { createSound } from './audio.js';
import {
  ACTION_CONFIRM,
  ACTION_DASH,
  ACTION_HIDE,
  ACTION_JUMP,
  ACTION_MUTE,
  ACTION_PAUSE,
  ACTION_RESTART,
  createInput,
} from './input.js';
import { createWorld, EVENT_CAUGHT, EVENT_CORN, EVENT_ESCAPED, EVENT_GOLDEN_CORN, EVENT_HIT, EVENT_KNIFE_WARN, EVENT_SMASH, EVENT_STAGE } from './world.js';
import { createTurkey } from './turkey.js';
import { createFarmer } from './farmer.js';
import { createRenderer, SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const sound = createSound();
const input = createInput(canvas);
const renderer = createRenderer(canvas);

let random = createRandom(seed);
const world = createWorld(random);
const turkey = createTurkey();
const farmer = createFarmer();

const game = {
  world,
  turkey,
  farmer,
  screen: SCREEN_TITLE,
  score: 0,
  best: 0,
  lives: 3,
  corn: 0,
  goldenCorn: 0,
  bonus: 0,
  stagesCleared: 0,
  message: '',
  messageTime: 0,
  time: 0,
  over: null,
  wasHidden: false,

  setSeed(nextSeed) {
    world.reseed(createRandom(nextSeed));
  },

  start() {
    world.reset();
    turkey.reset();
    farmer.reset();
    this.screen = SCREEN_PLAY;
    this.score = 0;
    this.lives = 3;
    this.corn = 0;
    this.goldenCorn = 0;
    this.bonus = 0;
    this.stagesCleared = 0;
    this.message = 'RUN, TURKEY, RUN!';
    this.messageTime = 1.6;
    this.over = null;
    this.wasHidden = false;
    sound.unlock();
    sound.gobble();
  },

  toTitle() {
    this.screen = SCREEN_TITLE;
    world.reset();
    turkey.reset();
    farmer.reset();
  },

  setScreen(next) {
    this.screen = next;
  },

  forceEnd(screen) {
    this.screen = screen;
    this.over = screen === SCREEN_ESCAPED ? 'escaped' : 'caught';
    this.finish();
  },

  finish() {
    if (this.over === 'escaped') this.score += SCORE.escapeBonus;
    if (this.score > this.best) {
      this.best = this.score;
      saveBest(this.best);
    }
  },

  step(dt) {
    this.time += dt;
    if (this.messageTime > 0) this.messageTime -= dt;
    turkey.step(dt, world.state.speed);
    farmer.step(dt, world.state.speed);
    const events = world.step(dt, turkey, farmer);
    for (const event of events) {
      if (event.type === EVENT_HIT) {
        this.lives -= 1;
        farmer.gain(FARMER.stumbleGain);
        sound.thud();
        this.message = event.kind === 'knife' ? 'KNIFE! OUCH!' : event.kind === 'flame' ? 'HOT! HOT! HOT!' : 'OUCH!';
        this.messageTime = 1.1;
        if (this.lives <= 0) {
          this.over = 'caught';
          this.screen = SCREEN_CAUGHT;
          sound.caught();
          this.finish();
          return events;
        }
      } else if (event.type === EVENT_SMASH) {
        this.bonus += 10;
        sound.thud();
        this.message = 'SMASH! +10';
        this.messageTime = 0.8;
      } else if (event.type === EVENT_CORN) {
        this.corn += 1;
        farmer.lose(FARMER.cornGain);
        sound.corn();
      } else if (event.type === EVENT_GOLDEN_CORN) {
        this.goldenCorn += 1;
        farmer.lose(FARMER.goldenCornGain);
        sound.corn();
        this.message = 'GOLDEN CORN! +60';
        this.messageTime = 1.0;
      } else if (event.type === EVENT_STAGE) {
        this.stagesCleared += 1;
        this.message = `${event.stage.name} — FASTER!`;
        this.messageTime = 1.8;
        sound.stageClear();
      } else if (event.type === EVENT_KNIFE_WARN) {
        this.message = 'KNIFE!';
        this.messageTime = 0.7;
      } else if (event.type === EVENT_ESCAPED) {
        this.over = 'escaped';
        this.screen = SCREEN_ESCAPED;
        sound.escaped();
        this.finish();
        return events;
      } else if (event.type === EVENT_CAUGHT) {
        this.over = 'caught';
        this.screen = SCREEN_CAUGHT;
        sound.caught();
        this.finish();
        return events;
      }
    }
    this.score = world.score(this.corn, this.goldenCorn, this.stagesCleared) + this.bonus;
    return events;
  },
};

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

game.best = readBest();

function handleActions() {
  for (const action of input.drainPressed()) {
    if (action === ACTION_MUTE) {
      sound.toggle();
      continue;
    }
    if (game.screen === SCREEN_TITLE) {
      if (action === ACTION_CONFIRM) game.start();
      continue;
    }
    if (game.screen === SCREEN_PAUSED) {
      if (action === ACTION_PAUSE || action === ACTION_CONFIRM) game.screen = SCREEN_PLAY;
      if (action === ACTION_RESTART) game.start();
      continue;
    }
    if (game.screen === SCREEN_CAUGHT || game.screen === SCREEN_ESCAPED) {
      if (action === ACTION_CONFIRM || action === ACTION_RESTART) game.start();
      continue;
    }
    if (action === ACTION_JUMP && turkey.jump()) sound.jump();
    if (action === ACTION_DASH && turkey.dash()) sound.dash();
    if (action === ACTION_PAUSE) game.screen = SCREEN_PAUSED;
    if (action === ACTION_RESTART) game.start();
  }
  // Hiding is held, not pressed: hold ↓ beside a haystack to vanish.
  if (game.screen === SCREEN_PLAY) {
    const spot = world.hideSpot(turkey.feetBox());
    if (input.isHeld(ACTION_HIDE) && spot) {
      if (turkey.hide(true) && !game.wasHidden) {
        farmer.startSearch();
        sound.gobble();
      }
      game.wasHidden = true;
    } else {
      turkey.hide(false);
      game.wasHidden = false;
    }
  }
}

function render() {
  renderer.draw({
    world: world.state,
    turkey,
    farmer,
    screen: game.screen,
    score: game.score,
    best: game.best,
    lives: game.lives,
    message: game.message,
    messageTime: game.messageTime,
    time: game.time,
  });
  if (status) status.textContent = `${game.screen} · ${Math.floor(world.state.distance)}m · score ${game.score}`;
}

let last = performance.now();
function frame(now) {
  const elapsed = Math.min(MAX_FRAME, (now - last) / 1000);
  last = now;
  handleActions();
  if (game.screen === SCREEN_PLAY) {
    let remaining = elapsed;
    while (remaining > 0) {
      const dt = Math.min(STEP, remaining);
      game.step(dt);
      remaining -= dt;
      if (game.screen !== SCREEN_PLAY) break;
    }
  } else {
    game.time += elapsed;
  }
  render();
  requestAnimationFrame(frame);
}

if (shot) {
  const screen = stageShot(game, shot, params);
  game.screen = screen;
  render();
  render();
  window.__shotReady = true;
} else {
  requestAnimationFrame(frame);
}
