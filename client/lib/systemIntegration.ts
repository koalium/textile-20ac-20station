import { HVACState } from "@/context/HVACContext";

// Types for system integration
export interface ComponentInteraction {
  sourceComponent: string;
  targetComponent: string;
  dataType: string;
  transformFunction?: (data: any) => any;
  validationRules?: ValidationRule[];
}

export interface ValidationRule {
  field: string;
  rule: "required" | "min" | "max" | "range" | "custom";
  value?: any;
  customValidator?: (value: any, context: HVACState) => boolean;
  message: string;
}

export interface SystemEvent {
  id: string;
  timestamp: Date;
  sourceComponent: string;
  eventType:
    | "data_change"
    | "calculation_update"
    | "validation_error"
    | "sync_complete";
  data: any;
  affectedComponents: string[];
}

export interface DataFlow {
  id: string;
  name: string;
  description: string;
  components: string[];
  dependencies: string[];
  executionOrder: number;
  isActive: boolean;
}

// Component registry for tracking all HVAC components
export const COMPONENT_REGISTRY = {
  PROBLEM_DEFINITION: "problem_definition",
  AC_STATION: "ac_station",
  LOAD_ESTIMATION: "load_estimation",
  BUILDING_DIMENSION: "building_dimension",
  AIRFLOW_CALCULATION: "airflow_calculation",
  DUCT_VENTILATION: "duct_ventilation",
  ROTARY_FILTRATION: "rotary_filtration",
  AIR_WASHER: "air_washer",
  DAMPER_COIL: "damper_coil",
  PLC: "plc",
  FAN_MOTORS: "fan_motors",
  OPTIONAL_FEATURES: "optional_features",
  PLAN_DRAWING: "plan_drawing",
  TECHNICAL_DRAWINGS: "technical_drawings",
  FILE_DATABASE: "file_database",
  MTO: "mto",
  BOM: "bom",
  COST_ESTIMATION: "cost_estimation",
} as const;

// Data flow definitions for component interactions
export const DATA_FLOWS: DataFlow[] = [
  {
    id: "building_to_load",
    name: "Building Dimensions → Load Estimation",
    description: "Building dimensions feed into load calculation algorithms",
    components: [
      COMPONENT_REGISTRY.BUILDING_DIMENSION,
      COMPONENT_REGISTRY.LOAD_ESTIMATION,
    ],
    dependencies: [COMPONENT_REGISTRY.BUILDING_DIMENSION],
    executionOrder: 1,
    isActive: true,
  },
  {
    id: "load_to_airflow",
    name: "Load Estimation → Airflow Calculation",
    description: "Heating/cooling loads determine required airflow rates",
    components: [
      COMPONENT_REGISTRY.LOAD_ESTIMATION,
      COMPONENT_REGISTRY.AIRFLOW_CALCULATION,
    ],
    dependencies: [COMPONENT_REGISTRY.LOAD_ESTIMATION],
    executionOrder: 2,
    isActive: true,
  },
  {
    id: "airflow_to_equipment",
    name: "Airflow → Equipment Sizing",
    description: "Airflow requirements drive equipment selection and sizing",
    components: [
      COMPONENT_REGISTRY.AIRFLOW_CALCULATION,
      COMPONENT_REGISTRY.FAN_MOTORS,
      COMPONENT_REGISTRY.DAMPER_COIL,
      COMPONENT_REGISTRY.DUCT_VENTILATION,
    ],
    dependencies: [COMPONENT_REGISTRY.AIRFLOW_CALCULATION],
    executionOrder: 3,
    isActive: true,
  },
  {
    id: "equipment_to_drawings",
    name: "Equipment Selection → Technical Drawings",
    description:
      "Selected equipment automatically populates technical drawings",
    components: [
      COMPONENT_REGISTRY.FAN_MOTORS,
      COMPONENT_REGISTRY.DAMPER_COIL,
      COMPONENT_REGISTRY.DUCT_VENTILATION,
      COMPONENT_REGISTRY.TECHNICAL_DRAWINGS,
      COMPONENT_REGISTRY.PLAN_DRAWING,
    ],
    dependencies: [
      COMPONENT_REGISTRY.FAN_MOTORS,
      COMPONENT_REGISTRY.DAMPER_COIL,
    ],
    executionOrder: 4,
    isActive: true,
  },
  {
    id: "drawings_to_mto",
    name: "Drawings → MTO Generation",
    description: "Technical drawings auto-generate material take-off lists",
    components: [
      COMPONENT_REGISTRY.TECHNICAL_DRAWINGS,
      COMPONENT_REGISTRY.PLAN_DRAWING,
      COMPONENT_REGISTRY.MTO,
      COMPONENT_REGISTRY.BOM,
    ],
    dependencies: [
      COMPONENT_REGISTRY.TECHNICAL_DRAWINGS,
      COMPONENT_REGISTRY.PLAN_DRAWING,
    ],
    executionOrder: 5,
    isActive: true,
  },
  {
    id: "mto_to_cost",
    name: "MTO → Cost Estimation",
    description: "Material lists drive cost calculations",
    components: [
      COMPONENT_REGISTRY.MTO,
      COMPONENT_REGISTRY.BOM,
      COMPONENT_REGISTRY.COST_ESTIMATION,
    ],
    dependencies: [COMPONENT_REGISTRY.MTO, COMPONENT_REGISTRY.BOM],
    executionOrder: 6,
    isActive: true,
  },
  {
    id: "all_to_database",
    name: "All Components → File Database",
    description: "All component data syncs to central database",
    components: Object.values(COMPONENT_REGISTRY),
    dependencies: Object.values(COMPONENT_REGISTRY).filter(
      (c) => c !== COMPONENT_REGISTRY.FILE_DATABASE,
    ),
    executionOrder: 7,
    isActive: true,
  },
];

