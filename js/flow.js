export function flowAt(x, y, t) {
  const nx = x * 0.004;
  const ny = y * 0.004;
  const angle = Math.sin(nx + t) + Math.cos(ny - t * 0.7);
  return {
    x: Math.cos(angle) * 0.3,
    y: Math.sin(angle) * 0.3,
  };
}

export function updateTrails(trails, dt, t, width, height) {
  for (const node of trails) {
    const flow = flowAt(node.x, node.y, t);
    node.vx = node.vx * 0.92 + flow.x * 0.35;
    node.vy = node.vy * 0.92 + flow.y * 0.35;
    node.x += node.vx * dt * 10;
    node.y += node.vy * dt * 10;
    if (node.x < 0) node.x = width;
    if (node.x > width) node.x = 0;
    if (node.y < 0) node.y = height;
    if (node.y > height) node.y = 0;
  }
}

export function setupTrails(trails, width, height) {
  trails.length = 0;
  const step = 60;
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      trails.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 1.2,
        vy: (Math.random() - 0.5) * 1.2,
      });
    }
  }
}
