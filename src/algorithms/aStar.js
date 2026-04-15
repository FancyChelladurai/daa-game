/**
 * A* (A-Star) Algorithm - Step-by-step execution
 * Time Complexity: O(E log V) with good heuristic
 * Space Complexity: O(V)
 * Uses heuristic to guide search towards goal.
 */

// Heuristic: Euclidean distance to goal
function heuristic(nodeA, nodeB) {
    const dx = nodeA.x - nodeB.x;
    const dy = nodeA.y - nodeB.y;
    return Math.sqrt(dx * dx + dy * dy) * 0.01; // scale factor
}

export function aStarSteps(nodes, edges, startId, endId) {
    const steps = [];
    const nodeMap = {};
    nodes.forEach(n => { nodeMap[n.id] = n; });

    const gScore = {}; // cost from start
    const fScore = {}; // g + h
    const prev = {};
    const openSet = new Set([startId]);
    const closedSet = new Set();

    nodes.forEach(n => {
        gScore[n.id] = Infinity;
        fScore[n.id] = Infinity;
        prev[n.id] = null;
    });

    const endNode = nodeMap[endId];
    gScore[startId] = 0;
    fScore[startId] = heuristic(nodeMap[startId], endNode);

    steps.push({
        type: 'init',
        current: startId,
        openSet: [...openSet],
        closedSet: [...closedSet],
        gScores: { ...gScore },
        fScores: { ...fScore },
        prev: { ...prev },
        description: `Initialize: g[${startId}]=0, f[${startId}]=${fScore[startId].toFixed(2)} (heuristic to goal)`,
        pseudoCodeLine: 2,
    });

    while (openSet.size > 0) {
        // Get node with lowest fScore from open set
        let u = null;
        let lowestF = Infinity;
        for (const id of openSet) {
            if (fScore[id] < lowestF) {
                lowestF = fScore[id];
                u = id;
            }
        }

        if (u === endId) {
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
                openSet: [...openSet],
                closedSet: [...closedSet],
                gScores: { ...gScore },
                fScores: { ...fScore },
                prev: { ...prev },
                description: pathValid
                    ? `🎉 Goal reached! Shortest path cost: ${gScore[endId].toFixed(2)}. Path: ${path.join(' → ')}`
                    : `❌ No path found.`,
                pseudoCodeLine: 14,
            });
            return steps;
        }

        openSet.delete(u);
        closedSet.add(u);

        steps.push({
            type: 'visit',
            current: u,
            openSet: [...openSet],
            closedSet: [...closedSet],
            gScores: { ...gScore },
            fScores: { ...fScore },
            prev: { ...prev },
            description: `Visit node ${u}: g=${gScore[u].toFixed(2)}, f=${fScore[u].toFixed(2)}, h=${(fScore[u] - gScore[u]).toFixed(2)}`,
            pseudoCodeLine: 6,
        });

        // Explore neighbors
        const neighborEdges = edges.filter(e =>
            e.source === u || (e.target === u && !e.directed)
        );

        for (const edge of neighborEdges) {
            const v = edge.source === u ? edge.target : edge.source;
            if (closedSet.has(v)) continue;

            const weight = edge.weight || 1;
            const tentativeG = gScore[u] + weight;
            const h = heuristic(nodeMap[v], endNode);
            const tentativeF = tentativeG + h;

            if (!openSet.has(v)) openSet.add(v);

            if (tentativeG < gScore[v]) {
                const oldG = gScore[v];
                gScore[v] = tentativeG;
                fScore[v] = tentativeF;
                prev[v] = u;

                steps.push({
                    type: 'relax',
                    current: u,
                    neighbor: v,
                    edge: edge.id,
                    openSet: [...openSet],
                    closedSet: [...closedSet],
                    gScores: { ...gScore },
                    fScores: { ...fScore },
                    prev: { ...prev },
                    oldG,
                    newG: tentativeG,
                    h,
                    description: `Update ${v}: g=${tentativeG.toFixed(2)}, h=${h.toFixed(2)}, f=${tentativeF.toFixed(2)} (better path via ${u})`,
                    pseudoCodeLine: 10,
                });
            }
        }
    }

    // No path found
    steps.push({
        type: 'done',
        path: [],
        openSet: [...openSet],
        closedSet: [...closedSet],
        gScores: { ...gScore },
        fScores: { ...fScore },
        prev: { ...prev },
        description: `❌ No path exists from ${startId} to ${endId}`,
        pseudoCodeLine: 14,
    });

    return steps;
}

export const aStarCode = [
    'function aStar(graph, start, end):',
    '  gScore[start] = 0',
    '  fScore[start] = heuristic(start, end)',
    '  openSet = {start}',
    '  ',
    '  while openSet not empty:',
    '    u = node in openSet with min fScore',
    '    if u == end: return path',
    '    ',
    '    for each neighbor v of u:',
    '      tentG = gScore[u] + weight(u,v)',
    '      if tentG < gScore[v]:',
    '        prev[v] = u; gScore[v] = tentG',
    '        fScore[v] = tentG + heuristic(v, end)',
    '  ',
    '  return "No path found"',
];

export const aStarInfo = {
    name: "A* Algorithm",
    shortName: "A*",
    timeComplexity: "O(E log V)",
    spaceComplexity: "O(V)",
    color: "#00ff7f",
    supports: "Non-negative weights + heuristic guidance",
    description: "Informed search using heuristic function h(n) to estimate cost to goal. Combines Dijkstra's accuracy with greedy best-first's efficiency. Optimal with admissible heuristic.",
    pros: ["Faster than Dijkstra with good heuristic", "Optimal with admissible heuristic", "Explores fewer nodes"],
    cons: ["Requires good heuristic", "Memory intensive", "Not ideal for all graph types"],
};
