// Every pixel the player sees. All art is drawn with canvas paths — the
// turkey, the farmer, the farm and the kitchen are the game's own, in one
// autumn palette. Screens: title, play (with HUD), paused, caught, escaped.
import { CANVAS, ESCAPE_DISTANCE, GROUND_Y, PALETTE, STAGES } from './config.js';
import { MOOD_LUNGE, MOOD_SEARCH } from './farmer.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawTurkey(ctx, x, y, w, h, phase, opts) {
  const { dashing = false, hidden = false, squash = 0 } = opts || {};
  ctx.save();
  ctx.translate(x + w / 2, y + h);
  ctx.scale(1 + squash, 1 - squash);
  ctx.translate(-(x + w / 2), -(y + h));
  const legSwing = Math.sin(phase) * (dashing ? 14 : 9);
  const bodyY = y + h * 0.62;

  // Tail feathers, fanned.
  for (let i = 0; i < 5; i += 1) {
    const angle = -0.9 + i * 0.45;
    ctx.save();
    ctx.translate(x + w * 0.22, bodyY - 6);
    ctx.rotate(angle);
    ctx.fillStyle = PALETTE.tailFeather[i];
    ctx.beginPath();
    ctx.ellipse(0, -34, 11, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff8e7';
    ctx.beginPath();
    ctx.ellipse(0, -52, 5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e67e22';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.45, bodyY + 16);
  ctx.lineTo(x + w * 0.45 + legSwing, y + h);
  ctx.moveTo(x + w * 0.62, bodyY + 16);
  ctx.lineTo(x + w * 0.62 - legSwing, y + h);
  ctx.stroke();
  // Body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ellipse(ctx, x + w * 0.48, bodyY, w * 0.34, h * 0.3);
  ctx.fillStyle = PALETTE.turkeyDark;
  ellipse(ctx, x + w * 0.48, bodyY + 8, w * 0.26, h * 0.18);
  // Wing.
  ctx.fillStyle = '#a8642a';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.48, bodyY - 2, w * 0.2, h * 0.16, -0.5, 0, Math.PI * 2);
  ctx.fill();
  // Head and neck.
  ctx.fillStyle = PALETTE.turkeyHead;
  ellipse(ctx, x + w * 0.78, bodyY - h * 0.34, 13, 15);
  ctx.fillStyle = PALETTE.wattle;
  ellipse(ctx, x + w * 0.78 + 4, bodyY - h * 0.34 + 12, 5, 8);
  // Beak.
  ctx.fillStyle = PALETTE.beak;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.78 + 8, bodyY - h * 0.34 - 2);
  ctx.lineTo(x + w * 0.78 + 24, bodyY - h * 0.34 + 3);
  ctx.lineTo(x + w * 0.78 + 8, bodyY - h * 0.34 + 7);
  ctx.closePath();
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#fff';
  ellipse(ctx, x + w * 0.78 + 4, bodyY - h * 0.34 - 5, 4, 4);
  ctx.fillStyle = '#222';
  ellipse(ctx, x + w * 0.78 + 5, bodyY - h * 0.34 - 5, 2, 2);
  if (hidden) {
    // A hay hat: the turkey is pretending to be a haystack.
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.2, bodyY - h * 0.2);
    ctx.lineTo(x + w * 0.48, bodyY - h * 0.75);
    ctx.lineTo(x + w * 0.8, bodyY - h * 0.2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawFarmer(ctx, x, y, phase, mood) {
  const legSwing = Math.sin(phase) * 12;
  const armSwing = Math.sin(phase) * 8;
  ctx.save();
  // Legs.
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 28, y + 78);
  ctx.lineTo(x + 28 + legSwing, y + 118);
  ctx.moveTo(x + 46, y + 78);
  ctx.lineTo(x + 46 - legSwing, y + 118);
  ctx.stroke();
  // Body: overalls and shirt.
  ctx.fillStyle = PALETTE.farmerShirt;
  roundRect(ctx, x + 14, y + 38, 48, 44, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(x + 18, y + 62, 40, 22);
  ctx.fillRect(x + 18, y + 40, 8, 26);
  ctx.fillRect(x + 50, y + 40, 8, 26);
  // Arms, one holding the pitchfork.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + 18, y + 48);
  ctx.lineTo(x - 4, y + 70 + armSwing);
  ctx.moveTo(x + 58, y + 48);
  ctx.lineTo(x + 76, y + 26 - armSwing);
  ctx.stroke();
  // Pitchfork.
  ctx.strokeStyle = '#8d6e63';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 76, y + 26 - armSwing);
  ctx.lineTo(x + 88, y - 34);
  ctx.stroke();
  ctx.strokeStyle = '#b0bec5';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 88 + i * 7, y - 34);
    ctx.lineTo(x + 88 + i * 7, y - 52);
    ctx.stroke();
  }
  // Head.
  ctx.fillStyle = PALETTE.farmerSkin;
  ellipse(ctx, x + 38, y + 22, 17, 18);
  // Hat.
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(x + 38, y + 10, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x + 22, y - 12, 32, 22);
  // Beard and eyes.
  ctx.fillStyle = '#e0e0e0';
  ctx.beginPath();
  ctx.ellipse(x + 38, y + 34, 12, 7, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#222';
  ellipse(ctx, x + 32, y + 20, 2.5, 2.5);
  ellipse(ctx, x + 44, y + 20, 2.5, 2.5);
  if (mood === MOOD_SEARCH) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText('?', x + 62, y - 6);
  }
  ctx.restore();
}

