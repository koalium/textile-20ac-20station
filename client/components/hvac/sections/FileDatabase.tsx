import React, { useState, useRef, useCallback } from "react";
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
} from "lucide-react";
import { useHVAC } from "@/context/HVACContext";

interface DatabaseConnection {
  id: string;
  name: string;
  type: string;
  host: string;
  port: number;
  database: string;
  username: string;
  password?: string;
  status: "connected" | "disconnected" | "error";
  lastConnected?: string;
}

interface FileItem {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadDate: string;
  category: string;
  description?: string;
  tags: string[];
  url?: string;
}

interface TableSchema {
  name: string;
  columns: Array<{
    name: string;
    type: string;
    nullable: boolean;
    primary: boolean;
    foreign?: string;
  }>;
  rows: number;
}

// Mock data for demonstration
const mockConnections: DatabaseConnection[] = [
  {
    id: "1",
    name: "HVAC Projects DB",
    type: "PostgreSQL",
    host: "localhost",
    port: 5432,
    database: "hvac_projects",
    username: "hvac_user",
    status: "connected",
    lastConnected: "2024-01-15 14:30:00",
  },
  {
    id: "2",
    name: "Equipment Catalog",
    type: "MySQL",
    host: "db.equipment.com",
    port: 3306,
    database: "equipment_db",
    username: "catalog_user",
    status: "disconnected",
  },
];

const mockTables: TableSchema[] = [
  {
    name: "projects",
    columns: [
      { name: "id", type: "SERIAL", nullable: false, primary: true },
      { name: "name", type: "VARCHAR(255)", nullable: false, primary: false },
      { name: "client", type: "VARCHAR(255)", nullable: true, primary: false },
      {
        name: "created_at",
        type: "TIMESTAMP",
        nullable: false,
        primary: false,
      },
      { name: "status", type: "VARCHAR(50)", nullable: false, primary: false },
    ],
    rows: 47,
  },
  {
    name: "equipment",
    columns: [
      { name: "id", type: "SERIAL", nullable: false, primary: true },
      { name: "name", type: "VARCHAR(255)", nullable: false, primary: false },
      {
        name: "manufacturer",
        type: "VARCHAR(255)",
        nullable: false,
        primary: false,
      },
      { name: "model", type: "VARCHAR(255)", nullable: false, primary: false },
      { name: "price", type: "DECIMAL(10,2)", nullable: true, primary: false },
      {
        name: "project_id",
        type: "INTEGER",
        nullable: true,
        primary: false,
        foreign: "projects(id)",
      },
    ],
    rows: 324,
  },
  {
    name: "calculations",
    columns: [
      { name: "id", type: "SERIAL", nullable: false, primary: true },
      {
        name: "project_id",
        type: "INTEGER",
        nullable: false,
        primary: false,
        foreign: "projects(id)",
      },
      { name: "type", type: "VARCHAR(100)", nullable: false, primary: false },
      { name: "input_data", type: "JSON", nullable: false, primary: false },
      { name: "results", type: "JSON", nullable: false, primary: false },
      {
        name: "created_at",
        type: "TIMESTAMP",
        nullable: false,
        primary: false,
      },
    ],
    rows: 128,
  },
];

const mockFiles: FileItem[] = [
  {
    id: "1",
    name: "HVAC_Specs_2024.pdf",
    type: "application/pdf",
    size: 2048576,
    uploadDate: "2024-01-15",
    category: "Documentation",
    description: "HVAC system specifications and requirements",
    tags: ["specs", "2024", "requirements"],
    url: "/files/hvac_specs_2024.pdf",
  },
  {
    id: "2",
    name: "Equipment_Catalog.xlsx",
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    size: 1024000,
    uploadDate: "2024-01-14",
    category: "Data",
    description: "Complete equipment catalog with pricing",
    tags: ["equipment", "catalog", "pricing"],
    url: "/files/equipment_catalog.xlsx",
  },
  {
    id: "3",
    name: "Site_Layout.dwg",
    type: "application/acad",
    size: 5120000,
    uploadDate: "2024-01-13",
    category: "Drawings",
    description: "AutoCAD site layout drawing",
    tags: ["cad", "layout", "drawings"],
    url: "/files/site_layout.dwg",
  },
];

