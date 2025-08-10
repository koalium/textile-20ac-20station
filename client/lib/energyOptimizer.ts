import { HVACState } from "../context/HVACContext";

export interface EnergyOptimizationRule {
  id: string;
  name: string;
  category: "equipment" | "controls" | "design" | "operation";
  priority: "high" | "medium" | "low";
  description: string;
  potentialSavings: {
    energy: number; // percentage
    cost: number; // annual USD
    co2: number; // kg CO2 equivalent
  };
  implementation: {
    cost: number; // USD
    complexity: "simple" | "moderate" | "complex";
    timeframe: string;
  };
  conditions: (state: HVACState) => boolean;
  recommendation: string;
  action?: () => void;
}

export interface OptimizationAnalysis {
  currentEfficiency: number;
  potentialEfficiency: number;
  recommendations: EnergyOptimizationRule[];
  totalSavings: {
    energy: number;
    cost: number;
    co2: number;
    paybackPeriod: number;
  };
  score: {
    overall: number;
    equipment: number;
    controls: number;
    design: number;
    operation: number;
  };
}

export interface RealTimeMetrics {
  energyConsumption: number; // kWh
  efficiency: number; // percentage
  carbonFootprint: number; // kg CO2
  operatingCost: number; // USD/hour
  systemLoad: number; // percentage
  temperature: {
    supply: number;
    return: number;
    ambient: number;
  };
  pressure: {
    supply: number;
    return: number;
  };
  airflow: {
    supply: number;
    return: number;
    outside: number;
  };
}

