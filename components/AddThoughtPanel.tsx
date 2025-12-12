
import React, { useState, useRef, useEffect } from 'react';
import { Loader2, Send, Sparkles, MessageSquarePlus, Maximize2, Minimize2, FlaskConical, CornerDownLeft, X, Paperclip } from 'lucide-react';

interface AddThoughtPanelProps {
  onAddThought: (text: string) => Promise<void>;
  onResearchThought: (text: string) => Promise<string | undefined>;
  isProcessing: boolean;
  demoContent?: string;
}

const AddThoughtPanel: React.FC<AddThoughtPanelProps> = ({ onAddThought, onResearchThought, isProcessing, demoContent }) => {
  const [text, setText] = useState('');
  const [isExpanded, setIsExpanded] = useState(true);
  const [isResearching, setIsResearching] = useState(false);
  const [researchResult, setResearchResult] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync text with demoContent if provided
  useEffect(() => {
    if (typeof demoContent === 'string') {
        setText(demoContent);
        // Auto expand if there is content coming from demo
        if (demoContent.length > 0 && !isExpanded) {
            setIsExpanded(true);
        }
    }
  }, [demoContent]); // Removed isExpanded from deps to avoid fighting user toggling if content is static, but usually good for typing

  // Auto-focus when expanded
  useEffect(() => {
    if (isExpanded && textareaRef.current && !isProcessing && !isResearching) {
      setTimeout(() => textareaRef.current?.focus(), 100);
    }
  }, [isExpanded, isProcessing, isResearching]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [text]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || isProcessing || isResearching) return;
    await onAddThought(text);
    setText('');
    setResearchResult(null); // Clear research on submit
    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.focus();
    }
  };

  const handleResearch = async () => {
    if (!text.trim() || isProcessing || isResearching) return;
    setIsResearching(true);
    setResearchResult(null);
    try {
        const result = await onResearchThought(text);
        if (result) {
            setResearchResult(result);
        }
    } catch (e) {
        // Error toast is handled by parent component
    } finally {
        setIsResearching(false);
    }
  };

  const handleFeedResearch = () => {
    if (researchResult) {
        setText(researchResult);
        setResearchResult(null);
        textareaRef.current?.focus();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        const content = event.target?.result as string;
        if (content) {
            setText((prev) => {
                const newText = prev ? `${prev}\n\n${content}` : content;
                return newText;
            });
            // Focus textarea and trigger resize via effect
            if (textareaRef.current) {
                textareaRef.current.focus();
            }
        }
    };
    reader.readAsText(file);
    // Reset file input so the same file can be selected again if needed
    e.target.value = '';
  };

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="absolute bottom-6 left-6 z-40 flex flex-col items-start font-sans">
      <div 
        className={`
            group flex flex-col glass-panel shadow-glass
            transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] origin-bottom-left overflow-hidden rounded-3xl
            ${isExpanded ? 'w-[450px] opacity-100 translate-y-0' : 'w-[200px] opacity-90 translate-y-0 hover:bg-surfaceHighlight/50 cursor-pointer'}
            ${isProcessing || isResearching ? 'ring-2 ring-primary/50' : ''}
        `}
      >
        {/* Header / Toggle Button */}
        <div 
            onClick={!isExpanded ? toggleExpand : undefined}
            title={isExpanded ? "Collapse panel" : "Expand to add thoughts"}
            className={`
                flex items-center justify-between px-4 py-3 select-none 
                transition-colors duration-300 border-b
                ${isExpanded ? 'bg-surfaceHighlight/30 border-border/50' : 'bg-transparent border-transparent hover:bg-surfaceHighlight/30 cursor-pointer'}
            `}
        >
             <div className="flex items-center gap-2.5">
                <div className={`
                    flex items-center justify-center w-8 h-8 rounded-full transition-all duration-300
                    ${isExpanded ? 'bg-primary text-white shadow-neon' : 'bg-surfaceHighlight/50 text-textSecondary group-hover:text-white group-hover:bg-primary/80'}
                `}>
                    <MessageSquarePlus className="w-4 h-4" />
                </div>
                <span className={`text-sm font-semibold tracking-tight transition-colors ${isExpanded ? 'text-text' : 'text-textSecondary group-hover:text-text'}`}>
                    Add Thoughts
                </span>
             </div>
             <button onClick={isExpanded ? toggleExpand : undefined} className="text-textSecondary group-hover:text-text transition-colors cursor-pointer hover:bg-white/10 p-1 rounded-full">
                {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
             </button>
        </div>

        {/* Collapsible Content Area */}
         <div className={`
            flex flex-col transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] bg-transparent
            ${isExpanded ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'}
         `}>
             <form onSubmit={handleSubmit} className="relative flex flex-col">
                <div className="p-1 relative">
                    
                    {/* Research Result Panel */}
                    {researchResult && (
                        <div className="mx-3 my-2 p-3 rounded-2xl bg-primary/10 border border-primary/20 animate-fade-in backdrop-blur-sm">
                            <div className="flex justify-between items-center mb-2">
                                <h4 className="text-xs font-bold text-primary flex items-center gap-1.5"><Sparkles className="w-3 h-3"/> Research Insights</h4>
                                <button onClick={() => setResearchResult(null)} className="p-1 rounded-full hover:bg-primary/10 text-primary/70">
                                    <X className="w-3 h-3" />
                                </button>
                            </div>
                            <div className="max-h-48 overflow-y-auto pr-2 text-xs text-textSecondary/90 leading-relaxed mb-3 scrollbar-thin" style={{ whiteSpace: 'pre-wrap' }}>
                                {researchResult}
                            </div>
                            <button
                                type="button"
                                onClick={handleFeedResearch}
                                className="w-full flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-full bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20 transition-all active:scale-95"
                            >
                                <CornerDownLeft className="w-3 h-3" /> Feed to Input
                            </button>
                        </div>
                    )}
                    
                    <label htmlFor="thought-input" className="sr-only">Input thought</label>
                    <textarea
                        ref={textareaRef}
                        id="thought-input"
                        title="Enter your product ideas, feedback, or metrics here"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Describe a product problem, solution, or feature idea..."
                        className="w-full min-h-[100px] max-h-[300px] bg-transparent text-text placeholder:text-textSecondary/60 text-[15px] px-4 py-4 focus:outline-none resize-none leading-relaxed tracking-wide"
                        disabled={isProcessing || isResearching}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSubmit(e);
                            }
                        }}
                    />
                    
                    {/* Floating Send Button Area */}
                    <div className="flex items-center justify-between px-3 pb-3 pt-2">
                        {/* Status Indicators & Research Button */}
                        <div className="flex items-center gap-2 pl-1 h-8">
                            <div className="relative flex items-center">
                                <button
                                    type="button"
                                    onClick={handleResearch}
                                    disabled={!text.trim() || isProcessing || isResearching}
                                    className={`peer flex items-center gap-1.5 text-xs font-semibold transition-all px-2 py-1.5 rounded-full
                                    ${!text.trim() || isProcessing || isResearching
                                        ? 'text-textSecondary/50 cursor-not-allowed'
                                        : 'text-textSecondary hover:text-primary hover:bg-primary/5 active:scale-95'
                                    }`}
                                >
                                    {isResearching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FlaskConical className="w-3.5 h-3.5" />}
                                    {isResearching ? 'Researching...' : 'Research'}
                                </button>
                                
                                {/* Custom Tooltip */}
                                <div className="absolute bottom-full left-0 mb-3 w-72 p-4 glass-panel shadow-glass rounded-xl opacity-0 peer-hover:opacity-100 transition-all duration-200 pointer-events-none transform translate-y-1 peer-hover:translate-y-0 z-50">
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="p-1.5 rounded-md bg-primary/20 text-primary">
                                            <Sparkles className="w-4 h-4" />
                                        </div>
                                        <span className="font-semibold text-text text-sm">AI Research Assistant</span>
                                    </div>
                                    <p className="text-xs leading-relaxed text-textSecondary">
                                        Analyze your input against the current graph context to discover hidden relationships, validate assumptions, and identify gaps.
                                    </p>
                                    {/* Arrow */}
                                    <div className="absolute -bottom-1.5 left-6 w-3 h-3 bg-surface border-r border-b border-border transform rotate-45"></div>
                                </div>
                            </div>
                        </div>

                        {/* Right Action Buttons */}
                        <div className="flex items-center gap-3">
                            {/* File Upload */}
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                className="hidden" 
                                accept=".txt,.md,.json,.csv,.xml,.js,.ts,.tsx,.html,.css"
                                onChange={handleFileUpload}
                            />
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isProcessing || isResearching}
                                className={`
                                    p-2 rounded-full transition-all active:scale-95
                                    ${isProcessing || isResearching ? 'text-textSecondary/30 cursor-not-allowed' : 'text-textSecondary hover:text-primary hover:bg-primary/10'}
                                `}
                                title="Upload file (Text, Markdown, Code)"
                            >
                                <Paperclip className="w-5 h-5" />
                            </button>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={!text.trim() || isProcessing || isResearching}
                                title="Generate"
                                className={`
                                    w-10 h-10 flex items-center justify-center rounded-full transition-all duration-200 border border-white/10
                                    ${!text.trim() || isProcessing || isResearching
                                        ? 'bg-surfaceHighlight text-textSecondary cursor-not-allowed' 
                                        : 'bg-primary text-white hover:bg-blue-500 shadow-neon hover:shadow-glass-hover hover:scale-105 active:scale-90'}
                                `}
                            >
                                {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 ml-0.5" />}
                            </button>
                        </div>
                    </div>
                </div>
             </form>
         </div>
      </div>
    </div>
  );
};

export default AddThoughtPanel;
