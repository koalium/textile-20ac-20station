import React, { useState, useRef, useCallback } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "../ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Badge } from "../ui/badge";
import { Alert, AlertDescription } from "../ui/alert";
import { ScrollArea } from "../ui/scroll-area";
import { Progress } from "../ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import {
  Save,
  FolderOpen,
  Download,
  Upload,
  Trash2,
  Copy,
  FileText,
  Search,
  Filter,
  Clock,
  HardDrive,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  Eye,
  Share2,
  Settings,
  Tag,
  Calendar,
  User,
  Database,
  Archive,
} from "lucide-react";
import {
  useProjectManager,
  SaveProjectOptions,
  ExportOptions,
} from "../../hooks/useProjectManager";
import { ProjectMetadata, formatFileSize } from "../../lib/storage";
import { cn } from "../../lib/utils";

interface ProjectManagerProps {
  trigger?: React.ReactNode;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function ProjectManager({
  trigger,
  isOpen,
  onOpenChange,
}: ProjectManagerProps) {
  const {
    projects,
    recentProjects,
    storageStats,
    isLoading,
    isSaving,
    hasUnsavedChanges,
    currentProjectId,
    currentProjectName,
    lastSaved,
    autoSaveEnabled,
    saveProject,
    loadProject,
    deleteProject,
    duplicateProject,
    createNewProject,
    exportProject,
    exportAllProjects,
    importProject,
    importMultipleProjects,
    searchProjects,
    enableAutoSave,
    disableAutoSave,
    restoreAutoSave,
    cleanupStorage,
  } = useProjectManager();

  const [activeTab, setActiveTab] = useState("projects");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTag, setFilterTag] = useState("");
  const [selectedProjects, setSelectedProjects] = useState<string[]>([]);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<string | null>(null);
  const [filteredProjects, setFilteredProjects] = useState<ProjectMetadata[]>(
    [],
  );

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Save dialog state
  const [saveOptions, setSaveOptions] = useState<SaveProjectOptions>({
    name: currentProjectName || "",
    description: "",
    tags: [],
    overwrite: !!currentProjectId,
  });

