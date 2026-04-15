import React, { useState } from 'react';
import { LEVELS } from '../data/levels';
import { useGameStore } from '../store/gameStore';

const DIFFICULTY_STARS = (d) => '★'.repeat(d) + '☆'.repeat(5 - d);
const DIFFICULTY_COLORS = ['#00f5ff', '#00ff7f', '#ffd700', '#ff6b35', '#ff4757'];
const ALGO_COLORS = { dijkstra: '#00f5ff', 'bellman-ford': '#a855f7', astar: '#00ff7f' };
const ALGO_LABELS = { dijkstra: 'Dijkstra', 'bellman-ford': 'Bellman-Ford', astar: 'A*' };

export default function LevelSelect({ onSelectLevel }) {
    const store = useGameStore();
    const [hovered, setHovered] = useState(null);

    return (
        <div style={{
            minHeight: '100vh',
            background: 'radial-gradient(ellipse at 20% 50%, #0d1b2a 0%, #030712 60%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '40px 20px',
        }}>
            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: 48 }}>
                <div style={{
                    fontFamily: 'Orbitron',
                    fontSize: '0.75rem',
                    color: '#00f5ff',
                    letterSpacing: '0.3em',
                    marginBottom: 12,
                    opacity: 0.8,
                }}>
                    ◈ PATHFINDER ◈
                </div>
                <h1 style={{
                    fontFamily: 'Orbitron',
                    fontSize: 'clamp(2rem, 5vw, 3.5rem)',
                    fontWeight: 900,
                    background: 'linear-gradient(135deg, #00f5ff, #a855f7)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    letterSpacing: '-0.02em',
                    lineHeight: 1.1,
                    marginBottom: 12,
                }}>
                    Select Mission
                </h1>
                <p style={{ color: '#94a3b8', fontSize: '1rem', maxWidth: 500, margin: '0 auto' }}>
                    Master shortest path algorithms through increasingly complex challenges
                </p>
            </div>

            {/* Level cards */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: 20,
                maxWidth: 1000,
                width: '100%',
            }}>
                {LEVELS.map((level, idx) => {
                    const diffColor = DIFFICULTY_COLORS[level.difficulty - 1];
                    const algoColor = ALGO_COLORS[level.algorithm];
                    const isHovered = hovered === level.id;

                    return (
                        <div
                            key={level.id}
                            onMouseEnter={() => setHovered(level.id)}
                            onMouseLeave={() => setHovered(null)}
                            onClick={() => onSelectLevel(level)}
                            style={{
                                background: isHovered
                                    ? `linear-gradient(135deg, ${algoColor}15, rgba(255,255,255,0.03))`
                                    : 'rgba(17, 24, 39, 0.8)',
                                border: `1px solid ${isHovered ? algoColor + '60' : 'rgba(255,255,255,0.06)'}`,
                                borderRadius: 16,
                                padding: 24,
                                cursor: 'pointer',
                                transition: 'all 0.3s ease',
                                transform: isHovered ? 'translateY(-4px)' : 'translateY(0)',
                                boxShadow: isHovered ? `0 20px 40px ${algoColor}20` : 'none',
                                position: 'relative',
                                overflow: 'hidden',
                            }}
                        >
                            {/* Level number */}
                            <div style={{
                                position: 'absolute',
                                top: 16,
                                right: 20,
                                fontFamily: 'Orbitron',
                                fontSize: '2.5rem',
                                fontWeight: 900,
                                color: `${algoColor}15`,
                                lineHeight: 1,
                            }}>
                                {String(idx + 1).padStart(2, '0')}
                            </div>

                            {/* Algorithm badge */}
                            <div style={{ marginBottom: 12 }}>
                                <span style={{
                                    background: `${algoColor}20`,
                                    border: `1px solid ${algoColor}40`,
                                    color: algoColor,
                                    borderRadius: 100,
                                    padding: '3px 10px',
                                    fontSize: '0.65rem',
                                    fontFamily: 'Orbitron',
                                    fontWeight: 700,
                                    letterSpacing: '0.08em',
                                }}>
                                    {ALGO_LABELS[level.algorithm]}
                                </span>
                            </div>

                            {/* Level name */}
                            <h3 style={{
                                fontFamily: 'Orbitron',
                                fontSize: '1rem',
                                fontWeight: 700,
                                color: '#e2e8f0',
                                marginBottom: 4,
                            }}>
                                {level.name}
                            </h3>
                            <p style={{ color: '#a855f7', fontSize: '0.75rem', fontFamily: 'Inter', marginBottom: 10 }}>
                                {level.subtitle}
                            </p>
                            <p style={{ color: '#94a3b8', fontSize: '0.75rem', lineHeight: 1.5, marginBottom: 16 }}>
                                {level.description}
                            </p>

                            {/* Difficulty */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ color: diffColor, fontSize: '0.85rem', letterSpacing: 2 }}>
                                    {DIFFICULTY_STARS(level.difficulty)}
                                </span>
                                {level.timeLimit > 0 && (
                                    <span style={{ color: '#475569', fontSize: '0.65rem', fontFamily: 'Orbitron' }}>
                                        ⏱ {level.timeLimit}s
                                    </span>
                                )}
                            </div>

                            {/* Challenge */}
                            <div style={{
                                marginTop: 12,
                                padding: '6px 10px',
                                background: 'rgba(0,0,0,0.3)',
                                borderRadius: 6,
                                borderLeft: `3px solid ${algoColor}`,
                            }}>
                                <div style={{ color: '#475569', fontSize: '0.6rem', fontFamily: 'Orbitron', marginBottom: 2 }}>CHALLENGE</div>
                                <div style={{ color: '#94a3b8', fontSize: '0.7rem' }}>{level.challenge}</div>
                            </div>
                        </div>
                    );
                })}

                {/* Custom graph card */}
                <div
                    onClick={() => onSelectLevel(null)}
                    onMouseEnter={() => setHovered('custom')}
                    onMouseLeave={() => setHovered(null)}
                    style={{
                        background: hovered === 'custom'
                            ? 'rgba(168,85,247,0.1)'
                            : 'rgba(17, 24, 39, 0.5)',
                        border: `1px dashed ${hovered === 'custom' ? '#a855f7' : 'rgba(168,85,247,0.3)'}`,
                        borderRadius: 16,
                        padding: 24,
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        transform: hovered === 'custom' ? 'translateY(-4px)' : 'translateY(0)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        textAlign: 'center',
                        minHeight: 200,
                    }}
                >
                    <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>🔨</div>
                    <h3 style={{ fontFamily: 'Orbitron', fontSize: '1rem', color: '#a855f7', marginBottom: 8 }}>
                        Custom Graph
                    </h3>
                    <p style={{ color: '#94a3b8', fontSize: '0.75rem', lineHeight: 1.5 }}>
                        Build your own graph and experiment with any algorithm
                    </p>
                </div>
            </div>

            {/* Score display */}
            <div style={{
                marginTop: 40,
                textAlign: 'center',
                fontFamily: 'Orbitron',
            }}>
                <div style={{ color: '#475569', fontSize: '0.65rem', letterSpacing: '0.1em', marginBottom: 4 }}>TOTAL SCORE</div>
                <div style={{
                    fontSize: '2.5rem',
                    fontWeight: 900,
                    background: 'linear-gradient(135deg, #ffd700, #ff6b35)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                }}>
                    {store.score.toLocaleString()}
                </div>
            </div>
        </div>
    );
}
