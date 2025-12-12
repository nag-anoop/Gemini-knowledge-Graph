
import { openDB } from 'idb';
import { Node, Edge } from 'reactflow';
import { Project } from '../types';

const DB_NAME = 'gemini_kg_db';
const STORE_PROJECTS = 'projects';
const STORE_DATA = 'project_data';

// Initialize the database
async function getDB() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
        db.createObjectStore(STORE_PROJECTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_DATA)) {
        db.createObjectStore(STORE_DATA);
      }
    },
  });
}

// --- Project Metadata Management ---

export const getProjects = async (): Promise<Project[]> => {
    try {
        const db = await getDB();
        return await db.getAll(STORE_PROJECTS);
    } catch (error) {
        console.error("Failed to get projects from DB", error);
        return [];
    }
};

export const getProject = async (id: string): Promise<Project | undefined> => {
    try {
        const db = await getDB();
        return await db.get(STORE_PROJECTS, id);
    } catch (error) {
        console.error("Failed to get project from DB", error);
        return undefined;
    }
}

export const saveProjects = async (projects: Project[]): Promise<void> => {
    const db = await getDB();
    const tx = db.transaction(STORE_PROJECTS, 'readwrite');
    await Promise.all([
        ...projects.map(p => tx.store.put(p)),
        tx.done
    ]);
};

export const createProject = async (name: string, description: string): Promise<Project> => {
    const db = await getDB();
    const newProject: Project = {
        id: `proj-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name,
        description,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };
    await db.put(STORE_PROJECTS, newProject);
    
    // Initialize empty data for the new project
    await saveProjectData(newProject.id, { nodes: [], edges: [] });
    
    return newProject;
};

export const updateProject = async (id: string, name: string, description: string): Promise<void> => {
    const db = await getDB();
    const project = await db.get(STORE_PROJECTS, id);
    if (project) {
        project.name = name;
        project.description = description;
        project.updatedAt = new Date().toISOString();
        await db.put(STORE_PROJECTS, project);
    }
};

export const deleteProject = async (projectId: string): Promise<boolean> => {
    try {
        const db = await getDB();
        // Use a transaction to ensure both metadata and graph data are removed atomically
        const tx = db.transaction([STORE_PROJECTS, STORE_DATA], 'readwrite');
        
        // Execute both deletes within the transaction
        const p1 = tx.objectStore(STORE_PROJECTS).delete(projectId);
        const p2 = tx.objectStore(STORE_DATA).delete(projectId);
        
        await Promise.all([p1, p2, tx.done]);
        return true;
    } catch (error) {
        console.error("Failed to delete project", error);
        return false;
    }
};

// --- Project Graph Data Management ---

interface ProjectData {
    nodes: Node[];
    edges: Edge[];
}

export const getProjectData = async (projectId: string): Promise<ProjectData> => {
    try {
        const db = await getDB();
        const data = await db.get(STORE_DATA, projectId);
        return data || { nodes: [], edges: [] };
    } catch (error) {
        console.error(`Failed to parse data for project ${projectId}`, error);
        return { nodes: [], edges: [] };
    }
};

export const saveProjectData = async (projectId: string, data: ProjectData): Promise<void> => {
    try {
        const db = await getDB();
        await db.put(STORE_DATA, data, projectId);
        
        // Update project timestamp
        const project = await db.get(STORE_PROJECTS, projectId);
        if (project) {
            project.updatedAt = new Date().toISOString();
            await db.put(STORE_PROJECTS, project);
        }
    } catch (error) {
        console.error(`Failed to save data for project ${projectId}`, error);
    }
};

export const clearProjectData = async (projectId: string): Promise<void> => {
    try {
        const db = await getDB();
        await db.delete(STORE_DATA, projectId);
    } catch (error) {
         console.error(`Failed to clear data for project ${projectId}`, error);
    }
}
