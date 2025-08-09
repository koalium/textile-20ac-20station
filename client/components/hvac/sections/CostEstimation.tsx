import React, { useState, useEffect, useMemo } from "react";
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
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Calculator,
  DollarSign,
  TrendingUp,
  MapPin,
  Users,
  FileText,
  Download,
  Share,
  Settings,
  AlertTriangle,
  Building,
  Wrench,
  Zap,
  FileCheck,
  Plus,
  Minus,
  PieChart,
  BarChart3,
  Coins,
  Clock,
  Target,
} from "lucide-react";
import {
  ProjectCosts,
  CostItem,
  calculateProjectCosts,
  estimateMaterialRequirements,
  estimateLaborRequirements,
  regionalFactors,
  projectTemplates,
} from "@/data/costEstimation";
import { useHVAC } from "@/context/HVACContext";
import { cn } from "@/lib/utils";

interface CostEstimationProps {
  selectedEquipment?: any[];
}

export function CostEstimation({
  selectedEquipment = [],
}: CostEstimationProps) {
  const { state } = useHVAC();
  const [activeTab, setActiveTab] = useState("summary");
  const [region, setRegion] = useState("ATLANTA");
  const [equipmentMarkup, setEquipmentMarkup] = useState(15);
  const [materialMarkup, setMaterialMarkup] = useState(20);
  const [contingencyPercent, setContingencyPercent] = useState(10);
  const [customItems, setCustomItems] = useState<CostItem[]>([]);
  const [projectTemplate, setProjectTemplate] = useState("");

  // Calculate project parameters from HVAC state
  const projectParams = useMemo(() => {
    const area =
      parseFloat(state.buildingDimensions.length || "0") *
      parseFloat(state.buildingDimensions.width || "0");
    const height = parseFloat(state.buildingDimensions.height || "0");
    const capacity = parseFloat(state.projectData.coolingCapacity || "0");
    const equipmentCount = state.acBlocks.length;

    return {
      area: area || 1000,
      height: height || 3,
      capacity: capacity || area * 0.1,
      equipmentCount: equipmentCount || 1,
    };
  }, [state]);

  // Estimate material and labor requirements
  const materialRequirements = useMemo(() => {
    return estimateMaterialRequirements(
      projectParams.area,
      projectParams.height,
      projectParams.equipmentCount,
    );
  }, [projectParams]);

  const laborRequirements = useMemo(() => {
    return estimateLaborRequirements(
      projectParams.area,
      projectParams.equipmentCount,
      "standard",
    );
  }, [projectParams]);

  // Calculate project costs
  const projectCosts: ProjectCosts = useMemo(() => {
    const permits = ["hvac_permit", "electrical_permit"];
    if (projectParams.area > 5000) permits.push("building_permit");

    return calculateProjectCosts(
      selectedEquipment,
      materialRequirements,
      laborRequirements,
      permits,
      {
        region,
        equipmentMarkup,
        materialMarkup,
        contingencyPercent,
        projectArea: projectParams.area,
        totalCapacity: projectParams.capacity,
      },
    );
  }, [
    selectedEquipment,
    materialRequirements,
    laborRequirements,
    region,
    equipmentMarkup,
    materialMarkup,
    contingencyPercent,
    projectParams,
  ]);

  // Apply project template
  const applyTemplate = (templateKey: string) => {
    const template =
      projectTemplates[templateKey as keyof typeof projectTemplates];
    if (!template) return;

    // This would typically update the HVAC state with template values
    // For now, we'll just show the template was applied
    setProjectTemplate(templateKey);
  };

  const addCustomItem = () => {
    const newItem: CostItem = {
      id: `custom_${Date.now()}`,
      name: "Custom Item",
      category: "Other",
      subcategory: "Custom",
      unit: "each",
      unitCost: 0,
      quantity: 1,
      totalCost: 0,
    };
    setCustomItems((prev) => [...prev, newItem]);
  };

  const updateCustomItem = (id: string, updates: Partial<CostItem>) => {
    setCustomItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              ...updates,
              totalCost:
                (updates.unitCost || item.unitCost) *
                (updates.quantity || item.quantity),
            }
          : item,
      ),
    );
  };

  const removeCustomItem = (id: string) => {
    setCustomItems((prev) => prev.filter((item) => item.id !== id));
  };

  // Total with custom items
  const totalWithCustom =
    projectCosts.summary.total +
    customItems.reduce((sum, item) => sum + item.totalCost, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Cost Estimation Tools
          </h2>
          <p className="text-gray-600">
            Comprehensive project cost analysis and budgeting
          </p>
          <div className="mt-2 text-sm text-gray-500">
            📋 Related sections: BOM • Equipment Selection • MTO • MR Creator
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-green-50">
            <Calculator className="w-3 h-3 mr-1" />$
            {totalWithCustom.toLocaleString()}
          </Badge>
          <Badge variant="outline">
            <MapPin className="w-3 h-3 mr-1" />
            {regionalFactors[region]?.city}
          </Badge>
        </div>
      </div>

      {/* Quick Templates */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Quick Project Templates
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.entries(projectTemplates).map(([key, template]) => (
              <Card
                key={key}
                className={cn(
                  "cursor-pointer transition-all hover:shadow-md",
                  projectTemplate === key && "ring-2 ring-blue-500",
                )}
                onClick={() => applyTemplate(key)}
              >
                <CardContent className="p-4">
                  <h4 className="font-semibold mb-2">
                    {key
                      .replace(/_/g, " ")
                      .replace(/\b\w/g, (l) => l.toUpperCase())}
                  </h4>
                  <div className="text-sm text-gray-600 space-y-1">
                    <div>{template.area.toLocaleString()} sq ft</div>
                    <div>{template.equipment} Equipment Units</div>
                    <div className="capitalize">
                      {template.complexity} Complexity
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="summary">
            <PieChart className="w-4 h-4 mr-2" />
            Summary
          </TabsTrigger>
          <TabsTrigger value="equipment">
            <Building className="w-4 h-4 mr-2" />
            Equipment
          </TabsTrigger>
          <TabsTrigger value="materials">
            <Wrench className="w-4 h-4 mr-2" />
            Materials
          </TabsTrigger>
          <TabsTrigger value="labor">
            <Users className="w-4 h-4 mr-2" />
            Labor
          </TabsTrigger>
          <TabsTrigger value="settings">
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </TabsTrigger>
          <TabsTrigger value="reports">
            <FileText className="w-4 h-4 mr-2" />
            Reports
          </TabsTrigger>
        </TabsList>

        {/* Summary Tab */}
        <TabsContent value="summary" className="space-y-6">
          {/* Cost Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      Total Project Cost
                    </p>
                    <p className="text-2xl font-bold text-green-600">
                      ${totalWithCustom.toLocaleString()}
                    </p>
                  </div>
                  <DollarSign className="h-8 w-8 text-green-600" />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  ${projectCosts.summary.costPerSqft.toFixed(2)}/sq ft
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      Equipment
                    </p>
                    <p className="text-2xl font-bold text-blue-600">
                      ${projectCosts.summary.equipmentTotal.toLocaleString()}
                    </p>
                  </div>
                  <Building className="h-8 w-8 text-blue-600" />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {(
                    (projectCosts.summary.equipmentTotal / totalWithCustom) *
                    100
                  ).toFixed(1)}
                  % of total
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Labor</p>
                    <p className="text-2xl font-bold text-orange-600">
                      ${projectCosts.summary.laborTotal.toLocaleString()}
                    </p>
                  </div>
                  <Users className="h-8 w-8 text-orange-600" />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {(
                    (projectCosts.summary.laborTotal / totalWithCustom) *
                    100
                  ).toFixed(1)}
                  % of total
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      Materials
                    </p>
                    <p className="text-2xl font-bold text-purple-600">
                      ${projectCosts.summary.materialTotal.toLocaleString()}
                    </p>
                  </div>
                  <Wrench className="h-8 w-8 text-purple-600" />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {(
                    (projectCosts.summary.materialTotal / totalWithCustom) *
                    100
                  ).toFixed(1)}
                  % of total
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Cost Breakdown Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Cost Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Equipment */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-blue-500 rounded"></div>
                      Equipment
                    </span>
                    <span className="font-medium">
                      ${projectCosts.summary.equipmentTotal.toLocaleString()}
                    </span>
                  </div>
                  <Progress
                    value={
                      (projectCosts.summary.equipmentTotal / totalWithCustom) *
                      100
                    }
                    className="h-2"
                  />
                </div>

                {/* Labor */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-orange-500 rounded"></div>
                      Labor
                    </span>
                    <span className="font-medium">
                      ${projectCosts.summary.laborTotal.toLocaleString()}
                    </span>
                  </div>
                  <Progress
                    value={
                      (projectCosts.summary.laborTotal / totalWithCustom) * 100
                    }
                    className="h-2"
                  />
                </div>

                {/* Materials */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-purple-500 rounded"></div>
                      Materials
                    </span>
                    <span className="font-medium">
                      ${projectCosts.summary.materialTotal.toLocaleString()}
                    </span>
                  </div>
                  <Progress
                    value={
                      (projectCosts.summary.materialTotal / totalWithCustom) *
                      100
                    }
                    className="h-2"
                  />
                </div>

                {/* Other costs */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-gray-500 rounded"></div>
                      Tax, Permits & Contingency
                    </span>
                    <span className="font-medium">
                      $
                      {(
                        projectCosts.summary.tax +
                        projectCosts.summary.contingency
                      ).toLocaleString()}
                    </span>
                  </div>
                  <Progress
                    value={
                      ((projectCosts.summary.tax +
                        projectCosts.summary.contingency) /
                        totalWithCustom) *
                      100
                    }
                    className="h-2"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Project Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-6 text-center">
                <Clock className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">
                  {Math.ceil(
                    projectCosts.labor.reduce(
                      (sum, item) => sum + (item.laborHours || 0),
                      0,
                    ) / 40,
                  )}
                </div>
                <div className="text-sm text-gray-600">Estimated Weeks</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <Coins className="w-8 h-8 text-green-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">
                  ${projectCosts.summary.costPerTon.toFixed(0)}
                </div>
                <div className="text-sm text-gray-600">Cost per Ton</div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <TrendingUp className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">
                  {(
                    ((projectCosts.summary.markup +
                      projectCosts.summary.contingency) /
                      projectCosts.summary.subtotal) *
                    100
                  ).toFixed(1)}
                  %
                </div>
                <div className="text-sm text-gray-600">
                  Markup + Contingency
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Equipment Tab */}
        <TabsContent value="equipment">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="w-5 h-5" />
                Equipment Costs
              </CardTitle>
            </CardHeader>
            <CardContent>
              {projectCosts.equipment.length === 0 ? (
                <div className="text-center py-8">
                  <Building className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    No Equipment Selected
                  </h3>
                  <p className="text-gray-600">
                    Add equipment to see cost breakdown
                  </p>
                </div>
              ) : (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {projectCosts.equipment.map((item) => (
                      <CostItemCard key={item.id} item={item} />
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Materials Tab */}
        <TabsContent value="materials">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wrench className="w-5 h-5" />
                Materials & Supplies
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                <div className="space-y-3">
                  {projectCosts.materials.map((item) => (
                    <CostItemCard key={item.id} item={item} />
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Labor Tab */}
        <TabsContent value="labor">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Labor Costs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                <div className="space-y-3">
                  {projectCosts.labor.map((item) => (
                    <CostItemCard key={item.id} item={item} showHours />
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Regional Settings */}
            <Card>
              <CardHeader>
                <CardTitle>Regional Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="region">Region</Label>
                  <Select value={region} onValueChange={setRegion}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(regionalFactors).map(([key, factor]) => (
                        <SelectItem key={key} value={key}>
                          {factor.city}, {factor.state}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="text-sm text-gray-600">
                  <div>
                    Cost Index: {regionalFactors[region]?.costIndex || 1.0}x
                  </div>
                  <div>
                    Tax Rate:{" "}
                    {(
                      (regionalFactors[region]?.taxRate || 0.075) * 100
                    ).toFixed(1)}
                    %
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Markup Settings */}
            <Card>
              <CardHeader>
                <CardTitle>Markup & Contingency</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="equipment-markup">
                    Equipment Markup: {equipmentMarkup}%
                  </Label>
                  <Input
                    id="equipment-markup"
                    type="range"
                    min="5"
                    max="30"
                    value={equipmentMarkup}
                    onChange={(e) =>
                      setEquipmentMarkup(parseInt(e.target.value))
                    }
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="material-markup">
                    Material Markup: {materialMarkup}%
                  </Label>
                  <Input
                    id="material-markup"
                    type="range"
                    min="10"
                    max="40"
                    value={materialMarkup}
                    onChange={(e) =>
                      setMaterialMarkup(parseInt(e.target.value))
                    }
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="contingency">
                    Contingency: {contingencyPercent}%
                  </Label>
                  <Input
                    id="contingency"
                    type="range"
                    min="5"
                    max="25"
                    value={contingencyPercent}
                    onChange={(e) =>
                      setContingencyPercent(parseInt(e.target.value))
                    }
                    className="mt-2"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Custom Items */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Custom Cost Items
                <Button onClick={addCustomItem} size="sm">
                  <Plus className="w-4 h-4 mr-1" />
                  Add Item
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {customItems.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No custom items added
                </div>
              ) : (
                <div className="space-y-3">
                  {customItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-2 p-3 border rounded-lg"
                    >
                      <Input
                        placeholder="Item name"
                        value={item.name}
                        onChange={(e) =>
                          updateCustomItem(item.id, { name: e.target.value })
                        }
                        className="flex-1"
                      />
                      <Input
                        placeholder="Unit cost"
                        type="number"
                        value={item.unitCost}
                        onChange={(e) =>
                          updateCustomItem(item.id, {
                            unitCost: parseFloat(e.target.value) || 0,
                          })
                        }
                        className="w-24"
                      />
                      <Input
                        placeholder="Qty"
                        type="number"
                        value={item.quantity}
                        onChange={(e) =>
                          updateCustomItem(item.id, {
                            quantity: parseInt(e.target.value) || 1,
                          })
                        }
                        className="w-16"
                      />
                      <div className="w-24 text-right font-semibold">
                        ${item.totalCost.toLocaleString()}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeCustomItem(item.id)}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Export Options</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Download className="w-4 h-4 mr-2" />
                  Download PDF Report
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <FileText className="w-4 h-4 mr-2" />
                  Export to Excel
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Share className="w-4 h-4 mr-2" />
                  Share Cost Summary
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Report Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Project Area:</span>
                    <span>{projectParams.area.toLocaleString()} sq ft</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Equipment Count:</span>
                    <span>{projectParams.equipmentCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Estimated Duration:</span>
                    <span>
                      {Math.ceil(
                        projectCosts.labor.reduce(
                          (sum, item) => sum + (item.laborHours || 0),
                          0,
                        ) / 40,
                      )}{" "}
                      weeks
                    </span>
                  </div>
                  <Separator className="my-2" />
                  <div className="flex justify-between font-semibold">
                    <span>Total Cost:</span>
                    <span>${totalWithCustom.toLocaleString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface CostItemCardProps {
  item: CostItem;
  showHours?: boolean;
}

function CostItemCard({ item, showHours }: CostItemCardProps) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <h4 className="font-semibold">{item.name}</h4>
            <p className="text-sm text-gray-600">{item.description}</p>
            <div className="flex items-center gap-4 mt-2 text-sm">
              <Badge variant="outline">{item.subcategory}</Badge>
              <span>
                ${item.unitCost.toLocaleString()} / {item.unit}
              </span>
              <span>Qty: {item.quantity}</span>
              {showHours && item.laborHours && (
                <span>{item.laborHours} hours</span>
              )}
            </div>
          </div>
          <div className="text-right">
            <div className="text-lg font-bold text-green-600">
              ${item.totalCost.toLocaleString()}
            </div>
            {item.markupPercentage && (
              <div className="text-xs text-gray-500">
                +{item.markupPercentage}% markup
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
