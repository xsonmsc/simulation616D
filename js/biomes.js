import { clamp, rand } from "./utils.js";

export const BIOMES = {
  water: {
    name: "Su",
    color: "#2b6cb0",
    regen: 0.004,
    moveCost: 1.1,
    richness: 0.9,
  },
  grass: {
    name: "Ot",
    color: "#2f7a3e",
    regen: 0.003,
    moveCost: 1.0,
    richness: 0.7,
  },
  arid: {
    name: "Kurak",
    color: "#7b5b2c",
    regen: 0.0016,
    moveCost: 1.25,
    richness: 0.45,
  },
};

function classify(v) {
  if (v < 0.33) return "water";
  if (v < 0.68) return "grass";
  return "arid";
}

function smoothPass(cells, cols, rows) {
  const next = new Array(cells.length);
  const idx = (x, y) => y * cols + x;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const counts = { water: 0, grass: 0, arid: 0 };
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          const nx = (x + ox + cols) % cols;
          const ny = (y + oy + rows) % rows;
          const type = cells[idx(nx, ny)].type;
          counts[type] += 1;
        }
      }
      const majority =
        counts.water >= counts.grass && counts.water >= counts.arid
          ? "water"
          : counts.grass >= counts.arid
          ? "grass"
          : "arid";
      next[idx(x, y)] = {
        ...cells[idx(x, y)],
        type: Math.random() < 0.65 ? majority : cells[idx(x, y)].type,
      };
    }
  }
  return next;
}

function buildCanvas(cols, rows, cellSize, cells) {
  const canvas = document.createElement("canvas");
  canvas.width = cols * cellSize;
  canvas.height = rows * cellSize;
  const ctx = canvas.getContext("2d");
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const cell = cells[y * cols + x];
      ctx.fillStyle = BIOMES[cell.type].color;
      ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
    }
  }
  return canvas;
}

export function setupBiomes(width, height) {
  const cellSize = 120;
  const cols = Math.ceil(width / cellSize);
  const rows = Math.ceil(height / cellSize);
  let cells = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const v = rand(0, 1);
      const type = classify(v);
      cells.push({
        type,
        energy: clamp(rand(0.4, 1) * BIOMES[type].richness, 0, 1),
      });
    }
  }

  cells = smoothPass(cells, cols, rows);
  cells = smoothPass(cells, cols, rows);

  return {
    cellSize,
    cols,
    rows,
    cells,
    canvas: buildCanvas(cols, rows, cellSize, cells),
    windX: 0,
    windY: 0,
  };
}

export function updateBiomes(biomes, season) {
  for (const cell of biomes.cells) {
    const def = BIOMES[cell.type];
    let seasonalBoost = 1;
    if (cell.type === "water") seasonalBoost = 0.7 + (1 - season) * 0.6;
    if (cell.type === "grass") seasonalBoost = 0.8 + (1 - Math.abs(season - 0.5) * 2) * 0.4;
    if (cell.type === "arid") seasonalBoost = 0.7 + season * 0.6;
    cell.energy = clamp(cell.energy + def.regen * seasonalBoost, 0, 1);
  }
}

export function biomeAt(biomes, x, y) {
  const cx = Math.floor(x / biomes.cellSize);
  const cy = Math.floor(y / biomes.cellSize);
  const ix = Math.max(0, Math.min(biomes.cols - 1, cx));
  const iy = Math.max(0, Math.min(biomes.rows - 1, cy));
  const cell = biomes.cells[iy * biomes.cols + ix];
  return { cell, def: BIOMES[cell.type] };
}