// Component interaction definitions
export const COMPONENT_INTERACTIONS: ComponentInteraction[] = [
  // Building Dimension interactions
  {
    sourceComponent: COMPONENT_REGISTRY.BUILDING_DIMENSION,
    targetComponent: COMPONENT_REGISTRY.LOAD_ESTIMATION,
    dataType: "dimensions",
    transformFunction: (dimensions) => ({
      totalArea:
        parseFloat(dimensions.length) *
        parseFloat(dimensions.width) *
        parseFloat(dimensions.floorCount),
      volume:
        parseFloat(dimensions.length) *
        parseFloat(dimensions.width) *
        parseFloat(dimensions.height) *
        parseFloat(dimensions.floorCount),
      wallArea:
        2 *
        (parseFloat(dimensions.length) + parseFloat(dimensions.width)) *
        parseFloat(dimensions.height) *
        parseFloat(dimensions.floorCount),
      buildingDimensions: dimensions,
    }),
    validationRules: [
      {
        field: "length",
        rule: "min",
        value: 1,
        message: "Building length must be at least 1m",
      },
      {
        field: "width",
        rule: "min",
        value: 1,
        message: "Building width must be at least 1m",
      },
      {
        field: "height",
        rule: "min",
        value: 2.5,
        message: "Building height must be at least 2.5m",
      },
    ],
  },

  // Load Estimation interactions
  {
    sourceComponent: COMPONENT_REGISTRY.LOAD_ESTIMATION,
    targetComponent: COMPONENT_REGISTRY.AIRFLOW_CALCULATION,
    dataType: "loads",
    transformFunction: (loads) => ({
      coolingLoad: loads.totalCoolingLoad || 0,
      heatingLoad: loads.totalHeatingLoad || 0,
      sensibleLoad: loads.sensibleLoad || 0,
      latentLoad: loads.latentLoad || 0,
      requiredCapacity: Math.max(
        loads.totalCoolingLoad || 0,
        loads.totalHeatingLoad || 0,
      ),
    }),
    validationRules: [
      {
        field: "totalCoolingLoad",
        rule: "min",
        value: 0,
        message: "Cooling load cannot be negative",
      },
      {
        field: "totalHeatingLoad",
        rule: "min",
        value: 0,
        message: "Heating load cannot be negative",
      },
    ],
  },

  // Airflow Calculation interactions
  {
    sourceComponent: COMPONENT_REGISTRY.AIRFLOW_CALCULATION,
    targetComponent: COMPONENT_REGISTRY.FAN_MOTORS,
    dataType: "airflow",
    transformFunction: (airflow) => ({
      requiredAirflow: airflow.totalAirflow || airflow.supplyAirflow || 0,
      staticPressure: airflow.staticPressure || 250,
      ductPressureDrop: airflow.ductPressureDrop || 150,
      systemPressure:
        (airflow.staticPressure || 250) + (airflow.ductPressureDrop || 150),
    }),
    validationRules: [
      {
        field: "totalAirflow",
        rule: "min",
        value: 1000,
        message: "Minimum airflow is 1000 m³/h",
      },
      {
        field: "staticPressure",
        rule: "range",
        value: [100, 1000],
        message: "Static pressure must be between 100-1000 Pa",
      },
    ],
  },

  {
    sourceComponent: COMPONENT_REGISTRY.AIRFLOW_CALCULATION,
    targetComponent: COMPONENT_REGISTRY.DAMPER_COIL,
    dataType: "airflow",
    transformFunction: (airflow) => ({
      airflowRate: airflow.totalAirflow || airflow.supplyAirflow || 0,
      velocity: airflow.velocity || 0,
      temperature: airflow.supplyTemperature || 20,
    }),
    validationRules: [
      {
        field: "totalAirflow",
        rule: "required",
        message: "Airflow rate is required for coil sizing",
      },
    ],
  },

  // Equipment to Drawing interactions
  {
    sourceComponent: COMPONENT_REGISTRY.FAN_MOTORS,
    targetComponent: COMPONENT_REGISTRY.TECHNICAL_DRAWINGS,
    dataType: "fan_equipment",
    transformFunction: (fanData) => ({
      equipmentType: "fan",
      model: fanData.selectedFan?.model || "Unknown",
      specifications: fanData.selectedFan || {},
      dimensions: fanData.selectedFan?.dimensions || {},
      connections: fanData.connections || [],
    }),
    validationRules: [
      {
        field: "selectedFan",
        rule: "required",
        message: "Fan selection is required for drawings",
      },
    ],
  },

  {
    sourceComponent: COMPONENT_REGISTRY.DAMPER_COIL,
    targetComponent: COMPONENT_REGISTRY.TECHNICAL_DRAWINGS,
    dataType: "coil_equipment",
    transformFunction: (coilData) => ({
      equipmentType: "coil",
      coilType: coilData.selectedCoilType || "heating",
      rows: coilData.coilRows || 2,
      dimensions: {
        height: coilData.coilHeight || 1.52,
        width: coilData.coilWidth || 2.54,
      },
      capacity: coilData.heatTransferRate || 0,
    }),
    validationRules: [
      {
        field: "selectedCoilType",
        rule: "required",
        message: "Coil type must be selected",
      },
    ],
  },

  // Drawing to MTO interactions
  {
    sourceComponent: COMPONENT_REGISTRY.TECHNICAL_DRAWINGS,
    targetComponent: COMPONENT_REGISTRY.MTO,
    dataType: "drawing_components",
    transformFunction: (drawings) => ({
      components: drawings.generatedDrawings?.flatMap((d) => d.elements) || [],
      quantities: drawings.componentQuantities || {},
      specifications: drawings.specifications || {},
    }),
    validationRules: [
      {
        field: "generatedDrawings",
        rule: "required",
        message: "Technical drawings are required for MTO generation",
      },
    ],
  },

  {
    sourceComponent: COMPONENT_REGISTRY.PLAN_DRAWING,
    targetComponent: COMPONENT_REGISTRY.MTO,
    dataType: "plan_components",
    transformFunction: (planData) => ({
      layoutElements: planData.elements || [],
      buildingLayout: planData.buildingLayout || {},
      ductLayout: planData.ductLayout || {},
    }),
    validationRules: [
      {
        field: "elements",
        rule: "required",
        message: "Plan drawing elements are required",
      },
    ],
  },

  // MTO to Cost interactions
  {
    sourceComponent: COMPONENT_REGISTRY.MTO,
    targetComponent: COMPONENT_REGISTRY.COST_ESTIMATION,
    dataType: "material_list",
    transformFunction: (mtoData) => ({
      materials: mtoData.materials || [],
      quantities: mtoData.quantities || {},
      categories: mtoData.categories || {},
    }),
    validationRules: [
      {
        field: "materials",
        rule: "required",
        message: "Material list is required for cost estimation",
      },
    ],
  },
];

