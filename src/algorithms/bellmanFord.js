/**
 * Bellman-Ford Algorithm - Step-by-step execution
 * Time Complexity: O(V * E)
 * Space Complexity: O(V)
 * Supports negative weights! Detects negative cycles.
 */
export function bellmanFordSteps(nodes, edges, startId, endId) {
    const steps = [];
    const dist = {};
    const prev = {};
    const nodeIds = nodes.map(n => n.id);
    const V = nodeIds.length;

    // Initialize
    nodeIds.forEach(id => {
        dist[id] = Infinity;
        prev[id] = null;
    });
    dist[startId] = 0;

    steps.push({
        type: 'init',
        current: startId,
        visited: [startId],
        distances: { ...dist },
        prev: { ...prev },
        iteration: 0,
        description: `Initialize: dist[${startId}] = 0, all others = ∞`,
        pseudoCodeLine: 2,
    });

    // Relax all edges V-1 times
    for (let i = 1; i <= V - 1; i++) {
        let changed = false;

        steps.push({
            type: 'iteration_start',
            current: null,
            visited: nodeIds.filter(id => dist[id] !== Infinity),
            distances: { ...dist },
            prev: { ...prev },
            iteration: i,
            description: `Iteration ${i} of ${V - 1}: Relaxing all ${edges.length} edges...`,
            pseudoCodeLine: 4,
        });

        for (const edge of edges) {
            const sources = [edge.source];
            if (!edge.directed) sources.push(edge.target);

            for (const src of sources) {
                const dst = src === edge.source ? edge.target : edge.source;
                const weight = edge.weight || 1;

                if (dist[src] !== Infinity) {
                    const alt = dist[src] + weight;

                    if (alt < dist[dst]) {
                        const oldDist = dist[dst];
                        dist[dst] = alt;
                        prev[dst] = src;
                        changed = true;

                        steps.push({
                            type: 'relax',
                            current: src,
                            neighbor: dst,
                            edge: edge.id,
                            visited: nodeIds.filter(id => dist[id] !== Infinity),
                            distances: { ...dist },
                            prev: { ...prev },
                            iteration: i,
                            oldDist,
                            newDist: alt,
                            description: `Iter ${i}: Edge (${src} → ${dst}): ${dist[src]} + ${weight} = ${alt} < ${oldDist === Infinity ? '∞' : oldDist}. Update!`,
                            pseudoCodeLine: 7,
                        });
                    }
                }
            }
        }

        if (!changed) {
            steps.push({
                type: 'early_stop',
                current: null,
                visited: nodeIds.filter(id => dist[id] !== Infinity),
                distances: { ...dist },
                prev: { ...prev },
                iteration: i,
                description: `Early termination at iteration ${i}: No distances changed. Algorithm converged!`,
                pseudoCodeLine: 9,
            });
            break;
        }
    }

    // Check for negative cycles
    let hasNegativeCycle = false;
    for (const edge of edges) {
        const { source, target, weight = 1 } = edge;
        if (dist[source] !== Infinity && dist[source] + weight < dist[target]) {
            hasNegativeCycle = true;
            break;
        }
    }

    // Reconstruct path
    const path = [];
    let cur = endId;
    while (cur !== null && !hasNegativeCycle) {
        path.unshift(cur);
        cur = prev[cur];
        if (path.length > nodeIds.length + 1) break; // cycle guard
    }
    const pathValid = path[0] === startId && !hasNegativeCycle;

    steps.push({
        type: 'done',
        path: pathValid ? path : [],
        distances: { ...dist },
        prev: { ...prev },
        visited: nodeIds.filter(id => dist[id] !== Infinity),
        hasNegativeCycle,
        description: hasNegativeCycle
            ? '⚠️ Negative cycle detected! Shortest path undefined.'
            : pathValid
                ? `🎉 Shortest path found! Length: ${dist[endId]}. Path: ${path.join(' → ')}`
                : `❌ No path exists from ${startId} to ${endId}`,
        pseudoCodeLine: 12,
    });

    return steps;
}

export const bellmanFordCode = [
    'function bellmanFord(graph, start):',
    '  dist[start] = 0; dist[all others] = ∞',
    '  prev[all] = null',
    '  ',
    '  repeat V-1 times:',
    '    for each edge (u, v, w):',
    '      if dist[u] + w < dist[v]:',
    '        dist[v] = dist[u] + w',
    '        prev[v] = u',
    '  ',
    '  for each edge (u, v, w):  // check neg cycles',
    '    if dist[u] + w < dist[v]:',
    '      return "Negative cycle!"',
    '  ',
    '  return reconstruct_path(prev, end)',
];

export const bellmanFordInfo = {
    name: "Bellman-Ford Algorithm",
    shortName: "Bellman-Ford",
    timeComplexity: "O(V × E)",
    spaceComplexity: "O(V)",
    color: "#a855f7",
    supports: "Negative weights + cycle detection",
    description: "Dynamic programming approach. Relaxes all edges V-1 times. Slower than Dijkstra but handles negative weights and detects negative cycles.",
    pros: ["Handles negative weights", "Detects negative cycles", "Simple to implement"],
    cons: ["Slower: O(V×E)", "Not suitable for large graphs", "Over-explores many paths"],
};
