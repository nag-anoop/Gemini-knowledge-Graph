
import React, { useMemo, useCallback } from 'react';
import ReactFlow, {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  Node,
  Edge,
  NodeTypes,
  Handle,
  Position,
  ConnectionMode,
  Connection,
  OnConnect
} from 'reactflow';
// CSS is imported in index.html to avoid ESM loader issues
import { GraphNode, NodeType } from '../types';

// --- Custom Node Components ---

const getNodeStyles = (type: NodeType) => {
  switch (type) {
    case NodeType.Problem: return { color: 'bg-red-500', icon: '🚨', border: 'border-red-500' };
    case NodeType.Solution: return { color: 'bg-green-500', icon: '💡', border: 'border-green-500' };
    case NodeType.Feature: return { color: 'bg-blue-500', icon: '✨', border: 'border-blue-500' };
    case NodeType.UserSegment: return { color: 'bg-yellow-500', icon: '👥', border: 'border-yellow-500' };
    case NodeType.Metric: return { color: 'bg-purple-500', icon: '📈', border: 'border-purple-500' };
    case NodeType.Risk: return { color: 'bg-orange-500', icon: '⚠️', border: 'border-orange-500' };
    case NodeType.Opportunity: return { color: 'bg-teal-500', icon: '🚀', border: 'border-teal-500' };
    case NodeType.Assumption: return { color: 'bg-gray-500', icon: '🤔', border: 'border-gray-500' };
    default: return { color: 'bg-slate-500', icon: '📄', border: 'border-slate-500' };
  }
};

// Optimization: Memoize CustomNode to prevent re-renders on every flow update
const CustomNode = React.memo(({ data, selected }: { data: GraphNode['data']; selected: boolean }) => {
  const { color, icon, border } = getNodeStyles(data.type);
  
  // Visual styling based on PageRank score
  const importanceScale = data.pagerank ? 1 + (data.pagerank * 5) : 1; 
  const safeScale = Math.min(importanceScale, 1.3);

  return (
    <div 
        className={`
          relative min-w-[180px] max-w-[250px] rounded-xl overflow-hidden shadow-lg 
          transition-all duration-300 ease-out backface-hidden
          ${selected ? 'ring-2 ring-primary z-20 shadow-neon scale-105' : 'hover:shadow-xl z-10'}
          glass-panel
        `}
        style={{ 
            willChange: 'transform',
            transform: selected ? `scale(${safeScale * 1.05})` : `scale(${safeScale})`
        }} 
    >
      {/* Header Strip */}
      <div className={`h-1.5 w-full ${color} opacity-80`} />
      
      {/* Content Body */}
      <div className="p-3 backdrop-blur-xl bg-surface/50">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-sm" role="img" aria-label={data.type}>{icon}</span>
          <span className={`text-[10px] font-bold uppercase tracking-wider opacity-80 ${color.replace('bg-', 'text-')}`}>
            {data.type}
          </span>
          {/* Importance Dot if high pagerank */}
          {data.pagerank && data.pagerank > 0.05 && (
             <div className="ml-auto w-2 h-2 rounded-full bg-accent animate-pulse shadow-neon" title="High Importance Node" />
          )}
        </div>
        
        <div className="text-sm font-medium text-text leading-snug drop-shadow-sm">
          {data.summary}
        </div>
        
        {data.confidence > 0 && (
          <div className="mt-2 flex items-center justify-end opacity-50 group-hover:opacity-100 transition-opacity">
             <div className="h-1 w-12 bg-textSecondary/20 rounded-full overflow-hidden" title={`Confidence: ${Math.round(data.confidence * 100)}%`}>
                <div 
                  className={`h-full ${color} opacity-70`} 
                  style={{ width: `${data.confidence * 100}%` }}
                />
             </div>
          </div>
        )}
      </div>

      {/* Connection Handles */}
      <Handle 
        type="target" 
        position={Position.Top} 
        className="!w-3 !h-3 !bg-background !border-2 !border-primary/50 hover:!bg-primary transition-colors cursor-crosshair" 
      />
      <Handle 
        type="source" 
        position={Position.Bottom} 
        className="!w-3 !h-3 !bg-background !border-2 !border-primary/50 hover:!bg-primary transition-colors cursor-crosshair" 
      />
    </div>
  );
}, (prevProps, nextProps) => {
    return prevProps.selected === nextProps.selected && 
           prevProps.data.summary === nextProps.data.summary && 
           prevProps.data.confidence === nextProps.data.confidence &&
           prevProps.data.pagerank === nextProps.data.pagerank;
});

// --- Graph Canvas ---

interface GraphCanvasProps {
  nodes: Node[];
  edges: Edge[];
  onNodesChange: any;
  onEdgesChange: any;
  onNodeClick: (event: React.MouseEvent, node: Node) => void;
  onPaneClick?: () => void;
  onPaneContextMenu?: (event: React.MouseEvent) => void;
  onNodeContextMenu?: (event: React.MouseEvent, node: Node) => void;
  onConnect?: OnConnect;
  themeMode?: 'light' | 'dark';
}

