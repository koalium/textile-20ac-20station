// Storage utilities for HVAC design projects
import { HVACState, SavedDesign } from "../context/HVACContext";

// Storage keys
const STORAGE_KEYS = {
  CURRENT_PROJECT: "hvac_current_project",
  SAVED_PROJECTS: "hvac_saved_projects",
  USER_PREFERENCES: "hvac_user_preferences",
  AUTO_SAVE_DATA: "hvac_auto_save",
  PROJECT_HISTORY: "hvac_project_history",
  EQUIPMENT_CACHE: "hvac_equipment_cache",
  RECENT_FILES: "hvac_recent_files",
} as const;

// Database name for IndexedDB
const DB_NAME = "HVACDesignDB";
const DB_VERSION = 1;

// Storage interfaces
export interface StoredProject {
  id: string;
  name: string;
  description?: string;
  lastModified: string;
  created: string;
  version: string;
  data: HVACState;
  thumbnail?: string;
  tags: string[];
  fileSize: number;
  autoSave: boolean;
}

export interface ProjectMetadata {
  id: string;
  name: string;
  description?: string;
  lastModified: string;
  created: string;
  thumbnail?: string;
  tags: string[];
  fileSize: number;
}

export interface UserPreferences {
  theme: "light" | "dark" | "auto";
  autoSave: boolean;
  autoSaveInterval: number; // minutes
  maxHistoryEntries: number;
  defaultUnits: "metric" | "imperial";
  language: string;
  notifications: boolean;
  backupEnabled: boolean;
  compressionEnabled: boolean;
  recentProjectsLimit: number;
}

export interface ProjectHistory {
  projectId: string;
  timestamp: string;
  action: "created" | "modified" | "saved" | "loaded" | "exported" | "imported";
  description: string;
  data?: Partial<HVACState>;
}

// Default user preferences
const DEFAULT_PREFERENCES: UserPreferences = {
  theme: "auto",
  autoSave: true,
  autoSaveInterval: 5,
  maxHistoryEntries: 50,
  defaultUnits: "metric",
  language: "en",
  notifications: true,
  backupEnabled: true,
  compressionEnabled: true,
  recentProjectsLimit: 10,
};