export function FileDatabase() {
  const { state } = useHVAC();
  const [activeTab, setActiveTab] = useState("database");
  const [connections, setConnections] =
    useState<DatabaseConnection[]>(mockConnections);
  const [selectedConnection, setSelectedConnection] = useState<string | null>(
    null,
  );
  const [tables, setTables] = useState<TableSchema[]>(mockTables);
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [files, setFiles] = useState<FileItem[]>(mockFiles);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all-categories");
  const [showPassword, setShowPassword] = useState<Record<string, boolean>>({});
  const [editingConnection, setEditingConnection] = useState<string | null>(
    null,
  );
  const [sqlQuery, setSqlQuery] = useState("");
  const [queryResults, setQueryResults] = useState<any[]>([]);

  // New connection form
  const [newConnection, setNewConnection] = useState<
    Partial<DatabaseConnection>
  >({
    name: "",
    type: "PostgreSQL",
    host: "",
    port: 5432,
    database: "",
    username: "",
    password: "",
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleConnectionTest = useCallback(
    async (connectionId: string) => {
      const connection = connections.find((c) => c.id === connectionId);
      if (!connection) return;

      setConnections((prev) =>
        prev.map((c) =>
          c.id === connectionId
            ? {
                ...c,
                status: "connected",
                lastConnected: new Date().toISOString(),
              }
            : c,
        ),
      );
    },
    [connections],
  );

  const handleAddConnection = useCallback(() => {
    if (!newConnection.name || !newConnection.host || !newConnection.database) {
      return;
    }

    const connection: DatabaseConnection = {
      id: Date.now().toString(),
      name: newConnection.name!,
      type: newConnection.type!,
      host: newConnection.host!,
      port: newConnection.port!,
      database: newConnection.database!,
      username: newConnection.username!,
      password: newConnection.password,
      status: "disconnected",
    };

    setConnections((prev) => [...prev, connection]);
    setNewConnection({
      name: "",
      type: "PostgreSQL",
      host: "",
      port: 5432,
      database: "",
      username: "",
      password: "",
    });
  }, [newConnection]);

  const handleFileUpload = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      setIsUploading(true);
      setUploadProgress(0);

      // Simulate upload progress
      const interval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            setIsUploading(false);

            // Add file to list
            const newFile: FileItem = {
              id: Date.now().toString(),
              name: file.name,
              type: file.type,
              size: file.size,
              uploadDate: new Date().toISOString().split("T")[0],
              category: getFileCategory(file.type),
              description: "",
              tags: [],
              url: URL.createObjectURL(file),
            };

            setFiles((prev) => [newFile, ...prev]);
            return 100;
          }
          return prev + 10;
        });
      }, 200);
    },
    [],
  );

  const getFileCategory = (mimeType: string): string => {
    if (mimeType.startsWith("image/")) return "Images";
    if (mimeType.includes("pdf")) return "Documentation";
    if (mimeType.includes("spreadsheet") || mimeType.includes("excel"))
      return "Data";
    if (mimeType.includes("cad") || mimeType.includes("dwg")) return "Drawings";
    return "Other";
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith("image/")) return <FileImage className="w-4 h-4" />;
    if (mimeType.includes("pdf")) return <FileText className="w-4 h-4" />;
    if (mimeType.includes("spreadsheet") || mimeType.includes("excel"))
      return <FileSpreadsheet className="w-4 h-4" />;
    return <FileText className="w-4 h-4" />;
  };

  const formatFileSize = (bytes: number): string => {
    const units = ["B", "KB", "MB", "GB"];
    let size = bytes;
    let unitIndex = 0;

    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }

    return `${size.toFixed(1)} ${units[unitIndex]}`;
  };

  const filteredFiles = files.filter((file) => {
    const matchesSearch =
      file.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      file.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      file.tags.some((tag) =>
        tag.toLowerCase().includes(searchQuery.toLowerCase()),
      );

    const matchesCategory =
      selectedCategory === "all-categories" ||
      file.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const executeQuery = useCallback((query: string) => {
    // Mock query execution
    if (query.toLowerCase().includes("select")) {
      const mockData = [
        { id: 1, name: "Project Alpha", client: "ACME Corp", status: "Active" },
        {
          id: 2,
          name: "Project Beta",
          client: "Tech Industries",
          status: "Completed",
        },
        {
          id: 3,
          name: "Project Gamma",
          client: "Manufacturing Co",
          status: "In Progress",
        },
      ];
      setQueryResults(mockData);
    } else {
      setQueryResults([
        { message: "Query executed successfully", affected_rows: 3 },
      ]);
    }
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            File & Database Management
          </h2>
          <p className="text-gray-600">
            Manage project files, database connections, and data operations
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-blue-50">
            <Database className="w-3 h-3 mr-1" />
            {connections.filter((c) => c.status === "connected").length}{" "}
            Connected
          </Badge>
          <Badge variant="outline" className="bg-green-50">
            <FileText className="w-3 h-3 mr-1" />
            {files.length} Files
          </Badge>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="database">
            <Database className="w-4 h-4 mr-2" />
            Database
          </TabsTrigger>
          <TabsTrigger value="files">
            <FileText className="w-4 h-4 mr-2" />
            Files
          </TabsTrigger>
          <TabsTrigger value="query">
            <Table className="w-4 h-4 mr-2" />
            Query Editor
          </TabsTrigger>
          <TabsTrigger value="settings">
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </TabsTrigger>
        </TabsList>

        {/* Database Tab */}
        <TabsContent value="database" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Database Connections */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Server className="w-5 h-5" />
                  Database Connections
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {connections.map((connection) => (
                    <div
                      key={connection.id}
                      className={`p-4 border rounded-lg cursor-pointer transition-all ${
                        selectedConnection === connection.id
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                      onClick={() => setSelectedConnection(connection.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-3 h-3 rounded-full ${
                              connection.status === "connected"
                                ? "bg-green-500"
                                : connection.status === "error"
                                  ? "bg-red-500"
                                  : "bg-gray-400"
                            }`}
                          />
                          <div>
                            <h4 className="font-semibold">{connection.name}</h4>
                            <p className="text-sm text-gray-600">
                              {connection.type} - {connection.host}:
                              {connection.port}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleConnectionTest(connection.id);
                            }}
                          >
                            <RefreshCw className="w-3 h-3 mr-1" />
                            Test
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingConnection(connection.id);
                            }}
                          >
                            <Edit className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                      {connection.lastConnected && (
                        <p className="text-xs text-gray-500 mt-2">
                          Last connected:{" "}
                          {new Date(connection.lastConnected).toLocaleString()}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Add New Connection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  Add Connection
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="connectionName">Connection Name</Label>
                  <Input
                    id="connectionName"
                    value={newConnection.name || ""}
                    onChange={(e) =>
                      setNewConnection((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    placeholder="My Database"
                  />
                </div>

                <div>
                  <Label htmlFor="connectionType">Database Type</Label>
                  <Select
                    value={newConnection.type}
                    onValueChange={(value) =>
                      setNewConnection((prev) => ({ ...prev, type: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PostgreSQL">PostgreSQL</SelectItem>
                      <SelectItem value="MySQL">MySQL</SelectItem>
                      <SelectItem value="SQLite">SQLite</SelectItem>
                      <SelectItem value="MongoDB">MongoDB</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label htmlFor="connectionHost">Host</Label>
                    <Input
                      id="connectionHost"
                      value={newConnection.host || ""}
                      onChange={(e) =>
                        setNewConnection((prev) => ({
                          ...prev,
                          host: e.target.value,
                        }))
                      }
                      placeholder="localhost"
                    />
                  </div>
                  <div>
                    <Label htmlFor="connectionPort">Port</Label>
                    <Input
                      id="connectionPort"
                      type="number"
                      value={newConnection.port || ""}
                      onChange={(e) =>
                        setNewConnection((prev) => ({
                          ...prev,
                          port: parseInt(e.target.value) || 5432,
                        }))
                      }
                      placeholder="5432"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="connectionDatabase">Database</Label>
                  <Input
                    id="connectionDatabase"
                    value={newConnection.database || ""}
                    onChange={(e) =>
                      setNewConnection((prev) => ({
                        ...prev,
                        database: e.target.value,
                      }))
                    }
                    placeholder="database_name"
                  />
                </div>

                <div>
                  <Label htmlFor="connectionUsername">Username</Label>
                  <Input
                    id="connectionUsername"
                    value={newConnection.username || ""}
                    onChange={(e) =>
                      setNewConnection((prev) => ({
                        ...prev,
                        username: e.target.value,
                      }))
                    }
                    placeholder="username"
                  />
                </div>

                <div>
                  <Label htmlFor="connectionPassword">Password</Label>
                  <div className="relative">
                    <Input
                      id="connectionPassword"
                      type={showPassword.new ? "text" : "password"}
                      value={newConnection.password || ""}
                      onChange={(e) =>
                        setNewConnection((prev) => ({
                          ...prev,
                          password: e.target.value,
                        }))
                      }
                      placeholder="password"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-1 top-1 h-6 w-6 p-0"
                      onClick={() =>
                        setShowPassword((prev) => ({ ...prev, new: !prev.new }))
                      }
                    >
                      {showPassword.new ? (
                        <EyeOff className="w-3 h-3" />
                      ) : (
                        <Eye className="w-3 h-3" />
                      )}
                    </Button>
                  </div>
                </div>

                <Button onClick={handleAddConnection} className="w-full">
                  Add Connection
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Database Tables */}
          {selectedConnection && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Table className="w-5 h-5" />
                  Database Tables
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {tables.map((table) => (
                    <Card
                      key={table.name}
                      className={`cursor-pointer transition-all ${
                        selectedTable === table.name
                          ? "ring-2 ring-blue-500"
                          : ""
                      }`}
                      onClick={() => setSelectedTable(table.name)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold">{table.name}</h4>
                          <Badge variant="outline">{table.rows} rows</Badge>
                        </div>
                        <div className="space-y-1">
                          {table.columns.slice(0, 3).map((column) => (
                            <div
                              key={column.name}
                              className="flex items-center gap-2 text-sm"
                            >
                              {column.primary && (
                                <Key className="w-3 h-3 text-yellow-500" />
                              )}
                              {column.foreign && (
                                <Users className="w-3 h-3 text-blue-500" />
                              )}
                              <span className="text-gray-600">
                                {column.name}
                              </span>
                              <span className="text-xs text-gray-400">
                                ({column.type})
                              </span>
                            </div>
                          ))}
                          {table.columns.length > 3 && (
                            <p className="text-xs text-gray-400">
                              +{table.columns.length - 3} more columns
                            </p>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Files Tab */}
        <TabsContent value="files" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* File Upload & Search */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  Upload Files
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full"
                  disabled={isUploading}
                >
                  <Upload className="w-4 h-4 mr-2" />
                  {isUploading ? "Uploading..." : "Choose Files"}
                </Button>

                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={handleFileUpload}
                />

                {isUploading && (
                  <div className="space-y-2">
                    <Progress value={uploadProgress} />
                    <p className="text-sm text-gray-600 text-center">
                      {uploadProgress}% uploaded
                    </p>
                  </div>
                )}

                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search files..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>

                <div>
                  <Label>Category Filter</Label>
                  <Select
                    value={selectedCategory}
                    onValueChange={setSelectedCategory}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all-categories">
                        All Categories
                      </SelectItem>
                      <SelectItem value="Documentation">
                        Documentation
                      </SelectItem>
                      <SelectItem value="Data">Data</SelectItem>
                      <SelectItem value="Drawings">Drawings</SelectItem>
                      <SelectItem value="Images">Images</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* File List */}
            <div className="lg:col-span-3">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FolderOpen className="w-5 h-5" />
                    Project Files ({filteredFiles.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[500px]">
                    <div className="space-y-3">
                      {filteredFiles.map((file) => (
                        <div
                          key={file.id}
                          className="flex items-center gap-4 p-3 border rounded-lg hover:bg-gray-50"
                        >
                          <div className="flex-shrink-0">
                            {getFileIcon(file.type)}
                          </div>

                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium truncate">
                              {file.name}
                            </h4>
                            <p className="text-sm text-gray-600 truncate">
                              {file.description || "No description"}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className="text-xs">
                                {file.category}
                              </Badge>
                              <span className="text-xs text-gray-400">
                                {formatFileSize(file.size)}
                              </span>
                              <span className="text-xs text-gray-400">
                                {file.uploadDate}
                              </span>
                            </div>
                            {file.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1">
                                {file.tags.map((tag, index) => (
                                  <span
                                    key={index}
                                    className="inline-block px-1 py-0.5 text-xs bg-blue-100 text-blue-800 rounded"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm">
                              <Eye className="w-3 h-3" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Download className="w-3 h-3" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Copy className="w-3 h-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      ))}

                      {filteredFiles.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                          <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                          <h3 className="text-lg font-semibold mb-2">
                            No files found
                          </h3>
                          <p>Upload files or adjust your search criteria</p>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Query Editor Tab */}
        <TabsContent value="query" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* SQL Editor */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Table className="w-5 h-5" />
                  SQL Query Editor
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="queryDatabase">Select Database</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a database connection" />
                    </SelectTrigger>
                    <SelectContent>
                      {connections
                        .filter((c) => c.status === "connected")
                        .map((connection) => (
                          <SelectItem key={connection.id} value={connection.id}>
                            {connection.name} ({connection.database})
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="sqlQuery">SQL Query</Label>
                  <Textarea
                    id="sqlQuery"
                    value={sqlQuery}
                    onChange={(e) => setSqlQuery(e.target.value)}
                    placeholder="SELECT * FROM projects WHERE status = 'Active';"
                    className="font-mono text-sm"
                    rows={10}
                  />
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={() => executeQuery(sqlQuery)}
                    disabled={!sqlQuery.trim()}
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Execute Query
                  </Button>
                  <Button variant="outline" onClick={() => setSqlQuery("")}>
                    Clear
                  </Button>
                </div>

                <div className="bg-gray-50 p-3 rounded-lg">
                  <h4 className="font-medium mb-2">Quick Templates:</h4>
                  <div className="space-y-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-left justify-start w-full"
                      onClick={() =>
                        setSqlQuery("SELECT * FROM projects LIMIT 10;")
                      }
                    >
                      Select all projects
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-left justify-start w-full"
                      onClick={() =>
                        setSqlQuery(
                          "SELECT name, manufacturer, price FROM equipment WHERE price > 1000;",
                        )
                      }
                    >
                      Select expensive equipment
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-left justify-start w-full"
                      onClick={() =>
                        setSqlQuery(
                          "INSERT INTO projects (name, client, status) VALUES ('New Project', 'Client Name', 'Active');",
                        )
                      }
                    >
                      Insert new project
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Query Results */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5" />
                  Query Results
                </CardTitle>
              </CardHeader>
              <CardContent>
                {queryResults.length > 0 ? (
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-3">
                      {queryResults.map((row, index) => (
                        <div
                          key={index}
                          className="p-2 bg-gray-50 rounded text-sm"
                        >
                          <pre className="whitespace-pre-wrap">
                            {JSON.stringify(row, null, 2)}
                          </pre>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Table className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <h3 className="text-lg font-semibold mb-2">
                      No query results
                    </h3>
                    <p>Execute a SQL query to see results here</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Security Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  Security Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    Database credentials are encrypted and stored securely.
                    Access is logged for security purposes.
                  </AlertDescription>
                </Alert>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Connection Timeout</Label>
                    <Select defaultValue="30">
                      <SelectTrigger className="w-24">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="15">15s</SelectItem>
                        <SelectItem value="30">30s</SelectItem>
                        <SelectItem value="60">60s</SelectItem>
                        <SelectItem value="120">120s</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Max File Size</Label>
                    <Select defaultValue="10">
                      <SelectTrigger className="w-24">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5MB</SelectItem>
                        <SelectItem value="10">10MB</SelectItem>
                        <SelectItem value="25">25MB</SelectItem>
                        <SelectItem value="50">50MB</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Auto-backup Projects</Label>
                    <input type="checkbox" defaultChecked className="rounded" />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Encrypt File Storage</Label>
                    <input type="checkbox" defaultChecked className="rounded" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Backup & Export */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="w-5 h-5" />
                  Backup & Export
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Button className="w-full" variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    Export Project Data
                  </Button>

                  <Button className="w-full" variant="outline">
                    <Save className="w-4 h-4 mr-2" />
                    Backup Database
                  </Button>

                  <Button className="w-full" variant="outline">
                    <Upload className="w-4 h-4 mr-2" />
                    Import Data
                  </Button>
                </div>

                <div className="pt-4 border-t">
                  <h4 className="font-medium mb-2">Last Backup</h4>
                  <p className="text-sm text-gray-600">
                    January 15, 2024 at 3:30 PM
                  </p>
                  <p className="text-xs text-gray-500">
                    Size: 45.2 MB • Status: Completed
                  </p>
                </div>

                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    Automatic backups are enabled and run daily at 2:00 AM.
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