// System Integration Manager Class
export class SystemIntegrationManager {
  private eventListeners: Map<string, ((event: SystemEvent) => void)[]> =
    new Map();
  private eventHistory: SystemEvent[] = [];
  private validationErrors: Map<string, string[]> = new Map();

  // Event system for component communication
  addEventListener(component: string, handler: (event: SystemEvent) => void) {
    if (!this.eventListeners.has(component)) {
      this.eventListeners.set(component, []);
    }
    this.eventListeners.get(component)!.push(handler);
  }

  removeEventListener(
    component: string,
    handler: (event: SystemEvent) => void,
  ) {
    const handlers = this.eventListeners.get(component);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }
  }

  emitEvent(event: SystemEvent) {
    // Add to history
    this.eventHistory.push(event);

    // Keep only last 1000 events
    if (this.eventHistory.length > 1000) {
      this.eventHistory = this.eventHistory.slice(-1000);
    }

    // Notify listeners
    event.affectedComponents.forEach((component) => {
      const handlers = this.eventListeners.get(component);
      if (handlers) {
        handlers.forEach((handler) => {
          try {
            handler(event);
          } catch (error) {
            console.error(`Error in event handler for ${component}:`, error);
          }
        });
      }
    });
  }

  // Data transformation and validation
  validateData(
    sourceComponent: string,
    targetComponent: string,
    data: any,
  ): string[] {
    const interaction = COMPONENT_INTERACTIONS.find(
      (i) =>
        i.sourceComponent === sourceComponent &&
        i.targetComponent === targetComponent,
    );

    if (!interaction?.validationRules) {
      return [];
    }

    const errors: string[] = [];

    interaction.validationRules.forEach((rule) => {
      const value = data[rule.field];

      switch (rule.rule) {
        case "required":
          if (value === undefined || value === null || value === "") {
            errors.push(rule.message);
          }
          break;
        case "min":
          if (typeof value === "number" && value < rule.value) {
            errors.push(rule.message);
          }
          break;
        case "max":
          if (typeof value === "number" && value > rule.value) {
            errors.push(rule.message);
          }
          break;
        case "range":
          if (typeof value === "number" && Array.isArray(rule.value)) {
            const [min, max] = rule.value;
            if (value < min || value > max) {
              errors.push(rule.message);
            }
          }
          break;
        case "custom":
          if (rule.customValidator && !rule.customValidator(value, data)) {
            errors.push(rule.message);
          }
          break;
      }
    });

    // Store validation errors
    const key = `${sourceComponent}_${targetComponent}`;
    this.validationErrors.set(key, errors);

    return errors;
  }

  transformData(
    sourceComponent: string,
    targetComponent: string,
    data: any,
  ): any {
    const interaction = COMPONENT_INTERACTIONS.find(
      (i) =>
        i.sourceComponent === sourceComponent &&
        i.targetComponent === targetComponent,
    );

    if (!interaction?.transformFunction) {
      return data;
    }

    try {
      return interaction.transformFunction(data);
    } catch (error) {
      console.error(
        `Error transforming data from ${sourceComponent} to ${targetComponent}:`,
        error,
      );
      return data;
    }
  }

  // Component interaction methods
  propagateChange(
    sourceComponent: string,
    data: any,
    hvacState: HVACState,
  ): SystemEvent[] {
    const events: SystemEvent[] = [];

    // Find all interactions from this source component
    const interactions = COMPONENT_INTERACTIONS.filter(
      (i) => i.sourceComponent === sourceComponent,
    );

    interactions.forEach((interaction) => {
      // Validate data
      const validationErrors = this.validateData(
        sourceComponent,
        interaction.targetComponent,
        data,
      );

      if (validationErrors.length > 0) {
        const errorEvent: SystemEvent = {
          id: `error_${Date.now()}_${Math.random()}`,
          timestamp: new Date(),
          sourceComponent,
          eventType: "validation_error",
          data: { errors: validationErrors, originalData: data },
          affectedComponents: [interaction.targetComponent],
        };
        events.push(errorEvent);
        this.emitEvent(errorEvent);
        return;
      }

      // Transform data
      const transformedData = this.transformData(
        sourceComponent,
        interaction.targetComponent,
        data,
      );

      // Create change event
      const changeEvent: SystemEvent = {
        id: `change_${Date.now()}_${Math.random()}`,
        timestamp: new Date(),
        sourceComponent,
        eventType: "data_change",
        data: {
          targetComponent: interaction.targetComponent,
          dataType: interaction.dataType,
          transformedData,
          originalData: data,
        },
        affectedComponents: [interaction.targetComponent],
      };

      events.push(changeEvent);
      this.emitEvent(changeEvent);
    });

    return events;
  }

  // Get system health and integration status
  getSystemHealth(): {
    overallHealth: number;
    componentHealth: Record<string, number>;
    activeDataFlows: number;
    validationErrors: number;
    lastSync: Date | null;
  } {
    const totalComponents = Object.keys(COMPONENT_REGISTRY).length;
    const healthyComponents = totalComponents - this.validationErrors.size;
    const overallHealth = (healthyComponents / totalComponents) * 100;

    const componentHealth: Record<string, number> = {};
    Object.values(COMPONENT_REGISTRY).forEach((component) => {
      const hasErrors = Array.from(this.validationErrors.keys()).some(
        (key) => key.startsWith(component) || key.endsWith(component),
      );
      componentHealth[component] = hasErrors ? 50 : 100;
    });

    const activeDataFlows = DATA_FLOWS.filter((flow) => flow.isActive).length;
    const totalValidationErrors = Array.from(
      this.validationErrors.values(),
    ).reduce((sum, errors) => sum + errors.length, 0);

    const lastSyncEvent = this.eventHistory
      .filter((e) => e.eventType === "sync_complete")
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())[0];

    return {
      overallHealth: Math.round(overallHealth),
      componentHealth,
      activeDataFlows,
      validationErrors: totalValidationErrors,
      lastSync: lastSyncEvent?.timestamp || null,
    };
  }

  // Get dependency graph for components
  getDependencyGraph(): Record<string, string[]> {
    const graph: Record<string, string[]> = {};

    Object.values(COMPONENT_REGISTRY).forEach((component) => {
      graph[component] = [];
    });

    COMPONENT_INTERACTIONS.forEach((interaction) => {
      if (!graph[interaction.targetComponent]) {
        graph[interaction.targetComponent] = [];
      }
      graph[interaction.targetComponent].push(interaction.sourceComponent);
    });

    return graph;
  }

  // Get execution order for updates
  getExecutionOrder(): string[][] {
    const dependencyGraph = this.getDependencyGraph();
    const visited = new Set<string>();
    const visiting = new Set<string>();
    const layers: string[][] = [];

    const visit = (component: string, layer: number = 0): number => {
      if (visiting.has(component)) {
        throw new Error(`Circular dependency detected involving ${component}`);
      }
      if (visited.has(component)) {
        return layer;
      }

      visiting.add(component);

      const dependencies = dependencyGraph[component] || [];
      let maxLayer = layer;

      dependencies.forEach((dep) => {
        maxLayer = Math.max(maxLayer, visit(dep, layer + 1));
      });

      visiting.delete(component);
      visited.add(component);

      // Add to appropriate layer
      while (layers.length <= maxLayer) {
        layers.push([]);
      }
      layers[maxLayer].push(component);

      return maxLayer;
    };

    Object.values(COMPONENT_REGISTRY).forEach((component) => {
      if (!visited.has(component)) {
        visit(component);
      }
    });

    return layers.reverse(); // Reverse so dependencies come first
  }

  // Clear validation errors for a component
  clearValidationErrors(component: string) {
    const keysToDelete = Array.from(this.validationErrors.keys()).filter(
      (key) => key.includes(component),
    );
    keysToDelete.forEach((key) => this.validationErrors.delete(key));
  }

  // Get all validation errors
  getAllValidationErrors(): Record<string, string[]> {
    const result: Record<string, string[]> = {};
    this.validationErrors.forEach((errors, key) => {
      result[key] = [...errors];
    });
    return result;
  }

  // Get recent events
  getRecentEvents(limit: number = 50): SystemEvent[] {
    return this.eventHistory.slice(-limit).reverse();
  }
}

