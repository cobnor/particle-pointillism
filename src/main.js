import { processImage } from "./imageProcessor.js";
import { VectorField }   from "./vectorField.js";
import { ParticleSystem } from "./particleSystem.js";
import { setupControls }  from "./controls.js";

const canvas = document.getElementById("simCanvas");
resizeCanvasToDisplaySize(canvas);
const ctx = canvas.getContext("2d");

let vectorField = null;
let particleSystem = null;
let animationId = null;

let imgX = 0, imgY = 0, imgW = 0, imgH = 0;

document.getElementById("imageUpload").addEventListener("change", async (evt) => {

  const cw = canvas.width;
  const ch = canvas.height;
  const file = evt.target.files[0];
  const fileNameSpan = document.getElementById("fileName");
  fileNameSpan.textContent = file ? file.name : "No file chosen";
  const imgData = await processImage(file, cw, ch);
  imgW = imgData.imgWidth;
  imgH = imgData.imgHeight;
  imgX = imgData.offsetX;
  imgY = imgData.offsetY;

  vectorField = new VectorField(
    imgW,
    imgH,
    imgData.brightness,
    imgData.gradX,
    imgData.gradY
  );

  // redraw background (image)
  const imgBitmap = await createImageBitmap(file);
  ctx.clearRect(0, 0, cw, ch);
  ctx.drawImage(imgBitmap, imgX, imgY, imgW, imgH);

  resetSimulation();
});

function resetSimulation() {
  if (animationId) {
    cancelAnimationFrame(animationId);
    const startBtn = document.getElementById("startBtn");
    if (startBtn) startBtn.disabled = false;

    const countInput = document.getElementById("countInput");
    if (countInput) countInput.disabled = false;
  }
  
  particleSystem = new ParticleSystem({
    regionX:       imgX,
    regionY:       imgY,
    width:         imgW,
    height:        imgH,
    field:         vectorField,
    repulsionK:    2.5,
    damping:       0.5,
    timeStep:      0.75,
    diffusionD:    0.05,
    driftScale:    15,
    particleCount: 10000, 
    repelBorders: true
  });

  setupControls(particleSystem, resetSimulation, startLoop);
}

function startLoop() {
  const startBtn = document.getElementById('startBtn');
  if (startBtn) startBtn.disabled = true;
  const countInput = document.getElementById('countInput');
  if (countInput) countInput.disabled = true;

  particleSystem._initParticles();
  function loop() {
    // clear just the image region
    ctx.clearRect(imgX, imgY, imgW, imgH);
    particleSystem.update();
    particleSystem.draw(ctx);
    animationId = requestAnimationFrame(loop);
  }
  loop();
}

function resizeCanvasToDisplaySize(canvas) {
  const rect = canvas.getBoundingClientRect();
  const w = Math.round(rect.width), h = Math.round(rect.height);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width  = w;
    canvas.height = h;
  }
}
