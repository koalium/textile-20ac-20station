import React, {
  useRef,
  useEffect,
  useState,
  useCallback,
  Suspense,
  useMemo,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  OrbitControls,
  Grid,
  Edges,
  Text,
  Box,
  Cylinder,
  Sphere,
  Html,
} from "@react-three/drei";
import * as THREE from "three";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Play,
  Pause,
  RotateCcw,
  Settings,
  Eye,
  EyeOff,
  Maximize,
  Minimize,
  Download,
  Share2,
  Camera,
  Wind,
  Thermometer,
  Droplets,
  Gauge,
  Activity,
  Volume2,
  VolumeX,
  Info,
  X,
  Layers,
  Zap,
} from "lucide-react";
import { useHVAC } from "@/context/HVACContext";
import { cn } from "@/lib/utils";

interface HVACView3DProps {
  className?: string;
}

interface HVACSystemProps {
  fanSpeed: number;
  filterSpeed: number;
  wallOpacity: number;
  showFog: boolean;
  fogIntensity: number;
  damperStates: {
    fresh1: boolean;
    fresh2: boolean;
    exhaust1: boolean;
    exhaust2: boolean;
    return1: boolean;
    return2: boolean;
  };
  showAirflow: boolean;
  wireframe: boolean;
  selectedComponent: string | null;
  onComponentSelect: (id: string) => void;
}

// Demo Scenarios Component
interface DemoScenario {
  id: string;
  name: string;
  description: string;
  duration: number;
  actions: Array<{
    time: number;
    type: "fan_speed" | "damper" | "fogger" | "camera" | "message";
    target?: string;
    value?: any;
    message?: string;
  }>;
}

const demoScenarios: DemoScenario[] = [
  {
    id: "startup",
    name: "System Startup",
    description: "Demonstrates HVAC system startup sequence",
    duration: 30000,
    actions: [
      { time: 0, type: "message", message: "Starting HVAC system..." },
      { time: 2000, type: "fan_speed", value: 20 },
      { time: 4000, type: "fan_speed", value: 40 },
      { time: 6000, type: "fan_speed", value: 60 },
      { time: 8000, type: "damper", target: "fresh1", value: true },
      { time: 10000, type: "damper", target: "fresh2", value: true },
      { time: 12000, type: "fogger", target: "fogger1", value: true },
      { time: 14000, type: "fogger", target: "fogger2", value: true },
      { time: 16000, type: "message", message: "System fully operational" },
      { time: 20000, type: "camera", value: "supply-side" },
      { time: 25000, type: "camera", value: "return-side" },
      { time: 30000, type: "camera", value: "perspective" },
    ],
  },
  {
    id: "maintenance",
    name: "Maintenance Mode",
    description: "Shows system in maintenance configuration",
    duration: 20000,
    actions: [
      { time: 0, type: "message", message: "Entering maintenance mode..." },
      { time: 2000, type: "fan_speed", value: 10 },
      { time: 4000, type: "damper", target: "exhaust1", value: false },
      { time: 6000, type: "damper", target: "exhaust2", value: false },
      { time: 8000, type: "fogger", target: "fogger1", value: false },
      { time: 10000, type: "fogger", target: "fogger2", value: false },
      { time: 12000, type: "camera", value: "top" },
      { time: 16000, type: "message", message: "Maintenance mode active" },
    ],
  },
  {
    id: "emergency",
    name: "Emergency Shutdown",
    description: "Emergency system shutdown procedure",
    duration: 15000,
    actions: [
      { time: 0, type: "message", message: "EMERGENCY SHUTDOWN INITIATED" },
      { time: 1000, type: "fogger", target: "fogger1", value: false },
      { time: 1000, type: "fogger", target: "fogger2", value: false },
      { time: 2000, type: "damper", target: "fresh1", value: false },
      { time: 2000, type: "damper", target: "fresh2", value: false },
      { time: 3000, type: "damper", target: "exhaust1", value: true },
      { time: 3000, type: "damper", target: "exhaust2", value: true },
      { time: 5000, type: "fan_speed", value: 80 },
      { time: 10000, type: "fan_speed", value: 0 },
      { time: 12000, type: "message", message: "System safely shut down" },
    ],
  },
];

