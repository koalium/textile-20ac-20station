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
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  ClipboardDocumentListIcon,
  CalculatorIcon,
  CubeIcon,
  DocumentChartBarIcon,
  ArrowDownTrayIcon,
  PrinterIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  BuildingOffice2Icon,
  WrenchScrewdriverIcon,
  CogIcon,
} from "@heroicons/react/24/outline";
import { hvacSystemBOM, type BOMItem } from "@/data/technicalDrawings";

interface MTOItem {
  id: string;
  workPackage: string;
  description: string;
  unit: string;
  quantity: number;
  estimatedQuantity: number;
  variance: number;
  status: "pending" | "approved" | "ordered" | "delivered";
  bomReference?: string;
  priority: "high" | "medium" | "low";
  supplier?: string;
  leadTime?: number;
  notes?: string;
}

// Generate MTO from BOM data
const generateMTOFromBOM = (): MTOItem[] => {
  return hvacSystemBOM.map((bomItem, index) => ({
    id: `mto-${bomItem.id}`,
    workPackage: getWorkPackage(bomItem.category),
    description: bomItem.description,
    unit: bomItem.unit,
    quantity: bomItem.quantity,
    estimatedQuantity: Math.round(
      bomItem.quantity * (1 + (Math.random() * 0.2 - 0.1)),
    ), // ±10% variance
    variance: 0,
    status: getRandomStatus(),
    bomReference: bomItem.id,
    priority: getPriorityByCategory(bomItem.category),
    supplier: getSupplierByCategory(bomItem.category),
    leadTime: getLeadTimeByCategory(bomItem.category),
    notes: bomItem.notes,
  }));
};

const getWorkPackage = (category: string): string => {
  const workPackages: Record<string, string> = {
    fans_motors: "WP-01 Mechanical Equipment",
    electrical_control: "WP-02 Electrical Systems",
    ducts_collector: "WP-03 Ductwork & Distribution",
    pipes_fittings: "WP-04 Piping Systems",
    rotation_controls: "WP-05 Controls & Automation",
    heating_controls: "WP-06 HVAC Controls",
    air_baffles: "WP-07 Air Distribution",
    doors: "WP-08 Access & Safety",
    eliminators: "WP-09 Air Treatment",
    pumps: "WP-10 Fluid Systems",
    collectors: "WP-11 Collection Systems",
    dampers: "WP-12 Flow Control",
    miscellaneous: "WP-13 General Items",
  };
  return workPackages[category] || "WP-14 Miscellaneous";
};

const getRandomStatus = (): MTOItem["status"] => {
  const statuses: MTOItem["status"][] = [
    "pending",
    "approved",
    "ordered",
    "delivered",
  ];
  return statuses[Math.floor(Math.random() * statuses.length)];
};

const getPriorityByCategory = (category: string): MTOItem["priority"] => {
  const highPriority = ["fans_motors", "electrical_control", "pumps"];
  const mediumPriority = [
    "ducts_collector",
    "rotation_controls",
    "heating_controls",
  ];

  if (highPriority.includes(category)) return "high";
  if (mediumPriority.includes(category)) return "medium";
  return "low";
};

const getSupplierByCategory = (category: string): string => {
  const suppliers: Record<string, string> = {
    fans_motors: "LUWA Systems Ltd.",
    electrical_control: "Schneider Electric",
    pumps: "Grundfos Pumps",
    pipes_fittings: "Victaulic International",
    ducts_collector: "Sheet Metal Specialists",
    rotation_controls: "Belimo Automation",
    heating_controls: "Honeywell Building Tech",
    air_baffles: "Air Distribution Products",
    doors: "Access Solutions Inc.",
    eliminators: "Filtration Systems Ltd.",
  };
  return suppliers[category] || "General Suppliers";
};

const getLeadTimeByCategory = (category: string): number => {
  const leadTimes: Record<string, number> = {
    fans_motors: 12, // weeks
    electrical_control: 8,
    pumps: 10,
    pipes_fittings: 4,
    ducts_collector: 6,
    rotation_controls: 6,
    heating_controls: 8,
    air_baffles: 4,
    doors: 3,
    eliminators: 5,
  };
  return leadTimes[category] || 4;
};

