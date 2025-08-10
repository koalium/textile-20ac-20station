import React, { useRef, useEffect, useState, useCallback } from "react";
import { Block } from "../shared/Block";
import { useHVAC } from "../../../context/HVACContext";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Separator } from "../../ui/separator";
import { Badge } from "../../ui/badge";
import { Slider } from "../../ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../ui/tabs";
import { ScrollArea } from "../../ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import { Textarea } from "../../ui/textarea";
import {
  Move,
  ZoomIn,
  ZoomOut,
  Grid3X3,
  Ruler,
  Square,
  Circle,
  Minus,
  Type,
  Save,
  Download,
  Printer,
  RefreshCw,
  Layers,
  Home,
  Wind,
  Zap,
  Droplets,
  Filter,
  Settings,
  MapPin,
  RotateCw,
  Copy,
  Trash2,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Edit3,
  MousePointer,
  Spline,
  ArrowUpDown,
  ArrowLeftRight,
  FlipHorizontal,
  FlipVertical,
  Undo,
  Redo,
  FileImage,
  FileText,
  Database,
  Share2,
} from "lucide-react";

interface Point {
  x: number;
  y: number;
}

interface DrawingElement {
  id: string;
  type:
    | "duct"
    | "fan"
    | "airwasher"
    | "filter"
    | "damper"
    | "coil"
    | "building"
    | "room"
    | "line"
    | "rectangle"
    | "circle"
    | "text"
    | "dimension"
    | "polyline"
    | "arc"
    | "spline";
  points: Point[];
  properties: Record<string, any>;
  style: {
    strokeColor: string;
    fillColor: string;
    strokeWidth: number;
    opacity: number;
    lineDash?: number[];
  };
  layer: string;
  visible: boolean;
  locked: boolean;
  text?: string;
  rotation?: number;
  scale?: { x: number; y: number };
}

interface Layer {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  color: string;
  opacity: number;
}

interface AutoGenerationSettings {
  includeDucts: boolean;
  includeEquipment: boolean;
  includeBuilding: boolean;
  includeDimensions: boolean;
  includeAnnotations: boolean;
  autoLayout: boolean;
  scaleToFit: boolean;
}

interface DrawingProject {
  id: string;
  name: string;
  elements: DrawingElement[];
  layers: Layer[];
  settings: AutoGenerationSettings;
  metadata: {
    created: string;
    modified: string;
    version: string;
  };
}

