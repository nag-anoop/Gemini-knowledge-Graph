
# Gemini Knowledge Graph

An AI-powered Knowledge Graph system designed for Product Managers and System Architects. This application uses **Google Gemini 3 Pro (preview)** to transform unstructured thoughts, research, and ideas into a structured, interconnected visual graph.

It helps users uncover hidden relationships, identify knowledge gaps, and accelerate product discovery through visualization and AI-driven insights.

## 🚀 Features

### 🧠 AI-Powered Core
- **Entity Extraction**: Automatically parses raw text into typed nodes (Problems, Solutions, Features, User Segments, Metrics, Risks, etc.).
- **Relationship Discovery**: AI analyzes new entities against the existing graph context to automatically suggest and create logical connections (`relates_to`, `solves`, `contradicts`, etc.).
- **Research Assistant**: Context-aware AI research that answers questions by synthesizing information from your current knowledge graph.

### 📊 Visualization & Interaction
- **Interactive Canvas**: Built with React Flow, supporting drag-and-drop, zooming, and panning.
- **View Modes**:
  - **Free**: Manual positioning.
  - **Adaptive**: Hierarchical layout (Dagre) ideal for dependency mapping.
  - **Network**: Force-directed layout (D3) ideal for cluster analysis.
- **Custom Nodes**: Rich node UI showing type, confidence scores, and importance metrics.

### 📈 Analytics & Insights
- **PageRank Algorithm**: Calculates the relative importance of every node in the graph.
- **Structural Holes Analysis**: Identifies disconnected clusters and suggests bridge concepts.
- **Knowledge Gap Detection**: Finds missing logic (e.g., Solutions without defined Problems).
- **Diversity Analysis**: Checks for bias in your brainstorming (e.g., too many features, not enough risks).

### 🛠️ Data Management
- **Project System**: Create, edit, and manage multiple isolated graph projects.
- **Local Persistence**: All data is saved locally using IndexedDB (via `idb`).
- **Export Options**:
  - **AI-Ready POC Spec**: Generates a comprehensive markdown specification for AI coding agents.
  - **JSON/CSV**: Raw data export.
  - **Markdown Report**: Human-readable summary.

## 💻 Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS
- **AI SDK**: `@google/genai` (Google Gemini API)
- **Visualization**: `reactflow` (Graphing), `lucide-react` (Icons)
- **Algorithms**: `dagre` (Layout), `d3-force` (Physics), PageRank (Custom implementation)
- **Storage**: `idb` (IndexedDB wrapper)
- **Tooling**: ES Modules via Importmap (No heavy bundler config required for this specific setup)

## 🔑 Configuration

The application requires a valid Google Gemini API Key to function.

1. Obtain an API key from [Google AI Studio](https://aistudio.google.com/).
2. The application expects the key to be available via `process.env.API_KEY`.

> **Note**: In the current execution environment, the API key is injected automatically. If running locally, you would typically use a `.env` file or environment variable injection depending on your build tool (Vite, Webpack, etc.).

## 📖 User Guide

### 1. Creating a Project
Navigate to the "Projects" page and click "Create New Project". Give it a name (e.g., "Q3 Roadmap") to initialize an empty graph workspace.

### 2. Adding Thoughts
Use the **Add Thoughts** panel at the bottom left.
- Type unstructured text (e.g., *"Users are complaining about slow load times. We should implement lazy loading, but that might complexify the build pipeline."*).
- Click **Send**. The AI will extract entities (Problem: Slow load times, Solution: Lazy loading, Risk: Build complexity) and link them.

### 3. Exploring the Graph
- **Right-Click Canvas**: Open context menu to manually add nodes.
- **Right-Click Node**: Option to delete nodes.
- **Click Node**: View detailed metadata, confidence scores, and original content in the right-side panel.
- **Switch Views**: Use the toggle at the top right to switch between Free, Adaptive (Tree), and Network (Cluster) layouts.

### 4. Generating Insights
Click the **Sparkles** (✨) icon in the top toolbar to open the AI Insights panel.
- **Holes**: Find disconnected ideas.
- **Gaps**: Find logical inconsistencies.
- **Research**: Generate follow-up questions to deepen your analysis.

### 5. Exporting
Click the **Download** icon to export your graph. The **"Generate POC Spec"** option is specifically designed to create a prompt context for building the actual software described in your graph.

## 📂 Project Structure

```text
/
├── components/         # React UI components
│   ├── GraphCanvas.tsx # Main React Flow wrapper
│   ├── AddThoughtPanel.tsx # Input handling
│   └── ...
├── pages/              # Route pages
│   ├── HomePage.tsx
│   ├── KnowledgeGraphPage.tsx # Main workspace
│   └── ...
├── services/           # Business logic & API calls
│   ├── geminiService.ts   # AI prompts & API handling
│   ├── analyticsService.ts # PageRank logic
│   ├── layoutService.ts    # Graph auto-layout algorithms
│   └── storageService.ts   # IndexedDB management
├── types.ts            # TypeScript definitions
├── App.tsx             # Main router
├── index.html          # Entry point & Tailwind config
└── metadata.json       # App metadata
```

## 📄 License

This project is open source and available for personal and educational use.
