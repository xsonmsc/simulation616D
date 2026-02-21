export function createLogger(limit = 120) {
  const entries = new Array(limit);
  let index = 0;
  let size = 0;
  const counters = {
    birth: 0,
    death: 0,
    feed: 0,
    burst: 0,
  };

  const push = (type, payload = "") => {
    counters[type] = (counters[type] || 0) + 1;
    entries[index] = {
      type,
      payload,
      time: performance.now(),
    };
    index = (index + 1) % limit;
    size = Math.min(size + 1, limit);
  };

  const snapshot = () => {
    const list = [];
    for (let i = 0; i < size; i++) {
      const idx = (index - 1 - i + limit) % limit;
      list.push(entries[idx]);
    }
    return {
      counters: { ...counters },
      entries: list,
    };
  };

  const reset = () => {
    counters.birth = 0;
    counters.death = 0;
    counters.feed = 0;
    counters.burst = 0;
  };

  return { push, snapshot, reset };
}
