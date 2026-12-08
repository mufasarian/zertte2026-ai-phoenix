(function (root) {
  'use strict';

  // Fixed demonstration weights. No training data or accuracy estimate is supplied.
  const hiddenWeights = [
    [1.35, -0.45, 0.85, 1.40, 1.15, 2.10],
    [-0.95, 1.20, 0.55, 0.90, 0.80, 1.85],
    [0.65, 0.80, -0.40, 1.10, 1.35, 1.60],
    [1.10, -0.75, 0.95, 0.70, 0.60, 2.25],
    [-0.50, 0.60, 1.25, 1.30, 0.95, 1.40],
    [0.85, 0.40, 0.70, 0.85, 1.10, 1.75]
  ];
  const hiddenBias = [-0.75, -0.55, -0.65, -0.80, -0.60, -0.70];
  const outputWeights = [0.55, 0.48, 0.42, 0.62, 0.38, 0.52];

  function congestion(edge, { hour, weather, incident }) {
    const angle = hour / 24 * 2 * Math.PI;
    const phase = (Math.sin(angle) + 1) / 2;
    const rush = Math.exp(-(((hour - 8.5) / 2.2) ** 2)) +
      1.12 * Math.exp(-(((hour - 18.2) / 2.5) ** 2));
    const distance = incident ? Math.hypot(edge.mx - incident.mx, edge.my - incident.my) : 0;
    const impact = incident ? (edge.id === incident.id ? 1 : 0.75 * Math.exp(-(distance ** 2) / (2 * 95 ** 2))) : 0;
    const input = [Math.min(1, rush * 0.65 + phase * 0.2), (Math.cos(angle) + 1) / 2,
      edge.base * 1.6, edge.hot, weather, impact];
    const hidden = hiddenWeights.map((weights, i) =>
      Math.tanh(weights.reduce((sum, weight, j) => sum + weight * input[j], hiddenBias[i]))
    );
    const score = outputWeights.reduce((sum, weight, i) => sum + weight * hidden[i], -0.95);
    return Math.max(0.05, Math.min(0.98, 1 / (1 + Math.exp(-(score + edge.nz * 0.18)))));
  }

  function minutes(edge, traffic, weather, mode) {
    // A major-road class is a proxy, since the demo has no measured road widths.
    const major = edge.base >= 0.4;
    const friction = mode === 'amb' ? (major ? 0.47 : 0.63) :
      mode === 'fire' ? (major ? 0.55 : 0.73) : 0.78;
    const speed = 58 * (1 - friction * traffic) * (1 - 0.25 * weather);
    return 60 * edge.km / speed;
  }

  function findRoute(nodeCount, edges, from, to, blockedEdge, weight) {
    const adjacency = Array.from({ length: nodeCount }, () => []);
    for (const edge of edges) {
      if (edge.id === blockedEdge) continue;
      const cost = weight(edge);
      adjacency[edge.a].push({ next: edge.b, edge, cost });
      adjacency[edge.b].push({ next: edge.a, edge, cost });
    }
    const distances = Array(nodeCount).fill(Infinity);
    const visited = Array(nodeCount).fill(false);
    const previous = Array(nodeCount).fill(null);
    distances[from] = 0;

    while (!visited[to]) {
      let u = -1;
      let best = Infinity;
      for (let i = 0; i < nodeCount; i++) {
        if (!visited[i] && distances[i] < best) {
          u = i;
          best = distances[i];
        }
      }
      if (u < 0) return null;
      visited[u] = true;
      for (const { next, edge, cost } of adjacency[u]) {
        if (best + cost < distances[next]) {
          distances[next] = best + cost;
          previous[next] = { from: u, edge };
        }
      }
    }

    const steps = [];
    for (let at = to; at !== from;) {
      const step = previous[at];
      steps.push({ edge: step.edge, forward: step.edge.a === step.from });
      at = step.from;
    }
    return steps.reverse();
  }

  function route(nodeCount, edges, from, to, conditions, mode, strategy, trafficById) {
    return findRoute(nodeCount, edges, from, to, conditions.incident?.id, edge => {
      if (strategy === 'shortest') return edge.km;
      const travelTime = minutes(edge, trafficById.get(edge.id), conditions.weather, mode);
      const narrowPenalty = mode === 'fire' && edge.base < 0.4 ? edge.km * 1.4 : 0;
      const congestionPenalty = strategy === 'lowTraffic' ? edge.km * trafficById.get(edge.id) * 4 : 0;
      return travelTime + narrowPenalty + congestionPenalty;
    });
  }

  function summarize(steps, conditions, mode, trafficById) {
    return steps.reduce((stats, { edge }) => {
      const traffic = trafficById.get(edge.id);
      stats.km += edge.km;
      stats.time += minutes(edge, traffic, conditions.weather, mode);
      stats.trafficKm += traffic * edge.km;
      if (edge.base >= 0.4) stats.majorKm += edge.km;
      return stats;
    }, { km: 0, time: 0, trafficKm: 0, majorKm: 0 });
  }

  const api = { congestion, route, minutes, summarize };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.QalaNavigation = api;
})(globalThis);
