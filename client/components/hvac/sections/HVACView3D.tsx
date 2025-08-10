import React, {
  useRef,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Eye,
  EyeOff,
  RotateCcw,
  Settings,
  Zap,
  Wind,
  Thermometer,
  Droplets,
  Gauge,
  Play,
  Pause,
  Info,
  X,
  Maximize,
  Minimize,
  Camera,
  Lightbulb,
  Box,
  Layers,
  Move3D,
  Palette,
  Activity,
  Volume2,
  VolumeX,
  Download,
  Share2,
} from "lucide-react";
import { useHVAC } from "@/context/HVACContext";
import { cn } from "@/lib/utils";

interface HVACView3DProps {
  className?: string;
}

interface ViewControls {
  backgroundMode: string;
  lightIntensity: number;
  ambientIntensity: number;
  shadowQuality: string;
  wallOpacity: number;
  floorOpacity: number;
  cameraAngle: string;
  wireframeMode: boolean;
  showAxes: boolean;
  showGrid: boolean;
  fanSpeed: number;
  filterSpeed: number;
  airflow: boolean;
  airflowSpeed: number;
  showTemperature: boolean;
  showPressure: boolean;
  showHumidity: boolean;
  showFogger1: boolean;
  showFogger2: boolean;
  fogger1Intensity: number;
  fogger2Intensity: number;
  freshDamper1: boolean;
  freshDamper2: boolean;
  exhaustDamper1: boolean;
  exhaustDamper2: boolean;
  returnDamper: boolean;
  componentHighlight: string;
  materialQuality: string;
}

interface Component3D {
  id: string;
  type:
    | "fan"
    | "airwasher"
    | "filter"
    | "damper"
    | "coil"
    | "duct"
    | "building";
  name: string;
  position: { x: number; y: number; z: number };
  rotation: { x: number; y: number; z: number };
  scale: { x: number; y: number; z: number };
  properties: Record<string, any>;
  visible: boolean;
  animated: boolean;
  color: string;
}

interface AnimationState {
  fanRotation: number;
  filterRotation: number;
  airflowParticles: Array<{
    id: string;
    position: { x: number; y: number; z: number };
    velocity: { x: number; y: number; z: number };
  }>;
  damperAngle: number;
  foggerIntensity: number;
}