// Fan Component with Animation
function AnimatedFan({
  position,
  rotation,
  scale,
  speed,
  isSupply = true,
  id,
  onComponentSelect,
}: any) {
  const fanRef = useRef<THREE.Group>(null);
  const bladeRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (bladeRef.current) {
      bladeRef.current.rotation.z += (speed / 60) * Math.PI * 2 * delta;
    }
  });

  return (
    <group
      ref={fanRef}
      position={position}
      rotation={rotation}
      scale={scale}
      onClick={() => id && onComponentSelect?.(id)}
    >
      {/* Fan Housing */}
      <Cylinder args={[0.8, 0.8, 0.2, 32]} position={[0, 0, 0]}>
        <meshPhongMaterial color={isSupply ? "#4169E1" : "#FF4500"} />
        <Edges color="#333" />
      </Cylinder>

      {/* Fan Blades */}
      <group ref={bladeRef}>
        {Array.from({ length: 6 }).map((_, i) => (
          <Box
            key={i}
            args={[0.05, 0.6, 0.02]}
            position={[
              Math.cos((i * Math.PI * 2) / 6) * 0.4,
              Math.sin((i * Math.PI * 2) / 6) * 0.4,
              0.1,
            ]}
            rotation={[0, 0, (i * Math.PI * 2) / 6]}
          >
            <meshPhongMaterial color="#666" />
          </Box>
        ))}
      </group>

      {/* Motor Hub */}
      <Cylinder args={[0.15, 0.15, 0.3, 16]} position={[0, 0, -0.1]}>
        <meshPhongMaterial color="#888" />
      </Cylinder>
    </group>
  );
}

// Rotary Filter Component
function RotaryFilter({ position, rotation, scale, speed, id }: any) {
  const filterRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (filterRef.current) {
      filterRef.current.rotation.z += (speed / 60) * Math.PI * 2 * delta * 0.5;
    }
  });

  return (
    <group
      ref={filterRef}
      position={position}
      rotation={rotation}
      scale={scale}
    >
      {/* Filter Cylinder */}
      <Cylinder args={[1.25, 1.25, 5.1, 32]} rotation={[Math.PI / 2, 0, 0]}>
        <meshPhongMaterial color="#55FF66" transparent opacity={0.7} />
        <Edges color="#333" />
      </Cylinder>

      {/* Filter Frame */}
      <Cylinder
        args={[1.3, 1.3, 5.1, 32, 1, true]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <meshBasicMaterial color="#333" wireframe />
      </Cylinder>
    </group>
  );
}

// Damper Component
function Damper({ position, rotation, scale, open, id }: any) {
  const damperRef = useRef<THREE.Group>(null);

  return (
    <group
      ref={damperRef}
      position={position}
      rotation={rotation}
      scale={scale}
    >
      {/* Damper Frame */}
      <Box args={[1.52, 3.04, 0.3]}>
        <meshPhongMaterial color="#444" transparent opacity={0.3} />
        <Edges color="#333" />
      </Box>

      {/* Damper Blades */}
      {Array.from({ length: 10 }).map((_, i) => (
        <Box
          key={i}
          args={[1.4, 0.25, 0.05]}
          position={[0, -1.4 + i * 0.28, 0]}
          rotation={[open ? Math.PI / 3 : 0, 0, 0]}
        >
          <meshPhongMaterial color="#233223" />
        </Box>
      ))}
    </group>
  );
}

