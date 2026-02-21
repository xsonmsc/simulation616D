import { config } from "./config.js";

export function drawBackground(ctx, width, height, biomes, trails, beacon) {
  ctx.clearRect(0, 0, width, height);

  if (biomes?.canvas) {
    ctx.drawImage(biomes.canvas, 0, 0);
  }

  ctx.strokeStyle = "rgba(90, 180, 120, 0.12)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const node of trails) {
    const dx = node.vx * 12 * config.trailStrength;
    const dy = node.vy * 12 * config.trailStrength;
    ctx.moveTo(node.x, node.y);
    ctx.lineTo(node.x + dx, node.y + dy);
  }
  ctx.stroke();

  if (beacon?.active) {
    ctx.save();
    const pulse = 6 + Math.sin(performance.now() * 0.005) * 4;
    ctx.strokeStyle = "rgba(255, 232, 160, 0.7)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(beacon.x, beacon.y, 22 + pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawAgents(ctx, agents) {
  for (const agent of agents) {
    ctx.beginPath();
    ctx.fillStyle = agent.role.color;
    ctx.globalAlpha = 0.75 + agent.focus * 0.25;
    const pulse = agent.role.name === "blue" ? Math.sin(agent.phase) * 1.2 : 0;
    const hungerLift = agent.hunger * 1.4;
    const r = agent.radius + agent.memory * 1.6 + pulse + hungerLift * 0.6;
    ctx.arc(agent.x, agent.y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
