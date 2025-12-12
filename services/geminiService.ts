
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { GraphNode } from "../types";
import { callWithRetry } from './utils';

// Initialize Gemini Client
// We instantiate inside functions to ensure process.env.API_KEY is available at runtime
const MODEL_NAME = "gemini-2.5-flash"; 

// Helper to strip markdown code blocks if present
const cleanJson = (text: string | undefined): string => {
  if (!text) return "{}";
  let clean = text.trim();
  // Remove markdown JSON code blocks
  if (clean.startsWith("```")) {
    clean = clean.replace(/^```(json)?/i, "").replace(/```$/, "");
  }
  return clean.trim();
};

export const extractEntities = async (userInput: string) => {
  // Always create new instance to get fresh API KEY
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `Extract entities from the following text. 
  Entity types: Problem, Solution, Feature, UserSegment, Metric, Assumption, Risk, Opportunity.
  
  Input:
  """
  ${userInput}
  """
  
  Return a JSON object with an "entities" array. Each entity should have:
  - text: original text fragment
  - type: one of the entity types
  - summary: a brief summary of the entity (max 5 words)
  - confidence: number between 0 and 1
  `;

  try {
    // Wrap API call in retry logic
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            entities: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  type: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  confidence: { type: Type.NUMBER },
                },
                required: ["text", "type", "summary", "confidence"],
              },
            },
          },
        },
      },
    }));

    const cleanText = cleanJson(response.text);
    return JSON.parse(cleanText || '{"entities": []}');
  } catch (error) {
    console.error("Gemini Extraction Error:", error);
    return { entities: [] };
  }
};

export const discoverRelationships = async (
  newNode: { id: string; summary: string; type: string },
  existingNodes: GraphNode[]
) => {
  if (existingNodes.length === 0) return { relationships: [] };

  // Always create new instance to get fresh API KEY
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // PERFORMANCE OPTIMIZATION: Context Limiting
  // Only send the last 30 nodes to keep prompt size manageable and response fast.
  const recentNodes = existingNodes.slice(-30);

  const existingNodesSummaries = recentNodes
    .map((n) => `- ID: ${n.id}, Type: ${n.data.type}, Summary: ${n.data.summary}`)
    .join("\n");

  const prompt = `
  New Node: Type: ${newNode.type}, Summary: ${newNode.summary}
  
  Existing Nodes (Subset):
  ${existingNodesSummaries}

  Find logical relationships between the New Node and Existing Nodes.
  Relationship Types: relates_to, solves, causes, contradicts, supports, part_of.
  
  Return a JSON object with a "relationships" array. Each item:
  - target_node_id: ID of the existing node
  - type: relationship type
  - rationale: brief reason (max 10 words)
  - strength: number 0.0 to 1.0
  
  Only include relationships with strength > 0.4.
  `;

  try {
    // Wrap API call in retry logic
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            relationships: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  target_node_id: { type: Type.STRING },
                  type: { type: Type.STRING },
                  rationale: { type: Type.STRING },
                  strength: { type: Type.NUMBER },
                },
                required: ["target_node_id", "type", "rationale", "strength"],
              },
            },
          },
        },
      },
    }));

    const cleanText = cleanJson(response.text);
    return JSON.parse(cleanText || '{"relationships": []}');
  } catch (error) {
    console.error("Gemini Relationship Discovery Error:", error);
    return { relationships: [] };
  }
};

export const researchThought = async (userInput: string, nodes: GraphNode[]) => {
  // Always create a new instance to get a fresh API KEY
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Create a concise summary of the graph for context
  const graphContext = nodes.length > 0
    ? `Current Knowledge Graph Context:\n${nodes.map(n => `- ${n.data.type}: ${n.data.summary}`).slice(0, 20).join('\n')}`
    : "No existing data in the graph.";

  const prompt = `
    As a senior product manager, conduct thorough research on the following product idea or statement.
    Your research MUST take into account the provided context from an existing knowledge graph. Your analysis should build upon, validate, or challenge the existing context.

    ${graphContext}

    ---
    User's Research Query: "${userInput}"
    ---

    Structure your response for clear readability with distinct sections. Use headings in all caps (e.g., USER NEEDS:) and bullet points using '*' for lists.
    Keep the analysis concise and actionable.

    Example structure:
    ANALYSIS BASED ON CONTEXT:
    * The query about 'fast delivery' directly relates to the existing 'cold food' problem in the graph.

    USER NEEDS:
    * First key user need or pain point discovered from research.

    MARKET OPPORTUNITIES:
    * A primary market opportunity to capitalize on.

    COMPETITIVE LANDSCAPE:
    * Competitor A is strong in X but weak in Y.

    POTENTIAL RISKS:
    * A significant risk to be aware of.
  `;

  try {
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    }));
    return response.text;
  } catch (error) {
    console.error("Gemini Research Error:", error);
    throw new Error("Failed to get research from Gemini.");
  }
};
