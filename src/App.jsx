import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useGameStore } from './store/gameStore';
import GraphCanvas from './components/GraphCanvas';
import ControlPanel from './components/ControlPanel';
import LearnPanel from './components/LearnPanel';
import LevelSelect from './components/LevelSelect';
import { QuizModal, CompletionModal } from './components/Modals';
import { LEVELS } from './data/levels';

// Sound effects using Web Audio API
function playBeep(freq = 440, type = 'sine', duration = 0.1, vol = 0.1) {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(vol, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.start();
        osc.stop(ctx.currentTime + duration);
    } catch (_) { }
}

function Header({ mode, onModeToggle, onLevelSelect, level, score }) {
    return (
        <header style={{
            height: 56,
            background: 'rgba(11, 17, 32, 0.95)',
            borderBottom: '1px solid rgba(0, 245, 255, 0.1)',
            backdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'center',
            padding: '0 20px',
            gap: 16,
            position: 'sticky',
            top: 0,
            zIndex: 100,
        }}>
            {/* Logo */}
            <button
                onClick={onLevelSelect}
                style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: 8,
                }}
            >
                <div style={{
                    width: 32, height: 32, borderRadius: 8,
                    background: 'linear-gradient(135deg, #00f5ff, #a855f7)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1rem',
                }}>
                    🔮
                </div>
                <span style={{
                    fontFamily: 'Orbitron', fontSize: '1rem', fontWeight: 800,
                    background: 'linear-gradient(135deg, #00f5ff, #a855f7)',
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                }}>
                    PathFinder
                </span>
            </button>

            {level && (
                <>
                    <div style={{ color: 'rgba(255,255,255,0.15)', margin: '0 4px' }}>|</div>
                    <span style={{ color: '#94a3b8', fontFamily: 'Orbitron', fontSize: '0.7rem' }}>
                        {level.name}
                    </span>
                </>
            )}

            <div style={{ flex: 1 }} />

            {/* Score */}
            <div style={{
                display: 'flex', alignItems: 'center', gap: 6,
                background: 'rgba(255,215,0,0.1)', border: '1px solid rgba(255,215,0,0.3)',
                borderRadius: 8, padding: '4px 12px',
            }}>
                <span style={{ color: '#ffd700', fontSize: '0.7rem' }}>⭐</span>
                <span style={{ color: '#ffd700', fontFamily: 'Orbitron', fontSize: '0.8rem', fontWeight: 700 }}>
                    {score.toLocaleString()}
                </span>
            </div>

            {/* Mode toggle */}
            <div style={{
                display: 'flex', gap: 0,
                background: 'rgba(0,0,0,0.4)', borderRadius: 8,
                border: '1px solid rgba(255,255,255,0.08)',
                overflow: 'hidden',
            }}>
                {['play', 'learn'].map(m => (
                    <button
                        key={m}
                        onClick={() => onModeToggle(m)}
                        style={{
                            padding: '6px 14px',
                            background: mode === m ? 'rgba(0,245,255,0.2)' : 'transparent',
                            border: 'none',
                            color: mode === m ? '#00f5ff' : '#94a3b8',
                            fontFamily: 'Orbitron', fontSize: '0.65rem', fontWeight: 600,
                            cursor: 'pointer', letterSpacing: '0.05em',
                            transition: 'all 0.2s',
                        }}
                    >
                        {m === 'play' ? '🎮 PLAY' : '📖 LEARN'}
                    </button>
                ))}
            </div>

            {/* Level select button */}
            <button
                onClick={onLevelSelect}
                className="btn btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.65rem' }}
            >
                MISSIONS
            </button>
        </header>
    );
}

function Timer({ active, onTick }) {
    const [time, setTime] = useState(0);
    const intervalRef = useRef(null);

    useEffect(() => {
        if (active) {
            setTime(0);
            intervalRef.current = setInterval(() => {
                setTime(t => {
                    onTick && onTick(t + 1);
                    return t + 1;
                });
            }, 1000);
        } else {
            clearInterval(intervalRef.current);
        }
        return () => clearInterval(intervalRef.current);
    }, [active]);

    const mm = String(Math.floor(time / 60)).padStart(2, '0');
    const ss = String(time % 60).padStart(2, '0');

    return (
        <div style={{
            fontFamily: 'Orbitron', fontSize: '1.2rem', fontWeight: 700,
            color: time > 120 ? '#ff4757' : '#00f5ff',
            background: 'rgba(0,0,0,0.4)',
            border: `1px solid ${time > 120 ? 'rgba(255,71,87,0.3)' : 'rgba(0,245,255,0.2)'}`,
            borderRadius: 8, padding: '6px 16px',
            transition: 'color 0.3s, border-color 0.3s',
        }}>
            {mm}:{ss}
        </div>
    );
}

