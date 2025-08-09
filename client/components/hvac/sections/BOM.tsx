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
import {
  ListBulletIcon,
  DocumentChartBarIcon,
  CurrencyDollarIcon,
  ShoppingCartIcon,
  ClipboardDocumentListIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  ArrowDownTrayIcon,
  PrinterIcon,
  FunnelIcon,
  AdjustmentsHorizontalIcon,
  DocumentTextIcon,
  BuildingOffice2Icon,
  Cog6ToothIcon,
  BoltIcon,
  WrenchScrewdriverIcon,
  FireIcon,
  PowerIcon,
  HomeIcon,
  BeakerIcon,
} from "@heroicons/react/24/outline";
import {
  hvacSystemBOM,
  bomSummary,
  categoryBreakdown,
  type BOMItem,
  type BOMCategory,
} from "@/data/technicalDrawings";

const categoryIcons: Record<BOMCategory, any> = {
  ducts_collector: BuildingOffice2Icon,
  fans_motors: Cog6ToothIcon,
  rotation_controls: AdjustmentsHorizontalIcon,
  dampers: WrenchScrewdriverIcon,
  air_baffles: FunnelIcon,
  heating_controls: FireIcon,
  pumps: BeakerIcon,
  collectors: BuildingOffice2Icon,
  electrical_control: PowerIcon,
  doors: HomeIcon,
  eliminators: FunnelIcon,
  pipes_fittings: BoltIcon,
  miscellaneous: WrenchScrewdriverIcon,
};

const categoryNames: Record<BOMCategory, string> = {
  ducts_collector: "Ducts & Collectors",
  fans_motors: "Fans & Motors",
  rotation_controls: "Rotation Controls",
  dampers: "Dampers",
  air_baffles: "Air Baffles",
  heating_controls: "Heating Controls",
  pumps: "Pumps",
  collectors: "Collectors",
  electrical_control: "Electrical Control",
  doors: "Doors & Access",
  eliminators: "Eliminators",
  pipes_fittings: "Pipes & Fittings",
  miscellaneous: "Miscellaneous",
};

