/**
 * Dijkstra's Algorithm - Step-by-step execution
 * Time Complexity: O((V + E) log V) with priority queue
 * Space Complexity: O(V)
 */
export function dijkstraSteps(nodes, edges, startId, endId) {
    const steps = [];
    const dist = {};
    const prev = {};
    const visited = new Set();
    const nodeIds = nodes.map(n => n.id);

    // Initialize
    nodeIds.forEach(id => {
        dist[id] = Infinity;
        prev[id] = null;
    });
    dist[startId] = 0;

    const pq = [{ id: startId, dist: 0 }]; // min-heap simulated

    while (pq.length > 0) {
        // Get minimum distance node
        pq.sort((a, b) => a.dist - b.dist);
        const { id: u } = pq.shift();

        if (visited.has(u)) continue;
        visited.add(u);

        const visitedArr = [...visited];
        const distSnapshot = { ...dist };
        const prevSnapshot = { ...prev };

        steps.push({
            type: 'visit',
            current: u,
            visited: visitedArr,
            distances: distSnapshot,
            prev: prevSnapshot,
            pq: pq.map(x => ({ ...x })),
            description: u === startId
                ? `Start at node ${u}. Distance = 0`
                : `Visit node ${u}. Current shortest distance: ${dist[u] === Infinity ? '∞' : dist[u]}`,
            pseudoCodeLine: 6,
        });

        if (u === endId) break;

        // Relax neighbors
        const neighborEdges = edges.filter(e =>
            e.source === u || (e.target === u && !e.directed)
        );

        for (const edge of neighborEdges) {
            const v = edge.source === u ? edge.target : edge.source;
            if (visited.has(v)) continue;
            const weight = edge.weight || 1;
            const alt = dist[u] + weight;

            if (alt < dist[v]) {
                const oldDist = dist[v];
                dist[v] = alt;
                prev[v] = u;
                pq.push({ id: v, dist: alt });

                steps.push({
                    type: 'relax',
                    current: u,
                    neighbor: v,
                    edge: edge.id,
                    visited: [...visited],
                    distances: { ...dist },
                    prev: { ...prev },
                    pq: pq.map(x => ({ ...x })),
                    oldDist,
                    newDist: alt,
                    description: `Relax edge (${u} → ${v}): ${dist[u]} + ${weight} = ${alt} < ${oldDist === Infinity ? '∞' : oldDist}. Update distance!`,
                    pseudoCodeLine: 10,
                });
            } else {
                steps.push({
                    type: 'skip',
                    current: u,
                    neighbor: v,
                    edge: edge.id,
                    visited: [...visited],
                    distances: { ...dist },
                    prev: { ...prev },
                    pq: pq.map(x => ({ ...x })),
                    description: `Edge (${u} → ${v}): ${dist[u]} + ${weight} = ${alt} ≥ ${dist[v] === Infinity ? '∞' : dist[v]}. No improvement.`,
                    pseudoCodeLine: 11,
                });
            }
        }
    }

    // Reconstruct path
    const path = [];
    let cur = endId;
    while (cur !== null) {
        path.unshift(cur);
        cur = prev[cur];
    }
    const pathValid = path[0] === startId;

    steps.push({
        type: 'done',
        path: pathValid ? path : [],
        distances: { ...dist },
        prev: { ...prev },
        visited: [...visited],
        pq: [],
        description: pathValid
            ? `🎉 Shortest path found! Length: ${dist[endId]}. Path: ${path.join(' → ')}`
            : `❌ No path exists from ${startId} to ${endId}`,
        pseudoCodeLine: 14,
    });

    return steps;
}

export const dijkstraCode = [
    'function dijkstra(graph, start):',
    '  dist[start] = 0; dist[all others] = ∞',
    '  prev[all] = null',
    '  pq = PriorityQueue(); pq.add(start, 0)',
    '  ',
    '  while pq is not empty:',
    '    u = pq.extractMin()',
    '    if u == end: break',
    '    ',
    '    for each neighbor v of u:',
    '      alt = dist[u] + weight(u, v)',
    '      if alt < dist[v]:',
    '        dist[v] = alt; prev[v] = u',
    '        pq.add(v, alt)',
    '  ',
    '  return reconstruct_path(prev, end)',
];

export const dijkstraInfo = {
    name: "Dijkstra's Algorithm",
    shortName: "Dijkstra",
    timeComplexity: "O((V + E) log V)",
    spaceComplexity: "O(V)",
    color: "#00f5ff",
    supports: "Non-negative weights only",
    description: "Greedy algorithm using a priority queue. Guarantees the shortest path in graphs with non-negative edge weights. Explores nodes in order of distance from start.",
    pros: ["Optimal for non-negative weights", "Very efficient with priority queue", "Widely used in GPS/routing"],
    cons: ["Cannot handle negative weights", "Doesn't work with negative cycles"],
};