function NodeInfoBar({ nodes, startNode, endNode, distances }) {
    const distToEnd = distances?.[endNode];
    const distStr = distToEnd === undefined ? '—'
        : distToEnd === Infinity ? '∞'
            : typeof distToEnd === 'number' ? distToEnd.toFixed(2).replace('.00', '')
                : String(distToEnd);

    return (
        <div style={{
            display: 'flex', gap: 10, alignItems: 'center',
            padding: '6px 12px',
            background: 'rgba(11, 17, 32, 0.9)',
            borderBottom: '1px solid rgba(255,255,255,0.05)',
            fontSize: '0.7rem', fontFamily: 'JetBrains Mono',
            flexWrap: 'wrap',
        }}>
            <span style={{ color: '#475569' }}>Nodes: <span style={{ color: '#94a3b8' }}>{nodes.length}</span></span>
            <span style={{ color: '#475569' }}>|</span>
            <span style={{ color: '#475569' }}>Start: <span style={{ color: '#00f5ff', fontWeight: 700 }}>{startNode}</span></span>
            <span style={{ color: '#475569' }}>→ End: <span style={{ color: '#a855f7', fontWeight: 700 }}>{endNode}</span></span>
            {distToEnd !== undefined && (
                <>
                    <span style={{ color: '#475569' }}>|</span>
                    <span style={{ color: '#475569' }}>
                        Best dist: <span style={{ color: distToEnd !== Infinity ? '#00ff7f' : '#ff4757', fontWeight: 700 }}>
                            {distStr}
                        </span>
                    </span>
                </>
            )}
            <div style={{ flex: 1 }} />
            <span style={{ color: '#475569', fontSize: '0.65rem' }}>
                Click nodes to set Start/End • Run algorithm to visualize
            </span>
        </div>
    );
}

