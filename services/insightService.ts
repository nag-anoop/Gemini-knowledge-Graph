
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { GraphNode } from "../types";
import { callWithRetry } from './utils';

const MODEL_NAME = "gemini-2.5-flash"; 

const cleanJson = (text: string | undefined): string => {
  if (!text) return "{}";
  let clean = text.trim();
  if (clean.startsWith("```")) {
    clean = clean.replace(/^```(json)?/i, "").replace(/```$/, "");
  }
  return clean.trim();
};

const getCommonConfig = () => ({
    responseMimeType: "application/json",
});

/**
 * Prepares a concise graph summary for the LLM.
 */
const getGraphContext = (nodes: GraphNode[], edges: any[]) => {
    // Limit to prevent token overflow if graph is huge, though 1M tokens is plenty for 2.5 Flash
    const simplifiedNodes = nodes.map(n => ({ 
        id: n.id, 
        type: n.data.type, 
        summary: n.data.summary 
    }));
    
    const simplifiedEdges = edges.map(e => ({ 
        source: e.source, 
        target: e.target, 
        rel: e.label 
    }));

    return JSON.stringify({ nodes: simplifiedNodes, edges: simplifiedEdges });
};

// --- Insight Generators ---

export const generateStructuralHolesInsight = async (nodes: GraphNode[], edges: any[]) => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const graphData = getGraphContext(nodes, edges);
    
    const prompt = `
        Analyze this graph for Structural Holes (disconnected concept clusters).
        Graph Data: ${graphData}
        
        Identify 2-3 distinct clusters that are weakly connected or disconnected.
        Suggest "Bridge Concepts" that could connect them.
        
        Return JSON:
        {
            "structural_holes": [
                {
                    "cluster1_summary": "Summary of first cluster",
                    "cluster2_summary": "Summary of second cluster",
                    "bridge_concepts": ["Concept 1", "Concept 2"],
                    "importance_score": 0.0 to 1.0
                }
            ]
        }
    `;

    try {
        const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt,
            config: { ...getCommonConfig() }
        }));
        return JSON.parse(cleanJson(response.text));
    } catch (e) { console.error(e); return { structural_holes: [] }; }
};

export const generateKnowledgeGapsInsight = async (nodes: GraphNode[], edges: any[]) => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const graphData = getGraphContext(nodes, edges);
    
    const prompt = `
        Identify Knowledge Gaps in this graph.
        Graph Data: ${graphData}
        
        Look for:
        1. Missing node types (e.g., Solutions without Problems)
        2. Logic gaps (Assumptions without validation)
        3. Isolated concepts
        
        Return JSON:
        {
            "knowledge_gaps": [
                {
                    "gap_type": "Missing Solution" | "Validation Needed" | "Isolated",
                    "description": "Description of the gap",
                    "suggested_research_questions": ["Question 1", "Question 2"]
                }
            ]
        }
    `;

    try {
        const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt,
            config: { ...getCommonConfig() }
        }));
        return JSON.parse(cleanJson(response.text));
    } catch (e) { console.error(e); return { knowledge_gaps: [] }; }
};

export const generateResearchQuestions = async (nodes: GraphNode[], edges: any[]) => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const graphData = getGraphContext(nodes, edges);
    
    const prompt = `
        Generate research questions to deepen understanding of this product domain.
        Graph Data: ${graphData}
        
        Return JSON:
        {
            "research_questions": [
                {
                    "question": "The question?",
                    "category": "Validation" | "Exploration" | "Innovation",
                    "priority": "High" | "Medium"
                }
            ]
        }
    `;

    try {
        const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt,
            config: { ...getCommonConfig() }
        }));
        return JSON.parse(cleanJson(response.text));
    } catch (e) { console.error(e); return { research_questions: [] }; }
};

export const generateNetworkDiversityInsight = async (nodes: GraphNode[]) => {
    // Simple logic + AI interpretation
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Calculate simple metrics locally
    const types = nodes.map(n => n.data.type);
    const uniqueTypes = new Set(types);
    const typeCounts: Record<string, number> = {};
    types.forEach(t => typeCounts[t] = (typeCounts[t] || 0) + 1);

    const prompt = `
        Analyze the diversity of this knowledge graph.
        Node Type Counts: ${JSON.stringify(typeCounts)}
        Total Nodes: ${nodes.length}
        
        Provide an interpretation of bias (e.g., too focused on Solutions, ignoring Risks).
        
        Return JSON:
        {
            "diversity_metrics": {
                "diversity_score": 0.0 to 1.0,
                "bias_score": 0.0 to 1.0,
                "analysis": "Brief text analysis",
                "recommendations": ["Rec 1", "Rec 2"]
            }
        }
    `;

    try {
        const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt,
            config: { ...getCommonConfig() }
        }));
        return JSON.parse(cleanJson(response.text));
    } catch (e) { console.error(e); return { diversity_metrics: { analysis: "Failed to analyze" } }; }
};
