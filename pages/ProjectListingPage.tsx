
import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import CreateProjectModal from '../components/CreateProjectModal';
import EditProjectModal from '../components/EditProjectModal';
import ConfirmationModal from '../components/ConfirmationModal';
import { getProjects, deleteProject } from '../services/storageService';
import { Project } from '../types';
import { Layout, Share2, ArrowRight, Calendar, FileText, Trash2, Pencil, Loader2 } from 'lucide-react';

const ProjectListingPage: React.FC = () => {
    const [projects, setProjects] = useState<Project[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProject, setEditingProject] = useState<Project | null>(null);
    const [projectToDelete, setProjectToDelete] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [theme, setTheme] = useState<'dark' | 'light'>(localStorage.getItem('theme') as any || 'dark');
    
    useEffect(() => {
        const loadProjects = async () => {
            setProjects(await getProjects());
        };
        loadProjects();
    }, [isModalOpen]); // Refresh list when modal closes

    useEffect(() => {
        const html = document.documentElement;
        if (theme === 'dark') {
            html.classList.add('dark');
        } else {
            html.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);

    const handleNavigate = (projectId: string) => {
        window.location.hash = `#/knowledgegraph/${projectId}`;
    };

    const initiateDeleteProject = (e: React.MouseEvent, projectId: string) => {
        // Prevent event from bubbling to the row's click handler
        e.preventDefault();
        e.stopPropagation();
        setProjectToDelete(projectId);
    };

    const handleConfirmDelete = async () => {
        if (!projectToDelete) return;
        
        setIsDeleting(true);
        try {
            // Attempt delete from storage
            const success = await deleteProject(projectToDelete);
            
            if (success) {
                // Update UI only after successful deletion
                setProjects((prevProjects) => prevProjects.filter((p) => p.id !== projectToDelete));
                setProjectToDelete(null);
            } else {
                // In case of error, we just log it as we can't show alert easily if modlas are blocked, 
                // but the modal will close. Ideally we'd show an error state in the modal.
                console.error("Failed to delete project");
            }
        } catch (error) {
            console.error("Delete failed", error);
        } finally {
            setIsDeleting(false);
            // Ensure modal closes even if error (for now, to prevent stuck state)
            if (projectToDelete) setProjectToDelete(null); 
        }
    };

    const handleEditProject = (e: React.MouseEvent, project: Project) => {
        e.preventDefault();
        e.stopPropagation();
        setEditingProject(project);
    };

    const handleUpdateCallback = async () => {
        setProjects(await getProjects());
    };

    const formatDate = (dateString?: string) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        }) + ' at ' + date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Determine gradient style based on theme
    const topGradient = theme === 'dark' 
        ? 'radial-gradient(circle at center, rgba(59,130,246,0.3) 0%, rgba(59,130,246,0) 70%)' 
        : 'radial-gradient(circle at center, rgba(59,130,246,0.1) 0%, rgba(59,130,246,0) 70%)';
        
    const bottomGradient = theme === 'dark' 
        ? 'radial-gradient(circle at center, rgba(139,92,246,0.3) 0%, rgba(139,92,246,0) 70%)' 
        : 'radial-gradient(circle at center, rgba(139,92,246,0.1) 0%, rgba(139,92,246,0) 70%)';
    
    return (
        <div className="flex flex-col h-screen overflow-y-auto bg-background text-text font-sans transition-colors duration-300 relative">
             {/* Ambient Background Orbs */}
             <div 
                className="fixed top-[-20%] left-[-20%] w-[800px] h-[800px] animate-pulse-slow pointer-events-none z-0 opacity-100 transition-opacity duration-500"
                style={{ background: topGradient }}
            ></div>
            <div 
                className="fixed bottom-[-20%] right-[-20%] w-[800px] h-[800px] animate-pulse-slow pointer-events-none z-0 opacity-100 transition-opacity duration-500" 
                style={{ animationDelay: '2s', background: bottomGradient }}
            ></div>

            <Header theme={theme} setTheme={setTheme} showProjectsLink={false} />
            <main className="flex-1 p-8 relative z-10">
                <div className="max-w-7xl mx-auto">
                    <div className="flex items-center justify-between mb-8">
                        <h1 className="text-3xl font-bold tracking-tight">Your Projects</h1>
                        {projects.length > 0 && (
                            <button 
                                onClick={() => setIsModalOpen(true)}
                                className="flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-semibold transition-all bg-primary text-white border-transparent hover:bg-blue-600 shadow-md shadow-blue-500/20"
                            >
                                Create New Project
                            </button>
                        )}
                    </div>

                    {projects.length > 0 ? (
                        <div className="bg-surface border border-border rounded-xl overflow-hidden shadow-sm animate-fade-in">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-surfaceHighlight border-b border-border">
                                        <th className="px-6 py-4 text-xs font-semibold text-textSecondary uppercase tracking-wider w-1/4">Project Name</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-textSecondary uppercase tracking-wider w-2/4">Description</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-textSecondary uppercase tracking-wider w-1/4">Updated</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-textSecondary uppercase tracking-wider text-right w-24">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {projects.map((project) => (
                                        <tr 
                                            key={project.id} 
                                            className="group hover:bg-surfaceHighlight/50 transition-colors"
                                        >
                                            {/* Clickable cells for navigation */}
                                            <td 
                                                className="px-6 py-4 cursor-pointer"
                                                onClick={() => handleNavigate(project.id)}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-gradient-to-br from-primary/10 to-accent/10 rounded-xl flex items-center justify-center text-primary border border-primary/20 group-hover:scale-105 transition-transform">
                                                        <Layout className="w-5 h-5" />
                                                    </div>
                                                    <div>
                                                        <span className="font-semibold text-text group-hover:text-primary transition-colors block">
                                                            {project.name}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td 
                                                className="px-6 py-4 cursor-pointer"
                                                onClick={() => handleNavigate(project.id)}
                                            >
                                                <div className="flex items-start gap-2 text-textSecondary">
                                                    <FileText className="w-4 h-4 mt-0.5 opacity-50 shrink-0" />
                                                    <span className="text-sm line-clamp-2">
                                                        {project.description || <span className="italic opacity-50">No description provided </span>}
                                                    </span>
                                                </div>
                                            </td>
                                            <td 
                                                className="px-6 py-4 cursor-pointer"
                                                onClick={() => handleNavigate(project.id)}
                                            >
                                                <div className="flex items-center gap-2 text-textSecondary whitespace-nowrap">
                                                    <Calendar className="w-4 h-4 opacity-50" />
                                                    <span className="text-sm font-medium">
                                                        {formatDate(project.updatedAt)}
                                                    </span>
                                                </div>
                                            </td>
                                            {/* Action cell - Not clickable for navigation */}
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button 
                                                        type="button"
                                                        onClick={(e) => handleEditProject(e, project)}
                                                        className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-border hover:bg-surfaceHighlight hover:text-primary hover:border-primary/30 text-textSecondary transition-all duration-200"
                                                        title="Edit Project"
                                                    >
                                                        <Pencil className="w-4 h-4 pointer-events-none" />
                                                    </button>
                                                    <button 
                                                        type="button"
                                                        onClick={(e) => initiateDeleteProject(e, project.id)}
                                                        className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-border hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/30 text-textSecondary transition-all duration-200"
                                                        title="Delete Project"
                                                    >
                                                        <Trash2 className="w-4 h-4 pointer-events-none" />
                                                    </button>
                                                    <button 
                                                        type="button"
                                                        onClick={(e) => { 
                                                            e.stopPropagation(); 
                                                            handleNavigate(project.id); 
                                                        }}
                                                        className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-border hover:bg-primary hover:text-white hover:border-primary text-textSecondary transition-all duration-200"
                                                        title="Open Project"
                                                    >
                                                        <ArrowRight className="w-4 h-4 pointer-events-none" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center py-20 border-2 border-dashed border-border rounded-2xl bg-surface/50">
                             <div className="w-16 h-16 bg-surfaceHighlight text-textSecondary rounded-full flex items-center justify-center mx-auto mb-4 border border-border">
                                <Share2 className="w-8 h-8" />
                            </div>
                            <h2 className="text-xl font-semibold text-text mb-2">No Projects Yet</h2>
                            <p className="text-textSecondary mb-6 max-w-sm mx-auto">Your workspace is empty. Create your first project to start visualizing your ideas.</p>
                            <button 
                                onClick={() => setIsModalOpen(true)}
                                className="flex items-center mx-auto gap-2 px-4 py-2 rounded-full border text-sm font-semibold transition-all bg-primary text-white border-transparent hover:bg-blue-600 shadow-md shadow-blue-500/20"
                            >
                                Create New Project
                            </button>
                        </div>
                    )}
                </div>
            </main>
            
            {/* Modals */}
            {isModalOpen && <CreateProjectModal onClose={() => setIsModalOpen(false)} />}
            
            {editingProject && (
                <EditProjectModal 
                    project={editingProject} 
                    onClose={() => setEditingProject(null)} 
                    onUpdate={handleUpdateCallback}
                />
            )}
            
            <ConfirmationModal 
                isOpen={!!projectToDelete}
                title="Delete Project"
                message="Are you sure you want to delete this project? All associated data, including the knowledge graph and entities, will be permanently lost. This action cannot be undone."
                confirmLabel="Delete Project"
                onConfirm={handleConfirmDelete}
                onCancel={() => setProjectToDelete(null)}
                isProcessing={isDeleting}
                variant="danger"
            />
        </div>
    );
};

export default ProjectListingPage;
