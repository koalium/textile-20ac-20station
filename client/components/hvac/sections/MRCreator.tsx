import React, { useState, useMemo } from "react";
import { Block } from "../shared/Block";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DocumentPlusIcon,
  PaperAirplaneIcon,
  ClipboardDocumentListIcon,
  CalendarDaysIcon,
  UserIcon,
  BuildingOfficeIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  TrashIcon,
  DocumentTextIcon,
  PrinterIcon,
  ArrowDownTrayIcon,
} from "@heroicons/react/24/outline";
import { hvacSystemBOM, type BOMItem } from "@/data/technicalDrawings";

interface MaterialRequestItem {
  id: string;
  bomId: string;
  description: string;
  specification: string;
  unit: string;
  requestedQuantity: number;
  estimatedCost: number;
  totalCost: number;
  priority: "urgent" | "high" | "medium" | "low";
  requiredDate: string;
  supplier?: string;
  notes?: string;
  selected: boolean;
}

interface MaterialRequest {
  id: string;
  requestNumber: string;
  title: string;
  requestedBy: string;
  department: string;
  project: string;
  requestDate: string;
  requiredDate: string;
  status: "draft" | "submitted" | "approved" | "ordered" | "completed";
  priority: "urgent" | "high" | "medium" | "low";
  items: MaterialRequestItem[];
  totalCost: number;
  approver?: string;
  notes?: string;
  attachments?: string[];
}

