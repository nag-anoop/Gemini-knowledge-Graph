
import React, { useState } from 'react';
import { X, FolderPlus } from 'lucide-react';
import { createProject } from '../services/storageService';

interface CreateProjectModalProps {
  onClose: () => void;
}

const CreateProjectModal: React.FC<CreateProjectModalProps> = ({ onClose }) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) {
            setError('Project Name is required.');
            return;
        }
        const newProject = await createProject(name, description);
        // Navigate to the new project's canvas and close modal
        window.location.hash = `#/knowledgegraph/${newProject.id}`;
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
                        <FolderPlus className="w-5 h-5 text-primary" />
                        Create New Project
                    </h2>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-border/50 transition-colors">
                        <X className="w-5 h-5 text-textSecondary" />
                    </button>
                </div>
                
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label htmlFor="project-name" className="block text-sm font-medium text-textSecondary mb-1">Project Name</label>
                        <input
                            id="project-name"
                            type="text"
                            value={name}
                            onChange={(e) => {
                                setName(e.target.value);
                                if (error) setError('');
                            }}
                            placeholder="e.g., Q3 Product Launch"
                            className="w-full h-10 px-3 rounded-xl bg-surfaceHighlight border border-border text-sm placeholder:text-textSecondary focus:outline-none focus:ring-2 focus:ring-primary"
                            autoFocus
                        />
                        {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
                    </div>
                    <div>
                        <label htmlFor="project-description" className="block text-sm font-medium text-textSecondary mb-1">Description (Optional)</label>
                        <textarea
                            id="project-description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="A brief description of what this project is about."
                            rows={3}
                            className="w-full px-3 py-2 rounded-xl bg-surfaceHighlight border border-border text-sm placeholder:text-textSecondary resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 rounded-full text-sm font-semibold text-textSecondary hover:bg-surfaceHighlight">
                            Cancel
                        </button>
                        <button type="submit" className="px-4 py-2 rounded-full text-sm font-semibold bg-primary text-white hover:bg-blue-600">
                            Create Project
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateProjectModal;
