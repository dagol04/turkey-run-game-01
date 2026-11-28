// The world: the scrolling farm the turkey runs through. It spawns fences,
// hay bales, crates, puddles, haystacks, corn, falling carving knives and
// kitchen ovens ahead of the turkey, moves them past, and reports what the
// turkey runs into. Distance is measured in metres; the world is measured
// in pixels, and the two meet at METERS_PER_PX.
import {
  CANVAS,
  ESCAPE_DISTANCE,
  FARMER,
  GROUND_Y,
  METERS_PER_PX,
  SCORE,
  STAGES,
} from './config.js';

export const EVENT_HIT = 'hit';
export const EVENT_SMASH = 'smash';
export const EVENT_CORN = 'corn';
export const EVENT_GOLDEN_CORN = 'golden-corn';
export const EVENT_STAGE = 'stage';
export const EVENT_ESCAPED = 'escaped';
export const EVENT_CAUGHT = 'caught';
export const EVENT_KNIFE_WARN = 'knife-warn';

const OBSTACLES = {
  fence: { w: 26, h: 66, solid: true },
  haybale: { w: 76, h: 88, solid: true },
  crate: { w: 64, h: 64, solid: true },
  puddle: { w: 96, h: 14, solid: false },
  haystack: { w: 96, h: 116, solid: false, hide: true },
  oven: { w: 128, h: 156, solid: true },
  pot: { w: 62, h: 52, solid: true },
};

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random) {
  let rng = random;
  const world = {
    distance: 0,
    scroll: 0,
    speed: STAGES[0].speed,
    stageIndex: 0,
    obstacles: [],
    knives: [],
    corns: [],
    nextSpawn: 900,
    time: 0,
    slowUntil: 0,
    flamePhase: 0,
    lastCleanMark: -1,
    events: [],
  };

  function stage() {
    return STAGES[world.stageIndex];
  }

  function spawnAhead() {
    const st = stage();
    const kind = rng.pick(st.kinds);
    const x = CANVAS.width + rng.range(60, 260);
    if (kind === 'corn') {
      const n = rng.int(3, 6);
      for (let i = 0; i < n; i += 1) {
        world.corns.push({
          x: x + i * 46,
          y: GROUND_Y - (rng.next() < 0.4 ? 170 : 84),
          golden: rng.next() < 0.12,
          taken: false,
          bob: rng.range(0, Math.PI * 2),
        });
      }
      return;
    }
    if (kind === 'knife') {
      world.knives.push({
        x: x,
        y: -90,
        vy: 0,
        falling: false,
        warn: 0.55,
        landed: false,
        width: 14,
        height: 64,
      });
      return;
    }
    const def = OBSTACLES[kind];
    world.obstacles.push({
      kind,
      x,
      y: GROUND_Y - def.h,
      width: def.w,
      height: def.h,
      solid: def.solid,
      hide: !!def.hide,
      hit: false,
    });
  }

  return {
    state: world,

    // Swap in a fresh generator (a screenshot seed, a new run) without
    // rebuilding the world object the game holds.
    reseed(nextRandom) {
      rng = nextRandom;
    },

    reset() {
      world.distance = 0;
      world.scroll = 0;
      world.speed = STAGES[0].speed;
      world.stageIndex = 0;
      world.obstacles = [];
      world.knives = [];
      world.corns = [];
      world.nextSpawn = 900;
      world.time = 0;
      world.slowUntil = 0;
      world.flamePhase = 0;
      world.events = [];
    },

    stage,

    // The nearest haystack the turkey could hide in, if any.
    hideSpot(turkeyBox) {
      for (const o of world.obstacles) {
        if (!o.hide) continue;
        if (Math.abs(o.x + o.width / 2 - (turkeyBox.x + turkeyBox.width / 2)) < 110) return o;
      }
      return null;
    },

    // Advance the world one fixed step. Returns the events of this step.
    step(dt, turkey, farmer) {
      world.events = [];
      world.time += dt;
      world.flamePhase += dt;

      const slowed = world.time < world.slowUntil;
      const speed = world.speed * (slowed ? 0.55 : 1) * (turkey.state.dashing ? 1.9 : 1);
      const dx = speed * dt;
      world.scroll += dx;
      world.distance = world.scroll * METERS_PER_PX;

      // Stage changes.
      const next = STAGES.findIndex((s) => world.distance < s.to);
      const idx = next === -1 ? STAGES.length - 1 : next;
      if (idx !== world.stageIndex) {
        world.stageIndex = idx;
        world.speed = STAGES[idx].speed;
        world.events.push({ type: EVENT_STAGE, stage: STAGES[idx] });
      }

      // Spawn ahead of the screen.
      world.nextSpawn -= dx;
      if (world.nextSpawn <= 0) {
        spawnAhead();
        const st = stage();
        world.nextSpawn = rng.range(st.spawnEvery[0], st.spawnEvery[1]);
      }

      // Move everything left.
      for (const o of world.obstacles) o.x -= dx;
      for (const c of world.corns) {
        c.x -= dx;
        c.bob += dt * 4;
      }
      for (const k of world.knives) {
        if (!k.falling) {
          k.x -= dx;
          k.warn -= dt;
          if (k.warn <= 0) {
            k.falling = true;
            k.vy = 60;
            world.events.push({ type: EVENT_KNIFE_WARN, x: k.x });
          }
        } else {
          k.vy += 2600 * dt;
          k.y += k.vy * dt;
          if (k.y >= GROUND_Y - 10) {
            k.y = GROUND_Y - 10;
            k.landed = true;
            k.landedAt = world.time;
          }
        }
      }

      // Prune what scrolled off.
      world.obstacles = world.obstacles.filter((o) => o.x + o.width > -80);
      world.corns = world.corns.filter((c) => !c.taken && c.x > -40);
      world.knives = world.knives.filter((k) => k.x > -40 && !(k.landed && world.time - (k.landedAt ?? 0) > 0.6));

      const feet = turkey.feetBox();
      const body = turkey.bodyBox();

      // Solid obstacles: a hit costs a life and lets the farmer close in.
      // Clearing one cleanly is the skill of the game. Dashing through
      // one smashes it instead — the dash is the way out of a tight pair.
      for (const o of world.obstacles) {
        if (!o.solid || o.hit) continue;
        const box = { x: o.x, y: o.y, width: o.width, height: o.height };
        if (overlaps(feet, box) && turkey.state.grounded) {
          if (turkey.state.dashing) {
            o.hit = true;
            o.smashed = true;
            world.events.push({ type: EVENT_SMASH, kind: o.kind });
          } else {
            o.hit = true;
            world.events.push({ type: EVENT_HIT, kind: o.kind });
          }
        }
      }
      world.obstacles = world.obstacles.filter((o) => !o.smashed);
      // Puddles slow the turkey down.
      for (const o of world.obstacles) {
        if (o.kind !== 'puddle') continue;
        if (overlaps(feet, { x: o.x, y: GROUND_Y - 14, width: o.width, height: 14 })) {
          world.slowUntil = world.time + 0.25;
        }
      }
      // Falling knives: only dangerous while falling or freshly landed.
      for (const k of world.knives) {
        if (k.landed) continue;
        const box = { x: k.x - 4, y: k.y, width: k.width + 8, height: k.height };
        if (overlaps(body, box)) {
          k.landed = true;
          k.landedAt = world.time;
          world.events.push({ type: EVENT_HIT, kind: 'knife' });
        }
      }
      // Corn: pick it up, gain score and a little ground on the farmer.
      for (const c of world.corns) {
        if (c.taken) continue;
        const box = { x: c.x - 16, y: c.y - 16, width: 32, height: 32 };
        if (overlaps(body, box)) {
          c.taken = true;
          world.events.push({ type: c.golden ? EVENT_GOLDEN_CORN : EVENT_CORN, x: c.x });
        }
      }

      // The oven's flames lick up on a slow rhythm: jumping through a high
      // flame is a hit, jumping through a low one is safe.
      const flameHigh = Math.sin(world.flamePhase * 1.6) > 0.55;
      for (const o of world.obstacles) {
        if (o.kind !== 'oven' || o.hit) continue;
        if (flameHigh && overlaps(body, { x: o.x - 6, y: o.y - 46, width: o.width + 12, height: 46 })) {
          o.hit = true;
          world.events.push({ type: EVENT_HIT, kind: 'flame' });
        }
      }

      // Clean stretches push the farmer back a little.
      if (Math.floor(world.distance) % 100 === 0 && world.distance > 0) {
        const mark = Math.floor(world.distance);
        if (world.lastCleanMark !== mark) {
          world.lastCleanMark = mark;
          farmer.lose(FARMER.cleanRunGain);
        }
      }

      // Escape!
      if (world.distance >= ESCAPE_DISTANCE) {
        world.events.push({ type: EVENT_ESCAPED });
      }
      if (farmer.caught) world.events.push({ type: EVENT_CAUGHT });
      return world.events;
    },

    score(cornCount, goldenCount, stagesCleared) {
      return (
        Math.floor(world.distance) * SCORE.perMeter +
        cornCount * SCORE.corn +
        goldenCount * SCORE.goldenCorn +
        stagesCleared * SCORE.stageBonus
      );
    },
  };
}
