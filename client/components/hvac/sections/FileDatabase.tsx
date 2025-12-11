import React, { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import {
  Database,
  Upload,
  Download,
  FileText,
  FolderOpen,
  Plus,
  Trash2,
  Edit,
  Save,
  RefreshCw,
  Search,
  Table,
  FileSpreadsheet,
  FileImage,
  Play,
  Server,
  Settings,
  Key,
  Users,
  Shield,
  AlertTriangle,
  CheckCircle,
  Copy,
  Eye,
  EyeOff,
  Cloud,
  HardDrive,
  Wifi,
  WifiOff,
  Link,
  Unlink,
  Activity,
  Clock,
  Filter,
  Archive,
  Lock,
  Unlock,
} from "lucide-react";
import { useHVAC } from "@/context/HVACContext";

interface DatabaseConnection {
  id: string;
  name: string;
  type: "postgresql" | "mysql" | "mongodb" | "sqlite" | "mssql" | "oracle";
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
  status: "connected" | "disconnected" | "error" | "connecting";
  lastConnected?: Date;
  ssl: boolean;
  connectionPool: {
    min: number;
    max: number;
    current: number;
  };
}

interface ProjectFile {
  id: string;
  name: string;
  type: "drawing" | "calculation" | "report" | "image" | "data" | "backup";
  size: number;
  lastModified: Date;
  created: Date;
  path: string;
  tags: string[];
  description: string;
  version: string;
  isPublic: boolean;
  owner: string;
  metadata: {
    hvacType?: string;
    projectId?: string;
    relatedComponents?: string[];
    calculations?: any;
  };
}

interface DatabaseSchema {
  table: string;
  columns: {
    name: string;
    type: string;
    nullable: boolean;
    primaryKey: boolean;
    foreignKey?: string;
  }[];
  indexes: string[];
  relationships: {
    table: string;
    type: "one-to-one" | "one-to-many" | "many-to-many";
    foreignKey: string;
  }[];
}

interface BackupJob {
  id: string;
  name: string;
  schedule: "daily" | "weekly" | "monthly" | "manual";
  lastRun?: Date;
  nextRun?: Date;
  status: "running" | "completed" | "failed" | "scheduled";
  retention: number; // days
  compression: boolean;
  encryption: boolean;
}

// Sample database connections
const sampleConnections: DatabaseConnection[] = [
  {
    id: "conn-1",
    name: "HVAC Production DB",
    type: "postgresql",
    host: "hvac-prod.company.com",
    port: 5432,
    database: "hvac_system",
    username: "hvac_user",
    password: "********",
    status: "connected",
    lastConnected: new Date(),
    ssl: true,
    connectionPool: { min: 2, max: 10, current: 3 },
  },
  {
    id: "conn-2",
    name: "Equipment Database",
    type: "mysql",
    host: "equipment-db.company.com",
    port: 3306,
    database: "equipment_catalog",
    username: "equipment_admin",
    password: "********",
    status: "connected",
    lastConnected: new Date(Date.now() - 1000 * 60 * 30), // 30 min ago
    ssl: false,
    connectionPool: { min: 1, max: 5, current: 2 },
  },
  {
    id: "conn-3",
    name: "Local Development",
    type: "sqlite",
    host: "localhost",
    port: 0,
    database: "/local/hvac_dev.db",
    username: "",
    password: "",
    status: "disconnected",
    ssl: false,
    connectionPool: { min: 1, max: 1, current: 0 },
  },
];

// Sample database schemas
const sampleSchemas: DatabaseSchema[] = [
  {
    table: "hvac_projects",
    columns: [
      { name: "id", type: "UUID", nullable: false, primaryKey: true },
      {
        name: "name",
        type: "VARCHAR(255)",
        nullable: false,
        primaryKey: false,
      },
      {
        name: "client_id",
        type: "UUID",
        nullable: false,
        primaryKey: false,
        foreignKey: "clients.id",
      },
      {
        name: "building_type",
        type: "VARCHAR(100)",
        nullable: true,
        primaryKey: false,
      },
      {
        name: "total_area",
        type: "DECIMAL(10,2)",
        nullable: true,
        primaryKey: false,
      },
      {
        name: "created_at",
        type: "TIMESTAMP",
        nullable: false,
        primaryKey: false,
      },
      {
        name: "updated_at",
        type: "TIMESTAMP",
        nullable: false,
        primaryKey: false,
      },
      { name: "status", type: "ENUM", nullable: false, primaryKey: false },
    ],
    indexes: ["idx_client_id", "idx_status", "idx_created_at"],
    relationships: [
      { table: "clients", type: "many-to-one", foreignKey: "client_id" },
      {
        table: "hvac_components",
        type: "one-to-many",
        foreignKey: "project_id",
      },
    ],
  },
  {
    table: "hvac_components",
    columns: [
      { name: "id", type: "UUID", nullable: false, primaryKey: true },
      {
        name: "project_id",
        type: "UUID",
        nullable: false,
        primaryKey: false,
        foreignKey: "hvac_projects.id",
      },
      {
        name: "component_type",
        type: "VARCHAR(100)",
        nullable: false,
        primaryKey: false,
      },
      {
        name: "specifications",
        type: "JSONB",
        nullable: true,
        primaryKey: false,
      },
      {
        name: "capacity",
        type: "DECIMAL(10,2)",
        nullable: true,
        primaryKey: false,
      },
      {
        name: "efficiency",
        type: "DECIMAL(5,2)",
        nullable: true,
        primaryKey: false,
      },
      {
        name: "cost",
        type: "DECIMAL(12,2)",
        nullable: true,
        primaryKey: false,
      },
    ],
    indexes: ["idx_project_id", "idx_component_type"],
    relationships: [
      { table: "hvac_projects", type: "many-to-one", foreignKey: "project_id" },
    ],
  },
];

// Sample project files
const sampleFiles: ProjectFile[] = [
  {
    id: "file-1",
    name: "Building_HVAC_Plan.dwg",
    type: "drawing",
    size: 2457600, // 2.4 MB
    lastModified: new Date(),
    created: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2), // 2 days ago
    path: "/projects/commercial/building_hvac_plan.dwg",
    tags: ["commercial", "hvac", "plans"],
    description: "Main HVAC system layout for commercial building",
    version: "v2.1",
    isPublic: false,
    owner: "john.doe",
    metadata: {
      hvacType: "commercial",
      projectId: "proj-001",
      relatedComponents: ["ahu", "ductwork", "dampers"],
    },
  },
  {
    id: "file-2",
    name: "Load_Calculations.xlsx",
    type: "calculation",
    size: 1048576, // 1 MB
    lastModified: new Date(Date.now() - 1000 * 60 * 60 * 6), // 6 hours ago
    created: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1), // 1 day ago
    path: "/calculations/load_calculations.xlsx",
    tags: ["calculations", "loads", "hvac"],
    description: "Heating and cooling load calculations",
    version: "v1.3",
    isPublic: true,
    owner: "jane.smith",
    metadata: {
      projectId: "proj-001",
      calculations: { heatingLoad: 125000, coolingLoad: 180000 },
    },
  },
];

