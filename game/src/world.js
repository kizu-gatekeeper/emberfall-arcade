// The world: the keeper, the falling things, the waves and the score.
import { CONFIG } from './config.js';
import { mulberry32, pickWeighted } from './random.js';

export const ITEM_KIND = {
  EMBER: 'ember',
  WISP: 'wisp',
  CINDER: 'cinder',
  HEART: 'heart',
};

export class World {
  constructor(width, height, seed) {
    this.width = width;
    this.height = height;
    this.random = mulberry32(seed >>> 0);
    this.reset();
  }

  reset() {
    this.playerX = this.width / 2;
    this.playerY = this.height - CONFIG.groundHeight - CONFIG.playerHeight / 2;
    this.dashTimeLeft = 0;
    this.dashCooldownLeft = 0;
    this.invulnerableLeft = 0;
    this.items = [];
    this.particles = [];
    this.floaters = [];
    this.score = 0;
    this.lives = CONFIG.maxLives;
    this.wave = 1;
    this.combo = 0;
    this.bestCombo = 0;
    this.catches = 0;
    this.waveCatches = 0;
    this.dropped = 0;
    this.spawnTimer = 0.6;
    this.shake = 0;
    this.flash = 0;
    this.waveBanner = 0;
    this.time = 0;
    this.groundLine = this.height - CONFIG.groundHeight;
  }

  catchesToNextWave() {
    return CONFIG.catchesPerWaveBase + (this.wave - 1) * CONFIG.catchesPerWaveGrowth;
  }

  fallSpeed() {
    return CONFIG.fallSpeedBase + (this.wave - 1) * CONFIG.fallSpeedPerWave;
  }

  spawnInterval() {
    return Math.max(
      CONFIG.spawnIntervalMin,
      CONFIG.spawnIntervalBase - (this.wave - 1) * 0.06,
    );
  }

  hazardChance() {
    return Math.min(
      CONFIG.hazardChanceMax,
      CONFIG.hazardChanceBase + (this.wave - 1) * CONFIG.hazardChancePerWave,
    );
  }

  multiplier() {
    return Math.min(CONFIG.maxMultiplier, 1 + Math.floor(this.combo / CONFIG.comboStep));
  }

  spawnItem() {
    const kind = pickWeighted(this.random, [
      { value: ITEM_KIND.EMBER, weight: 1 - this.hazardChance() - CONFIG.wispChance - CONFIG.heartChance },
      { value: ITEM_KIND.CINDER, weight: this.hazardChance() },
      { value: ITEM_KIND.WISP, weight: CONFIG.wispChance },
      { value: ITEM_KIND.HEART, weight: CONFIG.heartChance },
    ]);
    const speed = this.fallSpeed() * (0.85 + this.random() * 0.45);
    this.items.push({
      kind,
      x: 30 + this.random() * (this.width - 60),
      y: -24,
      vy: speed,
      sway: (this.random() - 0.5) * 40,
      swayPhase: this.random() * Math.PI * 2,
      radius: kind === ITEM_KIND.CINDER ? 17 : 13,
      spin: this.random() * Math.PI * 2,
    });
  }

  movePlayer(direction, mouseX, mouseActive, delta) {
    const speed = CONFIG.playerSpeed * (this.dashTimeLeft > 0 ? CONFIG.dashMultiplier : 1);
    if (mouseActive && mouseX !== null && direction === 0) {
      // The mouse steers the keeper straight to the pointer, fast but fair.
      const diff = mouseX - this.playerX;
      const step = speed * 1.6 * delta;
      this.playerX += Math.abs(diff) < step ? diff : Math.sign(diff) * step;
    } else {
      this.playerX += direction * speed * delta;
    }
    const half = CONFIG.playerWidth / 2;
    this.playerX = Math.max(half, Math.min(this.width - half, this.playerX));
  }

  startDash() {
    if (this.dashCooldownLeft <= 0 && this.dashTimeLeft <= 0) {
      this.dashTimeLeft = CONFIG.dashTime;
      this.dashCooldownLeft = CONFIG.dashCooldown;
      return true;
    }
    return false;
  }

  addFloater(x, y, text, color) {
    this.floaters.push({ x, y, text, color, life: 1.1 });
  }