export default function App() {
    const store = useGameStore();
    const {
        mode, score, nodes, edges, startNode, endNode,
        distances, gameStarted, levelComplete, stepCount,
        isEditMode, selectedAlgorithm,
    } = store;

    const [screen, setScreen] = useState('levelSelect'); // 'levelSelect' | 'game'
    const [currentLevel, setCurrentLevel] = useState(null);
    const [showQuiz, setShowQuiz] = useState(false);
    const [showCompletion, setShowCompletion] = useState(false);
    const [timeElapsed, setTimeElapsed] = useState(0);
    const [clickMode, setClickMode] = useState('start'); // 'start' | 'end'
    const completionShownRef = useRef(false);

    // Handle level completion
    useEffect(() => {
        if (levelComplete && !completionShownRef.current) {
            completionShownRef.current = true;
            playBeep(880, 'sine', 0.3, 0.15);
            setTimeout(() => playBeep(1100, 'sine', 0.2, 0.12), 200);
            setTimeout(() => playBeep(1320, 'sine', 0.4, 0.15), 400);
            // Award score
            const baseScore = 1000;
            const lvl = currentLevel;
            const multiplier = lvl?.scoreMultiplier || 1;
            const bonus = Math.round(baseScore * multiplier);
            store.incrementScore(bonus);
            setTimeout(() => {
                if (currentLevel?.quiz) {
                    setShowQuiz(true);
                } else {
                    setShowCompletion(true);
                }
            }, 800);
        }
        if (!levelComplete) {
            completionShownRef.current = false;
        }
    }, [levelComplete]);

    const handleSelectLevel = useCallback((level) => {
        if (!level) {
            // Custom graph mode
            store.resetVisualization();
            store.setIsEditMode(true);
            setCurrentLevel(null);
            setScreen('game');
            return;
        }
        store.loadLevel(level);
        store.setAlgorithm(level.algorithm);
        store.setIsEditMode(false);
        setCurrentLevel(level);
        setScreen('game');
        setShowQuiz(false);
        setShowCompletion(false);
        completionShownRef.current = false;
    }, [store]);

    const handleNodeClick = useCallback((node) => {
        if (levelComplete || gameStarted) return;
        if (clickMode === 'start') {
            if (node.id !== endNode) {
                store.setStartNode(node.id);
                setClickMode('end');
                playBeep(440, 'sine', 0.05);
            }
        } else {
            if (node.id !== startNode) {
                store.setEndNode(node.id);
                setClickMode('start');
                playBeep(550, 'sine', 0.05);
            }
        }
    }, [clickMode, startNode, endNode, levelComplete, gameStarted, store]);

    const handleNextLevel = useCallback(() => {
        if (!currentLevel) return;
        const nextIdx = currentLevel.id + 1;
        if (nextIdx < LEVELS.length) {
            handleSelectLevel(LEVELS[nextIdx]);
        } else {
            setScreen('levelSelect');
        }
        setShowCompletion(false);
        setShowQuiz(false);
    }, [currentLevel, handleSelectLevel]);

    const handleQuizClose = useCallback(() => {
        setShowQuiz(false);
        setShowCompletion(true);
    }, []);

    if (screen === 'levelSelect') {
        return (
            <>
                <div className="scanline-overlay" />
                <LevelSelect onSelectLevel={handleSelectLevel} />
            </>
        );
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
            <div className="scanline-overlay" />

            <Header
                mode={mode}
                onModeToggle={store.setMode}
                onLevelSelect={() => setScreen('levelSelect')}
                level={currentLevel}
                score={score}
            />

            <NodeInfoBar
                nodes={nodes}
                startNode={startNode}
                endNode={endNode}
                distances={distances}
            />

            {/* Main game layout */}
            <div style={{
                flex: 1,
                display: 'grid',
                gridTemplateColumns: mode === 'learn' ? '1fr 300px 280px' : '1fr 300px',
                gap: 0,
                overflow: 'hidden',
                minHeight: 0,
            }}>
                {/* Graph canvas */}
                <div style={{ padding: 16, overflow: 'hidden' }}>
                    {/* Canvas toolbar */}
                    <div style={{
                        display: 'flex', gap: 8, marginBottom: 10, alignItems: 'center',
                    }}>
                        {/* Click mode toggle */}
                        {!isEditMode && (
                            <div style={{
                                display: 'flex', gap: 0,
                                background: 'rgba(0,0,0,0.4)', borderRadius: 6,
                                border: '1px solid rgba(255,255,255,0.08)',
                                overflow: 'hidden',
                            }}>
                                {[
                                    { id: 'start', label: 'Set Start', color: '#00f5ff' },
                                    { id: 'end', label: 'Set End', color: '#a855f7' },
                                ].map(m => (
                                    <button
                                        key={m.id}
                                        onClick={() => setClickMode(m.id)}
                                        style={{
                                            padding: '5px 12px',
                                            background: clickMode === m.id ? `${m.color}20` : 'transparent',
                                            border: 'none',
                                            color: clickMode === m.id ? m.color : '#94a3b8',
                                            fontFamily: 'Orbitron', fontSize: '0.6rem',
                                            cursor: 'pointer', transition: 'all 0.2s',
                                        }}
                                    >
                                        {m.label}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Edit mode toggle */}
                        <button
                            onClick={() => store.setIsEditMode(!isEditMode)}
                            className="btn"
                            style={{
                                padding: '5px 12px',
                                background: isEditMode ? 'rgba(168,85,247,0.2)' : 'transparent',
                                border: `1px solid ${isEditMode ? '#a855f7' : 'rgba(255,255,255,0.1)'}`,
                                color: isEditMode ? '#a855f7' : '#94a3b8',
                                fontSize: '0.6rem',
                            }}
                        >
                            {isEditMode ? '✏️ EDITING' : '✏️ EDIT GRAPH'}
                        </button>

                        <div style={{ flex: 1 }} />

                        {/* Timer */}
                        <Timer
                            active={gameStarted && !levelComplete}
                            onTick={setTimeElapsed}
                        />

                        {/* Step count */}
                        <div style={{
                            fontFamily: 'Orbitron', fontSize: '0.75rem', color: '#ffd700',
                            background: 'rgba(255,215,0,0.1)', border: '1px solid rgba(255,215,0,0.2)',
                            borderRadius: 8, padding: '6px 12px',
                        }}>
                            {stepCount} steps
                        </div>
                    </div>

                    {/* Canvas */}
                    <div style={{ height: 'calc(100% - 48px)' }}>
                        <GraphCanvas onNodeClick={handleNodeClick} />
                    </div>
                </div>

                {/* Control panel (right) */}
                <div style={{
                    borderLeft: '1px solid rgba(255,255,255,0.05)',
                    padding: 12,
                    overflowY: 'auto',
                    background: 'rgba(11, 17, 32, 0.6)',
                }}>
                    <ControlPanel allowedAlgorithms={currentLevel?.allowedAlgorithms} />
                </div>

                {/* Learn panel (far right, learn mode only) */}
                {mode === 'learn' && (
                    <div style={{
                        borderLeft: '1px solid rgba(255,255,255,0.05)',
                        padding: 12,
                        overflowY: 'auto',
                        background: 'rgba(9, 14, 28, 0.8)',
                    }}>
                        <LearnPanel />
                    </div>
                )}
            </div>

            {/* Level hint */}
            {currentLevel?.hint && !gameStarted && (
                <div style={{
                    position: 'fixed', bottom: 20, left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'rgba(17,24,39,0.95)',
                    border: '1px solid rgba(255,215,0,0.3)',
                    borderRadius: 12, padding: '10px 20px',
                    color: '#ffd700', fontFamily: 'Inter', fontSize: '0.8rem',
                    zIndex: 50, maxWidth: 500, textAlign: 'center',
                    backdropFilter: 'blur(8px)',
                }}>
                    💡 {currentLevel.hint}
                </div>
            )}

            {/* Modals */}
            {showQuiz && currentLevel?.quiz && (
                <QuizModal quiz={currentLevel.quiz} onClose={handleQuizClose} />
            )}
            {showCompletion && (
                <CompletionModal
                    level={currentLevel}
                    stepsTaken={stepCount}
                    timeTaken={timeElapsed}
                    onNext={currentLevel && currentLevel.id < LEVELS.length - 1 ? handleNextLevel : null}
                    onLevelSelect={() => { setShowCompletion(false); setScreen('levelSelect'); }}
                    distances={distances}
                />
            )}
        </div>
    );
}
