import { roles } from "./config.js";

export function computeStats(agents, biomes, loggerSnapshot, repro, beacon, env) {
  const stats = {
    population: agents.length,
    avgEnergy: 0,
    avgHunger: 0,
    avgSpeed: 0,
    roleCounts: {
      blue: 0,
      amber: 0,
      red: 0,
    },
    genome: {
      curiosity: 0,
      stamina: 0,
      size: 0,
      alignmentBias: 0,
      cohesionBias: 0,
      separationBias: 0,
      waterAffinity: 0,
      grassAffinity: 0,
      aridAffinity: 0,
    },
    genomeMin: {
      curiosity: 1,
      stamina: 1,
      size: 10,
      alignmentBias: 10,
      cohesionBias: 10,
      separationBias: 10,
      waterAffinity: 1,
      grassAffinity: 1,
      aridAffinity: 1,
    },
    genomeMax: {
      curiosity: 0,
      stamina: 0,
      size: 0,
      alignmentBias: 0,
      cohesionBias: 0,
      separationBias: 0,
      waterAffinity: 0,
      grassAffinity: 0,
      aridAffinity: 0,
    },
    biomeEnergy: 0,
    biomeOccupancy: {
      water: 0,
      grass: 0,
      arid: 0,
    },
    repro,
    beacon,
    environment: env,
    logs: loggerSnapshot,
  };

  if (!agents.length) {
    return stats;
  }

  let totalEnergy = 0;
  let totalHunger = 0;
  let totalSpeed = 0;

  for (const agent of agents) {
    totalEnergy += agent.energy;
    totalHunger += agent.hunger;
    const speed = Math.hypot(agent.vx, agent.vy);
    totalSpeed += speed;
    stats.roleCounts[agent.role.name] += 1;
    stats.genome.curiosity += agent.genome.curiosity;
    stats.genome.stamina += agent.genome.stamina;
    stats.genome.size += agent.genome.size;
    stats.genome.alignmentBias += agent.genome.alignmentBias;
    stats.genome.cohesionBias += agent.genome.cohesionBias;
    stats.genome.separationBias += agent.genome.separationBias;
    stats.genome.waterAffinity += agent.genome.waterAffinity;
    stats.genome.grassAffinity += agent.genome.grassAffinity;
    stats.genome.aridAffinity += agent.genome.aridAffinity;
    stats.genomeMin.curiosity = Math.min(stats.genomeMin.curiosity, agent.genome.curiosity);
    stats.genomeMin.stamina = Math.min(stats.genomeMin.stamina, agent.genome.stamina);
    stats.genomeMin.size = Math.min(stats.genomeMin.size, agent.genome.size);
    stats.genomeMin.alignmentBias = Math.min(stats.genomeMin.alignmentBias, agent.genome.alignmentBias);
    stats.genomeMin.cohesionBias = Math.min(stats.genomeMin.cohesionBias, agent.genome.cohesionBias);
    stats.genomeMin.separationBias = Math.min(stats.genomeMin.separationBias, agent.genome.separationBias);
    stats.genomeMin.waterAffinity = Math.min(stats.genomeMin.waterAffinity, agent.genome.waterAffinity);
    stats.genomeMin.grassAffinity = Math.min(stats.genomeMin.grassAffinity, agent.genome.grassAffinity);
    stats.genomeMin.aridAffinity = Math.min(stats.genomeMin.aridAffinity, agent.genome.aridAffinity);
    stats.genomeMax.curiosity = Math.max(stats.genomeMax.curiosity, agent.genome.curiosity);
    stats.genomeMax.stamina = Math.max(stats.genomeMax.stamina, agent.genome.stamina);
    stats.genomeMax.size = Math.max(stats.genomeMax.size, agent.genome.size);
    stats.genomeMax.alignmentBias = Math.max(stats.genomeMax.alignmentBias, agent.genome.alignmentBias);
    stats.genomeMax.cohesionBias = Math.max(stats.genomeMax.cohesionBias, agent.genome.cohesionBias);
    stats.genomeMax.separationBias = Math.max(stats.genomeMax.separationBias, agent.genome.separationBias);
    stats.genomeMax.waterAffinity = Math.max(stats.genomeMax.waterAffinity, agent.genome.waterAffinity);
    stats.genomeMax.grassAffinity = Math.max(stats.genomeMax.grassAffinity, agent.genome.grassAffinity);
    stats.genomeMax.aridAffinity = Math.max(stats.genomeMax.aridAffinity, agent.genome.aridAffinity);
    if (biomes) {
      const cx = Math.floor(agent.x / biomes.cellSize);
      const cy = Math.floor(agent.y / biomes.cellSize);
      const ix = Math.max(0, Math.min(biomes.cols - 1, cx));
      const iy = Math.max(0, Math.min(biomes.rows - 1, cy));
      const cell = biomes.cells[iy * biomes.cols + ix];
      stats.biomeOccupancy[cell.type] += 1;
    }
  }

  const count = agents.length;
  stats.avgEnergy = totalEnergy / count;
  stats.avgHunger = totalHunger / count;
  stats.avgSpeed = totalSpeed / count;
  stats.genome.curiosity /= count;
  stats.genome.stamina /= count;
  stats.genome.size /= count;
  stats.genome.alignmentBias /= count;
  stats.genome.cohesionBias /= count;
  stats.genome.separationBias /= count;
  stats.genome.waterAffinity /= count;
  stats.genome.grassAffinity /= count;
  stats.genome.aridAffinity /= count;

  if (biomes) {
    let resTotal = 0;
    for (const cell of biomes.cells) resTotal += cell.energy;
    stats.biomeEnergy = biomes.cells.length ? resTotal / biomes.cells.length : 0;
  }

  return stats;
}

