// Every pixel of Emberfall: sky, ground, keeper, falling things and the HUD.
import { CONFIG } from './config.js';
import { ITEM_KIND } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.stars = [];
    for (let i = 0; i < 90; i += 1) {
      this.stars.push({
        x: (i * 137.5) % 960,
        y: ((i * 89.3) % 420) + 10,
        size: 0.6 + ((i * 7) % 10) / 8,
        twinkle: (i % 5) * 0.7,
      });
    }
  }

  resize(width, height) {
    this.canvas.width = width;
    this.canvas.height = height;
  }

  drawBackground(time) {
    const { ctx, canvas } = this;
    const { width, height } = canvas;
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, CONFIG.colors.skyTop);
    sky.addColorStop(1, CONFIG.colors.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
    // Stars twinkle on a fixed rhythm so a screenshot is stable.
    for (const star of this.stars) {
      const sx = (star.x / 960) * width;
      const sy = (star.y / 640) * height;
      const alpha = 0.35 + 0.4 * Math.abs(Math.sin(time * 0.8 + star.twinkle));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#dfe9ff';
      ctx.fillRect(sx, sy, star.size, star.size);
    }
    ctx.globalAlpha = 1;
    // A low moon keeps the top of the frame bright and readable.
    const moonX = width * 0.86;
    const moonY = height * 0.16;
    const glow = ctx.createRadialGradient(moonX, moonY, 4, moonX, moonY, 90);
    glow.addColorStop(0, 'rgba(255, 244, 200, 0.55)');
    glow.addColorStop(1, 'rgba(255, 244, 200, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(moonX - 90, moonY - 90, 180, 180);
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 26, 0, Math.PI * 2);
    ctx.fill();
    // Ground: a dark ridge the keeper walks on.
    const groundY = height - CONFIG.groundHeight;
    ctx.fillStyle = CONFIG.colors.groundTop;
    ctx.fillRect(0, groundY, width, 6);
    ctx.fillStyle = CONFIG.colors.ground;
    ctx.fillRect(0, groundY + 6, width, CONFIG.groundHeight);
    ctx.fillStyle = 'rgba(255, 181, 46, 0.12)';
    for (let i = 0; i < 14; i += 1) {
      const gx = ((i * 173) % width) + 20;
      ctx.fillRect(gx, groundY + 24 + ((i * 37) % 40), 3, 3);
    }
  }

  drawFlame(ctx, x, y, radius, time, seed) {
    const flicker = 1 + 0.12 * Math.sin(time * 9 + seed);
    const flame = ctx.createRadialGradient(x, y, 1, x, y, radius * flicker);
    flame.addColorStop(0, CONFIG.colors.emberCore);
    flame.addColorStop(0.55, CONFIG.colors.ember);
    flame.addColorStop(1, 'rgba(255, 120, 20, 0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.arc(x, y, radius * flicker, 0, Math.PI * 2);
    ctx.fill();
  }

  drawItem(ctx, item, time) {
    const { x, y } = item;
    if (item.kind === ITEM_KIND.EMBER) {
      this.drawFlame(ctx, x, y, item.radius + 6, time, item.spin);
      ctx.fillStyle = CONFIG.colors.emberCore;
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.kind === ITEM_KIND.WISP) {
      const glow = ctx.createRadialGradient(x, y, 1, x, y, 26);
      glow.addColorStop(0, 'rgba(95, 232, 255, 0.9)');
      glow.addColorStop(1, 'rgba(95, 232, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#eafcff';
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = CONFIG.colors.wisp;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 11, item.spin, item.spin + Math.PI * 1.4);
      ctx.stroke();
    } else if (item.kind === ITEM_KIND.CINDER) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(item.spin);
      ctx.fillStyle = CONFIG.colors.cinderCore;
      ctx.beginPath();
      for (let i = 0; i < 8; i += 1) {
        const angle = (i / 8) * Math.PI * 2;
        const r = i % 2 === 0 ? 18 : 10;
        ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = CONFIG.colors.cinder;
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (item.kind === ITEM_KIND.HEART) {
      ctx.fillStyle = CONFIG.colors.heart;
      ctx.save();
      ctx.translate(x, y);
      const s = 1 + 0.1 * Math.sin(time * 6 + item.spin);
      ctx.scale(s, s);
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.bezierCurveTo(-12, -2, -8, -12, 0, -5);
      ctx.bezierCurveTo(8, -12, 12, -2, 0, 8);
      ctx.fill();
      ctx.restore();
    }
  }

  drawPlayer(ctx, world, time) {
    const { x, y } = { x: world.playerX, y: world.playerY };
    const blink = world.invulnerableLeft > 0 && Math.floor(time * 12) % 2 === 0;
    ctx.save();
    if (blink) ctx.globalAlpha = 0.35;
    // Lantern glow first, so the keeper reads as a silhouette in warm light.
    const glow = ctx.createRadialGradient(x, y - 8, 4, x, y - 8, 90);
    glow.addColorStop(0, 'rgba(255, 200, 90, 0.5)');
    glow.addColorStop(1, 'rgba(255, 200, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 90, y - 98, 180, 180);
    // Cloak: a hooded keeper in deep violet.
    ctx.fillStyle = CONFIG.colors.playerCloak;
    ctx.beginPath();
    ctx.moveTo(x - 20, y + 28);
    ctx.quadraticCurveTo(x - 26, y - 18, x - 8, y - 26);
    ctx.quadraticCurveTo(x, y - 38, x + 8, y - 26);
    ctx.quadraticCurveTo(x + 26, y - 18, x + 20, y + 28);
    ctx.closePath();
    ctx.fill();
    // Hood and face.
    ctx.fillStyle = '#5a3a9e';
    ctx.beginPath();
    ctx.arc(x, y - 26, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe9c4';
    ctx.beginPath();
    ctx.arc(x, y - 25, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d2b4a';
    ctx.fillRect(x - 5, y - 27, 3, 3);
    ctx.fillRect(x + 2, y - 27, 3, 3);
    // The lantern, held out to the side, swinging gently.
    const swing = Math.sin(time * 3) * 3;
    const lanternX = x + 30;
    const lanternY = y - 2 + swing;
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 16, y - 12);
    ctx.lineTo(lanternX, lanternY - 8);
    ctx.stroke();
    ctx.fillStyle = '#3a2c1c';
    ctx.fillRect(lanternX - 7, lanternY - 10, 14, 18);
    this.drawFlame(ctx, lanternX, lanternY - 1, 8, time, 1);
    // Catch net arc: shows exactly where a catch lands.
    ctx.strokeStyle = 'rgba(255, 238, 194, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y - 6, CONFIG.catchRadiusX, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.restore();
  }

  drawHud(ctx, world) {
    const { width } = this.canvas;
    const { height } = this.canvas;
    ctx.textBaseline = 'top';
    // Top bar: wave on the left, score dead centre, lives on the right.
    ctx.fillStyle = 'rgba(8, 12, 28, 0.55)';
    ctx.fillRect(0, 0, width, 64);
    ctx.fillStyle = CONFIG.colors.text;
    ctx.font = `bold ${Math.round(height * 0.032)}px Verdana, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(`WAVE ${world.wave}`, 18, 16);
    ctx.font = `${Math.round(height * 0.02)}px Verdana, sans-serif`;
    ctx.fillStyle = CONFIG.colors.dimText;
    ctx.fillText(`${world.waveCatches}/${world.catchesToNextWave()} to next wave`, 18, 42);
    ctx.textAlign = 'center';
    ctx.fillStyle = CONFIG.colors.text;
    ctx.font = `bold ${Math.round(height * 0.045)}px Verdana, sans-serif`;
    ctx.fillText(`${world.score}`, width / 2, 8);
    ctx.font = `${Math.round(height * 0.02)}px Verdana, sans-serif`;
    ctx.fillStyle = CONFIG.colors.dimText;
    ctx.fillText('SCORE', width / 2, 44);
    // Lives: lantern flames in the top-right corner.
    ctx.textAlign = 'right';
    for (let i = 0; i < CONFIG.maxLives; i += 1) {
      const lx = width - 24 - i * 34;
      if (i < world.lives) {
        this.drawFlame(ctx, lx, 26, 13, 1.2 + i, i * 2);
      } else {
        ctx.strokeStyle = 'rgba(159, 178, 216, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(lx, 26, 10, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.fillStyle = CONFIG.colors.dimText;
    ctx.font = `${Math.round(height * 0.02)}px Verdana, sans-serif`;
    ctx.fillText('LANTERNS', width - 18, 44);
    // Combo meter under the score.
    if (world.combo >= 2) {
      ctx.textAlign = 'center';
      ctx.fillStyle = CONFIG.colors.ember;
      ctx.font = `bold ${Math.round(height * 0.024)}px Verdana, sans-serif`;
      ctx.fillText(`COMBO x${world.multiplier()}  (${world.combo})`, width / 2, 68);
    }
    // Dash cooldown pip near the bottom-left.
    const dashReady = world.dashCooldownLeft <= 0;
    ctx.textAlign = 'left';
    ctx.fillStyle = dashReady ? CONFIG.colors.ember : CONFIG.colors.dimText;
    ctx.font = `${Math.round(height * 0.02)}px Verdana, sans-serif`;
    ctx.fillText(dashReady ? 'DASH READY  [SPACE]' : 'DASH ...', 18, height - 30);
  }

  drawOverlay(ctx, title, lines, accent) {
    const { width, height } = this.canvas;
    ctx.fillStyle = 'rgba(5, 8, 20, 0.72)';
    ctx.fillRect(0, 0, width, height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = accent;
    ctx.font = `bold ${Math.round(height * 0.085)}px Verdana, sans-serif`;
    ctx.fillText(title, width / 2, height * 0.3);
    ctx.fillStyle = CONFIG.colors.text;
    ctx.font = `${Math.round(height * 0.028)}px Verdana, sans-serif`;
    lines.forEach((line, i) => {
      ctx.fillText(line, width / 2, height * 0.44 + i * height * 0.055);
    });
  }

  drawTitle(ctx, best) {
    const { width, height } = this.canvas;
    ctx.fillStyle = 'rgba(5, 8, 20, 0.45)';
    ctx.fillRect(0, 0, width, height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = CONFIG.colors.ember;
    ctx.font = `bold ${Math.round(height * 0.11)}px Verdana, sans-serif`;
    ctx.fillText('EMBERFALL', width / 2, height * 0.26);
    ctx.fillStyle = CONFIG.colors.text;
    ctx.font = `${Math.round(height * 0.03)}px Verdana, sans-serif`;
    ctx.fillText('Catch the falling embers. Dodge the cinders. Keep the light alive.', width / 2, height * 0.38);
    ctx.fillStyle = CONFIG.colors.dimText;
    ctx.font = `${Math.round(height * 0.024)}px Verdana, sans-serif`;
    ctx.fillText('ARROWS or MOUSE to move  •  SPACE to dash  •  catch low for a BRAVE bonus', width / 2, height * 0.47);
    ctx.fillText('Blue wisps are worth more  •  Hearts restore a lantern  •  P pauses  •  M mutes', width / 2, height * 0.52);
    ctx.fillStyle = CONFIG.colors.ember;
    ctx.font = `bold ${Math.round(height * 0.032)}px Verdana, sans-serif`;
    ctx.fillText('PRESS ENTER OR CLICK TO PLAY', width / 2, height * 0.64);
    if (best > 0) {
      ctx.fillStyle = CONFIG.colors.dimText;
      ctx.font = `${Math.round(height * 0.024)}px Verdana, sans-serif`;
      ctx.fillText(`BEST SCORE  ${best}`, width / 2, height * 0.72);
    }
  }

  drawGameOver(ctx, world, best) {
    this.drawOverlay(ctx, 'GAME OVER', [
      `FINAL SCORE  ${world.score}`,
      `WAVE ${world.wave}  •  ${world.catches} embers caught  •  best combo ${world.bestCombo}`,
      `BEST SCORE  ${best}`,
      'PRESS R TO PLAY AGAIN',
    ], CONFIG.colors.cinder);
  }

  drawPause(ctx) {
    this.drawOverlay(ctx, 'PAUSED', ['Press P to keep playing'], CONFIG.colors.text);
  }

  drawWaveBanner(ctx, world) {
    if (world.waveBanner <= 0) return;
    const { width, height } = this.canvas;
    ctx.save();
    ctx.globalAlpha = Math.min(1, world.waveBanner);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = CONFIG.colors.ember;
    ctx.font = `bold ${Math.round(height * 0.06)}px Verdana, sans-serif`;
    ctx.fillText(`WAVE ${world.wave}`, width / 2, height * 0.32);
    ctx.restore();
  }

  drawWorld(world, mode, best) {
    const { ctx, canvas } = this;
    const { width, height } = canvas;
    ctx.save();
    if (world.shake > 0) {
      const mag = world.shake * 14;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }
    this.drawBackground(world.time);
    for (const item of world.items) this.drawItem(ctx, item, world.time);
    for (const p of world.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
    this.drawPlayer(ctx, world, world.time);
    for (const f of world.floaters) {
      ctx.globalAlpha = Math.max(0, f.life / 1.1);
      ctx.fillStyle = f.color;
      ctx.font = `bold ${Math.round(height * 0.024)}px Verdana, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
    if (world.flash > 0) {
      ctx.fillStyle = `rgba(255, 60, 40, ${world.flash * 0.5})`;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.restore();
    this.drawHud(ctx, world);
    this.drawWaveBanner(ctx, world);
    if (mode === 'title') this.drawTitle(ctx, best);
    if (mode === 'over') this.drawGameOver(ctx, world, best);
    if (mode === 'paused') this.drawPause(ctx);
  }
}
