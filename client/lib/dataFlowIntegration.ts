import { HVACState } from "@/context/HVACContext";
import { systemIntegration, COMPONENT_REGISTRY } from "./systemIntegration";

// Types for data flow integration
export interface DrawingElement {
  id: string;
  type: "duct" | "equipment" | "connection" | "component" | "annotation";
  category: string;
  specifications: any;
  quantity: number;
  position: { x: number; y: number };
  dimensions?: { width: number; height: number; depth?: number };
  material?: string;
  partNumber?: string;
  supplier?: string;
  cost?: number;
}

export interface GeneratedMTOItem {
  id: string;
  sourceDrawingId?: string;
  sourceElementId?: string;
  workPackage: string;
  itemCode: string;
  description: string;
  specification: string;
  unit: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
  category: string;
  priority: "critical" | "high" | "medium" | "low";
  leadTime: number; // weeks
  supplier: string;
  notes: string;
  status: "pending" | "approved" | "ordered" | "received" | "installed";
  generatedAt: Date;
  lastUpdated: Date;
}

export interface FileMetadata {
  id: string;
  fileName: string;
  fileType: "drawing" | "mto" | "calculation" | "specification" | "report";
  associatedComponents: string[];
  generatedFrom?: string;
  relatedFiles: string[];
  version: string;
  status: "draft" | "review" | "approved" | "archived";
  lastModified: Date;
  tags: string[];
}

export interface DataFlowResult {
  mtoItems: GeneratedMTOItem[];
  totalItems: number;
  totalValue: number;
  categoryBreakdown: Record<string, { items: number; value: number }>;
  generatedFiles: FileMetadata[];
  warnings: string[];
  errors: string[];
}

// Drawing element extraction and analysis
export class DrawingAnalyzer {
  // Extract MTO items from technical drawings
  static extractMTOFromTechnicalDrawings(
    drawings: any[],
    hvacState: HVACState,
  ): GeneratedMTOItem[] {
    const mtoItems: GeneratedMTOItem[] = [];
    let itemCounter = 1;

    drawings.forEach((drawing) => {
      if (!drawing.elements) return;

      drawing.elements.forEach((element: any) => {
        const mtoItem = this.convertElementToMTOItem(
          element,
          drawing.id,
          itemCounter++,
        );
        if (mtoItem) {
          mtoItems.push(mtoItem);
        }
      });
    });

    // Add items from HVAC system data
    if (hvacState.selectedEquipment?.length > 0) {
      hvacState.selectedEquipment.forEach((equipment) => {
        const mtoItem: GeneratedMTOItem = {
          id: `mto-eq-${equipment.id}`,
          sourceDrawingId: undefined,
          sourceElementId: equipment.id,
          workPackage: "WP-01 Mechanical Equipment",
          itemCode: equipment.partNumber || `EQ-${equipment.id}`,
          description: equipment.description || equipment.name,
          specification: this.generateEquipmentSpec(equipment),
          unit: "ea",
          quantity: equipment.quantity || 1,
          unitCost: equipment.unitPrice || 0,
          totalCost: (equipment.quantity || 1) * (equipment.unitPrice || 0),
          category: equipment.type || "equipment",
          priority: "high",
          leadTime: 8,
          supplier: equipment.manufacturer || "TBD",
          notes: `Selected equipment: ${equipment.type}`,
          status: "pending",
          generatedAt: new Date(),
          lastUpdated: new Date(),
        };
        mtoItems.push(mtoItem);
      });
    }

    // Add ductwork items
    if (hvacState.supplyDuct || hvacState.returnDuct) {
      mtoItems.push(...this.generateDuctworkMTO(hvacState));
    }

    return mtoItems;
  }

  // Extract MTO items from plan drawings
  static extractMTOFromPlanDrawings(
    elements: any[],
    hvacState: HVACState,
  ): GeneratedMTOItem[] {
    const mtoItems: GeneratedMTOItem[] = [];
    let itemCounter = 1000;

    elements.forEach((element) => {
      const mtoItem = this.convertElementToMTOItem(
        element,
        "plan-drawing",
        itemCounter++,
      );
      if (mtoItem) {
        mtoItems.push(mtoItem);
      }
    });

    return mtoItems;
  }

