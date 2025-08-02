export async function processImage(file, canvasWidth, canvasHeight) {
  const imageBitmap = await createImageBitmap(file);
  const imgW = imageBitmap.width;
  const imgH = imageBitmap.height;

  // Compute draw size preserving aspect
  const scale = Math.min(canvasWidth / imgW, canvasHeight / imgH);
  const drawW = Math.round(imgW * scale);
  const drawH = Math.round(imgH * scale);
  const offsetX = Math.round((canvasWidth - drawW) / 2);
  const offsetY = Math.round((canvasHeight - drawH) / 2);

  const off = new OffscreenCanvas(drawW, drawH);
  const offCtx = off.getContext('2d');
  offCtx.drawImage(imageBitmap, 0, 0, drawW, drawH);

  const imgData = offCtx.getImageData(0, 0, drawW, drawH);
  const width  = drawW;
  const height = drawH;

  // flat array of length width * height
  const brightness = computeLuminance(imgData);
  blurLuminance(brightness, width, height, 1.5);

  const gradX = new Float32Array(width * height);
  const gradY = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    const y0 = Math.max(0, y - 1);
    const y1 = Math.min(height - 1, y + 1);
    for (let x = 0; x < width; x++) {
      const x0 = Math.max(0, x - 1);
      const x1 = Math.min(width - 1, x + 1);
      const idx   = x   + y   * width;
      const idxL  = x0  + y   * width;
      const idxR  = x1  + y   * width;
      const idxU  = x   + y0  * width;
      const idxD  = x   + y1  * width;
      gradX[idx] = (brightness[idxR] - brightness[idxL]) * 0.5;
      gradY[idx] = (brightness[idxD] - brightness[idxU]) * 0.5;
    }
  }

  return { imgWidth: width, imgHeight: height, offsetX, offsetY, brightness, gradX, gradY };
}

// Compute per-pixel luminance from RGBA ImageData
function computeLuminance(imageData) {
  const { data, width, height } = imageData;
  const lum = new Float32Array(width * height);
  const wR = 0.2126, wG = 0.7152, wB = 0.0722;
  for (let y = 0; y < height; y++) {
    const rowOff = y * width;
    for (let x = 0; x < width; x++) {
      const i = (rowOff + x) * 4;
      const r = data[i], g = data[i+1], b = data[i+2];
      lum[rowOff + x] = wR*r + wG*g + wB*b;
    }
  }
  return lum;
}

// 1D Gaussian kernel generatoR
function gaussianKernel1D(sigma) {
  const radius = Math.ceil(sigma * 3);
  const len = radius*2 + 1;
  const kernel = new Float32Array(len);
  const twoSigmaSq = 2*sigma*sigma;
  let sum = 0;
  for (let i = -radius; i <= radius; i++) {
    const v = Math.exp(-i*i / twoSigmaSq);
    kernel[i+radius] = v;
    sum += v;
  }
  for (let i = 0; i < len; i++) kernel[i] /= sum;
  return { kernel, radius };
}

// Gaussian blur in-place
function blurLuminance(lum, width, height, sigma=1) {
  const { kernel, radius } = gaussianKernel1D(sigma);
  const tmp = new Float32Array(width * height);
  // horizontal
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let acc = 0;
      for (let k = -radius; k <= radius; k++) {
        const xx = Math.min(width-1, Math.max(0, x+k));
        acc += lum[y*width + xx] * kernel[k+radius];
      }
      tmp[y*width + x] = acc;
    }
  }
  // vertical back to lum
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let acc = 0;
      for (let k = -radius; k <= radius; k++) {
        const yy = Math.min(height-1, Math.max(0, y+k));
        acc += tmp[yy*width + x] * kernel[k+radius];
      }
      lum[y*width + x] = acc;
    }
  }
}