// Global instance
export const systemIntegration = new SystemIntegrationManager();

// Helper functions for common operations
export const IntegrationHelpers = {
  // Calculate system completeness
  calculateCompleteness(hvacState: HVACState): number {
    let completedSteps = 0;
    const totalSteps = Object.keys(COMPONENT_REGISTRY).length;

    // Check each component for completion
    if (hvacState.projectData?.name) completedSteps++;
    if (hvacState.buildingDimensions?.length) completedSteps++;
    if (hvacState.loadEstimation?.totalCoolingLoad) completedSteps++;
    if (hvacState.currentDesign?.airflow?.totalAirflow) completedSteps++;
    if (hvacState.selectedEquipment?.length > 0) completedSteps++;
    if (hvacState.supplyDuct || hvacState.returnDuct) completedSteps++;

    return Math.round((completedSteps / totalSteps) * 100);
  },

  // Check if component dependencies are satisfied
  checkDependencies(
    component: string,
    hvacState: HVACState,
  ): { satisfied: boolean; missing: string[] } {
    const dependencyGraph = systemIntegration.getDependencyGraph();
    const dependencies = dependencyGraph[component] || [];
    const missing: string[] = [];

    dependencies.forEach((dep) => {
      switch (dep) {
        case COMPONENT_REGISTRY.BUILDING_DIMENSION:
          if (!hvacState.buildingDimensions?.length)
            missing.push("Building Dimensions");
          break;
        case COMPONENT_REGISTRY.LOAD_ESTIMATION:
          if (!hvacState.loadEstimation?.totalCoolingLoad)
            missing.push("Load Estimation");
          break;
        case COMPONENT_REGISTRY.AIRFLOW_CALCULATION:
          if (!hvacState.currentDesign?.airflow?.totalAirflow)
            missing.push("Airflow Calculation");
          break;
        // Add more dependency checks as needed
      }
    });

    return {
      satisfied: missing.length === 0,
      missing,
    };
  },

  // Get next recommended component
  getNextRecommendedComponent(hvacState: HVACState): string | null {
    const executionOrder = systemIntegration.getExecutionOrder();

    for (const layer of executionOrder) {
      for (const component of layer) {
        const dependencies = IntegrationHelpers.checkDependencies(
          component,
          hvacState,
        );
        if (dependencies.satisfied) {
          // Check if this component is already completed
          const isCompleted = IntegrationHelpers.isComponentCompleted(
            component,
            hvacState,
          );
          if (!isCompleted) {
            return component;
          }
        }
      }
    }

    return null; // All components completed
  },

  // Check if component is completed
  isComponentCompleted(component: string, hvacState: HVACState): boolean {
    switch (component) {
      case COMPONENT_REGISTRY.PROBLEM_DEFINITION:
        return !!hvacState.projectData?.name;
      case COMPONENT_REGISTRY.BUILDING_DIMENSION:
        return !!hvacState.buildingDimensions?.length;
      case COMPONENT_REGISTRY.LOAD_ESTIMATION:
        return !!hvacState.loadEstimation?.totalCoolingLoad;
      case COMPONENT_REGISTRY.AIRFLOW_CALCULATION:
        return !!hvacState.currentDesign?.airflow?.totalAirflow;
      case COMPONENT_REGISTRY.FAN_MOTORS:
        return (
          hvacState.selectedEquipment?.some((eq) => eq.type === "fan") || false
        );
      default:
        return false;
    }
  },
};
