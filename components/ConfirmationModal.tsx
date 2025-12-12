
import React from 'react';
import { X, AlertTriangle } from 'lucide-react';

interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  isProcessing?: boolean;
  variant?: 'danger' | 'warning' | 'info';
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ 
    isOpen, 
    title, 
    message, 
    confirmLabel = "Confirm", 
    cancelLabel = "Cancel", 
    onConfirm, 
    onCancel,
    isProcessing = false,
    variant = 'danger'
}) => {
    if (!isOpen) return null;

    const getColors = () => {
        switch(variant) {
            case 'danger': return { icon: 'text-red-500', button: 'bg-red-500 hover:bg-red-600 shadow-red-500/20' };
            case 'warning': return { icon: 'text-orange-500', button: 'bg-orange-500 hover:bg-orange-600 shadow-orange-500/20' };
            case 'info': return { icon: 'text-primary', button: 'bg-primary hover:bg-blue-600 shadow-blue-500/20' };
            default: return { icon: 'text-red-500', button: 'bg-red-500 hover:bg-red-600 shadow-red-500/20' };
        }
    };
    
    const colors = getColors();

    return (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in" onClick={!isProcessing ? onCancel : undefined}>
            <div 
                className="bg-surface w-full max-w-md rounded-3xl border border-border shadow-2xl overflow-hidden" 
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between p-5 border-b border-border bg-surfaceHighlight/30">
                    <h2 className="text-xl font-bold text-text flex items-center gap-2">
                        <AlertTriangle className={`w-5 h-5 ${colors.icon}`} />
                        {title}
                    </h2>
                    <button 
                        onClick={onCancel} 
                        className="p-1 rounded-full hover:bg-border/50 transition-colors" 
                        disabled={isProcessing}
                    >
                        <X className="w-5 h-5 text-textSecondary" />
                    </button>
                </div>
                
                <div className="p-6">
                    <p className="text-textSecondary leading-relaxed">{message}</p>
                </div>

                <div className="flex justify-end gap-3 p-6 pt-0">
                    <button 
                        type="button" 
                        onClick={onCancel} 
                        disabled={isProcessing}
                        className="px-4 py-2 rounded-full text-sm font-semibold text-textSecondary hover:bg-surfaceHighlight disabled:opacity-50"
                    >
                        {cancelLabel}
                    </button>
                    <button 
                        type="button" 
                        onClick={onConfirm} 
                        disabled={isProcessing}
                        className={`px-4 py-2 rounded-full text-sm font-semibold text-white shadow-md flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all ${colors.button}`}
                    >
                         {isProcessing ? "Processing..." : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmationModal;
