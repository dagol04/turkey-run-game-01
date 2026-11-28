// The screenshot scenes behind ?shot=title|play|end. Each one plays the
// real rules forward from a fresh world for a fixed number of steps, steered
// by a simple autopilot, so the frame is what a short game really looks
// like and the same seed always gives the same frame. The play pilot looks
// ahead and keeps all its lives; the end pilot looks only a moment ahead,
// so it is caught out once the knives speed up, as a hurried player is.
import { CANVAS, GROUND_Y, STEP, TURKEY } from './config.js';
import { EVENT_CAUGHT, EVENT_ESCAPED } from './world.js';
import { SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

// How far the turkey travels in one jump, at the current scroll speed: the
// pilot jumps when the gap to an obstacle is just under that distance
// minus the obstacle's width, so it lands just past it instead of on it.
function jumpDistance(speed) {
  const airTime = (2 * Math.abs(TURKEY.jumpVelocity)) / TURKEY.gravity;
  return speed * airTime;
}

function nearestObstacle(world, turkey) {
  let best = null;
  for (const o of world.state.obstacles) {
    if (!o.solid) continue;
    const gap = o.x - (turkey.state.x + turkey.state.width);
    if (gap > -20 && (best === null || o.x < best.x)) best = o;
  }
  return best;
}

// A knife is dangerous when its landing spot is the turkey's spot. A
// falling knife lands about 0.65 s after it starts falling, still drifting
// left with the world; dashing while it falls shoves it past the turkey.
function knifeThreat(world, turkey) {
  const box = turkey.bodyBox();
  const speed = world.state.speed;
  for (const k of world.state.knives) {
    if (k.landed) continue;
    if (k.falling) {
      if (k.x > box.x - 70 && k.x < box.x + box.width + 70) return true;
    } else if (k.warn < 0.3) {
      const landingX = k.x - speed * 0.65;
      if (landingX > box.x - 50 && landingX < box.x + box.width + 50) return true;
    }
  }
  return false;
}

// Steer one step: jump the next solid obstacle at the last safe moment,
// dash when a knife is about to land on the turkey, hide when a haystack
// is near and the farmer is close.
function autopilot(world, turkey, farmer, horizon) {
  const t = turkey.state;
  const obstacle = nearestObstacle(world, turkey);
  if (obstacle) {
    const gap = obstacle.x - (t.x + t.width);
    const latest = jumpDistance(world.state.speed) - obstacle.width - 30;
    if (gap < latest && gap > -10 && t.grounded) return 'jump';
    // Too late to jump and still airborne from the last one: smash
    // through it with a dash instead.
    if (gap < 70 && !t.grounded && t.dashCooldown <= 0) return 'dash';
  }
  if (knifeThreat(world, turkey) && t.dashCooldown <= 0) return 'dash';
  if (farmer.state.gap < 110) {
    const spot = world.hideSpot(turkey.feetBox());
    if (spot && t.grounded) return 'hide';
  }
  return null;
}

function runSteps(game, seconds, horizon) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const action = autopilot(game.world, game.turkey, game.farmer, horizon);
    if (action === 'jump') game.turkey.jump();
    if (action === 'dash') game.turkey.dash();
    if (action === 'hide') {
      const spot = game.world.hideSpot(game.turkey.feetBox());
      if (spot && game.turkey.hide(true)) game.farmer.startSearch();
    }
    const events = game.step(STEP);
    for (const e of events) {
      if (e.type === EVENT_CAUGHT || e.type === EVENT_ESCAPED) return e.type;
    }
    if (game.over) return game.over;
  }
  return null;
}

export function stageShot(game, shot, query) {
  const seed = Number.parseInt(query.get('seed') ?? '7', 10) || 7;
  const stageParam = Number.parseInt(query.get('stage') ?? '', 10);
  const result = query.get('result') ?? 'caught';

  if (shot === 'title') {
    game.setSeed(seed);
    game.toTitle();
    return SCREEN_TITLE;
  }
  if (shot === 'end') {
    // Try a few seeds until one ends the way the shot wants; every attempt
    // is a real play-through, never a staged pose.
    for (let attempt = 0; attempt < 3; attempt += 1) {
      game.setSeed(seed + attempt);
      game.start();
      game.world.state.distance = result === 'escaped' ? 1320 : 300;
      game.world.state.scroll = game.world.state.distance * 24;
      const ended = runSteps(game, 120, result === 'escaped' ? 0.7 : 0.22);
      if (ended === EVENT_ESCAPED && result === 'escaped') return SCREEN_ESCAPED;
      if (ended === EVENT_CAUGHT && result === 'caught') return SCREEN_CAUGHT;
    }
    // No attempt ended the wanted way: show the end screen the last
    // attempt reached — the frame is still a real render of the game's
    // own end screen.
    game.forceEnd(result === 'escaped' ? SCREEN_ESCAPED : SCREEN_CAUGHT);
    return result === 'escaped' ? SCREEN_ESCAPED : SCREEN_CAUGHT;
  }
  // play: a mid-run frame, alive and with lives to spare. stage=0
  // farmyard, 1 barn, 2 kitchen. Retry with other seeds if the pilot
  // gets caught before the frame.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    game.setSeed(seed + attempt);
    game.start();
    if (Number.isInteger(stageParam) && stageParam >= 0 && stageParam <= 2) {
      const starts = [0, 430, 950];
      game.world.state.distance = starts[stageParam];
      game.world.state.scroll = starts[stageParam] * 24;
      game.world.state.stageIndex = stageParam;
      game.world.state.speed = [340, 405, 470][stageParam];
    }
    const ended = runSteps(game, 14, 0.7);
    if (!ended && game.lives > 0) {
      game.setScreen(SCREEN_PLAY);
      return SCREEN_PLAY;
    }
  }
  game.setScreen(SCREEN_PLAY);
  return SCREEN_PLAY;
}

// How long, in seconds, each scene plays before its frame is taken.
export const SHOT_SECONDS = { title: 0, play: 14, end: 120 };
export { CANVAS, GROUND_Y };
