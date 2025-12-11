import { useEffect, useState, useCallback, useRef } from "react";
import { useHVAC } from "@/context/HVACContext";
import {
  systemIntegration,
  SystemEvent,
  COMPONENT_REGISTRY,
  IntegrationHelpers,
  type ComponentInteraction,
} from "@/lib/systemIntegration";

export interface SystemIntegrationState {
  health: {
    overallHealth: number;
    componentHealth: Record<string, number>;
    activeDataFlows: number;
    validationErrors: number;
    lastSync: Date | null;
  };
  events: SystemEvent[];
  validationErrors: Record<string, string[]>;
  completeness: number;
  nextRecommendedComponent: string | null;
  dependencies: Record<string, { satisfied: boolean; missing: string[] }>;
}

export interface SystemIntegrationActions {
  propagateChange: (sourceComponent: string, data: any) => SystemEvent[];
  validateData: (
    sourceComponent: string,
    targetComponent: string,
    data: any,
  ) => string[];
  transformData: (
    sourceComponent: string,
    targetComponent: string,
    data: any,
  ) => any;
  clearValidationErrors: (component: string) => void;
  checkDependencies: (component: string) => {
    satisfied: boolean;
    missing: string[];
  };
  refreshSystemHealth: () => void;
  addEventListener: (
    component: string,
    handler: (event: SystemEvent) => void,
  ) => void;
  removeEventListener: (
    component: string,
    handler: (event: SystemEvent) => void,
  ) => void;
}

export function useSystemIntegration(): [
  SystemIntegrationState,
  SystemIntegrationActions,
] {
  const { state } = useHVAC();
  const [integrationState, setIntegrationState] =
    useState<SystemIntegrationState>({
      health: {
        overallHealth: 100,
        componentHealth: {},
        activeDataFlows: 0,
        validationErrors: 0,
        lastSync: null,
      },
      events: [],
      validationErrors: {},
      completeness: 0,
      nextRecommendedComponent: null,
      dependencies: {},
    });

  const eventHandlerRef = useRef<(event: SystemEvent) => void>();

  // Update system state when HVAC state changes
  const updateSystemState = useCallback(() => {
    const health = systemIntegration.getSystemHealth();
    const events = systemIntegration.getRecentEvents(20);
    const validationErrors = systemIntegration.getAllValidationErrors();
    const completeness = IntegrationHelpers.calculateCompleteness(state);
    const nextRecommendedComponent =
      IntegrationHelpers.getNextRecommendedComponent(state);

    // Calculate dependencies for all components
    const dependencies: Record<
      string,
      { satisfied: boolean; missing: string[] }
    > = {};
    Object.values(COMPONENT_REGISTRY).forEach((component) => {
      dependencies[component] = IntegrationHelpers.checkDependencies(
        component,
        state,
      );
    });

    setIntegrationState({
      health,
      events,
      validationErrors,
      completeness,
      nextRecommendedComponent,
      dependencies,
    });
  }, [state]);

  // Initialize system integration
  useEffect(() => {
    updateSystemState();

    // Set up global event listener for system events
    eventHandlerRef.current = (event: SystemEvent) => {
      // Update state when events occur
      updateSystemState();
    };

    // Listen to all component events
    Object.values(COMPONENT_REGISTRY).forEach((component) => {
      systemIntegration.addEventListener(component, eventHandlerRef.current!);
    });

    return () => {
      // Clean up event listeners
      if (eventHandlerRef.current) {
        Object.values(COMPONENT_REGISTRY).forEach((component) => {
          systemIntegration.removeEventListener(
            component,
            eventHandlerRef.current!,
          );
        });
      }
    };
  }, [updateSystemState]);

  // Update system state when HVAC state changes
  useEffect(() => {
    updateSystemState();
  }, [state, updateSystemState]);

  // Actions
  const actions: SystemIntegrationActions = {
    propagateChange: useCallback(
      (sourceComponent: string, data: any) => {
        const events = systemIntegration.propagateChange(
          sourceComponent,
          data,
          state,
        );
        updateSystemState();
        return events;
      },
      [state, updateSystemState],
    ),

    validateData: useCallback(
      (sourceComponent: string, targetComponent: string, data: any) => {
        return systemIntegration.validateData(
          sourceComponent,
          targetComponent,
          data,
        );
      },
      [],
    ),

    transformData: useCallback(
      (sourceComponent: string, targetComponent: string, data: any) => {
        return systemIntegration.transformData(
          sourceComponent,
          targetComponent,
          data,
        );
      },
      [],
    ),

    clearValidationErrors: useCallback(
      (component: string) => {
        systemIntegration.clearValidationErrors(component);
        updateSystemState();
      },
      [updateSystemState],
    ),

    checkDependencies: useCallback(
      (component: string) => {
        return IntegrationHelpers.checkDependencies(component, state);
      },
      [state],
    ),

    refreshSystemHealth: useCallback(() => {
      updateSystemState();
    }, [updateSystemState]),

    addEventListener: useCallback(
      (component: string, handler: (event: SystemEvent) => void) => {
        systemIntegration.addEventListener(component, handler);
      },
      [],
    ),

    removeEventListener: useCallback(
      (component: string, handler: (event: SystemEvent) => void) => {
        systemIntegration.removeEventListener(component, handler);
      },
      [],
    ),
  };

  return [integrationState, actions];
}

