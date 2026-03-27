export type ProjectDataItem = {
    id: string;
    type: "word" | "manual";
    title: string;
    content: string;
    createdAt: string;
    fileName?: string;
  };
  
  export type ProjectItem = {
    id: string;
    name: string;
    description?: string;
    createdAt: string;
    data: ProjectDataItem[];
  };
  
  const STORAGE_KEY = "ai-advisor-projects";
  
  export function getProjects(): ProjectItem[] {
    if (typeof window === "undefined") return [];
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }
  
  export function saveProjects(projects: ProjectItem[]) {
    if (typeof window === "undefined") return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  }
  
  export function createProject(name: string, description?: string) {
    const projects = getProjects();
  
    const newProject: ProjectItem = {
      id: crypto.randomUUID(),
      name,
      description: description || "",
      createdAt: new Date().toISOString(),
      data: [],
    };
  
    const updated = [newProject, ...projects];
    saveProjects(updated);
    return newProject;
  }
  
  export function getProjectById(id: string) {
    return getProjects().find((project) => project.id === id);
  }
  
  export function addProjectData(
    projectId: string,
    item: Omit<ProjectDataItem, "id" | "createdAt">
  ) {
    const projects = getProjects();
  
    const updated = projects.map((project) => {
      if (project.id !== projectId) return project;
  
      return {
        ...project,
        data: [
          {
            ...item,
            id: crypto.randomUUID(),
            createdAt: new Date().toISOString(),
          },
          ...project.data,
        ],
      };
    });
  
    saveProjects(updated);
  }