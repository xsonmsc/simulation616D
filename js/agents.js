import { config } from "./config.js";
import { clamp, rand, steerTowards } from "./utils.js";
import { flowAt } from "./flow.js";
import { mutateGenome, randomGenome, roleFromGenome } from "./genetics.js";
import { biomeAt } from "./biomes.js";

export function createAgent(width, height, genome = null) {
  const gene = genome || randomGenome();
  const role = roleFromGenome(gene);
  return {
    x: rand(0, width),
    y: rand(0, height),
    vx: rand(-1, 1),
    vy: rand(-1, 1),
    role,
    focus: rand(0.4, 1.0),
    memory: rand(0.2, 0.9),
    phase: rand(0, Math.PI * 2),
    radius: gene.size,
    stamina: gene.stamina,
    hunger: rand(0, 0.6),
    energy: rand(0.4, 0.9),
    genome: gene,
    habitat: {
      water: rand(0, 1),
      grass: rand(0, 1),
      arid: rand(0, 1),
    },
    intentAngle: rand(0, Math.PI * 2),
    intentPower: rand(0.2, 0.9),
    burstCooldown: rand(40, 120),
  };
}

export function setupAgents(agents, width, height) {
  agents.length = 0;
  for (let i = 0; i < config.agentCount; i++) {
    agents.push(createAgent(width, height));
  }
}

function attemptReproduce(agents, agent, width, height, logger, phase, birthsThisWindow, biomeEnergy) {
  if (agent.energy < config.offspringEnergyCost) return null;
  if (agents.length >= config.maxPopulation) return null;
  if (!phase) return null;
  if (birthsThisWindow >= config.maxBirthsPerWindow) return null;
  if (agent.hunger > 0.35) return null;
  if (biomeEnergy < 0.3) return null;
  if (Math.random() > 0.004) return null;
  agent.energy -= config.offspringEnergyCost;
  const childGenome = mutateGenome(agent.genome);
  const child = createAgent(width, height, childGenome);
  child.x = agent.x + rand(-10, 10);
  child.y = agent.y + rand(-10, 10);
  if (logger) logger.push("birth", agent.role.name);
  return child;
}

function adaptGenome(agent, biomeType, dt) {
  const rate = 0.0025 * dt;
  const target = {
    water: biomeType === "water" ? 1 : 0,
    grass: biomeType === "grass" ? 1 : 0,
    arid: biomeType === "arid" ? 1 : 0,
  };
  agent.genome.waterAffinity = clamp(
    agent.genome.waterAffinity + (target.water - agent.genome.waterAffinity) * rate,
    0,
    1
  );
  agent.genome.grassAffinity = clamp(
    agent.genome.grassAffinity + (target.grass - agent.genome.grassAffinity) * rate,
    0,
    1
  );
  agent.genome.aridAffinity = clamp(
    agent.genome.aridAffinity + (target.arid - agent.genome.aridAffinity) * rate,
    0,
    1
  );
}

function affinityFor(agent, biomeType) {
  if (biomeType === "water") return agent.genome.waterAffinity;
  if (biomeType === "grass") return agent.genome.grassAffinity;
  return agent.genome.aridAffinity;
}

