import React, { useState, useMemo, useCallback } from "react";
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
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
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
  PencilIcon,
  FolderPlusIcon,
  Square3Stack3DIcon,
  CubeIcon,
  ArrowsRightLeftIcon,
  EyeIcon,
  DocumentDuplicateIcon,
  CloudArrowUpIcon,
  ClockIcon,
  CurrencyDollarIcon,
  TagIcon,
  ShoppingCartIcon,
  UserGroupIcon,
  ChartBarIcon,
  BoltIcon,
} from "@heroicons/react/24/outline";
import { hvacSystemBOM, type BOMItem } from "@/data/technicalDrawings";
import { useHVAC } from "@/context/HVACContext";

// Enhanced interfaces
interface MRSection {
  id: string;
  name: string;
  description: string;
  priority: "critical" | "high" | "medium" | "low";
  category:
    | "structure"
    | "mechanical"
    | "electrical"
    | "instrumentation"
    | "misc";
  leadTime: number; // days
  approvalRequired: boolean;
  items: MaterialRequestItem[];
  totalCost: number;
  notes?: string;
  responsible: string;
  status: "pending" | "partial" | "complete" | "on-hold";
}

interface MaterialRequestItem {
  id: string;
  bomId: string;
  sectionId: string;
  partNumber: string;
  description: string;
  specification: string;
  technicalDetails: {
    material?: string;
    dimensions?: string;
    weight?: string;
    standard?: string;
    certification?: string[];
  };
  quantity: {
    requested: number;
    approved?: number;
    ordered?: number;
    received?: number;
    unit: string;
  };
  cost: {
    unit: number;
    total: number;
    currency: string;
    lastUpdated: string;
  };
  vendor: {
    preferred?: string;
    alternatives?: string[];
    quotationRef?: string;
  };
  delivery: {
    required: string;
    promised?: string;
    actual?: string;
    leadTime: number;
  };
  status:
    | "pending"
    | "quoted"
    | "approved"
    | "ordered"
    | "delivered"
    | "rejected";
  priority: "urgent" | "high" | "medium" | "low";
  notes?: string;
  attachments?: string[];
  qualityRequirements?: string[];
  selected: boolean;
}

interface EnhancedMaterialRequest {
  id: string;
  requestNumber: string;
  title: string;
  project: {
    name: string;
    code: string;
    phase: string;
    location: string;
  };
  requestor: {
    name: string;
    department: string;
    email: string;
    role: string;
  };
  approver: {
    name?: string;
    department?: string;
    level: number;
  };
  timeline: {
    created: string;
    required: string;
    submitted?: string;
    approved?: string;
    completed?: string;
  };
  status:
    | "draft"
    | "review"
    | "submitted"
    | "approved"
    | "rejected"
    | "ordered"
    | "completed";
  priority: "urgent" | "high" | "medium" | "low";
  type: "standard" | "emergency" | "change-order" | "maintenance";
  budget: {
    allocated?: number;
    estimated: number;
    approved?: number;
    spent?: number;
    currency: string;
  };
  sections: MRSection[];
  workflow: {
    currentStep: number;
    steps: Array<{
      name: string;
      status: "pending" | "active" | "completed" | "skipped";
      assignedTo?: string;
      completedBy?: string;
      completedAt?: string;
      notes?: string;
    }>;
  };
  attachments?: string[];
  notes?: string;
  tags?: string[];
  revision: number;
  parentMR?: string;
}

const workflowSteps = [
  { name: "Draft Creation", assignedTo: "Requestor" },
  { name: "Technical Review", assignedTo: "Engineering Manager" },
  { name: "Budget Approval", assignedTo: "Finance Manager" },
  { name: "Procurement Review", assignedTo: "Procurement Manager" },
  { name: "Final Approval", assignedTo: "Project Manager" },
  { name: "Vendor Selection", assignedTo: "Procurement Team" },
  { name: "Order Placement", assignedTo: "Procurement Team" },
];

const sectionCategories = [
  {
    id: "structure",
    name: "Structural",
    icon: BuildingOfficeIcon,
    color: "blue",
  },
  { id: "mechanical", name: "Mechanical", icon: CubeIcon, color: "green" },
  { id: "electrical", name: "Electrical", icon: BoltIcon, color: "yellow" },
  {
    id: "instrumentation",
    name: "Instrumentation",
    icon: ChartBarIcon,
    color: "purple",
  },
  {
    id: "misc",
    name: "Miscellaneous",
    icon: Square3Stack3DIcon,
    color: "gray",
  },
];

