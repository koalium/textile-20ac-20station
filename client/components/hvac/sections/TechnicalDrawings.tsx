import React, { useState, useMemo, useCallback } from "react";
import { Block } from "../shared/Block";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import {
  DocumentTextIcon,
  DocumentChartBarIcon,
  CubeIcon,
  BuildingOffice2Icon,
  CogIcon,
  MagnifyingGlassPlusIcon,
  PrinterIcon,
  ArrowDownTrayIcon,
  ViewColumnsIcon,
  Square3Stack3DIcon,
  RectangleStackIcon,
  PencilSquareIcon,
  InformationCircleIcon,
  MapIcon,
  PlayIcon,
  ArrowPathIcon,
  Squares2X2Icon,
  CircleStackIcon,
  PencilIcon,
  CalculatorIcon,
  BoltIcon,
  EyeIcon,
  ShareIcon,
  DocumentDuplicateIcon,
  BookmarkIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { useHVAC } from "@/context/HVACContext";
import {
  technicalDrawings,
  drawingReferences,
  type TechnicalDrawing,
} from "@/data/technicalDrawings";

interface GeneratedDrawing {
  id: string;
  title: string;
  type: "plan" | "section" | "detail" | "isometric" | "schematic";
  scale: string;
  elements: DrawingElement[];
  annotations: Annotation[];
  dimensions: Dimension[];
  generatedFrom: string[];
  timestamp: string;
}

interface DrawingElement {
  id: string;
  type: "equipment" | "duct" | "pipe" | "cable" | "structure" | "symbol";
  geometry: {
    x: number;
    y: number;
    width: number;
    height: number;
    rotation?: number;
  };
  properties: Record<string, any>;
  style: {
    strokeColor: string;
    fillColor: string;
    strokeWidth: number;
    lineDash?: number[];
  };
  layer: string;
}

interface Annotation {
  id: string;
  type: "label" | "note" | "callout" | "reference";
  position: { x: number; y: number };
  text: string;
  targetId?: string;
  style: {
    fontSize: number;
    color: string;
    background?: string;
  };
}

interface Dimension {
  id: string;
  type: "linear" | "angular" | "radial" | "diameter";
  points: Array<{ x: number; y: number }>;
  value: string;
  unit: string;
  style: {
    color: string;
    textSize: number;
    arrowStyle: string;
  };
}

interface DrawingTemplate {
  id: string;
  name: string;
  type: string;
  description: string;
  applicableFor: string[];
  autoGenerate: boolean;
}

const drawingTemplates: DrawingTemplate[] = [
  {
    id: "hvac-plan",
    name: "HVAC System Plan",
    type: "plan",
    description: "Top view of HVAC equipment layout and ductwork distribution",
    applicableFor: ["building", "equipment", "ducts"],
    autoGenerate: true,
  },
  {
    id: "duct-section",
    name: "Ductwork Sections",
    type: "section",
    description: "Cross-sectional views of ductwork with dimensions",
    applicableFor: ["ducts", "ventilation"],
    autoGenerate: true,
  },
  {
    id: "equipment-details",
    name: "Equipment Details",
    type: "detail",
    description: "Detailed drawings of HVAC equipment with specifications",
    applicableFor: ["equipment", "fans", "filters"],
    autoGenerate: true,
  },
  {
    id: "electrical-schematic",
    name: "Electrical Schematic",
    type: "schematic",
    description: "Electrical connections and control diagrams",
    applicableFor: ["electrical", "controls"],
    autoGenerate: true,
  },
  {
    id: "piping-isometric",
    name: "Piping Isometric",
    type: "isometric",
    description: "3D view of piping systems and connections",
    applicableFor: ["piping", "connections"],
    autoGenerate: false,
  },
];

export function TechnicalDrawings() {
  const { state } = useHVAC();
  const [activeTab, setActiveTab] = useState("auto-gen");
  const [selectedTemplate, setSelectedTemplate] = useState<string>("hvac-plan");
  const [generatedDrawings, setGeneratedDrawings] = useState<
    GeneratedDrawing[]
  >([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [selectedDrawing, setSelectedDrawing] =
    useState<GeneratedDrawing | null>(null);
  const [autoGenSettings, setAutoGenSettings] = useState({
    includeEquipment: true,
    includeDucts: true,
    includeDimensions: true,
    includeAnnotations: true,
    includeElectrical: false,
    includePiping: false,
    scale: "1:100",
    paperSize: "A1",
    detailLevel: "medium",
  });

  // Auto-generate drawings from HVAC system data
  const generateDrawingFromData = useCallback(
    async (templateId: string) => {
      setIsGenerating(true);
      setGenerationProgress(0);

      const template = drawingTemplates.find((t) => t.id === templateId);
      if (!template) return;

      // Simulate progressive generation
      const steps = [
        "Analyzing system data...",
        "Generating layout...",
        "Adding equipment...",
        "Creating ductwork...",
        "Adding dimensions...",
        "Finalizing drawing...",
      ];

      for (let i = 0; i < steps.length; i++) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        setGenerationProgress(((i + 1) / steps.length) * 100);
      }

      // Generate drawing based on template and system data
      let elements: DrawingElement[] = [];
      let annotations: Annotation[] = [];
      let dimensions: Dimension[] = [];
      let generatedFrom: string[] = [];

      switch (templateId) {
        case "hvac-plan":
          const planData = generateHVACPlan();
          elements = planData.elements;
          annotations = planData.annotations;
          dimensions = planData.dimensions;
          generatedFrom = [
            "building-dimensions",
            "hvac-equipment",
            "duct-systems",
          ];
          break;

        case "duct-section":
          const ductData = generateDuctSections();
          elements = ductData.elements;
          annotations = ductData.annotations;
          dimensions = ductData.dimensions;
          generatedFrom = ["duct-systems", "airflow-calculations"];
          break;

        case "equipment-details":
          const equipData = generateEquipmentDetails();
          elements = equipData.elements;
          annotations = equipData.annotations;
          dimensions = equipData.dimensions;
          generatedFrom = ["selected-equipment", "fan-motors"];
          break;

        case "electrical-schematic":
          const elecData = generateElectricalSchematic();
          elements = elecData.elements;
          annotations = elecData.annotations;
          dimensions = elecData.dimensions;
          generatedFrom = ["electrical-systems", "controls"];
          break;

        default:
          break;
      }

      const newDrawing: GeneratedDrawing = {
        id: `gen-${Date.now()}`,
        title: `${template.name} - ${new Date().toLocaleDateString()}`,
        type: template.type as any,
        scale: autoGenSettings.scale,
        elements,
        annotations,
        dimensions,
        generatedFrom,
        timestamp: new Date().toISOString(),
      };

      setGeneratedDrawings((prev) => [newDrawing, ...prev]);
      setSelectedDrawing(newDrawing);
      setIsGenerating(false);
      setGenerationProgress(100);
    },
    [state, autoGenSettings],
  );

  // Generate HVAC Plan drawing
  const generateHVACPlan = () => {
    const elements: DrawingElement[] = [];
    const annotations: Annotation[] = [];
    const dimensions: Dimension[] = [];
    let elementId = 1;

    // Building outline
    if (state.buildingDimensions) {
      const building = state.buildingDimensions;
      const length = parseFloat(building.length) || 20;
      const width = parseFloat(building.width) || 15;

      elements.push({
        id: `building-${elementId++}`,
        type: "structure",
        geometry: { x: 50, y: 50, width: length * 10, height: width * 10 },
        properties: { name: "Building Outline", length, width },
        style: {
          strokeColor: "#000000",
          fillColor: "transparent",
          strokeWidth: 2,
        },
        layer: "building",
      });

      // Building dimensions
      dimensions.push(
        {
          id: `dim-${elementId++}`,
          type: "linear",
          points: [
            { x: 50, y: 30 },
            { x: 50 + length * 10, y: 30 },
          ],
          value: length.toString(),
          unit: "m",
          style: { color: "#ff0000", textSize: 12, arrowStyle: "standard" },
        },
        {
          id: `dim-${elementId++}`,
          type: "linear",
          points: [
            { x: 30, y: 50 },
            { x: 30, y: 50 + width * 10 },
          ],
          value: width.toString(),
          unit: "m",
          style: { color: "#ff0000", textSize: 12, arrowStyle: "standard" },
        },
      );
    }

    // HVAC Equipment
    if (autoGenSettings.includeEquipment && state.selectedEquipment) {
      let equipX = 100;
      let equipY = 100;

      state.selectedEquipment.forEach((equipment, index) => {
        const equipElement: DrawingElement = {
          id: `equip-${elementId++}`,
          type: "equipment",
          geometry: {
            x: equipX,
            y: equipY,
            width: 40,
            height: 30,
            rotation: 0,
          },
          properties: {
            name: equipment.name,
            category: equipment.category,
            manufacturer: equipment.manufacturer,
            model: equipment.model,
            quantity: equipment.quantity,
          },
          style: {
            strokeColor: "#0066cc",
            fillColor: getEquipmentColor(equipment.category),
            strokeWidth: 2,
          },
          layer: "hvac-equipment",
        };
        elements.push(equipElement);

        // Equipment annotation
        annotations.push({
          id: `annot-${elementId++}`,
          type: "label",
          position: { x: equipX + 20, y: equipY - 10 },
          text: `${equipment.name} (${equipment.quantity})`,
          targetId: equipElement.id,
          style: { fontSize: 10, color: "#0066cc" },
        });

        equipX += 60;
        if (equipX > 400) {
          equipX = 100;
          equipY += 50;
        }
      });
    }

    // Ductwork
    if (autoGenSettings.includeDucts) {
      // Supply ducts
      if (state.supplyDuct) {
        const ductCount = parseInt(state.supplyDuct.count) || 1;
        for (let i = 0; i < ductCount; i++) {
          const ductElement: DrawingElement = {
            id: `supply-${elementId++}`,
            type: "duct",
            geometry: {
              x: 80,
              y: 200 + i * 40,
              width: 300,
              height: 15,
            },
            properties: {
              type: "supply",
              height: state.supplyDuct.height,
              width: state.supplyDuct.width,
              shape: state.supplyDuct.shape,
            },
            style: {
              strokeColor: "#00aa00",
              fillColor: "rgba(0, 170, 0, 0.2)",
              strokeWidth: 3,
            },
            layer: "supply-ducts",
          };
          elements.push(ductElement);

          annotations.push({
            id: `supply-annot-${elementId++}`,
            type: "label",
            position: { x: 90, y: 200 + i * 40 - 5 },
            text: `Supply Duct ${state.supplyDuct.height}×${state.supplyDuct.width}m`,
            style: { fontSize: 8, color: "#00aa00" },
          });
        }
      }

      // Return ducts
      if (state.returnDuct) {
        const ductCount = parseInt(state.returnDuct.count) || 1;
        for (let i = 0; i < ductCount; i++) {
          const ductElement: DrawingElement = {
            id: `return-${elementId++}`,
            type: "duct",
            geometry: {
              x: 80,
              y: 300 + i * 40,
              width: 300,
              height: 15,
            },
            properties: {
              type: "return",
              height: state.returnDuct.height,
              width: state.returnDuct.width,
              shape: state.returnDuct.shape,
            },
            style: {
              strokeColor: "#0066cc",
              fillColor: "rgba(0, 102, 204, 0.2)",
              strokeWidth: 3,
            },
            layer: "return-ducts",
          };
          elements.push(ductElement);

          annotations.push({
            id: `return-annot-${elementId++}`,
            type: "label",
            position: { x: 90, y: 300 + i * 40 - 5 },
            text: `Return Duct ${state.returnDuct.height}×${state.returnDuct.width}m`,
            style: { fontSize: 8, color: "#0066cc" },
          });
        }
      }
    }

    return { elements, annotations, dimensions };
  };

  // Generate Duct Sections drawing
  const generateDuctSections = () => {
    const elements: DrawingElement[] = [];
    const annotations: Annotation[] = [];
    const dimensions: Dimension[] = [];
    let elementId = 1;

    // Supply duct cross-sections
    if (state.supplyDuct) {
      const height = parseFloat(state.supplyDuct.height) || 1.2;
      const width = parseFloat(state.supplyDuct.width) || 1.2;

      // Circular section
      if (state.supplyDuct.shape === "circular") {
        elements.push({
          id: `supply-section-${elementId++}`,
          type: "duct",
          geometry: { x: 100, y: 100, width: width * 50, height: height * 50 },
          properties: { type: "supply", shape: "circular", diameter: width },
          style: {
            strokeColor: "#00aa00",
            fillColor: "rgba(0, 170, 0, 0.1)",
            strokeWidth: 2,
          },
          layer: "duct-sections",
        });

        dimensions.push({
          id: `dim-supply-${elementId++}`,
          type: "diameter",
          points: [
            { x: 100, y: 100 + height * 25 },
            { x: 100 + width * 50, y: 100 + height * 25 },
          ],
          value: width.toString(),
          unit: "m",
          style: { color: "#00aa00", textSize: 10, arrowStyle: "diameter" },
        });
      } else {
        // Rectangular section
        elements.push({
          id: `supply-section-${elementId++}`,
          type: "duct",
          geometry: { x: 100, y: 100, width: width * 50, height: height * 50 },
          properties: { type: "supply", shape: "rectangular", width, height },
          style: {
            strokeColor: "#00aa00",
            fillColor: "rgba(0, 170, 0, 0.1)",
            strokeWidth: 2,
          },
          layer: "duct-sections",
        });

        dimensions.push(
          {
            id: `dim-supply-w-${elementId++}`,
            type: "linear",
            points: [
              { x: 100, y: 80 },
              { x: 100 + width * 50, y: 80 },
            ],
            value: width.toString(),
            unit: "m",
            style: { color: "#00aa00", textSize: 10, arrowStyle: "standard" },
          },
          {
            id: `dim-supply-h-${elementId++}`,
            type: "linear",
            points: [
              { x: 80, y: 100 },
              { x: 80, y: 100 + height * 50 },
            ],
            value: height.toString(),
            unit: "m",
            style: { color: "#00aa00", textSize: 10, arrowStyle: "standard" },
          },
        );
      }

      annotations.push({
        id: `supply-label-${elementId++}`,
        type: "label",
        position: { x: 100 + width * 25, y: 100 + height * 50 + 20 },
        text: `Supply Duct - ${state.supplyDuct.shape}`,
        style: { fontSize: 12, color: "#00aa00" },
      });
    }

    // Return duct cross-sections
    if (state.returnDuct) {
      const height = parseFloat(state.returnDuct.height) || 1.2;
      const width = parseFloat(state.returnDuct.width) || 1.8;

      elements.push({
        id: `return-section-${elementId++}`,
        type: "duct",
        geometry: { x: 300, y: 100, width: width * 50, height: height * 50 },
        properties: { type: "return", shape: "rectangular", width, height },
        style: {
          strokeColor: "#0066cc",
          fillColor: "rgba(0, 102, 204, 0.1)",
          strokeWidth: 2,
        },
        layer: "duct-sections",
      });

      dimensions.push(
        {
          id: `dim-return-w-${elementId++}`,
          type: "linear",
          points: [
            { x: 300, y: 80 },
            { x: 300 + width * 50, y: 80 },
          ],
          value: width.toString(),
          unit: "m",
          style: { color: "#0066cc", textSize: 10, arrowStyle: "standard" },
        },
        {
          id: `dim-return-h-${elementId++}`,
          type: "linear",
          points: [
            { x: 280, y: 100 },
            { x: 280, y: 100 + height * 50 },
          ],
          value: height.toString(),
          unit: "m",
          style: { color: "#0066cc", textSize: 10, arrowStyle: "standard" },
        },
      );

      annotations.push({
        id: `return-label-${elementId++}`,
        type: "label",
        position: { x: 300 + width * 25, y: 100 + height * 50 + 20 },
        text: `Return Duct - ${state.returnDuct.shape}`,
        style: { fontSize: 12, color: "#0066cc" },
      });
    }

    return { elements, annotations, dimensions };
  };

  // Generate Equipment Details drawing
  const generateEquipmentDetails = () => {
    const elements: DrawingElement[] = [];
    const annotations: Annotation[] = [];
    const dimensions: Dimension[] = [];
    let elementId = 1;

    if (state.selectedEquipment && state.selectedEquipment.length > 0) {
      let equipY = 100;

      state.selectedEquipment.slice(0, 3).forEach((equipment, index) => {
        // Equipment detail drawing
        const equipWidth = 120;
        const equipHeight = 80;

        elements.push({
          id: `detail-${elementId++}`,
          type: "equipment",
          geometry: {
            x: 100,
            y: equipY,
            width: equipWidth,
            height: equipHeight,
          },
          properties: equipment,
          style: {
            strokeColor: "#000000",
            fillColor: getEquipmentColor(equipment.category),
            strokeWidth: 2,
          },
          layer: "equipment-details",
        });

        // Dimensions
        dimensions.push(
          {
            id: `dim-equip-w-${elementId++}`,
            type: "linear",
            points: [
              { x: 100, y: equipY - 20 },
              { x: 100 + equipWidth, y: equipY - 20 },
            ],
            value: (equipment.specifications?.width || "1.2").toString(),
            unit: "m",
            style: { color: "#ff0000", textSize: 10, arrowStyle: "standard" },
          },
          {
            id: `dim-equip-h-${elementId++}`,
            type: "linear",
            points: [
              { x: 80, y: equipY },
              { x: 80, y: equipY + equipHeight },
            ],
            value: (equipment.specifications?.height || "0.8").toString(),
            unit: "m",
            style: { color: "#ff0000", textSize: 10, arrowStyle: "standard" },
          },
        );

        // Specifications annotation
        const specs = [
          `Name: ${equipment.name}`,
          `Manufacturer: ${equipment.manufacturer}`,
          `Model: ${equipment.model}`,
          `Quantity: ${equipment.quantity}`,
          `Price: $${equipment.unitPrice.toFixed(2)}`,
        ];

        specs.forEach((spec, specIndex) => {
          annotations.push({
            id: `spec-${elementId++}`,
            type: "note",
            position: { x: 250, y: equipY + 10 + specIndex * 15 },
            text: spec,
            style: { fontSize: 10, color: "#000000" },
          });
        });

        equipY += 150;
      });
    }

    return { elements, annotations, dimensions };
  };

  // Generate Electrical Schematic drawing
  const generateElectricalSchematic = () => {
    const elements: DrawingElement[] = [];
    const annotations: Annotation[] = [];
    const dimensions: Dimension[] = [];
    let elementId = 1;

    // Main electrical panel
    elements.push({
      id: `panel-${elementId++}`,
      type: "symbol",
      geometry: { x: 100, y: 100, width: 60, height: 40 },
      properties: { type: "electrical-panel", rating: "400A" },
      style: {
        strokeColor: "#ff6600",
        fillColor: "rgba(255, 102, 0, 0.2)",
        strokeWidth: 2,
      },
      layer: "electrical",
    });

    annotations.push({
      id: `panel-label-${elementId++}`,
      type: "label",
      position: { x: 130, y: 90 },
      text: "Main Panel - 400A",
      style: { fontSize: 10, color: "#ff6600" },
    });

    // Equipment connections
    if (state.selectedEquipment) {
      let connectionY = 200;

      state.selectedEquipment.forEach((equipment, index) => {
        if (
          equipment.category.toLowerCase().includes("fan") ||
          equipment.category.toLowerCase().includes("motor")
        ) {
          // Equipment symbol
          elements.push({
            id: `motor-${elementId++}`,
            type: "symbol",
            geometry: { x: 300, y: connectionY, width: 40, height: 30 },
            properties: { type: "motor", equipment: equipment.name },
            style: {
              strokeColor: "#0066cc",
              fillColor: "rgba(0, 102, 204, 0.2)",
              strokeWidth: 2,
            },
            layer: "electrical",
          });

          // Connection line
          elements.push({
            id: `wire-${elementId++}`,
            type: "cable",
            geometry: { x: 160, y: 120, width: 140, height: connectionY - 120 },
            properties: { type: "power-cable", rating: "3×2.5mm²" },
            style: {
              strokeColor: "#ff6600",
              fillColor: "transparent",
              strokeWidth: 2,
            },
            layer: "electrical",
          });

          annotations.push({
            id: `motor-label-${elementId++}`,
            type: "label",
            position: { x: 350, y: connectionY + 15 },
            text: equipment.name,
            style: { fontSize: 9, color: "#0066cc" },
          });

          connectionY += 60;
        }
      });
    }

    return { elements, annotations, dimensions };
  };

  const getEquipmentColor = (category: string) => {
    const lowerCategory = category.toLowerCase();
    if (lowerCategory.includes("fan")) return "rgba(255, 204, 0, 0.3)";
    if (lowerCategory.includes("filter")) return "rgba(204, 0, 255, 0.3)";
    if (lowerCategory.includes("coil")) return "rgba(255, 0, 0, 0.3)";
    if (lowerCategory.includes("damper")) return "rgba(255, 102, 0, 0.3)";
    if (lowerCategory.includes("washer")) return "rgba(0, 204, 255, 0.3)";
    return "rgba(204, 204, 204, 0.3)";
  };

  // Function to calculate data integrity
  const calculateDataIntegrity = () => {
    let score = 0;
    let maxScore = 5;

    if (state.buildingDimensions?.length && state.buildingDimensions?.width)
      score++;
    if (state.selectedEquipment.length > 0) score++;
    if (state.supplyDuct || state.returnDuct) score++;
    if (state.acBlocks && state.acBlocks.length > 0) score++;
    if (state.projectData.name) score++;

    return Math.round((score / maxScore) * 100);
  };

  // System overview data from HVAC state
  const systemOverview = useMemo(
    () => ({
      totalDrawings: technicalDrawings.length + generatedDrawings.length,
      generatedDrawings: generatedDrawings.length,
      dataIntegrity: calculateDataIntegrity(),
      lastGenerated:
        generatedDrawings.length > 0 ? generatedDrawings[0].timestamp : null,
    }),
    [generatedDrawings, state],
  );

  // Export generated drawing as SVG
  const exportDrawingAsSVG = (drawing: GeneratedDrawing) => {
    let svg = `<svg width="800" height="600" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <style>
          .label-text { font-family: Arial, sans-serif; font-size: 10px; }
          .dimension-text { font-family: Arial, sans-serif; font-size: 8px; fill: #ff0000; }
        </style>
      </defs>`;

    // Add title
    svg += `<text x="20" y="30" class="label-text" font-size="16" font-weight="bold">${drawing.title}</text>`;
    svg += `<text x="20" y="50" class="label-text" font-size="12">Scale: ${drawing.scale}</text>`;

    // Render elements
    drawing.elements.forEach((element) => {
      const { x, y, width, height } = element.geometry;

      switch (element.type) {
        case "structure":
        case "equipment":
        case "duct":
          svg += `<rect x="${x}" y="${y}" width="${width}" height="${height}" 
                       stroke="${element.style.strokeColor}" 
                       fill="${element.style.fillColor}" 
                       stroke-width="${element.style.strokeWidth}" />`;
          break;
        case "symbol":
          svg += `<circle cx="${x + width / 2}" cy="${y + height / 2}" r="${Math.min(width, height) / 2}" 
                         stroke="${element.style.strokeColor}" 
                         fill="${element.style.fillColor}" 
                         stroke-width="${element.style.strokeWidth}" />`;
          break;
        case "cable":
          svg += `<line x1="${x}" y1="${y}" x2="${x + width}" y2="${y + height}" 
                       stroke="${element.style.strokeColor}" 
                       stroke-width="${element.style.strokeWidth}" />`;
          break;
      }
    });

    // Render annotations
    drawing.annotations.forEach((annotation) => {
      svg += `<text x="${annotation.position.x}" y="${annotation.position.y}" 
                   class="label-text" fill="${annotation.style.color}">${annotation.text}</text>`;
    });

    // Render dimensions
    drawing.dimensions.forEach((dimension) => {
      const [p1, p2] = dimension.points;
      svg += `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" 
                   stroke="${dimension.style.color}" stroke-width="1" />`;

      // Add dimension text
      const midX = (p1.x + p2.x) / 2;
      const midY = (p1.y + p2.y) / 2;
      svg += `<text x="${midX}" y="${midY - 5}" class="dimension-text">${dimension.value}${dimension.unit}</text>`;
    });

    svg += `</svg>`;

    // Download SVG
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = `${drawing.title.replace(/\s+/g, "-")}.svg`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Enhanced page header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 p-8 text-white shadow-2xl">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-16 -translate-x-16"></div>

        <div className="relative z-10 flex items-center gap-6">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/30">
            <DocumentTextIcon className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">
              Smart Technical Drawings
            </h1>
            <p className="text-xl text-blue-100 font-medium">
              AI-powered auto-generation from HVAC system data
            </p>
            <div className="mt-4 flex items-center gap-4 text-sm text-blue-100">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>Data Integrity: {systemOverview.dataIntegrity}%</span>
              </div>
              <div className="w-px h-4 bg-white/30"></div>
              <span>{systemOverview.totalDrawings} Total Drawings</span>
              <div className="w-px h-4 bg-white/30"></div>
              <span>{systemOverview.generatedDrawings} Auto-Generated</span>
            </div>
          </div>
        </div>
      </div>

      {/* System Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center">
                <ArrowPathIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {systemOverview.generatedDrawings}
                </div>
                <div className="text-sm text-blue-500">Auto-Generated</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center">
                <CircleStackIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {systemOverview.dataIntegrity}%
                </div>
                <div className="text-sm text-green-500">Data Integrity</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center">
                <DocumentTextIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-600">
                  {technicalDrawings.length}
                </div>
                <div className="text-sm text-orange-500">Template Drawings</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-500 rounded-xl flex items-center justify-center">
                <BoltIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  {systemOverview.lastGenerated ? "Latest" : "Ready"}
                </div>
                <div className="text-sm text-purple-500">Generation Status</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Technical Drawings Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="auto-gen" className="text-xs sm:text-sm">
            <ArrowPathIcon className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Auto-Generation</span>
            <span className="sm:hidden">Auto</span>
          </TabsTrigger>
          <TabsTrigger value="generated" className="text-xs sm:text-sm">
            <DocumentTextIcon className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Generated Drawings</span>
            <span className="sm:hidden">Drawings</span>
          </TabsTrigger>
          <TabsTrigger value="templates" className="text-xs sm:text-sm">
            <Square3Stack3DIcon className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Templates</span>
            <span className="sm:hidden">Templates</span>
          </TabsTrigger>
          <TabsTrigger value="settings" className="text-xs sm:text-sm">
            <CogIcon className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Settings</span>
            <span className="sm:hidden">Settings</span>
          </TabsTrigger>
        </TabsList>

        {/* Auto-Generation Tab */}
        <TabsContent value="auto-gen" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            {/* Generation Controls */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PlayIcon className="w-5 h-5" />
                  Drawing Generation Studio
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Data Integrity Check */}
                <Alert
                  className={
                    systemOverview.dataIntegrity >= 80
                      ? "border-green-200 bg-green-50"
                      : "border-yellow-200 bg-yellow-50"
                  }
                >
                  <InformationCircleIcon className="w-4 h-4" />
                  <AlertDescription>
                    <div className="flex items-center justify-between">
                      <span>
                        System data integrity: {systemOverview.dataIntegrity}% -
                        {systemOverview.dataIntegrity >= 80
                          ? " Ready for generation"
                          : " Some data missing"}
                      </span>
                      <Progress
                        value={systemOverview.dataIntegrity}
                        className="w-24"
                      />
                    </div>
                  </AlertDescription>
                </Alert>

                {/* Template Selection */}
                <div className="space-y-4">
                  <Label>Select Drawing Template</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {drawingTemplates.map((template) => (
                      <Card
                        key={template.id}
                        className={`cursor-pointer transition-all ${
                          selectedTemplate === template.id
                            ? "ring-2 ring-blue-500 bg-blue-50"
                            : "hover:bg-gray-50"
                        }`}
                        onClick={() => setSelectedTemplate(template.id)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="font-semibold">{template.name}</h4>
                            <Badge
                              variant={
                                template.autoGenerate ? "default" : "outline"
                              }
                            >
                              {template.type}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-3">
                            {template.description}
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {template.applicableFor.map((item) => (
                              <Badge
                                key={item}
                                variant="outline"
                                className="text-xs"
                              >
                                {item}
                              </Badge>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* Generation Button */}
                <div className="flex gap-4">
                  <Button
                    onClick={() => generateDrawingFromData(selectedTemplate)}
                    disabled={isGenerating || systemOverview.dataIntegrity < 40}
                    className="flex-1"
                  >
                    {isGenerating ? (
                      <>
                        <ArrowPathIcon className="w-4 h-4 mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <PlayIcon className="w-4 h-4 mr-2" />
                        Generate Drawing
                      </>
                    )}
                  </Button>

                  <Button
                    variant="outline"
                    onClick={() => setGeneratedDrawings([])}
                  >
                    <TrashIcon className="w-4 h-4 mr-2" />
                    Clear All
                  </Button>
                </div>

                {/* Generation Progress */}
                {isGenerating && (
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        Generation Progress
                      </span>
                      <span className="text-sm font-medium">
                        {Math.round(generationProgress)}%
                      </span>
                    </div>
                    <Progress value={generationProgress} />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Generation Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CogIcon className="w-5 h-5" />
                  Generation Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <h4 className="font-medium">Include Elements</h4>
                  <div className="space-y-2">
                    {Object.entries(autoGenSettings)
                      .slice(0, 6)
                      .map(([key, value]) => (
                        <div key={key} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id={key}
                            checked={value as boolean}
                            onChange={(e) =>
                              setAutoGenSettings((prev) => ({
                                ...prev,
                                [key]: e.target.checked,
                              }))
                            }
                            className="rounded"
                          />
                          <Label htmlFor={key} className="text-sm">
                            {key
                              .replace(/([A-Z])/g, " $1")
                              .replace(/^./, (str) => str.toUpperCase())}
                          </Label>
                        </div>
                      ))}
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <h4 className="font-medium">Drawing Properties</h4>

                  <div>
                    <Label>Scale</Label>
                    <Select
                      value={autoGenSettings.scale}
                      onValueChange={(value) =>
                        setAutoGenSettings((prev) => ({
                          ...prev,
                          scale: value,
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1:50">1:50</SelectItem>
                        <SelectItem value="1:100">1:100</SelectItem>
                        <SelectItem value="1:200">1:200</SelectItem>
                        <SelectItem value="1:500">1:500</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Paper Size</Label>
                    <Select
                      value={autoGenSettings.paperSize}
                      onValueChange={(value) =>
                        setAutoGenSettings((prev) => ({
                          ...prev,
                          paperSize: value,
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="A4">A4</SelectItem>
                        <SelectItem value="A3">A3</SelectItem>
                        <SelectItem value="A2">A2</SelectItem>
                        <SelectItem value="A1">A1</SelectItem>
                        <SelectItem value="A0">A0</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Detail Level</Label>
                    <Select
                      value={autoGenSettings.detailLevel}
                      onValueChange={(value) =>
                        setAutoGenSettings((prev) => ({
                          ...prev,
                          detailLevel: value,
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="basic">Basic</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="detailed">Detailed</SelectItem>
                        <SelectItem value="comprehensive">
                          Comprehensive
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Generated Drawings Tab */}
        <TabsContent value="generated" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Drawing List */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DocumentTextIcon className="w-5 h-5" />
                  Generated Drawings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[500px]">
                  <div className="space-y-3">
                    {generatedDrawings.map((drawing) => (
                      <div
                        key={drawing.id}
                        className={`p-3 border rounded-lg cursor-pointer transition-all ${
                          selectedDrawing?.id === drawing.id
                            ? "border-blue-500 bg-blue-50"
                            : "hover:bg-gray-50"
                        }`}
                        onClick={() => setSelectedDrawing(drawing)}
                      >
                        <h4 className="font-semibold text-sm">
                          {drawing.title}
                        </h4>
                        <p className="text-xs text-gray-600 mb-2">
                          {new Date(drawing.timestamp).toLocaleDateString()}
                        </p>
                        <div className="flex items-center justify-between">
                          <Badge variant="outline" className="text-xs">
                            {drawing.type}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            {drawing.elements.length} elements
                          </span>
                        </div>
                      </div>
                    ))}

                    {generatedDrawings.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <DocumentTextIcon className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <h3 className="text-lg font-semibold mb-2">
                          No drawings generated
                        </h3>
                        <p className="text-sm">
                          Use the Auto-Generation tab to create drawings
                        </p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Drawing Viewer */}
            <Card className="lg:col-span-3">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <EyeIcon className="w-5 h-5" />
                    Drawing Viewer
                  </div>
                  {selectedDrawing && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => exportDrawingAsSVG(selectedDrawing)}
                      >
                        <ArrowDownTrayIcon className="w-3 h-3 mr-1" />
                        SVG
                      </Button>
                      <Button size="sm" variant="outline">
                        <DocumentDuplicateIcon className="w-3 h-3 mr-1" />
                        Copy
                      </Button>
                      <Button size="sm" variant="outline">
                        <ShareIcon className="w-3 h-3 mr-1" />
                        Share
                      </Button>
                    </div>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedDrawing ? (
                  <div className="space-y-6">
                    {/* Drawing Info */}
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <h3 className="font-semibold">
                          {selectedDrawing.title}
                        </h3>
                        <p className="text-sm text-gray-600">
                          Scale: {selectedDrawing.scale} • Type:{" "}
                          {selectedDrawing.type} • Generated:{" "}
                          {new Date(selectedDrawing.timestamp).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-gray-600">
                          Elements: {selectedDrawing.elements.length}
                        </div>
                        <div className="text-sm text-gray-600">
                          Annotations: {selectedDrawing.annotations.length}
                        </div>
                      </div>
                    </div>

                    {/* Drawing Canvas */}
                    <div className="h-96 bg-white border-2 border-dashed border-gray-300 rounded-lg overflow-hidden">
                      <svg width="100%" height="100%" viewBox="0 0 800 400">
                        {/* Render elements */}
                        {selectedDrawing.elements.map((element) => {
                          const { x, y, width, height } = element.geometry;

                          switch (element.type) {
                            case "structure":
                            case "equipment":
                            case "duct":
                              return (
                                <rect
                                  key={element.id}
                                  x={x}
                                  y={y}
                                  width={width}
                                  height={height}
                                  stroke={element.style.strokeColor}
                                  fill={element.style.fillColor}
                                  strokeWidth={element.style.strokeWidth}
                                />
                              );
                            case "symbol":
                              return (
                                <circle
                                  key={element.id}
                                  cx={x + width / 2}
                                  cy={y + height / 2}
                                  r={Math.min(width, height) / 2}
                                  stroke={element.style.strokeColor}
                                  fill={element.style.fillColor}
                                  strokeWidth={element.style.strokeWidth}
                                />
                              );
                            case "cable":
                              return (
                                <line
                                  key={element.id}
                                  x1={x}
                                  y1={y}
                                  x2={x + width}
                                  y2={y + height}
                                  stroke={element.style.strokeColor}
                                  strokeWidth={element.style.strokeWidth}
                                />
                              );
                            default:
                              return null;
                          }
                        })}

                        {/* Render annotations */}
                        {selectedDrawing.annotations.map((annotation) => (
                          <text
                            key={annotation.id}
                            x={annotation.position.x}
                            y={annotation.position.y}
                            fontSize={annotation.style.fontSize}
                            fill={annotation.style.color}
                          >
                            {annotation.text}
                          </text>
                        ))}

                        {/* Render dimensions */}
                        {selectedDrawing.dimensions.map((dimension) => {
                          const [p1, p2] = dimension.points;
                          const midX = (p1.x + p2.x) / 2;
                          const midY = (p1.y + p2.y) / 2;

                          return (
                            <g key={dimension.id}>
                              <line
                                x1={p1.x}
                                y1={p1.y}
                                x2={p2.x}
                                y2={p2.y}
                                stroke={dimension.style.color}
                                strokeWidth="1"
                              />
                              <text
                                x={midX}
                                y={midY - 5}
                                fontSize={dimension.style.textSize}
                                fill={dimension.style.color}
                                textAnchor="middle"
                              >
                                {dimension.value}
                                {dimension.unit}
                              </text>
                            </g>
                          );
                        })}
                      </svg>
                    </div>

                    {/* Drawing Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-sm">
                            Data Sources
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-1">
                            {selectedDrawing.generatedFrom.map((source) => (
                              <Badge
                                key={source}
                                variant="outline"
                                className="text-xs"
                              >
                                {source.replace(/-/g, " ")}
                              </Badge>
                            ))}
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle className="text-sm">Statistics</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span>Elements:</span>
                              <span>{selectedDrawing.elements.length}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Annotations:</span>
                              <span>{selectedDrawing.annotations.length}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Dimensions:</span>
                              <span>{selectedDrawing.dimensions.length}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Scale:</span>
                              <span>{selectedDrawing.scale}</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                ) : (
                  <div className="h-96 flex items-center justify-center text-gray-500">
                    <div className="text-center">
                      <DocumentTextIcon className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                      <h3 className="text-lg font-semibold mb-2">
                        Select a drawing to view
                      </h3>
                      <p>
                        Choose from the generated drawings list or create new
                        ones
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Templates Tab */}
        <TabsContent value="templates" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {drawingTemplates.map((template) => (
              <Card
                key={template.id}
                className="hover:shadow-lg transition-shadow"
              >
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{template.name}</span>
                    <Badge
                      variant={template.autoGenerate ? "default" : "outline"}
                    >
                      {template.type}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-gray-600">
                    {template.description}
                  </p>

                  <div className="space-y-2">
                    <Label className="text-xs">Applicable For:</Label>
                    <div className="flex flex-wrap gap-1">
                      {template.applicableFor.map((item) => (
                        <Badge key={item} variant="outline" className="text-xs">
                          {item}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => {
                        setSelectedTemplate(template.id);
                        setActiveTab("auto-gen");
                      }}
                      disabled={!template.autoGenerate}
                    >
                      <PlayIcon className="w-3 h-3 mr-1" />
                      Generate
                    </Button>
                    <Button size="sm" variant="outline">
                      <EyeIcon className="w-3 h-3 mr-1" />
                      Preview
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Default Generation Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <h4 className="font-medium">Drawing Standards</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Default Scale</Label>
                      <Select
                        value={autoGenSettings.scale}
                        onValueChange={(value) =>
                          setAutoGenSettings((prev) => ({
                            ...prev,
                            scale: value,
                          }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1:50">1:50</SelectItem>
                          <SelectItem value="1:100">1:100</SelectItem>
                          <SelectItem value="1:200">1:200</SelectItem>
                          <SelectItem value="1:500">1:500</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Paper Size</Label>
                      <Select
                        value={autoGenSettings.paperSize}
                        onValueChange={(value) =>
                          setAutoGenSettings((prev) => ({
                            ...prev,
                            paperSize: value,
                          }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="A4">A4</SelectItem>
                          <SelectItem value="A3">A3</SelectItem>
                          <SelectItem value="A2">A2</SelectItem>
                          <SelectItem value="A1">A1</SelectItem>
                          <SelectItem value="A0">A0</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <h4 className="font-medium">Export Settings</h4>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="includeTitle"
                        defaultChecked
                        className="rounded"
                      />
                      <Label htmlFor="includeTitle" className="text-sm">
                        Include title block
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="includeLegend"
                        defaultChecked
                        className="rounded"
                      />
                      <Label htmlFor="includeLegend" className="text-sm">
                        Include legend
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="includeScale"
                        defaultChecked
                        className="rounded"
                      />
                      <Label htmlFor="includeScale" className="text-sm">
                        Include scale information
                      </Label>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Integration Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert>
                  <InformationCircleIcon className="h-4 w-4" />
                  <AlertDescription>
                    Drawing generation automatically integrates with HVAC system
                    data, building dimensions, and equipment selections.
                  </AlertDescription>
                </Alert>

                <div className="space-y-3">
                  <h4 className="font-medium">Data Sources Status</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Building Dimensions</span>
                      <Badge
                        variant={
                          state.buildingDimensions?.length
                            ? "default"
                            : "outline"
                        }
                      >
                        {state.buildingDimensions?.length
                          ? "Available"
                          : "Missing"}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">HVAC Equipment</span>
                      <Badge
                        variant={
                          state.selectedEquipment.length > 0
                            ? "default"
                            : "outline"
                        }
                      >
                        {state.selectedEquipment.length} items
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Duct Systems</span>
                      <Badge
                        variant={
                          state.supplyDuct || state.returnDuct
                            ? "default"
                            : "outline"
                        }
                      >
                        {(state.supplyDuct ? 1 : 0) +
                          (state.returnDuct ? 1 : 0)}{" "}
                        systems
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Project Data</span>
                      <Badge
                        variant={state.projectData.name ? "default" : "outline"}
                      >
                        {state.projectData.name ? "Configured" : "Incomplete"}
                      </Badge>
                    </div>
                  </div>
                </div>

                <Button className="w-full" variant="outline">
                  <ArrowPathIcon className="w-4 h-4 mr-2" />
                  Refresh Data Sources
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Integration Status */}
      <Card className="bg-gradient-to-r from-slate-50 to-gray-50">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-600">
              HVAC System Integration
            </span>
            <span className="text-sm text-slate-500">
              {generatedDrawings.length} drawings generated from system data
            </span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${systemOverview.dataIntegrity}%` }}
            ></div>
          </div>
          <div className="mt-3 text-xs text-slate-500 text-center">
            Auto-generation ready • Real-time sync with HVAC data • Export ready
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
