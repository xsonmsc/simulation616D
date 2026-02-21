import { config, roles } from "./config.js";
import { clamp, rand } from "./utils.js";

export function randomGenome(roleName = null) {
  const role = roleName || roles[Math.floor(Math.random() * roles.length)].name;
  return {
    role,
    curiosity: clamp(rand(0.3, 1.1), 0.2, 1.2),
    stamina: clamp(rand(0.4, 1.0), 0.2, 1.2),
    size: clamp(rand(2.2, 4.4), 1.8, 5.0),
    alignmentBias: clamp(rand(0.25, 0.55), 0.1, 0.8),
    cohesionBias: clamp(rand(0.15, 0.4), 0.05, 0.7),
    separationBias: clamp(rand(0.7, 1.1), 0.3, 1.5),
    waterAffinity: clamp(rand(0.2, 0.8), 0, 1),
    grassAffinity: clamp(rand(0.2, 0.8), 0, 1),
    aridAffinity: clamp(rand(0.2, 0.8), 0, 1),
  };
}

export function mutateGenome(genome) {
  const mutated = { ...genome };
  const mutate = (value, amt, min, max) =>
    clamp(value + rand(-amt, amt), min, max);
  if (Math.random() < config.mutationRate) mutated.curiosity = mutate(mutated.curiosity, 0.12, 0.2, 1.2);
  if (Math.random() < config.mutationRate) mutated.stamina = mutate(mutated.stamina, 0.12, 0.2, 1.2);
  if (Math.random() < config.mutationRate) mutated.size = mutate(mutated.size, 0.25, 1.8, 5.0);
  if (Math.random() < config.mutationRate) mutated.alignmentBias = mutate(mutated.alignmentBias, 0.08, 0.1, 0.8);
  if (Math.random() < config.mutationRate) mutated.cohesionBias = mutate(mutated.cohesionBias, 0.06, 0.05, 0.7);
  if (Math.random() < config.mutationRate) mutated.separationBias = mutate(mutated.separationBias, 0.1, 0.3, 1.5);
  if (Math.random() < config.mutationRate) mutated.waterAffinity = mutate(mutated.waterAffinity, 0.12, 0, 1);
  if (Math.random() < config.mutationRate) mutated.grassAffinity = mutate(mutated.grassAffinity, 0.12, 0, 1);
  if (Math.random() < config.mutationRate) mutated.aridAffinity = mutate(mutated.aridAffinity, 0.12, 0, 1);
  return mutated;
}

export function roleFromGenome(genome) {
  return roles.find((r) => r.name === genome.role) || roles[0];
}