// Building Structure
function Building({ dimensions, wallOpacity }: any) {
  const { length = 25, width = 8, height = 5 } = dimensions;

  return (
    <group>
      {/* Main Room */}
      <group>
        {/* Walls */}
        <Box
          args={[0.4, height, length]}
          position={[-width / 2 + 0.2, height / 2, 0]}
        >
          <meshPhongMaterial
            color="#AAA"
            transparent
            opacity={wallOpacity}
            side={THREE.DoubleSide}
          />
          <Edges color="#333" />
        </Box>
        <Box
          args={[0.4, height, length]}
          position={[width / 2 - 0.2, height / 2, 0]}
        >
          <meshPhongMaterial
            color="#AAA"
            transparent
            opacity={wallOpacity}
            side={THREE.DoubleSide}
          />
          <Edges color="#333" />
        </Box>
        <Box
          args={[width, height, 0.4]}
          position={[0, height / 2, -length / 2 + 0.2]}
        >
          <meshPhongMaterial
            color="#AAA"
            transparent
            opacity={wallOpacity}
            side={THREE.DoubleSide}
          />
          <Edges color="#333" />
        </Box>
        <Box
          args={[width, height, 0.4]}
          position={[0, height / 2, length / 2 - 0.2]}
        >
          <meshPhongMaterial
            color="#AAA"
            transparent
            opacity={wallOpacity}
            side={THREE.DoubleSide}
          />
          <Edges color="#333" />
        </Box>

        {/* Floor */}
        <Box args={[width, 0.2, length]} position={[0, 0.1, 0]}>
          <meshPhongMaterial color="#555" />
        </Box>

        {/* Ceiling */}
        <Box args={[width, 0.3, length]} position={[0, height - 0.15, 0]}>
          <meshPhongMaterial color="#DDD" transparent opacity={wallOpacity} />
          <Edges color="#333" />
        </Box>
      </group>

      {/* Tower */}
      <group position={[0, height, 0]}>
        <Box args={[6, 5, 4]} position={[0, 2.5, 0]}>
          <meshPhongMaterial
            color="#ADD8E6"
            transparent
            opacity={wallOpacity}
          />
          <Edges color="#333" />
        </Box>
      </group>
    </group>
  );
}

// Fog/Mist Effect
function FogSystem({ active, intensity, position }: any) {
  const fogRef = useRef<THREE.Points>(null);
  const particleCount = 200;

  const particles = React.useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 6;
      positions[i * 3 + 1] = Math.random() * 5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 2;
    }
    return positions;
  }, []);

  useFrame((state) => {
    if (fogRef.current && active) {
      const time = state.clock.getElapsedTime();
      fogRef.current.material.opacity =
        (Math.sin(time * 2) * 0.3 + 0.7) * intensity;
    }
  });

  if (!active) return null;

  return (
    <points ref={fogRef} position={position}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={particles}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial color="#AAF" size={0.1} transparent opacity={intensity} />
    </points>
  );
}

// Air Flow Visualization
function AirFlow({ active, speed }: any) {
  const particlesRef = useRef<THREE.Points>(null);
  const [particles] = useState(() => {
    const count = 100;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = -12;
      positions[i * 3 + 1] = 2 + Math.random() * 2;
      positions[i * 3 + 2] = -1 + Math.random() * 2;

      velocities[i * 3] = 0.1 * speed;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.02;
      velocities[i * 3 + 2] = 0;
    }

    return { positions, velocities };
  });

  useFrame(() => {
    if (!active || !particlesRef.current) return;

    const positions = particlesRef.current.geometry.attributes.position
      .array as Float32Array;

    for (let i = 0; i < positions.length; i += 3) {
      positions[i] += particles.velocities[i];
      positions[i + 1] += particles.velocities[i + 1];
      positions[i + 2] += particles.velocities[i + 2];

      if (positions[i] > 12) {
        positions[i] = -12;
        positions[i + 1] = 2 + Math.random() * 2;
        positions[i + 2] = -1 + Math.random() * 2;
      }
    }

    particlesRef.current.geometry.attributes.position.needsUpdate = true;
  });

  if (!active) return null;

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={100}
          array={particles.positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial color="#0F0" size={0.05} />
    </points>
  );
}

