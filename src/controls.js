export function setupControls(ps, onReset, onStart) {

  const container = document.getElementById("controls");
  container.innerHTML = "";

  // Particle count
  const countInput = document.createElement("input");
  countInput.id = "countInput"
  countInput.type = "number";
  countInput.value = ps.params.particleCount;
  countInput.min = 0;
  countInput.max = 20000;
  countInput.step = 100;
  countInput.onchange = () => { ps.params.particleCount = +countInput.value; };
  container.append("Count:", countInput);

  
  // Strength of attraction to light regions
  const drift = document.createElement("input");
  drift.type = "range";
  drift.min = 0; drift.max = 30; drift.step = 0.1;
  drift.value = ps.params.driftScale;
  drift.oninput = () => { ps.params.driftScale = +drift.value; };
  container.append("Attract:", drift);

  // Repulsion strength
  const repel = document.createElement("input");
  repel.type = "range";
  repel.min = 0; repel.max = 20; repel.step = 0.1;
  repel.value = ps.params.repulsionK;
  repel.oninput = () => { ps.params.repulsionK = +repel.value; };
  container.append("Repel:", repel);

  // Damping
  const damp = document.createElement("input");
  damp.type = "range";
  damp.min = 0; damp.max = 1; damp.step = 0.001;
  damp.value = ps.params.damping;
  damp.oninput = () => { ps.params.damping = +damp.value; };
  container.append("Damping:", damp);



  // Time step
  const dt = document.createElement("input");
  dt.type = "number";
  dt.min = 0.01; dt.max = 5; dt.step = 0.01;
  dt.value = ps.params.timeStep;
  dt.onchange = () => { ps.params.timeStep = +dt.value; };
  container.append("Timestep:", dt);

  // Repel borders toggle
  const repelBordersLabel = document.createElement("label");
  repelBordersLabel.style.display = "flex";
  repelBordersLabel.style.alignItems = "center";
  repelBordersLabel.style.gap = "8px";

  const repelBordersCheckbox = document.createElement("input");
  repelBordersCheckbox.type = "checkbox";
  repelBordersCheckbox.checked = ps.params.repelBorders;
  repelBordersCheckbox.onchange = () => {
    ps.params.repelBorders = repelBordersCheckbox.checked;
  };

  repelBordersLabel.append(repelBordersCheckbox, "Borders");
  container.append(repelBordersLabel);


  const startBtn = document.createElement("button");
  startBtn.id = "startBtn";
  startBtn.textContent = "Start";
  startBtn.onclick = onStart;
  container.append(startBtn);

    // Reset & start buttons
  const resetBtn = document.createElement("button");
  resetBtn.id = "resetBtn";
  resetBtn.textContent = "Reset";
  resetBtn.onclick = onReset;
  container.append(resetBtn);

}