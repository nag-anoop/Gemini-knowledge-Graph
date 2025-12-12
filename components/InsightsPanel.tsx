
import React, { useState, useEffect } from 'react';
import { Node, Edge } from 'reactflow';
import { X, Sparkles, AlertTriangle, Lightbulb, Compass, GitMerge, PieChart, Layers, RefreshCw } from 'lucide-react';
import { 
    generateStructuralHolesInsight, 
    generateKnowledgeGapsInsight, 
    generateResearchQuestions,
    generateNetworkDiversityInsight 
} from '../services/insightService';

interface InsightsPanelProps {
    isOpen: boolean;
    onClose: () => void;
    nodes: Node[];
    edges: Edge[];
}

type TabType = 'holes' | 'gaps' | 'questions' | 'diversity';

const InsightsPanel: React.FC<InsightsPanelProps> = ({ isOpen, onClose, nodes, edges }) => {
    const [activeTab, setActiveTab] = useState<TabType>('holes');
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState<any>({});

    // Reset data when closed or graph changes drastically? 
    // For now, let's keep cache until explicit refresh or reopen.
    useEffect(() => {
        if (isOpen && !data[activeTab]) {
            fetchInsights(activeTab);
        }
    }, [isOpen, activeTab]);

    const fetchInsights = async (tab: TabType) => {
        if (nodes.length < 3) {
            setData((prev: any) => ({ ...prev, [tab]: { error: "Need at least 3 nodes for analysis." } }));
            return;
        }

        setLoading(true);
        let result;
        try {
            switch(tab) {
                case 'holes': 
                    result = await generateStructuralHolesInsight(nodes as any, edges); 
                    break;
                case 'gaps':
                    result = await generateKnowledgeGapsInsight(nodes as any, edges);
                    break;
                case 'questions':
                    result = await generateResearchQuestions(nodes as any, edges);
                    break;
                case 'diversity':
                    result = await generateNetworkDiversityInsight(nodes as any);
                    break;
            }
            setData((prev: any) => ({ ...prev, [tab]: result }));
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = () => {
        fetchInsights(activeTab);
    };

    if (!isOpen) return null;

    return (
        <div className="absolute top-16 right-0 bottom-0 w-[400px] glass-panel border-l border-white/10 shadow-glass z-20 flex flex-col animate-slide-in backdrop-blur-2xl">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/5">
                <div className="flex items-center gap-2 text-primary font-bold">
                    <div className="p-1 rounded-full bg-primary/20 shadow-neon">
                        <Sparkles className="w-4 h-4" />
                    </div>
                    AI Insights
                </div>
                <div className="flex items-center gap-2">
                     <button onClick={handleRefresh} className="p-1.5 hover:bg-white/10 rounded-full text-textSecondary transition-colors" title="Refresh Analysis">
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                    <button onClick={onClose} className="p-1.5 hover:bg-white/10 rounded-full text-textSecondary transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 p-3 overflow-x-auto scrollbar-hide border-b border-white/10 bg-black/10">
                {[
                    { id: 'holes', icon: GitMerge, label: 'Holes' },
                    { id: 'gaps', icon: AlertTriangle, label: 'Gaps' },
                    { id: 'questions', icon: Compass, label: 'Research' },
                    { id: 'diversity', icon: PieChart, label: 'Diversity' },
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as TabType)}
                        className={`
                            flex-1 flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold rounded-full transition-all
                            ${activeTab === tab.id ? 'bg-primary text-white shadow-neon' : 'text-textSecondary hover:text-text hover:bg-white/10'}
                        `}
                    >
                        <tab.icon className="w-3.5 h-3.5" />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-5 scrollbar-thin">
                {loading ? (
                    <div className="flex flex-col items-center justify-center h-40 gap-3 text-textSecondary">
                        <div className="relative">
                            <RefreshCw className="w-8 h-8 animate-spin opacity-50" />
                            <Sparkles className="w-4 h-4 text-primary absolute -top-1 -right-1 animate-pulse" />
                        </div>
                        <span className="text-sm">Gemini is analyzing graph patterns...</span>
                    </div>
                ) : (
                    <div className="space-y-6 animate-fade-in">
                        {data[activeTab]?.error && (
                            <div className="p-4 rounded-2xl bg-surfaceHighlight/20 border border-border text-center text-textSecondary">
                                {data[activeTab].error}
                            </div>
                        )}

                        {activeTab === 'holes' && data.holes?.structural_holes?.map((hole: any, i: number) => (
                            <div key={i} className="p-4 rounded-2xl bg-surfaceHighlight/20 border border-white/5 hover:border-white/10 transition-colors space-y-3">
                                <div className="flex items-center justify-between">
                                    <h3 className="font-semibold text-text text-sm">Disconnected Clusters</h3>
                                    <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-black/20 border border-white/5 text-textSecondary">Score: {hole.importance_score}</span>
                                </div>
                                <div className="grid grid-cols-2 gap-2 text-xs">
                                    <div className="p-2 rounded-xl bg-black/20 border border-white/5">
                                        <span className="block text-textSecondary mb-1 uppercase text-[10px] font-bold">Cluster A</span>
                                        {hole.cluster1_summary}
                                    </div>
                                    <div className="p-2 rounded-xl bg-black/20 border border-white/5">
                                        <span className="block text-textSecondary mb-1 uppercase text-[10px] font-bold">Cluster B</span>
                                        {hole.cluster2_summary}
                                    </div>
                                </div>
                                <div>
                                    <span className="text-xs font-bold text-accent block mb-2">Suggested Bridges:</span>
                                    <div className="flex flex-wrap gap-2">
                                        {hole.bridge_concepts?.map((c: string, j: number) => (
                                            <span key={j} className="px-2 py-1 rounded-full bg-accent/10 text-accent text-xs border border-accent/20">
                                                {c}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}

                        {activeTab === 'gaps' && data.gaps?.knowledge_gaps?.map((gap: any, i: number) => (
                            <div key={i} className="p-4 rounded-2xl bg-red-500/5 border border-red-500/10 hover:bg-red-500/10 transition-colors space-y-2">
                                <div className="flex items-center gap-2">
                                    <AlertTriangle className="w-4 h-4 text-red-400" />
                                    <span className="text-sm font-bold text-red-400 uppercase tracking-wide">{gap.gap_type}</span>
                                </div>
                                <p className="text-sm text-text">{gap.description}</p>
                                <div className="pt-2 border-t border-red-500/10">
                                    <span className="text-xs font-semibold text-textSecondary block mb-1">Questions to explore:</span>
                                    <ul className="list-disc list-inside text-xs text-textSecondary/80 space-y-1">
                                        {gap.suggested_research_questions?.map((q: string, j: number) => (
                                            <li key={j}>{q}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        ))}

                        {activeTab === 'questions' && data.questions?.research_questions?.map((q: any, i: number) => (
                            <div key={i} className="flex gap-3 p-4 rounded-2xl bg-surfaceHighlight/20 border border-white/5 hover:border-white/10 transition-colors">
                                <div className="mt-0.5">
                                    <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs border border-primary/20">
                                        {i + 1}
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <h4 className="text-sm font-medium text-text">{q.question}</h4>
                                    <div className="flex gap-2">
                                        <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-black/20 border border-white/5 text-textSecondary">
                                            {q.category}
                                        </span>
                                        <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-black/20 border border-white/5 text-textSecondary">
                                            {q.priority} Priority
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {activeTab === 'diversity' && data.diversity?.diversity_metrics && (
                             <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 rounded-2xl bg-surfaceHighlight/20 border border-white/5 text-center">
                                        <span className="text-3xl font-bold text-text block drop-shadow-md">
                                            {data.diversity.diversity_metrics.diversity_score}
                                        </span>
                                        <span className="text-xs text-textSecondary uppercase tracking-wider">Diversity Score</span>
                                    </div>
                                    <div className="p-4 rounded-2xl bg-surfaceHighlight/20 border border-white/5 text-center">
                                        <span className="text-3xl font-bold text-text block drop-shadow-md">
                                            {data.diversity.diversity_metrics.bias_score}
                                        </span>
                                        <span className="text-xs text-textSecondary uppercase tracking-wider">Bias Score</span>
                                    </div>
                                </div>
                                <div className="p-4 rounded-2xl bg-surfaceHighlight/20 border border-white/5">
                                    <h4 className="text-sm font-bold text-text mb-2">Analysis</h4>
                                    <p className="text-sm text-textSecondary leading-relaxed">
                                        {data.diversity.diversity_metrics.analysis}
                                    </p>
                                </div>
                                <div>
                                     <h4 className="text-xs font-bold text-textSecondary uppercase tracking-wider mb-2">Recommendations</h4>
                                     <ul className="space-y-2">
                                         {data.diversity.diversity_metrics.recommendations?.map((r: string, i: number) => (
                                             <li key={i} className="flex gap-2 text-sm text-text">
                                                 <Lightbulb className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                                                 {r}
                                             </li>
                                         ))}
                                     </ul>
                                </div>
                             </div>
                        )}
                        
                        {!data[activeTab] && !loading && (
                            <div className="text-center text-textSecondary py-10 opacity-60">
                                Click refresh to analyze.
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default InsightsPanel;
