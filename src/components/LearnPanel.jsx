import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { dijkstraCode, dijkstraInfo } from '../algorithms/dijkstra';
import { bellmanFordCode, bellmanFordInfo } from '../algorithms/bellmanFord';
import { aStarCode, aStarInfo } from '../algorithms/aStar';

const CODE_MAP = {
    dijkstra: dijkstraCode,
    'bellman-ford': bellmanFordCode,
    astar: aStarCode,
};
const INFO_MAP = {
    dijkstra: dijkstraInfo,
    'bellman-ford': bellmanFordInfo,
    astar: aStarInfo,
};

function PseudoCode({ code, activeLine, color }) {
    return (
        <div style={{
            background: '#0a0f1a',
            border: `1px solid ${color}33`,
            borderRadius: 8,
            padding: '10px 0',
            fontFamily: 'JetBrains Mono',
            fontSize: '0.72rem',
            lineHeight: 1.7,
            overflow: 'hidden',
        }}>
            {code.map((line, i) => (
                <div
                    key={i}
                    style={{
                        padding: '2px 14px',
                        background: i === activeLine ? `${color}22` : 'transparent',
                        borderLeft: i === activeLine ? `3px solid ${color}` : '3px solid transparent',
                        color: i === activeLine ? '#ffffff' : line.trim() === '' ? 'transparent' : '#94a3b8',
                        transition: 'all 0.2s',
                    }}
                >
                    <span style={{ color: '#475569', marginRight: 8, userSelect: 'none' }}>{(i + 1).toString().padStart(2, ' ')}</span>
                    {line || ' '}
                </div>
            ))}
        </div>
    );
}

function DistanceTable({ distances, nodes }) {
    const sorted = [...nodes].sort((a, b) => {
        const da = distances[a.id];
        const db = distances[b.id];
        if (da === undefined || da === Infinity) return 1;
        if (db === undefined || db === Infinity) return -1;
        return da - db;
    });

    return (
        <div style={{
            background: '#0a0f1a',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: 8,
            overflow: 'hidden',
        }}>
            <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                background: 'rgba(0,245,255,0.06)',
                padding: '6px 12px',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
            }}>
                <span style={{ color: '#00f5ff', fontSize: '0.65rem', fontFamily: 'Orbitron' }}>NODE</span>
                <span style={{ color: '#00f5ff', fontSize: '0.65rem', fontFamily: 'Orbitron', textAlign: 'right' }}>DISTANCE</span>
            </div>
            {sorted.map(node => {
                const d = distances[node.id];
                const dStr = d === undefined ? '–' : d === Infinity ? '∞' : typeof d === 'number' ? d.toFixed(2).replace('.00', '') : String(d);
                const isFinite = d !== undefined && d !== Infinity;
                return (
                    <div key={node.id} style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        padding: '5px 12px',
                        borderBottom: '1px solid rgba(255,255,255,0.04)',
                    }}>
                        <span style={{ color: '#94a3b8', fontSize: '0.7rem', fontFamily: 'JetBrains Mono' }}>{node.id}</span>
                        <span style={{
                            color: isFinite ? '#00ff7f' : '#475569',
                            fontSize: '0.7rem', fontFamily: 'JetBrains Mono',
                            textAlign: 'right', fontWeight: isFinite ? 600 : 400,
                        }}>
                            {dStr}
                        </span>
                    </div>
                );
            })}
        </div>
    );
}