  private static convertElementToMTOItem(
    element: any,
    drawingId: string,
    itemNumber: number,
  ): GeneratedMTOItem | null {
    if (!element.type || element.type === "annotation") return null;

    const baseItem: GeneratedMTOItem = {
      id: `mto-${drawingId}-${element.id}`,
      sourceDrawingId: drawingId,
      sourceElementId: element.id,
      workPackage: this.getWorkPackageByType(element.type),
      itemCode: `${element.type.toUpperCase()}-${itemNumber.toString().padStart(4, "0")}`,
      description: this.generateDescription(element),
      specification: this.generateSpecification(element),
      unit: this.getUnitByType(element.type),
      quantity: element.quantity || 1,
      unitCost: this.estimateCost(element),
      totalCost: 0,
      category: element.type,
      priority: this.getPriorityByType(element.type),
      leadTime: this.getLeadTimeByType(element.type),
      supplier: this.getSupplierByType(element.type),
      notes: element.notes || "",
      status: "pending",
      generatedAt: new Date(),
      lastUpdated: new Date(),
    };

    baseItem.totalCost = baseItem.quantity * baseItem.unitCost;
    return baseItem;
  }

  private static generateEquipmentSpec(equipment: any): string {
    const specs = [];
    if (equipment.capacity) specs.push(`Capacity: ${equipment.capacity}`);
    if (equipment.airflow) specs.push(`Airflow: ${equipment.airflow} m³/h`);
    if (equipment.power) specs.push(`Power: ${equipment.power} kW`);
    if (equipment.efficiency)
      specs.push(`Efficiency: ${equipment.efficiency}%`);
    if (equipment.voltage) specs.push(`Voltage: ${equipment.voltage}V`);
    return specs.join(", ") || "Standard specification";
  }

  private static generateDuctworkMTO(hvacState: HVACState): GeneratedMTOItem[] {
    const items: GeneratedMTOItem[] = [];

    if (hvacState.supplyDuct) {
      const duct = hvacState.supplyDuct;
      const length = this.calculateDuctLength(hvacState);

      items.push({
        id: "mto-supply-duct",
        workPackage: "WP-03 Ductwork & Distribution",
        itemCode: "DUCT-SUP-001",
        description: `Supply Ductwork ${duct.shape}`,
        specification: `${duct.width}mm x ${duct.height}mm, Galvanized Steel`,
        unit: "m",
        quantity: length,
        unitCost: 85,
        totalCost: length * 85,
        category: "ductwork",
        priority: "medium",
        leadTime: 4,
        supplier: "Ductwork Solutions Ltd",
        notes: "Supply air distribution",
        status: "pending",
        generatedAt: new Date(),
        lastUpdated: new Date(),
      });
    }

    if (hvacState.returnDuct) {
      const duct = hvacState.returnDuct;
      const length = this.calculateDuctLength(hvacState) * 0.8; // Return typically shorter

      items.push({
        id: "mto-return-duct",
        workPackage: "WP-03 Ductwork & Distribution",
        itemCode: "DUCT-RET-001",
        description: `Return Ductwork ${duct.shape}`,
        specification: `${duct.width}mm x ${duct.height}mm, Galvanized Steel`,
        unit: "m",
        quantity: length,
        unitCost: 75,
        totalCost: length * 75,
        category: "ductwork",
        priority: "medium",
        leadTime: 4,
        supplier: "Ductwork Solutions Ltd",
        notes: "Return air collection",
        status: "pending",
        generatedAt: new Date(),
        lastUpdated: new Date(),
      });
    }

    return items;
  }

