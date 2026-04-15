import React, { useEffect, useRef, useCallback } from 'react';
import { useGameStore } from '../store/gameStore';
import { dijkstraSteps, dijkstraCode, dijkstraInfo } from '../algorithms/dijkstra';
import { bellmanFordSteps, bellmanFordCode, bellmanFordInfo } from '../algorithms/bellmanFord';
import { aStarSteps, aStarCode, aStarInfo } from '../algorithms/aStar';

const ALGO_MAP = {
    dijkstra: { run: dijkstraSteps, code: dijkstraCode, info: dijkstraInfo },
    'bellman-ford': { run: bellmanFordSteps, code: bellmanFordCode, info: bellmanFordInfo },
    astar: { run: aStarSteps, code: aStarCode, info: aStarInfo },
};

function AlgorithmSelector({ selected, onSelect, allowed }) {
    const algos = ['dijkstra', 'bellman-ford', 'astar'];
    const labels = { dijkstra: 'Dijkstra', 'bellman-ford': 'Bellman-Ford', astar: 'A*' };
    const colors = { dijkstra: '#00f5ff', 'bellman-ford': '#a855f7', astar: '#00ff7f' };
    const disabled = id => allowed && !allowed.includes(id);

    return (
        <div style={{ display: 'flex', gap: 6 }}>
            {algos.map(id => (
                <button
                    key={id}
                    onClick={() => !disabled(id) && onSelect(id)}
                    className="btn"
                    style={{
                        flex: 1,
                        padding: '8px 6px',
                        fontSize: '0.65rem',
                        background: selected === id ? `${colors[id]}22` : 'transparent',
                        border: `1px solid ${selected === id ? colors[id] : 'rgba(255,255,255,0.1)'}`,
                        color: disabled(id) ? '#475569' : selected === id ? colors[id] : '#94a3b8',
                        cursor: disabled(id) ? 'not-allowed' : 'pointer',
                        opacity: disabled(id) ? 0.5 : 1,
                        transition: 'all 0.2s',
                        boxShadow: selected === id ? `0 0 12px ${colors[id]}44` : 'none',
                    }}
                >
                    {labels[id]}
                </button>
            ))}
        </div>
    );
}

function SpeedControl({ speed, onChange }) {
    const speeds = [
        { label: '0.5×', value: 1200 },
        { label: '1×', value: 600 },
        { label: '2×', value: 300 },
        { label: '4×', value: 100 },
    ];
    return (
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            <span style={{ color: '#94a3b8', fontSize: '0.7rem', marginRight: 4, fontFamily: 'Orbitron' }}>SPEED</span>
            {speeds.map(s => (
                <button
                    key={s.value}
                    onClick={() => onChange(s.value)}
                    style={{
                        padding: '4px 8px',
                        borderRadius: 4,
                        border: `1px solid ${speed === s.value ? '#00f5ff' : 'rgba(255,255,255,0.1)'}`,
                        background: speed === s.value ? 'rgba(0,245,255,0.15)' : 'transparent',
                        color: speed === s.value ? '#00f5ff' : '#94a3b8',
                        fontSize: '0.7rem',
                        fontFamily: 'Orbitron',
                        cursor: 'pointer',
                    }}
                >
                    {s.label}
                </button>
            ))}
        </div>
    );
}

