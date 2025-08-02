function randn() {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export class Particle {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
  }
}

export class ParticleSystem {
  constructor(opts) {
    this.params = {
      repulsionK:    opts.repulsionK,
      damping:       opts.damping,
      timeStep:      opts.timeStep,
      diffusionD:    opts.diffusionD,
      driftScale:    opts.driftScale,
      particleCount: opts.particleCount,
      repelBorders:  opts.repelBorders
    };

    this.regionX = opts.regionX;
    this.regionY = opts.regionY;
    this.width   = opts.width;
    this.height  = opts.height;
    this.field   = opts.field;

    this.particles = [];
    this.gridSize = 50; // cell size for spatial hashing
    //this._initParticles();
  }

  _initParticles() {
    this.particles = [];
    const { regionX, regionY, width, height} = this;
    for (let i = 0; i < this.params.particleCount; i++) {
      const x = regionX + Math.random() * width;
      const y = regionY + Math.random() * height;
      this.particles.push(new Particle(x, y));
    }
  }

  _getSpatialGrid() {
    const grid = new Map();
    const cellSize = this.gridSize;

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const cx = Math.floor(p.x / cellSize);
      const cy = Math.floor(p.y / cellSize);
      const key = `${cx},${cy}`;
      if (!grid.has(key)) grid.set(key, []);
      grid.get(key).push(p);
    }

    return grid;
  }

  update() {
    const { repulsionK: k, damping: d, timeStep: dt, diffusionD: D, driftScale: alpha, repelBorders } = this.params;
    const sigma = Math.sqrt(2 * D * dt);
    const borderMax2 = 2500;
    const borderMax = 50;
    const survivors = [];
    const grid = this._getSpatialGrid();
    const cellSize = this.gridSize;

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      let fx = 0, fy = 0;

      // Drift
      const localX = p.x - this.regionX;
      const localY = p.y - this.regionY;
      const drift = this.field.getDrift(localX, localY);
      fx += alpha * drift.fx;
      fy += alpha * drift.fy;

      // Repulsion via spatial grid
      const cx = Math.floor(p.x / cellSize);
      const cy = Math.floor(p.y / cellSize);

      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const key = `${cx + dx},${cy + dy}`;
          const neighbors = grid.get(key);
          if (!neighbors) continue;

          for (let j = 0; j < neighbors.length; j++) {
            const q = neighbors[j];
            if (q === p) continue;
            const dx2 = p.x - q.x;
            const dy2 = p.y - q.y;
            const distSq = dx2 * dx2 + dy2 * dy2;
            const dist = Math.sqrt(distSq);
            if (dist < 0.1 || dist > 50) continue;
            // inverse cube repulsion
            const inv = k / (distSq * dist);
            fx += dx2 * inv;
            fy += dy2 * inv;
          }
        }
      }

      // Border repulsion
      if (repelBorders) {
        const { x, y } = p;
        const l = x - this.regionX;
        const r = (this.regionX + this.width) - x;
        const t = y - this.regionY;
        const b = (this.regionY + this.height) - y;

        if (l < borderMax) fx += k / (l * l);
        if (r < borderMax) fx -= k / (r * r);
        if (t < borderMax) fy += k / (t * t);
        if (b < borderMax) fy -= k / (b * b);
      }

      // Thermal noise
      fx += sigma * randn();
      fy += sigma * randn();

      // Velocity integration and damping
      p.vx = (p.vx + fx * dt) * (1 - d);
      p.vy = (p.vy + fy * dt) * (1 - d);

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      // Keep particles inside region
      if (
        p.x >= this.regionX && p.x <= this.regionX + this.width &&
        p.y >= this.regionY && p.y <= this.regionY + this.height
      ) {
        survivors.push(p);
      }
    }

    this.particles = survivors;
  }

  draw(ctx) {
    ctx.fillStyle = "#fff";
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1, 0, 2 * Math.PI);
      ctx.fill();
    }
  }
}
