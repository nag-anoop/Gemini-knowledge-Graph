
import React from 'react';
import { X, FileJson, FileText, Table, Download } from 'lucide-react';
import { Node, Edge } from 'reactflow';
import { NodeType } from '../types';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  nodes: Node[];
  edges: Edge[];
}

const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose, nodes, edges }) => {
  if (!isOpen) return null;

  const downloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // --- Standard Exporters ---

  const handleExportJSON = () => {
    const data = {
        metadata: {
            exported_at: new Date().toISOString(),
            version: "1.0",
            node_count: nodes.length,
            edge_count: edges.length,
        },
        nodes: nodes.map(n => n.data),
        edges: edges.map(e => ({
            source: e.source,
            target: e.target,
            relationship: e.data?.relationshipType,
            strength: e.data?.strength,
            rationale: e.data?.rationale
        }))
    };
    downloadFile(JSON.stringify(data, null, 2), 'knowledge_graph.json', 'application/json');
  };

  const handleExportMarkdown = () => {
    let md = `# Knowledge Graph Export\n\n`;
    md += `**Date:** ${new Date().toLocaleString()}\n`;
    md += `**Nodes:** ${nodes.length} | **Edges:** ${edges.length}\n\n`;
    
    md += `## Concepts\n`;
    nodes.forEach(n => {
        md += `### ${n.data.summary} (${n.data.type})\n`;
        md += `- **Content:** ${n.data.content}\n`;
        md += `- **Confidence:** ${(n.data.confidence * 100).toFixed(0)}%\n`;
        if (n.data.pagerank) md += `- **Importance Score:** ${n.data.pagerank.toFixed(4)}\n`;
        md += `\n`;
    });

    md += `## Relationships\n`;
    edges.forEach(e => {
        const source = nodes.find(n => n.id === e.source)?.data.summary || e.source;
        const target = nodes.find(n => n.id === e.target)?.data.summary || e.target;
        md += `- **${source}** ${e.label} **${target}**\n`;
        if (e.data?.rationale) md += `  - *Rationale:* ${e.data.rationale}\n`;
    });

    downloadFile(md, 'knowledge_graph.md', 'text/markdown');
  };

  const handleExportCSVNodes = () => {
    const headers = ['ID', 'Type', 'Summary', 'Content', 'Confidence', 'PageRank'];
    const rows = nodes.map(n => [
        n.id,
        n.data.type,
        `"${n.data.summary.replace(/"/g, '""')}"`,
        `"${n.data.content.replace(/"/g, '""')}"`,
        n.data.confidence,
        n.data.pagerank || 0
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    downloadFile(csvContent, 'nodes.csv', 'text/csv');
  };

  const handleExportCSVEdges = () => {
    const headers = ['SourceID', 'TargetID', 'Type', 'Rationale', 'Strength'];
    const rows = edges.map(e => [
        e.source,
        e.target,
        e.label || e.data?.relationshipType,
        `"${(e.data?.rationale || '').replace(/"/g, '""')}"`,
        e.data?.strength || 0
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    downloadFile(csvContent, 'relationships.csv', 'text/csv');
  };
  
  // --- AI-Ready POC Spec Generator ---

  const handleExportPOCSpec = () => {
    // 1. Helper function to categorize nodes for easier access
    const categorizedNodes: { [key: string]: Node[] } = {};
    nodes.forEach(node => {
        const type = node.data.type;
        if (!categorizedNodes[type]) {
            categorizedNodes[type] = [];
        }
        categorizedNodes[type].push(node);
    });

    // 2. Helper to find connected nodes for context
    const getConnectedNodes = (nodeId: string, direction: 'in' | 'out') => {
        const connectedEdges = (direction === 'in')
            ? edges.filter(e => e.target === nodeId)
            : edges.filter(e => e.source === nodeId);
        
        return connectedEdges.map(e => {
            const connectedNodeId = (direction === 'in') ? e.source : e.target;
            const node = nodes.find(n => n.id === connectedNodeId);
            return node;
        }).filter((n): n is Node => !!n);
    };

    // 3. Build Markdown Spec
    let spec = `# Proof-of-Concept (POC) Specification\n\n`;
    spec += `This document outlines requirements for a new application based on an analyzed knowledge graph. It is designed to be self-sufficient for an AI code generation system.\n\n`;

    spec += `## 1. Executive Summary & Goals\n\n`;
    spec += `The primary goal is to address key user problems by developing a targeted set of features. The system aims to solve:\n\n`;
    (categorizedNodes[NodeType.Problem] || []).forEach(p => spec += `- **Problem:** ${p.data.summary}\n`);
    spec += `\nSuccess will be measured by:\n\n`;
    (categorizedNodes[NodeType.Metric] || []).forEach(m => spec += `- **Metric:** Improvement in "${m.data.summary}".\n`);
    spec += `\n`;

    spec += `## 2. User Roles & Personas\n\n`;
    const userSegments = categorizedNodes[NodeType.UserSegment] || [];
    if (userSegments.length > 0) {
        userSegments.forEach(u => spec += `- **${u.data.summary}**: ${u.data.content}\n`);
    } else {
        spec += `- **Primary User**: A general user persona. (No specific user segments were defined).\n`;
    }
    spec += `\n`;

    spec += `## 3. Functional Requirements (User Stories)\n\n`;
    const features = (categorizedNodes[NodeType.Feature] || []).sort((a, b) => (b.data.pagerank || 0) - (a.data.pagerank || 0));
    if (features.length > 0) {
        features.forEach((feature, index) => {
            spec += `### 3.${index + 1} Feature: ${feature.data.summary}\n\n`;
            spec += `- **Description**: ${feature.data.content}\n`;
            const solvesProblems = getConnectedNodes(feature.id, 'in').filter(n => n.data.type === NodeType.Problem);
            if (solvesProblems.length > 0) {
                spec += `- **Solves**: Addresses the problem of "${solvesProblems[0].data.summary}".\n`;
            }
            spec += `- **Priority**: ${(feature.data.pagerank || 0) > 0.05 ? 'High' : 'Medium'}\n\n`;
        });
    } else {
        spec += `No specific features were defined. Core functionality should address the defined problems.\n\n`;
    }

    spec += `## 4. Data Architecture & Models\n\n`;
    spec += `The system should include the following data models:\n\n`;
    Object.keys(categorizedNodes).forEach(type => {
        spec += `- **${type} Model**: Stores information for \`${type}\` concepts (e.g., summary, description).\n`;
    });
    spec += `- A **Relationships Model** must exist to link these entities.\n\n`;
    
    spec += `## 5. Non-Functional Requirements\n\n`;
    spec += `- **Performance**: App loads < 3s. API responses < 500ms.\n`;
    spec += `- **Security**: Implement RBAC. Encrypt all user data at rest and in transit. Use JWT/OAuth.\n`;
    spec += `- **Scalability**: Architecture must handle a 10x increase in user load over one year.\n`;
    spec += `- **Usability**: The UI must be responsive and accessible (WCAG 2.1 AA).\n\n`;

    spec += `## 6. Recommended Technology Stack\n\n`;
    spec += `- **Frontend**: React (Next.js) with TypeScript and Tailwind CSS.\n`;
    spec += `- **Backend**: Node.js (NestJS) with TypeScript. Use Prisma ORM.\n`;
    spec += `- **Database**: PostgreSQL.\n`;
    spec += `- **Deployment**: Dockerized containers on a cloud provider (Vercel/AWS).\n\n`;
    
    spec += `## 7. Implementation Roadmap\n\n`;
    spec += `### Milestone 1: Minimum Viable Product (MVP)\n\n`;
    features.filter(f => (f.data.pagerank || 0) > 0.05).forEach(f => spec += `- Implement feature: **${f.data.summary}**\n`);
    spec += `- Setup core database schema and authentication.\n\n`;
    spec += `### Milestone 2: Version 2\n\n`;
    features.filter(f => (f.data.pagerank || 0) <= 0.05).forEach(f => spec += `- Implement feature: **${f.data.summary}**\n`);
    spec += `- Add analytics and refine UI/UX.\n`;

    downloadFile(spec, 'POC_Specification.md', 'text/markdown');
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
        <div className="bg-surface w-full max-w-lg rounded-3xl border border-border shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-border bg-surfaceHighlight/30">
                <h2 className="text-xl font-bold text-text flex items-center gap-2">
                    <Download className="w-5 h-5 text-primary" />
                    Export Options
                </h2>
                <button onClick={onClose} className="p-1 rounded-full hover:bg-border/50 transition-colors">
                    <X className="w-5 h-5 text-textSecondary" />
                </button>
            </div>
            
            <div className="p-6 grid gap-4">
                 {/* New POC Spec Button */}
                <button onClick={handleExportPOCSpec} className="relative group text-left w-full p-4 rounded-2xl border border-primary/50 bg-primary/5 hover:bg-primary/10 transition-all overflow-hidden">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-primary/10 text-primary rounded-xl group-hover:scale-110 transition-transform">
                            <FileText className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-text">Generate POC Spec</h3>
                            <p className="text-sm text-textSecondary">Download a complete spec ready for AI code generation.</p>
                        </div>
                    </div>
                    <div className="absolute top-2 right-2 text-[10px] font-bold uppercase tracking-wider bg-primary text-white px-2 py-0.5 rounded-full">
                        AI Ready
                    </div>
                </button>

                <div className="h-px bg-border my-2"></div> {/* Separator */}

                <button onClick={handleExportJSON} className="flex items-center gap-4 p-4 rounded-2xl border border-border hover:bg-surfaceHighlight transition-all group text-left">
                    <div className="p-3 bg-yellow-500/10 text-yellow-500 rounded-xl group-hover:scale-110 transition-transform">
                        <FileJson className="w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-text">JSON Format</h3>
                        <p className="text-sm text-textSecondary">Complete graph data with metrics. Best for backups or developers.</p>
                    </div>
                </button>

                <button onClick={handleExportMarkdown} className="flex items-center gap-4 p-4 rounded-2xl border border-border hover:bg-surfaceHighlight transition-all group text-left">
                    <div className="p-3 bg-blue-500/10 text-blue-500 rounded-xl group-hover:scale-110 transition-transform">
                        <FileText className="w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-text">Markdown Report</h3>
                        <p className="text-sm text-textSecondary">Human-readable documentation. Best for sharing with stakeholders.</p>
                    </div>
                </button>

                <div className="grid grid-cols-2 gap-4">
                    <button onClick={handleExportCSVNodes} className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border border-border hover:bg-surfaceHighlight transition-all group text-center">
                        <div className="p-2 bg-green-500/10 text-green-500 rounded-xl group-hover:scale-110 transition-transform">
                            <Table className="w-5 h-5" />
                        </div>
                        <span className="font-semibold text-text text-sm">Nodes CSV</span>
                    </button>
                    <button onClick={handleExportCSVEdges} className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border border-border hover:bg-surfaceHighlight transition-all group text-center">
                         <div className="p-2 bg-green-500/10 text-green-500 rounded-xl group-hover:scale-110 transition-transform">
                            <Table className="w-5 h-5" />
                        </div>
                        <span className="font-semibold text-text text-sm">Edges CSV</span>
                    </button>
                </div>
            </div>
        </div>
    </div>
  );
};

export default ExportModal;