  private static calculateDuctLength(hvacState: HVACState): number {
    // Estimate duct length based on building dimensions
    const building = hvacState.buildingDimensions;
    if (!building.length || !building.width) return 50; // Default

    const length = parseFloat(building.length) || 20;
    const width = parseFloat(building.width) || 15;
    const floors = parseFloat(building.floorCount) || 1;

    // Estimate: perimeter + distribution + verticals
    return (length + width) * 2 * floors + (length * width) / 10;
  }

  private static getWorkPackageByType(type: string): string {
    const workPackages: Record<string, string> = {
      equipment: "WP-01 Mechanical Equipment",
      duct: "WP-03 Ductwork & Distribution",
      damper: "WP-12 Flow Control",
      fan: "WP-01 Mechanical Equipment",
      coil: "WP-01 Mechanical Equipment",
      filter: "WP-09 Air Treatment",
      control: "WP-05 Controls & Automation",
      piping: "WP-04 Piping Systems",
      electrical: "WP-02 Electrical Systems",
    };
    return workPackages[type] || "WP-13 General Items";
  }

  private static generateDescription(element: any): string {
    const type = element.type
      .replace(/_/g, " ")
      .replace(/\b\w/g, (l: string) => l.toUpperCase());
    return `${type} - ${element.category || "Standard"}`;
  }

  private static generateSpecification(element: any): string {
    const specs = [];
    if (element.dimensions) {
      specs.push(
        `${element.dimensions.width}mm x ${element.dimensions.height}mm`,
      );
    }
    if (element.material) specs.push(element.material);
    if (element.specifications) {
      Object.entries(element.specifications).forEach(([key, value]) => {
        specs.push(`${key}: ${value}`);
      });
    }
    return specs.join(", ") || "Standard specification";
  }

  private static getUnitByType(type: string): string {
    const units: Record<string, string> = {
      duct: "m",
      equipment: "ea",
      damper: "ea",
      fan: "ea",
      coil: "ea",
      filter: "ea",
      control: "ea",
      piping: "m",
      fitting: "ea",
      valve: "ea",
    };
    return units[type] || "ea";
  }

  private static estimateCost(element: any): number {
    const baseCosts: Record<string, number> = {
      duct: 85, // per meter
      equipment: 2500,
      damper: 450,
      fan: 3500,
      coil: 1800,
      filter: 120,
      control: 650,
      piping: 45, // per meter
      fitting: 35,
      valve: 280,
    };

    let cost = baseCosts[element.type] || 100;

    // Adjust cost based on dimensions/specifications
    if (element.dimensions) {
      const area =
        ((element.dimensions.width || 1) * (element.dimensions.height || 1)) /
        1000000; // m²
      cost *= Math.max(0.5, Math.min(3, area)); // Size factor
    }

    return Math.round(cost);
  }

  private static getPriorityByType(
    type: string,
  ): "critical" | "high" | "medium" | "low" {
    const criticalItems = ["fan", "equipment", "control"];
    const highItems = ["damper", "coil", "electrical"];
    const mediumItems = ["duct", "piping", "filter"];

    if (criticalItems.includes(type)) return "critical";
    if (highItems.includes(type)) return "high";
    if (mediumItems.includes(type)) return "medium";
    return "low";
  }

  private static getLeadTimeByType(type: string): number {
    const leadTimes: Record<string, number> = {
      equipment: 12,
      fan: 10,
      coil: 8,
      control: 6,
      damper: 4,
      duct: 3,
      piping: 2,
      filter: 2,
    };
    return leadTimes[type] || 4;
  }

  private static getSupplierByType(type: string): string {
    const suppliers: Record<string, string> = {
      equipment: "LUWA Systems Ltd",
      fan: "LUWA Systems Ltd",
      coil: "Heat Exchange Solutions",
      control: "Belimo Automation",
      damper: "Flow Control Systems",
      duct: "Ductwork Solutions Ltd",
      piping: "Piping Systems Inc",
      filter: "Air Filtration Ltd",
    };
    return suppliers[type] || "General Suppliers";
  }
}

