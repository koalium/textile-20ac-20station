import { useCallback, useEffect, useState, useRef } from "react";
import { useHVAC } from "../context/HVACContext";
import {
  StorageManager,
  StoredProject,
  ProjectMetadata,
  UserPreferences,
  AutoSaveManager,
  storageManager,
  downloadFile,
  formatFileSize,
  validateProjectFile,
} from "../lib/storage";
import { validateHVACDesign } from "../lib/validation";

export interface ProjectManagerState {
  isLoading: boolean;
  isSaving: boolean;
  isAutoSaving: boolean;
  hasUnsavedChanges: boolean;
  lastSaved: string | null;
  currentProjectId: string | null;
  currentProjectName: string | null;
  autoSaveEnabled: boolean;
  projects: ProjectMetadata[];
  recentProjects: ProjectMetadata[];
  storageStats: {
    totalProjects: number;
    totalSize: number;
    historyEntries: number;
    autoSaveSize: number;
  };
}

export interface SaveProjectOptions {
  name: string;
  description?: string;
  tags?: string[];
  thumbnail?: string;
  overwrite?: boolean;
}

export interface ExportOptions {
  format: "json" | "csv" | "pdf";
  includeImages: boolean;
  includeCalculations: boolean;
  includeReports: boolean;
}

export function useProjectManager() {
  const { state, dispatch } = useHVAC();
  const autoSaveManager = useRef(new AutoSaveManager());

  const [projectState, setProjectState] = useState<ProjectManagerState>({
    isLoading: false,
    isSaving: false,
    isAutoSaving: false,
    hasUnsavedChanges: false,
    lastSaved: null,
    currentProjectId: null,
    currentProjectName: null,
    autoSaveEnabled: true,
    projects: [],
    recentProjects: [],
    storageStats: {
      totalProjects: 0,
      totalSize: 0,
      historyEntries: 0,
      autoSaveSize: 0,
    },
  });

  // Initialize storage and load projects
  useEffect(() => {
    const initializeStorage = async () => {
      setProjectState((prev) => ({ ...prev, isLoading: true }));

      try {
        await storageManager.initialize();
        await loadAllProjects();
        await loadStorageStats();
        await loadUserPreferences();

        // Check for auto-save data
        const autoSaveData = await storageManager.loadAutoSave();
        if (autoSaveData) {
          setProjectState((prev) => ({ ...prev, hasUnsavedChanges: true }));
        }
      } catch (error) {
        console.error("Failed to initialize storage:", error);
      } finally {
        setProjectState((prev) => ({ ...prev, isLoading: false }));
      }
    };

    initializeStorage();
  }, []);

  // Setup auto-save
  useEffect(() => {
    if (projectState.autoSaveEnabled) {
      autoSaveManager.current.start(() => state, 5); // Auto-save every 5 minutes
    } else {
      autoSaveManager.current.stop();
    }

    return () => {
      autoSaveManager.current.stop();
    };
  }, [projectState.autoSaveEnabled, state]);

  // Track unsaved changes
  useEffect(() => {
    const hasChanges = Boolean(state.hasUnsavedChanges);
    setProjectState((prev) => ({
      ...prev,
      hasUnsavedChanges: hasChanges,
    }));
  }, [state.hasUnsavedChanges]);

  const loadAllProjects = useCallback(async () => {
    try {
      const projects = await storageManager.getAllProjects();
      const sorted = projects.sort(
        (a, b) =>
          new Date(b.lastModified).getTime() -
          new Date(a.lastModified).getTime(),
      );

      setProjectState((prev) => ({
        ...prev,
        projects: sorted,
        recentProjects: sorted.slice(0, 10),
      }));
    } catch (error) {
      console.error("Failed to load projects:", error);
    }
  }, []);

  const loadStorageStats = useCallback(async () => {
    try {
      const stats = await storageManager.getStorageStats();
      setProjectState((prev) => ({ ...prev, storageStats: stats }));
    } catch (error) {
      console.error("Failed to load storage stats:", error);
    }
  }, []);

  const loadUserPreferences = useCallback(async () => {
    try {
      const preferences = await storageManager.getPreferences();
      setProjectState((prev) => ({
        ...prev,
        autoSaveEnabled: preferences.autoSave,
      }));
    } catch (error) {
      console.error("Failed to load user preferences:", error);
    }
  }, []);

  // Project operations
  const saveProject = useCallback(
    async (options: SaveProjectOptions): Promise<StoredProject> => {
      setProjectState((prev) => ({ ...prev, isSaving: true }));

      try {
        // Validate project data
        const validation = validateHVACDesign(
          state.projectData,
          state.buildingDimensions,
          state.loadEstimation,
        );

        const project: StoredProject = {
          id:
            options.overwrite && projectState.currentProjectId
              ? projectState.currentProjectId
              : `project_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          name: options.name,
          description: options.description || "",
          created: projectState.currentProjectId
            ? projectState.projects.find(
                (p) => p.id === projectState.currentProjectId,
              )?.created || new Date().toISOString()
            : new Date().toISOString(),
          lastModified: new Date().toISOString(),
          version: "1.0.0",
          data: state,
          thumbnail: options.thumbnail || "",
          tags: options.tags || [],
          fileSize: new Blob([JSON.stringify(state)]).size,
          autoSave: false,
        };

        await storageManager.saveProject(project);

        // Add to history
        await storageManager.addToHistory({
          projectId: project.id,
          timestamp: new Date().toISOString(),
          action: options.overwrite ? "modified" : "created",
          description: `Project ${options.overwrite ? "updated" : "created"}: ${options.name}`,
        });

        // Update state
        dispatch({ type: "SET_LAST_SAVED", payload: new Date().toISOString() });
        dispatch({ type: "SET_UNSAVED_CHANGES", payload: false });

        setProjectState((prev) => ({
          ...prev,
          currentProjectId: project.id,
          currentProjectName: project.name,
          lastSaved: project.lastModified,
          hasUnsavedChanges: false,
        }));

        await loadAllProjects();
        await loadStorageStats();

        return project;
      } catch (error) {
        console.error("Failed to save project:", error);
        throw error;
      } finally {
        setProjectState((prev) => ({ ...prev, isSaving: false }));
      }
    },
    [state, dispatch, projectState.currentProjectId, projectState.projects],
  );

  const loadProject = useCallback(
    async (projectId: string): Promise<void> => {
      setProjectState((prev) => ({ ...prev, isLoading: true }));

      try {
        const project = await storageManager.loadProject(projectId);
        if (!project) {
          throw new Error("Project not found");
        }

        // Load project data into context
        dispatch({
          type: "UPDATE_PROJECT_DATA",
          payload: project.data.projectData,
        });
        dispatch({
          type: "UPDATE_BUILDING_DIMENSIONS",
          payload: project.data.buildingDimensions,
        });
        dispatch({
          type: "UPDATE_LOAD_ESTIMATION",
          payload: project.data.loadEstimation,
        });

        // Load AC blocks
        project.data.acBlocks.forEach((block) => {
          dispatch({
            type: "UPDATE_AC_BLOCK",
            payload: { blockId: block.id, spaces: block.spaces },
          });
        });

        // Load equipment
        dispatch({ type: "CLEAR_SELECTED_EQUIPMENT" });
        project.data.selectedEquipment.forEach((equipment) => {
          dispatch({ type: "ADD_SELECTED_EQUIPMENT", payload: equipment });
        });

        // Load other data
        if (project.data.selectedFilter) {
          dispatch({
            type: "SET_SELECTED_FILTER",
            payload: project.data.selectedFilter,
          });
        }
        dispatch({
          type: "UPDATE_FILTER_COUNT",
          payload: project.data.filterCount,
        });
        dispatch({
          type: "UPDATE_SUPPLY_DUCT",
          payload: project.data.supplyDuct,
        });
        dispatch({
          type: "UPDATE_RETURN_DUCT",
          payload: project.data.returnDuct,
        });

        // Update project state
        setProjectState((prev) => ({
          ...prev,
          currentProjectId: project.id,
          currentProjectName: project.name,
          lastSaved: project.lastModified,
          hasUnsavedChanges: false,
        }));

        // Add to history
        await storageManager.addToHistory({
          projectId: project.id,
          timestamp: new Date().toISOString(),
          action: "loaded",
          description: `Project loaded: ${project.name}`,
        });

        // Clear auto-save since we loaded a project
        await storageManager.clearAutoSave();
      } catch (error) {
        console.error("Failed to load project:", error);
        throw error;
      } finally {
        setProjectState((prev) => ({ ...prev, isLoading: false }));
      }
    },
    [dispatch],
  );

  const deleteProject = useCallback(
    async (projectId: string): Promise<void> => {
      try {
        const project = projectState.projects.find((p) => p.id === projectId);
        if (!project) return;

        await storageManager.deleteProject(projectId);

        // Add to history
        await storageManager.addToHistory({
          projectId: projectId,
          timestamp: new Date().toISOString(),
          action: "modified",
          description: `Project deleted: ${project.name}`,
        });

        // Clear current project if it was deleted
        if (projectState.currentProjectId === projectId) {
          setProjectState((prev) => ({
            ...prev,
            currentProjectId: null,
            currentProjectName: null,
            lastSaved: null,
          }));
        }

        await loadAllProjects();
        await loadStorageStats();
      } catch (error) {
        console.error("Failed to delete project:", error);
        throw error;
      }
    },
    [projectState.projects, projectState.currentProjectId],
  );

  const duplicateProject = useCallback(
    async (projectId: string, newName: string): Promise<StoredProject> => {
      try {
        const duplicate = await storageManager.duplicateProject(
          projectId,
          newName,
        );
        await loadAllProjects();
        await loadStorageStats();
        return duplicate;
      } catch (error) {
        console.error("Failed to duplicate project:", error);
        throw error;
      }
    },
    [],
  );

  const createNewProject = useCallback((): void => {
    // Reset to initial state
    dispatch({
      type: "UPDATE_PROJECT_DATA",
      payload: {
        name: "",
        client: "",
        description: "",
        coolingCapacity: "",
        heatingCapacity: "",
        airflowRequirements: "",
        outdoorTemp: "",
        indoorTemp: "",
        relativeHumidity: "",
      },
    });

    dispatch({
      type: "UPDATE_BUILDING_DIMENSIONS",
      payload: {
        length: "",
        width: "",
        height: "",
        floorCount: "",
        floorHeight: "",
      },
    });

    dispatch({ type: "CLEAR_SELECTED_EQUIPMENT" });
    dispatch({ type: "SET_SELECTED_FILTER", payload: null });

    setProjectState((prev) => ({
      ...prev,
      currentProjectId: null,
      currentProjectName: null,
      lastSaved: null,
      hasUnsavedChanges: false,
    }));
  }, [dispatch]);

  // Auto-save management
  const enableAutoSave = useCallback(async (): Promise<void> => {
    setProjectState((prev) => ({ ...prev, autoSaveEnabled: true }));
    await storageManager.savePreferences({ autoSave: true });
  }, []);

  const disableAutoSave = useCallback(async (): Promise<void> => {
    setProjectState((prev) => ({ ...prev, autoSaveEnabled: false }));
    autoSaveManager.current.stop();
    await storageManager.savePreferences({ autoSave: false });
  }, []);

  const restoreAutoSave = useCallback(async (): Promise<void> => {
    try {
      const autoSaveData = await storageManager.loadAutoSave();
      if (!autoSaveData) return;

      // Load auto-save data
      dispatch({
        type: "UPDATE_PROJECT_DATA",
        payload: autoSaveData.projectData,
      });
      dispatch({
        type: "UPDATE_BUILDING_DIMENSIONS",
        payload: autoSaveData.buildingDimensions,
      });
      dispatch({
        type: "UPDATE_LOAD_ESTIMATION",
        payload: autoSaveData.loadEstimation,
      });

      setProjectState((prev) => ({
        ...prev,
        hasUnsavedChanges: true,
        currentProjectName: "Recovered Project",
      }));

      await storageManager.clearAutoSave();
    } catch (error) {
      console.error("Failed to restore auto-save:", error);
      throw error;
    }
  }, [dispatch]);

  // Export/Import operations
  const exportProject = useCallback(
    async (projectId: string, options: ExportOptions): Promise<void> => {
      try {
        const project = await storageManager.loadProject(projectId);
        if (!project) throw new Error("Project not found");

        let blob: Blob;
        let filename: string;

        switch (options.format) {
          case "json":
            blob = await storageManager.exportProject(projectId);
            filename = `${project.name.replace(/[^a-z0-9]/gi, "_")}_${Date.now()}.json`;
            break;
          case "csv":
            // Convert project data to CSV format
            const csvData = convertProjectToCSV(project);
            blob = new Blob([csvData], { type: "text/csv" });
            filename = `${project.name.replace(/[^a-z0-9]/gi, "_")}_${Date.now()}.csv`;
            break;
          case "pdf":
            // Generate PDF (this would require a PDF library)
            throw new Error("PDF export not yet implemented");
          default:
            throw new Error("Unsupported export format");
        }

        downloadFile(blob, filename);

        // Add to history
        await storageManager.addToHistory({
          projectId: projectId,
          timestamp: new Date().toISOString(),
          action: "exported",
          description: `Project exported as ${options.format.toUpperCase()}: ${project.name}`,
        });
      } catch (error) {
        console.error("Failed to export project:", error);
        throw error;
      }
    },
    [],
  );

  const exportAllProjects = useCallback(async (): Promise<void> => {
    try {
      const blob = await storageManager.exportAllProjects();
      const filename = `hvac_projects_backup_${Date.now()}.json`;
      downloadFile(blob, filename);

      await storageManager.addToHistory({
        projectId: "bulk_export",
        timestamp: new Date().toISOString(),
        action: "exported",
        description: `All projects exported to: ${filename}`,
      });
    } catch (error) {
      console.error("Failed to export all projects:", error);
      throw error;
    }
  }, []);

  const importProject = useCallback(
    async (file: File): Promise<StoredProject> => {
      if (!validateProjectFile(file)) {
        throw new Error("Invalid file format or size");
      }

      try {
        const project = await storageManager.importProject(file);
        await loadAllProjects();
        await loadStorageStats();
        return project;
      } catch (error) {
        console.error("Failed to import project:", error);
        throw error;
      }
    },
    [],
  );

  const importMultipleProjects = useCallback(
    async (file: File): Promise<StoredProject[]> => {
      if (!validateProjectFile(file)) {
        throw new Error("Invalid file format or size");
      }

      try {
        const projects = await storageManager.importMultipleProjects(file);
        await loadAllProjects();
        await loadStorageStats();
        return projects;
      } catch (error) {
        console.error("Failed to import projects:", error);
        throw error;
      }
    },
    [],
  );

  // Search and filtering
  const searchProjects = useCallback(
    async (query: string): Promise<ProjectMetadata[]> => {
      return storageManager.searchProjects(query);
    },
    [],
  );

  const getProjectsByTag = useCallback(
    async (tag: string): Promise<ProjectMetadata[]> => {
      return storageManager.getProjectsByTag(tag);
    },
    [],
  );

  // Storage management
  const cleanupStorage = useCallback(async (): Promise<void> => {
    try {
      await storageManager.cleanupStorage();
      await loadStorageStats();
    } catch (error) {
      console.error("Failed to cleanup storage:", error);
      throw error;
    }
  }, []);

  const getProjectHistory = useCallback(async (projectId?: string) => {
    return storageManager.getProjectHistory(projectId);
  }, []);

  // Helper function to convert project to CSV
  const convertProjectToCSV = (project: StoredProject): string => {
    const data = project.data;
    const rows = [
      ["Field", "Value"],
      ["Project Name", project.name],
      ["Description", project.description || ""],
      ["Created", project.created],
      ["Last Modified", project.lastModified],
      ["Building Length", data.buildingDimensions.length],
      ["Building Width", data.buildingDimensions.width],
      ["Building Height", data.buildingDimensions.height],
      ["Cooling Capacity", data.projectData.coolingCapacity],
      ["Heating Capacity", data.projectData.heatingCapacity],
      ["Airflow Requirements", data.projectData.airflowRequirements],
      ["Indoor Temperature", data.projectData.indoorTemp],
      ["Outdoor Temperature", data.projectData.outdoorTemp],
      ["Relative Humidity", data.projectData.relativeHumidity],
      ["Equipment Count", data.selectedEquipment.length.toString()],
      [
        "Total Equipment Cost",
        data.selectedEquipment
          .reduce((sum, eq) => sum + eq.totalPrice, 0)
          .toString(),
      ],
    ];

    return rows
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");
  };

  return {
    // State
    ...projectState,

    // Project operations
    saveProject,
    loadProject,
    deleteProject,
    duplicateProject,
    createNewProject,

    // Auto-save
    enableAutoSave,
    disableAutoSave,
    restoreAutoSave,

    // Export/Import
    exportProject,
    exportAllProjects,
    importProject,
    importMultipleProjects,

    // Search and filtering
    searchProjects,
    getProjectsByTag,

    // Utilities
    loadAllProjects,
    cleanupStorage,
    getProjectHistory,
    formatFileSize,
  };
}

// Project thumbnail generation hook
export function useProjectThumbnail() {
  const generateThumbnail = useCallback(
    async (canvasElement?: HTMLCanvasElement): Promise<string | null> => {
      if (!canvasElement) return null;

      try {
        // Create a smaller version for thumbnail
        const thumbnailCanvas = document.createElement("canvas");
        const ctx = thumbnailCanvas.getContext("2d");
        if (!ctx) return null;

        thumbnailCanvas.width = 200;
        thumbnailCanvas.height = 150;

        // Draw scaled down version
        ctx.drawImage(
          canvasElement,
          0,
          0,
          thumbnailCanvas.width,
          thumbnailCanvas.height,
        );

        return thumbnailCanvas.toDataURL("image/jpeg", 0.7);
      } catch (error) {
        console.error("Failed to generate thumbnail:", error);
        return null;
      }
    },
    [],
  );

  return { generateThumbnail };
}
