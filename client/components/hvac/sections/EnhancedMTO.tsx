import React, { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ClipboardList as ClipboardDocumentListIcon,
  Calculator as CalculatorIcon,
  BarChart3 as DocumentChartBarIcon,
  Download as ArrowDownTrayIcon,
  Printer as PrinterIcon,
  Plus as PlusIcon,
  Search as MagnifyingGlassIcon,
  CheckCircle as CheckCircleIcon,
  AlertTriangle as ExclamationTriangleIcon,
  Info as InformationCircleIcon,
  RotateCcw as RefreshCcwIcon,
  Database as DatabaseIcon,
  FileText as FileTextIcon,
  TrendingUp as TrendingUpIcon,
  Clock as ClockIcon,
  Building2 as BuildingOffice2Icon,
  Settings as CogIcon,
  ShoppingCart as ShoppingCartIcon,
  Filter as FilterIcon,
  ArrowUpDown as ArrowUpDownIcon,
  Eye as EyeIcon,
  Edit as EditIcon,
  Trash as TrashIcon,
  Download as DownloadIcon,
  RefreshCw as SyncIcon,
} from "lucide-react";
import {
  useDataFlowIntegration,
  useMTOItemManagement,
} from "@/hooks/useDataFlowIntegration";
import {
  DataFlowUtils,
  type GeneratedMTOItem,
} from "@/lib/dataFlowIntegration";

