import { config } from "./config.js";
import { state } from "./state.js";
import { setupAgents, updateAgents } from "./agents.js";
import { setupBiomes, updateBiomes } from "./biomes.js";
import { setupTrails, updateTrails } from "./flow.js";
import { drawBackground, drawAgents } from "./render.js";
import { bindUI, setStatsContent, toggleStatsPanel } from "./ui.js";
import { computeStats, formatStats } from "./stats.js";
import { createLogger } from "./logs.js";
import { updateEnvironment } from "./environment.js";

const canvas = document.getElementById("sim");
const ctx = canvas.getContext("2d");

function resize() {
  const dpr = devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function resetWorld() {
  setupAgents(state.agents, window.innerWidth, window.innerHeight);
  state.biomes = setupBiomes(window.innerWidth, window.innerHeight);
  setupTrails(state.trails, window.innerWidth, window.innerHeight);
  if (state.logger) state.logger.reset();
  state.beacon.active = false;
  state.beacon.ttl = 0;
}

function loop(now) {
  const delta = Math.min((now - state.lastFrame) / 16.67, 2);
  state.lastFrame = now;
  if (!state.paused) {
    state.t += delta * 0.02;
    updateEnvironment(state.environment, state.t);
    const nowMs = performance.now();
    const phase = (nowMs % config.reproCycleMs) < config.reproWindowMs;
    if (phase && !state.repro.lastPhase) {
      state.repro.birthsThisWindow = 0;
    }
    state.repro.active = phase;
    state.repro.lastPhase = phase;

    if (!state.beacon.active && Math.random() < 0.008) {
      state.beacon.active = true;
      state.beacon.ttl = 360 + Math.random() * 160;
      state.beacon.x = Math.random() * window.innerWidth;
      state.beacon.y = Math.random() * window.innerHeight;
    }
    if (state.beacon.active) {
      state.beacon.ttl -= delta;
      if (state.beacon.ttl <= 0) {
        state.beacon.active = false;
      }
    }

    updateTrails(state.trails, delta, state.t, window.innerWidth, window.innerHeight);
    updateBiomes(state.biomes, state.environment.season);
    updateAgents(
      state.agents,
      state.biomes,
      delta,
      state.t,
      window.innerWidth,
      window.innerHeight,
      state.logger,
      state.repro,
      state.beacon,
      state.environment
    );
  }
  drawBackground(ctx, window.innerWidth, window.innerHeight, state.biomes, state.trails, state.beacon);
  drawAgents(ctx, state.agents);

  state.statsTimer += delta * 16.67;
  if (state.statsTimer > 400) {
    state.statsTimer = 0;
    const snapshot = computeStats(
      state.agents,
      state.biomes,
      state.logger.snapshot(),
      state.repro,
      state.beacon,
      state.environment
    );
    state.statsSnapshot = snapshot;
    setStatsContent(formatStats(snapshot));
  }

  if (config.debugLogging) {
    state.logTimer += delta * 16.67;
    if (state.logTimer > config.debugLogIntervalMs) {
      state.logTimer = 0;
      const snapshot = computeStats(
        state.agents,
        state.biomes,
        state.logger.snapshot(),
        state.repro,
        state.beacon,
        state.environment
      );
      const line =
        `SIM pop=${snapshot.population} ` +
        `E=${snapshot.avgEnergy.toFixed(2)} H=${snapshot.avgHunger.toFixed(2)} ` +
        `S=${snapshot.avgSpeed.toFixed(2)} ` +
        `Bio(w/g/a)=${snapshot.biomeOccupancy.water}/${snapshot.biomeOccupancy.grass}/${snapshot.biomeOccupancy.arid} ` +
        `Repro=${snapshot.repro?.active ? "1" : "0"} B=${snapshot.repro?.birthsThisWindow ?? 0} ` +
        `Season=${Math.round(snapshot.environment.season * 100)}% ` +
        `Wind=${snapshot.environment.windX.toFixed(2)},${snapshot.environment.windY.toFixed(2)}`;
      console.log(line);
    }
  }
  requestAnimationFrame(loop);
}

function init() {
  resize();
  state.logger = createLogger(140);
  resetWorld();

  bindUI(
    () => {
      setupAgents(state.agents, window.innerWidth, window.innerHeight);
      state.biomes = setupBiomes(window.innerWidth, window.innerHeight);
    },
    () => {
      state.paused = !state.paused;
    },
    () => {
      resetWorld();
    },
    () => {
      toggleStatsPanel();
    }
  );

  requestAnimationFrame(loop);
}

window.addEventListener("resize", () => {
  resize();
  state.biomes = setupBiomes(window.innerWidth, window.innerHeight);
  setupTrails(state.trails, window.innerWidth, window.innerHeight);
});

init();