function PQViewer({ pq, label = 'Priority Queue' }) {
    if (!pq || pq.length === 0) return (
        <div style={{
            padding: '8px 12px',
            background: '#0a0f1a',
            borderRadius: 8,
            border: '1px solid rgba(255,255,255,0.06)',
            color: '#475569',
            fontSize: '0.7rem',
            fontFamily: 'JetBrains Mono',
            textAlign: 'center',
        }}>
            {label} empty
        </div>
    );

    const sorted = typeof pq[0] === 'string'
        ? pq.map(id => ({ id, dist: 0 }))
        : [...pq].sort((a, b) => (a.dist || a.f || 0) - (b.dist || b.f || 0));

    return (
        <div style={{
            background: '#0a0f1a',
            border: '1px solid rgba(255,215,0,0.2)',
            borderRadius: 8,
            overflow: 'hidden',
        }}>
            <div style={{
                padding: '6px 12px',
                background: 'rgba(255,215,0,0.06)',
                borderBottom: '1px solid rgba(255,215,0,0.1)',
                color: '#ffd700',
                fontSize: '0.65rem',
                fontFamily: 'Orbitron',
            }}>
                {label} ({pq.length} items)
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: '8px 10px' }}>
                {sorted.slice(0, 12).map((item, i) => (
                    <div key={i} style={{
                        background: i === 0 ? 'rgba(255,215,0,0.2)' : 'rgba(255,255,255,0.05)',
                        border: `1px solid ${i === 0 ? 'rgba(255,215,0,0.5)' : 'rgba(255,255,255,0.1)'}`,
                        borderRadius: 6,
                        padding: '3px 8px',
                        fontSize: '0.65rem',
                        fontFamily: 'JetBrains Mono',
                        color: i === 0 ? '#ffd700' : '#94a3b8',
                    }}>
                        {item.id || item}
                        {item.dist !== undefined && item.dist !== Infinity && (
                            <span style={{ color: '#475569', marginLeft: 3 }}>:{item.dist}</span>
                        )}
                    </div>
                ))}
                {pq.length > 12 && (
                    <span style={{ color: '#475569', fontSize: '0.65rem', fontFamily: 'JetBrains Mono', alignSelf: 'center' }}>
                        +{pq.length - 12} more
                    </span>
                )}
            </div>
        </div>
    );
}