export function MRCreator() {
  const [activeTab, setActiveTab] = useState("create");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  // Current MR being created
  const [currentMR, setCurrentMR] = useState<MaterialRequest>({
    id: `mr-${Date.now()}`,
    requestNumber: `MR-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
    title: "",
    requestedBy: "Project Manager",
    department: "Engineering",
    project: "HVAC System Building - 10368",
    requestDate: new Date().toISOString().split("T")[0],
    requiredDate: "",
    status: "draft",
    priority: "medium",
    items: [],
    totalCost: 0,
    notes: "",
  });

  // Sample existing MRs for demo
  const [existingMRs] = useState<MaterialRequest[]>([
    {
      id: "mr-001",
      requestNumber: "MR-2024-0001",
      title: "AC Station 1 - Main Components",
      requestedBy: "John Smith",
      department: "Engineering",
      project: "HVAC System Building - 10368",
      requestDate: "2024-01-15",
      requiredDate: "2024-02-15",
      status: "approved",
      priority: "high",
      items: [],
      totalCost: 125000,
      approver: "Jane Doe",
    },
    {
      id: "mr-002",
      requestNumber: "MR-2024-0002",
      title: "Electrical Controls Package",
      requestedBy: "Mike Johnson",
      department: "Electrical",
      project: "HVAC System Building - 10368",
      requestDate: "2024-01-18",
      requiredDate: "2024-02-28",
      status: "submitted",
      priority: "medium",
      items: [],
      totalCost: 72000,
    },
  ]);

  // Convert BOM items to requestable items
  const availableItems = useMemo(() => {
    return hvacSystemBOM.map((bomItem) => ({
      id: `req-${bomItem.id}`,
      bomId: bomItem.id,
      description: bomItem.description,
      specification: bomItem.specification,
      unit: bomItem.unit,
      requestedQuantity: 0,
      estimatedCost: bomItem.unitCost || 0,
      totalCost: 0,
      priority: "medium" as const,
      requiredDate: "",
      supplier: bomItem.supplier,
      notes: bomItem.notes,
      selected: false,
    }));
  }, []);

  // Filter available items
  const filteredAvailableItems = useMemo(() => {
    return availableItems.filter((item) => {
      const matchesSearch =
        item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.specification.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory =
        selectedCategory === "all" ||
        hvacSystemBOM.find((b) => b.id === item.bomId)?.category ===
          selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [availableItems, searchTerm, selectedCategory]);

  // Add item to current MR
  const addItemToMR = (item: MaterialRequestItem) => {
    if (item.requestedQuantity <= 0) return;

    const newItem = {
      ...item,
      id: `mritem-${Date.now()}-${Math.random()}`,
      totalCost: item.requestedQuantity * item.estimatedCost,
      selected: true,
    };

    setCurrentMR((prev) => ({
      ...prev,
      items: [...prev.items, newItem],
      totalCost: prev.totalCost + newItem.totalCost,
    }));
  };

  // Remove item from current MR
  const removeItemFromMR = (itemId: string) => {
    setCurrentMR((prev) => {
      const item = prev.items.find((i) => i.id === itemId);
      const newItems = prev.items.filter((i) => i.id !== itemId);
      return {
        ...prev,
        items: newItems,
        totalCost: prev.totalCost - (item?.totalCost || 0),
      };
    });
  };

  // Update item quantity in MR
  const updateItemQuantity = (itemId: string, quantity: number) => {
    setCurrentMR((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id === itemId) {
          const updatedItem = {
            ...item,
            requestedQuantity: quantity,
            totalCost: quantity * item.estimatedCost,
          };
          return updatedItem;
        }
        return item;
      }),
      totalCost: prev.items.reduce((sum, item) => {
        if (item.id === itemId) {
          return sum + quantity * item.estimatedCost;
        }
        return sum + item.totalCost;
      }, 0),
    }));
  };

  // Submit MR
  const submitMR = () => {
    if (!currentMR.title || currentMR.items.length === 0) return;

    setCurrentMR((prev) => ({
      ...prev,
      status: "submitted",
    }));

    alert("Material Request submitted successfully!");
  };

  const getStatusColor = (status: MaterialRequest["status"]) => {
    const colors = {
      draft: "bg-gray-100 text-gray-800 border-gray-200",
      submitted: "bg-blue-100 text-blue-800 border-blue-200",
      approved: "bg-green-100 text-green-800 border-green-200",
      ordered: "bg-purple-100 text-purple-800 border-purple-200",
      completed: "bg-emerald-100 text-emerald-800 border-emerald-200",
    };
    return colors[status];
  };

  const getPriorityColor = (priority: MaterialRequest["priority"]) => {
    const colors = {
      urgent: "bg-red-100 text-red-800 border-red-200",
      high: "bg-orange-100 text-orange-800 border-orange-200",
      medium: "bg-yellow-100 text-yellow-800 border-yellow-200",
      low: "bg-green-100 text-green-800 border-green-200",
    };
    return colors[priority];
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 p-8 text-white shadow-2xl">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>

        <div className="relative z-10 flex items-center gap-6">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/30">
            <DocumentPlusIcon className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">
              Material Request Creator
            </h1>
            <p className="text-xl text-blue-100 font-medium">
              Create and manage material procurement requests from BOM and MTO
              data
            </p>
            <div className="mt-4 flex items-center gap-4 text-sm text-blue-100">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>Current MR: {currentMR.requestNumber}</span>
              </div>
              <div className="w-px h-4 bg-white/30"></div>
              <span>{currentMR.items.length} items selected</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="create">Create MR</TabsTrigger>
          <TabsTrigger value="review">Review & Submit</TabsTrigger>
          <TabsTrigger value="existing">Existing MRs</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
        </TabsList>

        {/* Create MR Tab */}
        <TabsContent value="create" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* MR Details */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DocumentTextIcon className="w-5 h-5" />
                  Request Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Request Number
                  </label>
                  <Input value={currentMR.requestNumber} disabled />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Title *
                  </label>
                  <Input
                    value={currentMR.title}
                    onChange={(e) =>
                      setCurrentMR((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    placeholder="e.g., AC Station 1 Components"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Priority
                  </label>
                  <Select
                    value={currentMR.priority}
                    onValueChange={(value) =>
                      setCurrentMR((prev) => ({
                        ...prev,
                        priority: value as any,
                      }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="urgent">Urgent</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Required Date
                  </label>
                  <Input
                    type="date"
                    value={currentMR.requiredDate}
                    onChange={(e) =>
                      setCurrentMR((prev) => ({
                        ...prev,
                        requiredDate: e.target.value,
                      }))
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Notes
                  </label>
                  <Textarea
                    value={currentMR.notes}
                    onChange={(e) =>
                      setCurrentMR((prev) => ({
                        ...prev,
                        notes: e.target.value,
                      }))
                    }
                    placeholder="Additional requirements or notes..."
                    rows={3}
                  />
                </div>

                <Separator />

                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="text-sm text-blue-800 font-medium mb-2">
                    Current MR Summary
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Items:</span>
                      <span className="font-semibold">
                        {currentMR.items.length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Cost:</span>
                      <span className="font-semibold text-green-600">
                        ${currentMR.totalCost.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <Badge className={getStatusColor(currentMR.status)}>
                        {currentMR.status}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Available Items */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ClipboardDocumentListIcon className="w-5 h-5" />
                  Available Items from BOM
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Search and Filter */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="relative">
                    <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                    <Input
                      type="text"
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
                      <SelectItem value="fans_motors">Fans & Motors</SelectItem>
                      <SelectItem value="electrical_control">
                        Electrical Control
                      </SelectItem>
                      <SelectItem value="pumps">Pumps</SelectItem>
                      <SelectItem value="ducts_collector">
                        Ducts & Collectors
                      </SelectItem>
                      <SelectItem value="pipes_fittings">
                        Pipes & Fittings
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Items List */}
                <div className="max-h-96 overflow-y-auto space-y-2">
                  {filteredAvailableItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">
                            {item.description}
                          </div>
                          <div className="text-sm text-gray-600 mt-1">
                            {item.specification}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            Unit Cost: ${item.estimatedCost.toLocaleString()}{" "}
                            per {item.unit}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 ml-4">
                          <Input
                            type="number"
                            placeholder="Qty"
                            className="w-20"
                            value={item.requestedQuantity || ""}
                            onChange={(e) => {
                              const qty = parseInt(e.target.value) || 0;
                              const bomItem = hvacSystemBOM.find(
                                (b) => b.id === item.bomId,
                              );
                              if (bomItem) {
                                const updatedItem = {
                                  ...item,
                                  requestedQuantity: qty,
                                };
                                // Update the available items list would need state management here
                              }
                            }}
                          />

                          <Button
                            size="sm"
                            onClick={() => {
                              if (item.requestedQuantity > 0) {
                                addItemToMR(item);
                              }
                            }}
                            disabled={
                              !item.requestedQuantity ||
                              item.requestedQuantity <= 0
                            }
                          >
                            <PlusIcon className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Selected Items */}
          {currentMR.items.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Selected Items ({currentMR.items.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-sm font-medium">
                          Description
                        </th>
                        <th className="px-4 py-2 text-center text-sm font-medium">
                          Quantity
                        </th>
                        <th className="px-4 py-2 text-center text-sm font-medium">
                          Unit
                        </th>
                        <th className="px-4 py-2 text-right text-sm font-medium">
                          Unit Cost
                        </th>
                        <th className="px-4 py-2 text-right text-sm font-medium">
                          Total Cost
                        </th>
                        <th className="px-4 py-2 text-center text-sm font-medium">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {currentMR.items.map((item) => (
                        <tr key={item.id}>
                          <td className="px-4 py-3">
                            <div className="font-medium">
                              {item.description}
                            </div>
                            <div className="text-sm text-gray-500">
                              {item.specification}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <Input
                              type="number"
                              value={item.requestedQuantity}
                              onChange={(e) =>
                                updateItemQuantity(
                                  item.id,
                                  parseInt(e.target.value) || 0,
                                )
                              }
                              className="w-20 text-center"
                            />
                          </td>
                          <td className="px-4 py-3 text-center">{item.unit}</td>
                          <td className="px-4 py-3 text-right">
                            ${item.estimatedCost.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-right font-semibold">
                            ${item.totalCost.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => removeItemFromMR(item.id)}
                            >
                              <TrashIcon className="w-4 h-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50">
                      <tr>
                        <td
                          colSpan={4}
                          className="px-4 py-3 text-right font-bold"
                        >
                          Total:
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-green-600">
                          ${currentMR.totalCost.toLocaleString()}
                        </td>
                        <td></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Review & Submit Tab */}
        <TabsContent value="review" className="space-y-6">
          <Block
            title="Review Material Request"
            defaultExpanded
            gradient="from-blue-50 via-indigo-50 to-purple-50"
            icon={DocumentTextIcon}
          >
            <div className="space-y-6">
              <Alert>
                <InformationCircleIcon className="w-4 h-4" />
                <AlertDescription>
                  Please review all details before submitting. Once submitted,
                  changes require approval workflow.
                </AlertDescription>
              </Alert>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Request Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Request Number:</span>
                        <div className="font-semibold">
                          {currentMR.requestNumber}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-600">Title:</span>
                        <div className="font-semibold">
                          {currentMR.title || "Not specified"}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-600">Requested By:</span>
                        <div className="font-semibold">
                          {currentMR.requestedBy}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-600">Department:</span>
                        <div className="font-semibold">
                          {currentMR.department}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-600">Priority:</span>
                        <Badge className={getPriorityColor(currentMR.priority)}>
                          {currentMR.priority}
                        </Badge>
                      </div>
                      <div>
                        <span className="text-gray-600">Required Date:</span>
                        <div className="font-semibold">
                          {currentMR.requiredDate || "Not specified"}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Cost Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-green-600">
                        ${currentMR.totalCost.toLocaleString()}
                      </div>
                      <div className="text-sm text-gray-600">
                        Total Estimated Cost
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Total Items:</span>
                        <span className="font-semibold">
                          {currentMR.items.length}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Quantity:</span>
                        <span className="font-semibold">
                          {currentMR.items.reduce(
                            (sum, item) => sum + item.requestedQuantity,
                            0,
                          )}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Average Cost per Item:</span>
                        <span className="font-semibold">
                          $
                          {currentMR.items.length > 0
                            ? (
                                currentMR.totalCost / currentMR.items.length
                              ).toLocaleString()
                            : "0"}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex gap-2">
                  <Button variant="outline">
                    <PrinterIcon className="w-4 h-4 mr-2" />
                    Print Preview
                  </Button>
                  <Button variant="outline">
                    <ArrowDownTrayIcon className="w-4 h-4 mr-2" />
                    Export PDF
                  </Button>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setActiveTab("create")}
                  >
                    Back to Edit
                  </Button>
                  <Button
                    onClick={submitMR}
                    disabled={!currentMR.title || currentMR.items.length === 0}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <PaperAirplaneIcon className="w-4 h-4 mr-2" />
                    Submit Request
                  </Button>
                </div>
              </div>
            </div>
          </Block>
        </TabsContent>

        {/* Existing MRs Tab */}
        <TabsContent value="existing" className="space-y-6">
          <div className="space-y-4">
            {existingMRs.map((mr) => (
              <Card key={mr.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold">
                          {mr.requestNumber}
                        </h3>
                        <Badge className={getStatusColor(mr.status)}>
                          {mr.status}
                        </Badge>
                        <Badge className={getPriorityColor(mr.priority)}>
                          {mr.priority}
                        </Badge>
                      </div>
                      <div className="text-gray-600 mb-2">{mr.title}</div>
                      <div className="text-sm text-gray-500">
                        Requested by {mr.requestedBy} • {mr.department} • $
                        {mr.totalCost.toLocaleString()}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                      <Button variant="outline" size="sm">
                        Duplicate
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Templates Tab */}
        <TabsContent value="templates" className="space-y-6">
          <Alert>
            <InformationCircleIcon className="w-4 h-4" />
            <AlertDescription>
              Material request templates help standardize common procurement
              requests and speed up the MR creation process.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                name: "AC Station Complete",
                items: 25,
                cost: 125000,
                description: "All components for one AC station",
              },
              {
                name: "Electrical Controls",
                items: 12,
                cost: 45000,
                description: "Complete electrical control package",
              },
              {
                name: "Ductwork Package",
                items: 35,
                cost: 68000,
                description: "Ductwork and distribution components",
              },
              {
                name: "Pumps & Piping",
                items: 18,
                cost: 32000,
                description: "Pumps, pipes, and fittings",
              },
              {
                name: "Safety & Access",
                items: 8,
                cost: 15000,
                description: "Doors, windows, and safety equipment",
              },
              {
                name: "Maintenance Kit",
                items: 20,
                cost: 8500,
                description: "Standard maintenance and spare parts",
              },
            ].map((template, index) => (
              <Card
                key={index}
                className="cursor-pointer hover:shadow-lg transition-shadow"
              >
                <CardHeader>
                  <CardTitle className="text-lg">{template.name}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-gray-600">
                    {template.description}
                  </p>
                  <div className="flex justify-between text-sm">
                    <span>Items: {template.items}</span>
                    <span className="font-semibold">
                      ${template.cost.toLocaleString()}
                    </span>
                  </div>
                  <Button className="w-full" variant="outline">
                    Use Template
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