// File management integration
export class FileManager {
  static generateFilesFromMTO(mtoItems: GeneratedMTOItem[]): FileMetadata[] {
    const files: FileMetadata[] = [];

    // Generate main MTO file
    files.push({
      id: `file-mto-${Date.now()}`,
      fileName: `MTO_${new Date().toISOString().split("T")[0]}.xlsx`,
      fileType: "mto",
      associatedComponents: ["mto", "bom"],
      generatedFrom: "drawing_analysis",
      relatedFiles: [],
      version: "1.0",
      status: "draft",
      lastModified: new Date(),
      tags: ["mto", "material-takeoff", "procurement"],
    });

    // Generate work package files
    const workPackages = [...new Set(mtoItems.map((item) => item.workPackage))];
    workPackages.forEach((wp) => {
      files.push({
        id: `file-wp-${wp.split("-")[1]}`,
        fileName: `${wp.replace(/\s+/g, "_")}.pdf`,
        fileType: "specification",
        associatedComponents: ["mto"],
        generatedFrom: "mto_analysis",
        relatedFiles: [],
        version: "1.0",
        status: "draft",
        lastModified: new Date(),
        tags: ["work-package", "specification"],
      });
    });

    // Generate procurement schedule
    files.push({
      id: `file-procurement-${Date.now()}`,
      fileName: `Procurement_Schedule_${new Date().toISOString().split("T")[0]}.pdf`,
      fileType: "report",
      associatedComponents: ["mto", "cost_estimation"],
      generatedFrom: "mto_analysis",
      relatedFiles: [],
      version: "1.0",
      status: "draft",
      lastModified: new Date(),
      tags: ["procurement", "schedule", "planning"],
    });

    return files;
  }

  static linkFilesToDrawings(
    files: FileMetadata[],
    drawingIds: string[],
  ): FileMetadata[] {
    return files.map((file) => ({
      ...file,
      relatedFiles: [...file.relatedFiles, ...drawingIds],
      associatedComponents: [
        ...file.associatedComponents,
        "technical_drawings",
        "plan_drawing",
      ],
    }));
  }
}

// Main data flow integration manager
export class DataFlowIntegrationManager {
  static async processDrawingsToMTO(
    hvacState: HVACState,
    drawingData: any,
  ): Promise<DataFlowResult> {
    const warnings: string[] = [];
    const errors: string[] = [];

    try {
      // Extract MTO items from technical drawings
      let mtoItems: GeneratedMTOItem[] = [];

      if (drawingData.technicalDrawings) {
        const techItems = DrawingAnalyzer.extractMTOFromTechnicalDrawings(
          drawingData.technicalDrawings,
          hvacState,
        );
        mtoItems.push(...techItems);
      }

      // Extract MTO items from plan drawings
      if (drawingData.planElements) {
        const planItems = DrawingAnalyzer.extractMTOFromPlanDrawings(
          drawingData.planElements,
          hvacState,
        );
        mtoItems.push(...planItems);
      }

      // Calculate totals and breakdown
      const totalItems = mtoItems.length;
      const totalValue = mtoItems.reduce(
        (sum, item) => sum + item.totalCost,
        0,
      );

      const categoryBreakdown: Record<
        string,
        { items: number; value: number }
      > = {};
      mtoItems.forEach((item) => {
        if (!categoryBreakdown[item.category]) {
          categoryBreakdown[item.category] = { items: 0, value: 0 };
        }
        categoryBreakdown[item.category].items++;
        categoryBreakdown[item.category].value += item.totalCost;
      });

      // Generate associated files
      const generatedFiles = FileManager.generateFilesFromMTO(mtoItems);

      // Add warnings for missing data
      if (!hvacState.buildingDimensions?.length) {
        warnings.push(
          "Building dimensions missing - ductwork estimates may be inaccurate",
        );
      }

      if (hvacState.selectedEquipment.length === 0) {
        warnings.push("No equipment selected - MTO may be incomplete");
      }

      if (totalItems === 0) {
        errors.push("No MTO items generated - check drawing data");
      }

      // Notify system integration
      systemIntegration.propagateChange(
        COMPONENT_REGISTRY.TECHNICAL_DRAWINGS,
        { mtoItems, totalValue, categoryBreakdown },
        hvacState,
      );

      systemIntegration.propagateChange(
        COMPONENT_REGISTRY.MTO,
        { mtoItems, generatedFiles },
        hvacState,
      );

      return {
        mtoItems,
        totalItems,
        totalValue,
        categoryBreakdown,
        generatedFiles,
        warnings,
        errors,
      };
    } catch (error) {
      errors.push(`Error processing drawings: ${error}`);
      return {
        mtoItems: [],
        totalItems: 0,
        totalValue: 0,
        categoryBreakdown: {},
        generatedFiles: [],
        warnings,
        errors,
      };
    }
  }