export function formatStats(stats) {
  const pct = (value) => `${Math.round(value * 100)}%`;
  const fixed = (value, digits = 2) => value.toFixed(digits);

  const roleLine = roles
    .map((role) => `${role.name}: ${stats.roleCounts[role.name]}`)
    .join(" · ");

  const logs = stats.logs.entries
    .slice(0, 6)
    .map((entry) => {
      const label =
        entry.type === "birth"
          ? "Doğum"
          : entry.type === "death"
          ? "Kayıp"
          : entry.type === "burst"
          ? "Hız Patlaması"
          : "Beslenme";
      return `<div>${label}${entry.payload ? `: ${entry.payload}` : ""}</div>`;
    })
    .join("");

  const reproLine = stats.repro?.active ? "Aktif" : "Pasif";
  const seasonPct = stats.environment ? `${Math.round(stats.environment.season * 100)}%` : "—";
  const windInfo = stats.environment
    ? `${stats.environment.windX.toFixed(2)}, ${stats.environment.windY.toFixed(2)}`
    : "—";

  return `
    <div class="stats-grid">
      <div class="stats-card">
        <div class="stats-label">Nüfus</div>
        <div class="stats-value">${stats.population}</div>
      </div>
      <div class="stats-card">
        <div class="stats-label">Ortalama Enerji</div>
        <div class="stats-value">${fixed(stats.avgEnergy)}</div>
      </div>
      <div class="stats-card">
        <div class="stats-label">Ortalama Açlık</div>
        <div class="stats-value">${fixed(stats.avgHunger)}</div>
      </div>
      <div class="stats-card">
        <div class="stats-label">Ortalama Hız</div>
        <div class="stats-value">${fixed(stats.avgSpeed)}</div>
      </div>
    <div class="stats-card">
      <div class="stats-label">Üreme Evresi</div>
      <div class="stats-value">${reproLine}</div>
    </div>
    <div class="stats-card">
      <div class="stats-label">Bu Penceredeki Doğum</div>
      <div class="stats-value">${stats.repro?.birthsThisWindow ?? 0}</div>
    </div>
    <div class="stats-card">
      <div class="stats-label">Mevsim (Nem/Kuraklık)</div>
      <div class="stats-value">${seasonPct}</div>
    </div>
    <div class="stats-card">
      <div class="stats-label">Rüzgar Vektörü</div>
      <div class="stats-value">${windInfo}</div>
    </div>
    </div>
    <div class="stats-card">
      <div class="stats-label">Rol Dağılımı</div>
      <div class="stats-value">${roleLine}</div>
    </div>
    <div class="stats-card">
      <div class="stats-label">Biyom Dağılımı</div>
      <div>Su: ${stats.biomeOccupancy.water} · Ot: ${stats.biomeOccupancy.grass} · Kurak: ${stats.biomeOccupancy.arid}</div>
    </div>
    <div class="stats-card">
      <div class="stats-label">Gen Ortalamaları</div>
      <div>Merak: ${fixed(stats.genome.curiosity)} · Dayanıklılık: ${fixed(stats.genome.stamina)}</div>
      <div>Boyut: ${fixed(stats.genome.size)} · Hizalanma: ${fixed(stats.genome.alignmentBias)}</div>
      <div>Kohezyon: ${fixed(stats.genome.cohesionBias)} · Ayrışma: ${fixed(stats.genome.separationBias)}</div>
      <div>Su: ${fixed(stats.genome.waterAffinity)} · Ot: ${fixed(stats.genome.grassAffinity)} · Kurak: ${fixed(stats.genome.aridAffinity)}</div>
    </div>
    <div class="stats-card">
      <div class="stats-label">Gen Aralıkları (Min/Max)</div>
      <div>Merak: ${fixed(stats.genomeMin.curiosity)} / ${fixed(stats.genomeMax.curiosity)}</div>
      <div>Dayanıklılık: ${fixed(stats.genomeMin.stamina)} / ${fixed(stats.genomeMax.stamina)}</div>
      <div>Su: ${fixed(stats.genomeMin.waterAffinity)} / ${fixed(stats.genomeMax.waterAffinity)}</div>
      <div>Ot: ${fixed(stats.genomeMin.grassAffinity)} / ${fixed(stats.genomeMax.grassAffinity)}</div>
      <div>Kurak: ${fixed(stats.genomeMin.aridAffinity)} / ${fixed(stats.genomeMax.aridAffinity)}</div>
    </div>
    <div class="stats-card">
      <div class="stats-label">Biyom Enerjisi (Ortalama)</div>
      <div class="stats-value">${pct(stats.biomeEnergy)}</div>
    </div>
    <div class="stats-card">
      <div class="stats-label">Sinyal Olayı</div>
      <div class="stats-value">${stats.beacon?.active ? "Aktif" : "Pasif"}</div>
    </div>
    <div class="stats-card">
      <div class="stats-label">Optimize Log Özeti</div>
      <div>Doğum: ${stats.logs.counters.birth} · Kayıp: ${stats.logs.counters.death} · Beslenme: ${stats.logs.counters.feed} · Patlama: ${stats.logs.counters.burst}</div>
    </div>
    <div class="stats-card">
      <div class="stats-label">Son Olaylar</div>
      ${logs || "<div>Henüz olay yok.</div>"}
    </div>
  `;
}