class AIEnergyOptimizer {
  private rules: EnergyOptimizationRule[] = [
    {
      id: "variable-speed-drives",
      name: "Implement Variable Speed Drives",
      category: "equipment",
      priority: "high",
      description:
        "Add variable frequency drives (VFDs) to fan motors for dynamic speed control",
      potentialSavings: {
        energy: 25,
        cost: 12000,
        co2: 8500,
      },
      implementation: {
        cost: 15000,
        complexity: "moderate",
        timeframe: "2-4 weeks",
      },
      conditions: (state) => {
        const hasFixedSpeedFans = state.fanMotors?.some(
          (fan) => !fan.variableSpeed,
        );
        const highEnergyUsage = this.calculateEnergyUsage(state) > 50;
        return hasFixedSpeedFans && highEnergyUsage;
      },
      recommendation:
        "Replace fixed-speed fan motors with VFD-controlled motors to reduce energy consumption by up to 25%",
    },
    {
      id: "economizer-optimization",
      name: "Optimize Economizer Operation",
      category: "controls",
      priority: "high",
      description: "Implement intelligent economizer controls for free cooling",
      potentialSavings: {
        energy: 20,
        cost: 8000,
        co2: 6000,
      },
      implementation: {
        cost: 5000,
        complexity: "simple",
        timeframe: "1-2 weeks",
      },
      conditions: (state) => {
        const hasEconomizer = state.airWasher?.economizer;
        const climate = state.buildingDimensions?.climate;
        return !hasEconomizer && (climate === "mixed" || climate === "cold");
      },
      recommendation:
        "Install economizer controls to use outside air for cooling when conditions are favorable",
    },
    {
      id: "demand-controlled-ventilation",
      name: "Demand-Controlled Ventilation",
      category: "controls",
      priority: "high",
      description:
        "Implement CO2-based ventilation control to optimize fresh air intake",
      potentialSavings: {
        energy: 15,
        cost: 6000,
        co2: 4500,
      },
      implementation: {
        cost: 8000,
        complexity: "moderate",
        timeframe: "2-3 weeks",
      },
      conditions: (state) => {
        const hasVariableOA = state.ductVentilation?.variableOutsideAir;
        const highOccupancy = (state.buildingDimensions?.occupancy || 0) > 50;
        return !hasVariableOA && highOccupancy;
      },
      recommendation:
        "Install CO2 sensors and controls to automatically adjust ventilation based on occupancy",
    },
    {
      id: "heat-recovery",
      name: "Energy Recovery Ventilation",
      category: "equipment",
      priority: "medium",
      description:
        "Add heat recovery systems to capture energy from exhaust air",
      potentialSavings: {
        energy: 30,
        cost: 15000,
        co2: 11000,
      },
      implementation: {
        cost: 25000,
        complexity: "complex",
        timeframe: "4-6 weeks",
      },
      conditions: (state) => {
        const hasHeatRecovery = state.heatExchangers?.some(
          (hx) => hx.type === "heat-recovery",
        );
        const highVentilationLoad =
          (state.airflowCalculation?.outsideAirflow || 0) > 1000;
        return !hasHeatRecovery && highVentilationLoad;
      },
      recommendation:
        "Install energy recovery ventilators to pre-condition incoming air using exhaust air energy",
    },
    {
      id: "smart-scheduling",
      name: "Smart Scheduling Optimization",
      category: "operation",
      priority: "medium",
      description:
        "Implement AI-driven scheduling based on occupancy patterns and weather",
      potentialSavings: {
        energy: 18,
        cost: 9000,
        co2: 6800,
      },
      implementation: {
        cost: 3000,
        complexity: "simple",
        timeframe: "1 week",
      },
      conditions: (state) => {
        const hasAdvancedControls = state.plc?.advancedControls;
        return !hasAdvancedControls;
      },
      recommendation:
        "Implement machine learning algorithms to optimize system operation schedules",
    },
    {
      id: "duct-sealing",
      name: "Duct Sealing and Insulation",
      category: "design",
      priority: "medium",
      description:
        "Improve ductwork sealing to reduce air leakage and energy loss",
      potentialSavings: {
        energy: 12,
        cost: 4000,
        co2: 3000,
      },
      implementation: {
        cost: 6000,
        complexity: "moderate",
        timeframe: "2-3 weeks",
      },
      conditions: (state) => {
        const ductEfficiency = state.ductVentilation?.efficiency || 85;
        return ductEfficiency < 90;
      },
      recommendation:
        "Seal and insulate ductwork to improve system efficiency and reduce energy losses",
    },
    {
      id: "high-efficiency-filters",
      name: "High-Efficiency Filter Optimization",
      category: "equipment",
      priority: "low",
      description:
        "Balance filtration efficiency with pressure drop for optimal energy use",
      potentialSavings: {
        energy: 8,
        cost: 2500,
        co2: 1800,
      },
      implementation: {
        cost: 1500,
        complexity: "simple",
        timeframe: "1 week",
      },
      conditions: (state) => {
        const filterPressureDrop = state.rotaryFiltration?.pressureDrop || 0;
        return filterPressureDrop > 2; // inches of water
      },
      recommendation:
        "Optimize filter selection to balance air quality requirements with energy efficiency",
    },
    {
      id: "zone-temperature-control",
      name: "Enhanced Zone Temperature Control",
      category: "controls",
      priority: "medium",
      description:
        "Implement advanced zone control to reduce over-conditioning",
      potentialSavings: {
        energy: 22,
        cost: 11000,
        co2: 8200,
      },
      implementation: {
        cost: 12000,
        complexity: "moderate",
        timeframe: "3-4 weeks",
      },
      conditions: (state) => {
        const hasZoneControl = state.damperCoil?.zoneControl;
        const multipleZones = (state.buildingDimensions?.zones || 1) > 1;
        return !hasZoneControl && multipleZones;
      },
      recommendation:
        "Install advanced zone controls with individual temperature sensors and dampers",
    },
  ];

  private calculateEnergyUsage(state: HVACState): number {
    // Simplified energy usage calculation
    const baseLoad = state.loadEstimation?.coolingLoad || 0;
    const fanPower =
      state.fanMotors?.reduce((total, fan) => total + (fan.power || 0), 0) || 0;
    const efficiency = state.equipmentSelection?.efficiency || 1;

    return (baseLoad + fanPower) / efficiency;
  }

