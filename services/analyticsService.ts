
import { Node, Edge } from 'reactflow';
import { GraphNode } from '../types';

/**
 * Calculates PageRank for the nodes in the graph.
 * Uses a simplified iterative power method.
 * 
 * @param nodes List of nodes
 * @param edges List of edges
 * @returns Record of node ID to PageRank score
 */
export const calculatePageRank = (nodes: Node[], edges: Edge[]): Record<string, number> => {
    if (nodes.length === 0) return {};

    const dampingFactor = 0.85;
    const maxIterations = 20;
    const tolerance = 0.0001;
    
    // Initialize scores
    const initialScore = 1 / nodes.length;
    let scores: Record<string, number> = {};
    nodes.forEach(node => scores[node.id] = initialScore);

    const outboundMap: Record<string, string[]> = {};
    const inboundMap: Record<string, string[]> = {};

    // Build adjacency maps
    nodes.forEach(n => {
        outboundMap[n.id] = [];
        inboundMap[n.id] = [];
    });

    edges.forEach(edge => {
        if (outboundMap[edge.source]) outboundMap[edge.source].push(edge.target);
        if (inboundMap[edge.target]) inboundMap[edge.target].push(edge.source);
    });

    // Iterative calculation
    for (let i = 0; i < maxIterations; i++) {
        const newScores: Record<string, number> = {};
        let diff = 0;

        nodes.forEach(node => {
            let incomingScore = 0;
            const inboundNodes = inboundMap[node.id] || [];
            
            inboundNodes.forEach(sourceId => {
                const outCount = outboundMap[sourceId].length;
                if (outCount > 0) {
                    incomingScore += scores[sourceId] / outCount;
                }
            });

            newScores[node.id] = (1 - dampingFactor) / nodes.length + dampingFactor * incomingScore;
            diff += Math.abs(newScores[node.id] - scores[node.id]);
        });

        scores = newScores;
        if (diff < tolerance) break;
    }

    // Normalize roughly to 0-1 range relative to max for easier UI consumption if needed,
    // but PageRank is probability distribution so sum is 1. 
    // We'll return raw probabilities, let UI scale them.
    return scores;
};

export const getGraphStatistics = (nodes: Node[], edges: Edge[]) => {
    const nodeTypes = nodes.reduce((acc, node) => {
        const type = node.data.type;
        acc[type] = (acc[type] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    return {
        nodeCount: nodes.length,
        edgeCount: edges.length,
        nodeTypes,
        density: nodes.length > 1 ? edges.length / (nodes.length * (nodes.length - 1)) : 0
    };
};