  static async syncWithFileDatabase(
    mtoItems: GeneratedMTOItem[],
    files: FileMetadata[],
  ): Promise<{
    success: boolean;
    syncedFiles: number;
    syncedItems: number;
    errors: string[];
  }> {
    try {
      // Simulate file database sync
      const syncedFiles = files.length;
      const syncedItems = mtoItems.length;

      // Notify system integration of successful sync
      systemIntegration.propagateChange(
        COMPONENT_REGISTRY.FILE_DATABASE,
        {
          syncType: "mto_integration",
          itemCount: syncedItems,
          fileCount: syncedFiles,
          timestamp: new Date(),
        },
        {} as HVACState,
      );

      return {
        success: true,
        syncedFiles,
        syncedItems,
        errors: [],
      };
    } catch (error) {
      return {
        success: false,
        syncedFiles: 0,
        syncedItems: 0,
        errors: [`Sync failed: ${error}`],
      };
    }
  }

  static validateDataFlow(hvacState: HVACState): {
    isValid: boolean;
    missingComponents: string[];
    recommendations: string[];
  } {
    const missingComponents: string[] = [];
    const recommendations: string[] = [];

    // Check for required data
    if (!hvacState.buildingDimensions?.length) {
      missingComponents.push("Building Dimensions");
      recommendations.push(
        "Complete building dimensions for accurate material calculations",
      );
    }

    if (!hvacState.currentDesign?.airflow?.totalAirflow) {
      missingComponents.push("Airflow Calculation");
      recommendations.push("Complete airflow calculations for proper sizing");
    }

    if (hvacState.selectedEquipment.length === 0) {
      missingComponents.push("Equipment Selection");
      recommendations.push("Select equipment to generate comprehensive MTO");
    }

    // Check for data quality
    if (hvacState.selectedEquipment.some((eq) => !eq.unitPrice)) {
      recommendations.push(
        "Update equipment pricing for accurate cost estimation",
      );
    }

    return {
      isValid: missingComponents.length === 0,
      missingComponents,
      recommendations,
    };
  }
}

// Export utilities for integration
export const DataFlowUtils = {
  formatCurrency: (amount: number): string => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  },

  formatQuantity: (quantity: number, unit: string): string => {
    return `${quantity.toLocaleString()} ${unit}`;
  },

  calculateLeadTime: (items: GeneratedMTOItem[]): number => {
    return Math.max(...items.map((item) => item.leadTime), 0);
  },

  generateMTOReport: (mtoItems: GeneratedMTOItem[]): string => {
    const totalValue = mtoItems.reduce((sum, item) => sum + item.totalCost, 0);
    const totalItems = mtoItems.length;
    const criticalItems = mtoItems.filter(
      (item) => item.priority === "critical",
    ).length;

    return `
MTO Summary Report
Generated: ${new Date().toLocaleString()}

Total Items: ${totalItems}
Total Value: ${DataFlowUtils.formatCurrency(totalValue)}
Critical Items: ${criticalItems}
Longest Lead Time: ${DataFlowUtils.calculateLeadTime(mtoItems)} weeks

Categories:
${Object.entries(
  mtoItems.reduce(
    (acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  ),
)
  .map(([cat, count]) => `- ${cat}: ${count} items`)
  .join("\n")}
    `.trim();
  },
};
