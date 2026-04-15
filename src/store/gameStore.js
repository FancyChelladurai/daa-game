import { create } from 'zustand';

const DEFAULT_GRAPH = {
    nodes: [
        { id: 'A', x: 150, y: 200, label: 'A' },
        { id: 'B', x: 320, y: 100, label: 'B' },
        { id: 'C', x: 320, y: 300, label: 'C' },
        { id: 'D', x: 490, y: 100, label: 'D' },
        { id: 'E', x: 490, y: 300, label: 'E' },
        { id: 'F', x: 660, y: 200, label: 'F' },
    ],
    edges: [
        { id: 'e1', source: 'A', target: 'B', weight: 4, directed: false },
        { id: 'e2', source: 'A', target: 'C', weight: 2, directed: false },
        { id: 'e3', source: 'B', target: 'D', weight: 3, directed: false },
        { id: 'e4', source: 'B', target: 'C', weight: 1, directed: false },
        { id: 'e5', source: 'C', target: 'E', weight: 5, directed: false },
        { id: 'e6', source: 'D', target: 'E', weight: 1, directed: false },
        { id: 'e7', source: 'D', target: 'F', weight: 2, directed: false },
        { id: 'e8', source: 'E', target: 'F', weight: 3, directed: false },
    ],
};

export const useGameStore = create((set, get) => ({
    // Graph data
    nodes: DEFAULT_GRAPH.nodes,
    edges: DEFAULT_GRAPH.edges,

    // Selection
    startNode: 'A',
    endNode: 'F',
    selectedAlgorithm: 'dijkstra',

    // Animation state
    isRunning: false,
    isPaused: false,
    steps: [],
    currentStep: -1,
    animationSpeed: 600, // ms per step

    // Node visual states
    visitedNodes: new Set(),
    currentNode: null,
    pathNodes: new Set(),
    pathEdges: new Set(),
    relaxedEdge: null,
    neighborNode: null,
    distances: {},
    prevMap: {},
    pqState: [],

    // Game state
    mode: 'play', // 'play' | 'learn'
    currentLevel: 0,
    score: 0,
    timeElapsed: 0,
    stepCount: 0,
    levelComplete: false,
    gameStarted: false,

    // Custom graph mode
    isEditMode: false,
    addingEdge: null,

    // Quiz
    showQuiz: false,
    quizAnswered: false,

    // Actions
    setAlgorithm: (algo) => set({ selectedAlgorithm: algo }),
    setStartNode: (id) => set({ startNode: id }),
    setEndNode: (id) => set({ endNode: id }),
    setMode: (mode) => set({ mode }),
    setAnimationSpeed: (speed) => set({ animationSpeed: speed }),

    loadLevel: (levelData) => set({
        nodes: levelData.nodes,
        edges: levelData.edges,
        startNode: levelData.startNode,
        endNode: levelData.endNode,
        steps: [],
        currentStep: -1,
        visitedNodes: new Set(),
        currentNode: null,
        pathNodes: new Set(),
        pathEdges: new Set(),
        relaxedEdge: null,
        neighborNode: null,
        distances: {},
        prevMap: {},
        pqState: [],
        isRunning: false,
        isPaused: false,
        levelComplete: false,
        gameStarted: false,
        showQuiz: false,
        quizAnswered: false,
    }),

    setSteps: (steps) => set({ steps }),

    applyStep: (stepIndex) => {
        const { steps } = get();
        if (stepIndex < 0 || stepIndex >= steps.length) return;
        const step = steps[stepIndex];

        const visitedNodes = new Set(step.visited || step.closedSet || []);
        const pathNodes = step.type === 'done' && step.path
            ? new Set(step.path) : new Set();
        const pathEdges = step.type === 'done' && step.path
            ? new Set(
                step.path.slice(0, -1).map((n, i) => `${n}-${step.path[i + 1]}`)
            )
            : new Set();

        set({
            currentStep: stepIndex,
            visitedNodes,
            currentNode: step.current,
            neighborNode: step.type === 'relax' || step.type === 'skip' ? step.neighbor : null,
            relaxedEdge: step.type === 'relax' ? step.edge : null,
            pathNodes,
            pathEdges,
            distances: step.distances || step.gScores || {},
            prevMap: step.prev || {},
            pqState: step.pq || step.openSet || [],
            levelComplete: step.type === 'done',
        });
    },

    resetVisualization: () => set({
        steps: [],
        currentStep: -1,
        visitedNodes: new Set(),
        currentNode: null,
        pathNodes: new Set(),
        pathEdges: new Set(),
        relaxedEdge: null,
        neighborNode: null,
        distances: {},
        prevMap: {},
        pqState: [],
        isRunning: false,
        isPaused: false,
        levelComplete: false,
        gameStarted: false,
    }),

    setIsRunning: (v) => set({ isRunning: v }),
    setIsPaused: (v) => set({ isPaused: v }),
    setLevelComplete: (v) => set({ levelComplete: v }),
    setGameStarted: (v) => set({ gameStarted: v }),
    setShowQuiz: (v) => set({ showQuiz: v }),
    setQuizAnswered: (v) => set({ quizAnswered: v }),
    incrementScore: (pts) => set(s => ({ score: s.score + pts })),
    setScore: (s) => set({ score: s }),
    setCurrentLevel: (l) => set({ currentLevel: l }),
    setTimeElapsed: (t) => set({ timeElapsed: t }),
    incrementStepCount: () => set(s => ({ stepCount: s.stepCount + 1 })),
    resetStepCount: () => set({ stepCount: 0 }),

    // Custom graph editing
    setIsEditMode: (v) => set({ isEditMode: v }),
    addNode: (node) => set(s => ({ nodes: [...s.nodes, node] })),
    addEdge: (edge) => set(s => ({ edges: [...s.edges, edge] })),
    updateNodePosition: (id, x, y) => set(s => ({
        nodes: s.nodes.map(n => n.id === id ? { ...n, x, y } : n),
    })),
    removeNode: (id) => set(s => ({
        nodes: s.nodes.filter(n => n.id !== id),
        edges: s.edges.filter(e => e.source !== id && e.target !== id),
        startNode: s.startNode === id ? s.nodes[0]?.id || null : s.startNode,
        endNode: s.endNode === id ? s.nodes[s.nodes.length - 1]?.id || null : s.endNode,
    })),
    removeEdge: (id) => set(s => ({ edges: s.edges.filter(e => e.id !== id) })),
    setAddingEdge: (v) => set({ addingEdge: v }),
    updateEdgeWeight: (id, weight) => set(s => ({
        edges: s.edges.map(e => e.id === id ? { ...e, weight } : e),
    })),

    setNodes: (nodes) => set({ nodes }),
    setEdges: (edges) => set({ edges }),
}));
