import { useState, useEffect, useCallback } from "react";
import { useHVAC } from "@/context/HVACContext";
import {
  DataFlowIntegrationManager,
  DrawingAnalyzer,
  FileManager,
  DataFlowUtils,
  type GeneratedMTOItem,
  type FileMetadata,
  type DataFlowResult,
} from "@/lib/dataFlowIntegration";
import { useComponentIntegration } from "./useSystemIntegration";
import { COMPONENT_REGISTRY } from "@/lib/systemIntegration";

export interface DataFlowState {
  mtoItems: GeneratedMTOItem[];
  generatedFiles: FileMetadata[];
  isProcessing: boolean;
  lastProcessed: Date | null;
  totalValue: number;
  totalItems: number;
  categoryBreakdown: Record<string, { items: number; value: number }>;
  warnings: string[];
  errors: string[];
  syncStatus: "idle" | "syncing" | "success" | "error";
  dataValidation: {
    isValid: boolean;
    missingComponents: string[];
    recommendations: string[];
  };
}

export interface DataFlowActions {
  processDrawingsToMTO: () => Promise<void>;
  refreshMTO: () => Promise<void>;
  exportMTO: (format: "excel" | "csv" | "pdf") => void;
  syncWithDatabase: () => Promise<void>;
  updateMTOItem: (itemId: string, updates: Partial<GeneratedMTOItem>) => void;
  deleteMTOItem: (itemId: string) => void;
  addManualMTOItem: (
    item: Omit<GeneratedMTOItem, "id" | "generatedAt" | "lastUpdated">,
  ) => void;
  validateDataFlow: () => void;
  clearErrors: () => void;
}

