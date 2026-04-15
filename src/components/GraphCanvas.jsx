import React, { useCallback, useRef, useState } from 'react';
import { useGameStore } from '../store/gameStore';

// Color coding for node states
const getNodeState = (nodeId, store) => {
    const { currentNode, neighborNode, pathNodes, visitedNodes, startNode, endNode } = store;
    if (nodeId === startNode) return 'start';
    if (nodeId === endNode) return 'end';
    if (pathNodes.has(nodeId)) return 'path';
    if (nodeId === currentNode) return 'current';
    if (nodeId === neighborNode) return 'neighbor';
    if (visitedNodes.has(nodeId)) return 'visited';
    return 'unvisited';
};

const NODE_COLORS = {
    unvisited: { fill: '#1a2540', stroke: '#475569', label: '#94a3b8', glow: 'none' },
    start: { fill: '#0f3460', stroke: '#00f5ff', label: '#00f5ff', glow: '#00f5ff' },
    end: { fill: '#2d1b69', stroke: '#a855f7', label: '#a855f7', glow: '#a855f7' },
    current: { fill: '#3b2500', stroke: '#ffd700', label: '#ffd700', glow: '#ffd700' },
    neighbor: { fill: '#1a3a1a', stroke: '#00ff7f', label: '#00ff7f', glow: '#00ff7f' },
    visited: { fill: '#1a1a2e', stroke: '#4d6080', label: '#6b8095', glow: 'none' },
    path: { fill: '#002b1a', stroke: '#00ff7f', label: '#00ff7f', glow: '#00ff7f' },
};

const getEdgeColor = (edge, store) => {
    const { relaxedEdge, pathEdges } = store;
    const edgePathKey1 = `${edge.source}-${edge.target}`;
    const edgePathKey2 = `${edge.target}-${edge.source}`;
    if (pathEdges.has(edgePathKey1) || pathEdges.has(edgePathKey2)) return '#00ff7f';
    if (relaxedEdge === edge.id) return '#ffd700';
    return '#2d3f5e';
};

function Node({ node, store, onMouseDown, onContextMenu }) {
    const state = getNodeState(node.id, store);
    const colors = NODE_COLORS[state];
    const dist = store.distances[node.id];
    const distLabel = dist === undefined ? '' : dist === Infinity ? '∞' : typeof dist === 'number' ? dist.toFixed(1).replace('.0', '') : '';
    const isPath = store.pathNodes.has(node.id);
    const isActive = state === 'current' || state === 'neighbor';

    return (
        <g
            onMouseDown={(e) => onMouseDown(e, node)}
            onContextMenu={(e) => onContextMenu(e, node)}
            style={{ cursor: 'pointer' }}
        >
            {/* Glow effect */}
            {colors.glow !== 'none' && (
                <circle
                    cx={node.x} cy={node.y} r={30}
                    fill="none"
                    stroke={colors.glow}
                    strokeWidth={1}
                    opacity={0.3}
                    style={{ filter: `blur(8px)` }}
                />
            )}
            {/* Pulse ring for active node */}
            {isActive && (
                <circle
                    cx={node.x} cy={node.y} r={26}
                    fill="none"
                    stroke={colors.stroke}
                    strokeWidth={2}
                    opacity={0.5}
                    style={{
                        animation: 'nodeRing 1s ease-in-out infinite',
                    }}
                />
            )}
            {/* Path trail for path nodes */}
            {isPath && (
                <circle
                    cx={node.x} cy={node.y} r={22}
                    fill={`${colors.stroke}22`}
                    stroke={colors.stroke}
                    strokeWidth={2}
                />
            )}
            {/* Main circle */}
            <circle
                cx={node.x} cy={node.y} r={18}
                fill={colors.fill}
                stroke={colors.stroke}
                strokeWidth={state === 'current' ? 3 : state === 'path' ? 2.5 : 2}
                style={{
                    filter: colors.glow !== 'none' ? `drop-shadow(0 0 8px ${colors.glow})` : 'none',
                    transition: 'all 0.3s ease',
                }}
            />
            {/* Node label */}
            <text
                x={node.x} y={node.y + 5}
                textAnchor="middle"
                fill={colors.label}
                fontSize={node.id.length > 2 ? 9 : 12}
                fontWeight="bold"
                fontFamily="Orbitron, monospace"
                style={{ pointerEvents: 'none', userSelect: 'none' }}
            >
                {node.label || node.id}
            </text>
            {/* Distance label */}
            {distLabel && (
                <g>
                    <rect
                        x={node.x + 12} y={node.y - 30}
                        width={distLabel.length * 8 + 8} height={18}
                        fill="#0a0f1a" stroke={colors.stroke} strokeWidth={1}
                        rx={4}
                    />
                    <text
                        x={node.x + 16 + distLabel.length * 4} y={node.y - 17}
                        textAnchor="middle"
                        fill={colors.label}
                        fontSize={10}
                        fontFamily="JetBrains Mono, monospace"
                        style={{ pointerEvents: 'none' }}
                    >
                        {distLabel}
                    </text>
                </g>
            )}
            {/* Start/End badges */}
            {state === 'start' && (
                <text x={node.x} y={node.y - 26} textAnchor="middle" fill="#00f5ff" fontSize={8} fontFamily="Orbitron">START</text>
            )}
            {state === 'end' && (
                <text x={node.x} y={node.y - 26} textAnchor="middle" fill="#a855f7" fontSize={8} fontFamily="Orbitron">END</text>
            )}
        </g>
    );
}