export function FileDatabase() {
  const { state } = useHVAC();

  // Database Connection State
  const [connections, setConnections] =
    useState<DatabaseConnection[]>(sampleConnections);
  const [selectedConnection, setSelectedConnection] = useState<string>(
    connections[0]?.id || "",
  );
  const [newConnection, setNewConnection] = useState<
    Partial<DatabaseConnection>
  >({
    type: "postgresql",
    host: "",
    port: 5432,
    database: "",
    username: "",
    password: "",
    ssl: true,
  });

  // File Management State
  const [files, setFiles] = useState<ProjectFile[]>(sampleFiles);
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [fileFilter, setFileFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"name" | "date" | "size" | "type">(
    "date",
  );

  // Database Schema State
  const [schemas, setSchemas] = useState<DatabaseSchema[]>(sampleSchemas);
  const [selectedSchema, setSelectedSchema] = useState<string>("");

  // Backup State
  const [backupJobs, setBackupJobs] = useState<BackupJob[]>([
    {
      id: "backup-1",
      name: "Daily Project Backup",
      schedule: "daily",
      lastRun: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
      nextRun: new Date(Date.now() + 1000 * 60 * 60 * 22), // 22 hours from now
      status: "completed",
      retention: 30,
      compression: true,
      encryption: true,
    },
  ]);

  // Real-time sync state
  const [syncStatus, setSyncStatus] = useState<"idle" | "syncing" | "error">(
    "idle",
  );
  const [lastSync, setLastSync] = useState<Date>(new Date());

  // Get active connection
  const activeConnection = connections.find(
    (conn) => conn.id === selectedConnection,
  );

  // Filter and sort files
  const filteredFiles = useMemo(() => {
    let filtered = files.filter((file) => {
      const matchesSearch =
        file.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        file.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        file.tags.some((tag) =>
          tag.toLowerCase().includes(searchQuery.toLowerCase()),
        );

      const matchesFilter = fileFilter === "all" || file.type === fileFilter;

      return matchesSearch && matchesFilter;
    });

    // Sort files
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "date":
          return b.lastModified.getTime() - a.lastModified.getTime();
        case "size":
          return b.size - a.size;
        case "type":
          return a.type.localeCompare(b.type);
        default:
          return 0;
      }
    });

    return filtered;
  }, [files, searchQuery, fileFilter, sortBy]);

  // Simulate database connection
  const handleConnect = async (connectionId: string) => {
    const connection = connections.find((conn) => conn.id === connectionId);
    if (!connection) return;

    setConnections((prev) =>
      prev.map((conn) =>
        conn.id === connectionId ? { ...conn, status: "connecting" } : conn,
      ),
    );

    // Simulate connection delay
    setTimeout(() => {
      setConnections((prev) =>
        prev.map((conn) =>
          conn.id === connectionId
            ? {
                ...conn,
                status: Math.random() > 0.1 ? "connected" : "error",
                lastConnected: new Date(),
                connectionPool: {
                  ...conn.connectionPool,
                  current: conn.connectionPool.min,
                },
              }
            : conn,
        ),
      );
    }, 2000);
  };

  // Handle file upload (simulation)
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = Array.from(event.target.files || []);

    uploadedFiles.forEach((file) => {
      const newFile: ProjectFile = {
        id: `file-${Date.now()}-${Math.random()}`,
        name: file.name,
        type: file.name.endsWith(".dwg")
          ? "drawing"
          : file.name.endsWith(".xlsx") || file.name.endsWith(".xls")
            ? "calculation"
            : file.name.endsWith(".pdf")
              ? "report"
              : file.name.includes("image") ||
                  file.name.endsWith(".png") ||
                  file.name.endsWith(".jpg")
                ? "image"
                : "data",
        size: file.size,
        lastModified: new Date(),
        created: new Date(),
        path: `/uploads/${file.name}`,
        tags: [],
        description: `Uploaded ${file.name}`,
        version: "v1.0",
        isPublic: false,
        owner: "current_user",
        metadata: {
          projectId: state.currentDesign?.id,
        },
      };

      setFiles((prev) => [newFile, ...prev]);
    });
  };

  // Sync with HVAC system data
  const syncWithHVACData = async () => {
    setSyncStatus("syncing");

    try {
      // Create project file from current HVAC state
      if (state.currentDesign) {
        const projectData = {
          name: state.projectData.name || "HVAC Project",
          data: {
            buildingDimensions: state.buildingDimensions,
            loadEstimation: state.loadEstimation,
            airflow: state.currentDesign.airflow,
            equipment: state.selectedEquipment,
            ducts: { supply: state.supplyDuct, return: state.returnDuct },
            acBlocks: state.acBlocks,
          },
          calculations: state.currentDesign,
        };

        const syncFile: ProjectFile = {
          id: `sync-${Date.now()}`,
          name: `${projectData.name}_sync_${new Date().toISOString().split("T")[0]}.json`,
          type: "data",
          size: JSON.stringify(projectData).length,
          lastModified: new Date(),
          created: new Date(),
          path: `/sync/${projectData.name}_sync.json`,
          tags: ["sync", "hvac", "auto-generated"],
          description: `Automated sync of HVAC project data`,
          version: "v1.0",
          isPublic: false,
          owner: "system",
          metadata: {
            projectId: state.currentDesign.id,
            hvacType: "sync",
            relatedComponents: state.selectedEquipment.map((eq) => eq.id),
          },
        };

        setFiles((prev) => [syncFile, ...prev]);
        setLastSync(new Date());
      }

      setSyncStatus("idle");
    } catch (error) {
      setSyncStatus("error");
    }
  };

  // Auto-sync every 5 minutes (in real implementation)
  useEffect(() => {
    const interval = setInterval(
      () => {
        if (activeConnection?.status === "connected") {
          syncWithHVACData();
        }
      },
      5 * 60 * 1000,
    ); // 5 minutes

    return () => clearInterval(interval);
  }, [activeConnection, state]);

  const formatFileSize = (bytes: number) => {
    const sizes = ["Bytes", "KB", "MB", "GB"];
    if (bytes === 0) return "0 Bytes";
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round((bytes / Math.pow(1024, i)) * 100) / 100 + " " + sizes[i];
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "connected":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "connecting":
        return <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />;
      case "error":
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      default:
        return <WifiOff className="w-4 h-4 text-gray-400" />;
    }
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case "drawing":
        return <FileImage className="w-5 h-5 text-blue-500" />;
      case "calculation":
        return <FileSpreadsheet className="w-5 h-5 text-green-500" />;
      case "report":
        return <FileText className="w-5 h-5 text-purple-500" />;
      case "image":
        return <FileImage className="w-5 h-5 text-pink-500" />;
      case "data":
        return <Database className="w-5 h-5 text-orange-500" />;
      case "backup":
        return <Archive className="w-5 h-5 text-gray-500" />;
      default:
        return <FileText className="w-5 h-5 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Enhanced Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-4 sm:p-6 lg:p-8 text-white shadow-2xl">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-16 -translate-x-16"></div>

        <div className="relative z-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 mb-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/30">
              <Database className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">
                File & Database Management
              </h1>
              <p className="text-base sm:text-lg lg:text-xl text-blue-100 font-medium">
                Real database integration & intelligent file management
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-4 sm:mt-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-2 sm:p-3 border border-white/20">
              <div className="text-lg sm:text-xl lg:text-2xl font-bold">
                {connections.filter((c) => c.status === "connected").length}
              </div>
              <div className="text-xs sm:text-sm text-blue-200">
                Active Connections
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-2 sm:p-3 border border-white/20">
              <div className="text-lg sm:text-xl lg:text-2xl font-bold">
                {files.length}
              </div>
              <div className="text-xs sm:text-sm text-blue-200">
                Project Files
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-2 sm:p-3 border border-white/20">
              <div className="text-lg sm:text-xl lg:text-2xl font-bold">
                {formatFileSize(
                  files.reduce((sum, file) => sum + file.size, 0),
                )}
              </div>
              <div className="text-xs sm:text-sm text-blue-200">
                Total Storage
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-2 sm:p-3 border border-white/20">
              <div className="flex items-center gap-2">
                {syncStatus === "syncing" ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle className="w-4 h-4" />
                )}
                <span className="text-lg sm:text-xl lg:text-2xl font-bold">
                  {syncStatus === "syncing" ? "Syncing" : "Synced"}
                </span>
              </div>
              <div className="text-xs sm:text-sm text-blue-200">
                System Status
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="database" className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="database" className="text-xs sm:text-sm">
            <Database className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Database</span>
            <span className="sm:hidden">DB</span>
          </TabsTrigger>
          <TabsTrigger value="files" className="text-xs sm:text-sm">
            <FolderOpen className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">File Manager</span>
            <span className="sm:hidden">Files</span>
          </TabsTrigger>
          <TabsTrigger value="sync" className="text-xs sm:text-sm">
            <RefreshCw className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Data Sync</span>
            <span className="sm:hidden">Sync</span>
          </TabsTrigger>
          <TabsTrigger value="backup" className="text-xs sm:text-sm">
            <Archive className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Backup</span>
            <span className="sm:hidden">Backup</span>
          </TabsTrigger>
        </TabsList>

        {/* Database Management Tab */}
        <TabsContent value="database" className="space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
            {/* Database Connections */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Server className="w-5 h-5" />
                  Database Connections
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {connections.map((connection) => (
                  <div key={connection.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        {getStatusIcon(connection.status)}
                        <div>
                          <h4 className="font-semibold">{connection.name}</h4>
                          <p className="text-sm text-gray-600">
                            {connection.type.toUpperCase()} • {connection.host}:
                            {connection.port}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {connection.status === "disconnected" && (
                          <Button
                            size="sm"
                            onClick={() => handleConnect(connection.id)}
                            disabled={connection.status === "connecting"}
                          >
                            {connection.status === "connecting"
                              ? "Connecting..."
                              : "Connect"}
                          </Button>
                        )}
                        <Button size="sm" variant="outline">
                          <Settings className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {connection.status === "connected" && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-gray-600">
                        <div>
                          <div className="font-medium">Pool Status</div>
                          <div>
                            {connection.connectionPool.current}/
                            {connection.connectionPool.max}
                          </div>
                        </div>
                        <div>
                          <div className="font-medium">Last Connected</div>
                          <div>
                            {connection.lastConnected?.toLocaleTimeString()}
                          </div>
                        </div>
                        <div>
                          <div className="font-medium">SSL</div>
                          <div className="flex items-center gap-1">
                            {connection.ssl ? (
                              <Lock className="w-3 h-3" />
                            ) : (
                              <Unlock className="w-3 h-3" />
                            )}
                            {connection.ssl ? "Enabled" : "Disabled"}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                <Button className="w-full" variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Add New Connection
                </Button>
              </CardContent>
            </Card>

            {/* Database Schema */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Table className="w-5 h-5" />
                  Database Schema
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Select
                  value={selectedSchema}
                  onValueChange={setSelectedSchema}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a table" />
                  </SelectTrigger>
                  <SelectContent>
                    {schemas.map((schema) => (
                      <SelectItem key={schema.table} value={schema.table}>
                        {schema.table}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {selectedSchema && (
                  <div className="space-y-4">
                    {schemas
                      .filter((schema) => schema.table === selectedSchema)
                      .map((schema) => (
                        <div key={schema.table} className="space-y-3">
                          <h4 className="font-semibold">{schema.table}</h4>

                          <div className="border rounded-lg overflow-hidden">
                            <div className="bg-gray-50 p-2 border-b">
                              <div className="grid grid-cols-4 gap-2 text-xs font-medium text-gray-600">
                                <div>Column</div>
                                <div>Type</div>
                                <div>Null</div>
                                <div>Key</div>
                              </div>
                            </div>
                            <div className="max-h-48 overflow-y-auto">
                              {schema.columns.map((column, index) => (
                                <div
                                  key={index}
                                  className="grid grid-cols-4 gap-2 p-2 border-b text-xs"
                                >
                                  <div className="font-medium">
                                    {column.name}
                                  </div>
                                  <div className="text-gray-600">
                                    {column.type}
                                  </div>
                                  <div>{column.nullable ? "YES" : "NO"}</div>
                                  <div>
                                    {column.primaryKey
                                      ? "PK"
                                      : column.foreignKey
                                        ? "FK"
                                        : ""}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="text-xs text-gray-600">
                            <div>
                              <strong>Indexes:</strong>{" "}
                              {schema.indexes.join(", ")}
                            </div>
                            <div>
                              <strong>Relationships:</strong>{" "}
                              {schema.relationships.length} related tables
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* File Manager Tab */}
        <TabsContent value="files" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6">
            {/* File Controls */}
            <div className="lg:col-span-1 space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">File Controls</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="file-upload" className="cursor-pointer">
                      <Button className="w-full" asChild>
                        <span>
                          <Upload className="w-4 h-4 mr-2" />
                          Upload Files
                        </span>
                      </Button>
                    </Label>
                    <input
                      id="file-upload"
                      type="file"
                      multiple
                      className="hidden"
                      onChange={handleFileUpload}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Search Files</Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        placeholder="Search files..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Filter by Type</Label>
                    <Select value={fileFilter} onValueChange={setFileFilter}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Files</SelectItem>
                        <SelectItem value="drawing">Drawings</SelectItem>
                        <SelectItem value="calculation">
                          Calculations
                        </SelectItem>
                        <SelectItem value="report">Reports</SelectItem>
                        <SelectItem value="image">Images</SelectItem>
                        <SelectItem value="data">Data</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Sort by</Label>
                    <Select value={sortBy} onValueChange={setSortBy as any}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="date">Date Modified</SelectItem>
                        <SelectItem value="name">Name</SelectItem>
                        <SelectItem value="size">Size</SelectItem>
                        <SelectItem value="type">Type</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* File List */}
            <div className="lg:col-span-3">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Project Files ({filteredFiles.length})</span>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <Download className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <Copy className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-96">
                    <div className="space-y-2">
                      {filteredFiles.map((file) => (
                        <div
                          key={file.id}
                          className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
                          onClick={() => {
                            setSelectedFiles((prev) =>
                              prev.includes(file.id)
                                ? prev.filter((id) => id !== file.id)
                                : [...prev, file.id],
                            );
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={selectedFiles.includes(file.id)}
                            className="rounded"
                            onChange={() => {}}
                          />
                          {getFileIcon(file.type)}
                          <div className="flex-1 min-w-0">
                            <div className="font-medium truncate">
                              {file.name}
                            </div>
                            <div className="text-sm text-gray-600">
                              {file.description}
                            </div>
                            <div className="flex items-center gap-4 text-xs text-gray-500">
                              <span>{formatFileSize(file.size)}</span>
                              <span>
                                {file.lastModified.toLocaleDateString()}
                              </span>
                              <span>v{file.version}</span>
                              {file.isPublic ? (
                                <Badge variant="outline">Public</Badge>
                              ) : (
                                <Badge variant="secondary">Private</Badge>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {file.tags.map((tag) => (
                                <Badge
                                  key={tag}
                                  variant="outline"
                                  className="text-xs"
                                >
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <div className="flex gap-1">
                            <Button size="sm" variant="ghost">
                              <Eye className="w-3 h-3" />
                            </Button>
                            <Button size="sm" variant="ghost">
                              <Download className="w-3 h-3" />
                            </Button>
                            <Button size="sm" variant="ghost">
                              <Edit className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Data Sync Tab */}
        <TabsContent value="sync" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  System Integration Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span>Last Sync</span>
                  <span className="text-sm text-gray-600">
                    {lastSync.toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span>Sync Status</span>
                  <Badge
                    variant={syncStatus === "syncing" ? "default" : "outline"}
                  >
                    {syncStatus === "syncing" ? "Syncing..." : "Up to date"}
                  </Badge>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>HVAC Data Integration</span>
                    <span>98%</span>
                  </div>
                  <Progress value={98} />
                </div>

                <Button
                  className="w-full"
                  onClick={syncWithHVACData}
                  disabled={syncStatus === "syncing"}
                >
                  {syncStatus === "syncing" ? (
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <RefreshCw className="w-4 h-4 mr-2" />
                  )}
                  {syncStatus === "syncing" ? "Syncing..." : "Sync Now"}
                </Button>

                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    Auto-sync is enabled. System data will be synchronized every
                    5 minutes when database connection is active.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Link className="w-5 h-5" />
                  Data Flow Integration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm">Building Dimensions</span>
                    </div>
                    <Button size="sm" variant="ghost">
                      <Eye className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm">Load Calculations</span>
                    </div>
                    <Button size="sm" variant="ghost">
                      <Eye className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm">Equipment Selection</span>
                    </div>
                    <Button size="sm" variant="ghost">
                      <Eye className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm">Technical Drawings</span>
                    </div>
                    <Button size="sm" variant="ghost">
                      <Eye className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm">MTO Generation</span>
                    </div>
                    <Button size="sm" variant="ghost">
                      <Eye className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Backup Tab */}
        <TabsContent value="backup" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Archive className="w-5 h-5" />
                  Backup Jobs
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {backupJobs.map((job) => (
                  <div key={job.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold">{job.name}</h4>
                      <Badge
                        variant={
                          job.status === "completed"
                            ? "outline"
                            : job.status === "running"
                              ? "default"
                              : job.status === "failed"
                                ? "destructive"
                                : "secondary"
                        }
                      >
                        {job.status}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm text-gray-600">
                      <div>
                        <div className="font-medium">Schedule</div>
                        <div className="capitalize">{job.schedule}</div>
                      </div>
                      <div>
                        <div className="font-medium">Retention</div>
                        <div>{job.retention} days</div>
                      </div>
                      <div>
                        <div className="font-medium">Last Run</div>
                        <div>{job.lastRun?.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="font-medium">Next Run</div>
                        <div>{job.nextRun?.toLocaleString()}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 mt-3 text-xs">
                      <div className="flex items-center gap-1">
                        {job.compression && (
                          <CheckCircle className="w-3 h-3 text-green-500" />
                        )}
                        <span>Compression</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {job.encryption && (
                          <Lock className="w-3 h-3 text-blue-500" />
                        )}
                        <span>Encryption</span>
                      </div>
                    </div>

                    <div className="flex gap-2 mt-3">
                      <Button size="sm" variant="outline">
                        <Play className="w-3 h-3 mr-1" />
                        Run Now
                      </Button>
                      <Button size="sm" variant="outline">
                        <Settings className="w-3 h-3 mr-1" />
                        Configure
                      </Button>
                    </div>
                  </div>
                ))}

                <Button className="w-full" variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Backup Job
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <HardDrive className="w-5 h-5" />
                  Storage Analytics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Used Storage</span>
                      <span>2.1 GB / 10 GB</span>
                    </div>
                    <Progress value={21} />
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Backup Storage</span>
                      <span>850 MB / 5 GB</span>
                    </div>
                    <Progress value={17} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                  <div className="text-center">
                    <div className="text-2xl font-bold">47</div>
                    <div className="text-sm text-gray-600">Total Backups</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">99.8%</div>
                    <div className="text-sm text-gray-600">Success Rate</div>
                  </div>
                </div>

                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    All backup systems are functioning normally. Last backup
                    completed successfully 2 hours ago.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
