// Keyboard and mouse input, reduced to the game's five actions. Keys are
// held in a set so the game can ask "is jump held right now"; presses are
// edge-triggered through a queue the game loop drains once a frame, so a
// quick tap between frames is never lost.
export const ACTION_JUMP = 'jump';
export const ACTION_DASH = 'dash';
export const ACTION_HIDE = 'hide';
export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_RESTART = 'restart';
export const ACTION_MUTE = 'mute';

const KEY_ACTIONS = {
  ArrowUp: ACTION_JUMP,
  KeyW: ACTION_JUMP,
  Space: ACTION_JUMP,
  ArrowDown: ACTION_HIDE,
  KeyS: ACTION_HIDE,
  ArrowRight: ACTION_DASH,
  KeyD: ACTION_DASH,
  Enter: ACTION_CONFIRM,
  KeyP: ACTION_PAUSE,
  Escape: ACTION_PAUSE,
  KeyR: ACTION_RESTART,
  KeyM: ACTION_MUTE,
};

export function createInput(target) {
  const held = new Set();
  const pressed = [];
  let clickX = null;
  let clickY = null;

  function onKeyDown(event) {
    const action = KEY_ACTIONS[event.code];
    if (!action) return;
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(event.code)) event.preventDefault();
    if (!held.has(action)) pressed.push(action);
    held.add(action);
  }

  function onKeyUp(event) {
    const action = KEY_ACTIONS[event.code];
    if (action) held.delete(action);
  }

  function onMouseDown(event) {
    const rect = target.getBoundingClientRect();
    clickX = event.clientX - rect.left;
    clickY = event.clientY - rect.top;
    // A click is a dash while running, a confirm on the menus.
    pressed.push(ACTION_DASH);
    pressed.push(ACTION_CONFIRM);
  }

  // Keys go on the window: the canvas is rarely the focused element when
  // the page loads, and a game that ignores the keyboard until clicked
  // feels broken. Clicks stay on the canvas itself.
  target.tabIndex = 0;
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  target.addEventListener('mousedown', onMouseDown);

  return {
    isHeld(action) {
      return held.has(action);
    },
    // Drain the presses since the last frame, in order.
    drainPressed() {
      const out = pressed.splice(0, pressed.length);
      return out;
    },
    clickPoint() {
      if (clickX === null) return null;
      const point = { x: clickX, y: clickY };
      clickX = null;
      clickY = null;
      return point;
    },
  };
}
