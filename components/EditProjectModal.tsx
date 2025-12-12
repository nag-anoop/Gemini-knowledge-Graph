
import React, { useState, useEffect } from 'react';
import { X, Pencil } from 'lucide-react';
import { updateProject } from '../services/storageService';
import { Project } from '../types';

interface EditProjectModalProps {
  project: Project;
  onClose: () => void;
  onUpdate: () => void;
}

const EditProjectModal: React.FC<EditProjectModalProps> = ({ project, onClose, onUpdate }) => {
    const [name, setName] = useState(project.name);
    const [description, setDescription] = useState(project.description);
    const [error, setError] = useState('');

    useEffect(() => {
        setName(project.name);
        setDescription(project.description);
    }, [project]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) {
            setError('Project Name is required.');
            return;
        }
        await updateProject(project.id, name, description);
        onUpdate();
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in" onClick={onClose}>
            <div 
                className="bg-surface w-full max-w-lg rounded-3xl border border-border shadow-2xl overflow-hidden" 
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between p-5 border-b border-border bg-surfaceHighlight/30">
                    <h2 className="text-xl font-bold text-text flex items-center gap-2">
                        <Pencil className="w-5 h-5 text-primary" />
                        Edit Project
                    </h2>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-border/50 transition-colors">
                        <X className="w-5 h-5 text-textSecondary" />
                    </button>
                </div>
                
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label htmlFor="edit-project-name" className="block text-sm font-medium text-textSecondary mb-1">Project Name</label>
                        <input
                            id="edit-project-name"
                            type="text"
                            value={name}
                            onChange={(e) => {
                                setName(e.target.value);
                                if (error) setError('');
                            }}
                            className="w-full h-10 px-3 rounded-xl bg-surfaceHighlight border border-border text-sm text-text placeholder:text-textSecondary focus:outline-none focus:ring-2 focus:ring-primary"
                            autoFocus
                        />
                        {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
                    </div>
                    <div>
                        <label htmlFor="edit-project-description" className="block text-sm font-medium text-textSecondary mb-1">Description (Optional)</label>
                        <textarea
                            id="edit-project-description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={3}
                            className="w-full px-3 py-2 rounded-xl bg-surfaceHighlight border border-border text-sm text-text placeholder:text-textSecondary resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 rounded-full text-sm font-semibold text-textSecondary hover:bg-surfaceHighlight">
                            Cancel
                        </button>
                        <button type="submit" className="px-4 py-2 rounded-full text-sm font-semibold bg-primary text-white hover:bg-blue-600">
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditProjectModal;