function drawBackground(ctx, scroll, stageIndex, time) {
  const stage = STAGES[stageIndex];
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, stage.sky[0]);
  grad.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS.width, GROUND_Y);

  // Sun and drifting clouds.
  ctx.fillStyle = '#fff3c4';
  ellipse(ctx, 1080, 90, 46, 46);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((i * 430 + time * 12) % (CANVAS.width + 260)) - 130;
    const cy = 70 + i * 46;
    ellipse(ctx, cx, cy, 52, 20);
    ellipse(ctx, cx + 34, cy + 6, 38, 16);
  }
  // Hills, two parallax layers.
  ctx.fillStyle = stageIndex === 2 ? '#a1887f' : '#8fae5e';
  for (let i = 0; i < 4; i += 1) {
    const hx = ((i * 520 - scroll * 0.12) % (CANVAS.width + 520)) - 260;
    ctx.beginPath();
    ctx.ellipse(hx, GROUND_Y + 4, 330, 90, 0, Math.PI, 0);
    ctx.fill();
  }
  if (stageIndex === 0) {
    // The barn on the horizon, a windmill, pumpkins.
    const bx = 900 - ((scroll * 0.25) % 1600);
    ctx.fillStyle = '#a93226';
    ctx.fillRect(bx, GROUND_Y - 150, 150, 150);
    ctx.fillStyle = '#7b241c';
    ctx.beginPath();
    ctx.moveTo(bx - 12, GROUND_Y - 150);
    ctx.lineTo(bx + 75, GROUND_Y - 205);
    ctx.lineTo(bx + 162, GROUND_Y - 150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f5e6c8';
    ctx.fillRect(bx + 58, GROUND_Y - 82, 34, 82);
  }
  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, CANVAS.width, CANVAS.height - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, CANVAS.width, 14);
  // Fence posts scrolling past.
  ctx.fillStyle = '#6d4c41';
  for (let x = -((scroll * 1) % 130); x < CANVAS.width; x += 130) {
    ctx.fillRect(x, GROUND_Y - 42, 8, 42);
  }
  ctx.fillRect(0, GROUND_Y - 30, CANVAS.width, 5);
  if (stageIndex === 2) {
    // Kitchen tiles on the floor.
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    for (let x = -((scroll) % 64); x < CANVAS.width; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y + 14);
      ctx.lineTo(x - 20, CANVAS.height);
      ctx.stroke();
    }
    for (let y = GROUND_Y + 34; y < CANVAS.height; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS.width, y);
      ctx.stroke();
    }
  }
}

