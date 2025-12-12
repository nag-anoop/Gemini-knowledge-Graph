
import React from 'react';
import { X, BrainCircuit, Activity, Tag, Quote, BarChart2 } from 'lucide-react';
import { GraphNode, NodeType } from '../types';

interface NodeDetailsProps {
  node: GraphNode | null;
  onClose: () => void;
}

const NodeDetails: React.FC<NodeDetailsProps> = ({ node, onClose }) => {
  if (!node) return null;

  const getTypeColor = (type: NodeType) => {
    switch (type) {
        case NodeType.Problem: return 'text-red-400 bg-red-500/10 border-red-500/20';
        case NodeType.Solution: return 'text-green-400 bg-green-500/10 border-green-500/20';
        case NodeType.Feature: return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
        case NodeType.UserSegment: return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20'; 
        default: return 'text-textSecondary bg-surfaceHighlight border-border';
    }
  };

  return (
    <div className="absolute top-20 right-4 bottom-4 w-[380px] z-30 pointer-events-none">
        <div className="h-full pointer-events-auto glass-panel rounded-2xl shadow-glass flex flex-col animate-slide-in overflow-hidden transition-all duration-300">
            
            {/* Header */}
            <div className="p-5 border-b border-white/10 flex justify-between items-center bg-white/5 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-text">
                    <div className="p-1.5 bg-surfaceHighlight/30 rounded-full border border-white/10 shadow-sm">
                        <BrainCircuit className="w-5 h-5 text-accent" />
                    </div>
                    <h2 className="text-lg font-bold">Node Details</h2>
                </div>
                <button 
                    onClick={onClose} 
                    title="Close details panel"
                    className="p-1.5 rounded-full text-textSecondary hover:text-white hover:bg-white/10 transition-colors focus:outline-none"
                    aria-label="Close details panel"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            {/* Content Scrollable */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6 scrollbar-thin">
                
                {/* Type Badge */}
                <div title="Entity Type">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border uppercase tracking-wider shadow-sm ${getTypeColor(node.data.type)}`}>
                        <Tag className="w-3 h-3" />
                        {node.data.type}
                    </span>
                </div>

                {/* Summary */}
                <div>
                    <h3 className="text-xs font-bold text-textSecondary uppercase tracking-wider mb-2 opacity-80">Summary</h3>
                    <p className="text-lg font-medium text-text leading-relaxed drop-shadow-sm" title="AI generated summary">
                        {node.data.summary}
                    </p>
                </div>

                {/* Original Content */}
                <div className="bg-surfaceHighlight/20 rounded-2xl p-4 border border-white/5 shadow-inner">
                    <h3 className="flex items-center gap-2 text-xs font-bold text-textSecondary uppercase tracking-wider mb-3 opacity-80">
                        <Quote className="w-3 h-3" />
                        Original Content
                    </h3>
                    <p className="text-text/80 text-sm italic leading-relaxed" title="Original user input">
                        "{node.data.content}"
                    </p>
                </div>

                {/* Metadata Grid */}
                <div>
                    <h3 className="text-xs font-bold text-textSecondary uppercase tracking-wider mb-3 opacity-80">Analysis Metadata</h3>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="bg-surfaceHighlight/20 rounded-2xl p-3 border border-white/5 hover:border-white/10 transition-colors" title="AI Confidence Score (0-100%)">
                            <div className="flex items-center gap-2 text-textSecondary mb-1">
                                <Activity className="w-3.5 h-3.5" />
                                <span className="text-xs font-medium">Confidence</span>
                            </div>
                            <div className="flex items-baseline gap-1">
                                <span className="text-lg font-bold text-text">{Math.round(node.data.confidence * 100)}</span>
                                <span className="text-xs text-textSecondary">%</span>
                            </div>
                        </div>
                        <div className="bg-surfaceHighlight/20 rounded-2xl p-3 border border-white/5 hover:border-white/10 transition-colors" title="PageRank Importance Score">
                            <div className="flex items-center gap-2 text-textSecondary mb-1">
                                <BarChart2 className="w-3.5 h-3.5" />
                                <span className="text-xs font-medium">Importance</span>
                            </div>
                            <div className="flex items-baseline gap-1">
                                <span className="text-lg font-bold text-text">
                                    {node.data.pagerank ? node.data.pagerank.toFixed(3) : '0.000'}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="mt-3 bg-surfaceHighlight/20 rounded-2xl p-3 border border-white/5" title="Unique Node ID">
                        <div className="flex items-center gap-2 text-textSecondary mb-1">
                            <span className="text-xs font-medium">ID</span>
                        </div>
                        <span className="text-xs font-mono text-text/70 truncate block">
                            {node.id.split('-')[1]}...
                        </span>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-white/10 bg-white/5 backdrop-blur-sm text-center">
                <p className="text-[10px] text-textSecondary">AI Generated content may be inaccurate.</p>
            </div>
        </div>
    </div>
  );
};

export default NodeDetails;
