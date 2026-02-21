export function rand(min, max) {
  return Math.random() * (max - min) + min;
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function steerTowards(agent, targetX, targetY, strength) {
  const dx = targetX - agent.x;
  const dy = targetY - agent.y;
  const dist = Math.hypot(dx, dy) || 1;
  return {
    x: (dx / dist) * strength,
    y: (dy / dist) * strength,
  };
}