// Main HVAC System Component
function HVACSystem({
  fanSpeed,
  filterSpeed,
  wallOpacity,
  showFog,
  fogIntensity,
  damperStates,
  showAirflow,
  wireframe,
  selectedComponent,
  onComponentSelect,
}: HVACSystemProps) {
  return (
    <group>
      {/* Building Structure */}
      <Building
        dimensions={{ length: 25, width: 8, height: 5 }}
        wallOpacity={wallOpacity}
      />

      {/* Supply Fans */}
      <AnimatedFan
        id="supply-fan-1"
        position={[-3.5, 3.5, -11]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[1, 1, 1]}
        speed={fanSpeed}
        isSupply={true}
        onComponentSelect={onComponentSelect}
      />
      <AnimatedFan
        id="supply-fan-2"
        position={[-3.5, 3.5, -9]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[1, 1, 1]}
        speed={fanSpeed}
        isSupply={true}
        onComponentSelect={onComponentSelect}
      />

      {/* Return Fans */}
      <AnimatedFan
        id="return-fan-1"
        position={[-1.5, 2.5, 3.7]}
        rotation={[Math.PI, 0, 0]}
        scale={[1, 1, 1]}
        speed={fanSpeed}
        isSupply={false}
        onComponentSelect={onComponentSelect}
      />
      <AnimatedFan
        id="return-fan-2"
        position={[1.5, 2.5, 3.7]}
        rotation={[Math.PI, 0, 0]}
        scale={[1, 1, 1]}
        speed={fanSpeed}
        isSupply={false}
        onComponentSelect={onComponentSelect}
      />

      {/* Rotary Filters */}
      <RotaryFilter
        id="filter-1"
        position={[-1.5, 2.5, 7]}
        rotation={[0, Math.PI, 0]}
        scale={[1, 1, 1]}
        speed={filterSpeed}
      />
      <RotaryFilter
        id="filter-2"
        position={[1.5, 2.5, 7]}
        rotation={[0, Math.PI, 0]}
        scale={[1, 1, 1]}
        speed={filterSpeed}
      />

      {/* Dampers */}
      <Damper
        id="fresh-damper-1"
        position={[-1.4, 7.5, -2]}
        rotation={[0, 0, 0]}
        scale={[1, 1, 1]}
        open={damperStates.fresh1}
      />
      <Damper
        id="fresh-damper-2"
        position={[1.4, 7.5, -2]}
        rotation={[0, 0, 0]}
        scale={[1, 1, 1]}
        open={damperStates.fresh2}
      />
      <Damper
        id="exhaust-damper-1"
        position={[-1.4, 7.5, 2]}
        rotation={[0, 0, 0]}
        scale={[1, 1, 1]}
        open={damperStates.exhaust1}
      />
      <Damper
        id="exhaust-damper-2"
        position={[1.4, 7.5, 2]}
        rotation={[0, 0, 0]}
        scale={[1, 1, 1]}
        open={damperStates.exhaust2}
      />
      <Damper
        id="return-damper-1"
        position={[1, 2.66, -0.4]}
        rotation={[0, 0, 0]}
        scale={[1, 1, 1]}
        open={damperStates.return1}
      />
      <Damper
        id="return-damper-2"
        position={[-1, 2.66, -0.4]}
        rotation={[0, 0, 0]}
        scale={[1, 1, 1]}
        open={damperStates.return2}
      />

      {/* Supply Ducts */}
      <Box
        args={[2.5, 1.8, 1.8]}
        position={[-4.95, 3.5, -11]}
        rotation={[0, Math.PI / 2, 0]}
      >
        <meshPhongMaterial color="#4169E1" />
        <Edges color="#333" />
      </Box>
      <Box
        args={[2.5, 1.8, 1.8]}
        position={[-4.95, 3.5, -9]}
        rotation={[0, Math.PI / 2, 0]}
      >
        <meshPhongMaterial color="#4169E1" />
        <Edges color="#333" />
      </Box>

      {/* Return Grilles */}
      <Box
        args={[1.52, 0.1, 3]}
        position={[0, 3.3, 0.3]}
        rotation={[Math.PI, 0, 0]}
      >
        <meshPhongMaterial color="#333" />
        <Edges color="#666" />
      </Box>
      <Box
        args={[1.52, 0.1, 3]}
        position={[0, 1.5, 0.3]}
        rotation={[Math.PI, 0, 0]}
      >
        <meshPhongMaterial color="#333" />
        <Edges color="#666" />
      </Box>

      {/* Fogging System */}
      <FogSystem
        active={showFog}
        intensity={fogIntensity}
        position={[-1, 0.55, -1]}
      />
      <FogSystem
        active={showFog}
        intensity={fogIntensity}
        position={[1, 0.55, -1]}
      />

      {/* Air Flow Visualization */}
      <AirFlow active={showAirflow} speed={1.0} />

      {/* Eliminator Section */}
      <Box
        args={[3.8, 4.5, 0.4]}
        position={[0, 1.5, -7]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <meshPhongMaterial color="#333" transparent opacity={0.5} />
        <Edges color="#333" />
      </Box>
    </group>
  );
}

// Camera Controls Component
function CameraController({ angle }: { angle: string }) {
  const { camera, gl } = useThree();

  useEffect(() => {
    switch (angle) {
      case "top":
        camera.position.set(0, 25, 0.1);
        camera.lookAt(0, 0, 0);
        break;
      case "front":
        camera.position.set(0, 10, 30);
        camera.lookAt(0, 5, 5);
        break;
      case "side":
        camera.position.set(25, 12, 0);
        camera.lookAt(0, 5, 0);
        break;
      case "supply-side":
        camera.position.set(0, 15, -25);
        camera.lookAt(0, 5, -5);
        break;
      case "return-side":
        camera.position.set(0, 15, 25);
        camera.lookAt(0, 5, 5);
        break;
      default: // perspective
        camera.position.set(20, 15, 20);
        camera.lookAt(0, 3, 0);
        break;
    }
  }, [angle, camera]);

  return null;
}

// Loading component
function Loader() {
  return (
    <Html center>
      <div className="flex flex-col items-center justify-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mb-4"></div>
        <p className="text-gray-600 font-medium">Loading 3D Scene...</p>
        <p className="text-sm text-gray-500 mt-2">
          Initializing HVAC components
        </p>
      </div>
    </Html>
  );
}

// Demo Component
function DemoControls({ onControlsChange, currentControls }: any) {
  const [activeDemo, setActiveDemo] = useState<string | null>(null);
  const [demoProgress, setDemoProgress] = useState(0);
  const [demoMessage, setDemoMessage] = useState<string>("");
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (!activeDemo || isPaused) return;

    const scenario = demoScenarios.find((s) => s.id === activeDemo);
    if (!scenario) return;

    const startTime = Date.now();
    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min((elapsed / scenario.duration) * 100, 100);
      setDemoProgress(progress);

      scenario.actions.forEach((action) => {
        if (elapsed >= action.time && elapsed < action.time + 100) {
          executeAction(action);
        }
      });

      if (progress >= 100) {
        setActiveDemo(null);
        setDemoProgress(0);
        setDemoMessage("");
      }
    }, 100);

    return () => clearInterval(timer);
  }, [activeDemo, isPaused]);

  const executeAction = (action: any) => {
    switch (action.type) {
      case "fan_speed":
        onControlsChange({
          ...currentControls,
          fanSpeed: action.value,
          filterSpeed: Math.round(action.value * 0.6),
        });
        break;

      case "damper":
        onControlsChange({
          ...currentControls,
          damperStates: {
            ...currentControls.damperStates,
            [action.target]: action.value,
          },
        });
        break;

      case "fogger":
        const foggerKey =
          action.target === "fogger1" ? "showFogger1" : "showFogger2";
        onControlsChange({
          ...currentControls,
          [foggerKey]: action.value,
        });
        break;

      case "camera":
        onControlsChange({
          ...currentControls,
          cameraAngle: action.value,
        });
        break;

      case "message":
        setDemoMessage(action.message || "");
        break;
    }
  };

  const startDemo = (scenarioId: string) => {
    setActiveDemo(scenarioId);
    setDemoProgress(0);
    setDemoMessage("");
    setIsPaused(false);
  };

  const stopDemo = () => {
    setActiveDemo(null);
    setDemoProgress(0);
    setDemoMessage("");
    setIsPaused(false);
  };

  const resetSystem = () => {
    onControlsChange({
      ...currentControls,
      fanSpeed: 0,
      filterSpeed: 0,
      showFogger1: false,
      showFogger2: false,
      damperStates: {
        fresh1: false,
        fresh2: false,
        exhaust1: false,
        exhaust2: false,
        return1: false,
        return2: false,
      },
      cameraAngle: "perspective",
    });
    setDemoMessage("System reset to default state");
    setTimeout(() => setDemoMessage(""), 3000);
  };

  return (
    <div className="space-y-4">
      {/* Demo Status */}
      {activeDemo && (
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-blue-800">
              {demoScenarios.find((s) => s.id === activeDemo)?.name}
            </span>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsPaused(!isPaused)}
              >
                {isPaused ? (
                  <Play className="w-3 h-3" />
                ) : (
                  <Pause className="w-3 h-3" />
                )}
              </Button>
              <Button size="sm" variant="outline" onClick={stopDemo}>
                Stop
              </Button>
            </div>
          </div>
          <div className="w-full bg-blue-200 rounded-full h-2 mb-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${demoProgress}%` }}
            ></div>
          </div>
          {demoMessage && (
            <p className="text-sm text-blue-700 font-medium">{demoMessage}</p>
          )}
        </div>
      )}

      {/* Demo Scenarios */}
      <div className="space-y-3">
        {demoScenarios.map((scenario) => (
          <div
            key={scenario.id}
            className={`p-3 rounded-lg border transition-all duration-200 ${
              activeDemo === scenario.id
                ? "border-blue-500 bg-blue-50"
                : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h4 className="font-medium text-sm text-gray-900 mb-1">
                  {scenario.name}
                </h4>
                <p className="text-xs text-gray-600 mb-2">
                  {scenario.description}
                </p>
                <Badge variant="outline" className="text-xs">
                  {scenario.duration / 1000}s duration
                </Badge>
              </div>
              <Button
                size="sm"
                variant={activeDemo === scenario.id ? "default" : "outline"}
                onClick={() => startDemo(scenario.id)}
                disabled={activeDemo === scenario.id}
                className="ml-3"
              >
                <Play className="w-3 h-3 mr-1" />
                Start
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="border-t pt-4 space-y-2">
        <h4 className="font-medium text-sm text-gray-900 mb-3">
          Quick Actions
        </h4>

        <Button
          onClick={resetSystem}
          variant="outline"
          className="w-full text-sm"
        >
          <RotateCcw className="w-4 h-4 mr-2" />
          Reset System
        </Button>

        <div className="grid grid-cols-2 gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              onControlsChange({
                ...currentControls,
                fanSpeed: 75,
                filterSpeed: 45,
                showFogger1: true,
                showFogger2: true,
                damperStates: {
                  ...currentControls.damperStates,
                  fresh1: true,
                  fresh2: true,
                  exhaust1: true,
                  exhaust2: true,
                },
              })
            }
          >
            <Zap className="w-3 h-3 mr-1" />
            Max Power
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              onControlsChange({
                ...currentControls,
                fanSpeed: 25,
                filterSpeed: 15,
                showFogger1: false,
                showFogger2: false,
                damperStates: {
                  fresh1: true,
                  fresh2: false,
                  exhaust1: false,
                  exhaust2: true,
                  return1: true,
                  return2: false,
                },
              })
            }
          >
            <Settings className="w-3 h-3 mr-1" />
            Eco Mode
          </Button>
        </div>
      </div>
    </div>
  );
}

// Error boundary for 3D content
function Scene3DContent({ controls, onComponentSelect }: any) {
  try {
    return (
      <>
        {/* Lighting */}
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[5, 10, 7]}
          intensity={controls.lightIntensity}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />

        {/* Grid */}
        {controls.showGrid && <Grid infiniteGrid />}

        {/* Camera Controller */}
        <CameraController angle={controls.cameraAngle} />

        {/* HVAC System */}
        <HVACSystem
          fanSpeed={controls.fanSpeed}
          filterSpeed={controls.filterSpeed}
          wallOpacity={controls.wallOpacity}
          showFog={controls.showFogger1 || controls.showFogger2}
          fogIntensity={
            (controls.fogger1Intensity + controls.fogger2Intensity) / 200
          }
          damperStates={controls.damperStates}
          showAirflow={controls.showAirflow}
          wireframe={controls.wireframe}
          selectedComponent={null}
          onComponentSelect={onComponentSelect}
        />

        {/* Controls */}
        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          minDistance={3}
          maxDistance={50}
          enableTouchZoom
          enablePan
        />
      </>
    );
  } catch (error) {
    console.error("3D Scene Error:", error);
    return (
      <Html center>
        <div className="text-center p-4 bg-red-50 rounded-lg border border-red-200">
          <p className="text-red-600 font-medium mb-2">3D Scene Error</p>
          <p className="text-sm text-red-500">
            Unable to load 3D visualization
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-3 px-4 py-2 bg-red-600 text-white rounded-md text-sm hover:bg-red-700"
          >
            Reload
          </button>
        </div>
      </Html>
    );
  }
}

// Main Component
export function HVACView3D({ className }: HVACView3DProps) {
  const { state } = useHVAC();
  const [animationPlaying, setAnimationPlaying] = useState(true);
  const [selectedComponent, setSelectedComponent] = useState<string | null>(
    null,
  );
  const [showInfo, setShowInfo] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Control states
  const [controls, setControls] = useState({
    fanSpeed: 50,
    filterSpeed: 30,
    wallOpacity: 0.7,
    lightIntensity: 0.8,
    cameraAngle: "perspective",
    wireframe: false,
    showGrid: true,
    showAxes: false,
    backgroundMode: "gradient",
    showAirflow: true,
    airflowSpeed: 1.0,
    showFogger1: true,
    showFogger2: true,
    fogger1Intensity: 0.8,
    fogger2Intensity: 0.75,
    damperStates: {
      fresh1: false,
      fresh2: false,
      exhaust1: true,
      exhaust2: true,
      return1: false,
      return2: false,
    },
  });

  const handleComponentSelect = useCallback((id: string) => {
    setSelectedComponent(id);
    setShowInfo(true);
  }, []);

  const toggleFullscreen = () => {
    if (!isFullscreen) {
      containerRef.current?.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
    setIsFullscreen(!isFullscreen);
  };

  const exportScene = () => {
    const canvas = containerRef.current?.querySelector("canvas");
    if (canvas) {
      const link = document.createElement("a");
      link.download = `hvac-3d-view-${Date.now()}.png`;
      link.href = canvas.toDataURL();
      link.click();
    }
  };

  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-900 border-b-2 border-purple-500 pb-2">
          3D HVAC Visualization
        </h2>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-purple-50">
            Real-time 3D
          </Badge>
          <Badge variant="outline" className="bg-blue-50">
            Interactive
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
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="view">View</TabsTrigger>
              <TabsTrigger value="animation">Animation</TabsTrigger>
              <TabsTrigger value="system">System</TabsTrigger>
              <TabsTrigger value="demo">Demo</TabsTrigger>
            </TabsList>

            <TabsContent value="view" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Camera className="w-5 h-5" />
                    View Controls
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Camera Angle</Label>
                    <Select
                      value={controls.cameraAngle}
                      onValueChange={(value) =>
                        setControls((prev) => ({ ...prev, cameraAngle: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="perspective">Perspective</SelectItem>
                        <SelectItem value="top">Top View</SelectItem>
                        <SelectItem value="front">Front View</SelectItem>
                        <SelectItem value="side">Side View</SelectItem>
                        <SelectItem value="supply-side">Supply Side</SelectItem>
                        <SelectItem value="return-side">Return Side</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>
                      Light Intensity: {controls.lightIntensity.toFixed(1)}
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
                      checked={controls.wireframe}
                      onChange={(e) =>
                        setControls((prev) => ({
                          ...prev,
                          wireframe: e.target.checked,
                        }))
                      }
                    />
                    <Label htmlFor="wireframe">Wireframe Mode</Label>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="animation" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Activity className="w-5 h-5" />
                    Animation Controls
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
                      onClick={() =>
                        setControls((prev) => ({
                          ...prev,
                          fanSpeed: 0,
                          filterSpeed: 0,
                        }))
                      }
                    >
                      <RotateCcw className="w-4 h-4" />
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

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="airflow"
                      checked={controls.showAirflow}
                      onChange={(e) =>
                        setControls((prev) => ({
                          ...prev,
                          showAirflow: e.target.checked,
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
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="system" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Damper Controls</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {Object.entries(controls.damperStates).map(([key, value]) => (
                    <div
                      key={key}
                      className="flex items-center justify-between"
                    >
                      <Label className="text-sm capitalize">
                        {key.replace(/(\d+)/, " $1")}
                      </Label>
                      <Button
                        size="sm"
                        variant={value ? "default" : "outline"}
                        onClick={() =>
                          setControls((prev) => ({
                            ...prev,
                            damperStates: {
                              ...prev.damperStates,
                              [key]: !value,
                            },
                          }))
                        }
                      >
                        {value ? "Open" : "Closed"}
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>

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
            </TabsContent>

            <TabsContent value="demo" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Activity className="w-5 h-5" />
                    Demo Scenarios
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <DemoControls
                    onControlsChange={setControls}
                    currentControls={controls}
                  />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* 3D Viewport */}
        <div className="lg:col-span-3">
          <Card className="h-[800px] relative overflow-hidden">
            <CardContent className="p-0 h-full">
              <div ref={containerRef} className="w-full h-full relative">
                <Canvas
                  camera={{ position: [20, 15, 20], fov: 60 }}
                  shadows
                  style={{
                    background:
                      controls.backgroundMode === "gradient"
                        ? "linear-gradient(to bottom, #87CEEB, #E0F6FF)"
                        : "#f5f5f5",
                  }}
                >
                  <Suspense fallback={<Loader />}>
                    <Scene3DContent
                      controls={controls}
                      onComponentSelect={handleComponentSelect}
                    />
                  </Suspense>
                </Canvas>

                {/* Component Info Panel */}
                {selectedComponent && showInfo && (
                  <Card className="absolute top-4 right-4 w-80 max-h-96 overflow-auto">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">
                          {selectedComponent
                            .replace(/-/g, " ")
                            .replace(/\b\w/g, (l) => l.toUpperCase())}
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
                      <div className="text-sm space-y-2">
                        <div>
                          <span className="font-medium">Component ID:</span>
                          <p className="text-gray-600">{selectedComponent}</p>
                        </div>
                        <div>
                          <span className="font-medium">Status:</span>
                          <p className="text-green-600">Active</p>
                        </div>
                        <div>
                          <span className="font-medium">Type:</span>
                          <p className="text-gray-600">
                            {selectedComponent.includes("fan")
                              ? "Ventilation Fan"
                              : selectedComponent.includes("filter")
                                ? "Rotary Filter"
                                : selectedComponent.includes("damper")
                                  ? "Air Damper"
                                  : "System Component"}
                          </p>
                        </div>
                        {selectedComponent.includes("fan") && (
                          <div>
                            <span className="font-medium">Speed:</span>
                            <p className="text-gray-600">
                              {controls.fanSpeed}% (
                              {(controls.fanSpeed * 18).toFixed(0)} RPM)
                            </p>
                          </div>
                        )}
                        {selectedComponent.includes("filter") && (
                          <div>
                            <span className="font-medium">Rotation Speed:</span>
                            <p className="text-gray-600">
                              {controls.filterSpeed}% (
                              {(controls.filterSpeed * 2).toFixed(0)} RPM)
                            </p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
