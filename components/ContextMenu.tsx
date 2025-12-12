
import React, { useEffect, useRef } from 'react';
import { PlusCircle, Trash2 } from 'lucide-react';

interface ContextMenuProps {
  x: number;
  y: number;
  onAddNode?: () => void;
  onDeleteNode?: () => void;
  onClose: () => void;
}

const ContextMenu: React.FC<ContextMenuProps> = ({ x, y, onAddNode, onDeleteNode, onClose }) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  return (
    <div
      ref={menuRef}
      style={{ top: y, left: x }}
      className="absolute z-50 min-w-[160px] bg-surface/95 backdrop-blur-xl border border-border rounded-lg shadow-xl animate-fade-in overflow-hidden py-1"
    >
      {onAddNode && (
        <button
          onClick={() => {
            onAddNode();
            onClose();
          }}
          className="w-full text-left px-4 py-3 flex items-center gap-2 text-sm font-medium text-text hover:bg-primary/10 hover:text-primary transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          Add Node Here
        </button>
      )}
      
      {onDeleteNode && (
        <button
          onClick={() => {
            onDeleteNode();
            onClose();
          }}
          className="w-full text-left px-4 py-3 flex items-center gap-2 text-sm font-medium text-red-500 hover:bg-red-500/10 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          Delete Node
        </button>
      )}
    </div>
  );
};

export default ContextMenu;
