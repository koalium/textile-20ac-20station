import { useState, useEffect, useCallback } from "react";
import { useHVAC } from "../context/HVACContext";
import {
  energyOptimizer,
  OptimizationAnalysis,
  RealTimeMetrics,
  EnergyOptimizationRule,
} from "../lib/energyOptimizer";

export interface EnergyOptimizationState {
  isAnalyzing: boolean;
  analysis: OptimizationAnalysis | null;
  realTimeMetrics: RealTimeMetrics | null;
  trends: Array<{
    timestamp: string;
    efficiency: number;
    energyConsumption: number;
    cost: number;
  }>;
  selectedTimeframe: "hour" | "day" | "week" | "month";
  autoOptimizationEnabled: boolean;
  appliedOptimizations: string[];
  lastUpdated: Date | null;
}

export interface EnergyOptimizationActions {
  analyzeSystem: () => Promise<void>;
  refreshMetrics: () => void;
  setTimeframe: (timeframe: "hour" | "day" | "week" | "month") => void;
  applyOptimization: (ruleId: string) => Promise<void>;
  toggleAutoOptimization: () => void;
  resetOptimizations: () => void;
  exportOptimizationReport: () => string;
  getRecommendationsByCategory: (category: string) => EnergyOptimizationRule[];
  calculateROI: (ruleId: string) => {
    paybackPeriod: number;
    roi: number;
    npv: number;
  };
}

