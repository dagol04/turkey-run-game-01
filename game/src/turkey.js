// The turkey: a plump bird with a run cycle, a jump, a dash and a hide.
// Physics live here; the world asks it to step forward and tells it when
// it lands on something or runs into it.
import { GROUND_Y, TURKEY, TURKEY_X } from './config.js';

export function createTurkey() {
  const turkey = {
    x: TURKEY_X,
    y: GROUND_Y - TURKEY.height,
    vy: 0,
    width: TURKEY.width,
    height: TURKEY.height,
    grounded: true,
    dashing: false,
    dashTime: 0,
    dashCooldown: 0,
    hiding: false,
    hideTime: 0,
    hidden: false,
    runPhase: 0,
    squash: 0,
  };

  return {
    state: turkey,

    reset() {
      turkey.y = GROUND_Y - TURKEY.height;
      turkey.vy = 0;
      turkey.grounded = true;
      turkey.dashing = false;
      turkey.dashTime = 0;
      turkey.dashCooldown = 0;
      turkey.hiding = false;
      turkey.hideTime = 0;
      turkey.hidden = false;
      turkey.runPhase = 0;
      turkey.squash = 0;
    },

    jump() {
      if (!turkey.grounded || turkey.hidden) return false;
      turkey.vy = TURKEY.jumpVelocity;
      turkey.grounded = false;
      turkey.squash = -0.18;
      return true;
    },

    dash() {
      if (turkey.dashCooldown > 0 || turkey.hidden) return false;
      turkey.dashing = true;
      turkey.dashTime = TURKEY.dashTime;
      turkey.dashCooldown = TURKEY.dashCooldown;
      return true;
    },

    // Hiding only works tucked against a haystack, which the world checks.
    hide(canHide) {
      if (canHide && turkey.grounded && !turkey.dashing) {
        turkey.hiding = true;
        turkey.hideTime = TURKEY.hideTime;
        turkey.hidden = true;
        return true;
      }
      turkey.hiding = false;
      turkey.hidden = false;
      return false;
    },

    step(dt, speed) {
      // Gravity and landing.
      if (!turkey.grounded) {
        turkey.vy += TURKEY.gravity * dt;
        turkey.y += turkey.vy * dt;
        if (turkey.y >= GROUND_Y - TURKEY.height) {
          turkey.y = GROUND_Y - TURKEY.height;
          turkey.vy = 0;
          turkey.grounded = true;
          turkey.squash = 0.22;
        }
      }
      // Squash-and-stretch settles back to round.
      turkey.squash *= Math.pow(0.001, dt);
      if (Math.abs(turkey.squash) < 0.01) turkey.squash = 0;

      if (turkey.dashing) {
        turkey.dashTime -= dt;
        if (turkey.dashTime <= 0) turkey.dashing = false;
      }
      if (turkey.dashCooldown > 0) turkey.dashCooldown -= dt;
      if (turkey.hidden) {
        turkey.hideTime -= dt;
        if (turkey.hideTime <= 0) {
          turkey.hidden = false;
          turkey.hiding = false;
        }
      }
      // The run cycle marches on with the world speed.
      if (turkey.grounded && !turkey.hidden) turkey.runPhase += dt * (speed / 28);
    },

    // The turkey's feet box, used for collisions with the ground hazards.
    feetBox() {
      return {
        x: turkey.x + 14,
        y: turkey.y + turkey.height - 26,
        width: turkey.width - 28,
        height: 26,
      };
    },

    // The whole-body box, used for falling knives.
    bodyBox() {
      return { x: turkey.x + 8, y: turkey.y + 4, width: turkey.width - 16, height: turkey.height - 8 };
    },
  };
}