export function MTO() {
  const [mtoItems] = useState<MTOItem[]>(generateMTOFromBOM());
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedWorkPackage, setSelectedWorkPackage] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [activeTab, setActiveTab] = useState("overview");

  // Calculate MTO summary
  const mtoSummary = useMemo(() => {
    const totalItems = mtoItems.length;
    const totalQuantity = mtoItems.reduce(
      (sum, item) => sum + item.estimatedQuantity,
      0,
    );
    const pendingItems = mtoItems.filter(
      (item) => item.status === "pending",
    ).length;
    const approvedItems = mtoItems.filter(
      (item) => item.status === "approved",
    ).length;
    const orderedItems = mtoItems.filter(
      (item) => item.status === "ordered",
    ).length;
    const deliveredItems = mtoItems.filter(
      (item) => item.status === "delivered",
    ).length;
    const highPriorityItems = mtoItems.filter(
      (item) => item.priority === "high",
    ).length;

    return {
      totalItems,
      totalQuantity,
      pendingItems,
      approvedItems,
      orderedItems,
      deliveredItems,
      highPriorityItems,
      completionRate: (
        ((approvedItems + orderedItems + deliveredItems) / totalItems) *
        100
      ).toFixed(1),
    };
  }, [mtoItems]);

  // Filter items
  const filteredItems = useMemo(() => {
    return mtoItems.filter((item) => {
      const matchesSearch =
        item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.workPackage.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesWorkPackage =
        selectedWorkPackage === "all" ||
        item.workPackage === selectedWorkPackage;
      const matchesStatus =
        selectedStatus === "all" || item.status === selectedStatus;

      return matchesSearch && matchesWorkPackage && matchesStatus;
    });
  }, [mtoItems, searchTerm, selectedWorkPackage, selectedStatus]);

  // Get unique work packages
  const workPackages = useMemo(() => {
    return [...new Set(mtoItems.map((item) => item.workPackage))].sort();
  }, [mtoItems]);

  const getStatusColor = (status: MTOItem["status"]) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      approved: "bg-blue-100 text-blue-800 border-blue-200",
      ordered: "bg-purple-100 text-purple-800 border-purple-200",
      delivered: "bg-green-100 text-green-800 border-green-200",
    };
    return colors[status];
  };

  const getPriorityColor = (priority: MTOItem["priority"]) => {
    const colors = {
      high: "bg-red-100 text-red-800 border-red-200",
      medium: "bg-yellow-100 text-yellow-800 border-yellow-200",
      low: "bg-green-100 text-green-800 border-green-200",
    };
    return colors[priority];
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 p-8 text-white shadow-2xl">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>

        <div className="relative z-10 flex items-center gap-6">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/30">
            <ClipboardDocumentListIcon className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">
              Material Take-Off (MTO)
            </h1>
            <p className="text-xl text-emerald-100 font-medium">
              Comprehensive material quantification and procurement planning
            </p>
            <div className="mt-4 flex items-center gap-4 text-sm text-emerald-100">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>{mtoSummary.completionRate}% Complete</span>
              </div>
              <div className="w-px h-4 bg-white/30"></div>
              <span>{mtoSummary.totalItems} Total Items</span>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center">
                <ClipboardDocumentListIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {mtoSummary.totalItems}
                </div>
                <div className="text-sm text-blue-500">Total Items</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-50 to-amber-50 border-yellow-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-500 rounded-xl flex items-center justify-center">
                <ExclamationTriangleIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-yellow-600">
                  {mtoSummary.pendingItems}
                </div>
                <div className="text-sm text-yellow-500">Pending Approval</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-500 rounded-xl flex items-center justify-center">
                <CubeIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  {mtoSummary.orderedItems}
                </div>
                <div className="text-sm text-purple-500">Items Ordered</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center">
                <CheckCircleIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {mtoSummary.deliveredItems}
                </div>
                <div className="text-sm text-green-500">Delivered</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="work-packages">Work Packages</TabsTrigger>
          <TabsTrigger value="detailed-mto">Detailed MTO</TabsTrigger>
          <TabsTrigger value="procurement">Procurement</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DocumentChartBarIcon className="w-5 h-5" />
                  MTO Progress Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Pending Approval:</span>
                    <span className="font-semibold">
                      {mtoSummary.pendingItems} items
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-yellow-500 h-2 rounded-full"
                      style={{
                        width: `${(mtoSummary.pendingItems / mtoSummary.totalItems) * 100}%`,
                      }}
                    />
                  </div>

                  <div className="flex justify-between text-sm">
                    <span>Approved:</span>
                    <span className="font-semibold">
                      {mtoSummary.approvedItems} items
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{
                        width: `${(mtoSummary.approvedItems / mtoSummary.totalItems) * 100}%`,
                      }}
                    />
                  </div>

                  <div className="flex justify-between text-sm">
                    <span>Ordered:</span>
                    <span className="font-semibold">
                      {mtoSummary.orderedItems} items
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-500 h-2 rounded-full"
                      style={{
                        width: `${(mtoSummary.orderedItems / mtoSummary.totalItems) * 100}%`,
                      }}
                    />
                  </div>

                  <div className="flex justify-between text-sm">
                    <span>Delivered:</span>
                    <span className="font-semibold">
                      {mtoSummary.deliveredItems} items
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{
                        width: `${(mtoSummary.deliveredItems / mtoSummary.totalItems) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <InformationCircleIcon className="w-5 h-5" />
                  Priority Analysis
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert>
                  <ExclamationTriangleIcon className="w-4 h-4" />
                  <AlertDescription>
                    {mtoSummary.highPriorityItems} high-priority items require
                    immediate attention for project timeline adherence.
                  </AlertDescription>
                </Alert>

                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-red-600">
                        {mtoItems.filter((i) => i.priority === "high").length}
                      </div>
                      <div className="text-sm text-gray-500">High Priority</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-yellow-600">
                        {mtoItems.filter((i) => i.priority === "medium").length}
                      </div>
                      <div className="text-sm text-gray-500">
                        Medium Priority
                      </div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-green-600">
                        {mtoItems.filter((i) => i.priority === "low").length}
                      </div>
                      <div className="text-sm text-gray-500">Low Priority</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Work Packages Tab */}
        <TabsContent value="work-packages" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workPackages.map((workPackage) => {
              const packageItems = mtoItems.filter(
                (item) => item.workPackage === workPackage,
              );
              const packageTotal = packageItems.reduce(
                (sum, item) => sum + item.estimatedQuantity,
                0,
              );
              const packageDelivered = packageItems.filter(
                (item) => item.status === "delivered",
              ).length;
              const packageProgress = (
                (packageDelivered / packageItems.length) *
                100
              ).toFixed(1);

              return (
                <Card key={workPackage}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <CogIcon className="w-5 h-5" />
                      {workPackage}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Items:</span>
                        <div className="font-semibold">
                          {packageItems.length}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-600">Progress:</span>
                        <div className="font-semibold text-green-600">
                          {packageProgress}%
                        </div>
                      </div>
                    </div>

                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full transition-all duration-1000"
                        style={{ width: `${packageProgress}%` }}
                      />
                    </div>

                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span>Pending:</span>
                        <span>
                          {
                            packageItems.filter((i) => i.status === "pending")
                              .length
                          }
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Approved:</span>
                        <span>
                          {
                            packageItems.filter((i) => i.status === "approved")
                              .length
                          }
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Ordered:</span>
                        <span>
                          {
                            packageItems.filter((i) => i.status === "ordered")
                              .length
                          }
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* Detailed MTO Tab */}
        <TabsContent value="detailed-mto" className="space-y-6">
          <Block
            title="Material Take-Off Details"
            defaultExpanded
            gradient="from-emerald-50 via-green-50 to-teal-50"
            icon={ClipboardDocumentListIcon}
          >
            <div className="space-y-6">
              {/* Filters */}
              <div className="bg-gradient-to-r from-slate-50 to-gray-50 rounded-xl border border-slate-200 p-4">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  <div className="md:col-span-2">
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
                  </div>

                  <Select
                    value={selectedWorkPackage}
                    onValueChange={setSelectedWorkPackage}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Work Package" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Work Packages</SelectItem>
                      {workPackages.map((wp) => (
                        <SelectItem key={wp} value={wp}>
                          {wp}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={selectedStatus}
                    onValueChange={setSelectedStatus}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="ordered">Ordered</SelectItem>
                      <SelectItem value="delivered">Delivered</SelectItem>
                    </SelectContent>
                  </Select>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <ArrowDownTrayIcon className="w-4 h-4 mr-2" />
                      Export
                    </Button>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-4 text-sm text-gray-600">
                  <span>
                    Showing {filteredItems.length} of {mtoSummary.totalItems}{" "}
                    items
                  </span>
                </div>
              </div>

              {/* MTO Table */}
              <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gradient-to-r from-slate-700 to-slate-600 text-white">
                      <tr>
                        <th className="px-4 py-3 text-left font-semibold">
                          Work Package
                        </th>
                        <th className="px-4 py-3 text-left font-semibold">
                          Description
                        </th>
                        <th className="px-4 py-3 text-center font-semibold">
                          Qty
                        </th>
                        <th className="px-4 py-3 text-center font-semibold">
                          Est. Qty
                        </th>
                        <th className="px-4 py-3 text-center font-semibold">
                          Unit
                        </th>
                        <th className="px-4 py-3 text-center font-semibold">
                          Status
                        </th>
                        <th className="px-4 py-3 text-center font-semibold">
                          Priority
                        </th>
                        <th className="px-4 py-3 text-left font-semibold">
                          Supplier
                        </th>
                        <th className="px-4 py-3 text-center font-semibold">
                          Lead Time
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filteredItems.map((item) => (
                        <tr
                          key={item.id}
                          className="hover:bg-slate-50 transition-colors"
                        >
                          <td className="px-4 py-3 text-sm font-medium">
                            {item.workPackage.split(" ")[0]}
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-medium text-slate-800">
                              {item.description}
                            </div>
                            {item.bomReference && (
                              <div className="text-xs text-blue-600 mt-1">
                                BOM: {item.bomReference}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3 text-center font-medium">
                            {item.quantity}
                          </td>
                          <td className="px-4 py-3 text-center font-medium">
                            {item.estimatedQuantity}
                          </td>
                          <td className="px-4 py-3 text-center text-slate-600">
                            {item.unit}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <Badge className={getStatusColor(item.status)}>
                              {item.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <Badge className={getPriorityColor(item.priority)}>
                              {item.priority}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-600">
                            {item.supplier}
                          </td>
                          <td className="px-4 py-3 text-center text-sm">
                            {item.leadTime}w
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          </Block>
        </TabsContent>

        {/* Procurement Tab */}
        <TabsContent value="procurement" className="space-y-6">
          <Alert>
            <InformationCircleIcon className="w-4 h-4" />
            <AlertDescription>
              Procurement planning based on MTO data. Critical path items and
              long lead time materials are prioritized.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Critical Path Items</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {mtoItems
                  .filter(
                    (item) =>
                      item.priority === "high" && item.status === "pending",
                  )
                  .slice(0, 5)
                  .map((item) => (
                    <div
                      key={item.id}
                      className="p-3 bg-red-50 rounded-lg border border-red-200"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-medium text-red-900">
                            {item.description}
                          </div>
                          <div className="text-sm text-red-600">
                            {item.workPackage}
                          </div>
                        </div>
                        <Badge className="bg-red-100 text-red-800">
                          {item.leadTime}w lead
                        </Badge>
                      </div>
                    </div>
                  ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Supplier Overview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[...new Set(mtoItems.map((item) => item.supplier))]
                  .slice(0, 6)
                  .map((supplier) => {
                    const supplierItems = mtoItems.filter(
                      (item) => item.supplier === supplier,
                    );
                    const deliveredCount = supplierItems.filter(
                      (item) => item.status === "delivered",
                    ).length;
                    const progressPercent = (
                      (deliveredCount / supplierItems.length) *
                      100
                    ).toFixed(0);

                    return (
                      <div key={supplier} className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <div className="font-medium">{supplier}</div>
                          <span className="text-sm text-gray-600">
                            {progressPercent}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div
                            className="bg-blue-500 h-1.5 rounded-full"
                            style={{ width: `${progressPercent}%` }}
                          />
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {supplierItems.length} items • {deliveredCount}{" "}
                          delivered
                        </div>
                      </div>
                    );
                  })}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
