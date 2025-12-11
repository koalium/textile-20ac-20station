import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  Network,
  TrendingUp,
  Zap,
} from "lucide-react";
import { useSystemIntegration } from "@/hooks/useSystemIntegration";

interface SystemStatusIndicatorProps {
  showDetails?: boolean;
  onOpenDashboard?: () => void;
}

export function SystemStatusIndicator({
  showDetails = false,
  onOpenDashboard,
}: SystemStatusIndicatorProps) {
  const [systemState] = useSystemIntegration();

  const getHealthColor = (health: number) => {
    if (health >= 90) return "text-green-600";
    if (health >= 70) return "text-yellow-600";
    return "text-red-600";
  };

  const getHealthBadgeVariant = (
    health: number,
  ): "default" | "secondary" | "destructive" => {
    if (health >= 90) return "default";
    if (health >= 70) return "secondary";
    return "destructive";
  };

  const getStatusIcon = () => {
    const health = systemState.health.overallHealth;
    if (health >= 90) return <CheckCircle className="w-4 h-4 text-green-500" />;
    if (health >= 70)
      return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
    return <AlertTriangle className="w-4 h-4 text-red-500" />;
  };

  const hasIssues =
    systemState.health.validationErrors > 0 ||
    systemState.health.overallHealth < 90;

  if (!showDetails) {
    // Compact version for sidebar
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="flex items-center gap-2 w-full justify-start"
              onClick={onOpenDashboard}
            >
              <Network className="w-4 h-4" />
              <span className="flex-1 text-left">System Status</span>
              {getStatusIcon()}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right" className="max-w-xs">
            <div className="space-y-2">
              <div className="font-semibold">System Integration Status</div>
              <div className="text-sm">
                Health: {systemState.health.overallHealth}%
              </div>
              <div className="text-sm">
                Completeness: {systemState.completeness}%
              </div>
              {systemState.health.validationErrors > 0 && (
                <div className="text-sm text-red-400">
                  {systemState.health.validationErrors} validation errors
                </div>
              )}
              {systemState.nextRecommendedComponent && (
                <div className="text-sm text-blue-400">
                  Next:{" "}
                  {systemState.nextRecommendedComponent.replace(/_/g, " ")}
                </div>
              )}
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  // Detailed version
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Network className="w-5 h-5" />
          <span className="font-semibold">System Integration</span>
        </div>
        {onOpenDashboard && (
          <Button size="sm" variant="outline" onClick={onOpenDashboard}>
            <Activity className="w-4 h-4 mr-2" />
            Dashboard
          </Button>
        )}
      </div>

      {/* System Health */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">System Health</span>
          <Badge
            variant={getHealthBadgeVariant(systemState.health.overallHealth)}
          >
            {systemState.health.overallHealth}%
          </Badge>
        </div>
        <Progress value={systemState.health.overallHealth} className="h-2" />
      </div>

      {/* Completeness */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Completeness</span>
          <span className="text-sm font-medium">
            {systemState.completeness}%
          </span>
        </div>
        <Progress value={systemState.completeness} className="h-2" />
      </div>

      {/* Status Summary */}
      <div className="grid grid-cols-2 gap-3 text-xs">
        <div className="text-center p-2 bg-gray-50 rounded">
          <div className="font-semibold">
            {systemState.health.activeDataFlows}
          </div>
          <div className="text-gray-600">Active Flows</div>
        </div>
        <div className="text-center p-2 bg-gray-50 rounded">
          <div className="font-semibold">
            {systemState.health.validationErrors}
          </div>
          <div className="text-gray-600">Errors</div>
        </div>
      </div>

      {/* Issues Alert */}
      {hasIssues && (
        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className="w-4 h-4 text-yellow-600" />
            <span className="text-sm font-medium text-yellow-800">
              System Issues Detected
            </span>
          </div>
          {systemState.health.validationErrors > 0 && (
            <div className="text-xs text-yellow-700">
              {systemState.health.validationErrors} validation errors need
              attention
            </div>
          )}
          {systemState.health.overallHealth < 90 && (
            <div className="text-xs text-yellow-700">
              System health below optimal level
            </div>
          )}
        </div>
      )}

      {/* Next Step */}
      {systemState.nextRecommendedComponent && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-800">
              Next Recommended Step
            </span>
          </div>
          <div className="text-xs text-blue-700">
            {systemState.nextRecommendedComponent
              .replace(/_/g, " ")
              .replace(/\b\w/g, (l) => l.toUpperCase())}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      {systemState.events.length > 0 && (
        <div className="space-y-2">
          <div className="text-sm font-medium text-gray-700">
            Recent Activity
          </div>
          <div className="space-y-1">
            {systemState.events.slice(0, 3).map((event, index) => (
              <div
                key={event.id}
                className="text-xs text-gray-600 p-2 bg-gray-50 rounded"
              >
                <div className="flex items-center gap-1">
                  {event.eventType === "data_change" && (
                    <Zap className="w-3 h-3 text-blue-500" />
                  )}
                  {event.eventType === "validation_error" && (
                    <AlertTriangle className="w-3 h-3 text-red-500" />
                  )}
                  {event.eventType === "calculation_update" && (
                    <TrendingUp className="w-3 h-3 text-green-500" />
                  )}
                  <span className="font-medium">
                    {event.eventType
                      .replace(/_/g, " ")
                      .replace(/\b\w/g, (l) => l.toUpperCase())}
                  </span>
                </div>
                <div className="mt-1">
                  {event.sourceComponent.replace(/_/g, " ")} →{" "}
                  {event.affectedComponents.join(", ").replace(/_/g, " ")}
                </div>
                <div className="text-gray-500 mt-1">
                  {event.timestamp.toLocaleTimeString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Last Sync */}
      {systemState.health.lastSync && (
        <div className="text-xs text-gray-500 text-center">
          Last sync: {systemState.health.lastSync.toLocaleTimeString()}
        </div>
      )}
    </div>
  );
}