  // Search and filter projects
  React.useEffect(() => {
    let filtered = projects;

    if (searchQuery) {
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description?.toLowerCase().includes(searchQuery.toLowerCase()),
      );
    }

    if (filterTag) {
      filtered = filtered.filter((p) => p.tags.includes(filterTag));
    }

    setFilteredProjects(filtered);
  }, [projects, searchQuery, filterTag]);

  // Get all available tags
  const allTags = React.useMemo(() => {
    const tagSet = new Set<string>();
    projects.forEach((p) => p.tags.forEach((tag) => tagSet.add(tag)));
    return Array.from(tagSet).sort();
  }, [projects]);

  const handleSaveProject = async () => {
    try {
      await saveProject(saveOptions);
      setShowSaveDialog(false);
      setSaveOptions({
        name: "",
        description: "",
        tags: [],
        overwrite: false,
      });
    } catch (error) {
      console.error("Failed to save project:", error);
    }
  };

  const handleLoadProject = async (projectId: string) => {
    try {
      await loadProject(projectId);
      onOpenChange?.(false);
    } catch (error) {
      console.error("Failed to load project:", error);
    }
  };

  const handleDeleteProject = async () => {
    if (!projectToDelete) return;

    try {
      await deleteProject(projectToDelete);
      setProjectToDelete(null);
      setShowDeleteDialog(false);
    } catch (error) {
      console.error("Failed to delete project:", error);
    }
  };

  const handleDuplicateProject = async (projectId: string) => {
    try {
      const original = projects.find((p) => p.id === projectId);
      if (!original) return;

      await duplicateProject(projectId, `${original.name} (Copy)`);
    } catch (error) {
      console.error("Failed to duplicate project:", error);
    }
  };

  const handleExportProject = async (
    projectId: string,
    format: "json" | "csv" = "json",
  ) => {
    try {
      const options: ExportOptions = {
        format,
        includeImages: true,
        includeCalculations: true,
        includeReports: true,
      };
      await exportProject(projectId, options);
    } catch (error) {
      console.error("Failed to export project:", error);
    }
  };

  const handleImportFile = async (file: File) => {
    try {
      if (file.name.includes("projects_backup")) {
        await importMultipleProjects(file);
      } else {
        await importProject(file);
      }
      setShowImportDialog(false);
    } catch (error) {
      console.error("Failed to import file:", error);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleImportFile(file);
    }
  };

  const ProjectCard = ({ project }: { project: ProjectMetadata }) => (
    <Card
      className={cn(
        "transition-all duration-200 hover:shadow-md",
        currentProjectId === project.id && "ring-2 ring-blue-500",
        selectedProjects.includes(project.id) && "bg-blue-50",
      )}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg line-clamp-1">{project.name}</CardTitle>
          <div className="flex items-center gap-1">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleLoadProject(project.id)}
              title="Load Project"
            >
              <FolderOpen className="w-4 h-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleExportProject(project.id)}
              title="Export Project"
            >
              <Download className="w-4 h-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleDuplicateProject(project.id)}
              title="Duplicate Project"
            >
              <Copy className="w-4 h-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setProjectToDelete(project.id);
                setShowDeleteDialog(true);
              }}
              title="Delete Project"
            >
              <Trash2 className="w-4 h-4 text-red-500" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {project.description && (
          <p className="text-sm text-gray-600 line-clamp-2">
            {project.description}
          </p>
        )}

        <div className="flex items-center gap-2 text-xs text-gray-500">
          <Calendar className="w-3 h-3" />
          <span>
            Modified: {new Date(project.lastModified).toLocaleDateString()}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs text-gray-500">
          <HardDrive className="w-3 h-3" />
          <span>Size: {formatFileSize(project.fileSize)}</span>
        </div>

        {project.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {project.tags.map((tag) => (
              <Badge key={tag} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="flex items-center gap-2">
            <Database className="w-4 h-4" />
            Project Manager
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-6xl h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Database className="w-5 h-5" />
            Project Manager
            {hasUnsavedChanges && (
              <Badge
                variant="outline"
                className="text-yellow-600 border-yellow-600"
              >
                Unsaved Changes
              </Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="flex-1 flex flex-col"
        >
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="projects">Projects</TabsTrigger>
            <TabsTrigger value="recent">Recent</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
            <TabsTrigger value="storage">Storage</TabsTrigger>
          </TabsList>

          <TabsContent
            value="projects"
            className="flex-1 flex flex-col space-y-4"
          >
            {/* Project Actions */}
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                onClick={() => setShowSaveDialog(true)}
                disabled={isSaving}
              >
                <Save className="w-4 h-4 mr-2" />
                {isSaving ? "Saving..." : "Save Project"}
              </Button>
              <Button onClick={createNewProject} variant="outline">
                <FileText className="w-4 h-4 mr-2" />
                New Project
              </Button>
              <Button
                onClick={() => setShowImportDialog(true)}
                variant="outline"
              >
                <Upload className="w-4 h-4 mr-2" />
                Import
              </Button>
              <Button onClick={exportAllProjects} variant="outline">
                <Archive className="w-4 h-4 mr-2" />
                Export All
              </Button>
            </div>

            {/* Search and Filter */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search projects..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={filterTag} onValueChange={setFilterTag}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Filter by tag" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Tags</SelectItem>
                  {allTags.map((tag) => (
                    <SelectItem key={tag} value={tag}>
                      {tag}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {(searchQuery || filterTag) && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchQuery("");
                    setFilterTag("");
                  }}
                >
                  Clear
                </Button>
              )}
            </div>

            {/* Project Grid */}
            <ScrollArea className="flex-1">
              {isLoading ? (
                <div className="flex items-center justify-center h-40">
                  <RefreshCw className="w-6 h-6 animate-spin" />
                  <span className="ml-2">Loading projects...</span>
                </div>
              ) : filteredProjects.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No projects found
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {searchQuery || filterTag
                      ? "Try adjusting your search or filter criteria"
                      : "Create your first HVAC design project"}
                  </p>
                  <Button onClick={() => setShowSaveDialog(true)}>
                    <FileText className="w-4 h-4 mr-2" />
                    Create Project
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-1">
                  {filteredProjects.map((project) => (
                    <ProjectCard key={project.id} project={project} />
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="recent" className="flex-1">
            <ScrollArea className="h-full">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Recent Projects</h3>
                {recentProjects.length === 0 ? (
                  <p className="text-gray-600">No recent projects</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {recentProjects.map((project) => (
                      <ProjectCard key={project.id} project={project} />
                    ))}
                  </div>
                )}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="settings" className="flex-1">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="w-5 h-5" />
                    Auto-Save Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-base">Auto-Save</Label>
                      <p className="text-sm text-gray-600">
                        Automatically save your work every 5 minutes
                      </p>
                    </div>
                    <Button
                      onClick={
                        autoSaveEnabled ? disableAutoSave : enableAutoSave
                      }
                      variant={autoSaveEnabled ? "default" : "outline"}
                    >
                      {autoSaveEnabled ? "Enabled" : "Disabled"}
                    </Button>
                  </div>

                  {hasUnsavedChanges && (
                    <Alert>
                      <AlertCircle className="w-4 h-4" />
                      <AlertDescription>
                        You have unsaved changes.
                        <Button
                          variant="link"
                          className="p-0 ml-1 h-auto"
                          onClick={restoreAutoSave}
                        >
                          Restore auto-saved data
                        </Button>
                      </AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Current Session</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span>Current Project:</span>
                    <span className="font-medium">
                      {currentProjectName || "Untitled"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Last Saved:</span>
                    <span className="text-sm text-gray-600">
                      {lastSaved
                        ? new Date(lastSaved).toLocaleString()
                        : "Never"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Unsaved Changes:</span>
                    <Badge
                      variant={hasUnsavedChanges ? "destructive" : "outline"}
                    >
                      {hasUnsavedChanges ? "Yes" : "No"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="storage" className="flex-1">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <HardDrive className="w-5 h-5" />
                    Storage Statistics
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Total Projects</Label>
                      <div className="text-2xl font-bold">
                        {storageStats.totalProjects}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Total Size</Label>
                      <div className="text-2xl font-bold">
                        {formatFileSize(storageStats.totalSize)}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>History Entries</Label>
                      <div className="text-2xl font-bold">
                        {storageStats.historyEntries}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Auto-Save Size</Label>
                      <div className="text-2xl font-bold">
                        {formatFileSize(storageStats.autoSaveSize)}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Storage Management</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button onClick={cleanupStorage} variant="outline">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Cleanup Storage
                  </Button>
                  <p className="text-sm text-gray-600">
                    Remove old history entries and optimize storage usage
                  </p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Save Project Dialog */}
        <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Save Project</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="projectName">Project Name *</Label>
                <Input
                  id="projectName"
                  value={saveOptions.name}
                  onChange={(e) =>
                    setSaveOptions((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                  placeholder="Enter project name"
                />
              </div>
              <div>
                <Label htmlFor="projectDescription">Description</Label>
                <Textarea
                  id="projectDescription"
                  value={saveOptions.description}
                  onChange={(e) =>
                    setSaveOptions((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Enter project description"
                  rows={3}
                />
              </div>
              <div>
                <Label htmlFor="projectTags">Tags (comma-separated)</Label>
                <Input
                  id="projectTags"
                  value={saveOptions.tags?.join(", ") || ""}
                  onChange={(e) =>
                    setSaveOptions((prev) => ({
                      ...prev,
                      tags: e.target.value
                        .split(",")
                        .map((t) => t.trim())
                        .filter(Boolean),
                    }))
                  }
                  placeholder="hvac, textile, industrial"
                />
              </div>
              {currentProjectId && (
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="overwrite"
                    checked={saveOptions.overwrite}
                    onChange={(e) =>
                      setSaveOptions((prev) => ({
                        ...prev,
                        overwrite: e.target.checked,
                      }))
                    }
                  />
                  <Label htmlFor="overwrite">Overwrite existing project</Label>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowSaveDialog(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveProject}
                disabled={!saveOptions.name.trim() || isSaving}
              >
                {isSaving ? "Saving..." : "Save Project"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Import Dialog */}
        <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Import Project</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                Select a project file (.json) to import into your workspace.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="hidden"
              />
              <Button
                onClick={() => fileInputRef.current?.click()}
                className="w-full"
              >
                <Upload className="w-4 h-4 mr-2" />
                Choose File
              </Button>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowImportDialog(false)}
              >
                Cancel
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Project</DialogTitle>
            </DialogHeader>
            <p className="text-sm">
              Are you sure you want to delete this project? This action cannot
              be undone.
            </p>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowDeleteDialog(false)}
              >
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleDeleteProject}>
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
}

// Compact project manager for toolbar
export function ProjectManagerToolbar() {
  const {
    currentProjectName,
    hasUnsavedChanges,
    isSaving,
    saveProject,
    createNewProject,
  } = useProjectManager();

  const [showProjectManager, setShowProjectManager] = useState(false);
  const [showQuickSave, setShowQuickSave] = useState(false);

  const handleQuickSave = async () => {
    try {
      await saveProject({
        name: currentProjectName || `Project ${Date.now()}`,
        overwrite: !!currentProjectName,
      });
      setShowQuickSave(false);
    } catch (error) {
      console.error("Quick save failed:", error);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-2 text-sm">
        <span className="font-medium">
          {currentProjectName || "Untitled Project"}
        </span>
        {hasUnsavedChanges && (
          <Badge variant="outline" className="text-xs">
            Unsaved
          </Badge>
        )}
      </div>

      <Button
        size="sm"
        onClick={handleQuickSave}
        disabled={isSaving}
        title="Quick Save"
      >
        <Save className="w-3 h-3" />
      </Button>

      <ProjectManager
        trigger={
          <Button size="sm" variant="outline" title="Project Manager">
            <Database className="w-3 h-3" />
          </Button>
        }
        isOpen={showProjectManager}
        onOpenChange={setShowProjectManager}
      />
    </div>
  );
}