// Storage manager class
export class StorageManager {
  private db: IDBDatabase | null = null;
  private isInitialized = false;

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      await this.initIndexedDB();
      this.isInitialized = true;
    } catch (error) {
      console.warn(
        "IndexedDB initialization failed, falling back to localStorage:",
        error,
      );
      this.isInitialized = true;
    }
  }

  private async initIndexedDB(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Projects store
        if (!db.objectStoreNames.contains("projects")) {
          const projectStore = db.createObjectStore("projects", {
            keyPath: "id",
          });
          projectStore.createIndex("name", "name", { unique: false });
          projectStore.createIndex("lastModified", "lastModified", {
            unique: false,
          });
          projectStore.createIndex("tags", "tags", {
            unique: false,
            multiEntry: true,
          });
        }

        // History store
        if (!db.objectStoreNames.contains("history")) {
          const historyStore = db.createObjectStore("history", {
            keyPath: "id",
            autoIncrement: true,
          });
          historyStore.createIndex("projectId", "projectId", { unique: false });
          historyStore.createIndex("timestamp", "timestamp", { unique: false });
          historyStore.createIndex("action", "action", { unique: false });
        }

        // Equipment cache store
        if (!db.objectStoreNames.contains("equipmentCache")) {
          db.createObjectStore("equipmentCache", { keyPath: "id" });
        }

        // User preferences store
        if (!db.objectStoreNames.contains("preferences")) {
          db.createObjectStore("preferences", { keyPath: "key" });
        }
      };
    });
  }

  // Project management
  async saveProject(project: StoredProject): Promise<void> {
    await this.initialize();

    if (this.db) {
      return this.saveToIndexedDB("projects", project);
    } else {
      return this.saveToLocalStorage(STORAGE_KEYS.SAVED_PROJECTS, project);
    }
  }

  async loadProject(projectId: string): Promise<StoredProject | null> {
    await this.initialize();

    if (this.db) {
      return this.loadFromIndexedDB("projects", projectId);
    } else {
      const projects =
        this.loadFromLocalStorage<StoredProject[]>(
          STORAGE_KEYS.SAVED_PROJECTS,
        ) || [];
      return projects.find((p) => p.id === projectId) || null;
    }
  }

  async getAllProjects(): Promise<ProjectMetadata[]> {
    await this.initialize();

    if (this.db) {
      const projects =
        await this.getAllFromIndexedDB<StoredProject>("projects");
      return projects.map(this.projectToMetadata);
    } else {
      const projects =
        this.loadFromLocalStorage<StoredProject[]>(
          STORAGE_KEYS.SAVED_PROJECTS,
        ) || [];
      return projects.map(this.projectToMetadata);
    }
  }

  async deleteProject(projectId: string): Promise<void> {
    await this.initialize();

    if (this.db) {
      return this.deleteFromIndexedDB("projects", projectId);
    } else {
      const projects =
        this.loadFromLocalStorage<StoredProject[]>(
          STORAGE_KEYS.SAVED_PROJECTS,
        ) || [];
      const filtered = projects.filter((p) => p.id !== projectId);
      this.saveToLocalStorage(STORAGE_KEYS.SAVED_PROJECTS, filtered);
    }
  }

  async duplicateProject(
    projectId: string,
    newName: string,
  ): Promise<StoredProject> {
    const original = await this.loadProject(projectId);
    if (!original) {
      throw new Error("Project not found");
    }

    const duplicate: StoredProject = {
      ...original,
      id: this.generateId(),
      name: newName,
      created: new Date().toISOString(),
      lastModified: new Date().toISOString(),
      autoSave: false,
    };

    await this.saveProject(duplicate);
    return duplicate;
  }

  // Auto-save functionality
  async autoSave(data: HVACState): Promise<void> {
    const autoSaveData = {
      timestamp: new Date().toISOString(),
      data,
      id: "auto_save",
    };

    if (this.db) {
      await this.saveToIndexedDB("projects", {
        ...autoSaveData,
        name: "Auto Save",
        description: "Automatically saved project data",
        version: "1.0.0",
        thumbnail: "",
        tags: ["auto-save"],
        fileSize: this.estimateSize(data),
        autoSave: true,
        created: autoSaveData.timestamp,
        lastModified: autoSaveData.timestamp,
      });
    } else {
      this.saveToLocalStorage(STORAGE_KEYS.AUTO_SAVE_DATA, autoSaveData);
    }
  }

  async loadAutoSave(): Promise<HVACState | null> {
    await this.initialize();

    if (this.db) {
      const autoSave = await this.loadFromIndexedDB("projects", "auto_save");
      return autoSave?.data || null;
    } else {
      const autoSave = this.loadFromLocalStorage<{ data: HVACState }>(
        STORAGE_KEYS.AUTO_SAVE_DATA,
      );
      return autoSave?.data || null;
    }
  }

  async clearAutoSave(): Promise<void> {
    if (this.db) {
      await this.deleteFromIndexedDB("projects", "auto_save");
    } else {
      localStorage.removeItem(STORAGE_KEYS.AUTO_SAVE_DATA);
    }
  }

  // Project history
  async addToHistory(entry: Omit<ProjectHistory, "id">): Promise<void> {
    await this.initialize();

    const historyEntry = {
      ...entry,
      id: this.generateId(),
    };

    if (this.db) {
      await this.saveToIndexedDB("history", historyEntry);
    } else {
      const history =
        this.loadFromLocalStorage<ProjectHistory[]>(
          STORAGE_KEYS.PROJECT_HISTORY,
        ) || [];
      history.unshift(historyEntry);

      // Limit history size
      const preferences = await this.getPreferences();
      if (history.length > preferences.maxHistoryEntries) {
        history.splice(preferences.maxHistoryEntries);
      }

      this.saveToLocalStorage(STORAGE_KEYS.PROJECT_HISTORY, history);
    }
  }

  async getProjectHistory(projectId?: string): Promise<ProjectHistory[]> {
    await this.initialize();

    if (this.db) {
      const allHistory =
        await this.getAllFromIndexedDB<ProjectHistory>("history");
      return projectId
        ? allHistory.filter((h) => h.projectId === projectId)
        : allHistory;
    } else {
      const history =
        this.loadFromLocalStorage<ProjectHistory[]>(
          STORAGE_KEYS.PROJECT_HISTORY,
        ) || [];
      return projectId
        ? history.filter((h) => h.projectId === projectId)
        : history;
    }
  }

  // User preferences
  async savePreferences(preferences: Partial<UserPreferences>): Promise<void> {
    await this.initialize();

    const current = await this.getPreferences();
    const updated = { ...current, ...preferences };

    if (this.db) {
      await this.saveToIndexedDB("preferences", { key: "user", ...updated });
    } else {
      this.saveToLocalStorage(STORAGE_KEYS.USER_PREFERENCES, updated);
    }
  }

  async getPreferences(): Promise<UserPreferences> {
    await this.initialize();

    if (this.db) {
      const stored = await this.loadFromIndexedDB("preferences", "user");
      return { ...DEFAULT_PREFERENCES, ...stored };
    } else {
      const stored = this.loadFromLocalStorage<UserPreferences>(
        STORAGE_KEYS.USER_PREFERENCES,
      );
      return { ...DEFAULT_PREFERENCES, ...stored };
    }
  }

  // Import/Export functionality
  async exportProject(projectId: string): Promise<Blob> {
    const project = await this.loadProject(projectId);
    if (!project) {
      throw new Error("Project not found");
    }

    const exportData = {
      version: "1.0.0",
      exportDate: new Date().toISOString(),
      project,
      metadata: {
        application: "HVAC Designer",
        version: "1.0.0",
      },
    };

    const jsonString = JSON.stringify(exportData, null, 2);
    return new Blob([jsonString], { type: "application/json" });
  }

  async exportAllProjects(): Promise<Blob> {
    const projects = await this.getAllProjects();
    const fullProjects = await Promise.all(
      projects.map((p) => this.loadProject(p.id)),
    );

    const exportData = {
      version: "1.0.0",
      exportDate: new Date().toISOString(),
      projects: fullProjects.filter(Boolean),
      metadata: {
        application: "HVAC Designer",
        version: "1.0.0",
        totalProjects: fullProjects.length,
      },
    };

    const jsonString = JSON.stringify(exportData, null, 2);
    return new Blob([jsonString], { type: "application/json" });
  }

  async importProject(file: File): Promise<StoredProject> {
    const text = await file.text();
    const data = JSON.parse(text);

    // Validate import format
    if (!data.project || !data.version) {
      throw new Error("Invalid project file format");
    }

    const project: StoredProject = {
      ...data.project,
      id: this.generateId(),
      created: new Date().toISOString(),
      lastModified: new Date().toISOString(),
      autoSave: false,
    };

    await this.saveProject(project);
    await this.addToHistory({
      projectId: project.id,
      timestamp: new Date().toISOString(),
      action: "imported",
      description: `Imported project from file: ${file.name}`,
    });

    return project;
  }

  async importMultipleProjects(file: File): Promise<StoredProject[]> {
    const text = await file.text();
    const data = JSON.parse(text);

    if (!data.projects || !Array.isArray(data.projects)) {
      throw new Error("Invalid projects file format");
    }

    const importedProjects: StoredProject[] = [];

    for (const projectData of data.projects) {
      const project: StoredProject = {
        ...projectData,
        id: this.generateId(),
        created: new Date().toISOString(),
        lastModified: new Date().toISOString(),
        autoSave: false,
      };

      await this.saveProject(project);
      importedProjects.push(project);
    }

    await this.addToHistory({
      projectId: "bulk_import",
      timestamp: new Date().toISOString(),
      action: "imported",
      description: `Imported ${importedProjects.length} projects from file: ${file.name}`,
    });

    return importedProjects;
  }

  // Search and filtering
  async searchProjects(query: string): Promise<ProjectMetadata[]> {
    const allProjects = await this.getAllProjects();
    const searchTerm = query.toLowerCase();

    return allProjects.filter(
      (project) =>
        project.name.toLowerCase().includes(searchTerm) ||
        project.description?.toLowerCase().includes(searchTerm) ||
        project.tags.some((tag) => tag.toLowerCase().includes(searchTerm)),
    );
  }

  async getProjectsByTag(tag: string): Promise<ProjectMetadata[]> {
    const allProjects = await this.getAllProjects();
    return allProjects.filter((project) => project.tags.includes(tag));
  }

  // Storage cleanup
  async cleanupStorage(): Promise<void> {
    const preferences = await this.getPreferences();

    // Clean up old history entries
    const history = await this.getProjectHistory();
    if (history.length > preferences.maxHistoryEntries) {
      const toKeep = history.slice(0, preferences.maxHistoryEntries);
      if (this.db) {
        // Clear all history and re-add the ones to keep
        const transaction = this.db.transaction(["history"], "readwrite");
        const store = transaction.objectStore("history");
        await store.clear();
        for (const entry of toKeep) {
          await store.add(entry);
        }
      } else {
        this.saveToLocalStorage(STORAGE_KEYS.PROJECT_HISTORY, toKeep);
      }
    }
  }

  // Storage statistics
  async getStorageStats(): Promise<{
    totalProjects: number;
    totalSize: number;
    historyEntries: number;
    autoSaveSize: number;
    lastCleanup: string | null;
  }> {
    const projects = await this.getAllProjects();
    const history = await this.getProjectHistory();
    const autoSave = await this.loadAutoSave();

    return {
      totalProjects: projects.length,
      totalSize: projects.reduce((sum, p) => sum + p.fileSize, 0),
      historyEntries: history.length,
      autoSaveSize: autoSave ? this.estimateSize(autoSave) : 0,
      lastCleanup: null, // Could be stored in preferences
    };
  }

  // Helper methods
  private async saveToIndexedDB(storeName: string, data: any): Promise<void> {
    if (!this.db) throw new Error("Database not initialized");

    const transaction = this.db.transaction([storeName], "readwrite");
    const store = transaction.objectStore(storeName);
    await store.put(data);
  }

  private async loadFromIndexedDB(
    storeName: string,
    key: string,
  ): Promise<any> {
    if (!this.db) throw new Error("Database not initialized");

    const transaction = this.db.transaction([storeName], "readonly");
    const store = transaction.objectStore(storeName);
    const request = store.get(key);

    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  private async getAllFromIndexedDB<T>(storeName: string): Promise<T[]> {
    if (!this.db) throw new Error("Database not initialized");

    const transaction = this.db.transaction([storeName], "readonly");
    const store = transaction.objectStore(storeName);
    const request = store.getAll();

    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  private async deleteFromIndexedDB(
    storeName: string,
    key: string,
  ): Promise<void> {
    if (!this.db) throw new Error("Database not initialized");

    const transaction = this.db.transaction([storeName], "readwrite");
    const store = transaction.objectStore(storeName);
    await store.delete(key);
  }

  private saveToLocalStorage(key: string, data: any): void {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error("Failed to save to localStorage:", error);
      throw new Error("Storage quota exceeded");
    }
  }

  private loadFromLocalStorage<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error("Failed to load from localStorage:", error);
      return null;
    }
  }

  private projectToMetadata(project: StoredProject): ProjectMetadata {
    return {
      id: project.id,
      name: project.name,
      description: project.description,
      lastModified: project.lastModified,
      created: project.created,
      thumbnail: project.thumbnail,
      tags: project.tags,
      fileSize: project.fileSize,
    };
  }

  private generateId(): string {
    return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private estimateSize(data: any): number {
    return new Blob([JSON.stringify(data)]).size;
  }
}