export default function ControlPanel({ allowedAlgorithms }) {
    const store = useGameStore();
    const {
        selectedAlgorithm, nodes, edges, startNode, endNode,
        isRunning, isPaused, steps, currentStep, animationSpeed,
        levelComplete,
    } = store;

    const timerRef = useRef(null);
    const stepRef = useRef(currentStep);
    stepRef.current = currentStep;

    const algoConfig = ALGO_MAP[selectedAlgorithm] || ALGO_MAP.dijkstra;
    const info = algoConfig.info;

    const runAlgorithm = useCallback(() => {
        const s = algoConfig.run(nodes, edges, startNode, endNode);
        store.setSteps(s);
        store.applyStep(0);
        store.setIsRunning(true);
        store.setIsPaused(false);
        store.setGameStarted(true);
    }, [algoConfig, nodes, edges, startNode, endNode, store]);

    // Auto advance steps
    useEffect(() => {
        if (!isRunning || isPaused) {
            clearInterval(timerRef.current);
            return;
        }
        timerRef.current = setInterval(() => {
            const next = stepRef.current + 1;
            if (next >= steps.length) {
                clearInterval(timerRef.current);
                store.setIsRunning(false);
                return;
            }
            store.applyStep(next);
            store.incrementStepCount();
        }, animationSpeed);

        return () => clearInterval(timerRef.current);
    }, [isRunning, isPaused, animationSpeed, steps.length, store]);

    const handleStepForward = () => {
        const next = currentStep + 1;
        if (next < steps.length) {
            store.applyStep(next);
            store.incrementStepCount();
        }
    };

    const handleStepBack = () => {
        const prev = currentStep - 1;
        if (prev >= 0) store.applyStep(prev);
    };

    const handlePause = () => store.setIsPaused(!isPaused);
    const handleReset = () => { store.resetVisualization(); store.resetStepCount(); };

    const progress = steps.length > 0 ? ((currentStep + 1) / steps.length) * 100 : 0;
    const currentStepData = steps[currentStep] || null;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, height: '100%' }}>

            {/* Algorithm selector */}
            <div className="card" style={{ padding: 12 }}>
                <div style={{ color: '#475569', fontSize: '0.65rem', fontFamily: 'Orbitron', marginBottom: 8, letterSpacing: '0.08em' }}>
                    ALGORITHM
                </div>
                <AlgorithmSelector
                    selected={selectedAlgorithm}
                    onSelect={store.setAlgorithm}
                    allowed={allowedAlgorithms}
                />
            </div>

            {/* Algorithm info */}
            <div className="card" style={{ padding: 12, borderColor: `${info.color}33` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span style={{ color: info.color, fontFamily: 'Orbitron', fontSize: '0.7rem', fontWeight: 700 }}>
                        {info.shortName}
                    </span>
                    <span style={{
                        background: `${info.color}22`, border: `1px solid ${info.color}44`,
                        color: info.color, borderRadius: 4, padding: '2px 8px',
                        fontFamily: 'JetBrains Mono', fontSize: '0.65rem',
                    }}>
                        {info.timeComplexity}
                    </span>
                </div>
                <p style={{ color: '#94a3b8', fontSize: '0.7rem', lineHeight: 1.5, marginBottom: 6 }}>
                    {info.description}
                </p>
                <div style={{ color: '#475569', fontSize: '0.65rem', fontFamily: 'Orbitron' }}>
                    ⚡ {info.supports}
                </div>
            </div>

            {/* Controls */}
            <div className="card" style={{ padding: 12 }}>
                <div style={{ color: '#475569', fontSize: '0.65rem', fontFamily: 'Orbitron', marginBottom: 10, letterSpacing: '0.08em' }}>
                    CONTROLS
                </div>

                {/* Run button */}
                <button
                    className="btn btn-primary"
                    onClick={runAlgorithm}
                    disabled={isRunning && !isPaused}
                    style={{
                        width: '100%', justifyContent: 'center', marginBottom: 8,
                        opacity: (isRunning && !isPaused) ? 0.5 : 1,
                    }}
                >
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                        <path d="M4 2l10 6-10 6V2z" />
                    </svg>
                    {isRunning ? 'RUNNING...' : 'RUN ALGORITHM'}
                </button>

                {/* Step controls */}
                <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                    <button
                        className="btn btn-secondary"
                        onClick={handleStepBack}
                        disabled={currentStep <= 0}
                        style={{ flex: 1, justifyContent: 'center', fontSize: '0.7rem', padding: '8px' }}
                    >
                        ◀◀
                    </button>
                    <button
                        className="btn btn-secondary"
                        onClick={handlePause}
                        disabled={!isRunning}
                        style={{ flex: 1, justifyContent: 'center', fontSize: '0.7rem', padding: '8px' }}
                    >
                        {isPaused ? '▶' : '⏸'}
                    </button>
                    <button
                        className="btn btn-secondary"
                        onClick={handleStepForward}
                        disabled={currentStep >= steps.length - 1}
                        style={{ flex: 1, justifyContent: 'center', fontSize: '0.7rem', padding: '8px' }}
                    >
                        ▶▶
                    </button>
                    <button
                        className="btn btn-danger"
                        onClick={handleReset}
                        style={{ flex: 1, justifyContent: 'center', fontSize: '0.7rem', padding: '8px' }}
                    >
                        ↺
                    </button>
                </div>

                {/* Progress */}
                {steps.length > 0 && (
                    <div style={{ marginBottom: 8 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                            <span style={{ color: '#94a3b8', fontSize: '0.65rem', fontFamily: 'JetBrains Mono' }}>
                                Step {Math.max(0, currentStep + 1)} / {steps.length}
                            </span>
                            <span style={{ color: '#94a3b8', fontSize: '0.65rem', fontFamily: 'JetBrains Mono' }}>
                                {progress.toFixed(0)}%
                            </span>
                        </div>
                        <div className="progress-bar">
                            <div className="progress-fill" style={{ width: `${progress}%` }} />
                        </div>
                    </div>
                )}

                <SpeedControl speed={animationSpeed} onChange={store.setAnimationSpeed} />
            </div>

            {/* Step description */}
            {currentStepData && (
                <div className="card" style={{
                    padding: 12,
                    background: 'rgba(0,245,255,0.04)',
                    borderColor: 'rgba(0,245,255,0.2)',
                    flexShrink: 0,
                }}>
                    <div style={{ color: '#475569', fontSize: '0.65rem', fontFamily: 'Orbitron', marginBottom: 6 }}>
                        CURRENT STEP
                    </div>
                    <div style={{
                        color: '#e2e8f0', fontSize: '0.75rem', lineHeight: 1.5,
                        fontFamily: 'JetBrains Mono',
                    }}>
                        {currentStepData.description}
                    </div>
                    {currentStepData.type && (
                        <div style={{ marginTop: 6 }}>
                            <span className={`badge badge-${currentStepData.type === 'done' ? 'green'
                                    : currentStepData.type === 'relax' ? 'yellow'
                                        : currentStepData.type === 'visit' ? 'cyan'
                                            : currentStepData.type === 'skip' ? 'red'
                                                : 'purple'
                                }`} style={{ fontSize: '0.6rem' }}>
                                {currentStepData.type.toUpperCase()}
                            </span>
                        </div>
                    )}
                </div>
            )}

            {/* Color legend */}
            <div className="card" style={{ padding: 12 }}>
                <div style={{ color: '#475569', fontSize: '0.65rem', fontFamily: 'Orbitron', marginBottom: 8 }}>LEGEND</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {[
                        { color: '#475569', label: 'Unvisited' },
                        { color: '#00f5ff', label: 'Start Node' },
                        { color: '#a855f7', label: 'End Node' },
                        { color: '#ffd700', label: 'Visiting (Current)' },
                        { color: '#00ff7f', label: 'Neighbor / Path' },
                        { color: '#4d6080', label: 'Visited' },
                    ].map(item => (
                        <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{
                                width: 10, height: 10, borderRadius: '50%',
                                background: item.color, flexShrink: 0,
                                boxShadow: `0 0 6px ${item.color}`,
                            }} />
                            <span style={{ color: '#94a3b8', fontSize: '0.65rem', fontFamily: 'Inter' }}>{item.label}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
