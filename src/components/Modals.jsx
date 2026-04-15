import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';

export function QuizModal({ quiz, onClose }) {
    const [selected, setSelected] = useState(null);
    const [answered, setAnswered] = useState(false);
    const store = useGameStore();

    const handleAnswer = (idx) => {
        if (answered) return;
        setSelected(idx);
        setAnswered(true);
        if (idx === quiz.correct) {
            store.incrementScore(500);
        }
    };

    return (
        <div style={{
            position: 'fixed', inset: 0,
            background: 'rgba(3, 7, 18, 0.9)',
            backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000, padding: 20,
        }}>
            <div style={{
                background: '#111827',
                border: '1px solid rgba(168,85,247,0.4)',
                borderRadius: 20,
                padding: 32,
                maxWidth: 540,
                width: '100%',
                boxShadow: '0 0 60px rgba(168,85,247,0.2)',
            }}>
                <div style={{
                    display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24,
                }}>
                    <div style={{
                        width: 40, height: 40, borderRadius: '50%',
                        background: 'rgba(168,85,247,0.2)', border: '2px solid #a855f7',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '1.2rem',
                    }}>🧠</div>
                    <div>
                        <div style={{ color: '#a855f7', fontFamily: 'Orbitron', fontSize: '0.65rem', letterSpacing: '0.1em' }}>
                            KNOWLEDGE CHECK
                        </div>
                        <div style={{ color: '#e2e8f0', fontFamily: 'Orbitron', fontSize: '1rem', fontWeight: 700 }}>
                            Quick Quiz
                        </div>
                    </div>
                </div>

                <p style={{ color: '#e2e8f0', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: 24 }}>
                    {quiz.question}
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
                    {quiz.options.map((opt, i) => {
                        let bg = 'rgba(255,255,255,0.04)';
                        let border = 'rgba(255,255,255,0.1)';
                        let color = '#94a3b8';
                        if (answered) {
                            if (i === quiz.correct) { bg = 'rgba(0,255,127,0.15)'; border = '#00ff7f'; color = '#00ff7f'; }
                            else if (i === selected) { bg = 'rgba(255,71,87,0.15)'; border = '#ff4757'; color = '#ff4757'; }
                        }
                        return (
                            <button
                                key={i}
                                onClick={() => handleAnswer(i)}
                                style={{
                                    padding: '12px 16px',
                                    background: bg,
                                    border: `1px solid ${border}`,
                                    borderRadius: 10,
                                    color,
                                    fontFamily: 'Inter',
                                    fontSize: '0.85rem',
                                    textAlign: 'left',
                                    cursor: answered ? 'default' : 'pointer',
                                    transition: 'all 0.2s',
                                    display: 'flex', gap: 12, alignItems: 'center',
                                }}
                            >
                                <span style={{
                                    width: 24, height: 24, borderRadius: '50%',
                                    background: i === selected && answered
                                        ? (i === quiz.correct ? '#00ff7f' : '#ff4757')
                                        : 'rgba(255,255,255,0.1)',
                                    border: `1px solid ${border}`,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontFamily: 'Orbitron', fontSize: '0.65rem', flexShrink: 0,
                                }}>
                                    {answered && i === quiz.correct ? '✓' : answered && i === selected ? '✗' : String.fromCharCode(65 + i)}
                                </span>
                                {opt}
                            </button>
                        );
                    })}
                </div>

                {answered && (
                    <>
                        <div style={{
                            background: selected === quiz.correct ? 'rgba(0,255,127,0.08)' : 'rgba(255,71,87,0.08)',
                            border: `1px solid ${selected === quiz.correct ? 'rgba(0,255,127,0.3)' : 'rgba(255,71,87,0.3)'}`,
                            borderRadius: 10,
                            padding: '12px 16px',
                            marginBottom: 20,
                        }}>
                            <div style={{ color: selected === quiz.correct ? '#00ff7f' : '#ff4757', fontFamily: 'Orbitron', fontSize: '0.7rem', marginBottom: 6 }}>
                                {selected === quiz.correct ? '✅ CORRECT! +500 pts' : '❌ INCORRECT'}
                            </div>
                            <p style={{ color: '#94a3b8', fontSize: '0.8rem', lineHeight: 1.5 }}>
                                {quiz.explanation}
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="btn btn-primary"
                            style={{ width: '100%', justifyContent: 'center' }}
                        >
                            CONTINUE →
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}

export function CompletionModal({ level, stepsTaken, timeTaken, onNext, onLevelSelect, distances }) {
    const store = useGameStore();
    const pathCost = distances?.[level?.endNode];
    const isOptimal = pathCost !== undefined && pathCost !== Infinity
        && level?.optimalCost !== undefined
        && Math.abs(pathCost - level.optimalCost) < 0.01;

    const baseScore = 1000;
    const efficiencyBonus = isOptimal ? 500 : 0;
    const timeBonus = level?.timeLimit > 0 && timeTaken < level.timeLimit ? Math.round((level.timeLimit - timeTaken) * 5) : 0;
    const multiplier = level?.scoreMultiplier || 1;
    const gained = Math.round((baseScore + efficiencyBonus + timeBonus) * multiplier);

    return (
        <div style={{
            position: 'fixed', inset: 0,
            background: 'rgba(3, 7, 18, 0.92)',
            backdropFilter: 'blur(10px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000, padding: 20,
        }}>
            <div style={{
                background: '#111827',
                border: '1px solid rgba(0,255,127,0.4)',
                borderRadius: 24,
                padding: 40,
                maxWidth: 480,
                width: '100%',
                textAlign: 'center',
                boxShadow: '0 0 80px rgba(0,255,127,0.15)',
            }}>
                {/* Trophy */}
                <div style={{ fontSize: '4rem', marginBottom: 16, lineHeight: 1 }}>🏆</div>

                <div style={{ color: '#00ff7f', fontFamily: 'Orbitron', fontSize: '0.7rem', letterSpacing: '0.2em', marginBottom: 8 }}>
                    MISSION COMPLETE
                </div>
                <h2 style={{
                    fontFamily: 'Orbitron',
                    fontSize: '1.8rem',
                    fontWeight: 900,
                    color: '#e2e8f0',
                    marginBottom: 8,
                }}>
                    {level?.name || 'Level'}
                </h2>

                {/* Stars */}
                <div style={{ fontSize: '2rem', marginBottom: 24, letterSpacing: 4 }}>
                    {pathCost !== Infinity ? (isOptimal ? '★★★' : '★★☆') : '★☆☆'}
                </div>

                {/* Stats */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr 1fr',
                    gap: 12,
                    marginBottom: 24,
                }}>
                    {[
                        { label: 'PATH COST', value: pathCost !== undefined && pathCost !== Infinity ? pathCost.toFixed(0) : '∞', color: '#00f5ff' },
                        { label: 'STEPS', value: stepsTaken, color: '#ffd700' },
                        { label: 'TIME', value: `${timeTaken}s`, color: '#a855f7' },
                    ].map(stat => (
                        <div key={stat.label} style={{
                            background: 'rgba(0,0,0,0.3)',
                            borderRadius: 12,
                            padding: '12px 8px',
                            border: `1px solid ${stat.color}33`,
                        }}>
                            <div style={{ color: '#475569', fontSize: '0.6rem', fontFamily: 'Orbitron', marginBottom: 4 }}>{stat.label}</div>
                            <div style={{ color: stat.color, fontFamily: 'Orbitron', fontSize: '1.2rem', fontWeight: 700 }}>{stat.value}</div>
                        </div>
                    ))}
                </div>

                {/* Score */}
                <div style={{
                    background: 'rgba(0,255,127,0.08)',
                    border: '1px solid rgba(0,255,127,0.3)',
                    borderRadius: 12,
                    padding: '16px',
                    marginBottom: 24,
                }}>
                    <div style={{ color: '#475569', fontSize: '0.65rem', fontFamily: 'Orbitron', marginBottom: 4 }}>SCORE EARNED</div>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginBottom: 8 }}>
                        {[
                            { label: 'Base', value: baseScore },
                            { label: 'Optimal', value: efficiencyBonus },
                            { label: 'Speed', value: timeBonus },
                            { label: '×' + multiplier, value: null, isMultiplier: true },
                        ].map(item => (
                            <div key={item.label} style={{ textAlign: 'center' }}>
                                <div style={{ color: '#94a3b8', fontSize: '0.6rem', fontFamily: 'Orbitron' }}>{item.label}</div>
                                <div style={{ color: item.isMultiplier ? '#a855f7' : '#e2e8f0', fontFamily: 'JetBrains Mono', fontSize: '0.8rem' }}>
                                    {item.isMultiplier ? '' : '+' + item.value}
                                </div>
                            </div>
                        ))}
                    </div>
                    <div style={{
                        fontFamily: 'Orbitron', fontSize: '2rem', fontWeight: 900,
                        background: 'linear-gradient(135deg, #ffd700, #ff6b35)',
                        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                    }}>
                        +{gained.toLocaleString()}
                    </div>
                </div>

                {isOptimal && (
                    <div style={{
                        background: 'rgba(0,255,127,0.08)',
                        border: '1px solid rgba(0,255,127,0.3)',
                        borderRadius: 8, padding: '8px', marginBottom: 16,
                        color: '#00ff7f', fontSize: '0.75rem', fontFamily: 'Inter',
                    }}>
                        ✨ Optimal path found!
                    </div>
                )}

                <div style={{ display: 'flex', gap: 10 }}>
                    <button onClick={onLevelSelect} className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
                        MISSIONS
                    </button>
                    {onNext && (
                        <button onClick={onNext} className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                            NEXT LEVEL →
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