// Hook for component-specific integration
export function useComponentIntegration(componentId: string) {
  const [systemState, systemActions] = useSystemIntegration();
  const { state } = useHVAC();

  const componentHealth =
    systemState.health.componentHealth[componentId] || 100;
  const dependencies = systemState.dependencies[componentId] || {
    satisfied: true,
    missing: [],
  };
  const isCompleted = IntegrationHelpers.isComponentCompleted(
    componentId,
    state,
  );
  const isRecommended = systemState.nextRecommendedComponent === componentId;

  // Get validation errors specific to this component
  const validationErrors = Object.entries(systemState.validationErrors)
    .filter(([key]) => key.includes(componentId))
    .reduce(
      (acc, [key, errors]) => {
        acc[key] = errors;
        return acc;
      },
      {} as Record<string, string[]>,
    );

  // Component-specific actions
  const notifyChange = useCallback(
    (data: any) => {
      return systemActions.propagateChange(componentId, data);
    },
    [componentId, systemActions],
  );

  const clearErrors = useCallback(() => {
    systemActions.clearValidationErrors(componentId);
  }, [componentId, systemActions]);

  return {
    // Component state
    health: componentHealth,
    dependencies,
    isCompleted,
    isRecommended,
    validationErrors,

    // Component actions
    notifyChange,
    clearErrors,

    // System-wide state and actions
    systemHealth: systemState.health,
    systemCompleteness: systemState.completeness,
    recentEvents: systemState.events,
    ...systemActions,
  };
}

// Hook for monitoring data flows
export function useDataFlowMonitoring() {
  const [systemState] = useSystemIntegration();
  const [activeFlows, setActiveFlows] = useState<string[]>([]);
  const [flowStatus, setFlowStatus] = useState<
    Record<string, "active" | "blocked" | "completed">
  >({});

  useEffect(() => {
    // Monitor which data flows are currently active based on recent events
    const recentFlowEvents = systemState.events
      .filter((event) => event.eventType === "data_change")
      .slice(0, 10);

    const flows = recentFlowEvents.map(
      (event) => `${event.sourceComponent}_to_${event.data.targetComponent}`,
    );

    setActiveFlows([...new Set(flows)]);

    // Update flow status based on validation errors and component health
    const status: Record<string, "active" | "blocked" | "completed"> = {};

    Object.entries(systemState.health.componentHealth).forEach(
      ([component, health]) => {
        const key = `flow_${component}`;
        if (health < 100) {
          status[key] = "blocked";
        } else if (
          systemState.events.some((e) => e.sourceComponent === component)
        ) {
          status[key] = "active";
        } else {
          status[key] = "completed";
        }
      },
    );

    setFlowStatus(status);
  }, [systemState.events, systemState.health, systemState.validationErrors]);

  return {
    activeFlows,
    flowStatus,
    totalFlows: systemState.health.activeDataFlows,
    flowHealth: systemState.health.overallHealth,
    blockedFlows: Object.values(flowStatus).filter(
      (status) => status === "blocked",
    ).length,
  };
}

// Hook for system recommendations
export function useSystemRecommendations() {
  const [systemState] = useSystemIntegration();
  const { state } = useHVAC();

  const recommendations = [];

  // Check for missing dependencies
  Object.entries(systemState.dependencies).forEach(([component, deps]) => {
    if (!deps.satisfied && deps.missing.length > 0) {
      recommendations.push({
        type: "dependency",
        severity: "high",
        component,
        message: `Complete ${deps.missing.join(", ")} before proceeding with ${component}`,
        action: "complete_dependencies",
      });
    }
  });

  // Check for validation errors
  Object.entries(systemState.validationErrors).forEach(([key, errors]) => {
    if (errors.length > 0) {
      recommendations.push({
        type: "validation",
        severity: "medium",
        component: key,
        message: `Fix validation errors: ${errors.join(", ")}`,
        action: "fix_validation",
      });
    }
  });

  // Check system completeness
  if (systemState.completeness < 100) {
    const nextComponent = systemState.nextRecommendedComponent;
    if (nextComponent) {
      recommendations.push({
        type: "progress",
        severity: "low",
        component: nextComponent,
        message: `Continue with ${nextComponent} (${systemState.completeness}% complete)`,
        action: "continue_progress",
      });
    }
  }

  // Check system health
  if (systemState.health.overallHealth < 90) {
    recommendations.push({
      type: "health",
      severity: "high",
      component: "system",
      message: `System health is at ${systemState.health.overallHealth}%. Review component issues.`,
      action: "review_health",
    });
  }

  return {
    recommendations,
    hasHighPriorityIssues: recommendations.some((r) => r.severity === "high"),
    nextRecommendedComponent: systemState.nextRecommendedComponent,
    systemCompleteness: systemState.completeness,
  };
}
