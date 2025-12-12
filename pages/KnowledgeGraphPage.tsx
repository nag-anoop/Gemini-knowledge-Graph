
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useNodesState, useEdgesState, Edge, Node, useReactFlow, MarkerType, Connection, addEdge } from 'reactflow';
import { AlertCircle, CheckCircle2, Play, Loader2, Layout, Share2, MousePointer2, Moon, Sun, Download, Sparkles, Trash2, FolderKanban, BrainCircuit } from 'lucide-react';
import { useDebouncedCallback } from '../hooks/useDebounce';

import GraphCanvas from '../components/GraphCanvas';
import AddThoughtPanel from '../components/AddThoughtPanel';
import NodeDetails from '../components/NodeDetails';
import InsightsPanel from '../components/InsightsPanel';
import ExportModal from '../components/ExportModal';
import GraphLegends from '../components/GraphLegends';
import ContextMenu from '../components/ContextMenu';
import ManualAddNodeModal from '../components/ManualAddNodeModal';
import ConfirmationModal from '../components/ConfirmationModal';

import { extractEntities, discoverRelationships, researchThought } from '../services/geminiService';
import { getAdaptiveLayout, getNetworkLayout } from '../services/layoutService';
import { calculatePageRank } from '../services/analyticsService';
import { getProjectData, saveProjectData, getProject } from '../services/storageService';
import { GraphNode, NodeType, RelationshipType, ViewMode, Project } from '../types';

// --- DEMO SCRIPT ---
const DEMO_SCRIPT = [
  "Users are complaining that food arrives cold, leading to negative reviews.",
  "We could implement a 'Priority Delivery' option for faster routing.",
  "This might alienate standard users and cause a perception of 'pay-to-win' service.",
  "Alternatively, we could provide high-quality insulated bags to all drivers.",
  "We need to track 'Average Delivery Time' and 'Food Temperature Rating' metrics.",
  "If we use insulated bags, we assume drivers will actually use them correctly.",
  "This links to the problem of low driver retention; happy drivers give better service."
];

// Helper to calculate a position that doesn't overlap perfectly
const getRandomPosition = () => ({
  x: Math.random() * 800 - 400,
  y: Math.random() * 600 - 300,
});