// Global storage manager instance
export const storageManager = new StorageManager();

// Auto-save hook
export class AutoSaveManager {
  private intervalId: NodeJS.Timeout | null = null;
  private pendingData: HVACState | null = null;
  private isEnabled = true;

  start(getData: () => HVACState, intervalMinutes: number = 5): void {
    this.stop();

    if (!this.isEnabled) return;

    this.intervalId = setInterval(
      async () => {
        try {
          const data = getData();
          if (data && this.hasChanges(data)) {
            await storageManager.autoSave(data);
            this.pendingData = { ...data };
            console.log("Auto-save completed");
          }
        } catch (error) {
          console.error("Auto-save failed:", error);
        }
      },
      intervalMinutes * 60 * 1000,
    );
  }

  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  enable(): void {
    this.isEnabled = true;
  }

  disable(): void {
    this.isEnabled = false;
    this.stop();
  }

  private hasChanges(data: HVACState): boolean {
    if (!this.pendingData) return true;

    // Simple comparison - in production, you might want a more sophisticated diff
    return JSON.stringify(data) !== JSON.stringify(this.pendingData);
  }
}

// Export/Import utilities
export const downloadFile = (blob: Blob, filename: string): void => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const formatFileSize = (bytes: number): string => {
  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  return `${size.toFixed(1)} ${units[unitIndex]}`;
};

export const validateProjectFile = (file: File): boolean => {
  return file.type === "application/json" && file.size < 50 * 1024 * 1024; // 50MB limit
};