export function BOM() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedLocation, setSelectedLocation] = useState<string>("all");
  const [sortField, setSortField] = useState<keyof BOMItem>("itemNumber");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [activeTab, setActiveTab] = useState("overview");

  // Filter and sort BOM items
  const filteredAndSortedItems = useMemo(() => {
    let filtered = hvacSystemBOM.filter((item) => {
      const matchesSearch =
        item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.arabicDescription
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        item.specification.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory =
        selectedCategory === "all" || item.category === selectedCategory;
      const matchesLocation =
        selectedLocation === "all" || item.location === selectedLocation;

      return matchesSearch && matchesCategory && matchesLocation;
    });

    // Sort items
    filtered.sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      if (typeof aValue === "string") aValue = aValue.toLowerCase();
      if (typeof bValue === "string") bValue = bValue.toLowerCase();

      if (sortDirection === "asc") {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    return filtered;
  }, [
    searchTerm,
    selectedCategory,
    selectedLocation,
    sortField,
    sortDirection,
  ]);

  // Calculate filtered totals
  const filteredSummary = useMemo(() => {
    return {
      totalItems: filteredAndSortedItems.length,
      totalCost: filteredAndSortedItems.reduce(
        (sum, item) => sum + (item.totalCost || 0),
        0,
      ),
      totalQuantity: filteredAndSortedItems.reduce(
        (sum, item) => sum + item.quantity,
        0,
      ),
    };
  }, [filteredAndSortedItems]);

  // Get unique locations for filter
  const locations = useMemo(() => {
    return [...new Set(hvacSystemBOM.map((item) => item.location))].sort();
  }, []);

  const handleSort = (field: keyof BOMItem) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const CategoryCard = ({
    category,
    data,
  }: {
    category: string;
    data: any;
  }) => {
    const IconComponent =
      categoryIcons[category as BOMCategory] || WrenchScrewdriverIcon;
    const percentage = (data.totalCost / bomSummary.totalCost) * 100;

    return (
      <Card className="transition-all duration-200 hover:shadow-lg">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <IconComponent className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <CardTitle className="text-lg">
                {categoryNames[category as BOMCategory] || category}
              </CardTitle>
              <p className="text-sm text-gray-600">{data.items} items</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Quantity:</span>
              <div className="font-semibold">
                {data.quantity.toLocaleString()}
              </div>
            </div>
            <div>
              <span className="text-gray-600">Cost:</span>
              <div className="font-semibold text-green-600">
                ${data.totalCost.toLocaleString()}
              </div>
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-600">Share of Total:</span>
              <span className="font-semibold">{percentage.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-1000"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-8">
      {/* Enhanced page header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-8 text-white shadow-2xl">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-16 -translate-x-16"></div>

        <div className="relative z-10 flex items-center gap-6">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/30">
            <ListBulletIcon className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">
              Enhanced Bill of Materials
            </h1>
            <p className="text-xl text-indigo-100 font-medium">
              Comprehensive HVAC system component list based on technical
              drawings
            </p>
            <div className="mt-4 flex items-center gap-4 text-sm text-indigo-100">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>Drawing Reference: 10368-AC System Building</span>
              </div>
              <div className="w-px h-4 bg-white/30"></div>
              <span>Technical Documentation Complete</span>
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
                  {bomSummary.totalItems}
                </div>
                <div className="text-sm text-blue-500">Total Components</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center">
                <CurrencyDollarIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  ${bomSummary.totalCost.toLocaleString()}
                </div>
                <div className="text-sm text-green-500">Total System Cost</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center">
                <DocumentChartBarIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-600">
                  {bomSummary.categories}
                </div>
                <div className="text-sm text-orange-500">
                  Component Categories
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-500 rounded-xl flex items-center justify-center">
                <BuildingOffice2Icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  {bomSummary.locations}
                </div>
                <div className="text-sm text-purple-500">
                  Installation Locations
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main BOM Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="detailed">Detailed BOM</TabsTrigger>
          <TabsTrigger value="categories">By Category</TabsTrigger>
          <TabsTrigger value="locations">By Location</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DocumentTextIcon className="w-5 h-5" />
                  Project Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Project:</span>
                    <div className="font-semibold">HVAC System Building</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Drawing Number:</span>
                    <div className="font-semibold">10368-AC System</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Client:</span>
                    <div className="font-semibold">Centigrade Ind. Inc.</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Location:</span>
                    <div className="font-semibold">Textile Manufacturing</div>
                  </div>
                </div>
                <Separator />
                <div className="space-y-2">
                  <h4 className="font-semibold">System Overview</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• 4 Complete AC Station Units (AC-01 through AC-04)</li>
                    <li>• Integrated fiber store preparation area</li>
                    <li>• Comprehensive air distribution system</li>
                    <li>• Advanced filtration and air treatment</li>
                    <li>• Full automation and control systems</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DocumentChartBarIcon className="w-5 h-5" />
                  Cost Analysis Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  {Object.entries(categoryBreakdown)
                    .sort(([, a], [, b]) => b.totalCost - a.totalCost)
                    .slice(0, 5)
                    .map(([category, data]) => {
                      const percentage =
                        (data.totalCost / bomSummary.totalCost) * 100;
                      return (
                        <div key={category} className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span>
                              {categoryNames[category as BOMCategory]}
                            </span>
                            <span className="font-semibold">
                              ${data.totalCost.toLocaleString()}
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-1.5">
                            <div
                              className="bg-blue-500 h-1.5 rounded-full"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Detailed BOM Tab */}
        <TabsContent value="detailed" className="space-y-6">
          <Block
            title="Component List & Specifications"
            defaultExpanded
            gradient="from-indigo-50 via-purple-50 to-pink-50"
            icon={ClipboardDocumentListIcon}
          >
            <div className="space-y-6">
              {/* Enhanced Filters and Search */}
              <div className="bg-gradient-to-r from-slate-50 to-gray-50 rounded-xl border border-slate-200 p-4">
                <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                  <div className="md:col-span-2">
                    <div className="relative">
                      <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                      <Input
                        type="text"
                        placeholder="Search components..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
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
                      {Object.entries(categoryNames).map(([key, name]) => (
                        <SelectItem key={key} value={key}>
                          {name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={selectedLocation}
                    onValueChange={setSelectedLocation}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Location" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Locations</SelectItem>
                      {locations.map((location) => (
                        <SelectItem key={location} value={location}>
                          {location}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <ArrowDownTrayIcon className="w-4 h-4 mr-2" />
                      Export
                    </Button>
                    <Button variant="outline" size="sm">
                      <PrinterIcon className="w-4 h-4 mr-2" />
                      Print
                    </Button>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-4 text-sm text-gray-600">
                  <span>
                    Showing {filteredSummary.totalItems} of{" "}
                    {bomSummary.totalItems} items
                  </span>
                  <span>•</span>
                  <span>
                    Total: ${filteredSummary.totalCost.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Enhanced BOM Table */}
              <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gradient-to-r from-slate-700 to-slate-600 text-white">
                      <tr>
                        <th
                          className="px-4 py-3 text-left font-semibold cursor-pointer hover:bg-slate-600"
                          onClick={() => handleSort("itemNumber")}
                        >
                          Item #
                        </th>
                        <th
                          className="px-4 py-3 text-left font-semibold cursor-pointer hover:bg-slate-600"
                          onClick={() => handleSort("description")}
                        >
                          Component Description
                        </th>
                        <th
                          className="px-4 py-3 text-left font-semibold cursor-pointer hover:bg-slate-600"
                          onClick={() => handleSort("specification")}
                        >
                          Specification
                        </th>
                        <th
                          className="px-4 py-3 text-left font-semibold cursor-pointer hover:bg-slate-600"
                          onClick={() => handleSort("category")}
                        >
                          Category
                        </th>
                        <th
                          className="px-4 py-3 text-center font-semibold cursor-pointer hover:bg-slate-600"
                          onClick={() => handleSort("quantity")}
                        >
                          Qty
                        </th>
                        <th className="px-4 py-3 text-center font-semibold">
                          Unit
                        </th>
                        <th
                          className="px-4 py-3 text-right font-semibold cursor-pointer hover:bg-slate-600"
                          onClick={() => handleSort("unitCost")}
                        >
                          Unit Cost
                        </th>
                        <th
                          className="px-4 py-3 text-right font-semibold cursor-pointer hover:bg-slate-600"
                          onClick={() => handleSort("totalCost")}
                        >
                          Total Cost
                        </th>
                        <th
                          className="px-4 py-3 text-left font-semibold cursor-pointer hover:bg-slate-600"
                          onClick={() => handleSort("location")}
                        >
                          Location
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filteredAndSortedItems.map((item, index) => (
                        <tr
                          key={item.id}
                          className="hover:bg-slate-50 transition-colors"
                        >
                          <td className="px-4 py-3 font-mono text-sm">
                            {item.itemNumber}
                          </td>
                          <td className="px-4 py-3">
                            <div>
                              <div className="font-medium text-slate-800">
                                {item.description}
                              </div>
                              {item.arabicDescription && (
                                <div className="text-sm text-slate-500 mt-1">
                                  {item.arabicDescription}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-600">
                            <div className="max-w-xs">
                              {item.specification}
                              {item.partNumber && (
                                <div className="text-xs text-blue-600 mt-1">
                                  PN: {item.partNumber}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <Badge variant="outline" className="text-xs">
                              {categoryNames[item.category] || item.category}
                            </Badge>
                            {item.subCategory && (
                              <div className="text-xs text-slate-500 mt-1">
                                {item.subCategory}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3 text-center font-medium">
                            {item.quantity}
                          </td>
                          <td className="px-4 py-3 text-center text-slate-600">
                            {item.unit}
                          </td>
                          <td className="px-4 py-3 text-right font-medium">
                            {item.unitCost
                              ? `$${item.unitCost.toLocaleString()}`
                              : "TBD"}
                          </td>
                          <td className="px-4 py-3 text-right font-bold text-green-600">
                            {item.totalCost
                              ? `$${item.totalCost.toLocaleString()}`
                              : "TBD"}
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-600">
                            {item.location}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gradient-to-r from-slate-100 to-gray-100">
                      <tr>
                        <td
                          colSpan={7}
                          className="px-4 py-3 text-right font-bold text-slate-800"
                        >
                          Filtered Total:
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-2xl text-green-600">
                          ${filteredSummary.totalCost.toLocaleString()}
                        </td>
                        <td className="px-4 py-3"></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </Card>
            </div>
          </Block>
        </TabsContent>

        {/* Categories Tab */}
        <TabsContent value="categories" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Object.entries(categoryBreakdown)
              .sort(([, a], [, b]) => b.totalCost - a.totalCost)
              .map(([category, data]) => (
                <CategoryCard key={category} category={category} data={data} />
              ))}
          </div>
        </TabsContent>

        {/* Locations Tab */}
        <TabsContent value="locations" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {locations.map((location) => {
              const locationItems = hvacSystemBOM.filter(
                (item) => item.location === location,
              );
              const locationCost = locationItems.reduce(
                (sum, item) => sum + (item.totalCost || 0),
                0,
              );
              const locationQuantity = locationItems.reduce(
                (sum, item) => sum + item.quantity,
                0,
              );

              return (
                <Card key={location}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BuildingOffice2Icon className="w-5 h-5" />
                      {location}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <div className="text-2xl font-bold text-blue-600">
                          {locationItems.length}
                        </div>
                        <div className="text-sm text-gray-500">Items</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-purple-600">
                          {locationQuantity}
                        </div>
                        <div className="text-sm text-gray-500">Quantity</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-green-600">
                          ${locationCost.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-500">Cost</div>
                      </div>
                    </div>
                    <Separator />
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {locationItems.slice(0, 5).map((item) => (
                        <div
                          key={item.id}
                          className="flex justify-between text-sm"
                        >
                          <span className="text-gray-600 truncate">
                            {item.description}
                          </span>
                          <span className="font-medium">
                            {item.quantity} {item.unit}
                          </span>
                        </div>
                      ))}
                      {locationItems.length > 5 && (
                        <div className="text-xs text-gray-500 text-center">
                          +{locationItems.length - 5} more items...
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      {/* Progress indicator */}
      <Card className="bg-gradient-to-r from-slate-50 to-gray-50">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-600">
              Technical Documentation Complete
            </span>
            <span className="text-sm text-slate-500">
              Drawing Set: 10368-AC System Building (1-20)
            </span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2">
            <div className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full w-full transition-all duration-500"></div>
          </div>
          <div className="mt-3 text-xs text-slate-500 text-center">
            Enhanced BOM with technical drawings integration • Ready for
            procurement and installation
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