function Edge({ edge, nodes, store, onClick }) {
    const sourceNode = nodes.find(n => n.id === edge.source);
    const targetNode = nodes.find(n => n.id === edge.target);
    if (!sourceNode || !targetNode) return null;

    const color = getEdgeColor(edge, store);
    const isPath = (() => {
        const k1 = `${edge.source}-${edge.target}`;
        const k2 = `${edge.target}-${edge.source}`;
        return store.pathEdges.has(k1) || store.pathEdges.has(k2);
    })();
    const isRelaxed = store.relaxedEdge === edge.id;

    const mx = (sourceNode.x + targetNode.x) / 2;
    const my = (sourceNode.y + targetNode.y) / 2;

    // Arrow for directed edges
    const dx = targetNode.x - sourceNode.x;
    const dy = targetNode.y - sourceNode.y;
    const len = Math.sqrt(dx * dx + dy * dy);
    const ux = dx / len;
    const uy = dy / len;
    const arrowX = targetNode.x - ux * 20;
    const arrowY = targetNode.y - uy * 20;

    return (
        <g onClick={() => onClick && onClick(edge)}>
            {/* Glow for path edges */}
            {isPath && (
                <line
                    x1={sourceNode.x} y1={sourceNode.y}
                    x2={targetNode.x} y2={targetNode.y}
                    stroke={color} strokeWidth={8} opacity={0.2}
                    style={{ filter: `blur(4px)` }}
                />
            )}
            <line
                x1={sourceNode.x} y1={sourceNode.y}
                x2={targetNode.x} y2={targetNode.y}
                stroke={color}
                strokeWidth={isPath ? 3 : isRelaxed ? 2.5 : 1.5}
                strokeDasharray={isRelaxed ? '6,3' : 'none'}
                style={{
                    filter: isPath ? `drop-shadow(0 0 6px ${color})` : 'none',
                    transition: 'all 0.3s ease',
                    cursor: 'pointer',
                }}
            />
            {/* Arrow for directed edges */}
            {edge.directed && (
                <polygon
                    points={`
            ${arrowX},${arrowY}
            ${arrowX - uy * 6 - ux * 10},${arrowY + ux * 6 - uy * 10}
            ${arrowX + uy * 6 - ux * 10},${arrowY - ux * 6 - uy * 10}
          `}
                    fill={color}
                />
            )}
            {/* Weight label */}
            <rect
                x={mx - 12} y={my - 10}
                width={24} height={16}
                fill="#0a0f1a" stroke={color} strokeWidth={0.8}
                rx={4} opacity={0.9}
            />
            <text
                x={mx} y={my + 3}
                textAnchor="middle"
                fill={color}
                fontSize={10}
                fontFamily="JetBrains Mono, monospace"
                style={{ pointerEvents: 'none' }}
            >
                {edge.weight}
            </text>
        </g>
    );
}

