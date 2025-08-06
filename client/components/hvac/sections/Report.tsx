import React, { useState, useMemo } from "react";
import { Block } from "../shared/Block";
import { FormField } from "../shared/FormField";
import { CalculationResults } from "../shared/CalculationResults";
import { useHVAC } from "../../../context/HVACContext";
import {
  DocumentTextIcon,
  PrinterIcon,
  ShareIcon,
  ChartBarIcon,
  ClipboardDocumentListIcon,
  CogIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  BuildingStorefrontIcon,
  DocumentDuplicateIcon,
  FireIcon,
} from "@heroicons/react/24/outline";

interface ReportSection {
  id: string;
  title: string;
  description: string;
  included: boolean;
  required: boolean;
  icon: React.ComponentType<{ className?: string }>;
}

const reportSections: ReportSection[] = [
  {
    id: "executive_summary",
    title: "Executive Summary",
    description: "Project overview, key findings, and recommendations",
    included: true,
    required: true,
    icon: DocumentTextIcon,
  },
  {
    id: "project_details",
    title: "Project Details",
    description: "Building information, design criteria, and specifications",
    included: true,
    required: true,
    icon: ClipboardDocumentListIcon,
  },
  {
    id: "load_calculations",
    title: "Load Calculations",
    description: "Heating/cooling load analysis and calculations",
    included: true,
    required: false,
    icon: ChartBarIcon,
  },
  {
    id: "equipment_selection",
    title: "Equipment Selection",
    description: "Selected equipment specifications and justification",
    included: true,
    required: false,
    icon: CogIcon,
  },
  {
    id: "system_design",
    title: "System Design",
    description: "Ductwork, piping, and distribution system details",
    included: true,
    required: false,
    icon: ShareIcon,
  },
  {
    id: "energy_analysis",
    title: "Energy Analysis",
    description: "Energy consumption estimates and efficiency analysis",
    included: false,
    required: false,
    icon: ChartBarIcon,
  },
  {
    id: "compliance",
    title: "Code Compliance",
    description: "Building code and standard compliance verification",
    included: false,
    required: false,
    icon: CheckCircleIcon,
  },
  {
    id: "maintenance",
    title: "Maintenance Plan",
    description: "Recommended maintenance schedule and procedures",
    included: false,
    required: false,
    icon: CogIcon,
  },
];

interface ReportMetrics {
  completionPercentage: number;
  totalSections: number;
  completedSections: number;
  criticalIssues: number;
  warnings: number;
  recommendations: number;
}

