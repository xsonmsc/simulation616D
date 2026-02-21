import { config } from "./config.js";

const statsPanel = document.getElementById("statsPanel");
const statsContent = document.getElementById("statsContent");

export function bindUI(onChange, onToggle, onReset, onStatsToggle) {
  const ui = {
    agentCount: document.getElementById("agentCount"),
    agentCountValue: document.getElementById("agentCountValue"),
    vision: document.getElementById("vision"),
    visionValue: document.getElementById("visionValue"),
    speed: document.getElementById("speed"),
    speedValue: document.getElementById("speedValue"),
    toggle: document.getElementById("toggle"),
    reset: document.getElementById("reset"),
    statsToggle: document.getElementById("statsToggle"),
    statsClose: document.getElementById("statsClose"),
  };

  const refreshLabels = () => {
    ui.agentCountValue.textContent = ui.agentCount.value;
    ui.visionValue.textContent = ui.vision.value;
    ui.speedValue.textContent = ui.speed.value;
  };

  const setConfigFromUI = () => {
    config.agentCount = Number(ui.agentCount.value);
    config.vision = Number(ui.vision.value);
    config.speed = Number(ui.speed.value);
  };

  ui.agentCount.addEventListener("input", () => {
    setConfigFromUI();
    refreshLabels();
    onChange();
  });

  ui.vision.addEventListener("input", () => {
    setConfigFromUI();
    refreshLabels();
  });

  ui.speed.addEventListener("input", () => {
    setConfigFromUI();
    refreshLabels();
  });

  ui.toggle.addEventListener("click", () => {
    onToggle();
    ui.toggle.textContent = ui.toggle.textContent === "Duraklat" ? "Devam" : "Duraklat";
  });

  ui.reset.addEventListener("click", () => {
    onReset();
  });

  ui.statsToggle.addEventListener("click", () => {
    onStatsToggle();
  });

  ui.statsClose.addEventListener("click", () => {
    onStatsToggle();
  });

  refreshLabels();
}

export function toggleStatsPanel() {
  const isOpen = statsPanel.classList.toggle("open");
  statsPanel.setAttribute("aria-hidden", isOpen ? "false" : "true");
}

export function setStatsContent(html) {
  if (!statsContent) return;
  statsContent.innerHTML = html;
}