export default function LearnPanel() {
    const store = useGameStore();
    const { selectedAlgorithm, steps, currentStep, nodes, distances, pqState } = store;
    const [activeTab, setActiveTab] = useState('code');

    const code = CODE_MAP[selectedAlgorithm] || dijkstraCode;
    const info = INFO_MAP[selectedAlgorithm] || dijkstraInfo;
    const stepData = steps[currentStep] || null;
    const activeLine = stepData?.pseudoCodeLine ?? -1;

    const tabs = [
        { id: 'code', label: 'Pseudo Code' },
        { id: 'state', label: 'State' },
        { id: 'info', label: 'About' },
    ];

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 10 }}>
            {/* Tabs */}
            <div style={{ display: 'flex', gap: 4, background: 'rgba(255,255,255,0.04)', borderRadius: 8, padding: 4 }}>
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        style={{
                            flex: 1,
                            padding: '6px 8px',
                            borderRadius: 6,
                            border: 'none',
                            background: activeTab === tab.id ? info.color + '22' : 'transparent',
                            color: activeTab === tab.id ? info.color : '#94a3b8',
                            fontFamily: 'Orbitron',
                            fontSize: '0.62rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            letterSpacing: '0.05em',
                        }}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {activeTab === 'code' && (
                    <>
                        <div style={{ color: '#475569', fontSize: '0.65rem', fontFamily: 'Orbitron' }}>
                            PSEUDOCODE — highlighted line is executing
                        </div>
                        <PseudoCode code={code} activeLine={activeLine} color={info.color} />
                    </>
                )}

                {activeTab === 'state' && (
                    <>
                        <div style={{ color: '#475569', fontSize: '0.65rem', fontFamily: 'Orbitron' }}>DISTANCE TABLE</div>
                        <DistanceTable distances={distances} nodes={nodes} />

                        <div style={{ color: '#475569', fontSize: '0.65rem', fontFamily: 'Orbitron', marginTop: 4 }}>
                            {selectedAlgorithm === 'astar' ? 'OPEN SET' : 'PRIORITY QUEUE'}
                        </div>
                        <PQViewer
                            pq={pqState}
                            label={selectedAlgorithm === 'astar' ? 'Open Set' : 'Priority Queue'}
                        />

                        {stepData && (
                            <div style={{
                                background: '#0a0f1a',
                                border: '1px solid rgba(0,245,255,0.15)',
                                borderRadius: 8,
                                padding: '10px 12px',
                            }}>
                                <div style={{ color: '#475569', fontSize: '0.65rem', fontFamily: 'Orbitron', marginBottom: 6 }}>
                                    STEP DETAILS
                                </div>
                                <div style={{ color: '#94a3b8', fontSize: '0.7rem', fontFamily: 'JetBrains Mono', lineHeight: 1.6 }}>
                                    {stepData.description}
                                </div>
                            </div>
                        )}
                    </>
                )}

                {activeTab === 'info' && (
                    <>
                        <div className="card" style={{ borderColor: `${info.color}33` }}>
                            <div style={{ color: info.color, fontFamily: 'Orbitron', fontSize: '0.75rem', fontWeight: 700, marginBottom: 8 }}>
                                {info.name}
                            </div>
                            <div style={{ display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
                                <span style={{ background: `${info.color}15`, border: `1px solid ${info.color}33`, color: info.color, borderRadius: 4, padding: '2px 8px', fontSize: '0.65rem', fontFamily: 'JetBrains Mono' }}>
                                    Time: {info.timeComplexity}
                                </span>
                                <span style={{ background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.3)', color: '#a855f7', borderRadius: 4, padding: '2px 8px', fontSize: '0.65rem', fontFamily: 'JetBrains Mono' }}>
                                    Space: {info.spaceComplexity}
                                </span>
                            </div>
                            <p style={{ color: '#94a3b8', fontSize: '0.72rem', lineHeight: 1.6, marginBottom: 10 }}>
                                {info.description}
                            </p>
                            <div style={{ marginBottom: 8 }}>
                                <div style={{ color: '#00ff7f', fontSize: '0.65rem', fontFamily: 'Orbitron', marginBottom: 4 }}>✅ PROS</div>
                                {info.pros.map((p, i) => (
                                    <div key={i} style={{ color: '#94a3b8', fontSize: '0.7rem', padding: '2px 0', paddingLeft: 12 }}>• {p}</div>
                                ))}
                            </div>
                            <div>
                                <div style={{ color: '#ff4757', fontSize: '0.65rem', fontFamily: 'Orbitron', marginBottom: 4 }}>❌ CONS</div>
                                {info.cons.map((c, i) => (
                                    <div key={i} style={{ color: '#94a3b8', fontSize: '0.7rem', padding: '2px 0', paddingLeft: 12 }}>• {c}</div>
                                ))}
                            </div>
                        </div>

                        {/* Comparison table */}
                        <div className="card">
                            <div style={{ color: '#475569', fontSize: '0.65rem', fontFamily: 'Orbitron', marginBottom: 10 }}>
                                ALGORITHM COMPARISON
                            </div>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.65rem' }}>
                                <thead>
                                    <tr>
                                        {['Algorithm', 'Time', 'Negative Weights'].map(h => (
                                            <th key={h} style={{ color: '#475569', fontFamily: 'Orbitron', padding: '4px 6px', textAlign: 'left', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        { name: "Dijkstra", time: "O((V+E)logV)", neg: "❌", color: '#00f5ff' },
                                        { name: "Bellman-Ford", time: "O(V×E)", neg: "✅", color: '#a855f7' },
                                        { name: "A*", time: "O(E logV)", neg: "❌", color: '#00ff7f' },
                                    ].map(row => (
                                        <tr key={row.name} style={{ background: row.name === info.shortName ? `${row.color}11` : 'transparent' }}>
                                            <td style={{ color: row.color, fontFamily: 'JetBrains Mono', padding: '5px 6px' }}>{row.name}</td>
                                            <td style={{ color: '#94a3b8', fontFamily: 'JetBrains Mono', padding: '5px 6px' }}>{row.time}</td>
                                            <td style={{ color: '#94a3b8', padding: '5px 6px', textAlign: 'center' }}>{row.neg}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
