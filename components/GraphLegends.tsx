
import React from 'react';
import { NodeType } from '../types';

const LEGEND_ITEMS = [
    { type: NodeType.Problem, color: 'bg-red-500', icon: '🚨' },
    { type: NodeType.Solution, color: 'bg-green-500', icon: '💡' },
    { type: NodeType.Feature, color: 'bg-blue-500', icon: '✨' },
    { type: NodeType.UserSegment, color: 'bg-yellow-500', icon: '👥' },
    { type: NodeType.Metric, color: 'bg-purple-500', icon: '📈' },
    { type: NodeType.Risk, color: 'bg-orange-500', icon: '⚠️' },
    { type: NodeType.Opportunity, color: 'bg-teal-500', icon: '🚀' },
    { type: NodeType.Assumption, color: 'bg-gray-500', icon: '🤔' },
];

const GraphLegends: React.FC = () => {
  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-4 px-4 py-2 bg-surface/80 backdrop-blur-md border border-border rounded-full shadow-lg transition-colors duration-300">
            {LEGEND_ITEMS.map(item => (
                <div key={item.type} className="flex items-center gap-2" title={item.type}>
                    <div className={`w-3 h-3 rounded-full ${item.color}`}></div>
                    <span className="text-xs font-medium text-textSecondary">{item.icon}</span>
                </div>
            ))}
        </div>
    </div>
  );
};

export default GraphLegends;
