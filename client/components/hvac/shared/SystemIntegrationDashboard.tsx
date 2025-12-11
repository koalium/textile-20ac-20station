import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Database,
  GitBranch,
  Layers,
  Network,
  RefreshCw,
  Settings,
  TrendingUp,
  Workflow,
  Zap,
  Eye,
  Filter,
  ArrowRight,
  AlertCircle,
  Info,
} from "lucide-react";
import {
  useSystemIntegration,
  useDataFlowMonitoring,
  useSystemRecommendations,
} from "@/hooks/useSystemIntegration";
import { COMPONENT_REGISTRY, DATA_FLOWS } from "@/lib/systemIntegration";

interface SystemIntegrationDashboardProps {
  className?: string;
  compact?: boolean;
}

export function SystemIntegrationDashboard({
  className = "",
  compact = false,
}: SystemIntegrationDashboardProps) {
  const [systemState, systemActions] = useSystemIntegration();
  const dataFlowMonitoring = useDataFlowMonitoring();
  const recommendations = useSystemRecommendations();
  const [selectedEvent, setSelectedEvent] = useState<string | null>(null);
  const [filterComponent, setFilterComponent] = useState<string>("all");

  const getHealthColor = (health: number) => {
    if (health >= 90) return "text-green-600";
    if (health >= 70) return "text-yellow-600";
    return "text-red-600";
  };

  const getHealthBadgeVariant = (
    health: number,
  ): "default" | "secondary" | "destructive" | "outline" => {
    if (health >= 90) return "default";
    if (health >= 70) return "secondary";
    return "destructive";
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "high":
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case "medium":
        return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      case "low":
        return <Info className="w-4 h-4 text-blue-500" />;
      default:
        return <Info className="w-4 h-4 text-gray-500" />;
    }
  };

  const filteredEvents = systemState.events.filter(
    (event) =>
      filterComponent === "all" ||
      event.sourceComponent === filterComponent ||
      event.affectedComponents.includes(filterComponent),
  );

  if (compact) {
    return (
      <Card className={`${className}`}>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Network className="w-5 h-5" />
            System Integration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">System Health</span>
            <Badge
              variant={getHealthBadgeVariant(systemState.health.overallHealth)}
            >
              {systemState.health.overallHealth}%
            </Badge>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Completeness</span>
            <span className="text-sm font-medium">
              {systemState.completeness}%
            </span>
          </div>

          <Progress value={systemState.completeness} className="h-2" />

          {recommendations.hasHighPriorityIssues && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription className="text-xs">
                {
                  recommendations.recommendations.filter(
                    (r) => r.severity === "high",
                  ).length
                }{" "}
                high priority issues
              </AlertDescription>
            </Alert>
          )}

          {systemState.nextRecommendedComponent && (
            <div className="text-xs text-gray-600">
              Next:{" "}
              <span className="font-medium">
                {systemState.nextRecommendedComponent}
              </span>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* System Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Activity
                  className={`w-5 h-5 ${getHealthColor(systemState.health.overallHealth)}`}
                />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {systemState.health.overallHealth}%
                </div>
                <div className="text-sm text-gray-600">System Health</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {systemState.completeness}%
                </div>
                <div className="text-sm text-gray-600">Completeness</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Workflow className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {dataFlowMonitoring.totalFlows}
                </div>
                <div className="text-sm text-gray-600">Active Flows</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {systemState.health.validationErrors}
                </div>
                <div className="text-sm text-gray-600">Validation Errors</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5">
          <TabsTrigger value="overview" className="text-xs sm:text-sm">
            <Activity className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Overview</span>
            <span className="sm:hidden">Overview</span>
          </TabsTrigger>
          <TabsTrigger value="flows" className="text-xs sm:text-sm">
            <GitBranch className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Data Flows</span>
            <span className="sm:hidden">Flows</span>
          </TabsTrigger>
          <TabsTrigger value="components" className="text-xs sm:text-sm">
            <Layers className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Components</span>
            <span className="sm:hidden">Components</span>
          </TabsTrigger>
          <TabsTrigger value="events" className="text-xs sm:text-sm">
            <Clock className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Events</span>
            <span className="sm:hidden">Events</span>
          </TabsTrigger>
          <TabsTrigger value="recommendations" className="text-xs sm:text-sm">
            <Zap className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Recommendations</span>
            <span className="sm:hidden">Tips</span>
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  System Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Overall Completion</span>
                    <span>{systemState.completeness}%</span>
                  </div>
                  <Progress value={systemState.completeness} />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>System Health</span>
                    <span>{systemState.health.overallHealth}%</span>
                  </div>
                  <Progress value={systemState.health.overallHealth} />
                </div>

                {systemState.nextRecommendedComponent && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                    <div className="text-sm font-medium text-blue-800">
                      Next Recommended Step
                    </div>
                    <div className="text-sm text-blue-600 mt-1">
                      {systemState.nextRecommendedComponent
                        .replace(/_/g, " ")
                        .replace(/\b\w/g, (l) => l.toUpperCase())}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Network className="w-5 h-5" />
                  Integration Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-green-600">
                      {dataFlowMonitoring.totalFlows -
                        dataFlowMonitoring.blockedFlows}
                    </div>
                    <div className="text-sm text-gray-600">Active Flows</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-red-600">
                      {dataFlowMonitoring.blockedFlows}
                    </div>
                    <div className="text-sm text-gray-600">Blocked Flows</div>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <div className="text-sm text-gray-600 mb-2">
                    Recent Activity
                  </div>
                  <div className="space-y-1">
                    {systemState.events.slice(0, 3).map((event, index) => (
                      <div key={event.id} className="text-xs text-gray-500">
                        {event.sourceComponent} → {event.eventType} →{" "}
                        {event.affectedComponents.join(", ")}
                      </div>
                    ))}
                  </div>
                </div>

                {systemState.health.lastSync && (
                  <div className="text-xs text-gray-500">
                    Last sync:{" "}
                    {systemState.health.lastSync.toLocaleTimeString()}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Data Flows Tab */}
        <TabsContent value="flows" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GitBranch className="w-5 h-5" />
                Data Flow Visualization
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {DATA_FLOWS.map((flow, index) => (
                  <div key={flow.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold">{flow.name}</h4>
                      <Badge variant={flow.isActive ? "default" : "secondary"}>
                        {flow.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">
                      {flow.description}
                    </p>

                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span>Order: {flow.executionOrder}</span>
                      <span>•</span>
                      <span>Components: {flow.components.length}</span>
                      <span>•</span>
                      <span>Dependencies: {flow.dependencies.length}</span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {flow.components.map((component, i) => (
                        <div key={component} className="flex items-center">
                          <Badge variant="outline" className="text-xs">
                            {component.replace(/_/g, " ")}
                          </Badge>
                          {i < flow.components.length - 1 && (
                            <ArrowRight className="w-3 h-3 mx-1 text-gray-400" />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Components Tab */}
        <TabsContent value="components" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layers className="w-5 h-5" />
                Component Health Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(systemState.health.componentHealth).map(
                  ([component, health]) => {
                    const dependencies = systemState.dependencies[component];
                    const hasErrors = Object.keys(
                      systemState.validationErrors,
                    ).some((key) => key.includes(component));

                    return (
                      <div key={component} className="border rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-sm font-medium">
                            {component
                              .replace(/_/g, " ")
                              .replace(/\b\w/g, (l) => l.toUpperCase())}
                          </h4>
                          <Badge variant={getHealthBadgeVariant(health)}>
                            {health}%
                          </Badge>
                        </div>

                        <div className="space-y-1 text-xs">
                          <div className="flex items-center gap-2">
                            {dependencies?.satisfied ? (
                              <CheckCircle className="w-3 h-3 text-green-500" />
                            ) : (
                              <AlertTriangle className="w-3 h-3 text-red-500" />
                            )}
                            <span>
                              Dependencies{" "}
                              {dependencies?.satisfied ? "Met" : "Missing"}
                            </span>
                          </div>

                          {hasErrors && (
                            <div className="flex items-center gap-2">
                              <AlertTriangle className="w-3 h-3 text-orange-500" />
                              <span>Has Validation Errors</span>
                            </div>
                          )}

                          {!dependencies?.satisfied &&
                            dependencies?.missing && (
                              <div className="text-gray-500 ml-5">
                                Missing: {dependencies.missing.join(", ")}
                              </div>
                            )}
                        </div>
                      </div>
                    );
                  },
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Events Tab */}
        <TabsContent value="events" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  System Events
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={filterComponent}
                    onChange={(e) => setFilterComponent(e.target.value)}
                    className="text-sm border rounded px-2 py-1"
                  >
                    <option value="all">All Components</option>
                    {Object.values(COMPONENT_REGISTRY).map((component) => (
                      <option key={component} value={component}>
                        {component
                          .replace(/_/g, " ")
                          .replace(/\b\w/g, (l) => l.toUpperCase())}
                      </option>
                    ))}
                  </select>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => systemActions.refreshSystemHealth()}
                  >
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <div className="space-y-2">
                  {filteredEvents.map((event) => (
                    <div
                      key={event.id}
                      className="border rounded-lg p-3 hover:bg-gray-50 cursor-pointer"
                      onClick={() =>
                        setSelectedEvent(
                          selectedEvent === event.id ? null : event.id,
                        )
                      }
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {event.eventType === "data_change" && (
                            <Zap className="w-4 h-4 text-blue-500" />
                          )}
                          {event.eventType === "validation_error" && (
                            <AlertTriangle className="w-4 h-4 text-red-500" />
                          )}
                          {event.eventType === "calculation_update" && (
                            <TrendingUp className="w-4 h-4 text-green-500" />
                          )}
                          {event.eventType === "sync_complete" && (
                            <CheckCircle className="w-4 h-4 text-green-500" />
                          )}
                          <span className="text-sm font-medium">
                            {event.eventType
                              .replace(/_/g, " ")
                              .replace(/\b\w/g, (l) => l.toUpperCase())}
                          </span>
                        </div>
                        <span className="text-xs text-gray-500">
                          {event.timestamp.toLocaleTimeString()}
                        </span>
                      </div>

                      <div className="text-sm text-gray-600 mt-1">
                        From: {event.sourceComponent.replace(/_/g, " ")}
                      </div>

                      <div className="text-sm text-gray-600">
                        Affected:{" "}
                        {event.affectedComponents.join(", ").replace(/_/g, " ")}
                      </div>

                      {selectedEvent === event.id && (
                        <div className="mt-3 p-2 bg-gray-50 rounded text-xs">
                          <pre className="whitespace-pre-wrap">
                            {JSON.stringify(event.data, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Recommendations Tab */}
        <TabsContent value="recommendations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5" />
                System Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recommendations.recommendations.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <CheckCircle className="w-12 h-12 mx-auto mb-4 text-green-500" />
                    <div className="text-lg font-medium">All Good!</div>
                    <div className="text-sm">
                      No recommendations at this time
                    </div>
                  </div>
                ) : (
                  recommendations.recommendations.map((rec, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-start gap-3">
                        {getSeverityIcon(rec.severity)}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-sm">
                              {rec.type
                                .replace(/_/g, " ")
                                .replace(/\b\w/g, (l) => l.toUpperCase())}
                            </span>
                            <Badge
                              variant={
                                rec.severity === "high"
                                  ? "destructive"
                                  : rec.severity === "medium"
                                    ? "secondary"
                                    : "outline"
                              }
                            >
                              {rec.severity}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">
                            {rec.message}
                          </p>
                          <div className="text-xs text-gray-500">
                            Component: {rec.component.replace(/_/g, " ")}
                          </div>
                        </div>
                        <Button size="sm" variant="outline">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