export function Report() {
  const { state } = useHVAC();

  // Report configuration
  const [reportTitle, setReportTitle] = useState<string>(
    "HVAC System Design Report",
  );
  const [clientName, setClientName] = useState<string>("");
  const [projectNumber, setProjectNumber] = useState<string>("");
  const [engineer, setEngineer] = useState<string>("");
  const [reportDate, setReportDate] = useState<string>(
    new Date().toISOString().split("T")[0],
  );
  const [includeSections, setIncludeSections] = useState<
    Record<string, boolean>
  >(
    reportSections.reduce(
      (acc, section) => ({
        ...acc,
        [section.id]: section.included,
      }),
      {},
    ),
  );

  // Report format options
  const [reportFormat, setReportFormat] = useState<
    "professional" | "detailed" | "summary"
  >("professional");
  const [includeCalculations, setIncludeCalculations] = useState<boolean>(true);
  const [includeCharts, setIncludeCharts] = useState<boolean>(true);
  const [includeRecommendations, setIncludeRecommendations] =
    useState<boolean>(true);

  // Generate report preview
  const [showPreview, setShowPreview] = useState<boolean>(false);

  // Calculate project metrics
  const projectMetrics = useMemo((): ReportMetrics => {
    const totalSections = 17; // Total HVAC sections
    let completedSections = 0;
    let criticalIssues = 0;
    let warnings = 0;
    let recommendations = 0;

    // Check building dimensions completion
    if (
      state.buildingDimensions.length &&
      state.buildingDimensions.width &&
      state.buildingDimensions.height
    ) {
      completedSections++;
    } else {
      criticalIssues++;
    }

    // Check load estimation
    if (
      state.loadEstimation.heatingLoad > 0 ||
      state.loadEstimation.coolingLoad > 0
    ) {
      completedSections++;
    } else {
      warnings++;
    }

    // Check project data
    if (state.projectData.projectName || state.projectData.location) {
      completedSections++;
    }

    // Check AC blocks
    if (state.acBlocks.length > 0) {
      completedSections++;
      if (state.acBlocks.some((block) => !block.isCompleted)) {
        warnings++;
      }
    } else {
      warnings++;
    }

    // Add some general recommendations
    recommendations = 3; // Base recommendations

    // Calculate completion percentage
    const completionPercentage = (completedSections / totalSections) * 100;

    return {
      completionPercentage,
      totalSections,
      completedSections,
      criticalIssues,
      warnings,
      recommendations,
    };
  }, [state]);

  // Generate executive summary
  const generateExecutiveSummary = (): string[] => {
    const summary = [];

    if (state.projectData.projectName) {
      summary.push(
        `This report presents the HVAC system design for ${state.projectData.projectName}.`,
      );
    }

    if (state.buildingDimensions.length && state.buildingDimensions.width) {
      const area = (
        state.buildingDimensions.length * state.buildingDimensions.width
      ).toFixed(0);
      summary.push(`The building has a total floor area of ${area} m².`);
    }

    if (state.loadEstimation.coolingLoad > 0) {
      summary.push(
        `The calculated cooling load is ${state.loadEstimation.coolingLoad.toFixed(1)} kW.`,
      );
    }

    if (state.loadEstimation.heatingLoad > 0) {
      summary.push(
        `The calculated heating load is ${state.loadEstimation.heatingLoad.toFixed(1)} kW.`,
      );
    }

    if (state.acBlocks.length > 0) {
      summary.push(
        `The design includes ${state.acBlocks.length} air conditioning blocks.`,
      );
    }

    summary.push(
      `Project completion status: ${projectMetrics.completionPercentage.toFixed(0)}%.`,
    );

    if (projectMetrics.criticalIssues > 0) {
      summary.push(
        `Note: ${projectMetrics.criticalIssues} critical issues require attention before finalization.`,
      );
    }

    return summary;
  };

  // Generate detailed project data
  const generateProjectData = () => {
    return {
      projectInfo: {
        name: state.projectData.projectName || "Unnamed Project",
        location: state.projectData.location || "Not specified",
        description: state.projectData.description || "No description provided",
        client: clientName || "Not specified",
        engineer: engineer || "Not specified",
        date: reportDate,
      },
      buildingData: {
        length: state.buildingDimensions.length || 0,
        width: state.buildingDimensions.width || 0,
        height: state.buildingDimensions.height || 0,
        area:
          (state.buildingDimensions.length || 0) *
          (state.buildingDimensions.width || 0),
        volume:
          (state.buildingDimensions.length || 0) *
          (state.buildingDimensions.width || 0) *
          (state.buildingDimensions.height || 0),
      },
      loadData: {
        coolingLoad: state.loadEstimation.coolingLoad || 0,
        heatingLoad: state.loadEstimation.heatingLoad || 0,
        ventilationLoad: state.loadEstimation.ventilationLoad || 0,
        internalGains: state.loadEstimation.internalGains || 0,
      },
      systemData: {
        acBlocks: state.acBlocks.length,
        completedBlocks: state.acBlocks.filter((block) => block.isCompleted)
          .length,
        supplyDuct: state.supplyDuct,
        returnDuct: state.returnDuct,
      },
    };
  };

  const projectData = generateProjectData();
  const executiveSummary = generateExecutiveSummary();

  // Handle section inclusion toggle
  const toggleSection = (sectionId: string) => {
    const section = reportSections.find((s) => s.id === sectionId);
    if (section && !section.required) {
      setIncludeSections((prev) => ({
        ...prev,
        [sectionId]: !prev[sectionId],
      }));
    }
  };

  // Generate report content
  const generateReportContent = () => {
    const content = {
      header: {
        title: reportTitle,
        projectNumber: projectNumber || "No Project Number",
        client: clientName || "No Client Specified",
        engineer: engineer || "No Engineer Specified",
        date: reportDate,
      },
      executiveSummary: includeSections.executive_summary
        ? executiveSummary
        : [],
      projectDetails: includeSections.project_details ? projectData : null,
      sections: reportSections.filter((section) => includeSections[section.id]),
      metrics: projectMetrics,
      recommendations: includeRecommendations ? generateRecommendations() : [],
    };

    return content;
  };

  // Generate recommendations
  const generateRecommendations = (): string[] => {
    const recommendations = [];

    if (projectMetrics.completionPercentage < 70) {
      recommendations.push(
        "Complete all required design sections for a comprehensive analysis.",
      );
    }

    if (state.loadEstimation.coolingLoad === 0) {
      recommendations.push(
        "Perform detailed load calculations to ensure proper equipment sizing.",
      );
    }

    if (state.acBlocks.length === 0) {
      recommendations.push(
        "Define air conditioning blocks for proper system layout.",
      );
    }

    if (!state.buildingDimensions.length || !state.buildingDimensions.width) {
      recommendations.push(
        "Specify accurate building dimensions for proper system design.",
      );
    }

    recommendations.push(
      "Consider energy-efficient equipment selection for long-term operational savings.",
    );
    recommendations.push(
      "Plan for regular maintenance schedules to ensure optimal system performance.",
    );
    recommendations.push(
      "Verify all local building codes and standards compliance.",
    );

    return recommendations;
  };

  // Export functionality (simplified for demo)
  const exportReport = (format: "pdf" | "word" | "excel") => {
    const content = generateReportContent();

    // In a real application, this would generate actual files
    const blob = new Blob([JSON.stringify(content, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `hvac-report-${Date.now()}.${format === "excel" ? "json" : format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-red-500 pb-4">
        Professional Report Generation
      </h2>

      {/* Textile Factory Designs Overview */}
      {state.savedDesigns.length > 0 && (
        <Block title="Textile Factory AC Designs" defaultExpanded gradient="from-indigo-50 to-purple-50">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 rounded-xl text-white mb-6">
            <div className="flex items-center gap-4 mb-4">
              <BuildingStorefrontIcon className="w-8 h-8" />
              <div>
                <h3 className="text-xl font-bold">Textile Factory Climate Control System</h3>
                <p className="text-indigo-100">Complete saloon design analysis and equipment specification</p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <div className="bg-white/10 rounded-lg p-3">
                <div className="text-2xl font-bold">{state.savedDesigns.length}</div>
                <div className="text-sm text-indigo-200">Saved Designs</div>
              </div>
              <div className="bg-white/10 rounded-lg p-3">
                <div className="text-2xl font-bold">
                  {state.savedDesigns.reduce((sum, d) => sum + d.summary.totalArea, 0).toFixed(0)} m²
                </div>
                <div className="text-sm text-indigo-200">Total Area</div>
              </div>
              <div className="bg-white/10 rounded-lg p-3">
                <div className="text-2xl font-bold">
                  {state.savedDesigns.reduce((sum, d) => sum + d.summary.totalCapacity, 0).toFixed(0)} kW
                </div>
                <div className="text-sm text-indigo-200">Total Capacity</div>
              </div>
              <div className="bg-white/10 rounded-lg p-3">
                <div className="text-2xl font-bold">
                  ${state.savedDesigns.reduce((sum, d) => sum + d.summary.estimatedCost, 0).toLocaleString()}
                </div>
                <div className="text-sm text-indigo-200">Total Investment</div>
              </div>
            </div>
          </div>

          <div className="grid gap-4">
            <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <DocumentDuplicateIcon className="w-5 h-5" />
              Individual Design Reports
            </h4>

            {state.savedDesigns.map((design) => (
              <div key={design.id} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h5 className="text-lg font-semibold text-gray-900">{design.name}</h5>
                    <p className="text-sm text-gray-600">
                      Created: {new Date(design.createdAt).toLocaleDateString()} •
                      Last Modified: {new Date(design.lastModified).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => exportReport('pdf')}
                      className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition-colors flex items-center gap-1"
                    >
                      <DocumentTextIcon className="w-4 h-4" />
                      PDF Report
                    </button>
                    <button
                      onClick={() => dispatch({ type: "LOAD_DESIGN", payload: design.id })}
                      className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
                    >
                      View Design
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                  <div>
                    <div className="text-gray-600">Floor Area</div>
                    <div className="font-semibold">{design.summary.totalArea.toFixed(0)} m²</div>
                  </div>
                  <div>
                    <div className="text-gray-600">Cooling Capacity</div>
                    <div className="font-semibold">{design.summary.totalCapacity.toFixed(0)} kW</div>
                  </div>
                  <div>
                    <div className="text-gray-600">Equipment Count</div>
                    <div className="font-semibold">{design.summary.equipmentCount} units</div>
                  </div>
                  <div>
                    <div className="text-gray-600">Estimated Cost</div>
                    <div className="font-semibold">${design.summary.estimatedCost.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-gray-600">System Type</div>
                    <div className="font-semibold">Textile Factory</div>
                  </div>
                </div>

                {/* Design Summary */}
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <h6 className="font-medium text-gray-900 mb-2">Design Summary</h6>
                  <div className="text-sm text-gray-700 space-y-1">
                    <p>• Building dimensions: {design.buildingDimensions.length || 'N/A'}m × {design.buildingDimensions.width || 'N/A'}m × {design.buildingDimensions.height || 'N/A'}m</p>
                    <p>• AC blocks configured: {design.acBlocks.length} zones</p>
                    <p>• Supply duct: {design.supplyDuct.shape} - {design.supplyDuct.height}m × {design.supplyDuct.width}m</p>
                    <p>• Return duct: {design.returnDuct.shape} - {design.returnDuct.height}m × {design.returnDuct.width}m</p>
                    {design.projectData.description && (
                      <p>• Description: {design.projectData.description}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Combined Report Generation */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-xl border border-green-200">
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <ChartBarIcon className="w-5 h-5 text-green-600" />
                Combined Textile Factory Report
              </h4>
              <p className="text-gray-700 mb-4">
                Generate a comprehensive report covering all textile factory AC designs with consolidated analysis,
                equipment specifications, and total project overview.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => exportReport('pdf')}
                  className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                >
                  <DocumentTextIcon className="w-5 h-5" />
                  Combined PDF Report
                </button>
                <button
                  onClick={() => exportReport('excel')}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                >
                  <ChartBarIcon className="w-5 h-5" />
                  Equipment Schedule
                </button>
                <button
                  onClick={() => exportReport('word')}
                  className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
                >
                  <DocumentTextIcon className="w-5 h-5" />
                  Technical Specifications
                </button>
              </div>
            </div>
          </div>
        </Block>
      )}

      {/* Project Metrics Overview */}
      <Block
        title="Project Status Overview"
        defaultExpanded
        gradient="from-blue-50 to-indigo-50"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="text-center p-4 bg-white rounded-lg border">
            <div className="text-3xl font-bold text-blue-600">
              {projectMetrics.completionPercentage.toFixed(0)}%
            </div>
            <div className="text-sm text-gray-600">Project Completion</div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div
                className="bg-blue-600 h-2 rounded-full"
                style={{ width: `${projectMetrics.completionPercentage}%` }}
              ></div>
            </div>
          </div>

          <div className="text-center p-4 bg-white rounded-lg border">
            <div className="text-3xl font-bold text-green-600">
              {projectMetrics.completedSections}
            </div>
            <div className="text-sm text-gray-600">
              of {projectMetrics.totalSections} Sections
            </div>
            <CheckCircleIcon className="h-6 w-6 text-green-500 mx-auto mt-2" />
          </div>

          <div className="text-center p-4 bg-white rounded-lg border">
            <div className="text-3xl font-bold text-red-600">
              {projectMetrics.criticalIssues}
            </div>
            <div className="text-sm text-gray-600">Critical Issues</div>
            <ExclamationTriangleIcon className="h-6 w-6 text-red-500 mx-auto mt-2" />
          </div>

          <div className="text-center p-4 bg-white rounded-lg border">
            <div className="text-3xl font-bold text-yellow-600">
              {projectMetrics.warnings}
            </div>
            <div className="text-sm text-gray-600">Warnings</div>
            <ExclamationTriangleIcon className="h-6 w-6 text-yellow-500 mx-auto mt-2" />
          </div>
        </div>
      </Block>

      {/* Report Configuration */}
      <Block
        title="Report Configuration"
        defaultExpanded
        gradient="from-green-50 to-teal-50"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="space-y-4">
            <FormField
              label="Report Title"
              type="text"
              value={reportTitle}
              onChange={setReportTitle}
              placeholder="Enter report title"
            />

            <FormField
              label="Client Name"
              type="text"
              value={clientName}
              onChange={setClientName}
              placeholder="Enter client name"
            />

            <FormField
              label="Project Number"
              type="text"
              value={projectNumber}
              onChange={setProjectNumber}
              placeholder="Enter project number"
            />
          </div>

          <div className="space-y-4">
            <FormField
              label="Engineer Name"
              type="text"
              value={engineer}
              onChange={setEngineer}
              placeholder="Enter engineer name"
            />

            <FormField
              label="Report Date"
              type="date"
              value={reportDate}
              onChange={setReportDate}
            />

            <FormField
              label="Report Format"
              type="select"
              value={reportFormat}
              onChange={(value) =>
                setReportFormat(
                  value as "professional" | "detailed" | "summary",
                )
              }
              options={[
                { value: "professional", label: "Professional (Standard)" },
                { value: "detailed", label: "Detailed (Comprehensive)" },
                { value: "summary", label: "Summary (Executive)" },
              ]}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center space-x-3">
            <input
              type="checkbox"
              id="includeCalculations"
              checked={includeCalculations}
              onChange={(e) => setIncludeCalculations(e.target.checked)}
              className="rounded"
            />
            <label
              htmlFor="includeCalculations"
              className="text-sm font-medium"
            >
              Include Detailed Calculations
            </label>
          </div>

          <div className="flex items-center space-x-3">
            <input
              type="checkbox"
              id="includeCharts"
              checked={includeCharts}
              onChange={(e) => setIncludeCharts(e.target.checked)}
              className="rounded"
            />
            <label htmlFor="includeCharts" className="text-sm font-medium">
              Include Charts & Diagrams
            </label>
          </div>

          <div className="flex items-center space-x-3">
            <input
              type="checkbox"
              id="includeRecommendations"
              checked={includeRecommendations}
              onChange={(e) => setIncludeRecommendations(e.target.checked)}
              className="rounded"
            />
            <label
              htmlFor="includeRecommendations"
              className="text-sm font-medium"
            >
              Include Recommendations
            </label>
          </div>
        </div>
      </Block>

      {/* Section Selection */}
      <Block title="Report Sections" gradient="from-yellow-50 to-orange-50">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reportSections.map((section) => {
            const IconComponent = section.icon;
            return (
              <div
                key={section.id}
                className={`p-4 border rounded-lg cursor-pointer transition-all ${
                  includeSections[section.id]
                    ? "border-orange-500 bg-orange-50"
                    : "border-gray-200 hover:border-gray-300"
                } ${section.required ? "opacity-75" : ""}`}
                onClick={() => toggleSection(section.id)}
              >
                <div className="flex items-start space-x-3">
                  <IconComponent className="h-6 w-6 text-orange-600 mt-1" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-gray-900">
                        {section.title}
                      </h4>
                      <div className="flex items-center space-x-2">
                        {section.required && (
                          <span className="text-xs text-red-600 font-medium">
                            Required
                          </span>
                        )}
                        <input
                          type="checkbox"
                          checked={includeSections[section.id]}
                          onChange={() => toggleSection(section.id)}
                          disabled={section.required}
                          className="rounded"
                        />
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      {section.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Block>

      {/* Report Preview */}
      <Block title="Report Preview" gradient="from-purple-50 to-pink-50">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="bg-purple-600 text-white px-6 py-2 rounded hover:bg-purple-700 transition-colors flex items-center space-x-2"
            >
              <DocumentTextIcon className="h-5 w-5" />
              <span>{showPreview ? "Hide Preview" : "Show Preview"}</span>
            </button>

            <div className="flex space-x-2">
              <button
                onClick={() => exportReport("pdf")}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors flex items-center space-x-2"
              >
                <PrinterIcon className="h-4 w-4" />
                <span>PDF</span>
              </button>

              <button
                onClick={() => exportReport("word")}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors flex items-center space-x-2"
              >
                <DocumentTextIcon className="h-4 w-4" />
                <span>Word</span>
              </button>

              <button
                onClick={() => exportReport("excel")}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors flex items-center space-x-2"
              >
                <ChartBarIcon className="h-4 w-4" />
                <span>Excel</span>
              </button>
            </div>
          </div>

          {showPreview && (
            <div className="bg-white border rounded-lg p-6 max-h-96 overflow-y-auto">
              <div className="text-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900">
                  {reportTitle}
                </h1>
                <p className="text-gray-600">
                  Project: {projectNumber || "No Project Number"}
                </p>
                <p className="text-gray-600">
                  Client: {clientName || "No Client Specified"}
                </p>
                <p className="text-gray-600">
                  Engineer: {engineer || "No Engineer Specified"}
                </p>
                <p className="text-gray-600">Date: {reportDate}</p>
              </div>

              {includeSections.executive_summary && (
                <div className="mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">
                    Executive Summary
                  </h2>
                  <div className="space-y-2">
                    {executiveSummary.map((sentence, index) => (
                      <p key={index} className="text-gray-700">
                        {sentence}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {includeSections.project_details && (
                <div className="mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">
                    Project Details
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h3 className="font-medium text-gray-900 mb-2">
                        Building Information
                      </h3>
                      <CalculationResults
                        results={[
                          {
                            label: "Length",
                            value: projectData.buildingData.length,
                            unit: "m",
                          },
                          {
                            label: "Width",
                            value: projectData.buildingData.width,
                            unit: "m",
                          },
                          {
                            label: "Height",
                            value: projectData.buildingData.height,
                            unit: "m",
                          },
                          {
                            label: "Floor Area",
                            value: projectData.buildingData.area.toFixed(0),
                            unit: "m²",
                          },
                        ]}
                      />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900 mb-2">
                        Load Summary
                      </h3>
                      <CalculationResults
                        results={[
                          {
                            label: "Cooling Load",
                            value: projectData.loadData.coolingLoad.toFixed(1),
                            unit: "kW",
                          },
                          {
                            label: "Heating Load",
                            value: projectData.loadData.heatingLoad.toFixed(1),
                            unit: "kW",
                          },
                          {
                            label: "Ventilation Load",
                            value:
                              projectData.loadData.ventilationLoad.toFixed(1),
                            unit: "kW",
                          },
                          {
                            label: "AC Blocks",
                            value: projectData.systemData.acBlocks.toString(),
                          },
                        ]}
                      />
                    </div>
                  </div>
                </div>
              )}

              {includeRecommendations && (
                <div className="mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">
                    Recommendations
                  </h2>
                  <ul className="list-disc list-inside space-y-1 text-gray-700">
                    {generateRecommendations().map((rec, index) => (
                      <li key={index}>{rec}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </Block>

      {/* Report Summary */}
      <Block title="Report Summary" gradient="from-gray-50 to-blue-50">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {Object.values(includeSections).filter(Boolean).length}
            </div>
            <div className="text-sm text-gray-600">Included Sections</div>
          </div>

          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {Math.ceil(
                Object.values(includeSections).filter(Boolean).length * 1.5,
              )}
            </div>
            <div className="text-sm text-gray-600">Estimated Pages</div>
          </div>

          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {projectMetrics.recommendations}
            </div>
            <div className="text-sm text-gray-600">Recommendations</div>
          </div>
        </div>
      </Block>
    </div>
  );
}