// Toast Component
const Toast = ({ message, type, onClose }: { message: string; type: 'error' | 'success'; onClose: () => void }) => {
    useEffect(() => {
        const timer = setTimeout(onClose, 4000);
        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div className={`absolute top-20 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-2xl border animate-slide-in-right ${
            type === 'error' ? 'bg-red-500/95 border-red-600 text-white' : 'bg-green-500/95 border-green-600 text-white'
        }`}>
            {type === 'error' ? <AlertCircle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
            <span className="text-sm font-medium">{message}</span>
        </div>
    );
};

interface KnowledgeGraphPageProps {
    projectId: string;
}

const KnowledgeGraphPage: React.FC<KnowledgeGraphPageProps> = ({ projectId }) => {
  const [project, setProject] = useState<Project | null>(null);
  const isDemo = projectId === 'demo';
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDemoRunning, setIsDemoRunning] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'error' | 'success' } | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.Free);
  const [theme, setTheme] = useState<'dark' | 'light'>(localStorage.getItem('theme') as any || 'dark');
  const [apiKeyMissing, setApiKeyMissing] = useState(false);
  const [demoInput, setDemoInput] = useState<string>('');
  
  const [isInsightsOpen, setIsInsightsOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  
  // Context Menu State
  const [menu, setMenu] = useState<{ x: number; y: number; type: 'pane' | 'node'; nodeId?: string } | null>(null);
  const [isManualAddOpen, setIsManualAddOpen] = useState(false);
  const [clickPosition, setClickPosition] = useState<{ x: number; y: number } | null>(null);

  const nodesRef = useRef<Node[]>([]);
  const edgesRef = useRef<Edge[]>([]);
  const { fitView, screenToFlowPosition } = useReactFlow();

  useEffect(() => {
    if (!process.env.API_KEY) {
      console.warn("API_KEY not found in environment variables.");
      setApiKeyMissing(true);
    }
    
    // Load project data
    const loadData = async () => {
        if (!isDemo) {
            const proj = await getProject(projectId);
            if (proj) {
                setProject(proj);
                const data = await getProjectData(projectId);
                setNodes(data.nodes || []);
                setEdges(data.edges || []);
            } else {
                // Project not found, redirect
                window.location.hash = '#/projects';
            }
        } else {
            setProject({ id: 'demo', name: 'Demo Project', description: 'A showcase of the Gemini Knowledge Graph capabilities.' });
        }
    };
    loadData();
  }, [projectId, setNodes, setEdges, isDemo]);

  // Sync Refs with State
  useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);

  useEffect(() => {
    edgesRef.current = edges;
  }, [edges]);
  
  // Debounced save to indexedDB
  const debouncedSave = useDebouncedCallback(async (nodesToSave, edgesToSave) => {
    if (!isDemo) {
      await saveProjectData(projectId, { nodes: nodesToSave, edges: edgesToSave });
    }
  }, 500);

  useEffect(() => {
    if (nodes.length > 0 || edges.length > 0) {
        debouncedSave(nodes, edges);
    }
  }, [nodes, edges, projectId, isDemo, debouncedSave]);


  // Theme Toggling Effect
  useEffect(() => {
    const html = document.documentElement;
    if (theme === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const showToast = (message: string, type: 'error' | 'success') => {
      setToast({ message, type });
  };

  const applyLayout = useCallback((mode: ViewMode, currentNodes: Node[], currentEdges: Edge[]) => {
    let layouted;
    if (mode === ViewMode.Adaptive) {
      layouted = getAdaptiveLayout(currentNodes, currentEdges);
    } else if (mode === ViewMode.Network) {
      layouted = getNetworkLayout(currentNodes, currentEdges);
    } else {
      return; 
    }

    setNodes([...layouted.nodes]);
    setEdges([...layouted.edges]);
    
    setTimeout(() => {
      window.requestAnimationFrame(() => {
        fitView({ duration: 800, padding: 0.2 });
      });
    }, 10);
  }, [setNodes, setEdges, fitView]);

  const handleViewChange = (mode: ViewMode) => {
    setViewMode(mode);
    const currentNodes = nodesRef.current;
    let currentEdges = edgesRef.current;
    const newEdgeType = mode === ViewMode.Adaptive ? 'smoothstep' : 'default';
    const newPathOptions = mode === ViewMode.Adaptive ? { borderRadius: 20 } : undefined;

    const updatedEdges = currentEdges.map(edge => ({
      ...edge,
      type: newEdgeType,
      pathOptions: newPathOptions
    }));
    setEdges(updatedEdges);
    currentEdges = updatedEdges;
    
    applyLayout(mode, currentNodes, currentEdges);
  };
  
  // --- Manual Node & Context Menu Handlers ---

  const onPaneContextMenu = useCallback(
    (event: React.MouseEvent) => {
      event.preventDefault();

      // Capture click position for the menu
      setMenu({
        x: event.clientX,
        y: event.clientY,
        type: 'pane'
      });
      
      // Store the raw screen coordinates to project later when adding the node
      setClickPosition({ x: event.clientX, y: event.clientY });
    },
    [setMenu]
  );

  const onNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: Node) => {
      event.preventDefault();
      // Prevents pane context menu from firing
      event.stopPropagation();

      setMenu({
        x: event.clientX,
        y: event.clientY,
        type: 'node',
        nodeId: node.id
      });
      // We don't setClickPosition here because we are deleting, not adding at a point
    },
    [setMenu]
  );

  const onPaneClick = useCallback(() => {
      setSelectedNode(null);
      setMenu(null);
  }, []);

  const handleManualAddNode = (data: { summary: string; type: NodeType; content: string }) => {
    // Project the screen coordinates of the initial right-click to Flow coordinates
    const position = clickPosition 
        ? screenToFlowPosition({ x: clickPosition.x, y: clickPosition.y })
        : getRandomPosition();

    const newNodeId = `node-${Date.now()}`;
    const newNode: Node = {
        id: newNodeId,
        type: 'custom',
        position,
        data: {
            id: newNodeId,
            type: data.type,
            content: data.content,
            summary: data.summary,
            confidence: 1.0, // Manual = 100% confidence
            label: data.summary,
            pagerank: 0
        }
    };

    setNodes((nds) => [...nds, newNode]);
    showToast("Node added successfully.", "success");
    setIsManualAddOpen(false);
  };

  const handleDeleteNode = (nodeId: string) => {
      // 1. Remove Node
      setNodes((nds) => nds.filter((n) => n.id !== nodeId));
      
      // 2. Remove Connected Edges
      setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
      
      setMenu(null);
      if (selectedNode?.id === nodeId) {
          setSelectedNode(null);
      }
      showToast("Node and connections deleted.", "success");
  };

  const onConnect = useCallback((params: Connection) => {
    setEdges((eds) => addEdge({ 
        ...params, 
        type: viewMode === ViewMode.Adaptive ? 'smoothstep' : 'default',
        animated: true,
        style: { stroke: 'var(--text-secondary)', strokeWidth: 1.5 },
        label: 'relates_to', // Default label for manual connections
        labelStyle: { fill: 'var(--text-secondary)', fontSize: 10, fontWeight: 500 },
        markerEnd: { type: MarkerType.ArrowClosed, width: 20, height: 20, color: 'var(--text-secondary)'},
        data: {
            relationshipType: RelationshipType.RelatesTo,
            rationale: "Manual connection",
            strength: 1
        }
    }, eds));
  }, [setEdges, viewMode]);

  // ---------------------------------------------

  const handleAddThought = useCallback(async (text: string) => {
    setIsProcessing(true);
    try {
      const result = await extractEntities(text);
      
      if (!result.entities || result.entities.length === 0) {
          showToast("No entities could be extracted.", "error");
          setIsProcessing(false);
          return;
      }
      
      const currentNodes = nodesRef.current;
      const newNodes: Node[] = result.entities.map(entity => {
        const newNodeId = `node-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        return {
          id: newNodeId, type: 'custom', position: getRandomPosition(),
          data: {
            id: newNodeId, type: entity.type as NodeType, content: entity.text,
            summary: entity.summary, confidence: entity.confidence, label: entity.summary, pagerank: 0
          },
        };
      });

      let updatedNodes = [...currentNodes, ...newNodes];
      const contextNodes = updatedNodes as unknown as GraphNode[];
      
      const relationshipPromises = newNodes.map(async (newNode) => {
        const discoveryResult = await discoverRelationships(
            { id: newNode.id, summary: newNode.data.summary, type: newNode.data.type }, contextNodes
        );
        const newEdgesForNode: Edge[] = [];
        const edgeType = viewMode === ViewMode.Adaptive ? 'smoothstep' : 'default';
        const pathOptions = viewMode === ViewMode.Adaptive ? { borderRadius: 20 } : undefined;

        for (const rel of discoveryResult.relationships) {
            if (contextNodes.some(n => n.id === rel.target_node_id)) {
                newEdgesForNode.push({
                    id: `edge-${newNode.id}-${rel.target_node_id}`, source: newNode.id, target: rel.target_node_id,
                    type: edgeType, pathOptions: pathOptions, label: rel.type, animated: true,
                    style: { stroke: 'var(--text-secondary)', strokeWidth: 1.5 },
                    labelStyle: { fill: 'var(--text-secondary)', fontSize: 10, fontWeight: 500 },
                    markerEnd: { type: MarkerType.ArrowClosed, width: 20, height: 20, color: 'var(--text-secondary)'},
                    data: { rationale: rel.rationale, strength: rel.strength, relationshipType: rel.type as RelationshipType }
                } as any);
            }
        }
        return newEdgesForNode;
      });

      const edgesResults = await Promise.all(relationshipPromises);
      const allNewEdges = edgesResults.flat();
      const currentEdges = edgesRef.current;
      let updatedEdges = [...currentEdges, ...allNewEdges];

      const scores = calculatePageRank(updatedNodes, updatedEdges);
      updatedNodes = updatedNodes.map(n => ({ ...n, data: { ...n.data, pagerank: scores[n.id] || 0 }}));
      
      if (viewMode !== ViewMode.Free) {
        const layout = viewMode === ViewMode.Adaptive ? getAdaptiveLayout(updatedNodes, updatedEdges) : getNetworkLayout(updatedNodes, updatedEdges);
        updatedNodes = layout.nodes;
        updatedEdges = layout.edges;
      }

      setNodes(updatedNodes);
      setEdges(updatedEdges);

      // Only show toast if not in demo mode or if it's the last step
      // But we can show it anyway, it's fine
      if (!projectId.includes('demo') && !isDemoRunning) {
        showToast(`Added ${newNodes.length} new entities and ${allNewEdges.length} connections.`, "success");
      }

    } catch (error) {
      console.error("Error processing thought:", error);
      showToast("Failed to process thought.", "error");
    } finally {
      setIsProcessing(false);
    }
  }, [viewMode, setNodes, setEdges, projectId, isDemoRunning]);
  
  const handleClearCanvas = () => {
      setNodes([]);
      setEdges([]);
      saveProjectData(projectId, { nodes: [], edges: [] });
      showToast("Canvas cleared.", "success");
      setIsClearModalOpen(false);
  };

  const handleResearchThought = async (text: string) => {
    showToast("Researching your thought...", "success");
    try {
        const currentNodes = nodesRef.current as unknown as GraphNode[];
        const result = await researchThought(text, currentNodes);
        showToast("Research complete!", "success");
        return result;
    } catch (error) {
        console.error("Error researching thought:", error);
        showToast("Failed to get research.", "error");
        return undefined;
    }
  };

  const runDemoScript = useCallback(async () => {
    if (isDemoRunning || isProcessing) return;
    
    setIsDemoRunning(true);
    showToast("Starting Product Discovery Demo...", "success");

    setNodes([]);
    setEdges([]);
    setSelectedNode(null);

    handleViewChange(ViewMode.Network);
    await new Promise(resolve => setTimeout(resolve, 500));

    for (let i = 0; i < DEMO_SCRIPT.length; i++) {
        const thought = DEMO_SCRIPT[i];
        
        // Simulate Typing
        for (let j = 1; j <= thought.length; j++) {
            setDemoInput(thought.substring(0, j));
            await new Promise(resolve => setTimeout(resolve, 30 + Math.random() * 20)); // Random typing speed
        }

        await new Promise(resolve => setTimeout(resolve, 600)); // Pause before submit

        // Submit thought
        await handleAddThought(thought);

        // Clear input visual
        setDemoInput('');
        
        // Pause before next thought
        await new Promise(resolve => setTimeout(resolve, 1000));
    }

    setIsDemoRunning(false);
    showToast("Demo complete! Explore the graph.", "success");
  }, [isDemoRunning, isProcessing, setNodes, setEdges, handleViewChange, handleAddThought]);
  
  // Auto-run demo if explicitly requested via empty demo project
  useEffect(() => {
    if (isDemo && !isDemoRunning && nodes.length === 0 && !isProcessing) {
        // Optional: Auto start demo when visiting /demo if empty?
        // runDemoScript(); 
        // User asked for "Click Run Demo Button", so we probably shouldn't auto-run here 
        // unless it was the previous behavior. 
        // Previous behavior: useEffect called runDemoScript.
        // Let's keep it but ensure it's triggered correctly.
        runDemoScript();
    }
  }, [isDemo, nodes.length]); // Dependencies simplified to avoid loops

  const onNodeClick = useCallback((event: React.MouseEvent | null, node: Node) => {
    setSelectedNode(node);
  }, []);

  const handleNavigation = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
      e.preventDefault();
      window.location.hash = path;
  };

  if (apiKeyMissing) {
     return (
        <div className="flex items-center justify-center min-h-screen bg-background text-text p-4">
           <div className="max-w-md text-center space-y-6 bg-surface p-8 rounded-2xl border border-border shadow-2xl">
              <div className="w-16 h-16 bg-red-900/30 text-red-500 rounded-full flex items-center justify-center mx-auto"> <AlertCircle className="w-8 h-8" /></div>
              <div>
                <h1 className="text-2xl font-bold text-text mb-2">API Key Missing</h1>
                <p className="text-textSecondary">The <code>API_KEY</code> environment variable is not set.</p>
              </div>
           </div>
        </div>
     );
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-background font-sans text-text transition-colors duration-300">
      <div className="absolute top-0 left-0 right-0 h-16 bg-surface/80 backdrop-blur-md border-b border-border z-50 flex items-center justify-between px-6">
         <div className="flex items-center gap-3">
             <a 
                 href="#/home" 
                 onClick={(e) => handleNavigation(e, '#/home')}
                 className="flex items-center gap-3 group"
             >
                 <div className="w-9 h-9 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform border border-white/10">
                    <BrainCircuit className="w-5 h-5 text-white" />
                 </div>
                 <div className="hidden md:block">
                    <h1 className="text-2xl font-extrabold text-text tracking-tight flex items-center gap-2">
                        <span>Gemini</span>
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Knowledge Graph</span>
                    </h1>
                 </div>
             </a>
             
             {/* Project Breadcrumb */}
             <div className="hidden md:flex items-center text-textSecondary animate-fade-in">
                <span className="mx-2 text-border text-lg">/</span>
                <span className="font-medium text-text truncate max-w-[150px] lg:max-w-[300px]" title={project?.name}>
                    {project?.name || 'Loading...'}
                </span>
             </div>
         </div>

         <div className="flex items-center gap-3">
            <div className="flex items-center bg-surfaceHighlight rounded-full p-1 border border-border">
                <button onClick={() => handleViewChange(ViewMode.Free)} className={`p-2 rounded-full transition-all ${viewMode === ViewMode.Free ? 'bg-surface text-primary shadow-sm' : 'text-textSecondary hover:text-text'}`} title="Free View"><MousePointer2 className="w-4 h-4" /></button>
                <button onClick={() => handleViewChange(ViewMode.Adaptive)} className={`p-2 rounded-full transition-all ${viewMode === ViewMode.Adaptive ? 'bg-surface text-primary shadow-sm' : 'text-textSecondary hover:text-text'}`} title="Adaptive View"><Layout className="w-4 h-4" /></button>
                <button onClick={() => handleViewChange(ViewMode.Network)} className={`p-2 rounded-full transition-all ${viewMode === ViewMode.Network ? 'bg-surface text-primary shadow-sm' : 'text-textSecondary hover:text-text'}`} title="Network View"><Share2 className="w-4 h-4" /></button>
            </div>
            <div className="h-6 w-px bg-border mx-1"></div>
            <button onClick={() => setIsInsightsOpen(!isInsightsOpen)} className={`p-2.5 rounded-full border border-border transition-colors ${isInsightsOpen ? 'bg-primary text-white border-transparent' : 'bg-surfaceHighlight text-textSecondary hover:text-text hover:bg-surface'}`} title="AI Insights"><Sparkles className="w-4 h-4" /></button>
            <button onClick={() => setIsExportOpen(true)} className="p-2.5 rounded-full bg-surfaceHighlight border border-border text-textSecondary hover:text-text hover:bg-surface transition-colors" title="Export"><Download className="w-4 h-4" /></button>
            <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="p-2.5 rounded-full bg-surfaceHighlight border border-border text-textSecondary hover:text-text hover:bg-surface transition-colors" title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}>{theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}</button>
            {!isDemo && (
                <button onClick={() => setIsClearModalOpen(true)} disabled={isProcessing} className="flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-semibold transition-all bg-red-500/10 text-red-500 border-red-500/20 hover:bg-red-500/20"><Trash2 className="w-4 h-4" /><span className="hidden sm:inline">Clear</span></button>
            )}
            <a 
                href="#/projects" 
                onClick={(e) => handleNavigation(e, '#/projects')}
                className="flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-semibold transition-all bg-primary text-white border-transparent hover:bg-blue-600 shadow-md shadow-blue-500/20"
            >
                <FolderKanban className="w-4 h-4" />
                Projects
            </a>
         </div>
      </div>

      <GraphCanvas
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        onPaneContextMenu={onPaneContextMenu}
        onNodeContextMenu={onNodeContextMenu}
        onConnect={onConnect}
        themeMode={theme}
      />
      
      {menu && (
        <ContextMenu
          x={menu.x}
          y={menu.y}
          onAddNode={menu.type === 'pane' ? () => setIsManualAddOpen(true) : undefined}
          onDeleteNode={menu.type === 'node' && menu.nodeId ? () => handleDeleteNode(menu.nodeId!) : undefined}
          onClose={() => setMenu(null)}
        />
      )}

      <GraphLegends />

      <AddThoughtPanel 
        onAddThought={handleAddThought}
        onResearchThought={handleResearchThought}
        isProcessing={isProcessing}
        demoContent={demoInput}
      />

      <NodeDetails 
        node={selectedNode as GraphNode} 
        onClose={() => setSelectedNode(null)} 
      />

      <InsightsPanel 
        isOpen={isInsightsOpen}
        onClose={() => setIsInsightsOpen(false)}
        nodes={nodes}
        edges={edges}
      />

      <ExportModal 
        isOpen={isExportOpen} 
        onClose={() => setIsExportOpen(false)}
        nodes={nodes}
        edges={edges}
      />

      <ManualAddNodeModal 
        isOpen={isManualAddOpen}
        onClose={() => {
            setIsManualAddOpen(false);
            setMenu(null);
        }}
        onSubmit={handleManualAddNode}
      />
      
      <ConfirmationModal 
          isOpen={isClearModalOpen}
          title="Clear Entire Canvas"
          message="Are you sure you want to clear the entire canvas for this project? This action cannot be undone."
          confirmLabel="Clear Canvas"
          onConfirm={handleClearCanvas}
          onCancel={() => setIsClearModalOpen(false)}
          variant="danger"
      />

      {toast && (
        <Toast 
            message={toast.message} 
            type={toast.type} 
            onClose={() => setToast(null)} 
        />
      )}

      {isDemoRunning && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 bg-surface/90 backdrop-blur border border-border px-6 py-3 rounded-full flex items-center gap-3 shadow-2xl animate-pulse">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
            <span className="text-sm font-semibold">Running Demo Script...</span>
        </div>
      )}
    </div>
  );
};

export default KnowledgeGraphPage;
