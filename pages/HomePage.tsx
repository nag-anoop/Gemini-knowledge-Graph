
import React, { useEffect, useState } from 'react';
import Header from '../components/Header';
import { Sparkles, Layout, Share2 } from 'lucide-react';

const HomePage: React.FC = () => {
    const [theme, setTheme] = useState<'dark' | 'light'>(localStorage.getItem('theme') as any || 'dark');
    
    useEffect(() => {
        const html = document.documentElement;
        if (theme === 'dark') {
            html.classList.add('dark');
        } else {
            html.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);

    const handleNavigation = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
        e.preventDefault();
        window.location.hash = path;
    };

    // Determine gradient style based on theme - Increased opacity for Dark Mode to restore glow
    const topGradient = theme === 'dark' 
        ? 'radial-gradient(circle at center, rgba(59,130,246,0.45) 0%, rgba(59,130,246,0) 70%)' 
        : 'radial-gradient(circle at center, rgba(59,130,246,0.15) 0%, rgba(59,130,246,0) 70%)';
        
    const bottomGradient = theme === 'dark' 
        ? 'radial-gradient(circle at center, rgba(139,92,246,0.45) 0%, rgba(139,92,246,0) 70%)' 
        : 'radial-gradient(circle at center, rgba(139,92,246,0.15) 0%, rgba(139,92,246,0) 70%)';

    return (
        <div className="flex flex-col h-screen overflow-hidden bg-background text-text font-sans transition-colors duration-300 relative">
             {/* Ambient Background Orbs */}
            <div 
                className="absolute top-[-20%] left-[-20%] w-[800px] h-[800px] animate-pulse-slow pointer-events-none z-0 opacity-100 transition-opacity duration-500"
                style={{ background: topGradient }}
            ></div>
            <div 
                className="absolute bottom-[-20%] right-[-20%] w-[800px] h-[800px] animate-pulse-slow pointer-events-none z-0 opacity-100 transition-opacity duration-500" 
                style={{ animationDelay: '2s', background: bottomGradient }}
            ></div>
            
            <Header theme={theme} setTheme={setTheme} />
            <main className="flex-1 flex items-center justify-center p-8 relative z-10">
                <div className="text-center max-w-4xl mx-auto glass-panel p-10 rounded-3xl shadow-glass">
                    <div className="inline-block mb-6 px-4 py-2 bg-primary/10 text-primary border border-primary/20 rounded-full text-sm font-medium animate-fade-in backdrop-blur-md">
                        <Sparkles className="w-4 h-4 inline-block mr-2 -mt-0.5" />
                        Powered by Google Gemini
                    </div>
                    <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter mb-4 text-transparent bg-clip-text bg-gradient-to-r from-text to-textSecondary animate-slide-in drop-shadow-sm pb-1">
                        Visualize, Connect, and Discover
                    </h1>
                    <p className="text-lg md:text-xl max-w-2xl mx-auto text-textSecondary/90 mb-8 animate-slide-in leading-relaxed" style={{ animationDelay: '0.1s' }}>
                        Gemini Knowledge Graph is an AI-powered system to transform your raw thoughts, ideas, and research into structured, interconnected visual graphs. Uncover hidden relationships and accelerate your product discovery process.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-in" style={{ animationDelay: '0.2s' }}>
                        <a 
                            href="#/projects"
                            onClick={(e) => handleNavigation(e, '#/projects')}
                            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 rounded-full border border-white/10 text-base font-bold transition-all bg-primary text-white hover:bg-blue-600 shadow-neon hover:shadow-glass-hover hover:scale-105 active:scale-95"
                        >
                            Go to My Projects
                        </a>
                        <a 
                            href="#/knowledgegraph/demo"
                            onClick={(e) => handleNavigation(e, '#/knowledgegraph/demo')}
                            className={`w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 rounded-full border text-base font-bold transition-all backdrop-blur-md hover:scale-105 active:scale-95 ${theme === 'dark' ? 'bg-white/5 border-white/10 hover:bg-white/10 text-text' : 'bg-black/5 border-black/10 hover:bg-black/10 text-text'}`}
                        >
                            Run Live Demo
                        </a>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default HomePage;
