
import React, { useState, useEffect, useRef } from 'react';
import { BrainCircuit, Search, FolderKanban, Play, Sun, Moon, ArrowRight } from 'lucide-react';
import { getProjects } from '../services/storageService';
import { Project } from '../types';

interface HeaderProps {
    theme: 'dark' | 'light';
    setTheme: (theme: 'dark' | 'light') => void;
    setSearchQuery?: (query: string) => void;
    showProjectsLink?: boolean;
}

const Header: React.FC<HeaderProps> = ({ theme, setTheme, showProjectsLink = true }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<Project[]>([]);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const searchRef = useRef<HTMLDivElement>(null);

    // Close search on click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setIsSearchOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const query = e.target.value;
        setSearchQuery(query);

        if (query.trim().length > 0) {
            const projects = await getProjects();
            const lowerQuery = query.toLowerCase();
            const queryTerms = lowerQuery.split(/\s+/).filter(t => t.length > 0);

            const filtered = projects.filter(p => {
                const searchSpace = (p.name + " " + p.description).toLowerCase();
                return queryTerms.every(term => searchSpace.includes(term));
            });

            setSearchResults(filtered);
            setIsSearchOpen(true);
        } else {
            setSearchResults([]);
            setIsSearchOpen(false);
        }
    };

    const handleNavigation = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
        e.preventDefault();
        window.location.hash = path;
    };

    return (
        <header className="sticky top-0 z-50 h-16 glass-panel flex items-center justify-between px-6 relative transition-all duration-300">
            {/* Logo and Title - Left Aligned */}
            <div className="flex-shrink-0 z-20">
                <a 
                    href="#/home" 
                    onClick={(e) => handleNavigation(e, '#/home')} 
                    className="flex items-center gap-3 group"
                >
                    <div className="w-9 h-9 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center shadow-neon group-hover:scale-110 transition-transform duration-300 border border-white/20">
                        <BrainCircuit className="w-5 h-5 text-white" />
                    </div>
                    <div className="hidden md:block">
                        <h1 className="text-2xl font-extrabold text-text tracking-tight flex items-center gap-2 drop-shadow-md">
                            <span>Gemini</span>
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Knowledge Graph</span>
                        </h1>
                    </div>
                </a>
            </div>

            {/* Center: Search Box - Absolute Positioned */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 hidden sm:block z-10">
                <div className="relative" ref={searchRef}>
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-textSecondary pointer-events-none" />
                    <input
                        type="text"
                        placeholder="Search a project..."
                        value={searchQuery}
                        onChange={handleSearch}
                        onFocus={() => searchQuery.length > 0 && setIsSearchOpen(true)}
                        className="w-[300px] md:w-[400px] lg:w-[450px] xl:w-[600px] h-9 pl-9 pr-3 rounded-full bg-surfaceHighlight border border-border backdrop-blur-sm text-sm placeholder:text-textSecondary/70 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:bg-surface/80 transition-all text-text shadow-inner"
                    />
                    
                    {/* Search Results Dropdown */}
                    {isSearchOpen && searchQuery && (
                        <div className="absolute top-full mt-2 left-0 w-full glass-panel rounded-2xl overflow-hidden animate-fade-in shadow-glass-hover">
                            {searchResults.length > 0 ? (
                                <div className="max-h-64 overflow-y-auto py-2">
                                    <div className="px-3 py-1.5 text-xs font-semibold text-textSecondary uppercase tracking-wider">
                                        Projects found: {searchResults.length}
                                    </div>
                                    {searchResults.map(project => (
                                        <a 
                                            key={project.id}
                                            href={`#/knowledgegraph/${project.id}`}
                                            className="block px-4 py-3 hover:bg-surfaceHighlight/70 border-b border-border/30 last:border-0 transition-colors group"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setIsSearchOpen(false);
                                                setSearchQuery('');
                                                window.location.hash = `#/knowledgegraph/${project.id}`;
                                            }}
                                        >
                                            <div className="flex items-center justify-between mb-1">
                                                <h4 className="text-sm font-semibold text-text group-hover:text-primary transition-colors">{project.name}</h4>
                                                <ArrowRight className="w-3 h-3 text-textSecondary opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-x-1" />
                                            </div>
                                            <p className="text-xs text-textSecondary line-clamp-1">{project.description}</p>
                                        </a>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-4 text-center text-textSecondary text-sm">
                                    No projects found matching "{searchQuery}"
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-4 z-20">
                {showProjectsLink && (
                    <>
                        <a 
                            href="#/projects" 
                            onClick={(e) => handleNavigation(e, '#/projects')}
                            className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all text-textSecondary hover:text-text hover:bg-surfaceHighlight/50 active:scale-95"
                            title="View all projects"
                        >
                            <FolderKanban className="w-4 h-4" />
                            Projects
                        </a>
                        
                        <div className="h-6 w-px bg-border"></div>
                    </>
                )}

                <button
                    onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                    className="p-2.5 rounded-full text-textSecondary hover:text-text hover:bg-surfaceHighlight/50 transition-all active:rotate-12 active:scale-95"
                    title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
                >
                    {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
                
                <a 
                    href="#/knowledgegraph/demo"
                    onClick={(e) => handleNavigation(e, '#/knowledgegraph/demo')}
                    className="flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 text-sm font-semibold transition-all bg-gradient-to-r from-primary to-blue-600 text-white shadow-neon hover:shadow-glass-hover hover:scale-105 active:scale-95"
                    title="Run a simulated Product Discovery demo"
                >
                    <Play className="w-4 h-4 fill-current" />
                    <span className="hidden sm:inline">Run Demo</span>
                </a>
            </div>
        </header>
    );
};

export default Header;