function drawObstacle(ctx, o, flameHigh) {
  const { x, y, width, height, kind } = o;
  if (kind === 'fence') {
    ctx.fillStyle = '#8d6e63';
    ctx.fillRect(x, y, 6, height);
    ctx.fillRect(x + width - 6, y, 6, height);
    ctx.fillRect(x - 4, y + 12, width + 8, 7);
    ctx.fillRect(x - 4, y + 36, width + 8, 7);
  } else if (kind === 'haybale') {
    ctx.fillStyle = '#d9a441';
    ellipse(ctx, x + width / 2, y + height / 2, width / 2, height / 2);
    ctx.strokeStyle = '#a67c2e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + height / 2, width / 2 - 10, height / 2 - 10, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === 'crate') {
    ctx.fillStyle = '#a1887f';
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = '#6d4c41';
    ctx.lineWidth = 4;
    ctx.strokeRect(x + 3, y + 3, width - 6, height - 6);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + width, y + height);
    ctx.moveTo(x + width, y);
    ctx.lineTo(x, y + height);
    ctx.stroke();
  } else if (kind === 'puddle') {
    ctx.fillStyle = '#5dade2';
    ctx.beginPath();
    ctx.ellipse(x + width / 2, GROUND_Y - 4, width / 2, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.ellipse(x + width / 2 - 14, GROUND_Y - 6, 18, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'haystack') {
    ctx.fillStyle = '#e0a83c';
    ctx.beginPath();
    ctx.moveTo(x, y + height);
    ctx.quadraticCurveTo(x + width / 2, y - 26, x + width, y + height);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b57e1e';
    ctx.lineWidth = 3;
    for (let i = 1; i <= 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + (width * i) / 4, y + height);
      ctx.quadraticCurveTo(x + (width * i) / 4 + 8, y + height * 0.4, x + (width * i) / 4, y + 8);
      ctx.stroke();
    }
  } else if (kind === 'oven') {
    ctx.fillStyle = PALETTE.ovenBody;
    roundRect(ctx, x, y, width, height, 8);
    ctx.fill();
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(x + 14, y + 18, width - 28, 54);
    ctx.fillStyle = flameHigh ? '#ff6f00' : '#f39c12';
    for (let i = 0; i < 3; i += 1) {
      const fx = x + 30 + i * 32;
      const fh = flameHigh ? 26 + (i % 2) * 10 : 12;
      ctx.beginPath();
      ctx.moveTo(fx - 10, y + 72);
      ctx.quadraticCurveTo(fx, y + 72 - fh - 12, fx + 10, y + 72);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#ecf0f1';
    ctx.beginPath();
    ctx.arc(x + width - 22, y + 96, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('HOT!', x + 14, y + height - 14);
  } else if (kind === 'pot') {
    ctx.fillStyle = '#7f8c8d';
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + height - 8, width / 2, 12, 0, 0, Math.PI);
    ctx.fill();
    ctx.fillRect(x, y + 10, width, height - 18);
    ctx.fillStyle = '#95a5a6';
    ctx.fillRect(x - 6, y + 8, width + 12, 8);
  }
}

function drawCorn(ctx, c) {
  const bob = Math.sin(c.bob) * 4;
  ctx.save();
  ctx.translate(c.x, c.y + bob);
  ctx.fillStyle = c.golden ? '#f39c12' : PALETTE.corn;
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 16, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d4ac0d';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-6 + i * 6, -10);
    ctx.lineTo(-6 + i * 6, 10);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.cornHusk;
  ctx.beginPath();
  ctx.moveTo(-8, 8);
  ctx.lineTo(0, 22);
  ctx.lineTo(8, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawKnife(ctx, k) {
  ctx.save();
  ctx.translate(k.x, k.y);
  if (!k.falling && !k.landed) {
    // Telegraph: a glinting warning above where it will fall.
    ctx.globalAlpha = 0.65 + 0.35 * Math.sin(k.warn * 20);
    ctx.fillStyle = '#e74c3c';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('!', -4, -70);
    ctx.globalAlpha = 1;
  }
  ctx.rotate(0.12);
  ctx.fillStyle = PALETTE.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(-7, -32);
  ctx.lineTo(7, -32);
  ctx.lineTo(0, 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.knifeHandle;
  ctx.fillRect(-6, -46, 12, 16);
  ctx.restore();
}

function drawHud(ctx, hud) {
  ctx.fillStyle = 'rgba(62,39,35,0.82)';
  roundRect(ctx, 16, 14, 250, 64, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(`SCORE ${hud.score}`, 30, 42);
  ctx.font = '16px Georgia, serif';
  ctx.fillText(`BEST ${hud.best}`, 30, 66);
  // Hearts.
  for (let i = 0; i < 3; i += 1) {
    const hx = 292 + i * 36;
    ctx.fillStyle = i < hud.lives ? '#e74c3c' : 'rgba(255,255,255,0.3)';
    ctx.beginPath();
    ctx.moveTo(hx, 44);
    ctx.bezierCurveTo(hx - 12, 30, hx - 24, 42, hx, 58);
    ctx.bezierCurveTo(hx + 24, 42, hx + 12, 30, hx, 44);
    ctx.fill();
  }
  // Distance bar with stage markers.
  const barX = 420;
  const barW = 440;
  ctx.fillStyle = 'rgba(62,39,35,0.82)';
  roundRect(ctx, barX - 10, 14, barW + 20, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#5d4037';
  ctx.fillRect(barX, 30, barW, 10);
  ctx.fillStyle = '#f1c40f';
  ctx.fillRect(barX, 30, barW * Math.min(1, hud.distance / ESCAPE_DISTANCE), 10);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(`${hud.stageName}  ·  ${Math.floor(hud.distance)}m / ${ESCAPE_DISTANCE}m`, barX, 62);
  // Farmer gap meter.
  const gapW = 200;
  const gx = CANVAS.width - gapW - 26;
  ctx.fillStyle = 'rgba(62,39,35,0.82)';
  roundRect(ctx, gx - 10, 14, gapW + 20, 64, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('FARMER', gx, 32);
  ctx.fillStyle = '#7e57c2';
  ctx.fillRect(gx, 40, gapW, 12);
  ctx.fillStyle = hud.gap < 95 ? '#e74c3c' : '#66bb6a';
  ctx.fillRect(gx, 40, gapW * Math.max(0, Math.min(1, hud.gap / 280)), 12);
  if (hud.gap < 95) {
    ctx.fillStyle = '#ff5252';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText("HE'S RIGHT BEHIND YOU!", CANVAS.width - 16, 104);
    ctx.textAlign = 'left';
  }
  if (hud.dashCooldown > 0) {
    ctx.fillStyle = 'rgba(62,39,35,0.82)';
    roundRect(ctx, 16, 96, 150, 30, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '15px Georgia, serif';
    ctx.fillText(`DASH ${hud.dashCooldown.toFixed(1)}s`, 30, 116);
  } else {
    ctx.fillStyle = 'rgba(46,125,50,0.85)';
    roundRect(ctx, 16, 96, 250, 30, 8);
    ctx.fill();
    ctx.fillStyle = '#dcedc8';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('DASH READY — click or →', 30, 116);
  }
}

function drawCenteredPanel(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(30,18,10,0.55)';
  ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
  ctx.fillStyle = PALETTE.cream;
  roundRect(ctx, 290, 130, 700, 460, 18);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  roundRect(ctx, 290, 130, 700, 460, 18);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 640, 210);
  ctx.font = '21px Georgia, serif';
  lines.forEach((line, i) => ctx.fillText(line, 640, 262 + i * 38));
  ctx.textAlign = 'left';
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  return {
    draw(state) {
      const { world, turkey, farmer, screen, score, best, lives, message, messageTime, time } = state;
      const stageIndex = world.stageIndex;
      ctx.clearRect(0, 0, CANVAS.width, CANVAS.height);
      drawBackground(ctx, world.scroll, stageIndex, time);

      // The forest gate at the end of the kitchen.
      if (world.distance > 1250) {
        const gx = 300 + (ESCAPE_DISTANCE - world.distance) * 24;
        ctx.fillStyle = '#2e7d32';
        ctx.fillRect(gx, GROUND_Y - 190, 16, 190);
        ctx.fillRect(gx + 150, GROUND_Y - 190, 16, 190);
        ctx.fillStyle = '#66bb6a';
        ctx.font = 'bold 22px Georgia, serif';
        ctx.fillText('FREEDOM →', gx - 10, GROUND_Y - 200);
      }

      const flameHigh = Math.sin(world.flamePhase * 1.6) > 0.55;
      for (const o of world.obstacles) drawObstacle(ctx, o, flameHigh);
      for (const c of world.corns) drawCorn(ctx, c);
      for (const k of world.knives) drawKnife(ctx, k);

      // The farmer, unless the turkey is hidden and he is searching past it.
      if (!(turkey.state.hidden && farmer.state.mood === MOOD_SEARCH)) {
        drawFarmer(ctx, farmer.x - 30, GROUND_Y - 118, farmer.state.runPhase, farmer.state.mood);
      }
      if (screen !== SCREEN_TITLE) {
        drawTurkey(
          ctx,
          turkey.state.x,
          turkey.state.y,
          turkey.state.width,
          turkey.state.height,
          turkey.state.runPhase,
          { dashing: turkey.state.dashing, hidden: turkey.state.hidden, squash: turkey.state.squash },
        );
      }

      if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) {
        drawHud(ctx, {
          score,
          best,
          lives,
          distance: world.distance,
          stageName: STAGES[stageIndex].name,
          gap: farmer.state.gap,
          dashCooldown: Math.max(0, turkey.state.dashCooldown),
        });
        if (message && messageTime > 0) {
          ctx.fillStyle = 'rgba(62,39,35,0.85)';
          const w = ctx.measureText(message).width + 36;
          roundRect(ctx, (CANVAS.width - w) / 2, 96, w, 44, 10);
          ctx.fill();
          ctx.fillStyle = '#ffe082';
          ctx.font = 'bold 24px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText(message, CANVAS.width / 2, 126);
          ctx.textAlign = 'left';
        }
      }

      if (screen === SCREEN_TITLE) {
        drawTurkey(ctx, 180, GROUND_Y - 220, 150, 135, time * 2, {});
        drawFarmer(ctx, 1100, GROUND_Y - 118, time * 3, MOOD_LUNGE);
        ctx.fillStyle = 'rgba(30,18,10,0.45)';
        ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
        ctx.fillStyle = PALETTE.cream;
        ctx.font = 'bold 84px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('TURKEY RUN', 640, 190);
        ctx.font = 'italic 30px Georgia, serif';
        ctx.fillStyle = '#ffe082';
        ctx.fillText('The Great Thanksgiving Escape', 640, 238);
        ctx.fillStyle = PALETTE.cream;
        ctx.font = '22px Georgia, serif';
        ctx.fillText('Outrun the farmer. Dodge the oven and the carving knife.', 640, 320);
        ctx.fillText('Reach the forest gate, 1400m away — and you are free.', 640, 354);
        ctx.font = 'bold 20px Georgia, serif';
        ctx.fillText('↑ / SPACE jump      → / CLICK dash      ↓ hide in a haystack', 640, 420);
        ctx.fillText('P pause      M mute      R restart', 640, 452);
        ctx.font = 'bold 28px Georgia, serif';
        ctx.fillStyle = '#aed581';
        ctx.fillText('Press ENTER or click to run!', 640, 520);
        ctx.font = '18px Georgia, serif';
        ctx.fillStyle = PALETTE.cream;
        ctx.fillText(`Best score: ${best}`, 640, 560);
        ctx.textAlign = 'left';
      }

      if (screen === SCREEN_PAUSED) {
        drawCenteredPanel(ctx, 'PAUSED', ['Take a breath, turkey.', 'P or click to keep running.'], '#8d6e63');
      }

      if (screen === SCREEN_CAUGHT) {
        drawCenteredPanel(
          ctx,
          'CAUGHT!',
          [
            'The farmer got you. Thanksgiving dinner it is…',
            `You ran ${Math.floor(world.distance)}m and scored ${score}.`,
            `Best score: ${best}.`,
            '',
            'Press R or ENTER to run again.',
          ],
          '#c0392b',
        );
      }

      if (screen === SCREEN_ESCAPED) {
        drawCenteredPanel(
          ctx,
          'ESCAPED!',
          [
            'You made it through the forest gate — free!',
            `You ran ${Math.floor(world.distance)}m and scored ${score}.`,
            `Best score: ${best}.`,
            '',
            'Press R or ENTER to run again.',
          ],
          '#2e7d32',
        );
      }
    },
  };
}