export function HVACView3D({ className }: HVACView3DProps) {
  const { state } = useHVAC();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  const [isLoading, setIsLoading] = useState(true);
  const [selectedObject, setSelectedObject] = useState<string | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [animationPlaying, setAnimationPlaying] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [renderQuality, setRenderQuality] = useState<"low" | "medium" | "high">(
    "medium",
  );

  const [controls, setControls] = useState<ViewControls>({
    backgroundMode: "gradient",
    lightIntensity: 0.8,
    ambientIntensity: 0.4,
    shadowQuality: "medium",
    wallOpacity: 0.7,
    floorOpacity: 0.9,
    cameraAngle: "perspective",
    wireframeMode: false,
    showAxes: false,
    showGrid: true,
    fanSpeed: 50,
    filterSpeed: 30,
    airflow: true,
    airflowSpeed: 1.0,
    showTemperature: false,
    showPressure: false,
    showHumidity: false,
    showFogger1: true,
    showFogger2: true,
    fogger1Intensity: 80,
    fogger2Intensity: 75,
    freshDamper1: true,
    freshDamper2: true,
    exhaustDamper1: false,
    exhaustDamper2: false,
    returnDamper: true,
    componentHighlight: "none",
    materialQuality: "medium",
  });

  const [animationState, setAnimationState] = useState<AnimationState>({
    fanRotation: 0,
    filterRotation: 0,
    airflowParticles: [],
    damperAngle: 45,
    foggerIntensity: 0.8,
  });

  // Generate 3D components from HVAC state
  const components3D = useMemo((): Component3D[] => {
    const components: Component3D[] = [];

    // Building structure
    if (state.buildingDimensions.length && state.buildingDimensions.width) {
      components.push({
        id: "building",
        type: "building",
        name: "Factory Building",
        position: { x: 0, y: 0, z: 0 },
        rotation: { x: 0, y: 0, z: 0 },
        scale: {
          x: parseFloat(state.buildingDimensions.length) || 20,
          y: parseFloat(state.buildingDimensions.height) || 4,
          z: parseFloat(state.buildingDimensions.width) || 15,
        },
        properties: {
          material: "concrete",
          thermal: state.loadEstimation.wallMaterial,
          uValue: state.loadEstimation.wallUValue,
        },
        visible: true,
        animated: false,
        color: "#e0e0e0",
      });
    }

    // Fans from selected equipment
    let fanIndex = 0;
    state.selectedEquipment
      .filter((eq) => eq.category.toLowerCase().includes("fan"))
      .forEach((fan) => {
        for (let i = 0; i < fan.quantity; i++) {
          components.push({
            id: `fan-${fan.id}-${i}`,
            type: "fan",
            name: `${fan.name} #${i + 1}`,
            position: {
              x: -8 + fanIndex * 4,
              y: 3,
              z: -5,
            },
            rotation: { x: 0, y: 0, z: 0 },
            scale: {
              x: fan.specifications?.width || 1.5,
              y: fan.specifications?.height || 1.5,
              z: fan.specifications?.depth || 1.0,
            },
            properties: {
              power: fan.specifications?.power || 5000,
              airflow: fan.specifications?.airflow || 2.5,
              pressure: fan.specifications?.pressure || 500,
              efficiency: fan.specifications?.efficiency || 85,
              speed: controls.fanSpeed,
              manufacturer: fan.manufacturer,
              model: fan.model,
            },
            visible: true,
            animated: true,
            color: "#ffcc00",
          });
          fanIndex++;
        }
      });

    // Air washers
    let washerIndex = 0;
    state.selectedEquipment
      .filter((eq) => eq.category.toLowerCase().includes("washer"))
      .forEach((washer) => {
        for (let i = 0; i < washer.quantity; i++) {
          components.push({
            id: `airwasher-${washer.id}-${i}`,
            type: "airwasher",
            name: `${washer.name} #${i + 1}`,
            position: {
              x: -6 + washerIndex * 6,
              y: 1,
              z: 0,
            },
            rotation: { x: 0, y: 0, z: 0 },
            scale: {
              x: washer.specifications?.width || 2.0,
              y: washer.specifications?.height || 1.5,
              z: washer.specifications?.depth || 3.0,
            },
            properties: {
              capacity: washer.specifications?.capacity || 10000,
              waterConsumption: washer.specifications?.waterConsumption || 500,
              efficiency: washer.specifications?.efficiency || 90,
              pumpPower: washer.specifications?.pumpPower || 2000,
              nozzleCount: washer.specifications?.nozzleCount || 24,
              foggerActive:
                controls.showFogger1 && i === 0 ? true : controls.showFogger2,
            },
            visible: true,
            animated: true,
            color: "#00ccff",
          });
          washerIndex++;
        }
      });

    // Rotary filters
    if (state.selectedFilter) {
      for (let i = 0; i < parseInt(state.filterCount); i++) {
        components.push({
          id: `filter-${i}`,
          type: "filter",
          name: `Rotary Filter #${i + 1}`,
          position: {
            x: 0 + i * 3,
            y: 2,
            z: 6,
          },
          rotation: { x: 0, y: 0, z: 0 },
          scale: {
            x: state.selectedFilter.diameter / 1000,
            y: state.selectedFilter.diameter / 1000,
            z: state.selectedFilter.length / 1000,
          },
          properties: {
            diameter: state.selectedFilter.diameter,
            length: state.selectedFilter.length,
            speed: controls.filterSpeed,
            efficiency: 95,
            pressureDrop: 200,
          },
          visible: true,
          animated: true,
          color: "#cc00ff",
        });
      }
    }

    // Dampers and coils
    let damperIndex = 0;
    state.selectedEquipment
      .filter(
        (eq) =>
          eq.category.toLowerCase().includes("damper") ||
          eq.category.toLowerCase().includes("coil"),
      )
      .forEach((item) => {
        for (let i = 0; i < item.quantity; i++) {
          components.push({
            id: `${item.category.toLowerCase()}-${item.id}-${i}`,
            type: item.category.toLowerCase().includes("damper")
              ? "damper"
              : "coil",
            name: `${item.name} #${i + 1}`,
            position: {
              x: 4 + damperIndex * 2,
              y: 2.5,
              z: -3,
            },
            rotation: { x: 0, y: 0, z: 0 },
            scale: {
              x: item.specifications?.width || 1.0,
              y: item.specifications?.height || 0.3,
              z: item.specifications?.depth || 0.5,
            },
            properties: {
              capacity: item.specifications?.capacity || 5000,
              angle: animationState.damperAngle,
              material: item.specifications?.material || "aluminum",
              open: item.category.toLowerCase().includes("damper")
                ? controls.freshDamper1 || controls.freshDamper2
                : true,
            },
            visible: true,
            animated: item.category.toLowerCase().includes("damper"),
            color: item.category.toLowerCase().includes("damper")
              ? "#ff6600"
              : "#ff0000",
          });
          damperIndex++;
        }
      });

    // Ductwork system
    if (state.supplyDuct) {
      const ductCount = parseInt(state.supplyDuct.count) || 1;
      for (let i = 0; i < ductCount; i++) {
        components.push({
          id: `supply-duct-${i}`,
          type: "duct",
          name: `Supply Duct #${i + 1}`,
          position: { x: -10 + (i * 20) / ductCount, y: 3.5, z: -7 },
          rotation: { x: 0, y: 90, z: 0 },
          scale: {
            x: 15,
            y: parseFloat(state.supplyDuct.height) || 0.5,
            z: parseFloat(state.supplyDuct.width) || 0.5,
          },
          properties: {
            shape: state.supplyDuct.shape,
            airflow: controls.airflow,
            velocity: 8,
            pressure: 800,
            type: "supply",
          },
          visible: true,
          animated: controls.airflow,
          color: "#00aa00",
        });
      }
    }

    if (state.returnDuct) {
      const ductCount = parseInt(state.returnDuct.count) || 1;
      for (let i = 0; i < ductCount; i++) {
        components.push({
          id: `return-duct-${i}`,
          type: "duct",
          name: `Return Duct #${i + 1}`,
          position: { x: -10 + (i * 20) / ductCount, y: 0.5, z: 7 },
          rotation: { x: 0, y: 90, z: 0 },
          scale: {
            x: 15,
            y: parseFloat(state.returnDuct.height) || 0.5,
            z: parseFloat(state.returnDuct.width) || 0.5,
          },
          properties: {
            shape: state.returnDuct.shape,
            airflow: controls.airflow,
            velocity: 6,
            pressure: 300,
            type: "return",
          },
          visible: true,
          animated: controls.airflow,
          color: "#0066cc",
        });
      }
    }

    return components;
  }, [state, controls, animationState.damperAngle]);

  // Animation loop
  const animate = useCallback(() => {
    if (!animationPlaying) return;

    setAnimationState((prev) => ({
      ...prev,
      fanRotation: (prev.fanRotation + controls.fanSpeed * 0.1) % 360,
      filterRotation: (prev.filterRotation + controls.filterSpeed * 0.05) % 360,
      damperAngle: controls.freshDamper1
        ? Math.min(prev.damperAngle + 2, 90)
        : Math.max(prev.damperAngle - 2, 0),
      foggerIntensity: controls.showFogger1
        ? Math.sin(Date.now() * 0.003) * 0.3 + 0.7
        : 0,
      airflowParticles: prev.airflowParticles
        .map((particle) => ({
          ...particle,
          position: {
            x:
              particle.position.x + particle.velocity.x * controls.airflowSpeed,
            y:
              particle.position.y + particle.velocity.y * controls.airflowSpeed,
            z:
              particle.position.z + particle.velocity.z * controls.airflowSpeed,
          },
        }))
        .filter(
          (p) =>
            p.position.x > -15 &&
            p.position.x < 15 &&
            p.position.z > -10 &&
            p.position.z < 10,
        ),
    }));

    // Generate new airflow particles
    if (controls.airflow && Math.random() < 0.3) {
      setAnimationState((prev) => ({
        ...prev,
        airflowParticles: [
          ...prev.airflowParticles,
          {
            id: `particle-${Date.now()}-${Math.random()}`,
            position: { x: -12, y: 3, z: -7 + Math.random() * 2 },
            velocity: { x: 0.2, y: Math.random() * 0.05 - 0.025, z: 0 },
          },
        ],
      }));
    }

    animationRef.current = requestAnimationFrame(animate);
  }, [animationPlaying, controls]);

  // Start animation
  useEffect(() => {
    if (animationPlaying) {
      animationRef.current = requestAnimationFrame(animate);
    }
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [animate, animationPlaying]);

  // 3D rendering simulation (in a real implementation, this would use Three.js or similar)
  const render3DScene = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Set up perspective and camera
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const scale = 10;

    // Background
    if (controls.backgroundMode === "gradient") {
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, "#87CEEB");
      gradient.addColorStop(1, "#E0F6FF");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      ctx.fillStyle = "#f5f5f5";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Grid
    if (controls.showGrid) {
      ctx.strokeStyle = "rgba(0, 0, 0, 0.1)";
      ctx.lineWidth = 1;
      for (let i = -20; i <= 20; i += 2) {
        ctx.beginPath();
        ctx.moveTo(centerX + i * scale, 0);
        ctx.lineTo(centerX + i * scale, canvas.height);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, centerY + i * scale);
        ctx.lineTo(canvas.width, centerY + i * scale);
        ctx.stroke();
      }
    }

    // Render components
    components3D.forEach((component) => {
      if (!component.visible) return;

      const x = centerX + component.position.x * scale;
      const y = centerY - component.position.z * scale;

      ctx.save();
      ctx.translate(x, y);

      // Highlight selected component
      if (selectedObject === component.id) {
        ctx.shadowColor = "rgba(255, 255, 0, 0.8)";
        ctx.shadowBlur = 10;
      }

      // Component-specific rendering
      switch (component.type) {
        case "building":
          ctx.fillStyle = `rgba(224, 224, 224, ${controls.wallOpacity})`;
          ctx.strokeStyle = "#333";
          ctx.lineWidth = 2;
          const buildingWidth = component.scale.x * scale * 0.8;
          const buildingHeight = component.scale.z * scale * 0.8;
          ctx.fillRect(
            -buildingWidth / 2,
            -buildingHeight / 2,
            buildingWidth,
            buildingHeight,
          );
          ctx.strokeRect(
            -buildingWidth / 2,
            -buildingHeight / 2,
            buildingWidth,
            buildingHeight,
          );
          break;

        case "fan":
          // Fan housing
          ctx.fillStyle = component.color;
          ctx.strokeStyle = "#333";
          ctx.lineWidth = 2;
          const fanSize =
            Math.min(component.scale.x, component.scale.z) * scale * 0.3;
          ctx.beginPath();
          ctx.arc(0, 0, fanSize, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Fan blades (animated)
          if (component.animated) {
            ctx.strokeStyle = "#666";
            ctx.lineWidth = 3;
            for (let i = 0; i < 6; i++) {
              const angle =
                ((animationState.fanRotation + i * 60) * Math.PI) / 180;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(
                Math.cos(angle) * fanSize * 0.8,
                Math.sin(angle) * fanSize * 0.8,
              );
              ctx.stroke();
            }
          }
          break;

        case "airwasher":
          // Main body
          ctx.fillStyle = component.color;
          ctx.strokeStyle = "#333";
          ctx.lineWidth = 2;
          const washerWidth = component.scale.x * scale * 0.4;
          const washerHeight = component.scale.z * scale * 0.3;
          ctx.fillRect(
            -washerWidth / 2,
            -washerHeight / 2,
            washerWidth,
            washerHeight,
          );
          ctx.strokeRect(
            -washerWidth / 2,
            -washerHeight / 2,
            washerWidth,
            washerHeight,
          );

          // Water spray effects
          if (
            component.properties.foggerActive &&
            animationState.foggerIntensity > 0.5
          ) {
            ctx.fillStyle = `rgba(0, 200, 255, ${animationState.foggerIntensity * 0.5})`;
            for (let i = 0; i < 8; i++) {
              const sprayX = (Math.random() - 0.5) * washerWidth;
              const sprayY = (Math.random() - 0.5) * washerHeight;
              ctx.beginPath();
              ctx.arc(sprayX, sprayY, 2, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          break;

        case "filter":
          // Hexagonal filter body
          ctx.fillStyle = component.color;
          ctx.strokeStyle = "#333";
          ctx.lineWidth = 2;
          const filterSize =
            Math.min(component.scale.x, component.scale.y) * scale * 0.25;

          ctx.save();
          ctx.rotate((animationState.filterRotation * Math.PI) / 180);
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const angle = (i * Math.PI) / 3;
            const x = Math.cos(angle) * filterSize;
            const y = Math.sin(angle) * filterSize;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
          break;

        case "damper":
          // Damper blades
          ctx.strokeStyle = component.color;
          ctx.lineWidth = 4;
          const damperWidth = component.scale.x * scale * 0.3;
          const bladeCount = 5;
          const bladeSpacing = damperWidth / bladeCount;

          for (let i = 0; i < bladeCount; i++) {
            const bladeX = -damperWidth / 2 + i * bladeSpacing;
            const angle = component.properties.open ? 0 : 45;

            ctx.save();
            ctx.translate(bladeX, 0);
            ctx.rotate((angle * Math.PI) / 180);
            ctx.beginPath();
            ctx.moveTo(-bladeSpacing / 3, 0);
            ctx.lineTo(bladeSpacing / 3, 0);
            ctx.stroke();
            ctx.restore();
          }
          break;

        case "coil":
          // Coil zigzag pattern
          ctx.strokeStyle = component.color;
          ctx.lineWidth = 3;
          const coilWidth = component.scale.x * scale * 0.3;
          const zigzagHeight = 8;

          ctx.beginPath();
          ctx.moveTo(-coilWidth / 2, 0);
          for (let i = 0; i < 10; i++) {
            const x = -coilWidth / 2 + (i * coilWidth) / 10;
            const y = i % 2 === 0 ? -zigzagHeight : zigzagHeight;
            ctx.lineTo(x, y);
          }
          ctx.lineTo(coilWidth / 2, 0);
          ctx.stroke();
          break;

        case "duct":
          // Duct representation
          ctx.fillStyle = component.color;
          ctx.strokeStyle = "#333";
          ctx.lineWidth = 2;
          const ductLength = component.scale.x * scale * 0.6;
          const ductWidth =
            Math.max(component.scale.y, component.scale.z) * scale * 0.1;

          ctx.fillRect(-ductLength / 2, -ductWidth / 2, ductLength, ductWidth);
          ctx.strokeRect(
            -ductLength / 2,
            -ductWidth / 2,
            ductLength,
            ductWidth,
          );

          // Airflow visualization
          if (component.properties.airflow && controls.airflow) {
            ctx.strokeStyle =
              component.properties.type === "supply" ? "#00ff00" : "#0088ff";
            ctx.lineWidth = 2;
            const flowDirection =
              component.properties.type === "supply" ? 1 : -1;

            for (let i = 0; i < 5; i++) {
              const flowX =
                -ductLength / 2 +
                ((Date.now() * 0.01 * flowDirection + i * 30) % ductLength);
              ctx.beginPath();
              ctx.moveTo(flowX, -ductWidth / 4);
              ctx.lineTo(flowX + 10 * flowDirection, 0);
              ctx.lineTo(flowX, ductWidth / 4);
              ctx.stroke();
            }
          }
          break;
      }

      ctx.restore();

      // Component label
      if (
        selectedObject === component.id ||
        controls.componentHighlight === "all"
      ) {
        ctx.fillStyle = "#333";
        ctx.font = "12px Arial";
        ctx.textAlign = "center";
        ctx.fillText(component.name, x, y - 30);

        // Component info
        if (component.properties.power) {
          ctx.fillText(`${component.properties.power}W`, x, y + 35);
        }
        if (component.properties.airflow) {
          ctx.fillText(`${component.properties.airflow} m³/s`, x, y + 50);
        }
      }
    });

    // Airflow particles
    if (controls.airflow) {
      ctx.fillStyle = "rgba(0, 255, 0, 0.6)";
      animationState.airflowParticles.forEach((particle) => {
        const px = centerX + particle.position.x * scale;
        const py = centerY - particle.position.z * scale;
        ctx.beginPath();
        ctx.arc(px, py, 2, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Temperature visualization
    if (controls.showTemperature) {
      const temp = parseFloat(state.projectData.indoorTemp) || 22;
      ctx.fillStyle = temp > 25 ? "#ff6666" : temp < 20 ? "#6666ff" : "#66ff66";
      ctx.font = "16px Arial";
      ctx.fillText(`${temp}°C`, 20, 30);
    }

    // Pressure visualization
    if (controls.showPressure) {
      ctx.fillStyle = "#ff9900";
      ctx.font = "16px Arial";
      ctx.fillText("800 Pa", 20, 50);
    }

    // Humidity visualization
    if (controls.showHumidity) {
      const humidity = parseFloat(state.projectData.relativeHumidity) || 50;
      ctx.fillStyle = "#00ccff";
      ctx.font = "16px Arial";
      ctx.fillText(`${humidity}% RH`, 20, 70);
    }
  }, [components3D, controls, animationState, selectedObject, state]);

  // Render loop
  useEffect(() => {
    const renderLoop = () => {
      render3DScene();
      if (animationPlaying) {
        requestAnimationFrame(renderLoop);
      }
    };
    renderLoop();
  }, [render3DScene, animationPlaying]);

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (canvas && container) {
      canvas.width = container.offsetWidth;
      canvas.height = container.offsetHeight;
      setIsLoading(false);
    }
  }, []);

  // Handle canvas click for object selection
  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Simple object selection based on position
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const scale = 10;

    let clickedComponent: string | null = null;
    let minDistance = Infinity;

    components3D.forEach((component) => {
      if (!component.visible) return;

      const compX = centerX + component.position.x * scale;
      const compY = centerY - component.position.z * scale;
      const distance = Math.sqrt((x - compX) ** 2 + (y - compY) ** 2);

      if (distance < 30 && distance < minDistance) {
        minDistance = distance;
        clickedComponent = component.id;
      }
    });

    setSelectedObject(clickedComponent);
    if (clickedComponent) {
      setShowInfo(true);
    }
  };

  const toggleFullscreen = () => {
    if (!isFullscreen) {
      containerRef.current?.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
    setIsFullscreen(!isFullscreen);
  };

  const exportScene = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const link = document.createElement("a");
      link.download = `hvac-3d-view-${Date.now()}.png`;
      link.href = canvas.toDataURL();
      link.click();
    }
  };

  const selectedComponent = selectedObject
    ? components3D.find((c) => c.id === selectedObject)
    : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-900 border-b-2 border-purple-500 pb-2">
          3D HVAC Visualization
        </h2>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-purple-50">
            {components3D.length} Components
          </Badge>
          <Badge variant="outline" className="bg-blue-50">
            Quality: {renderQuality}
          </Badge>
          {animationPlaying && (
            <Badge variant="outline" className="bg-green-50">
              Live Animation
            </Badge>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Control Panel */}
        <div className="lg:col-span-1 space-y-4">
          <Tabs defaultValue="view" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="view">View</TabsTrigger>
              <TabsTrigger value="animation">Animation</TabsTrigger>
              <TabsTrigger value="analysis">Analysis</TabsTrigger>
            </TabsList>

            <TabsContent value="view" className="space-y-4">
              {/* View Controls */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Camera className="w-5 h-5" />
                    View Controls
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Background</Label>
                    <Select
                      value={controls.backgroundMode}
                      onValueChange={(value) =>
                        setControls((prev) => ({
                          ...prev,
                          backgroundMode: value,
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="gradient">Gradient</SelectItem>
                        <SelectItem value="solid">Solid</SelectItem>
                        <SelectItem value="transparent">Transparent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>
                      Lighting: {controls.lightIntensity.toFixed(1)}
                    </Label>
                    <Slider
                      value={[controls.lightIntensity]}
                      onValueChange={([value]) =>
                        setControls((prev) => ({
                          ...prev,
                          lightIntensity: value,
                        }))
                      }
                      min={0.1}
                      max={2.0}
                      step={0.1}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>
                      Wall Opacity: {(controls.wallOpacity * 100).toFixed(0)}%
                    </Label>
                    <Slider
                      value={[controls.wallOpacity]}
                      onValueChange={([value]) =>
                        setControls((prev) => ({ ...prev, wallOpacity: value }))
                      }
                      min={0.1}
                      max={1.0}
                      step={0.1}
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="showGrid"
                      checked={controls.showGrid}
                      onChange={(e) =>
                        setControls((prev) => ({
                          ...prev,
                          showGrid: e.target.checked,
                        }))
                      }
                    />
                    <Label htmlFor="showGrid">Show Grid</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="wireframe"
                      checked={controls.wireframeMode}
                      onChange={(e) =>
                        setControls((prev) => ({
                          ...prev,
                          wireframeMode: e.target.checked,
                        }))
                      }
                    />
                    <Label htmlFor="wireframe">Wireframe Mode</Label>
                  </div>

                  <div className="space-y-2">
                    <Label>Render Quality</Label>
                    <Select
                      value={renderQuality}
                      onValueChange={(value: any) => setRenderQuality(value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              {/* Component Visibility */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Layers className="w-5 h-5" />
                    Components
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-40">
                    <div className="space-y-2">
                      {[
                        "building",
                        "fan",
                        "airwasher",
                        "filter",
                        "damper",
                        "coil",
                        "duct",
                      ].map((type) => {
                        const count = components3D.filter(
                          (c) => c.type === type,
                        ).length;
                        return (
                          <div
                            key={type}
                            className="flex items-center justify-between"
                          >
                            <span className="text-sm capitalize">
                              {type}s ({count})
                            </span>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                // Toggle visibility for component type
                                setControls((prev) => ({
                                  ...prev,
                                  componentHighlight:
                                    prev.componentHighlight === type
                                      ? "none"
                                      : type,
                                }));
                              }}
                            >
                              <Eye className="w-3 h-3" />
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="animation" className="space-y-4">
              {/* Animation Controls */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Activity className="w-5 h-5" />
                    Animation
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      onClick={() => setAnimationPlaying(!animationPlaying)}
                      className="flex items-center gap-2"
                    >
                      {animationPlaying ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                      {animationPlaying ? "Pause" : "Play"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setAudioEnabled(!audioEnabled)}
                    >
                      {audioEnabled ? (
                        <Volume2 className="w-4 h-4" />
                      ) : (
                        <VolumeX className="w-4 h-4" />
                      )}
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <Label>Fan Speed: {controls.fanSpeed}%</Label>
                    <Slider
                      value={[controls.fanSpeed]}
                      onValueChange={([value]) =>
                        setControls((prev) => ({ ...prev, fanSpeed: value }))
                      }
                      min={0}
                      max={100}
                      step={5}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Filter Speed: {controls.filterSpeed}%</Label>
                    <Slider
                      value={[controls.filterSpeed]}
                      onValueChange={([value]) =>
                        setControls((prev) => ({ ...prev, filterSpeed: value }))
                      }
                      min={0}
                      max={100}
                      step={5}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>
                      Airflow Speed: {controls.airflowSpeed.toFixed(1)}x
                    </Label>
                    <Slider
                      value={[controls.airflowSpeed]}
                      onValueChange={([value]) =>
                        setControls((prev) => ({
                          ...prev,
                          airflowSpeed: value,
                        }))
                      }
                      min={0.1}
                      max={3.0}
                      step={0.1}
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="airflow"
                      checked={controls.airflow}
                      onChange={(e) =>
                        setControls((prev) => ({
                          ...prev,
                          airflow: e.target.checked,
                        }))
                      }
                    />
                    <Label htmlFor="airflow">Show Airflow</Label>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="fogger1"
                        checked={controls.showFogger1}
                        onChange={(e) =>
                          setControls((prev) => ({
                            ...prev,
                            showFogger1: e.target.checked,
                          }))
                        }
                      />
                      <Label htmlFor="fogger1" className="text-sm">
                        Fogger 1
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="fogger2"
                        checked={controls.showFogger2}
                        onChange={(e) =>
                          setControls((prev) => ({
                            ...prev,
                            showFogger2: e.target.checked,
                          }))
                        }
                      />
                      <Label htmlFor="fogger2" className="text-sm">
                        Fogger 2
                      </Label>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="freshDamper1"
                        checked={controls.freshDamper1}
                        onChange={(e) =>
                          setControls((prev) => ({
                            ...prev,
                            freshDamper1: e.target.checked,
                          }))
                        }
                      />
                      <Label htmlFor="freshDamper1" className="text-sm">
                        Fresh Damper 1
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="exhaustDamper1"
                        checked={controls.exhaustDamper1}
                        onChange={(e) =>
                          setControls((prev) => ({
                            ...prev,
                            exhaustDamper1: e.target.checked,
                          }))
                        }
                      />
                      <Label htmlFor="exhaustDamper1" className="text-sm">
                        Exhaust Damper 1
                      </Label>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="analysis" className="space-y-4">
              {/* Environmental Data */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Gauge className="w-5 h-5" />
                    Environmental Data
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="showTemp"
                      checked={controls.showTemperature}
                      onChange={(e) =>
                        setControls((prev) => ({
                          ...prev,
                          showTemperature: e.target.checked,
                        }))
                      }
                    />
                    <Label htmlFor="showTemp">Temperature</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="showPressure"
                      checked={controls.showPressure}
                      onChange={(e) =>
                        setControls((prev) => ({
                          ...prev,
                          showPressure: e.target.checked,
                        }))
                      }
                    />
                    <Label htmlFor="showPressure">Pressure</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="showHumidity"
                      checked={controls.showHumidity}
                      onChange={(e) =>
                        setControls((prev) => ({
                          ...prev,
                          showHumidity: e.target.checked,
                        }))
                      }
                    />
                    <Label htmlFor="showHumidity">Humidity</Label>
                  </div>

                  {state.projectData.indoorTemp && (
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Thermometer className="w-4 h-4 text-blue-600" />
                        <span className="text-sm font-medium">
                          Current Conditions
                        </span>
                      </div>
                      <div className="text-sm space-y-1">
                        <p>Temperature: {state.projectData.indoorTemp}°C</p>
                        <p>Humidity: {state.projectData.relativeHumidity}%</p>
                        <p>
                          Airflow: {state.projectData.airflowRequirements} m³/s
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* System Performance */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">System Performance</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Fan Efficiency</span>
                      <span>85%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full"
                        style={{ width: "85%" }}
                      ></div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Filter Efficiency</span>
                      <span>95%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full"
                        style={{ width: "95%" }}
                      ></div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Humidification</span>
                      <span>78%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-cyan-500 h-2 rounded-full"
                        style={{ width: "78%" }}
                      ></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Action Buttons */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button onClick={toggleFullscreen} className="w-full">
                {isFullscreen ? (
                  <Minimize className="w-4 h-4 mr-2" />
                ) : (
                  <Maximize className="w-4 h-4 mr-2" />
                )}
                {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
              </Button>
              <Button
                onClick={exportScene}
                variant="outline"
                className="w-full"
              >
                <Download className="w-4 h-4 mr-2" />
                Export Image
              </Button>
              <Button variant="outline" className="w-full">
                <Share2 className="w-4 h-4 mr-2" />
                Share View
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* 3D Viewport */}
        <div className="lg:col-span-3">
          <Card className="h-[800px] relative overflow-hidden">
            <CardContent className="p-0 h-full">
              <div ref={containerRef} className="w-full h-full relative">
                {isLoading ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
                      <p className="text-gray-600">Loading 3D Scene...</p>
                    </div>
                  </div>
                ) : (
                  <canvas
                    ref={canvasRef}
                    className="w-full h-full cursor-pointer"
                    onClick={handleCanvasClick}
                  />
                )}

                {/* Floating Info Panel */}
                {selectedComponent && showInfo && (
                  <Card className="absolute top-4 right-4 w-80 max-h-96 overflow-auto">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">
                          {selectedComponent.name}
                        </CardTitle>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setShowInfo(false)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="font-medium">Type:</span>
                          <p className="capitalize">{selectedComponent.type}</p>
                        </div>
                        <div>
                          <span className="font-medium">Status:</span>
                          <p
                            className={
                              selectedComponent.animated
                                ? "text-green-600"
                                : "text-gray-600"
                            }
                          >
                            {selectedComponent.animated ? "Active" : "Static"}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h4 className="font-medium text-sm">Properties:</h4>
                        <div className="text-sm space-y-1">
                          {Object.entries(selectedComponent.properties).map(
                            ([key, value]) => (
                              <div key={key} className="flex justify-between">
                                <span className="capitalize">
                                  {key.replace(/([A-Z])/g, " $1")}:
                                </span>
                                <span className="font-medium">
                                  {typeof value === "boolean"
                                    ? value
                                      ? "Yes"
                                      : "No"
                                    : typeof value === "number"
                                      ? value.toLocaleString()
                                      : value}
                                </span>
                              </div>
                            ),
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h4 className="font-medium text-sm">Dimensions:</h4>
                        <div className="text-sm">
                          <p>X: {selectedComponent.scale.x.toFixed(2)}m</p>
                          <p>Y: {selectedComponent.scale.y.toFixed(2)}m</p>
                          <p>Z: {selectedComponent.scale.z.toFixed(2)}m</p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h4 className="font-medium text-sm">Position:</h4>
                        <div className="text-sm">
                          <p>X: {selectedComponent.position.x.toFixed(1)}m</p>
                          <p>Y: {selectedComponent.position.y.toFixed(1)}m</p>
                          <p>Z: {selectedComponent.position.z.toFixed(1)}m</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Performance Overlay */}
                <div className="absolute bottom-4 left-4 bg-black bg-opacity-50 text-white p-2 rounded text-sm">
                  <p>Components: {components3D.length}</p>
                  <p>Particles: {animationState.airflowParticles.length}</p>
                  <p>FPS: {animationPlaying ? "60" : "0"}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* System Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Info className="w-5 h-5" />
            System Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <h4 className="font-medium">Equipment Summary</h4>
              <div className="text-sm space-y-1">
                <p>
                  Fans: {components3D.filter((c) => c.type === "fan").length}
                </p>
                <p>
                  Air Washers:{" "}
                  {components3D.filter((c) => c.type === "airwasher").length}
                </p>
                <p>
                  Filters:{" "}
                  {components3D.filter((c) => c.type === "filter").length}
                </p>
                <p>
                  Dampers:{" "}
                  {components3D.filter((c) => c.type === "damper").length}
                </p>
                <p>
                  Coils: {components3D.filter((c) => c.type === "coil").length}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium">System Status</h4>
              <div className="text-sm space-y-1">
                <div
                  className={`flex items-center gap-2 ${animationPlaying ? "text-green-600" : "text-gray-600"}`}
                >
                  <div
                    className={`w-2 h-2 rounded-full ${animationPlaying ? "bg-green-500" : "bg-gray-400"}`}
                  ></div>
                  Animation: {animationPlaying ? "Running" : "Stopped"}
                </div>
                <div
                  className={`flex items-center gap-2 ${controls.airflow ? "text-blue-600" : "text-gray-600"}`}
                >
                  <div
                    className={`w-2 h-2 rounded-full ${controls.airflow ? "bg-blue-500" : "bg-gray-400"}`}
                  ></div>
                  Airflow: {controls.airflow ? "Active" : "Inactive"}
                </div>
                <div
                  className={`flex items-center gap-2 ${controls.showFogger1 || controls.showFogger2 ? "text-cyan-600" : "text-gray-600"}`}
                >
                  <div
                    className={`w-2 h-2 rounded-full ${controls.showFogger1 || controls.showFogger2 ? "bg-cyan-500" : "bg-gray-400"}`}
                  ></div>
                  Humidification:{" "}
                  {controls.showFogger1 || controls.showFogger2
                    ? "Active"
                    : "Inactive"}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium">Performance Metrics</h4>
              <div className="text-sm space-y-1">
                <p>
                  Total Capacity:{" "}
                  {state.selectedEquipment
                    .reduce(
                      (sum, eq) => sum + (eq.specifications?.power || 0),
                      0,
                    )
                    .toLocaleString()}{" "}
                  W
                </p>
                <p>
                  Airflow Rate: {state.projectData.airflowRequirements || "N/A"}{" "}
                  m³/s
                </p>
                <p>
                  Coverage Area:{" "}
                  {(
                    (parseFloat(state.buildingDimensions.length) || 0) *
                    (parseFloat(state.buildingDimensions.width) || 0)
                  ).toFixed(0)}{" "}
                  m²
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
