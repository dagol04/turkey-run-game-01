// The farmer: he runs behind the turkey the whole way, pitchfork in hand.
// He never moves on his own — the gap between him and the turkey is the
// game's real health bar, and the world moves him by the gap. He has three
// moods: CHASE (steady run), LUNGE (close enough to reach, flashing
// warning) and SEARCH (the turkey hid in a haystack and he has lost it).
import { FARMER, TURKEY_X } from './config.js';

export const MOOD_CHASE = 'chase';
export const MOOD_LUNGE = 'lunge';
export const MOOD_SEARCH = 'search';

export function createFarmer() {
  const farmer = {
    gap: FARMER.startGap,
    mood: MOOD_CHASE,
    runPhase: 0,
    searchTime: 0,
    shout: 0,
  };

  return {
    state: farmer,

    reset() {
      farmer.gap = FARMER.startGap;
      farmer.mood = MOOD_CHASE;
      farmer.runPhase = 0;
      farmer.searchTime = 0;
      farmer.shout = 0;
    },

    get x() {
      return TURKEY_X - farmer.gap;
    },

    // The turkey stumbled: the farmer closes in.
    gain(amount) {
      farmer.gap = Math.max(0, farmer.gap - amount);
      if (farmer.gap <= FARMER.lungeGap && farmer.mood === MOOD_CHASE) {
        farmer.mood = MOOD_LUNGE;
        farmer.shout = 1.2;
      }
    },

    // The turkey pulled away: the farmer falls back.
    lose(amount) {
      farmer.gap = Math.min(280, farmer.gap + amount);
      if (farmer.gap > FARMER.lungeGap && farmer.mood === MOOD_LUNGE) farmer.mood = MOOD_CHASE;
    },

    // The turkey vanished into a haystack: the farmer stops and searches.
    startSearch() {
      farmer.mood = MOOD_SEARCH;
      farmer.searchTime = 1.4;
    },

    step(dt, speed) {
      farmer.runPhase += dt * (speed / 30);
      if (farmer.shout > 0) farmer.shout -= dt;
      if (farmer.mood === MOOD_SEARCH) {
        farmer.searchTime -= dt;
        if (farmer.searchTime <= 0) {
          farmer.mood = MOOD_CHASE;
          farmer.gap = Math.min(280, farmer.gap + FARMER.hideLoss);
        }
      }
    },

    get caught() {
      return farmer.gap <= 0;
    },
  };
}