export function PlanDrawing() {
  const { state, dispatch } = useHVAC();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ctx, setCtx] = useState<CanvasRenderingContext2D | null>(null);

  // Drawing state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [showGrid, setShowGrid] = useState(true);
  const [gridSize, setGridSize] = useState(20);
  const [selectedTool, setSelectedTool] = useState<string>("select");
  const [elements, setElements] = useState<DrawingElement[]>([]);
  const [selectedElement, setSelectedElement] = useState<string | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentDrawing, setCurrentDrawing] = useState<Point[]>([]);
  const [history, setHistory] = useState<DrawingElement[][]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Enhanced layers with more functionality
  const [layers, setLayers] = useState<Layer[]>([
    {
      id: "background",
      name: "Background",
      visible: true,
      locked: true,
      color: "#f5f5f5",
      opacity: 0.3,
    },
    {
      id: "building",
      name: "Building Structure",
      visible: true,
      locked: false,
      color: "#000000",
      opacity: 1.0,
    },
    {
      id: "hvac-equipment",
      name: "HVAC Equipment",
      visible: true,
      locked: false,
      color: "#0066cc",
      opacity: 1.0,
    },
    {
      id: "supply-ducts",
      name: "Supply Ducts",
      visible: true,
      locked: false,
      color: "#00aa00",
      opacity: 1.0,
    },
    {
      id: "return-ducts",
      name: "Return Ducts",
      visible: true,
      locked: false,
      color: "#0066cc",
      opacity: 1.0,
    },
    {
      id: "dimensions",
      name: "Dimensions",
      visible: true,
      locked: false,
      color: "#ff0000",
      opacity: 1.0,
    },
    {
      id: "annotations",
      name: "Annotations",
      visible: true,
      locked: false,
      color: "#666666",
      opacity: 1.0,
    },
    {
      id: "electrical",
      name: "Electrical",
      visible: false,
      locked: false,
      color: "#ffaa00",
      opacity: 1.0,
    },
  ]);
  const [activeLayer, setActiveLayer] = useState("building");

  // Auto-generation settings
  const [autoGenSettings, setAutoGenSettings] =
    useState<AutoGenerationSettings>({
      includeDucts: true,
      includeEquipment: true,
      includeBuilding: true,
      includeDimensions: true,
      includeAnnotations: true,
      autoLayout: true,
      scaleToFit: true,
    });

  // Scale and units
  const [scale, setScale] = useState(50); // pixels per meter
  const [units, setUnits] = useState<"metric" | "imperial">("metric");
  const [drawingMode, setDrawingMode] = useState<"manual" | "auto">("auto");

  // Projects and templates
  const [savedProjects, setSavedProjects] = useState<DrawingProject[]>([]);
  const [currentProject, setCurrentProject] = useState<DrawingProject | null>(
    null,
  );

  // Initialize canvas context
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const context = canvas.getContext("2d");
      setCtx(context);

      // Set canvas size to match container
      const updateCanvasSize = () => {
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;
      };

      updateCanvasSize();
      window.addEventListener("resize", updateCanvasSize);

      return () => window.removeEventListener("resize", updateCanvasSize);
    }
  }, []);

  // Auto-generate drawing from HVAC system data
  const autoGenerateDrawing = useCallback(() => {
    if (!autoGenSettings.autoLayout) return;

    const newElements: DrawingElement[] = [];
    let elementId = 1;

    // Generate building outline
    if (autoGenSettings.includeBuilding && state.buildingDimensions) {
      const building = state.buildingDimensions;
      const length = parseFloat(building.length) || 20;
      const width = parseFloat(building.width) || 15;

      const buildingElement: DrawingElement = {
        id: `building-${elementId++}`,
        type: "rectangle",
        points: [
          { x: 100, y: 100 },
          { x: 100 + length * scale, y: 100 + width * scale },
        ],
        properties: {
          length,
          width,
          name: "Building Outline",
        },
        style: {
          strokeColor: "#000000",
          fillColor: "rgba(200, 200, 200, 0.1)",
          strokeWidth: 2,
          opacity: 1,
        },
        layer: "building",
        visible: true,
        locked: false,
      };
      newElements.push(buildingElement);

      // Generate rooms from AC blocks
      if (state.acBlocks) {
        let currentY = 120;
        state.acBlocks.forEach((block, blockIndex) => {
          block.spaces.forEach((space, spaceIndex) => {
            const spaceLength = parseFloat(space.length) || 5;
            const spaceWidth = parseFloat(space.width) || 5;
            const spaceX = 120 + spaceIndex * (spaceLength * scale + 20);

            const roomElement: DrawingElement = {
              id: `room-${elementId++}`,
              type: "rectangle",
              points: [
                { x: spaceX, y: currentY },
                {
                  x: spaceX + spaceLength * scale,
                  y: currentY + spaceWidth * scale,
                },
              ],
              properties: {
                name: space.name,
                length: spaceLength,
                width: spaceWidth,
                ach: space.ach,
              },
              style: {
                strokeColor: "#0066cc",
                fillColor: "rgba(150, 200, 255, 0.2)",
                strokeWidth: 1,
                opacity: 1,
              },
              layer: "building",
              visible: true,
              locked: false,
              text: space.name,
            };
            newElements.push(roomElement);
          });
          currentY += 150;
        });
      }
    }

    // Generate HVAC equipment
    if (autoGenSettings.includeEquipment && state.selectedEquipment) {
      let equipmentX = 150;
      let equipmentY = 50;

      state.selectedEquipment.forEach((equipment, index) => {
        const equipmentElement: DrawingElement = {
          id: `equipment-${elementId++}`,
          type: getEquipmentShape(equipment.category),
          points: [
            { x: equipmentX, y: equipmentY },
            { x: equipmentX + 80, y: equipmentY + 60 },
          ],
          properties: {
            name: equipment.name,
            category: equipment.category,
            manufacturer: equipment.manufacturer,
            model: equipment.model,
            quantity: equipment.quantity,
          },
          style: {
            strokeColor: "#000000",
            fillColor: getEquipmentColor(equipment.category),
            strokeWidth: 2,
            opacity: 1,
          },
          layer: "hvac-equipment",
          visible: true,
          locked: false,
          text: equipment.name,
        };
        newElements.push(equipmentElement);

        equipmentX += 100;
        if (equipmentX > 600) {
          equipmentX = 150;
          equipmentY += 80;
        }
      });
    }

    // Generate duct systems
    if (autoGenSettings.includeDucts) {
      // Supply ducts
      if (state.supplyDuct) {
        const ductCount = parseInt(state.supplyDuct.count) || 1;
        for (let i = 0; i < ductCount; i++) {
          const ductElement: DrawingElement = {
            id: `supply-duct-${elementId++}`,
            type: "line",
            points: [
              { x: 150, y: 300 + i * 60 },
              { x: 600, y: 300 + i * 60 },
            ],
            properties: {
              type: "supply",
              height: state.supplyDuct.height,
              width: state.supplyDuct.width,
              shape: state.supplyDuct.shape,
            },
            style: {
              strokeColor: "#00aa00",
              fillColor: "transparent",
              strokeWidth: 8,
              opacity: 1,
            },
            layer: "supply-ducts",
            visible: true,
            locked: false,
            text: `Supply ${state.supplyDuct.height}×${state.supplyDuct.width}m`,
          };
          newElements.push(ductElement);
        }
      }

      // Return ducts
      if (state.returnDuct) {
        const ductCount = parseInt(state.returnDuct.count) || 1;
        for (let i = 0; i < ductCount; i++) {
          const ductElement: DrawingElement = {
            id: `return-duct-${elementId++}`,
            type: "line",
            points: [
              { x: 150, y: 400 + i * 60 },
              { x: 600, y: 400 + i * 60 },
            ],
            properties: {
              type: "return",
              height: state.returnDuct.height,
              width: state.returnDuct.width,
              shape: state.returnDuct.shape,
            },
            style: {
              strokeColor: "#0066cc",
              fillColor: "transparent",
              strokeWidth: 8,
              opacity: 1,
            },
            layer: "return-ducts",
            visible: true,
            locked: false,
            text: `Return ${state.returnDuct.height}×${state.returnDuct.width}m`,
          };
          newElements.push(ductElement);
        }
      }
    }

    // Generate dimensions
    if (autoGenSettings.includeDimensions && state.buildingDimensions) {
      const building = state.buildingDimensions;
      const length = parseFloat(building.length) || 20;
      const width = parseFloat(building.width) || 15;

      // Length dimension
      const lengthDimension: DrawingElement = {
        id: `dim-length-${elementId++}`,
        type: "dimension",
        points: [
          { x: 100, y: 80 },
          { x: 100 + length * scale, y: 80 },
        ],
        properties: {
          value: `${length}m`,
          type: "linear",
        },
        style: {
          strokeColor: "#ff0000",
          fillColor: "transparent",
          strokeWidth: 1,
          opacity: 1,
          lineDash: [5, 5],
        },
        layer: "dimensions",
        visible: true,
        locked: false,
        text: `${length}m`,
      };
      newElements.push(lengthDimension);

      // Width dimension
      const widthDimension: DrawingElement = {
        id: `dim-width-${elementId++}`,
        type: "dimension",
        points: [
          { x: 70, y: 100 },
          { x: 70, y: 100 + width * scale },
        ],
        properties: {
          value: `${width}m`,
          type: "linear",
        },
        style: {
          strokeColor: "#ff0000",
          fillColor: "transparent",
          strokeWidth: 1,
          opacity: 1,
          lineDash: [5, 5],
        },
        layer: "dimensions",
        visible: true,
        locked: false,
        text: `${width}m`,
      };
      newElements.push(widthDimension);
    }

    // Save to history and update elements
    saveToHistory();
    setElements(newElements);
  }, [state, autoGenSettings, scale]);

  // Enhanced drawing functions
  const getEquipmentShape = (category: string) => {
    const lowerCategory = category.toLowerCase();
    if (lowerCategory.includes("fan")) return "circle";
    if (lowerCategory.includes("filter")) return "circle";
    if (lowerCategory.includes("coil")) return "rectangle";
    if (lowerCategory.includes("damper")) return "rectangle";
    return "rectangle";
  };

  const getEquipmentColor = (category: string) => {
    const lowerCategory = category.toLowerCase();
    if (lowerCategory.includes("fan")) return "#ffcc00";
    if (lowerCategory.includes("filter")) return "#cc00ff";
    if (lowerCategory.includes("coil")) return "#ff0000";
    if (lowerCategory.includes("damper")) return "#ff6600";
    if (lowerCategory.includes("washer")) return "#00ccff";
    return "#cccccc";
  };

  // History management
  const saveToHistory = useCallback(() => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push([...elements]);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [elements, history, historyIndex]);

  const undo = useCallback(() => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setElements([...history[historyIndex - 1]]);
    }
  }, [history, historyIndex]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setElements([...history[historyIndex + 1]]);
    }
  }, [history, historyIndex]);

  // Enhanced drawing functions
  const clearCanvas = () => {
    if (!ctx || !canvasRef.current) return;
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
  };

  const drawGrid = () => {
    if (!ctx || !canvasRef.current || !showGrid) return;

    const { width, height } = canvasRef.current;
    const gridSpacing = gridSize * zoom;

    ctx.save();
    ctx.strokeStyle = "#e0e0e0";
    ctx.lineWidth = 0.5;
    ctx.setLineDash([]);

    // Vertical lines
    for (let x = pan.x % gridSpacing; x < width; x += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Horizontal lines
    for (let y = pan.y % gridSpacing; y < height; y += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    ctx.restore();
  };

  const drawElement = (element: DrawingElement) => {
    if (!ctx || !element.visible) return;

    const layer = layers.find((l) => l.id === element.layer);
    if (!layer || !layer.visible) return;

    ctx.save();
    ctx.translate(pan.x, pan.y);
    ctx.scale(zoom, zoom);

    // Apply element styles
    ctx.strokeStyle = element.style.strokeColor;
    ctx.fillStyle = element.style.fillColor;
    ctx.lineWidth = element.style.strokeWidth / zoom;
    ctx.globalAlpha = element.style.opacity * layer.opacity;

    if (element.style.lineDash) {
      ctx.setLineDash(element.style.lineDash);
    }

    // Apply rotation if specified
    if (element.rotation) {
      const centerX = (element.points[0].x + element.points[1].x) / 2;
      const centerY = (element.points[0].y + element.points[1].y) / 2;
      ctx.translate(centerX, centerY);
      ctx.rotate((element.rotation * Math.PI) / 180);
      ctx.translate(-centerX, -centerY);
    }

    // Draw based on element type
    switch (element.type) {
      case "line":
        ctx.beginPath();
        ctx.moveTo(element.points[0].x, element.points[0].y);
        ctx.lineTo(element.points[1].x, element.points[1].y);
        ctx.stroke();
        break;

      case "rectangle":
        const width = element.points[1].x - element.points[0].x;
        const height = element.points[1].y - element.points[0].y;
        if (element.style.fillColor !== "transparent") {
          ctx.fillRect(element.points[0].x, element.points[0].y, width, height);
        }
        ctx.strokeRect(element.points[0].x, element.points[0].y, width, height);
        break;

      case "circle":
        const radius =
          Math.min(
            Math.abs(element.points[1].x - element.points[0].x),
            Math.abs(element.points[1].y - element.points[0].y),
          ) / 2;
        const centerX = (element.points[0].x + element.points[1].x) / 2;
        const centerY = (element.points[0].y + element.points[1].y) / 2;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        if (element.style.fillColor !== "transparent") {
          ctx.fill();
        }
        ctx.stroke();
        break;

      case "polyline":
        if (element.points.length > 1) {
          ctx.beginPath();
          ctx.moveTo(element.points[0].x, element.points[0].y);
          for (let i = 1; i < element.points.length; i++) {
            ctx.lineTo(element.points[i].x, element.points[i].y);
          }
          ctx.stroke();
        }
        break;

      case "dimension":
        // Draw dimension line with arrows and text
        const p1 = element.points[0];
        const p2 = element.points[1];

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();

        // Draw arrows
        const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
        const arrowLength = 10 / zoom;

        // Arrow at p1
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(
          p1.x + arrowLength * Math.cos(angle + Math.PI * 0.8),
          p1.y + arrowLength * Math.sin(angle + Math.PI * 0.8),
        );
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(
          p1.x + arrowLength * Math.cos(angle - Math.PI * 0.8),
          p1.y + arrowLength * Math.sin(angle - Math.PI * 0.8),
        );
        ctx.stroke();

        // Arrow at p2
        ctx.beginPath();
        ctx.moveTo(p2.x, p2.y);
        ctx.lineTo(
          p2.x - arrowLength * Math.cos(angle + Math.PI * 0.8),
          p2.y - arrowLength * Math.sin(angle + Math.PI * 0.8),
        );
        ctx.moveTo(p2.x, p2.y);
        ctx.lineTo(
          p2.x - arrowLength * Math.cos(angle - Math.PI * 0.8),
          p2.y - arrowLength * Math.sin(angle - Math.PI * 0.8),
        );
        ctx.stroke();
        break;
    }

    // Draw text if present
    if (element.text) {
      ctx.fillStyle = element.style.strokeColor;
      ctx.font = `${12 / zoom}px Arial`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const textX = (element.points[0].x + element.points[1].x) / 2;
      const textY = (element.points[0].y + element.points[1].y) / 2;

      // Add background for text readability
      const metrics = ctx.measureText(element.text);
      const textWidth = metrics.width;
      const textHeight = 12 / zoom;

      ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
      ctx.fillRect(
        textX - textWidth / 2 - 2,
        textY - textHeight / 2 - 2,
        textWidth + 4,
        textHeight + 4,
      );

      ctx.fillStyle = element.style.strokeColor;
      ctx.fillText(element.text, textX, textY);
    }

    // Draw selection highlight
    if (selectedElement === element.id) {
      ctx.strokeStyle = "#0066ff";
      ctx.lineWidth = 2 / zoom;
      ctx.setLineDash([5, 5]);

      const bounds = getElementBounds(element);
      ctx.strokeRect(
        bounds.x - 5,
        bounds.y - 5,
        bounds.width + 10,
        bounds.height + 10,
      );
    }

    ctx.restore();
  };

  const getElementBounds = (element: DrawingElement) => {
    const minX = Math.min(...element.points.map((p) => p.x));
    const maxX = Math.max(...element.points.map((p) => p.x));
    const minY = Math.min(...element.points.map((p) => p.y));
    const maxY = Math.max(...element.points.map((p) => p.y));

    return {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY,
    };
  };

  // Main render function
  const render = useCallback(() => {
    if (!ctx || !canvasRef.current) return;

    clearCanvas();
    drawGrid();

    // Draw elements by layer order
    const layerOrder = [
      "background",
      "building",
      "hvac-equipment",
      "supply-ducts",
      "return-ducts",
      "dimensions",
      "annotations",
      "electrical",
    ];

    layerOrder.forEach((layerId) => {
      elements
        .filter((el) => el.layer === layerId)
        .forEach((element) => {
          drawElement(element);
        });
    });

    // Draw current drawing in progress
    if (isDrawing && currentDrawing.length > 0) {
      ctx.save();
      ctx.translate(pan.x, pan.y);
      ctx.scale(zoom, zoom);
      ctx.strokeStyle = "#0066ff";
      ctx.lineWidth = 2 / zoom;
      ctx.setLineDash([3, 3]);

      if (selectedTool === "line" && currentDrawing.length === 2) {
        ctx.beginPath();
        ctx.moveTo(currentDrawing[0].x, currentDrawing[0].y);
        ctx.lineTo(currentDrawing[1].x, currentDrawing[1].y);
        ctx.stroke();
      } else if (selectedTool === "rectangle" && currentDrawing.length === 2) {
        const width = currentDrawing[1].x - currentDrawing[0].x;
        const height = currentDrawing[1].y - currentDrawing[0].y;
        ctx.strokeRect(currentDrawing[0].x, currentDrawing[0].y, width, height);
      } else if (selectedTool === "circle" && currentDrawing.length === 2) {
        const radius =
          Math.min(
            Math.abs(currentDrawing[1].x - currentDrawing[0].x),
            Math.abs(currentDrawing[1].y - currentDrawing[0].y),
          ) / 2;
        const centerX = (currentDrawing[0].x + currentDrawing[1].x) / 2;
        const centerY = (currentDrawing[0].y + currentDrawing[1].y) / 2;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.stroke();
      }

      ctx.restore();
    }
  }, [
    ctx,
    zoom,
    pan,
    showGrid,
    gridSize,
    elements,
    selectedElement,
    isDrawing,
    currentDrawing,
    selectedTool,
    layers,
  ]);

  // Render on state changes
  useEffect(() => {
    render();
  }, [render]);

  // Auto-generate when HVAC data changes
  useEffect(() => {
    if (drawingMode === "auto") {
      autoGenerateDrawing();
    }
  }, [autoGenerateDrawing, drawingMode]);

  // Enhanced mouse event handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = (e.clientX - rect.left - pan.x) / zoom;
    const y = (e.clientY - rect.top - pan.y) / zoom;

    if (selectedTool === "pan") {
      setIsDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    } else if (selectedTool === "select") {
      // Find element under cursor
      const clickedElement = findElementAt(x, y);
      setSelectedElement(clickedElement?.id || null);
    } else if (
      ["line", "rectangle", "circle", "dimension"].includes(selectedTool)
    ) {
      setIsDrawing(true);
      setCurrentDrawing([{ x, y }]);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = (e.clientX - rect.left - pan.x) / zoom;
    const y = (e.clientY - rect.top - pan.y) / zoom;

    if (isDragging && selectedTool === "pan") {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    } else if (isDrawing && currentDrawing.length > 0) {
      setCurrentDrawing([currentDrawing[0], { x, y }]);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    if (isDrawing && currentDrawing.length >= 2) {
      const newElement: DrawingElement = {
        id: `element-${Date.now()}`,
        type: selectedTool as any,
        points: [...currentDrawing],
        properties: {},
        style: {
          strokeColor:
            layers.find((l) => l.id === activeLayer)?.color || "#000000",
          fillColor:
            selectedTool === "rectangle" || selectedTool === "circle"
              ? "rgba(200, 200, 200, 0.3)"
              : "transparent",
          strokeWidth: 2,
          opacity: 1,
        },
        layer: activeLayer,
        visible: true,
        locked: false,
      };

      saveToHistory();
      setElements((prev) => [...prev, newElement]);
      setIsDrawing(false);
      setCurrentDrawing([]);
    }
  };

  const findElementAt = (x: number, y: number): DrawingElement | null => {
    // Find element at coordinates (reverse order to check top elements first)
    for (let i = elements.length - 1; i >= 0; i--) {
      const element = elements[i];
      if (!element.visible) continue;

      const bounds = getElementBounds(element);
      if (
        x >= bounds.x &&
        x <= bounds.x + bounds.width &&
        y >= bounds.y &&
        y <= bounds.y + bounds.height
      ) {
        return element;
      }
    }
    return null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const newZoom = zoom + (e.deltaY > 0 ? -0.1 : 0.1);
    setZoom(Math.max(0.1, Math.min(5, newZoom)));
  };

  // Export and save functions
  const exportAsPNG = () => {
    if (!canvasRef.current) return;
    const link = document.createElement("a");
    link.download = `hvac-plan-${Date.now()}.png`;
    link.href = canvasRef.current.toDataURL();
    link.click();
  };

  const exportAsSVG = () => {
    // Create SVG representation of the drawing
    const svg = createSVGFromElements();
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = `hvac-plan-${Date.now()}.svg`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  const createSVGFromElements = (): string => {
    let svg = `<svg width="800" height="600" xmlns="http://www.w3.org/2000/svg">`;

    elements.forEach((element) => {
      if (!element.visible) return;

      const layer = layers.find((l) => l.id === element.layer);
      if (!layer || !layer.visible) return;

      switch (element.type) {
        case "line":
          svg += `<line x1="${element.points[0].x}" y1="${element.points[0].y}" 
                       x2="${element.points[1].x}" y2="${element.points[1].y}" 
                       stroke="${element.style.strokeColor}" 
                       stroke-width="${element.style.strokeWidth}" 
                       opacity="${element.style.opacity}" />`;
          break;
        case "rectangle":
          const width = element.points[1].x - element.points[0].x;
          const height = element.points[1].y - element.points[0].y;
          svg += `<rect x="${element.points[0].x}" y="${element.points[0].y}" 
                        width="${width}" height="${height}" 
                        stroke="${element.style.strokeColor}" 
                        fill="${element.style.fillColor}" 
                        stroke-width="${element.style.strokeWidth}" 
                        opacity="${element.style.opacity}" />`;
          break;
        case "circle":
          const radius =
            Math.min(
              Math.abs(element.points[1].x - element.points[0].x),
              Math.abs(element.points[1].y - element.points[0].y),
            ) / 2;
          const centerX = (element.points[0].x + element.points[1].x) / 2;
          const centerY = (element.points[0].y + element.points[1].y) / 2;
          svg += `<circle cx="${centerX}" cy="${centerY}" r="${radius}" 
                          stroke="${element.style.strokeColor}" 
                          fill="${element.style.fillColor}" 
                          stroke-width="${element.style.strokeWidth}" 
                          opacity="${element.style.opacity}" />`;
          break;
      }

      if (element.text) {
        const textX = (element.points[0].x + element.points[1].x) / 2;
        const textY = (element.points[0].y + element.points[1].y) / 2;
        svg += `<text x="${textX}" y="${textY}" 
                      fill="${element.style.strokeColor}" 
                      text-anchor="middle" 
                      dominant-baseline="middle" 
                      font-family="Arial" font-size="12">${element.text}</text>`;
      }
    });

    svg += `</svg>`;
    return svg;
  };

  const saveProject = () => {
    const project: DrawingProject = {
      id: currentProject?.id || `project-${Date.now()}`,
      name:
        currentProject?.name || `HVAC Plan ${new Date().toLocaleDateString()}`,
      elements: [...elements],
      layers: [...layers],
      settings: { ...autoGenSettings },
      metadata: {
        created: currentProject?.metadata.created || new Date().toISOString(),
        modified: new Date().toISOString(),
        version: "1.0",
      },
    };

    if (currentProject) {
      setSavedProjects((prev) =>
        prev.map((p) => (p.id === project.id ? project : p)),
      );
    } else {
      setSavedProjects((prev) => [...prev, project]);
    }

    setCurrentProject(project);
  };

  const loadProject = (project: DrawingProject) => {
    setElements(project.elements);
    setLayers(project.layers);
    setAutoGenSettings(project.settings);
    setCurrentProject(project);
  };

  const tools = [
    { id: "select", name: "Select", icon: MousePointer },
    { id: "pan", name: "Pan", icon: Move },
    { id: "line", name: "Line", icon: Minus },
    { id: "rectangle", name: "Rectangle", icon: Square },
    { id: "circle", name: "Circle", icon: Circle },
    { id: "polyline", name: "Polyline", icon: Spline },
    { id: "text", name: "Text", icon: Type },
    { id: "dimension", name: "Dimension", icon: Ruler },
  ];

  return (
    <div className="space-y-6">
      {/* Enhanced Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 border-b-2 border-cyan-500 pb-2">
            Advanced Plan & Drawing Studio
          </h2>
          <div className="mt-2 text-sm text-gray-500">
            📐 CAD-like Drawing • Auto-Generation • System Integration
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-blue-50">
            <Database className="w-3 h-3 mr-1" />
            {elements.length} Elements
          </Badge>
          <Badge variant="outline" className="bg-green-50">
            Scale: 1:{Math.round(scale)} px/m
          </Badge>
          <Badge variant="outline" className="bg-purple-50">
            Zoom: {(zoom * 100).toFixed(0)}%
          </Badge>
          <Badge variant={drawingMode === "auto" ? "default" : "outline"}>
            {drawingMode === "auto" ? "Auto-Gen" : "Manual"}
          </Badge>
        </div>
      </div>

      <Tabs defaultValue="drawing" className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="drawing">Drawing Canvas</TabsTrigger>
          <TabsTrigger value="auto-gen">Auto Generation</TabsTrigger>
          <TabsTrigger value="projects">Projects</TabsTrigger>
          <TabsTrigger value="export">Export & Share</TabsTrigger>
        </TabsList>

        {/* Main Drawing Canvas */}
        <TabsContent value="drawing" className="space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-5 gap-4 sm:gap-6">
            {/* Left Panel - Tools and Properties */}
            <div className="xl:col-span-1 space-y-3 sm:space-y-4">
              {/* Drawing Tools */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Settings className="w-5 h-5" />
                    Drawing Tools
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-2">
                    {tools.map((tool) => {
                      const IconComponent = tool.icon;
                      return (
                        <Button
                          key={tool.id}
                          size="sm"
                          variant={
                            selectedTool === tool.id ? "default" : "outline"
                          }
                          onClick={() => setSelectedTool(tool.id)}
                          className="flex items-center gap-2 justify-start"
                        >
                          <IconComponent className="w-4 h-4" />
                          {tool.name}
                        </Button>
                      );
                    })}
                  </div>

                  <Separator />

                  {/* Mode Selection */}
                  <div className="space-y-2">
                    <Label>Drawing Mode</Label>
                    <Select
                      value={drawingMode}
                      onValueChange={(value: "manual" | "auto") =>
                        setDrawingMode(value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="auto">Auto-Generate</SelectItem>
                        <SelectItem value="manual">Manual Drawing</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              {/* View Controls */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Eye className="w-5 h-5" />
                    View Controls
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Button size="sm" onClick={() => setZoom(zoom + 0.2)}>
                      <ZoomIn className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => setZoom(Math.max(0.1, zoom - 0.2))}
                    >
                      <ZoomOut className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        setZoom(1);
                        setPan({ x: 0, y: 0 });
                      }}
                    >
                      <RefreshCw className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      onClick={undo}
                      disabled={historyIndex <= 0}
                    >
                      <Undo className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      onClick={redo}
                      disabled={historyIndex >= history.length - 1}
                    >
                      <Redo className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="zoom">
                      Zoom: {(zoom * 100).toFixed(0)}%
                    </Label>
                    <Slider
                      id="zoom"
                      min={10}
                      max={500}
                      step={10}
                      value={[zoom * 100]}
                      onValueChange={([value]) => setZoom(value / 100)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="scale">Scale: {scale} px/m</Label>
                    <Slider
                      id="scale"
                      min={10}
                      max={200}
                      step={5}
                      value={[scale]}
                      onValueChange={([value]) => setScale(value)}
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="showGrid"
                      checked={showGrid}
                      onChange={(e) => setShowGrid(e.target.checked)}
                      className="rounded"
                    />
                    <Label htmlFor="showGrid">Show Grid</Label>
                  </div>
                </CardContent>
              </Card>

              {/* Layers Panel */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Layers className="w-5 h-5" />
                    Layers
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-60">
                    <div className="space-y-2">
                      {layers.map((layer) => (
                        <div
                          key={layer.id}
                          className={`flex items-center gap-2 p-2 rounded cursor-pointer ${
                            activeLayer === layer.id
                              ? "bg-blue-100"
                              : "hover:bg-gray-50"
                          }`}
                          onClick={() => setActiveLayer(layer.id)}
                        >
                          <div
                            className="w-4 h-4 rounded border-2"
                            style={{
                              backgroundColor: layer.color,
                              opacity: layer.opacity,
                            }}
                          />
                          <span className="flex-1 text-sm">{layer.name}</span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              setLayers((prev) =>
                                prev.map((l) =>
                                  l.id === layer.id
                                    ? { ...l, visible: !l.visible }
                                    : l,
                                ),
                              );
                            }}
                          >
                            {layer.visible ? (
                              <Eye className="w-3 h-3" />
                            ) : (
                              <EyeOff className="w-3 h-3" />
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              setLayers((prev) =>
                                prev.map((l) =>
                                  l.id === layer.id
                                    ? { ...l, locked: !l.locked }
                                    : l,
                                ),
                              );
                            }}
                          >
                            {layer.locked ? (
                              <Lock className="w-3 h-3" />
                            ) : (
                              <Unlock className="w-3 h-3" />
                            )}
                          </Button>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>

              {/* Actions */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button onClick={saveProject} className="w-full">
                    <Save className="w-4 h-4 mr-2" />
                    Save Project
                  </Button>
                  <Button
                    onClick={exportAsPNG}
                    variant="outline"
                    className="w-full"
                  >
                    <FileImage className="w-4 h-4 mr-2" />
                    Export PNG
                  </Button>
                  <Button
                    onClick={exportAsSVG}
                    variant="outline"
                    className="w-full"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export SVG
                  </Button>
                  <Button
                    onClick={() => {
                      saveToHistory();
                      setElements([]);
                    }}
                    variant="outline"
                    className="w-full"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Clear All
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Main Canvas Area */}
            <div className="lg:col-span-4">
              <Card className="h-[800px]">
                <CardContent className="p-0 h-full">
                  <canvas
                    ref={canvasRef}
                    className="w-full h-full border rounded cursor-crosshair"
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onWheel={handleWheel}
                    style={{
                      cursor:
                        selectedTool === "pan"
                          ? "grab"
                          : selectedTool === "select"
                            ? "default"
                            : "crosshair",
                    }}
                  />
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Auto Generation Tab */}
        <TabsContent value="auto-gen" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RefreshCw className="w-5 h-5" />
                Auto-Generation Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold">Include Elements</h3>
                  <div className="space-y-2">
                    {Object.entries(autoGenSettings)
                      .slice(0, 5)
                      .map(([key, value]) => (
                        <div key={key} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id={key}
                            checked={value}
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

                <div className="space-y-4">
                  <h3 className="font-semibold">Layout Options</h3>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="autoLayout"
                        checked={autoGenSettings.autoLayout}
                        onChange={(e) =>
                          setAutoGenSettings((prev) => ({
                            ...prev,
                            autoLayout: e.target.checked,
                          }))
                        }
                        className="rounded"
                      />
                      <Label htmlFor="autoLayout" className="text-sm">
                        Auto Layout
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="scaleToFit"
                        checked={autoGenSettings.scaleToFit}
                        onChange={(e) =>
                          setAutoGenSettings((prev) => ({
                            ...prev,
                            scaleToFit: e.target.checked,
                          }))
                        }
                        className="rounded"
                      />
                      <Label htmlFor="scaleToFit" className="text-sm">
                        Scale to Fit
                      </Label>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold">Data Sources</h3>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div>
                      ✓ Building Dimensions:{" "}
                      {state.buildingDimensions?.length || "N/A"}m ×{" "}
                      {state.buildingDimensions?.width || "N/A"}m
                    </div>
                    <div>
                      ✓ HVAC Equipment: {state.selectedEquipment.length} items
                    </div>
                    <div>✓ AC Blocks: {state.acBlocks?.length || 0} zones</div>
                    <div>
                      ✓ Duct Systems:{" "}
                      {(state.supplyDuct ? 1 : 0) + (state.returnDuct ? 1 : 0)}{" "}
                      systems
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <Button onClick={autoGenerateDrawing} className="flex-1">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Generate Drawing
                </Button>
                <Button variant="outline" onClick={() => setElements([])}>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear Canvas
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Projects Tab */}
        <TabsContent value="projects" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="w-5 h-5" />
                  Saved Projects
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {savedProjects.map((project) => (
                    <div
                      key={project.id}
                      className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
                      onClick={() => loadProject(project)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold">{project.name}</h4>
                          <p className="text-sm text-gray-600">
                            {project.elements.length} elements • Modified:{" "}
                            {new Date(
                              project.metadata.modified,
                            ).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => loadProject(project)}
                          >
                            <Eye className="w-3 h-3 mr-1" />
                            Load
                          </Button>
                          <Button size="sm" variant="outline">
                            <Copy className="w-3 h-3 mr-1" />
                            Clone
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {savedProjects.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <Database className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <h3 className="text-lg font-semibold mb-2">
                        No saved projects
                      </h3>
                      <p>Create and save your first drawing project</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Project Templates</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button className="w-full" variant="outline">
                  <Home className="w-4 h-4 mr-2" />
                  Textile Factory Layout
                </Button>
                <Button className="w-full" variant="outline">
                  <Wind className="w-4 h-4 mr-2" />
                  Industrial HVAC System
                </Button>
                <Button className="w-full" variant="outline">
                  <Filter className="w-4 h-4 mr-2" />
                  Air Filtration System
                </Button>
                <Button className="w-full" variant="outline">
                  <Droplets className="w-4 h-4 mr-2" />
                  Air Washing System
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Export & Share Tab */}
        <TabsContent value="export" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="w-5 h-5" />
                  Export Options
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button onClick={exportAsPNG} className="w-full">
                  <FileImage className="w-4 h-4 mr-2" />
                  Export as PNG
                </Button>
                <Button
                  onClick={exportAsSVG}
                  className="w-full"
                  variant="outline"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export as SVG
                </Button>
                <Button className="w-full" variant="outline">
                  <Printer className="w-4 h-4 mr-2" />
                  Print Drawing
                </Button>
                <Button className="w-full" variant="outline">
                  <FileText className="w-4 h-4 mr-2" />
                  Export as PDF
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Share2 className="w-5 h-5" />
                  Share & Collaborate
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button className="w-full" variant="outline">
                  <Database className="w-4 h-4 mr-2" />
                  Save to Database
                </Button>
                <Button className="w-full" variant="outline">
                  <Share2 className="w-4 h-4 mr-2" />
                  Generate Share Link
                </Button>
                <Button className="w-full" variant="outline">
                  <Copy className="w-4 h-4 mr-2" />
                  Copy to Clipboard
                </Button>

                <div className="space-y-2">
                  <Label>Export Settings</Label>
                  <Select defaultValue="high">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low Quality (72 DPI)</SelectItem>
                      <SelectItem value="medium">
                        Medium Quality (150 DPI)
                      </SelectItem>
                      <SelectItem value="high">
                        High Quality (300 DPI)
                      </SelectItem>
                      <SelectItem value="print">
                        Print Quality (600 DPI)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* System Integration Summary */}
      <Block
        title="HVAC System Integration Status"
        defaultExpanded
        gradient="from-blue-50 to-cyan-50"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Home className="w-5 h-5 text-blue-600" />
                <h4 className="font-semibold">Building Data</h4>
              </div>
              <div className="space-y-1 text-sm">
                <p>
                  Dimensions: {state.buildingDimensions?.length || "N/A"}m ×{" "}
                  {state.buildingDimensions?.width || "N/A"}m
                </p>
                <p>
                  Spaces:{" "}
                  {state.acBlocks?.reduce(
                    (sum, block) => sum + block.spaces.length,
                    0,
                  ) || 0}
                </p>
                <p>
                  Status:{" "}
                  {state.buildingDimensions ? "✓ Ready" : "⚠ Incomplete"}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Wind className="w-5 h-5 text-green-600" />
                <h4 className="font-semibold">HVAC System</h4>
              </div>
              <div className="space-y-1 text-sm">
                <p>Equipment: {state.selectedEquipment.length} items</p>
                <p>
                  Ducts:{" "}
                  {(state.supplyDuct ? 1 : 0) + (state.returnDuct ? 1 : 0)}{" "}
                  systems
                </p>
                <p>
                  Status:{" "}
                  {state.selectedEquipment.length > 0
                    ? "✓ Configured"
                    : "⚠ Pending"}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Edit3 className="w-5 h-5 text-purple-600" />
                <h4 className="font-semibold">Drawing Status</h4>
              </div>
              <div className="space-y-1 text-sm">
                <p>Elements: {elements.length}</p>
                <p>
                  Layers: {layers.filter((l) => l.visible).length}/
                  {layers.length}
                </p>
                <p>
                  Mode:{" "}
                  {drawingMode === "auto" ? "🔄 Auto-Generated" : "✏️ Manual"}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </Block>
    </div>
  );
}