export function useDataFlowIntegration(): [DataFlowState, DataFlowActions] {
  const { state } = useHVAC();
  const mtoIntegration = useComponentIntegration(COMPONENT_REGISTRY.MTO);

  const [dataFlowState, setDataFlowState] = useState<DataFlowState>({
    mtoItems: [],
    generatedFiles: [],
    isProcessing: false,
    lastProcessed: null,
    totalValue: 0,
    totalItems: 0,
    categoryBreakdown: {},
    warnings: [],
    errors: [],
    syncStatus: "idle",
    dataValidation: {
      isValid: false,
      missingComponents: [],
      recommendations: [],
    },
  });

  // Auto-process when relevant data changes
  useEffect(() => {
    const shouldAutoProcess =
      state.selectedEquipment.length > 0 ||
      state.currentDesign?.airflow?.totalAirflow ||
      (state.buildingDimensions.length && state.buildingDimensions.width);

    if (shouldAutoProcess && !dataFlowState.isProcessing) {
      // Debounce auto-processing
      const timer = setTimeout(() => {
        validateDataFlow();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [state.selectedEquipment, state.currentDesign, state.buildingDimensions]);

  // Process drawings to generate MTO
  const processDrawingsToMTO = useCallback(async () => {
    setDataFlowState((prev) => ({
      ...prev,
      isProcessing: true,
      errors: [],
      warnings: [],
    }));

    try {
      // Collect drawing data from current state
      const drawingData = {
        technicalDrawings: state.currentDesign?.technicalDrawings || [],
        planElements: state.currentDesign?.planElements || [],
      };

      const result: DataFlowResult =
        await DataFlowIntegrationManager.processDrawingsToMTO(
          state,
          drawingData,
        );

      setDataFlowState((prev) => ({
        ...prev,
        mtoItems: result.mtoItems,
        generatedFiles: result.generatedFiles,
        totalValue: result.totalValue,
        totalItems: result.totalItems,
        categoryBreakdown: result.categoryBreakdown,
        warnings: result.warnings,
        errors: result.errors,
        lastProcessed: new Date(),
        isProcessing: false,
      }));

      // Notify system integration
      mtoIntegration.notifyChange({
        mtoItems: result.mtoItems,
        totalValue: result.totalValue,
        categoryBreakdown: result.categoryBreakdown,
      });
    } catch (error) {
      setDataFlowState((prev) => ({
        ...prev,
        errors: [...prev.errors, `Processing failed: ${error}`],
        isProcessing: false,
      }));
    }
  }, [state, mtoIntegration]);

  // Refresh MTO data
  const refreshMTO = useCallback(async () => {
    await processDrawingsToMTO();
  }, [processDrawingsToMTO]);

  // Export MTO in various formats
  const exportMTO = useCallback(
    (format: "excel" | "csv" | "pdf") => {
      try {
        if (dataFlowState.mtoItems.length === 0) {
          setDataFlowState((prev) => ({
            ...prev,
            errors: [...prev.errors, "No MTO items to export"],
          }));
          return;
        }

        let content: string;
        let fileName: string;
        let mimeType: string;

        switch (format) {
          case "csv":
            content = generateCSV(dataFlowState.mtoItems);
            fileName = `MTO_${new Date().toISOString().split("T")[0]}.csv`;
            mimeType = "text/csv";
            break;
          case "pdf":
            content = DataFlowUtils.generateMTOReport(dataFlowState.mtoItems);
            fileName = `MTO_Report_${new Date().toISOString().split("T")[0]}.txt`;
            mimeType = "text/plain";
            break;
          default:
            // Excel format - simplified as CSV for demo
            content = generateCSV(dataFlowState.mtoItems);
            fileName = `MTO_${new Date().toISOString().split("T")[0]}.csv`;
            mimeType = "text/csv";
        }

        // Create and download file
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = fileName;
        link.click();
        URL.revokeObjectURL(url);

        // Log export
        mtoIntegration.notifyChange({
          action: "export",
          format,
          fileName,
          itemCount: dataFlowState.mtoItems.length,
        });
      } catch (error) {
        setDataFlowState((prev) => ({
          ...prev,
          errors: [...prev.errors, `Export failed: ${error}`],
        }));
      }
    },
    [dataFlowState.mtoItems, mtoIntegration],
  );

  // Sync with database
  const syncWithDatabase = useCallback(async () => {
    setDataFlowState((prev) => ({ ...prev, syncStatus: "syncing" }));

    try {
      const result = await DataFlowIntegrationManager.syncWithFileDatabase(
        dataFlowState.mtoItems,
        dataFlowState.generatedFiles,
      );

      if (result.success) {
        setDataFlowState((prev) => ({ ...prev, syncStatus: "success" }));

        // Auto-clear success status after 3 seconds
        setTimeout(() => {
          setDataFlowState((prev) => ({ ...prev, syncStatus: "idle" }));
        }, 3000);
      } else {
        setDataFlowState((prev) => ({
          ...prev,
          syncStatus: "error",
          errors: [...prev.errors, ...result.errors],
        }));
      }
    } catch (error) {
      setDataFlowState((prev) => ({
        ...prev,
        syncStatus: "error",
        errors: [...prev.errors, `Sync failed: ${error}`],
      }));
    }
  }, [dataFlowState.mtoItems, dataFlowState.generatedFiles]);

  // Update MTO item
  const updateMTOItem = useCallback(
    (itemId: string, updates: Partial<GeneratedMTOItem>) => {
      setDataFlowState((prev) => ({
        ...prev,
        mtoItems: prev.mtoItems.map((item) =>
          item.id === itemId
            ? { ...item, ...updates, lastUpdated: new Date() }
            : item,
        ),
      }));

      // Recalculate totals
      setDataFlowState((prev) => {
        const totalValue = prev.mtoItems.reduce(
          (sum, item) => sum + item.totalCost,
          0,
        );
        return { ...prev, totalValue };
      });
    },
    [],
  );

  // Delete MTO item
  const deleteMTOItem = useCallback((itemId: string) => {
    setDataFlowState((prev) => {
      const newItems = prev.mtoItems.filter((item) => item.id !== itemId);
      const totalValue = newItems.reduce(
        (sum, item) => sum + item.totalCost,
        0,
      );
      return {
        ...prev,
        mtoItems: newItems,
        totalItems: newItems.length,
        totalValue,
      };
    });
  }, []);

  // Add manual MTO item
  const addManualMTOItem = useCallback(
    (
      itemData: Omit<GeneratedMTOItem, "id" | "generatedAt" | "lastUpdated">,
    ) => {
      const newItem: GeneratedMTOItem = {
        ...itemData,
        id: `mto-manual-${Date.now()}`,
        generatedAt: new Date(),
        lastUpdated: new Date(),
      };

      setDataFlowState((prev) => ({
        ...prev,
        mtoItems: [...prev.mtoItems, newItem],
        totalItems: prev.totalItems + 1,
        totalValue: prev.totalValue + newItem.totalCost,
      }));
    },
    [],
  );

  // Validate data flow
  const validateDataFlow = useCallback(() => {
    const validation = DataFlowIntegrationManager.validateDataFlow(state);
    setDataFlowState((prev) => ({
      ...prev,
      dataValidation: validation,
    }));
  }, [state]);

  // Clear errors
  const clearErrors = useCallback(() => {
    setDataFlowState((prev) => ({
      ...prev,
      errors: [],
      warnings: [],
    }));
  }, []);

  // Actions object
  const actions: DataFlowActions = {
    processDrawingsToMTO,
    refreshMTO,
    exportMTO,
    syncWithDatabase,
    updateMTOItem,
    deleteMTOItem,
    addManualMTOItem,
    validateDataFlow,
    clearErrors,
  };

  return [dataFlowState, actions];
}

// Helper function to generate CSV content
function generateCSV(mtoItems: GeneratedMTOItem[]): string {
  const headers = [
    "Item Code",
    "Description",
    "Specification",
    "Unit",
    "Quantity",
    "Unit Cost",
    "Total Cost",
    "Category",
    "Work Package",
    "Priority",
    "Lead Time",
    "Supplier",
    "Status",
    "Notes",
  ];

  const rows = mtoItems.map((item) => [
    item.itemCode,
    item.description,
    item.specification,
    item.unit,
    item.quantity.toString(),
    item.unitCost.toString(),
    item.totalCost.toString(),
    item.category,
    item.workPackage,
    item.priority,
    item.leadTime.toString(),
    item.supplier,
    item.status,
    item.notes,
  ]);

  return [headers, ...rows]
    .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","))
    .join("\n");
}

// Hook for MTO item management
export function useMTOItemManagement() {
  const [dataFlowState, actions] = useDataFlowIntegration();

  // Filter and search functions
  const filterItems = useCallback(
    (
      items: GeneratedMTOItem[],
      filters: {
        search?: string;
        category?: string;
        priority?: string;
        status?: string;
        workPackage?: string;
      },
    ) => {
      return items.filter((item) => {
        if (filters.search) {
          const searchTerm = filters.search.toLowerCase();
          if (
            !item.description.toLowerCase().includes(searchTerm) &&
            !item.itemCode.toLowerCase().includes(searchTerm) &&
            !item.specification.toLowerCase().includes(searchTerm)
          ) {
            return false;
          }
        }

        if (
          filters.category &&
          filters.category !== "all" &&
          item.category !== filters.category
        ) {
          return false;
        }

        if (
          filters.priority &&
          filters.priority !== "all" &&
          item.priority !== filters.priority
        ) {
          return false;
        }

        if (
          filters.status &&
          filters.status !== "all" &&
          item.status !== filters.status
        ) {
          return false;
        }

        if (
          filters.workPackage &&
          filters.workPackage !== "all" &&
          item.workPackage !== filters.workPackage
        ) {
          return false;
        }

        return true;
      });
    },
    [],
  );

  // Sort functions
  const sortItems = useCallback(
    (
      items: GeneratedMTOItem[],
      sortBy:
        | "code"
        | "description"
        | "cost"
        | "quantity"
        | "priority"
        | "leadTime",
      direction: "asc" | "desc" = "asc",
    ) => {
      return [...items].sort((a, b) => {
        let comparison = 0;

        switch (sortBy) {
          case "code":
            comparison = a.itemCode.localeCompare(b.itemCode);
            break;
          case "description":
            comparison = a.description.localeCompare(b.description);
            break;
          case "cost":
            comparison = a.totalCost - b.totalCost;
            break;
          case "quantity":
            comparison = a.quantity - b.quantity;
            break;
          case "priority":
            const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
            comparison = priorityOrder[a.priority] - priorityOrder[b.priority];
            break;
          case "leadTime":
            comparison = a.leadTime - b.leadTime;
            break;
        }

        return direction === "desc" ? -comparison : comparison;
      });
    },
    [],
  );

  // Get summary statistics
  const getSummary = useCallback((items: GeneratedMTOItem[]) => {
    return {
      totalItems: items.length,
      totalValue: items.reduce((sum, item) => sum + item.totalCost, 0),
      averageCost:
        items.length > 0
          ? items.reduce((sum, item) => sum + item.totalCost, 0) / items.length
          : 0,
      criticalItems: items.filter((item) => item.priority === "critical")
        .length,
      pendingItems: items.filter((item) => item.status === "pending").length,
      longestLeadTime: Math.max(...items.map((item) => item.leadTime), 0),
      categories: [...new Set(items.map((item) => item.category))].length,
      workPackages: [...new Set(items.map((item) => item.workPackage))].length,
    };
  }, []);

  return {
    ...dataFlowState,
    ...actions,
    filterItems,
    sortItems,
    getSummary,
  };
}