const DEFAULT_EDGE_OPTIONS = {
  animated: true,
  style: { stroke: 'var(--text-secondary)', strokeWidth: 1.5, opacity: 0.5 },
  labelStyle: { fill: 'var(--text-secondary)', fontSize: 11, fontWeight: 500 },
};

const FIT_VIEW_OPTIONS = { maxZoom: 1, padding: 0.2 };

const GraphCanvas: React.FC<GraphCanvasProps> = ({ 
  nodes, 
  edges, 
  onNodesChange, 
  onEdgesChange,
  onNodeClick,
  onPaneClick,
  onPaneContextMenu,
  onNodeContextMenu,
  onConnect,
  themeMode = 'dark'
}) => {
  const nodeTypes: NodeTypes = useMemo(() => ({
    custom: CustomNode,
  }), []);

  // Determine grid color based on theme
  const gridColor = themeMode === 'dark' ? '#334155' : '#94a3b8';
  
  // Determine gradient styles based on theme - Increased intensity for Dark Mode
  const topGradient = themeMode === 'dark' 
      ? 'radial-gradient(circle at center, rgba(59,130,246,0.4) 0%, rgba(59,130,246,0) 70%)' 
      : 'radial-gradient(circle at center, rgba(59,130,246,0.15) 0%, rgba(59,130,246,0) 70%)';
      
  const bottomGradient = themeMode === 'dark' 
      ? 'radial-gradient(circle at center, rgba(139,92,246,0.4) 0%, rgba(139,92,246,0) 70%)' 
      : 'radial-gradient(circle at center, rgba(139,92,246,0.15) 0%, rgba(139,92,246,0) 70%)';

  const miniMapNodeColor = useCallback((n: Node) => {
    const type = n.data?.type as NodeType;
    switch(type) {
        case NodeType.Problem: return '#ef4444';
        case NodeType.Solution: return '#22c55e';
        case NodeType.Feature: return '#3b82f6';
        default: return '#64748b';
    }
  }, []);

  // Mask color should be slightly transparent version of the background or surface
  const maskColor = themeMode === 'dark' 
    ? "rgba(2, 6, 23, 0.7)"  // Slate 950 (background)
    : "rgba(248, 250, 252, 0.7)"; // Slate 50 (background)

  return (
    <div className="w-full h-full bg-background transition-colors duration-300 relative overflow-hidden">
       {/* Ambient Background Orbs - Using Radial Gradients */}
       <div 
         className="absolute top-[20%] right-[20%] w-[600px] h-[600px] animate-pulse-slow pointer-events-none z-0 opacity-100 transition-opacity duration-500"
         style={{ background: topGradient }}
       ></div>
       <div 
         className="absolute bottom-[20%] left-[20%] w-[600px] h-[600px] animate-pulse-slow pointer-events-none z-0 opacity-100 transition-opacity duration-500" 
         style={{ animationDelay: '2s', background: bottomGradient }}
       ></div>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        onPaneContextMenu={onPaneContextMenu}
        onNodeContextMenu={onNodeContextMenu}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        connectionMode={ConnectionMode.Loose}
        fitView
        fitViewOptions={FIT_VIEW_OPTIONS}
        attributionPosition="bottom-right"
        minZoom={0.1}
        maxZoom={2}
        nodesDraggable={true}
        nodesConnectable={true} 
        elementsSelectable={true}
        defaultEdgeOptions={DEFAULT_EDGE_OPTIONS}
        proOptions={{ hideAttribution: true }} 
      >
        <Background 
            color={gridColor} 
            variant={BackgroundVariant.Dots} 
            gap={24} 
            size={1.5} 
            className="opacity-40"
        />
        
        <Controls 
          position="top-left"
          className="
            !mt-20 !ml-4
            glass-panel !bg-surface/80 !rounded-xl !shadow-glass !overflow-hidden
            [&>button]:!bg-transparent [&>button]:!border-b [&>button]:!border-border [&>button:last-child]:!border-b-0
            [&>button]:!text-textSecondary [&>button]:!fill-current
            [&>button:hover]:!bg-surfaceHighlight [&>button:hover]:!text-primary [&>button:hover]:!fill-current
            transition-colors
          " 
        />
        
        <MiniMap 
          nodeColor={miniMapNodeColor}
          className="glass-panel !bg-surface/80 !rounded-xl !overflow-hidden !shadow-glass !m-6 backdrop-blur-md"
          maskColor={maskColor}
          zoomable={false}
          pannable={false}
          style={{ width: 200, height: 140 }}
        />
      </ReactFlow>
    </div>
  );
};

export default GraphCanvas;
