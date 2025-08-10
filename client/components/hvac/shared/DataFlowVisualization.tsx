import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ArrowRight,
  Building2,
  Calculator,
  Wind,
  Cog,
  FileText,
  ClipboardList,
  Database,
  CheckCircle,
  AlertTriangle,
  Clock,
} from "lucide-react";
import { useDataFlowIntegration } from "@/hooks/useDataFlowIntegration";
import { useSystemIntegration } from "@/hooks/useSystemIntegration";

export function DataFlowVisualization() {
  const [dataFlowState] = useDataFlowIntegration();
  const [systemState] = useSystemIntegration();

  const flowSteps = [
    {
      id: "building",
      name: "Building Dimensions",
      icon: Building2,
      status: "completed",
      description: "Building layout and dimensions",
      outputs: ["Total area", "Volume", "Wall area"],
    },
    {
      id: "loads",
      name: "Load Calculation",
      icon: Calculator,
      status: "completed",
      description: "Heating and cooling loads",
      outputs: ["Cooling load", "Heating load", "Sensible/Latent"],
    },
    {
      id: "airflow",
      name: "Airflow Design",
      icon: Wind,
      status: "completed",
      description: "Air distribution system",
      outputs: ["Total airflow", "Supply/Return", "Velocities"],
    },
    {
      id: "equipment",
      name: "Equipment Selection",
      icon: Cog,
      status: "in_progress",
      description: "HVAC equipment sizing",
      outputs: ["Fan selection", "Coil sizing", "Controls"],
    },
    {
      id: "drawings",
      name: "Technical Drawings",
      icon: FileText,
      status: "in_progress",
      description: "Auto-generated drawings",
      outputs: ["Plan views", "Sections", "Details"],
    },
    {
      id: "mto",
      name: "Material Take-Off",
      icon: ClipboardList,
      status: dataFlowState.mtoItems.length > 0 ? "completed" : "pending",
      description: "Material lists and quantities",
      outputs: ["Item codes", "Quantities", "Specifications"],
    },
    {
      id: "database",
      name: "File Database",
      icon: Database,
      status: dataFlowState.syncStatus === "success" ? "completed" : "pending",
      description: "Centralized data storage",
      outputs: ["Project files", "Backup", "Version control"],
    },
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "in_progress":
        return <Clock className="w-4 h-4 text-blue-500 animate-pulse" />;
      case "pending":
        return <AlertTriangle className="w-4 h-4 text-gray-400" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 border-green-200";
      case "in_progress":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "pending":
        return "bg-gray-100 text-gray-600 border-gray-200";
      default:
        return "bg-gray-100 text-gray-600 border-gray-200";
    }
  };

  const completedSteps = flowSteps.filter(
    (step) => step.status === "completed",
  ).length;
  const progressPercentage = (completedSteps / flowSteps.length) * 100;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Complete Data Flow Integration</span>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">
              {completedSteps}/{flowSteps.length} Complete
            </span>
            <Badge variant="outline">{Math.round(progressPercentage)}%</Badge>
          </div>
        </CardTitle>
        <Progress value={progressPercentage} className="w-full" />
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Flow Diagram */}
          <div className="relative">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {flowSteps.map((step, index) => {
                const IconComponent = step.icon;
                return (
                  <div key={step.id} className="relative">
                    <div
                      className={`
                      p-4 rounded-lg border-2 transition-all duration-200
                      ${
                        step.status === "completed"
                          ? "bg-green-50 border-green-200"
                          : step.status === "in_progress"
                            ? "bg-blue-50 border-blue-200"
                            : "bg-gray-50 border-gray-200"
                      }
                    `}
                    >
                      <div className="flex items-start gap-3 mb-3">
                        <div
                          className={`
                          w-10 h-10 rounded-lg flex items-center justify-center
                          ${
                            step.status === "completed"
                              ? "bg-green-500 text-white"
                              : step.status === "in_progress"
                                ? "bg-blue-500 text-white"
                                : "bg-gray-400 text-white"
                          }
                        `}
                        >
                          <IconComponent className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold text-sm">
                              {step.name}
                            </h4>
                            {getStatusIcon(step.status)}
                          </div>
                          <p className="text-xs text-gray-600 mb-2">
                            {step.description}
                          </p>
                          <Badge
                            className={`text-xs ${getStatusColor(step.status)}`}
                          >
                            {step.status.replace("_", " ").toUpperCase()}
                          </Badge>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="text-xs font-medium text-gray-700">
                          Outputs:
                        </div>
                        {step.outputs.map((output, i) => (
                          <div
                            key={i}
                            className="text-xs text-gray-600 flex items-center gap-1"
                          >
                            <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                            {output}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Flow Arrow */}
                    {index < flowSteps.length - 1 && (
                      <div className="hidden lg:block absolute top-1/2 -right-4 transform -translate-y-1/2 z-10">
                        <ArrowRight className="w-6 h-6 text-gray-400" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Integration Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 border-t">
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {dataFlowState.totalItems}
                  </div>
                  <div className="text-sm text-gray-600">
                    MTO Items Generated
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {dataFlowState.generatedFiles.length}
                  </div>
                  <div className="text-sm text-gray-600">Files Generated</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {systemState.health.overallHealth}%
                  </div>
                  <div className="text-sm text-gray-600">System Health</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Data Flow Summary */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg border border-blue-200">
            <h4 className="font-semibold text-blue-800 mb-2">
              Integration Summary
            </h4>
            <div className="text-sm text-blue-700 space-y-1">
              <div>✓ Building dimensions feed into load calculations</div>
              <div>✓ Load calculations drive airflow requirements</div>
              <div>✓ Airflow data determines equipment sizing</div>
              <div>✓ Equipment selection populates technical drawings</div>
              <div>✓ Drawings automatically generate MTO lists</div>
              <div>✓ All data syncs to centralized file database</div>
              <div>✓ Real-time validation and error checking</div>
            </div>
          </div>

          {/* Recent Activity */}
          {dataFlowState.lastProcessed && (
            <div className="text-xs text-gray-500 text-center">
              Last data flow processing:{" "}
              {dataFlowState.lastProcessed.toLocaleString()}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
