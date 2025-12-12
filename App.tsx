
import React, { useState, useEffect } from 'react';
import { ReactFlowProvider } from 'reactflow';

import HomePage from './pages/HomePage';
import ProjectListingPage from './pages/ProjectListingPage';
import KnowledgeGraphPage from './pages/KnowledgeGraphPage';
import { clearProjectData } from './services/storageService';

const NotFound = () => (
    <div className="flex items-center justify-center h-screen text-text">
        <div className="text-center">
            <h1 className="text-4xl font-bold">404</h1>
            <p className="text-textSecondary">Page Not Found</p>
            <a href="#/home" className="text-primary hover:underline mt-4 inline-block">Go Home</a>
        </div>
    </div>
);

const App: React.FC = () => {
    const [route, setRoute] = useState(window.location.hash);

    useEffect(() => {
        const handleHashChange = () => {
            setRoute(window.location.hash);
        };

        window.addEventListener('hashchange', handleHashChange);
        
        // Initial route setup
        if (!window.location.hash) {
            window.location.hash = '#/home';
        }

        return () => {
            window.removeEventListener('hashchange', handleHashChange);
        };
    }, []);

    const renderPage = () => {
        // Normalize path: remove hash and leading/trailing slashes for consistent parsing
        let path = route.replace(/^#/, '');
        
        // Handle root redirect
        if (path === '' || path === '/') {
             window.location.hash = '#/home';
             return null;
        }

        // Split into segments (filtering out empty strings created by leading slashes)
        const segments = path.split('/').filter(Boolean);
        // Normalize page to lowercase for case-insensitive matching
        const page = segments[0]?.toLowerCase();
        const params = segments.slice(1);

        // Check for demo reset
        if (page === 'knowledgegraph' && params[0] === 'demo') {
            clearProjectData('demo');
        }

        switch (page) {
            case 'home':
                return <HomePage />;
            case 'projects':
                return <ProjectListingPage />;
            case 'knowledgegraph':
                const projectId = params[0];
                if (projectId) {
                    return <KnowledgeGraphPage projectId={projectId} />;
                }
                // If no project ID, redirect to projects list
                window.location.hash = '#/projects';
                return null;
            default:
                return <NotFound />;
        }
    };

    return (
        <ReactFlowProvider>
            {renderPage()}
        </ReactFlowProvider>
    );
};

export default App;