  private calculateCurrentEfficiency(state: HVACState): number {
    // Calculate overall system efficiency based on components
    const equipmentEff = state.equipmentSelection?.efficiency || 0.8;
    const ductEff = (state.ductVentilation?.efficiency || 85) / 100;
    const controlEff = state.plc?.efficiency || 0.9;
    const filterEff = 1 - (state.rotaryFiltration?.pressureDrop || 1) * 0.05;

    return equipmentEff * ductEff * controlEff * filterEff;
  }

  private generateRealTimeMetrics(state: HVACState): RealTimeMetrics {
    const energyUsage = this.calculateEnergyUsage(state);
    const efficiency = this.calculateCurrentEfficiency(state);

    return {
      energyConsumption: energyUsage,
      efficiency: efficiency * 100,
      carbonFootprint: energyUsage * 0.5, // kg CO2 per kWh
      operatingCost: energyUsage * 0.12, // USD per kWh
      systemLoad: Math.min(100, (energyUsage / 100) * 100),
      temperature: {
        supply: state.damperCoil?.supplyTemperature || 55,
        return: state.damperCoil?.returnTemperature || 75,
        ambient: 72,
      },
      pressure: {
        supply: state.ductVentilation?.supplyPressure || 2.5,
        return: state.ductVentilation?.returnPressure || 0.5,
      },
      airflow: {
        supply: state.airflowCalculation?.supplyAirflow || 1000,
        return: state.airflowCalculation?.returnAirflow || 900,
        outside: state.airflowCalculation?.outsideAirflow || 200,
      },
    };
  }

  public analyzeSystem(state: HVACState): OptimizationAnalysis {
    const currentEfficiency = this.calculateCurrentEfficiency(state);
    const applicableRules = this.rules.filter((rule) => rule.conditions(state));

    // Sort by priority and potential savings
    const recommendations = applicableRules.sort((a, b) => {
      const priorityWeight = { high: 3, medium: 2, low: 1 };
      const aPriority = priorityWeight[a.priority];
      const bPriority = priorityWeight[b.priority];

      if (aPriority !== bPriority) {
        return bPriority - aPriority;
      }

      return b.potentialSavings.energy - a.potentialSavings.energy;
    });

    const totalSavings = recommendations.reduce(
      (acc, rule) => ({
        energy: acc.energy + rule.potentialSavings.energy,
        cost: acc.cost + rule.potentialSavings.cost,
        co2: acc.co2 + rule.potentialSavings.co2,
      }),
      { energy: 0, cost: 0, co2: 0 },
    );

    const totalImplementationCost = recommendations.reduce(
      (acc, rule) => acc + rule.implementation.cost,
      0,
    );
    const paybackPeriod = totalImplementationCost / (totalSavings.cost || 1);

    // Calculate category scores
    const categoryScores = {
      equipment: this.calculateCategoryScore(state, "equipment"),
      controls: this.calculateCategoryScore(state, "controls"),
      design: this.calculateCategoryScore(state, "design"),
      operation: this.calculateCategoryScore(state, "operation"),
    };

    const overallScore =
      Object.values(categoryScores).reduce((sum, score) => sum + score, 0) / 4;

    return {
      currentEfficiency: currentEfficiency * 100,
      potentialEfficiency: Math.min(
        100,
        (currentEfficiency + totalSavings.energy / 100) * 100,
      ),
      recommendations,
      totalSavings: {
        ...totalSavings,
        paybackPeriod,
      },
      score: {
        overall: overallScore,
        ...categoryScores,
      },
    };
  }

  private calculateCategoryScore(state: HVACState, category: string): number {
    const categoryRules = this.rules.filter(
      (rule) => rule.category === category,
    );
    const applicableRules = categoryRules.filter((rule) =>
      rule.conditions(state),
    );

    // Score is based on how many optimization opportunities exist
    const opportunityRatio = applicableRules.length / categoryRules.length;
    return Math.max(0, Math.min(100, 100 - opportunityRatio * 100));
  }