  burst(x, y, color, count) {
    for (let i = 0; i < count; i += 1) {
      const angle = this.random() * Math.PI * 2;
      const speed = 60 + this.random() * 180;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        life: 0.5 + this.random() * 0.4,
        maxLife: 0.9,
        color,
        size: 2 + this.random() * 3,
      });
    }
  }

  catchItem(item) {
    const mult = this.multiplier();
    if (item.kind === ITEM_KIND.CINDER) {
      // A cinder burns: one life, the combo, and a hard shake.
      this.lives -= 1;
      this.combo = 0;
      this.invulnerableLeft = CONFIG.invulnerableTime;
      this.shake = 0.45;
      this.flash = 0.35;
      this.burst(item.x, item.y, CONFIG.colors.cinder, 26);
      this.addFloater(item.x, item.y - 20, 'BURNED!', CONFIG.colors.cinder);
      return 'hurt';
    }
    if (item.kind === ITEM_KIND.HEART) {
      this.lives = Math.min(CONFIG.maxLives, this.lives + 1);
      this.burst(item.x, item.y, CONFIG.colors.heart, 18);
      this.addFloater(item.x, item.y - 20, '+1 LANTERN', CONFIG.colors.heart);
      return 'heart';
    }
    // A low catch is a brave catch: the risk pays half again.
    const low = item.y > this.height - CONFIG.groundHeight - CONFIG.braveLine;
    let points = (item.kind === ITEM_KIND.WISP ? CONFIG.wispScore : CONFIG.emberScore) * mult;
    if (low) points = Math.round(points * (1 + CONFIG.braveBonus));
    this.score += points;
    this.combo += 1;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    this.catches += 1;
    this.waveCatches += 1;
    const color = item.kind === ITEM_KIND.WISP ? CONFIG.colors.wisp : CONFIG.colors.ember;
    this.burst(item.x, item.y, color, item.kind === ITEM_KIND.WISP ? 22 : 12);
    this.addFloater(
      item.x,
      item.y - 20,
      low ? `+${points} BRAVE!` : `+${points}`,
      color,
    );
    if (this.waveCatches >= this.catchesToNextWave()) {
      this.wave += 1;
      this.waveCatches = 0;
      this.waveBanner = 2.2;
      return 'wave';
    }
    return item.kind === ITEM_KIND.WISP ? 'wisp' : 'catch';
  }

  update(delta, direction, mouseX, mouseActive, wantsDash) {
    this.time += delta;
    let event = 'playing';
    if (wantsDash) this.startDash();
    this.dashTimeLeft = Math.max(0, this.dashTimeLeft - delta);
    this.dashCooldownLeft = Math.max(0, this.dashCooldownLeft - delta);
    this.invulnerableLeft = Math.max(0, this.invulnerableLeft - delta);
    this.shake = Math.max(0, this.shake - delta);
    this.flash = Math.max(0, this.flash - delta);
    this.waveBanner = Math.max(0, this.waveBanner - delta);
    this.movePlayer(direction, mouseX, mouseActive, delta);

    this.spawnTimer -= delta;
    if (this.spawnTimer <= 0) {
      this.spawnItem();
      this.spawnTimer = this.spawnInterval() * (0.75 + this.random() * 0.5);
    }

    const catchY = this.playerY;
    for (let i = this.items.length - 1; i >= 0; i -= 1) {
      const item = this.items[i];
      item.y += item.vy * delta;
      item.x += Math.sin(this.time * 2 + item.swayPhase) * item.sway * delta;
      item.spin += delta * 3;
      const inCatchZone =
        Math.abs(item.x - this.playerX) < CONFIG.catchRadiusX &&
        Math.abs(item.y - catchY) < CONFIG.catchRadiusY;
      if (inCatchZone) {
        if (item.kind === ITEM_KIND.CINDER && this.invulnerableLeft > 0) {
          // Dashing through a cinder while invulnerable just burns it away.
          this.burst(item.x, item.y, CONFIG.colors.cinder, 10);
          this.items.splice(i, 1);
          continue;
        }
        const result = this.catchItem(item);
        this.items.splice(i, 1);
        event = result;
        if (result === 'hurt' && this.lives <= 0) return 'gameover';
        continue;
      }
      if (item.y > this.groundLine + 10) {
        // An ember that hits the ground is a dropped catch: combo resets.
        if (item.kind === ITEM_KIND.EMBER || item.kind === ITEM_KIND.WISP) {
          this.combo = 0;
          this.dropped += 1;
          this.burst(item.x, this.groundLine, '#6b5a3a', 8);
        } else {
          this.burst(item.x, this.groundLine, '#3a2c1c', 6);
        }
        this.items.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.x += p.vx * delta;
      p.y += p.vy * delta;
      p.vy += 320 * delta;
      p.life -= delta;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floaters.length - 1; i >= 0; i -= 1) {
      const f = this.floaters[i];
      f.y -= 42 * delta;
      f.life -= delta;
      if (f.life <= 0) this.floaters.splice(i, 1);
    }
    return event;
  }
}
