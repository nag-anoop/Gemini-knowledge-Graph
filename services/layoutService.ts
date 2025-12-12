
import dagre from 'dagre';
import { forceSimulation, forceLink, forceManyBody, forceCenter, forceCollide } from 'd3-force';
import { Node, Edge, Position } from 'reactflow';

// Configuration for Dagre Layout
const DAGRE_NODE_WIDTH = 320; // Increased width buffer
const DAGRE_NODE_HEIGHT = 180; // Increased height buffer

/**
 * Adaptive View: Uses Dagre for a hierarchical/tree-like structure.
 * Best for seeing dependencies (Problem -> Solution -> Feature).
 */
export const getAdaptiveLayout = (nodes: Node[], edges: Edge[]) => {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  dagreGraph.setGraph({ 
    rankdir: 'TB', // Top to Bottom
    align: 'DL',   // Down Left alignment usually looks cleaner
    nodesep: 100,   // Increased horizontal spacing (was 50)
    ranksep: 120    // Increased vertical spacing (was 80)
  });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: DAGRE_NODE_WIDTH, height: DAGRE_NODE_HEIGHT });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const layoutedNodes: Node[] = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    return {
      ...node,
      targetPosition: Position.Top,
      sourcePosition: Position.Bottom,
      position: {
        x: nodeWithPosition.x - DAGRE_NODE_WIDTH / 2,
        y: nodeWithPosition.y - DAGRE_NODE_HEIGHT / 2,
      },
    };
  });

  return { nodes: layoutedNodes, edges };
};

/**
 * Network View: Uses D3-Force for a organic, clustered structure.
 * Best for seeing clusters of related concepts.
 */
export const getNetworkLayout = (nodes: Node[], edges: Edge[]) => {
  // Create shallow copies to avoid mutating state directly during simulation
  const simulationNodes = nodes.map(n => ({ 
    ...n, 
    x: n.position.x, 
    y: n.position.y 
  }));
  
  const simulationEdges = edges.map(e => ({ 
    ...e, 
    source: e.source, 
    target: e.target 
  }));

  // Run simulation synchronously (pre-calculate)
  // We run ~300 ticks to let the physics settle before rendering
  const simulation = forceSimulation(simulationNodes as any)
    .force('charge', forceManyBody().strength(-3500)) // Repel force (Increased from -2000)
    .force('link', forceLink(simulationEdges).id((d: any) => d.id).distance(350)) // Spring force (Increased distance from 250)
    .force('center', forceCenter(0, 0)) // Pull to center
    .force('collide', forceCollide().radius(220).iterations(2)) // Prevent overlap (Increased radius from 150)
    .stop();

  // Tick manualy
  for (let i = 0; i < 300; ++i) simulation.tick();

  const layoutedNodes: Node[] = nodes.map((node, index) => {
    const simNode = simulationNodes[index] as any;
    return {
      ...node,
      position: {
        x: simNode.x,
        y: simNode.y,
      },
    };
  });

  return { nodes: layoutedNodes, edges };
};
