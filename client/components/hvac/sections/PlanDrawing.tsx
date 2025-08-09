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
    | "dimension";
  points: Point[];
  properties: Record<string, any>;
  style: {
    strokeColor: string;
    fillColor: string;
    strokeWidth: number;
    opacity: number;
  };
  layer: string;
  visible: boolean;
  locked: boolean;
}

interface Layer {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  color: string;
}

interface HVACComponent {
  id: string;
  type: "fan" | "airwasher" | "filter" | "damper" | "coil";
  name: string;
  width: number;
  height: number;
  depth?: number;
  count: number;
  symbol: string;
}

export function PlanDrawing() {
  const { state } = useHVAC();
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

  // Layers
  const [layers, setLayers] = useState<Layer[]>([
    {
      id: "building",
      name: "Building",
      visible: true,
      locked: false,
      color: "#000000",
    },
    {
      id: "hvac",
      name: "HVAC Equipment",
      visible: true,
      locked: false,
      color: "#0066cc",
    },
    {
      id: "ducts",
      name: "Ducts & Ventilation",
      visible: true,
      locked: false,
      color: "#00aa00",
    },
    {
      id: "dimensions",
      name: "Dimensions",
      visible: true,
      locked: false,
      color: "#ff0000",
    },
    {
      id: "annotations",
      name: "Annotations",
      visible: true,
      locked: false,
      color: "#666666",
    },
  ]);
  const [activeLayer, setActiveLayer] = useState("building");

  // Scale and units
  const [scale, setScale] = useState(50); // pixels per meter
  const [units, setUnits] = useState<"metric" | "imperial">("metric");

  // Initialize canvas context
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const context = canvas.getContext("2d");
      setCtx(context);

      // Set canvas size
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    }
  }, []);

  // Generate HVAC components from state data
  const generateHVACComponents = useCallback((): HVACComponent[] => {
    const components: HVACComponent[] = [];

    // Add fans based on selected equipment
    state.selectedEquipment
      .filter((eq) => eq.category.toLowerCase().includes("fan"))
      .forEach((fan) => {
        components.push({
          id: fan.id,
          type: "fan",
          name: fan.name,
          width: fan.specifications?.width || 1.5,
          height: fan.specifications?.height || 1.5,
          depth: fan.specifications?.depth || 1.0,
          count: fan.quantity,
          symbol: "⚙",
        });
      });

    // Add air washers
    state.selectedEquipment
      .filter((eq) => eq.category.toLowerCase().includes("washer"))
      .forEach((washer) => {
        components.push({
          id: washer.id,
          type: "airwasher",
          name: washer.name,
          width: washer.specifications?.width || 2.0,
          height: washer.specifications?.height || 1.5,
          depth: washer.specifications?.depth || 3.0,
          count: washer.quantity,
          symbol: "💧",
        });
      });

    // Add filters
    if (state.selectedFilter) {
      components.push({
        id: "rotary-filter",
        type: "filter",
        name: "Rotary Filter",
        width: state.selectedFilter.diameter / 1000, // Convert mm to m
        height: state.selectedFilter.diameter / 1000,
        depth: state.selectedFilter.length / 1000,
        count: parseInt(state.filterCount) || 1,
        symbol: "🔄",
      });
    }

    // Add dampers and coils from selected equipment
    state.selectedEquipment
      .filter(
        (eq) =>
          eq.category.toLowerCase().includes("damper") ||
          eq.category.toLowerCase().includes("coil"),
      )
      .forEach((item) => {
        components.push({
          id: item.id,
          type: item.category.toLowerCase().includes("damper")
            ? "damper"
            : "coil",
          name: item.name,
          width: item.specifications?.width || 1.0,
          height: item.specifications?.height || 0.3,
          depth: item.specifications?.depth || 0.5,
          count: item.quantity,
          symbol: item.category.toLowerCase().includes("damper") ? "⚡" : "🔥",
        });
      });

    return components;
  }, [state.selectedEquipment, state.selectedFilter, state.filterCount]);

  // Drawing functions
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

  const drawBuilding = () => {
    if (!ctx || !state.buildingDimensions) return;

    const building = state.buildingDimensions;
    const length = parseFloat(building.length) || 20;
    const width = parseFloat(building.width) || 15;
    const height = parseFloat(building.height) || 4;

    const pixelLength = length * scale * zoom;
    const pixelWidth = width * scale * zoom;

    ctx.save();
    ctx.translate(pan.x, pan.y);
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 2;
    ctx.fillStyle = "rgba(200, 200, 200, 0.1)";

    // Draw building outline
    const buildingX = 100;
    const buildingY = 100;
    ctx.fillRect(buildingX, buildingY, pixelLength, pixelWidth);
    ctx.strokeRect(buildingX, buildingY, pixelLength, pixelWidth);

    // Draw rooms if AC blocks exist
    if (state.acBlocks && state.acBlocks.length > 0) {
      let currentY = buildingY + 20;

      state.acBlocks.forEach((block, blockIndex) => {
        block.spaces.forEach((space, spaceIndex) => {
          const spaceLength = parseFloat(space.length) || 5;
          const spaceWidth = parseFloat(space.width) || 5;
          const spacePixelLength = spaceLength * scale * zoom;
          const spacePixelWidth = spaceWidth * scale * zoom;

          const spaceX = buildingX + 20 + spaceIndex * (spacePixelLength + 10);

          ctx.fillStyle = "rgba(150, 200, 255, 0.2)";
          ctx.fillRect(spaceX, currentY, spacePixelLength, spacePixelWidth);
          ctx.strokeRect(spaceX, currentY, spacePixelLength, spacePixelWidth);

          // Draw space label
          ctx.fillStyle = "#000000";
          ctx.font = `${12 * zoom}px Arial`;
          ctx.fillText(space.name, spaceX + 5, currentY + 20);
          ctx.fillText(
            `${spaceLength}×${spaceWidth}m`,
            spaceX + 5,
            currentY + 35,
          );
        });
        currentY += 150;
      });
    }

    // Draw building dimensions
    ctx.strokeStyle = "#ff0000";
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);

    // Length dimension
    ctx.beginPath();
    ctx.moveTo(buildingX, buildingY - 30);
    ctx.lineTo(buildingX + pixelLength, buildingY - 30);
    ctx.stroke();

    // Width dimension
    ctx.beginPath();
    ctx.moveTo(buildingX - 30, buildingY);
    ctx.lineTo(buildingX - 30, buildingY + pixelWidth);
    ctx.stroke();

    // Dimension text
    ctx.fillStyle = "#ff0000";
    ctx.font = `${14 * zoom}px Arial`;
    ctx.fillText(
      `${length}m`,
      buildingX + pixelLength / 2 - 20,
      buildingY - 35,
    );
    ctx.save();
    ctx.translate(buildingX - 40, buildingY + pixelWidth / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(`${width}m`, -15, 5);
    ctx.restore();

    ctx.restore();
  };

  const drawHVACComponents = () => {
    if (!ctx) return;

    const components = generateHVACComponents();
    let xOffset = 150;
    let yOffset = 150;

    ctx.save();
    ctx.translate(pan.x, pan.y);

    components.forEach((component, index) => {
      const pixelWidth = component.width * scale * zoom;
      const pixelHeight = component.height * scale * zoom;

      // Position components in a row
      const x = xOffset + index * (pixelWidth + 50);
      const y = yOffset;

      // Draw component for each count
      for (let i = 0; i < component.count; i++) {
        const compX = x + i * (pixelWidth + 20);

        // Draw component shape based on type
        ctx.fillStyle = getComponentColor(component.type);
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 2;

        switch (component.type) {
          case "fan":
            // Draw fan as circle
            ctx.beginPath();
            ctx.arc(
              compX + pixelWidth / 2,
              y + pixelHeight / 2,
              Math.min(pixelWidth, pixelHeight) / 2,
              0,
              2 * Math.PI,
            );
            ctx.fill();
            ctx.stroke();
            break;
          case "airwasher":
            // Draw air washer as rounded rectangle
            drawRoundedRect(ctx, compX, y, pixelWidth, pixelHeight, 10);
            ctx.fill();
            ctx.stroke();
            break;
          case "filter":
            // Draw filter as hexagon
            drawHexagon(
              ctx,
              compX + pixelWidth / 2,
              y + pixelHeight / 2,
              Math.min(pixelWidth, pixelHeight) / 2,
            );
            ctx.fill();
            ctx.stroke();
            break;
          case "damper":
            // Draw damper as parallelogram
            ctx.beginPath();
            ctx.moveTo(compX, y + pixelHeight);
            ctx.lineTo(compX + pixelWidth * 0.2, y);
            ctx.lineTo(compX + pixelWidth, y);
            ctx.lineTo(compX + pixelWidth * 0.8, y + pixelHeight);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            break;
          case "coil":
            // Draw coil as zigzag
            ctx.beginPath();
            ctx.moveTo(compX, y + pixelHeight / 2);
            for (let j = 0; j < 5; j++) {
              ctx.lineTo(
                compX + (j * pixelWidth) / 5,
                y + (j % 2 === 0 ? pixelHeight * 0.3 : pixelHeight * 0.7),
              );
            }
            ctx.lineTo(compX + pixelWidth, y + pixelHeight / 2);
            ctx.stroke();
            break;
        }

        // Draw component label
        ctx.fillStyle = "#000000";
        ctx.font = `${10 * zoom}px Arial`;
        ctx.fillText(component.name, compX, y - 10);
        ctx.fillText(
          `${component.width.toFixed(1)}×${component.height.toFixed(1)}m`,
          compX,
          y + pixelHeight + 15,
        );
      }
    });

    ctx.restore();
  };

  const drawDucts = () => {
    if (!ctx) return;

    ctx.save();
    ctx.translate(pan.x, pan.y);
    ctx.strokeStyle = "#00aa00";
    ctx.lineWidth = 8 * zoom;

    // Draw supply ducts
    if (state.supplyDuct) {
      const ductHeight = parseFloat(state.supplyDuct.height) || 0.5;
      const ductWidth = parseFloat(state.supplyDuct.width) || 0.5;
      const ductCount = parseInt(state.supplyDuct.count) || 1;

      for (let i = 0; i < ductCount; i++) {
        const y = 300 + i * 60;
        ctx.beginPath();
        ctx.moveTo(150, y);
        ctx.lineTo(600, y);
        ctx.stroke();

        // Draw duct dimensions
        ctx.fillStyle = "#00aa00";
        ctx.font = `${10 * zoom}px Arial`;
        ctx.fillText(`Supply ${ductHeight}×${ductWidth}m`, 150, y - 10);
      }
    }

    // Draw return ducts
    if (state.returnDuct) {
      const ductHeight = parseFloat(state.returnDuct.height) || 0.5;
      const ductWidth = parseFloat(state.returnDuct.width) || 0.5;
      const ductCount = parseInt(state.returnDuct.count) || 1;

      ctx.strokeStyle = "#0066cc";
      for (let i = 0; i < ductCount; i++) {
        const y = 400 + i * 60;
        ctx.beginPath();
        ctx.moveTo(150, y);
        ctx.lineTo(600, y);
        ctx.stroke();

        // Draw duct dimensions
        ctx.fillStyle = "#0066cc";
        ctx.font = `${10 * zoom}px Arial`;
        ctx.fillText(`Return ${ductHeight}×${ductWidth}m`, 150, y - 10);
      }
    }

    ctx.restore();
  };

  const getComponentColor = (type: string): string => {
    switch (type) {
      case "fan":
        return "#ffcc00";
      case "airwasher":
        return "#00ccff";
      case "filter":
        return "#cc00ff";
      case "damper":
        return "#ff6600";
      case "coil":
        return "#ff0000";
      default:
        return "#cccccc";
    }
  };

  const drawRoundedRect = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number,
  ) => {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  };

  const drawHexagon = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    radius: number,
  ) => {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3;
      const px = x + radius * Math.cos(angle);
      const py = y + radius * Math.sin(angle);
      if (i === 0) {
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
    }
    ctx.closePath();
  };

  // Main render function
  const render = useCallback(() => {
    if (!ctx || !canvasRef.current) return;

    clearCanvas();
    drawGrid();
    drawBuilding();
    drawHVACComponents();
    drawDucts();
  }, [ctx, zoom, pan, showGrid, gridSize, scale, state]);

  // Render on state changes
  useEffect(() => {
    render();
  }, [render]);

  // Mouse event handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (selectedTool === "pan") {
      setIsDragging(true);
      setDragStart({ x: x - pan.x, y: y - pan.y });
    } else if (
      selectedTool === "line" ||
      selectedTool === "rectangle" ||
      selectedTool === "circle"
    ) {
      setIsDrawing(true);
      setCurrentDrawing([{ x, y }]);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (isDragging && selectedTool === "pan") {
      setPan({
        x: x - dragStart.x,
        y: y - dragStart.y,
      });
    } else if (isDrawing) {
      setCurrentDrawing([currentDrawing[0], { x, y }]);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    if (isDrawing) {
      // Add completed drawing to elements
      if (currentDrawing.length >= 2) {
        const newElement: DrawingElement = {
          id: Date.now().toString(),
          type: selectedTool as any,
          points: currentDrawing,
          properties: {},
          style: {
            strokeColor: "#000000",
            fillColor: "transparent",
            strokeWidth: 2,
            opacity: 1,
          },
          layer: activeLayer,
          visible: true,
          locked: false,
        };
        setElements((prev) => [...prev, newElement]);
      }
      setIsDrawing(false);
      setCurrentDrawing([]);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const newZoom = zoom + (e.deltaY > 0 ? -0.1 : 0.1);
    setZoom(Math.max(0.1, Math.min(5, newZoom)));
  };

  const handleZoomIn = () => setZoom((prev) => Math.min(5, prev + 0.2));
  const handleZoomOut = () => setZoom((prev) => Math.max(0.1, prev - 0.2));
  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePrint = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL();
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head><title>HVAC Plan Drawing</title></head>
          <body style="margin:0;padding:20px;">
            <h2>HVAC System Plan - ${state.projectData.name || "Untitled Project"}</h2>
            <img src="${dataUrl}" style="max-width:100%;height:auto;" />
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const handleExport = () => {
    if (!canvasRef.current) return;
    const link = document.createElement("a");
    link.download = `hvac-plan-${Date.now()}.png`;
    link.href = canvasRef.current.toDataURL();
    link.click();
  };

  const tools = [
    { id: "select", name: "Select", icon: Move },
    { id: "pan", name: "Pan", icon: Move },
    { id: "line", name: "Line", icon: Minus },
    { id: "rectangle", name: "Rectangle", icon: Square },
    { id: "circle", name: "Circle", icon: Circle },
    { id: "text", name: "Text", icon: Type },
    { id: "dimension", name: "Dimension", icon: Ruler },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 border-b-2 border-cyan-500 pb-2">
            Plan & Drawing
          </h2>
          <div className="mt-2 text-sm text-gray-500">
            📐 Related sections: Technical Drawings • 3D View
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-blue-50">
            Scale: 1:{Math.round(scale)} px/m
          </Badge>
          <Badge variant="outline" className="bg-green-50">
            Zoom: {(zoom * 100).toFixed(0)}%
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Panel - Tools and Properties */}
        <div className="lg:col-span-1 space-y-4">
          {/* Drawing Tools */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Drawing Tools
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {tools.map((tool) => {
                  const IconComponent = tool.icon;
                  return (
                    <Button
                      key={tool.id}
                      size="sm"
                      variant={selectedTool === tool.id ? "default" : "outline"}
                      onClick={() => setSelectedTool(tool.id)}
                      className="flex items-center gap-1"
                    >
                      <IconComponent className="w-4 h-4" />
                      {tool.name}
                    </Button>
                  );
                })}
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
                <Button size="sm" onClick={handleZoomIn}>
                  <ZoomIn className="w-4 h-4" />
                </Button>
                <Button size="sm" onClick={handleZoomOut}>
                  <ZoomOut className="w-4 h-4" />
                </Button>
                <Button size="sm" onClick={handleResetView}>
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </div>

              <div className="space-y-2">
                <Label htmlFor="zoom">Zoom: {(zoom * 100).toFixed(0)}%</Label>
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

              <div className="space-y-2">
                <Label htmlFor="gridSize">Grid Size: {gridSize}px</Label>
                <Slider
                  id="gridSize"
                  min={10}
                  max={50}
                  step={5}
                  value={[gridSize]}
                  onValueChange={([value]) => setGridSize(value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Layers */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Layers className="w-5 h-5" />
                Layers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-40">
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
                        style={{ backgroundColor: layer.color }}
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
              <Button onClick={handlePrint} className="w-full">
                <Printer className="w-4 h-4 mr-2" />
                Print
              </Button>
              <Button
                onClick={handleExport}
                variant="outline"
                className="w-full"
              >
                <Download className="w-4 h-4 mr-2" />
                Export PNG
              </Button>
              <Button
                onClick={() => setElements([])}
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
        <div className="lg:col-span-3">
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
                  cursor: selectedTool === "pan" ? "grab" : "crosshair",
                }}
              />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Component Info */}
      <Block
        title="HVAC Components Summary"
        defaultExpanded
        gradient="from-blue-50 to-cyan-50"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {generateHVACComponents().map((component) => (
            <Card key={component.id}>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">{component.symbol}</span>
                  <div>
                    <h4 className="font-semibold">{component.name}</h4>
                    <p className="text-sm text-gray-600">
                      Qty: {component.count}
                    </p>
                  </div>
                </div>
                <div className="text-sm text-gray-600">
                  <p>
                    Size: {component.width.toFixed(1)} ×{" "}
                    {component.height.toFixed(1)}m
                  </p>
                  {component.depth && (
                    <p>Depth: {component.depth.toFixed(1)}m</p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </Block>

      {/* Building Information */}
      {state.buildingDimensions && (
        <Block
          title="Building Information"
          defaultExpanded
          gradient="from-gray-50 to-slate-50"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Home className="w-5 h-5 text-blue-600" />
                  <h4 className="font-semibold">Building Dimensions</h4>
                </div>
                <div className="space-y-1 text-sm">
                  <p>Length: {state.buildingDimensions.length}m</p>
                  <p>Width: {state.buildingDimensions.width}m</p>
                  <p>Height: {state.buildingDimensions.height}m</p>
                  <p>Floors: {state.buildingDimensions.floorCount}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Wind className="w-5 h-5 text-green-600" />
                  <h4 className="font-semibold">Duct System</h4>
                </div>
                <div className="space-y-1 text-sm">
                  <p>
                    Supply: {state.supplyDuct?.height || 0} ×{" "}
                    {state.supplyDuct?.width || 0}m
                  </p>
                  <p>
                    Return: {state.returnDuct?.height || 0} ×{" "}
                    {state.returnDuct?.width || 0}m
                  </p>
                  <p>Supply Count: {state.supplyDuct?.count || 0}</p>
                  <p>Return Count: {state.returnDuct?.count || 0}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="w-5 h-5 text-purple-600" />
                  <h4 className="font-semibold">Project Info</h4>
                </div>
                <div className="space-y-1 text-sm">
                  <p>Name: {state.projectData.name || "Untitled"}</p>
                  <p>Client: {state.projectData.client || "N/A"}</p>
                  <p>
                    Total Spaces:{" "}
                    {state.acBlocks?.reduce(
                      (sum, block) => sum + block.spaces.length,
                      0,
                    ) || 0}
                  </p>
                  <p>Equipment Items: {state.selectedEquipment.length}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </Block>
      )}
    </div>
  );
}