export function EnhancedMTO() {
  const mtoManagement = useMTOItemManagement();

  // UI State
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedPriority, setSelectedPriority] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedWorkPackage, setSelectedWorkPackage] = useState<string>("all");
  const [sortBy, setSortBy] = useState<
    "code" | "description" | "cost" | "quantity" | "priority" | "leadTime"
  >("priority");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  // Filter and sort items
  const filteredAndSortedItems = useMemo(() => {
    const filtered = mtoManagement.filterItems(mtoManagement.mtoItems, {
      search: searchTerm,
      category: selectedCategory,
      priority: selectedPriority,
      status: selectedStatus,
      workPackage: selectedWorkPackage,
    });

    return mtoManagement.sortItems(filtered, sortBy, sortDirection);
  }, [
    mtoManagement.mtoItems,
    searchTerm,
    selectedCategory,
    selectedPriority,
    selectedStatus,
    selectedWorkPackage,
    sortBy,
    sortDirection,
    mtoManagement.filterItems,
    mtoManagement.sortItems,
  ]);

  // Get summary for filtered items
  const summary = mtoManagement.getSummary(filteredAndSortedItems);

  // Get unique values for filters
  const categories = [
    ...new Set(mtoManagement.mtoItems.map((item) => item.category)),
  ];
  const workPackages = [
    ...new Set(mtoManagement.mtoItems.map((item) => item.workPackage)),
  ];

  const handleSort = (newSortBy: typeof sortBy) => {
    if (sortBy === newSortBy) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortBy(newSortBy);
      setSortDirection("asc");
    }
  };

  const handleItemSelect = (itemId: string, selected: boolean) => {
    if (selected) {
      setSelectedItems((prev) => [...prev, itemId]);
    } else {
      setSelectedItems((prev) => prev.filter((id) => id !== itemId));
    }
  };

  const handleBulkStatusUpdate = (newStatus: GeneratedMTOItem["status"]) => {
    selectedItems.forEach((itemId) => {
      mtoManagement.updateMTOItem(itemId, { status: newStatus });
    });
    setSelectedItems([]);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "bg-red-100 text-red-800 border-red-200";
      case "high":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "low":
        return "bg-green-100 text-green-800 border-green-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-gray-100 text-gray-800";
      case "approved":
        return "bg-blue-100 text-blue-800";
      case "ordered":
        return "bg-yellow-100 text-yellow-800";
      case "received":
        return "bg-green-100 text-green-800";
      case "installed":
        return "bg-emerald-100 text-emerald-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      {/* Enhanced Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 p-4 sm:p-6 lg:p-8 text-white shadow-2xl">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-16 -translate-x-16"></div>

        <div className="relative z-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 mb-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/30">
              <ClipboardDocumentListIcon className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">
                Material Take-Off (MTO)
              </h1>
              <p className="text-base sm:text-lg lg:text-xl text-blue-100 font-medium">
                Integrated drawing analysis & procurement planning
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-4 sm:mt-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-2 sm:p-3 border border-white/20">
              <div className="text-lg sm:text-xl lg:text-2xl font-bold">
                {summary.totalItems}
              </div>
              <div className="text-xs sm:text-sm text-blue-200">
                Total Items
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-2 sm:p-3 border border-white/20">
              <div className="text-lg sm:text-xl lg:text-2xl font-bold">
                {DataFlowUtils.formatCurrency(summary.totalValue)}
              </div>
              <div className="text-xs sm:text-sm text-blue-200">
                Total Value
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-2 sm:p-3 border border-white/20">
              <div className="text-lg sm:text-xl lg:text-2xl font-bold">
                {summary.criticalItems}
              </div>
              <div className="text-xs sm:text-sm text-blue-200">
                Critical Items
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-2 sm:p-3 border border-white/20">
              <div className="text-lg sm:text-xl lg:text-2xl font-bold">
                {summary.longestLeadTime}w
              </div>
              <div className="text-xs sm:text-sm text-blue-200">
                Max Lead Time
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Data Validation Alert */}
      {!mtoManagement.dataValidation.isValid && (
        <Alert>
          <ExclamationTriangleIcon className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-2">
              <div className="font-semibold">Missing Required Data:</div>
              <ul className="list-disc list-inside text-sm">
                {mtoManagement.dataValidation.missingComponents.map(
                  (component, index) => (
                    <li key={index}>{component}</li>
                  ),
                )}
              </ul>
              <div className="mt-2">
                <Button size="sm" onClick={mtoManagement.validateDataFlow}>
                  <CheckCircleIcon className="w-4 h-4 mr-2" />
                  Validate Data
                </Button>
              </div>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Error and Warning Messages */}
      {mtoManagement.errors.length > 0 && (
        <Alert variant="destructive">
          <ExclamationTriangleIcon className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-1">
              {mtoManagement.errors.map((error, index) => (
                <div key={index}>{error}</div>
              ))}
            </div>
            <Button
              size="sm"
              variant="outline"
              className="mt-2"
              onClick={mtoManagement.clearErrors}
            >
              Clear Errors
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {mtoManagement.warnings.length > 0 && (
        <Alert>
          <InformationCircleIcon className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-1">
              {mtoManagement.warnings.map((warning, index) => (
                <div key={index}>{warning}</div>
              ))}
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Control Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CogIcon className="w-5 h-5" />
              MTO Management
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                onClick={mtoManagement.processDrawingsToMTO}
                disabled={mtoManagement.isProcessing}
              >
                {mtoManagement.isProcessing ? (
                  <RefreshCcwIcon className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <RefreshCcwIcon className="w-4 h-4 mr-2" />
                )}
                Generate from Drawings
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => mtoManagement.syncWithDatabase()}
                disabled={mtoManagement.syncStatus === "syncing"}
              >
                {mtoManagement.syncStatus === "syncing" ? (
                  <SyncIcon className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <DatabaseIcon className="w-4 h-4 mr-2" />
                )}
                Sync Database
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filters and Search */}
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select
              value={selectedCategory}
              onValueChange={setSelectedCategory}
            >
              <SelectTrigger>
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category
                      .replace(/_/g, " ")
                      .replace(/\b\w/g, (l) => l.toUpperCase())}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={selectedPriority}
              onValueChange={setSelectedPriority}
            >
              <SelectTrigger>
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priorities</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="ordered">Ordered</SelectItem>
                <SelectItem value="received">Received</SelectItem>
                <SelectItem value="installed">Installed</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={selectedWorkPackage}
              onValueChange={setSelectedWorkPackage}
            >
              <SelectTrigger>
                <SelectValue placeholder="Work Package" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Packages</SelectItem>
                {workPackages.map((wp) => (
                  <SelectItem key={wp} value={wp}>
                    {wp}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setViewMode(viewMode === "table" ? "cards" : "table")
                }
              >
                {viewMode === "table" ? (
                  <EyeIcon className="w-4 h-4" />
                ) : (
                  <FileTextIcon className="w-4 h-4" />
                )}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => mtoManagement.exportMTO("csv")}
                disabled={filteredAndSortedItems.length === 0}
              >
                <DownloadIcon className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Bulk Actions */}
          {selectedItems.length > 0 && (
            <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <span className="text-sm font-medium">
                {selectedItems.length} item(s) selected
              </span>
              <div className="flex gap-2 ml-auto">
                <Button
                  size="sm"
                  onClick={() => handleBulkStatusUpdate("approved")}
                >
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleBulkStatusUpdate("ordered")}
                >
                  Mark Ordered
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedItems([])}
                >
                  Clear Selection
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* MTO Items Display */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>MTO Items ({filteredAndSortedItems.length})</span>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">
                Total: {DataFlowUtils.formatCurrency(summary.totalValue)}
              </span>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredAndSortedItems.length === 0 ? (
            <div className="text-center py-12">
              <ClipboardDocumentListIcon className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No MTO Items
              </h3>
              <p className="text-gray-600 mb-4">
                Generate MTO items from drawings or add them manually
              </p>
              <Button onClick={mtoManagement.processDrawingsToMTO}>
                <PlusIcon className="w-4 h-4 mr-2" />
                Generate from Drawings
              </Button>
            </div>
          ) : viewMode === "table" ? (
            <ScrollArea className="h-96">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <input
                        type="checkbox"
                        checked={
                          selectedItems.length === filteredAndSortedItems.length
                        }
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedItems(
                              filteredAndSortedItems.map((item) => item.id),
                            );
                          } else {
                            setSelectedItems([]);
                          }
                        }}
                      />
                    </TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort("code")}
                    >
                      <div className="flex items-center gap-1">
                        Item Code
                        <ArrowUpDownIcon className="w-3 h-3" />
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort("description")}
                    >
                      <div className="flex items-center gap-1">
                        Description
                        <ArrowUpDownIcon className="w-3 h-3" />
                      </div>
                    </TableHead>
                    <TableHead>Specification</TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort("quantity")}
                    >
                      <div className="flex items-center gap-1">
                        Quantity
                        <ArrowUpDownIcon className="w-3 h-3" />
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort("cost")}
                    >
                      <div className="flex items-center gap-1">
                        Total Cost
                        <ArrowUpDownIcon className="w-3 h-3" />
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort("priority")}
                    >
                      <div className="flex items-center gap-1">
                        Priority
                        <ArrowUpDownIcon className="w-3 h-3" />
                      </div>
                    </TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAndSortedItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <input
                          type="checkbox"
                          checked={selectedItems.includes(item.id)}
                          onChange={(e) =>
                            handleItemSelect(item.id, e.target.checked)
                          }
                        />
                      </TableCell>
                      <TableCell className="font-medium">
                        {item.itemCode}
                      </TableCell>
                      <TableCell>{item.description}</TableCell>
                      <TableCell
                        className="max-w-xs truncate"
                        title={item.specification}
                      >
                        {item.specification}
                      </TableCell>
                      <TableCell>
                        {DataFlowUtils.formatQuantity(item.quantity, item.unit)}
                      </TableCell>
                      <TableCell>
                        {DataFlowUtils.formatCurrency(item.totalCost)}
                      </TableCell>
                      <TableCell>
                        <Badge className={getPriorityColor(item.priority)}>
                          {item.priority.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(item.status)}>
                          {item.status.replace(/_/g, " ").toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button size="sm" variant="ghost">
                            <EyeIcon className="w-3 h-3" />
                          </Button>
                          <Button size="sm" variant="ghost">
                            <EditIcon className="w-3 h-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => mtoManagement.deleteMTOItem(item.id)}
                          >
                            <TrashIcon className="w-3 h-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredAndSortedItems.map((item) => (
                <Card key={item.id} className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold">{item.itemCode}</h4>
                        <p className="text-sm text-gray-600">
                          {item.description}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Badge className={getPriorityColor(item.priority)}>
                          {item.priority}
                        </Badge>
                        <Badge className={getStatusColor(item.status)}>
                          {item.status}
                        </Badge>
                      </div>
                    </div>

                    <div className="text-sm space-y-1">
                      <div>
                        <strong>Qty:</strong>{" "}
                        {DataFlowUtils.formatQuantity(item.quantity, item.unit)}
                      </div>
                      <div>
                        <strong>Cost:</strong>{" "}
                        {DataFlowUtils.formatCurrency(item.totalCost)}
                      </div>
                      <div>
                        <strong>Lead Time:</strong> {item.leadTime} weeks
                      </div>
                      <div>
                        <strong>Supplier:</strong> {item.supplier}
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <Button size="sm" variant="outline">
                        <EyeIcon className="w-3 h-3 mr-1" />
                        View
                      </Button>
                      <Button size="sm" variant="outline">
                        <EditIcon className="w-3 h-3 mr-1" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => mtoManagement.deleteMTOItem(item.id)}
                      >
                        <TrashIcon className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Summary Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUpIcon className="w-5 h-5" />
              Summary Statistics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold">{summary.totalItems}</div>
                <div className="text-sm text-gray-600">Total Items</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{summary.categories}</div>
                <div className="text-sm text-gray-600">Categories</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{summary.workPackages}</div>
                <div className="text-sm text-gray-600">Work Packages</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{summary.pendingItems}</div>
                <div className="text-sm text-gray-600">Pending</div>
              </div>
            </div>

            <div className="pt-4 border-t">
              <div className="text-sm text-gray-600 mb-2">
                Average Cost per Item
              </div>
              <div className="text-lg font-semibold">
                {DataFlowUtils.formatCurrency(summary.averageCost)}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClockIcon className="w-5 h-5" />
              Processing Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {mtoManagement.isProcessing && (
              <div className="space-y-2">
                <div className="text-sm font-medium">
                  Processing drawings...
                </div>
                <Progress value={66} />
              </div>
            )}

            {mtoManagement.lastProcessed && (
              <div className="text-sm text-gray-600">
                Last processed: {mtoManagement.lastProcessed.toLocaleString()}
              </div>
            )}

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Data Completeness</span>
                <span>
                  {mtoManagement.dataValidation.isValid ? "100%" : "Incomplete"}
                </span>
              </div>
              <Progress
                value={mtoManagement.dataValidation.isValid ? 100 : 60}
              />
            </div>

            <div className="text-xs text-gray-500">
              Sync Status:{" "}
              <span className="capitalize">{mtoManagement.syncStatus}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCartIcon className="w-5 h-5" />
              Export & Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              className="w-full"
              onClick={() => mtoManagement.exportMTO("excel")}
              disabled={mtoManagement.mtoItems.length === 0}
            >
              <ArrowDownTrayIcon className="w-4 h-4 mr-2" />
              Export to Excel
            </Button>

            <Button
              className="w-full"
              variant="outline"
              onClick={() => mtoManagement.exportMTO("csv")}
              disabled={mtoManagement.mtoItems.length === 0}
            >
              <FileTextIcon className="w-4 h-4 mr-2" />
              Export to CSV
            </Button>

            <Button
              className="w-full"
              variant="outline"
              onClick={() => mtoManagement.exportMTO("pdf")}
              disabled={mtoManagement.mtoItems.length === 0}
            >
              <PrinterIcon className="w-4 h-4 mr-2" />
              Generate Report
            </Button>

            <Button
              className="w-full"
              variant="outline"
              onClick={() => mtoManagement.syncWithDatabase()}
              disabled={mtoManagement.syncStatus === "syncing"}
            >
              <DatabaseIcon className="w-4 h-4 mr-2" />
              Sync to Database
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