export function useEnergyOptimization(): EnergyOptimizationState &
  EnergyOptimizationActions {
  const { state, dispatch } = useHVAC();

  const [optimizationState, setOptimizationState] =
    useState<EnergyOptimizationState>({
      isAnalyzing: false,
      analysis: null,
      realTimeMetrics: null,
      trends: [],
      selectedTimeframe: "day",
      autoOptimizationEnabled: false,
      appliedOptimizations: [],
      lastUpdated: null,
    });

  // Auto-refresh metrics every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      refreshMetrics();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // Analyze system when HVAC state changes significantly
  useEffect(() => {
    const significantChanges = [
      "equipmentSelection",
      "fanMotors",
      "damperCoil",
      "ductVentilation",
      "buildingDimensions",
    ];

    // Check if any significant changes occurred (simplified check)
    if (state.buildingDimensions || state.equipmentSelection) {
      analyzeSystem();
    }
  }, [
    state.buildingDimensions,
    state.equipmentSelection,
    state.fanMotors,
    state.damperCoil,
  ]);

  const analyzeSystem = useCallback(async (): Promise<void> => {
    setOptimizationState((prev) => ({ ...prev, isAnalyzing: true }));

    try {
      // Simulate analysis delay for realistic UX
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const analysis = energyOptimizer.analyzeSystem(state);
      const realTimeMetrics = energyOptimizer.getRealTimeMetrics(state);
      const trends = energyOptimizer.getOptimizationTrends(
        state,
        optimizationState.selectedTimeframe,
      );

      setOptimizationState((prev) => ({
        ...prev,
        analysis,
        realTimeMetrics,
        trends,
        lastUpdated: new Date(),
        isAnalyzing: false,
      }));
    } catch (error) {
      console.error("Energy optimization analysis failed:", error);
      setOptimizationState((prev) => ({ ...prev, isAnalyzing: false }));
    }
  }, [state, optimizationState.selectedTimeframe]);

  const refreshMetrics = useCallback(() => {
    const realTimeMetrics = energyOptimizer.getRealTimeMetrics(state);
    const trends = energyOptimizer.getOptimizationTrends(
      state,
      optimizationState.selectedTimeframe,
    );

    setOptimizationState((prev) => ({
      ...prev,
      realTimeMetrics,
      trends,
      lastUpdated: new Date(),
    }));
  }, [state, optimizationState.selectedTimeframe]);

  const setTimeframe = useCallback(
    (timeframe: "hour" | "day" | "week" | "month") => {
      setOptimizationState((prev) => ({
        ...prev,
        selectedTimeframe: timeframe,
      }));

      // Regenerate trends for new timeframe
      const trends = energyOptimizer.getOptimizationTrends(state, timeframe);
      setOptimizationState((prev) => ({ ...prev, trends }));
    },
    [state],
  );

  const applyOptimization = useCallback(
    async (ruleId: string): Promise<void> => {
      if (optimizationState.appliedOptimizations.includes(ruleId)) {
        return; // Already applied
      }

      try {
        const updates = energyOptimizer.applyOptimization(state, ruleId);

        // Apply updates to HVAC state
        Object.entries(updates).forEach(([key, value]) => {
          dispatch({
            type: "UPDATE_SECTION",
            payload: { section: key, data: value },
          });
        });

        // Track applied optimization
        setOptimizationState((prev) => ({
          ...prev,
          appliedOptimizations: [...prev.appliedOptimizations, ruleId],
        }));

        // Re-analyze system after applying optimization
        await analyzeSystem();
      } catch (error) {
        console.error("Failed to apply optimization:", error);
      }
    },
    [state, dispatch, optimizationState.appliedOptimizations, analyzeSystem],
  );

  const toggleAutoOptimization = useCallback(() => {
    setOptimizationState((prev) => ({
      ...prev,
      autoOptimizationEnabled: !prev.autoOptimizationEnabled,
    }));
  }, []);

  const resetOptimizations = useCallback(() => {
    setOptimizationState((prev) => ({
      ...prev,
      appliedOptimizations: [],
      analysis: null,
    }));

    // Re-analyze system
    analyzeSystem();
  }, [analyzeSystem]);

  const exportOptimizationReport = useCallback((): string => {
    if (!optimizationState.analysis) return "";

    const report = {
      timestamp: new Date().toISOString(),
      systemEfficiency: {
        current: optimizationState.analysis.currentEfficiency,
        potential: optimizationState.analysis.potentialEfficiency,
      },
      recommendations: optimizationState.analysis.recommendations.map(
        (rec) => ({
          name: rec.name,
          category: rec.category,
          priority: rec.priority,
          description: rec.description,
          potentialSavings: rec.potentialSavings,
          implementation: rec.implementation,
          applied: optimizationState.appliedOptimizations.includes(rec.id),
        }),
      ),
      totalSavings: optimizationState.analysis.totalSavings,
      scores: optimizationState.analysis.score,
      realTimeMetrics: optimizationState.realTimeMetrics,
      appliedOptimizations: optimizationState.appliedOptimizations,
    };

    return JSON.stringify(report, null, 2);
  }, [optimizationState]);

  const getRecommendationsByCategory = useCallback(
    (category: string): EnergyOptimizationRule[] => {
      return (
        optimizationState.analysis?.recommendations.filter(
          (rec) => rec.category === category,
        ) || []
      );
    },
    [optimizationState.analysis],
  );

  const calculateROI = useCallback(
    (ruleId: string): { paybackPeriod: number; roi: number; npv: number } => {
      const rule = optimizationState.analysis?.recommendations.find(
        (r) => r.id === ruleId,
      );
      if (!rule) return { paybackPeriod: 0, roi: 0, npv: 0 };

      const annualSavings = rule.potentialSavings.cost;
      const implementationCost = rule.implementation.cost;
      const paybackPeriod = implementationCost / annualSavings;
      const roi =
        ((annualSavings * 10 - implementationCost) / implementationCost) * 100; // 10-year ROI

      // NPV calculation (simplified, 5% discount rate, 10 years)
      const discountRate = 0.05;
      const years = 10;
      let npv = -implementationCost;
      for (let year = 1; year <= years; year++) {
        npv += annualSavings / Math.pow(1 + discountRate, year);
      }

      return { paybackPeriod, roi, npv };
    },
    [optimizationState.analysis],
  );

  // Auto-optimization logic
  useEffect(() => {
    if (
      optimizationState.autoOptimizationEnabled &&
      optimizationState.analysis
    ) {
      const highPriorityRecs =
        optimizationState.analysis.recommendations.filter(
          (rec) =>
            rec.priority === "high" &&
            !optimizationState.appliedOptimizations.includes(rec.id) &&
            rec.implementation.complexity === "simple",
        );

      // Apply simple, high-priority optimizations automatically
      highPriorityRecs.forEach((rec) => {
        const roi = calculateROI(rec.id);
        if (roi.paybackPeriod < 2) {
          // Less than 2 years payback
          applyOptimization(rec.id);
        }
      });
    }
  }, [optimizationState.autoOptimizationEnabled, optimizationState.analysis]);

  return {
    ...optimizationState,
    analyzeSystem,
    refreshMetrics,
    setTimeframe,
    applyOptimization,
    toggleAutoOptimization,
    resetOptimizations,
    exportOptimizationReport,
    getRecommendationsByCategory,
    calculateROI,
  };
}
