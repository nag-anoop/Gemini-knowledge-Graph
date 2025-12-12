
import React, { useState } from 'react';
import { X, Plus, Type, FileText, AlignLeft } from 'lucide-react';
import { NodeType } from '../types';

interface ManualAddNodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { summary: string; type: NodeType; content: string }) => void;
}

const ManualAddNodeModal: React.FC<ManualAddNodeModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [summary, setSummary] = useState('');
  const [type, setType] = useState<NodeType>(NodeType.Feature);
  const [content, setContent] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!summary.trim()) return;
    
    onSubmit({
      summary,
      type,
      content: content.trim() || summary // Fallback to summary if content empty
    });
    
    // Reset
    setSummary('');
    setContent('');
    setType(NodeType.Feature);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
        <div className="bg-surface w-full max-w-md rounded-3xl border border-border shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-border bg-surfaceHighlight/30">
                <h2 className="text-lg font-bold text-text flex items-center gap-2">
                    <Plus className="w-5 h-5 text-primary" />
                    Add New Node
                </h2>
                <button onClick={onClose} className="p-1 rounded-full hover:bg-border/50 transition-colors">
                    <X className="w-5 h-5 text-textSecondary" />
                </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                    <label className="block text-xs font-bold text-textSecondary uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                        <AlignLeft className="w-3.5 h-3.5" /> Summary (Label) <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        value={summary}
                        onChange={(e) => setSummary(e.target.value)}
                        placeholder="e.g., Dark Mode Support"
                        className="w-full h-10 px-3 rounded-xl bg-surfaceHighlight border border-border text-sm text-text placeholder:text-textSecondary focus:outline-none focus:ring-2 focus:ring-primary"
                        autoFocus
                        required
                    />
                </div>

                <div>
                    <label className="block text-xs font-bold text-textSecondary uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                        <Type className="w-3.5 h-3.5" /> Node Type
                    </label>
                    <div className="relative">
                        <select
                            value={type}
                            onChange={(e) => setType(e.target.value as NodeType)}
                            className="w-full h-10 px-3 rounded-xl bg-surfaceHighlight border border-border text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary appearance-none cursor-pointer"
                        >
                            {Object.values(NodeType).map((t) => (
                                <option key={t} value={t}>{t}</option>
                            ))}
                        </select>
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-textSecondary">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                        </div>
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-bold text-textSecondary uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5" /> Detailed Content (Optional)
                    </label>
                    <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Additional context or description..."
                        rows={3}
                        className="w-full px-3 py-2 rounded-xl bg-surfaceHighlight border border-border text-sm text-text placeholder:text-textSecondary resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-border mt-2">
                    <button type="button" onClick={onClose} className="px-4 py-2 rounded-full text-sm font-semibold text-textSecondary hover:bg-surfaceHighlight hover:text-text transition-colors">
                        Cancel
                    </button>
                    <button type="submit" className="px-4 py-2 rounded-full text-sm font-semibold bg-primary text-white hover:bg-blue-600 shadow-md shadow-blue-500/20 transition-all">
                        Create Node
                    </button>
                </div>
            </form>
        </div>
    </div>
  );
};

export default ManualAddNodeModal;