export function updateAgents(agents, biomes, dt, t, width, height, logger, reproState, beacon, env) {
  const vision = config.vision;
  const maxSpeed = config.speed;

  for (let i = agents.length - 1; i >= 0; i--) {
    const agent = agents[i];
    let count = 0;
    let alignX = 0;
    let alignY = 0;
    let cohesionX = 0;
    let cohesionY = 0;
    let separationX = 0;
    let separationY = 0;

    for (const other of agents) {
      if (agent === other) continue;
      const dx = other.x - agent.x;
      const dy = other.y - agent.y;
      const dist = Math.hypot(dx, dy);
      if (dist < vision) {
        count++;
        alignX += other.vx;
        alignY += other.vy;
        cohesionX += other.x;
        cohesionY += other.y;
        separationX -= dx / (dist || 1);
        separationY -= dy / (dist || 1);
      }
    }

    let ax = 0;
    let ay = 0;

    if (count > 0) {
      alignX /= count;
      alignY /= count;
      cohesionX = cohesionX / count - agent.x;
      cohesionY = cohesionY / count - agent.y;

      ax += alignX * config.alignment * agent.genome.alignmentBias;
      ay += alignY * config.alignment * agent.genome.alignmentBias;
      ax += cohesionX * config.cohesion * 0.018 * agent.genome.cohesionBias;
      ay += cohesionY * config.cohesion * 0.018 * agent.genome.cohesionBias;
      ax += separationX * config.separation * agent.genome.separationBias;
      ay += separationY * config.separation * agent.genome.separationBias;
    }

    let socialX = 0;
    let socialY = 0;
    let socialCount = 0;
    let chaseX = 0;
    let chaseY = 0;
    let fleeX = 0;
    let fleeY = 0;
    let clusterX = 0;
    let clusterY = 0;
    let clusterCount = 0;
    for (const other of agents) {
      if (agent === other) continue;
      const dx = other.x - agent.x;
      const dy = other.y - agent.y;
      const dist = Math.hypot(dx, dy);
      if (dist < vision * 0.7) {
        const same = other.role.name === agent.role.name ? 1 : -0.4;
        socialX += (dx / (dist || 1)) * same;
        socialY += (dy / (dist || 1)) * same;
        socialCount += 1;
        if (agent.role.name === "amber" && other.role.name === "amber") {
          clusterX += dx / (dist || 1);
          clusterY += dy / (dist || 1);
          clusterCount += 1;
        }
        if (agent.role.name === "blue" && other.role.name === "red") {
          chaseX += dx / (dist || 1);
          chaseY += dy / (dist || 1);
        }
        if (agent.role.name === "red" && other.role.name === "blue") {
          fleeX -= dx / (dist || 1);
          fleeY -= dy / (dist || 1);
        }
      }
    }
    if (socialCount > 0) {
      socialX /= socialCount;
      socialY /= socialCount;
      ax += socialX * config.socialAttract;
      ay += socialY * config.socialAttract;
    }
    if (clusterCount > 0) {
      clusterX /= clusterCount;
      clusterY /= clusterCount;
      ax += clusterX * config.clusterStrength;
      ay += clusterY * config.clusterStrength;
    }
    ax += chaseX * config.chaseStrength;
    ay += chaseY * config.chaseStrength;
    ax += fleeX * config.fleeStrength;
    ay += fleeY * config.fleeStrength;

    const { cell, def } = biomeAt(biomes, agent.x, agent.y);
    const affinity = affinityFor(agent, cell.type);
    const take = Math.min(cell.energy, 0.03 * (0.4 + affinity));
    cell.energy -= take;
    agent.hunger = Math.max(0, agent.hunger - take * 1.6);
    agent.energy = clamp(agent.energy + take * def.richness * (0.9 + affinity * 0.4), 0, 1.2);
    if (logger && take > 0.012 && Math.random() < 0.12) {
      logger.push("feed", `${cell.type}:${agent.role.name}`);
    }

    let bestScore = -Infinity;
    let best = null;
    for (let s = 0; s < 5; s++) {
      const angle = rand(0, Math.PI * 2);
      const radius = rand(30, config.biomeScanRadius);
      const sx = agent.x + Math.cos(angle) * radius;
      const sy = agent.y + Math.sin(angle) * radius;
      const sample = biomeAt(biomes, sx, sy);
      const aff = affinityFor(agent, sample.cell.type);
      const score = aff * 0.9 + sample.cell.energy * 0.8;
      if (score > bestScore) {
        bestScore = score;
        best = { x: sx, y: sy };
      }
    }
    if (best) {
      const drift = steerTowards(agent, best.x, best.y, 0.08 * (0.5 + affinity));
      ax += drift.x;
      ay += drift.y;
    }

    const flow = Math.sin(t + agent.x * 0.005) + Math.cos(t + agent.y * 0.005);
    const wanderX =
      (rand(-config.jitter, config.jitter) + flow * 0.12) *
      agent.role.curiosity *
      0.2;
    const wanderY =
      (rand(-config.jitter, config.jitter) - flow * 0.12) *
      agent.role.curiosity *
      0.2;
    ax += wanderX;
    ay += wanderY;

    const flowField = flowAt(agent.x, agent.y, t);
    ax += flowField.x * 0.06;
    ay += flowField.y * 0.06;
    if (env) {
      ax += env.windX * config.windInfluence;
      ay += env.windY * config.windInfluence;
    }

    agent.intentAngle += (Math.sin(t + agent.phase) + Math.cos(t * 0.7 + agent.intentAngle)) * 0.005;
    const intentX = Math.cos(agent.intentAngle) * agent.intentPower * 0.04;
    const intentY = Math.sin(agent.intentAngle) * agent.intentPower * 0.04;
    ax += intentX;
    ay += intentY;

    if (beacon?.active) {
      const drift = steerTowards(agent, beacon.x, beacon.y, 0.06 * agent.role.curiosity);
      ax += drift.x;
      ay += drift.y;
    }

    agent.phase += 0.015 + agent.role.curiosity * 0.01;
    agent.hunger = Math.min(1, agent.hunger + 0.002 * (1.2 - agent.stamina));
    const movePenalty = def.moveCost * (1.2 - affinity * 0.7);
    agent.energy = clamp(agent.energy - 0.0018 * (1.1 - agent.stamina) * movePenalty, 0, 1.2);
    adaptGenome(agent, cell.type, dt);

    agent.burstCooldown -= dt * 1.4;
    if (agent.burstCooldown <= 0 && agent.energy > 0.6) {
      agent.burstCooldown = rand(80, 180);
      agent.vx += Math.cos(agent.intentAngle) * 0.8;
      agent.vy += Math.sin(agent.intentAngle) * 0.8;
      if (logger) logger.push("burst", agent.role.name);
    }

    const maxForce = config.maxForce;
    const forceMag = Math.hypot(ax, ay);
    if (forceMag > maxForce) {
      ax = (ax / forceMag) * maxForce;
      ay = (ay / forceMag) * maxForce;
    }

    agent.vx += ax;
    agent.vy += ay;

    const speed = Math.hypot(agent.vx, agent.vy) || 1;
    if (speed > maxSpeed) {
      agent.vx = (agent.vx / speed) * maxSpeed;
      agent.vy = (agent.vy / speed) * maxSpeed;
    }

    agent.x += agent.vx * dt;
    agent.y += agent.vy * dt;

    if (agent.x < 0) agent.x = width;
    if (agent.x > width) agent.x = 0;
    if (agent.y < 0) agent.y = height;
    if (agent.y > height) agent.y = 0;

    const child = attemptReproduce(
      agents,
      agent,
      width,
      height,
      logger,
      reproState.active,
      reproState.birthsThisWindow,
      cell.energy
    );
    if (child) {
      agents.push(child);
      reproState.birthsThisWindow += 1;
    }

    if (agent.energy <= 0.02 && Math.random() < 0.01) {
      agents.splice(i, 1);
      if (logger) logger.push("death", agent.role.name);
      continue;
    }
  }
}