export function EnhancedMRCreator() {
  const { state } = useHVAC();
  const [activeTab, setActiveTab] = useState("create");
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [showItemDialog, setShowItemDialog] = useState(false);
  const [showSectionDialog, setShowSectionDialog] = useState(false);
  const [isGeneratingFromBOM, setIsGeneratingFromBOM] = useState(false);

  // Current MR state
  const [currentMR, setCurrentMR] = useState<EnhancedMaterialRequest>({
    id: `mr-${Date.now()}`,
    requestNumber: `MR-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
    title: "",
    project: {
      name: state.projectData?.name || "HVAC System Project",
      code: "HVAC-2024-001",
      phase: "Installation",
      location: "Main Building",
    },
    requestor: {
      name: "Project Engineer",
      department: "Engineering",
      email: "engineer@company.com",
      role: "Lead Engineer",
    },
    approver: {
      level: 1,
    },
    timeline: {
      created: new Date().toISOString().split("T")[0],
      required: "",
    },
    status: "draft",
    priority: "medium",
    type: "standard",
    budget: {
      estimated: 0,
      currency: "USD",
    },
    sections: [],
    workflow: {
      currentStep: 0,
      steps: workflowSteps.map((step, index) => ({
        ...step,
        status: index === 0 ? "active" : "pending",
      })),
    },
    revision: 1,
    tags: ["hvac", "installation"],
  });

  const [newSection, setNewSection] = useState<Partial<MRSection>>({
    name: "",
    description: "",
    priority: "medium",
    category: "mechanical",
    leadTime: 7,
    approvalRequired: false,
    responsible: "Engineering Team",
  });

  const [newItem, setNewItem] = useState<Partial<MaterialRequestItem>>({
    partNumber: "",
    description: "",
    specification: "",
    quantity: { requested: 1, unit: "pcs" },
    cost: {
      unit: 0,
      total: 0,
      currency: "USD",
      lastUpdated: new Date().toISOString(),
    },
    delivery: { required: "", leadTime: 7 },
    priority: "medium",
    status: "pending",
  });

  // Auto-generate sections from BOM data
  const generateSectionsFromBOM = useCallback(() => {
    setIsGeneratingFromBOM(true);

    // Group BOM items by category
    const categoryGroups = hvacSystemBOM.reduce(
      (acc, item) => {
        const category = item.category || "misc";
        if (!acc[category]) {
          acc[category] = [];
        }
        acc[category].push(item);
        return acc;
      },
      {} as Record<string, BOMItem[]>,
    );

    // Create sections for each category
    const generatedSections: MRSection[] = Object.entries(categoryGroups).map(
      ([category, items]) => {
        const sectionId = `section-${category}-${Date.now()}`;
        const sectionItems: MaterialRequestItem[] = items.map((bomItem) => ({
          id: `item-${bomItem.id}-${Date.now()}`,
          bomId: bomItem.id,
          sectionId,
          partNumber: bomItem.partNumber || `PN-${bomItem.id}`,
          description: bomItem.description,
          specification: bomItem.specification,
          technicalDetails: {
            material: bomItem.material,
            dimensions: bomItem.dimensions,
            weight: bomItem.weight,
            standard: bomItem.standard,
            certification: bomItem.certification,
          },
          quantity: {
            requested: bomItem.quantity || 1,
            unit: bomItem.unit,
          },
          cost: {
            unit: bomItem.unitCost || 0,
            total: (bomItem.quantity || 1) * (bomItem.unitCost || 0),
            currency: "USD",
            lastUpdated: new Date().toISOString(),
          },
          vendor: {
            preferred: bomItem.supplier,
          },
          delivery: {
            required: "",
            leadTime: bomItem.leadTime || 7,
          },
          status: "pending",
          priority: "medium",
          selected: true,
        }));

        const totalCost = sectionItems.reduce(
          (sum, item) => sum + item.cost.total,
          0,
        );

        return {
          id: sectionId,
          name:
            sectionCategories.find((c) => c.id === category)?.name ||
            category.toUpperCase(),
          description: `Auto-generated section for ${category} components`,
          priority:
            totalCost > 50000 ? "high" : totalCost > 20000 ? "medium" : "low",
          category: category as any,
          leadTime: Math.max(
            ...sectionItems.map((item) => item.delivery.leadTime),
          ),
          approvalRequired: totalCost > 25000,
          items: sectionItems,
          totalCost,
          responsible: "Engineering Team",
          status: "pending",
        };
      },
    );

    setCurrentMR((prev) => ({
      ...prev,
      sections: generatedSections,
      budget: {
        ...prev.budget,
        estimated: generatedSections.reduce(
          (sum, section) => sum + section.totalCost,
          0,
        ),
      },
    }));

    setTimeout(() => setIsGeneratingFromBOM(false), 2000);
  }, []);

  // Add new section
  const addSection = useCallback(() => {
    if (!newSection.name) return;

    const section: MRSection = {
      id: `section-${Date.now()}`,
      name: newSection.name,
      description: newSection.description || "",
      priority: newSection.priority || "medium",
      category: newSection.category || "mechanical",
      leadTime: newSection.leadTime || 7,
      approvalRequired: newSection.approvalRequired || false,
      items: [],
      totalCost: 0,
      responsible: newSection.responsible || "Engineering Team",
      status: "pending",
    };

    setCurrentMR((prev) => ({
      ...prev,
      sections: [...prev.sections, section],
    }));

    setNewSection({
      name: "",
      description: "",
      priority: "medium",
      category: "mechanical",
      leadTime: 7,
      approvalRequired: false,
      responsible: "Engineering Team",
    });
    setShowSectionDialog(false);
  }, [newSection]);

  // Add item to section
  const addItemToSection = useCallback(
    (sectionId: string) => {
      if (!newItem.description) return;

      const item: MaterialRequestItem = {
        id: `item-${Date.now()}`,
        bomId: "",
        sectionId,
        partNumber: newItem.partNumber || `PN-${Date.now()}`,
        description: newItem.description,
        specification: newItem.specification || "",
        technicalDetails: {},
        quantity: newItem.quantity || { requested: 1, unit: "pcs" },
        cost: {
          unit: newItem.cost?.unit || 0,
          total: (newItem.quantity?.requested || 1) * (newItem.cost?.unit || 0),
          currency: "USD",
          lastUpdated: new Date().toISOString(),
        },
        vendor: {},
        delivery: {
          required: newItem.delivery?.required || "",
          leadTime: newItem.delivery?.leadTime || 7,
        },
        status: "pending",
        priority: newItem.priority || "medium",
        selected: true,
      };

      setCurrentMR((prev) => ({
        ...prev,
        sections: prev.sections.map((section) =>
          section.id === sectionId
            ? {
                ...section,
                items: [...section.items, item],
                totalCost: section.totalCost + item.cost.total,
              }
            : section,
        ),
        budget: {
          ...prev.budget,
          estimated: prev.budget.estimated + item.cost.total,
        },
      }));

      setNewItem({
        partNumber: "",
        description: "",
        specification: "",
        quantity: { requested: 1, unit: "pcs" },
        cost: {
          unit: 0,
          total: 0,
          currency: "USD",
          lastUpdated: new Date().toISOString(),
        },
        delivery: { required: "", leadTime: 7 },
        priority: "medium",
        status: "pending",
      });
      setShowItemDialog(false);
    },
    [newItem],
  );

  // Remove section
  const removeSection = useCallback((sectionId: string) => {
    setCurrentMR((prev) => {
      const section = prev.sections.find((s) => s.id === sectionId);
      return {
        ...prev,
        sections: prev.sections.filter((s) => s.id !== sectionId),
        budget: {
          ...prev.budget,
          estimated: prev.budget.estimated - (section?.totalCost || 0),
        },
      };
    });
  }, []);

  // Remove item from section
  const removeItemFromSection = useCallback(
    (sectionId: string, itemId: string) => {
      setCurrentMR((prev) => {
        let removedItemCost = 0;
        const updatedSections = prev.sections.map((section) => {
          if (section.id === sectionId) {
            const item = section.items.find((i) => i.id === itemId);
            removedItemCost = item?.cost.total || 0;
            return {
              ...section,
              items: section.items.filter((i) => i.id !== itemId),
              totalCost: section.totalCost - removedItemCost,
            };
          }
          return section;
        });

        return {
          ...prev,
          sections: updatedSections,
          budget: {
            ...prev.budget,
            estimated: prev.budget.estimated - removedItemCost,
          },
        };
      });
    },
    [],
  );

  // Update item quantity
  const updateItemQuantity = useCallback(
    (sectionId: string, itemId: string, quantity: number) => {
      setCurrentMR((prev) => {
        let costDifference = 0;
        const updatedSections = prev.sections.map((section) => {
          if (section.id === sectionId) {
            return {
              ...section,
              items: section.items.map((item) => {
                if (item.id === itemId) {
                  const oldCost = item.cost.total;
                  const newCost = quantity * item.cost.unit;
                  costDifference = newCost - oldCost;
                  return {
                    ...item,
                    quantity: { ...item.quantity, requested: quantity },
                    cost: { ...item.cost, total: newCost },
                  };
                }
                return item;
              }),
              totalCost: section.totalCost + costDifference,
            };
          }
          return section;
        });

        return {
          ...prev,
          sections: updatedSections,
          budget: {
            ...prev.budget,
            estimated: prev.budget.estimated + costDifference,
          },
        };
      });
    },
    [],
  );

  // Move to next workflow step
  const advanceWorkflow = useCallback(() => {
    setCurrentMR((prev) => {
      const nextStep = prev.workflow.currentStep + 1;
      const updatedSteps = prev.workflow.steps.map((step, index) => {
        if (index === prev.workflow.currentStep) {
          return {
            ...step,
            status: "completed",
            completedBy: "Current User",
            completedAt: new Date().toISOString(),
          };
        }
        if (index === nextStep) {
          return { ...step, status: "active" };
        }
        return step;
      });

      let newStatus = prev.status;
      if (nextStep === 1) newStatus = "review";
      if (nextStep === 2) newStatus = "submitted";
      if (nextStep >= 4) newStatus = "approved";

      return {
        ...prev,
        workflow: {
          ...prev.workflow,
          currentStep: Math.min(nextStep, prev.workflow.steps.length - 1),
          steps: updatedSteps,
        },
        status: newStatus,
      };
    });
  }, []);

  const getStatusColor = (status: string) => {
    const colors = {
      draft: "bg-gray-100 text-gray-800",
      review: "bg-blue-100 text-blue-800",
      submitted: "bg-yellow-100 text-yellow-800",
      approved: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
      ordered: "bg-purple-100 text-purple-800",
      completed: "bg-emerald-100 text-emerald-800",
    };
    return colors[status as keyof typeof colors] || colors.draft;
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      urgent: "bg-red-100 text-red-800",
      high: "bg-orange-100 text-orange-800",
      medium: "bg-yellow-100 text-yellow-800",
      low: "bg-green-100 text-green-800",
    };
    return colors[priority as keyof typeof colors] || colors.medium;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-500 via-blue-500 to-purple-500 p-8 text-white shadow-2xl">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/10 rounded-full"></div>

        <div className="relative z-10 flex items-center gap-6">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/30">
            <DocumentPlusIcon className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">
              Enhanced Material Request Creator
            </h1>
            <p className="text-xl text-emerald-100 font-medium">
              Professional MR management with sections, parts, and workflow
              automation
            </p>
            <div className="mt-4 flex items-center gap-4 text-sm text-emerald-100">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>{currentMR.requestNumber}</span>
              </div>
              <div className="w-px h-4 bg-white/30"></div>
              <span>{currentMR.sections.length} sections</span>
              <div className="w-px h-4 bg-white/30"></div>
              <span>${currentMR.budget.estimated.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Workflow Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClockIcon className="w-5 h-5" />
            Workflow Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Badge className={getStatusColor(currentMR.status)}>
                {currentMR.status.toUpperCase()}
              </Badge>
              <span className="text-sm text-gray-500">
                Step {currentMR.workflow.currentStep + 1} of{" "}
                {currentMR.workflow.steps.length}
              </span>
            </div>

            <Progress
              value={
                (currentMR.workflow.currentStep /
                  (currentMR.workflow.steps.length - 1)) *
                100
              }
            />

            <div className="grid grid-cols-1 md:grid-cols-7 gap-2">
              {currentMR.workflow.steps.map((step, index) => (
                <div
                  key={index}
                  className={`p-2 rounded text-xs text-center ${
                    step.status === "completed"
                      ? "bg-green-100 text-green-800"
                      : step.status === "active"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-gray-100 text-gray-600"
                  }`}
                >
                  <div className="font-medium">{step.name}</div>
                  <div className="text-xs mt-1">{step.assignedTo}</div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="create">Create & Edit</TabsTrigger>
          <TabsTrigger value="sections">Sections & Items</TabsTrigger>
          <TabsTrigger value="review">Review & Approve</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="history">History & Templates</TabsTrigger>
        </TabsList>

        {/* Create & Edit Tab */}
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
                  <Label>Request Number</Label>
                  <Input value={currentMR.requestNumber} disabled />
                </div>

                <div>
                  <Label>Title *</Label>
                  <Input
                    value={currentMR.title}
                    onChange={(e) =>
                      setCurrentMR((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    placeholder="e.g., HVAC Components Package A"
                  />
                </div>

                <div>
                  <Label>Priority</Label>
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
                  <Label>Required Date</Label>
                  <Input
                    type="date"
                    value={currentMR.timeline.required}
                    onChange={(e) =>
                      setCurrentMR((prev) => ({
                        ...prev,
                        timeline: {
                          ...prev.timeline,
                          required: e.target.value,
                        },
                      }))
                    }
                  />
                </div>

                <div>
                  <Label>Type</Label>
                  <Select
                    value={currentMR.type}
                    onValueChange={(value) =>
                      setCurrentMR((prev) => ({ ...prev, type: value as any }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="standard">Standard</SelectItem>
                      <SelectItem value="emergency">Emergency</SelectItem>
                      <SelectItem value="change-order">Change Order</SelectItem>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                <div className="bg-emerald-50 p-4 rounded-lg">
                  <div className="text-sm font-medium text-emerald-800 mb-2">
                    Quick Actions
                  </div>
                  <div className="space-y-2">
                    <Button
                      onClick={generateSectionsFromBOM}
                      disabled={isGeneratingFromBOM}
                      className="w-full"
                      variant="outline"
                    >
                      {isGeneratingFromBOM ? (
                        <ClockIcon className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <CloudArrowUpIcon className="w-4 h-4 mr-2" />
                      )}
                      Generate from BOM
                    </Button>

                    <Dialog
                      open={showSectionDialog}
                      onOpenChange={setShowSectionDialog}
                    >
                      <DialogTrigger asChild>
                        <Button className="w-full" variant="outline">
                          <FolderPlusIcon className="w-4 h-4 mr-2" />
                          Add Section
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Add New Section</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label>Section Name *</Label>
                            <Input
                              value={newSection.name}
                              onChange={(e) =>
                                setNewSection((prev) => ({
                                  ...prev,
                                  name: e.target.value,
                                }))
                              }
                              placeholder="e.g., Mechanical Components"
                            />
                          </div>

                          <div>
                            <Label>Category</Label>
                            <Select
                              value={newSection.category}
                              onValueChange={(value) =>
                                setNewSection((prev) => ({
                                  ...prev,
                                  category: value as any,
                                }))
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {sectionCategories.map((cat) => (
                                  <SelectItem key={cat.id} value={cat.id}>
                                    {cat.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label>Priority</Label>
                            <Select
                              value={newSection.priority}
                              onValueChange={(value) =>
                                setNewSection((prev) => ({
                                  ...prev,
                                  priority: value as any,
                                }))
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="critical">
                                  Critical
                                </SelectItem>
                                <SelectItem value="high">High</SelectItem>
                                <SelectItem value="medium">Medium</SelectItem>
                                <SelectItem value="low">Low</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label>Description</Label>
                            <Textarea
                              value={newSection.description}
                              onChange={(e) =>
                                setNewSection((prev) => ({
                                  ...prev,
                                  description: e.target.value,
                                }))
                              }
                              placeholder="Section description..."
                            />
                          </div>

                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              onClick={() => setShowSectionDialog(false)}
                            >
                              Cancel
                            </Button>
                            <Button onClick={addSection}>Add Section</Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="text-sm font-medium text-blue-800 mb-2">
                    Summary
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Sections:</span>
                      <span className="font-semibold">
                        {currentMR.sections.length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Items:</span>
                      <span className="font-semibold">
                        {currentMR.sections.reduce(
                          (sum, section) => sum + section.items.length,
                          0,
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Estimated Cost:</span>
                      <span className="font-semibold text-green-600">
                        ${currentMR.budget.estimated.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Project & Requestor Info */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserGroupIcon className="w-5 h-5" />
                  Project & Requestor Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Project Name</Label>
                    <Input
                      value={currentMR.project.name}
                      onChange={(e) =>
                        setCurrentMR((prev) => ({
                          ...prev,
                          project: { ...prev.project, name: e.target.value },
                        }))
                      }
                    />
                  </div>

                  <div>
                    <Label>Project Code</Label>
                    <Input
                      value={currentMR.project.code}
                      onChange={(e) =>
                        setCurrentMR((prev) => ({
                          ...prev,
                          project: { ...prev.project, code: e.target.value },
                        }))
                      }
                    />
                  </div>

                  <div>
                    <Label>Requestor Name</Label>
                    <Input
                      value={currentMR.requestor.name}
                      onChange={(e) =>
                        setCurrentMR((prev) => ({
                          ...prev,
                          requestor: {
                            ...prev.requestor,
                            name: e.target.value,
                          },
                        }))
                      }
                    />
                  </div>

                  <div>
                    <Label>Department</Label>
                    <Input
                      value={currentMR.requestor.department}
                      onChange={(e) =>
                        setCurrentMR((prev) => ({
                          ...prev,
                          requestor: {
                            ...prev.requestor,
                            department: e.target.value,
                          },
                        }))
                      }
                    />
                  </div>

                  <div>
                    <Label>Email</Label>
                    <Input
                      type="email"
                      value={currentMR.requestor.email}
                      onChange={(e) =>
                        setCurrentMR((prev) => ({
                          ...prev,
                          requestor: {
                            ...prev.requestor,
                            email: e.target.value,
                          },
                        }))
                      }
                    />
                  </div>

                  <div>
                    <Label>Role</Label>
                    <Input
                      value={currentMR.requestor.role}
                      onChange={(e) =>
                        setCurrentMR((prev) => ({
                          ...prev,
                          requestor: {
                            ...prev.requestor,
                            role: e.target.value,
                          },
                        }))
                      }
                    />
                  </div>
                </div>

                <Separator />

                <div>
                  <Label>Budget Information</Label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                    <div>
                      <Label className="text-xs">Allocated Budget</Label>
                      <Input
                        type="number"
                        placeholder="0"
                        value={currentMR.budget.allocated || ""}
                        onChange={(e) =>
                          setCurrentMR((prev) => ({
                            ...prev,
                            budget: {
                              ...prev.budget,
                              allocated: parseFloat(e.target.value) || 0,
                            },
                          }))
                        }
                      />
                    </div>

                    <div>
                      <Label className="text-xs">Estimated Cost</Label>
                      <Input
                        type="number"
                        value={currentMR.budget.estimated}
                        disabled
                      />
                    </div>

                    <div>
                      <Label className="text-xs">Currency</Label>
                      <Select
                        value={currentMR.budget.currency}
                        onValueChange={(value) =>
                          setCurrentMR((prev) => ({
                            ...prev,
                            budget: { ...prev.budget, currency: value },
                          }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="USD">USD</SelectItem>
                          <SelectItem value="EUR">EUR</SelectItem>
                          <SelectItem value="GBP">GBP</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                <div>
                  <Label>Notes</Label>
                  <Textarea
                    value={currentMR.notes}
                    onChange={(e) =>
                      setCurrentMR((prev) => ({
                        ...prev,
                        notes: e.target.value,
                      }))
                    }
                    placeholder="Additional notes or requirements..."
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Sections & Items Tab */}
        <TabsContent value="sections" className="space-y-6">
          {currentMR.sections.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <FolderPlusIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  No Sections Created
                </h3>
                <p className="text-gray-600 mb-4">
                  Start by creating sections to organize your material request
                  items.
                </p>
                <div className="flex justify-center gap-2">
                  <Button
                    onClick={generateSectionsFromBOM}
                    disabled={isGeneratingFromBOM}
                  >
                    {isGeneratingFromBOM ? (
                      <ClockIcon className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <CloudArrowUpIcon className="w-4 h-4 mr-2" />
                    )}
                    Generate from BOM
                  </Button>
                  <Dialog
                    open={showSectionDialog}
                    onOpenChange={setShowSectionDialog}
                  >
                    <DialogTrigger asChild>
                      <Button variant="outline">
                        <FolderPlusIcon className="w-4 h-4 mr-2" />
                        Add Section Manually
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add New Section</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label>Section Name *</Label>
                          <Input
                            value={newSection.name}
                            onChange={(e) =>
                              setNewSection((prev) => ({
                                ...prev,
                                name: e.target.value,
                              }))
                            }
                            placeholder="e.g., Mechanical Components"
                          />
                        </div>

                        <div>
                          <Label>Category</Label>
                          <Select
                            value={newSection.category}
                            onValueChange={(value) =>
                              setNewSection((prev) => ({
                                ...prev,
                                category: value as any,
                              }))
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {sectionCategories.map((cat) => (
                                <SelectItem key={cat.id} value={cat.id}>
                                  {cat.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label>Description</Label>
                          <Textarea
                            value={newSection.description}
                            onChange={(e) =>
                              setNewSection((prev) => ({
                                ...prev,
                                description: e.target.value,
                              }))
                            }
                            placeholder="Section description..."
                          />
                        </div>

                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            onClick={() => setShowSectionDialog(false)}
                          >
                            Cancel
                          </Button>
                          <Button onClick={addSection}>Add Section</Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {currentMR.sections.map((section) => (
                <Card key={section.id} className="overflow-hidden">
                  <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-3 h-3 rounded-full ${
                            section.priority === "critical"
                              ? "bg-red-500"
                              : section.priority === "high"
                                ? "bg-orange-500"
                                : section.priority === "medium"
                                  ? "bg-yellow-500"
                                  : "bg-green-500"
                          }`}
                        ></div>
                        <div>
                          <CardTitle className="text-lg">
                            {section.name}
                          </CardTitle>
                          <p className="text-sm text-gray-600">
                            {section.description}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getPriorityColor(section.priority)}>
                          {section.priority}
                        </Badge>
                        <Badge variant="outline">
                          {
                            sectionCategories.find(
                              (c) => c.id === section.category,
                            )?.name
                          }
                        </Badge>
                        <Badge variant="outline">
                          {section.items.length} items
                        </Badge>
                        <Badge className="bg-green-100 text-green-800">
                          ${section.totalCost.toLocaleString()}
                        </Badge>
                        <div className="flex gap-1">
                          <Dialog
                            open={showItemDialog}
                            onOpenChange={setShowItemDialog}
                          >
                            <DialogTrigger asChild>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setSelectedSection(section.id)}
                              >
                                <PlusIcon className="w-4 h-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>
                                  Add Item to {section.name}
                                </DialogTitle>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div>
                                    <Label>Part Number</Label>
                                    <Input
                                      value={newItem.partNumber}
                                      onChange={(e) =>
                                        setNewItem((prev) => ({
                                          ...prev,
                                          partNumber: e.target.value,
                                        }))
                                      }
                                      placeholder="PN-001"
                                    />
                                  </div>

                                  <div>
                                    <Label>Priority</Label>
                                    <Select
                                      value={newItem.priority}
                                      onValueChange={(value) =>
                                        setNewItem((prev) => ({
                                          ...prev,
                                          priority: value as any,
                                        }))
                                      }
                                    >
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="urgent">
                                          Urgent
                                        </SelectItem>
                                        <SelectItem value="high">
                                          High
                                        </SelectItem>
                                        <SelectItem value="medium">
                                          Medium
                                        </SelectItem>
                                        <SelectItem value="low">Low</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                </div>

                                <div>
                                  <Label>Description *</Label>
                                  <Input
                                    value={newItem.description}
                                    onChange={(e) =>
                                      setNewItem((prev) => ({
                                        ...prev,
                                        description: e.target.value,
                                      }))
                                    }
                                    placeholder="Item description..."
                                  />
                                </div>

                                <div>
                                  <Label>Specification</Label>
                                  <Textarea
                                    value={newItem.specification}
                                    onChange={(e) =>
                                      setNewItem((prev) => ({
                                        ...prev,
                                        specification: e.target.value,
                                      }))
                                    }
                                    placeholder="Technical specifications..."
                                    rows={2}
                                  />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                  <div>
                                    <Label>Quantity</Label>
                                    <Input
                                      type="number"
                                      value={newItem.quantity?.requested}
                                      onChange={(e) =>
                                        setNewItem((prev) => ({
                                          ...prev,
                                          quantity: {
                                            ...prev.quantity!,
                                            requested:
                                              parseInt(e.target.value) || 1,
                                          },
                                        }))
                                      }
                                    />
                                  </div>

                                  <div>
                                    <Label>Unit</Label>
                                    <Select
                                      value={newItem.quantity?.unit}
                                      onValueChange={(value) =>
                                        setNewItem((prev) => ({
                                          ...prev,
                                          quantity: {
                                            ...prev.quantity!,
                                            unit: value,
                                          },
                                        }))
                                      }
                                    >
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="pcs">
                                          Pieces
                                        </SelectItem>
                                        <SelectItem value="m">
                                          Meters
                                        </SelectItem>
                                        <SelectItem value="kg">
                                          Kilograms
                                        </SelectItem>
                                        <SelectItem value="l">
                                          Liters
                                        </SelectItem>
                                        <SelectItem value="set">Set</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>

                                  <div>
                                    <Label>Unit Cost</Label>
                                    <Input
                                      type="number"
                                      value={newItem.cost?.unit}
                                      onChange={(e) =>
                                        setNewItem((prev) => ({
                                          ...prev,
                                          cost: {
                                            ...prev.cost!,
                                            unit:
                                              parseFloat(e.target.value) || 0,
                                          },
                                        }))
                                      }
                                    />
                                  </div>
                                </div>

                                <div>
                                  <Label>Required Date</Label>
                                  <Input
                                    type="date"
                                    value={newItem.delivery?.required}
                                    onChange={(e) =>
                                      setNewItem((prev) => ({
                                        ...prev,
                                        delivery: {
                                          ...prev.delivery!,
                                          required: e.target.value,
                                        },
                                      }))
                                    }
                                  />
                                </div>

                                <div className="flex justify-end gap-2">
                                  <Button
                                    variant="outline"
                                    onClick={() => setShowItemDialog(false)}
                                  >
                                    Cancel
                                  </Button>
                                  <Button
                                    onClick={() => addItemToSection(section.id)}
                                  >
                                    Add Item
                                  </Button>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>

                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => removeSection(section.id)}
                          >
                            <TrashIcon className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="p-0">
                    {section.items.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        No items in this section yet
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-2 text-left text-sm font-medium">
                                Part
                              </th>
                              <th className="px-4 py-2 text-left text-sm font-medium">
                                Description
                              </th>
                              <th className="px-4 py-2 text-center text-sm font-medium">
                                Qty
                              </th>
                              <th className="px-4 py-2 text-center text-sm font-medium">
                                Unit
                              </th>
                              <th className="px-4 py-2 text-right text-sm font-medium">
                                Unit Cost
                              </th>
                              <th className="px-4 py-2 text-right text-sm font-medium">
                                Total
                              </th>
                              <th className="px-4 py-2 text-center text-sm font-medium">
                                Status
                              </th>
                              <th className="px-4 py-2 text-center text-sm font-medium">
                                Actions
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {section.items.map((item) => (
                              <tr key={item.id} className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-sm font-medium">
                                  {item.partNumber}
                                </td>
                                <td className="px-4 py-3">
                                  <div className="text-sm font-medium">
                                    {item.description}
                                  </div>
                                  {item.specification && (
                                    <div className="text-xs text-gray-500 mt-1">
                                      {item.specification}
                                    </div>
                                  )}
                                </td>
                                <td className="px-4 py-3 text-center">
                                  <Input
                                    type="number"
                                    value={item.quantity.requested}
                                    onChange={(e) =>
                                      updateItemQuantity(
                                        section.id,
                                        item.id,
                                        parseInt(e.target.value) || 0,
                                      )
                                    }
                                    className="w-20 text-center"
                                  />
                                </td>
                                <td className="px-4 py-3 text-center text-sm">
                                  {item.quantity.unit}
                                </td>
                                <td className="px-4 py-3 text-right text-sm">
                                  ${item.cost.unit.toLocaleString()}
                                </td>
                                <td className="px-4 py-3 text-right font-semibold text-sm">
                                  ${item.cost.total.toLocaleString()}
                                </td>
                                <td className="px-4 py-3 text-center">
                                  <Badge
                                    className={getStatusColor(item.status)}
                                  >
                                    {item.status}
                                  </Badge>
                                </td>
                                <td className="px-4 py-3 text-center">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                      removeItemFromSection(section.id, item.id)
                                    }
                                  >
                                    <TrashIcon className="w-4 h-4" />
                                  </Button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Review & Approve Tab */}
        <TabsContent value="review" className="space-y-6">
          <Alert>
            <CheckCircleIcon className="w-4 h-4" />
            <AlertDescription>
              Review all sections and items before proceeding with the approval
              workflow.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Request Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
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
                    <span className="text-gray-600">Priority:</span>
                    <Badge className={getPriorityColor(currentMR.priority)}>
                      {currentMR.priority}
                    </Badge>
                  </div>
                  <div>
                    <span className="text-gray-600">Type:</span>
                    <Badge variant="outline">{currentMR.type}</Badge>
                  </div>
                  <div>
                    <span className="text-gray-600">Total Sections:</span>
                    <div className="font-semibold">
                      {currentMR.sections.length}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-600">Total Items:</span>
                    <div className="font-semibold">
                      {currentMR.sections.reduce(
                        (sum, section) => sum + section.items.length,
                        0,
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Financial Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">
                    ${currentMR.budget.estimated.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-600">
                    Total Estimated Cost
                  </div>
                </div>

                <Separator />

                <div className="space-y-2 text-sm">
                  {currentMR.sections.map((section) => (
                    <div key={section.id} className="flex justify-between">
                      <span>{section.name}:</span>
                      <span className="font-semibold">
                        ${section.totalCost.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>

                {currentMR.budget.allocated && (
                  <>
                    <Separator />
                    <div className="flex justify-between text-sm">
                      <span>Budget Utilization:</span>
                      <span
                        className={`font-semibold ${
                          currentMR.budget.estimated >
                          currentMR.budget.allocated
                            ? "text-red-600"
                            : "text-green-600"
                        }`}
                      >
                        {(
                          (currentMR.budget.estimated /
                            currentMR.budget.allocated) *
                          100
                        ).toFixed(1)}
                        %
                      </span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="flex justify-between">
            <div className="flex gap-2">
              <Button variant="outline">
                <PrinterIcon className="w-4 h-4 mr-2" />
                Print
              </Button>
              <Button variant="outline">
                <ArrowDownTrayIcon className="w-4 h-4 mr-2" />
                Export PDF
              </Button>
              <Button variant="outline">
                <DocumentDuplicateIcon className="w-4 h-4 mr-2" />
                Duplicate
              </Button>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setActiveTab("sections")}
              >
                Back to Edit
              </Button>
              <Button
                onClick={advanceWorkflow}
                disabled={!currentMR.title || currentMR.sections.length === 0}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                <PaperAirplaneIcon className="w-4 h-4 mr-2" />
                {currentMR.workflow.currentStep === 0
                  ? "Submit for Review"
                  : currentMR.workflow.currentStep === 1
                    ? "Technical Approval"
                    : currentMR.workflow.currentStep === 2
                      ? "Budget Approval"
                      : "Advance Workflow"}
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {sectionCategories.map((category) => {
              const categoryItems = currentMR.sections.filter(
                (s) => s.category === category.id,
              );
              const totalCost = categoryItems.reduce(
                (sum, section) => sum + section.totalCost,
                0,
              );
              const itemCount = categoryItems.reduce(
                (sum, section) => sum + section.items.length,
                0,
              );

              return (
                <Card key={category.id}>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div
                        className={`w-10 h-10 rounded-lg bg-${category.color}-100 flex items-center justify-center`}
                      >
                        <category.icon
                          className={`w-5 h-5 text-${category.color}-600`}
                        />
                      </div>
                      <div>
                        <h3 className="font-semibold">{category.name}</h3>
                        <p className="text-sm text-gray-600">
                          {categoryItems.length} sections
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Items:</span>
                        <span className="font-semibold">{itemCount}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Cost:</span>
                        <span className="font-semibold text-green-600">
                          ${totalCost.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>% of Total:</span>
                        <span className="font-semibold">
                          {currentMR.budget.estimated > 0
                            ? (
                                (totalCost / currentMR.budget.estimated) *
                                100
                              ).toFixed(1)
                            : "0"}
                          %
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Cost Breakdown by Priority</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {["urgent", "high", "medium", "low"].map((priority) => {
                  const priorityItems = currentMR.sections.flatMap((s) =>
                    s.items.filter((i) => i.priority === priority),
                  );
                  const totalCost = priorityItems.reduce(
                    (sum, item) => sum + item.cost.total,
                    0,
                  );
                  const percentage =
                    currentMR.budget.estimated > 0
                      ? (totalCost / currentMR.budget.estimated) * 100
                      : 0;

                  return (
                    <div key={priority} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <Badge className={getPriorityColor(priority)}>
                          {priority.toUpperCase()}
                        </Badge>
                        <span className="font-semibold">
                          ${totalCost.toLocaleString()}
                        </span>
                      </div>
                      <Progress value={percentage} className="h-2" />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>{priorityItems.length} items</span>
                        <span>{percentage.toFixed(1)}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* History & Templates Tab */}
        <TabsContent value="history" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Material Requests</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    {
                      id: "MR-2024-0012",
                      title: "Electrical Components Package",
                      status: "approved",
                      cost: 45000,
                    },
                    {
                      id: "MR-2024-0011",
                      title: "Mechanical Parts - Phase 1",
                      status: "completed",
                      cost: 78000,
                    },
                    {
                      id: "MR-2024-0010",
                      title: "Emergency Repairs",
                      status: "ordered",
                      cost: 12000,
                    },
                  ].map((mr) => (
                    <div
                      key={mr.id}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div>
                        <div className="font-medium">{mr.id}</div>
                        <div className="text-sm text-gray-600">{mr.title}</div>
                      </div>
                      <div className="text-right">
                        <Badge className={getStatusColor(mr.status)}>
                          {mr.status}
                        </Badge>
                        <div className="text-sm font-semibold">
                          ${mr.cost.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>MR Templates</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    {
                      name: "Standard HVAC Package",
                      sections: 5,
                      items: 45,
                      cost: 125000,
                    },
                    {
                      name: "Electrical Controls",
                      sections: 3,
                      items: 28,
                      cost: 45000,
                    },
                    {
                      name: "Emergency Maintenance",
                      sections: 2,
                      items: 15,
                      cost: 8500,
                    },
                  ].map((template, index) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-medium">{template.name}</div>
                        <Button size="sm" variant="outline">
                          <DocumentDuplicateIcon className="w-4 h-4 mr-1" />
                          Use
                        </Button>
                      </div>
                      <div className="text-sm text-gray-600">
                        {template.sections} sections �� {template.items} items •
                        ${template.cost.toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
