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
import { Separator } from "../ui/separator";
import {
  FileText,
  Download,
  Eye,
  Settings,
  Printer,
  BarChart3,
  Calculator,
  Zap,
  DollarSign,
  Building,
  Thermometer,
  FileSpreadsheet,
  ClipboardList,
  Image,
  RefreshCw,
  Check,
} from "lucide-react";
import { useHVAC } from "../../context/HVACContext";
import {
  ReportConfig,
  ReportGenerator as ReportGeneratorClass,
  generateQuickReport,
  generateDetailedReport,
} from "../../lib/reportGenerator";
import { cn } from "../../lib/utils";

interface ReportGeneratorProps {
  trigger?: React.ReactNode;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  sections: string[];
  estimatedPages: number;
  generationTime: string;
}

export function ReportGenerator({
  trigger,
  isOpen,
  onOpenChange,
}: ReportGeneratorProps) {
  const { state } = useHVAC();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [generatedReport, setGeneratedReport] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [activeTab, setActiveTab] = useState("quick");
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Report configuration state
  const [reportConfig, setReportConfig] = useState<ReportConfig>({
    title: `HVAC System Report - ${state.projectData.name || "Untitled Project"}`,
    subtitle: "Technical Analysis and Specifications",
    author: "HVAC Engineer",
    company: "Engineering Consultants",
    date: new Date().toLocaleDateString(),
    includeCalculations: true,
    includeDrawings: true,
    includeSpecifications: true,
    includeEquipmentList: true,
    includeCostAnalysis: true,
    includeEnergyAnalysis: true,
    includePsychrometricData: true,
    format: "html",
    template: "professional",
  });

  const reportTemplates: ReportTemplate[] = [
    {
      id: "quick-summary",
      name: "Quick Summary",
      description: "Essential project information and basic calculations",
      icon: FileText,
      sections: ["Executive Summary", "Project Info", "Equipment List"],
      estimatedPages: 3,
      generationTime: "30 seconds",
    },
    {
      id: "technical-report",
      name: "Technical Report",
      description:
        "Comprehensive technical analysis with detailed calculations",
      icon: Calculator,
      sections: ["All Sections", "Detailed Calculations", "Specifications"],
      estimatedPages: 15,
      generationTime: "2 minutes",
    },
    {
      id: "cost-analysis",
      name: "Cost Analysis",
      description: "Focus on financial aspects and cost breakdowns",
      icon: DollarSign,
      sections: ["Cost Analysis", "Equipment List", "ROI Analysis"],
      estimatedPages: 8,
      generationTime: "1 minute",
    },
    {
      id: "energy-report",
      name: "Energy Analysis",
      description: "Energy consumption and efficiency analysis",
      icon: Zap,
      sections: [
        "Energy Analysis",
        "Efficiency Metrics",
        "Environmental Impact",
      ],
      estimatedPages: 10,
      generationTime: "1.5 minutes",
    },
    {
      id: "compliance-report",
      name: "Compliance Report",
      description: "Standards compliance and regulatory requirements",
      icon: ClipboardList,
      sections: ["Standards Compliance", "Code Requirements", "Certifications"],
      estimatedPages: 6,
      generationTime: "45 seconds",
    },
    {
      id: "presentation",
      name: "Executive Presentation",
      description: "High-level overview for stakeholders and decision makers",
      icon: BarChart3,
      sections: ["Executive Summary", "Key Metrics", "Visual Charts"],
      estimatedPages: 12,
      generationTime: "1 minute",
    },
  ];

  const handleGenerateReport = async (templateId?: string) => {
    setIsGenerating(true);
    setGenerationProgress(0);

    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setGenerationProgress((prev) => Math.min(prev + 10, 90));
      }, 200);

      let reportHTML: string;

      if (templateId === "quick-summary") {
        reportHTML = await generateQuickReport(state);
      } else {
        const customConfig = {
          ...reportConfig,
          template: (templateId as any) || reportConfig.template,
        };
        reportHTML = await generateDetailedReport(state, customConfig);
      }

      clearInterval(progressInterval);
      setGenerationProgress(100);

      setGeneratedReport(reportHTML);
      setPreviewMode(true);

      // Load report into iframe
      setTimeout(() => {
        if (iframeRef.current) {
          const iframe = iframeRef.current;
          const doc = iframe.contentDocument || iframe.contentWindow?.document;
          if (doc) {
            doc.open();
            doc.write(reportHTML);
            doc.close();
          }
        }
      }, 100);
    } catch (error) {
      console.error("Failed to generate report:", error);
    } finally {
      setIsGenerating(false);
      setTimeout(() => setGenerationProgress(0), 1000);
    }
  };

  const handleDownloadReport = () => {
    if (!generatedReport) return;

    const blob = new Blob([generatedReport], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `hvac-report-${Date.now()}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrintReport = () => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.print();
    }
  };

  const ReportTemplateCard = ({ template }: { template: ReportTemplate }) => {
    const IconComponent = template.icon;

    return (
      <Card className="transition-all duration-200 hover:shadow-md cursor-pointer">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <IconComponent className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <CardTitle className="text-lg">{template.name}</CardTitle>
              <p className="text-sm text-gray-600">{template.description}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Estimated pages:</span>
            <Badge variant="outline">{template.estimatedPages}</Badge>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Generation time:</span>
            <span className="font-medium">{template.generationTime}</span>
          </div>
          <div className="space-y-1">
            <span className="text-sm font-medium text-gray-700">Includes:</span>
            <div className="flex flex-wrap gap-1">
              {template.sections.slice(0, 3).map((section) => (
                <Badge key={section} variant="secondary" className="text-xs">
                  {section}
                </Badge>
              ))}
              {template.sections.length > 3 && (
                <Badge variant="secondary" className="text-xs">
                  +{template.sections.length - 3} more
                </Badge>
              )}
            </div>
          </div>
          <Button
            onClick={() => handleGenerateReport(template.id)}
            className="w-full"
            disabled={isGenerating}
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <FileText className="w-4 h-4 mr-2" />
                Generate Report
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Generate Report
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-6xl h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Report Generator
          </DialogTitle>
        </DialogHeader>

        {!previewMode ? (
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="flex-1 flex flex-col"
          >
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="quick">Quick Reports</TabsTrigger>
              <TabsTrigger value="custom">Custom Report</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>

            <TabsContent value="quick" className="flex-1">
              <div className="space-y-4">
                <div className="text-center py-4">
                  <h3 className="text-lg font-semibold mb-2">
                    Choose a Report Template
                  </h3>
                  <p className="text-gray-600">
                    Select a pre-configured report template to quickly generate
                    professional documentation
                  </p>
                </div>

                {isGenerating && (
                  <Card className="mb-4">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <RefreshCw className="w-5 h-5 animate-spin text-blue-600" />
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium">
                              Generating Report...
                            </span>
                            <span className="text-sm text-gray-600">
                              {generationProgress}%
                            </span>
                          </div>
                          <Progress
                            value={generationProgress}
                            className="h-2"
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {reportTemplates.map((template) => (
                    <ReportTemplateCard key={template.id} template={template} />
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="custom" className="flex-1">
              <ScrollArea className="h-full">
                <div className="space-y-6 p-4">
                  <div>
                    <h3 className="text-lg font-semibold mb-4">
                      Custom Report Configuration
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="reportTitle">Report Title</Label>
                        <Input
                          id="reportTitle"
                          value={reportConfig.title}
                          onChange={(e) =>
                            setReportConfig((prev) => ({
                              ...prev,
                              title: e.target.value,
                            }))
                          }
                          placeholder="Enter report title"
                        />
                      </div>
                      <div>
                        <Label htmlFor="reportSubtitle">Subtitle</Label>
                        <Input
                          id="reportSubtitle"
                          value={reportConfig.subtitle}
                          onChange={(e) =>
                            setReportConfig((prev) => ({
                              ...prev,
                              subtitle: e.target.value,
                            }))
                          }
                          placeholder="Enter subtitle"
                        />
                      </div>
                      <div>
                        <Label htmlFor="author">Author</Label>
                        <Input
                          id="author"
                          value={reportConfig.author}
                          onChange={(e) =>
                            setReportConfig((prev) => ({
                              ...prev,
                              author: e.target.value,
                            }))
                          }
                          placeholder="Enter author name"
                        />
                      </div>
                      <div>
                        <Label htmlFor="company">Company</Label>
                        <Input
                          id="company"
                          value={reportConfig.company}
                          onChange={(e) =>
                            setReportConfig((prev) => ({
                              ...prev,
                              company: e.target.value,
                            }))
                          }
                          placeholder="Enter company name"
                        />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h4 className="font-semibold mb-3">Report Sections</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {[
                        {
                          key: "includeCalculations",
                          label: "Load Calculations",
                          icon: Calculator,
                        },
                        {
                          key: "includeSpecifications",
                          label: "Equipment Specifications",
                          icon: Settings,
                        },
                        {
                          key: "includeDrawings",
                          label: "Technical Drawings",
                          icon: Image,
                        },
                        {
                          key: "includeEquipmentList",
                          label: "Equipment List",
                          icon: ClipboardList,
                        },
                        {
                          key: "includeCostAnalysis",
                          label: "Cost Analysis",
                          icon: DollarSign,
                        },
                        {
                          key: "includeEnergyAnalysis",
                          label: "Energy Analysis",
                          icon: Zap,
                        },
                        {
                          key: "includePsychrometricData",
                          label: "Psychrometric Data",
                          icon: Thermometer,
                        },
                      ].map(({ key, label, icon: IconComponent }) => (
                        <div key={key} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id={key}
                            checked={
                              reportConfig[key as keyof ReportConfig] as boolean
                            }
                            onChange={(e) =>
                              setReportConfig((prev) => ({
                                ...prev,
                                [key]: e.target.checked,
                              }))
                            }
                            className="rounded"
                          />
                          <IconComponent className="w-4 h-4 text-gray-600" />
                          <Label htmlFor={key} className="text-sm font-normal">
                            {label}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h4 className="font-semibold mb-3">Output Format</h4>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { value: "html", label: "HTML", icon: "🌐" },
                        { value: "pdf", label: "PDF", icon: "📄" },
                        { value: "docx", label: "Word", icon: "📝" },
                      ].map((format) => (
                        <Card
                          key={format.value}
                          className={cn(
                            "cursor-pointer transition-all",
                            reportConfig.format === format.value &&
                              "ring-2 ring-blue-500",
                          )}
                          onClick={() =>
                            setReportConfig((prev) => ({
                              ...prev,
                              format: format.value as any,
                            }))
                          }
                        >
                          <CardContent className="p-3 text-center">
                            <div className="text-2xl mb-1">{format.icon}</div>
                            <div className="text-sm font-medium">
                              {format.label}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4">
                    <Button
                      onClick={() => handleGenerateReport()}
                      className="w-full"
                      disabled={isGenerating}
                    >
                      {isGenerating ? (
                        <>
                          <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                          Generating Custom Report...
                        </>
                      ) : (
                        <>
                          <FileText className="w-4 h-4 mr-2" />
                          Generate Custom Report
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="settings" className="flex-1">
              <div className="space-y-6 p-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Project Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Project Name:</span>
                        <p>{state.projectData.name || "N/A"}</p>
                      </div>
                      <div>
                        <span className="font-medium">Client:</span>
                        <p>{state.projectData.client || "N/A"}</p>
                      </div>
                      <div>
                        <span className="font-medium">Building Area:</span>
                        <p>
                          {(
                            (parseFloat(state.buildingDimensions.length) || 0) *
                            (parseFloat(state.buildingDimensions.width) || 0)
                          ).toFixed(0)}{" "}
                          m²
                        </p>
                      </div>
                      <div>
                        <span className="font-medium">Equipment Count:</span>
                        <p>{state.selectedEquipment.length}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Report Statistics</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">
                          {state.selectedEquipment.length}
                        </div>
                        <div className="text-sm text-gray-600">
                          Equipment Items
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                          {state.acBlocks.reduce(
                            (sum, block) => sum + block.spaces.length,
                            0,
                          )}
                        </div>
                        <div className="text-sm text-gray-600">Spaces</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">
                          $
                          {state.selectedEquipment
                            .reduce((sum, eq) => sum + eq.totalPrice, 0)
                            .toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-600">Total Cost</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        ) : (
          // Preview Mode
          <div className="flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Report Preview</h3>
              <div className="flex items-center gap-2">
                <Button onClick={handlePrintReport} variant="outline" size="sm">
                  <Printer className="w-4 h-4 mr-2" />
                  Print
                </Button>
                <Button
                  onClick={handleDownloadReport}
                  variant="outline"
                  size="sm"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
                <Button
                  onClick={() => setPreviewMode(false)}
                  variant="outline"
                  size="sm"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  Back to Generator
                </Button>
              </div>
            </div>

            <div className="flex-1 border rounded-lg overflow-hidden">
              <iframe
                ref={iframeRef}
                className="w-full h-full"
                title="Report Preview"
              />
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// Compact report generator for toolbar
export function ReportGeneratorToolbar() {
  const [showReportGenerator, setShowReportGenerator] = useState(false);
  const { state } = useHVAC();

  const handleQuickReport = async () => {
    try {
      const reportHTML = await generateQuickReport(state);
      const blob = new Blob([reportHTML], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `hvac-quick-report-${Date.now()}.html`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to generate quick report:", error);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        size="sm"
        onClick={handleQuickReport}
        variant="outline"
        title="Quick Report"
      >
        <FileText className="w-3 h-3" />
      </Button>

      <ReportGenerator
        trigger={
          <Button size="sm" variant="outline" title="Report Generator">
            <BarChart3 className="w-3 h-3" />
          </Button>
        }
        isOpen={showReportGenerator}
        onOpenChange={setShowReportGenerator}
      />
    </div>
  );
}