export default function GraphCanvas({ onNodeClick }) {
    const store = useGameStore();
    const { nodes, edges, startNode, endNode, isEditMode, addingEdge } = store;
    const svgRef = useRef(null);
    const [dragging, setDragging] = useState(null);
    const [connectFrom, setConnectFrom] = useState(null);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

    const getSVGCoords = useCallback((e) => {
        const svg = svgRef.current;
        if (!svg) return { x: 0, y: 0 };
        const rect = svg.getBoundingClientRect();
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
        };
    }, []);

    const handleNodeMouseDown = useCallback((e, node) => {
        e.stopPropagation();
        if (e.button === 2) return; // right click handled separately

        if (isEditMode && e.shiftKey) {
            // Start connecting edge
            setConnectFrom(node);
            return;
        }

        if (isEditMode) {
            setDragging({ nodeId: node.id, offsetX: 0, offsetY: 0 });
            return;
        }

        // Game mode — set start/end
        onNodeClick && onNodeClick(node);
    }, [isEditMode, onNodeClick]);

    const handleNodeContextMenu = useCallback((e, node) => {
        e.preventDefault();
        if (isEditMode) {
            store.removeNode(node.id);
        }
    }, [isEditMode, store]);

    const handleMouseMove = useCallback((e) => {
        const pos = getSVGCoords(e);
        setMousePos(pos);

        if (dragging) {
            store.updateNodePosition(dragging.nodeId, pos.x, pos.y);
        }
    }, [dragging, getSVGCoords, store]);

    const handleMouseUp = useCallback((e) => {
        if (connectFrom) {
            // Find if mouse up on a node
            const pos = getSVGCoords(e);
            const target = nodes.find(n => {
                const dx = n.x - pos.x;
                const dy = n.y - pos.y;
                return Math.sqrt(dx * dx + dy * dy) < 20 && n.id !== connectFrom.id;
            });
            if (target) {
                const edgeId = `e${Date.now()}`;
                store.addEdge({ id: edgeId, source: connectFrom.id, target: target.id, weight: 1, directed: false });
            }
            setConnectFrom(null);
        }
        setDragging(null);
    }, [connectFrom, nodes, store, getSVGCoords]);

    const handleSVGClick = useCallback((e) => {
        if (!isEditMode) return;
        const pos = getSVGCoords(e);
        // Check not clicking on a node
        const hitNode = nodes.find(n => {
            const dx = n.x - pos.x;
            const dy = n.y - pos.y;
            return Math.sqrt(dx * dx + dy * dy) < 20;
        });
        if (!hitNode) {
            const id = String.fromCharCode(65 + nodes.length % 26) + (nodes.length >= 26 ? Math.floor(nodes.length / 26) : '');
            store.addNode({ id, x: pos.x, y: pos.y, label: id });
        }
    }, [isEditMode, nodes, store, getSVGCoords]);

    return (
        <div style={{
            width: '100%',
            height: '100%',
            background: 'radial-gradient(ellipse at center, #0d1b2a 0%, #030712 70%)',
            borderRadius: '16px',
            outline: isEditMode ? '1px solid rgba(168,85,247,0.5)' : '1px solid rgba(255,255,255,0.05)',
            position: 'relative',
            overflow: 'hidden',
        }}>
            {/* Grid overlay */}
            <svg
                style={{ position: 'absolute', inset: 0, opacity: 0.08 }}
                width="100%" height="100%"
                xmlns="http://www.w3.org/2000/svg"
            >
                <defs>
                    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#00f5ff" strokeWidth="0.5" />
                    </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>

            {/* Edit mode banner */}
            {isEditMode && (
                <div style={{
                    position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)',
                    background: 'rgba(168,85,247,0.2)', border: '1px solid rgba(168,85,247,0.5)',
                    borderRadius: '100px', padding: '4px 16px',
                    color: '#a855f7', fontFamily: 'Orbitron', fontSize: '10px',
                    fontWeight: '600', letterSpacing: '0.05em', zIndex: 10,
                }}>
                    ✏️ EDIT MODE — Click canvas to add nodes | Shift+drag between nodes to add edges | Right-click nodes to remove
                </div>
            )}

            <svg
                ref={svgRef}
                width="100%"
                height="100%"
                style={{ display: 'block' }}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onClick={handleSVGClick}
            >
                <style>{`
          @keyframes nodeRing {
            0% { r: 24px; opacity: 0.6; }
            100% { r: 34px; opacity: 0; }
          }
        `}</style>

                {/* Edges */}
                {edges.map(edge => (
                    <Edge
                        key={edge.id}
                        edge={edge}
                        nodes={nodes}
                        store={store}
                    />
                ))}

                {/* Connecting line preview */}
                {connectFrom && (
                    <line
                        x1={connectFrom.x} y1={connectFrom.y}
                        x2={mousePos.x} y2={mousePos.y}
                        stroke="#a855f7" strokeWidth={2} strokeDasharray="6,3"
                        opacity={0.7}
                    />
                )}

                {/* Nodes */}
                {nodes.map(node => (
                    <Node
                        key={node.id}
                        node={node}
                        store={store}
                        onMouseDown={handleNodeMouseDown}
                        onContextMenu={handleNodeContextMenu}
                    />
                ))}
            </svg>
        </div>
    );
}
