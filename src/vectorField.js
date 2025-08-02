function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export class VectorField {

  constructor(width, height, brightness, gradX, gradY) {
    this.width      = width;
    this.height     = height;
    this.brightness = brightness;
    this.gradX      = gradX;
    this.gradY      = gradY;
  }

  /** Bilinear interpolation brightness */
  getGradient(x, y) {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = x0 + 1,     y1 = y0 + 1;
    const dx = x - x0,     dy = y - y0;

    const ix0 = clamp(x0, 0, this.width  - 1);
    const ix1 = clamp(x1, 0, this.width  - 1);
    const iy0 = clamp(y0, 0, this.height - 1);
    const iy1 = clamp(y1, 0, this.height - 1);

    const idx = (xx, yy) => yy * this.width + xx;

    const fx00 = this.gradX[idx(ix0, iy0)];
    const fx10 = this.gradX[idx(ix1, iy0)];
    const fx01 = this.gradX[idx(ix0, iy1)];
    const fx11 = this.gradX[idx(ix1, iy1)];

    const fy00 = this.gradY[idx(ix0, iy0)];
    const fy10 = this.gradY[idx(ix1, iy0)];
    const fy01 = this.gradY[idx(ix0, iy1)];
    const fy11 = this.gradY[idx(ix1, iy1)];

    const fx = (1-dx)*(1-dy)*fx00 + dx*(1-dy)*fx10 + (1-dx)*dy*fx01 + dx*dy*fx11;
    const fy = (1-dx)*(1-dy)*fy00 + dx*(1-dy)*fy10 + (1-dx)*dy*fy01 + dx*dy*fy11;

    return { fx, fy };
  }

  // Overdamped drift to light regions
  getDrift(x, y) {
    const { fx, fy } = this.getGradient(x, y);

    // sample brightness at nearest pixel
    const xi = clamp(Math.floor(x), 0, this.width  - 1);
    const yi = clamp(Math.floor(y), 0, this.height - 1);
    const I  = this.brightness[yi * this.width + xi] + 1e-3;

    return { fx: fx / I, fy: fy / I };
  }
}