  public getRealTimeMetrics(state: HVACState): RealTimeMetrics {
    return this.generateRealTimeMetrics(state);
  }

  public getOptimizationTrends(
    state: HVACState,
    timeframe: "hour" | "day" | "week" | "month",
  ): Array<{
    timestamp: string;
    efficiency: number;
    energyConsumption: number;
    cost: number;
  }> {
    // Generate trend data (in real implementation, this would come from historical data)
    const points =
      timeframe === "hour"
        ? 60
        : timeframe === "day"
          ? 24
          : timeframe === "week"
            ? 7
            : 30;
    const baseEfficiency = this.calculateCurrentEfficiency(state) * 100;
    const baseEnergy = this.calculateEnergyUsage(state);

    return Array.from({ length: points }, (_, i) => {
      const variation =
        Math.sin((i / points) * Math.PI * 2) * 10 + (Math.random() - 0.5) * 5;
      const efficiency = Math.max(0, Math.min(100, baseEfficiency + variation));
      const energyConsumption =
        baseEnergy * (1 + ((100 - efficiency) / 100) * 0.3);

      return {
        timestamp: new Date(
          Date.now() -
            (points - i) *
              (timeframe === "hour"
                ? 60000
                : timeframe === "day"
                  ? 3600000
                  : timeframe === "week"
                    ? 86400000
                    : 2628000000),
        ).toISOString(),
        efficiency,
        energyConsumption,
        cost: energyConsumption * 0.12,
      };
    });
  }

  public applyOptimization(
    state: HVACState,
    ruleId: string,
  ): Partial<HVACState> {
    const rule = this.rules.find((r) => r.id === ruleId);
    if (!rule) return {};

    // Apply the optimization to the state
    const updates: Partial<HVACState> = {};

    switch (ruleId) {
      case "variable-speed-drives":
        updates.fanMotors = state.fanMotors?.map((fan) => ({
          ...fan,
          variableSpeed: true,
          efficiency: (fan.efficiency || 0.85) * 1.15,
        }));
        break;

      case "economizer-optimization":
        updates.airWasher = {
          ...state.airWasher,
          economizer: true,
          efficiency: (state.airWasher?.efficiency || 0.8) * 1.2,
        };
        break;

      case "demand-controlled-ventilation":
        updates.ductVentilation = {
          ...state.ductVentilation,
          variableOutsideAir: true,
          co2Control: true,
        };
        break;

      case "smart-scheduling":
        updates.plc = {
          ...state.plc,
          advancedControls: true,
          aiOptimization: true,
        };
        break;

      case "zone-temperature-control":
        updates.damperCoil = {
          ...state.damperCoil,
          zoneControl: true,
          numberOfZones: state.buildingDimensions?.zones || 1,
        };
        break;

      default:
        break;
    }

    return updates;
  }
}

export const energyOptimizer = new AIEnergyOptimizer();

// Legacy function exports for backward compatibility
export const analyzeEnergyPerformance = (
  state: HVACState,
): Promise<OptimizationAnalysis> => {
  return Promise.resolve(energyOptimizer.analyzeSystem(state));
};

export const generateEnergyReport = (
  analysis: OptimizationAnalysis,
): string => {
  return JSON.stringify(
    {
      timestamp: new Date().toISOString(),
      systemEfficiency: {
        current: analysis.currentEfficiency,
        potential: analysis.potentialEfficiency,
      },
      recommendations: analysis.recommendations,
      totalSavings: analysis.totalSavings,
      scores: analysis.score,
    },
    null,
    2,
  );
};

// Additional legacy exports that might be needed
export class EnergyOptimizer extends AIEnergyOptimizer {}

export interface EnergyMetrics extends RealTimeMetrics {}
export interface OptimizationRecommendation extends EnergyOptimizationRule {}
export interface OptimizationScenario {
  id: string;
  name: string;
  description: string;
  appliedOptimizations: string[];
  projectedSavings: {
    energy: number;
    cost: number;
    co2: number;
  };
}
