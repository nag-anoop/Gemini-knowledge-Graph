

export enum NodeType {
  Problem = 'Problem',
  Solution = 'Solution',
  Feature = 'Feature',
  UserSegment = 'UserSegment',
  Metric = 'Metric',
  Assumption = 'Assumption',
  Risk = 'Risk',
  Opportunity = 'Opportunity',
  Unknown = 'Unknown'
}

export enum RelationshipType {
  RelatesTo = 'relates_to',
  Solves = 'solves',
  Causes = 'causes',
  Contradicts = 'contradicts',
  Supports = 'supports',
  PartOf = 'part_of'
}

export enum ViewMode {
  Free = 'Free',
  Adaptive = 'Adaptive', // Dagre/Hierarchical
  Network = 'Network'    // Force Directed
}

export interface NodeData {
  id: string;
  type: NodeType;
  content: string;
  summary: string;
  confidence: number;
  label?: string; 
  pagerank?: number; // Added for Node Scoring
}

// React Flow specific Node structure
export interface GraphNode {
  id: string;
  type?: string;
  position: { x: number; y: number };
  data: NodeData;
}

export interface EdgeData {
  id:string;
  source: string;
  target: string;
  relationshipType: RelationshipType;
  rationale: string;
  strength: number;
}

// React Flow specific Edge structure
export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  data?: EdgeData;
  type?: string;
  animated?: boolean;
}

export interface ExtractionResult {
  entities: {
    text: string;
    type: string;
    summary: string;
    confidence: number;
  }[];
}

export interface RelationshipResult {
  relationships: {
    target_node_id: string;
    type: string;
    rationale: string;
    strength: number;
  }[];
}

// --- Insights Interfaces ---

export interface InsightResult {
  title: string;
  content: string; // Markdown or text
  type: 'analysis' | 'warning' | 'opportunity';
  items?: any[]; // For structured lists like gaps or holes
}

// --- Project Interface ---

export interface Project {
    id: string;
    name: string;
    description: string;
    createdAt?: string;
    updatedAt?: string;
}
