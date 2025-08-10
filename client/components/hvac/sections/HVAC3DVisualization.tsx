import React, { useRef, useState, useEffect, Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  OrbitControls,
  Text,
  Box,
  Cylinder,
  Sphere,
  Line,
  Html,
  Environment,
  Grid,
  PerspectiveCamera,
} from "@react-three/drei";
import * as THREE from "three";
import { useHVAC } from "../../../context/HVACContext";
import { Button } from "../../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Slider } from "../../ui/slider";
import { Switch } from "../../ui/switch";
import { Label } from "../../ui/label";
import {
  Eye,
  EyeOff,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Move3d,
  Layers,
  Settings,
  Download,
  Play,
  Pause,
} from "lucide-react";

interface HVACComponent3D {
  id: string;
  type:
    | "ahu"
    | "duct"
    | "damper"
    | "coil"
    | "fan"
    | "diffuser"
    | "room"
    | "sensor";
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  color: string;
  properties: Record<string, any>;
  connections: string[];
}

interface AirflowParticle {
  id: string;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  lifecycle: number;
  maxLifecycle: number;
}

// Individual 3D Components
const AHUComponent: React.FC<{
  component: HVACComponent3D;
  selected: boolean;
  onClick: () => void;
}> = ({ component, selected, onClick }) => {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y =
        Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
  });

  return (
    <group
      position={component.position}
      rotation={component.rotation}
      scale={component.scale}
    >
      <mesh ref={meshRef} onClick={onClick}>
        <boxGeometry args={[2, 1.5, 1]} />
        <meshStandardMaterial
          color={selected ? "#3b82f6" : component.color}
          emissive={selected ? "#1e40af" : "#000000"}
          emissiveIntensity={selected ? 0.3 : 0}
        />
      </mesh>
      <Html position={[0, 1, 0]} center>
        <div className="bg-white/90 backdrop-blur-sm rounded px-2 py-1 text-xs font-medium shadow-lg">
          AHU - {component.properties.capacity || "100"} CFM
        </div>
      </Html>
    </group>
  );
};

const DuctComponent: React.FC<{
  component: HVACComponent3D;
  selected: boolean;
  onClick: () => void;
}> = ({ component, selected, onClick }) => {
  const length = component.properties.length || 3;

  return (
    <group
      position={component.position}
      rotation={component.rotation}
      scale={component.scale}
    >
      <mesh onClick={onClick}>
        <cylinderGeometry args={[0.2, 0.2, length]} />
        <meshStandardMaterial
          color={selected ? "#10b981" : component.color}
          emissive={selected ? "#047857" : "#000000"}
          emissiveIntensity={selected ? 0.3 : 0}
          transparent
          opacity={0.8}
        />
      </mesh>
      {selected && (
        <Html position={[0, length / 2 + 0.5, 0]} center>
          <div className="bg-white/90 backdrop-blur-sm rounded px-2 py-1 text-xs font-medium shadow-lg">
            Duct - Ø{component.properties.diameter || "12"}" -{" "}
            {component.properties.airflow || "500"} CFM
          </div>
        </Html>
      )}
    </group>
  );
};

const DiffuserComponent: React.FC<{
  component: HVACComponent3D;
  selected: boolean;
  onClick: () => void;
}> = ({ component, selected, onClick }) => {
  return (
    <group
      position={component.position}
      rotation={component.rotation}
      scale={component.scale}
    >
      <mesh onClick={onClick}>
        <cylinderGeometry args={[0.3, 0.15, 0.1]} />
        <meshStandardMaterial
          color={selected ? "#f59e0b" : component.color}
          emissive={selected ? "#d97706" : "#000000"}
          emissiveIntensity={selected ? 0.3 : 0}
        />
      </mesh>
      <mesh position={[0, -0.1, 0]}>
        <ringGeometry args={[0.15, 0.3]} />
        <meshStandardMaterial color="#666" side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

const RoomComponent: React.FC<{
  component: HVACComponent3D;
  selected: boolean;
  onClick: () => void;
}> = ({ component, selected, onClick }) => {
  const size = component.properties.size || [4, 3, 3];

  return (
    <group
      position={component.position}
      rotation={component.rotation}
      scale={component.scale}
    >
      <mesh onClick={onClick}>
        <boxGeometry args={size} />
        <meshStandardMaterial
          color={selected ? "#8b5cf6" : component.color}
          transparent
          opacity={0.2}
          side={THREE.DoubleSide}
        />
      </mesh>
      <lineSegments>
        <edgesGeometry
          attach="geometry"
          args={[new THREE.BoxGeometry(...size)]}
        />
        <lineBasicMaterial
          attach="material"
          color={selected ? "#7c3aed" : "#666"}
          linewidth={2}
        />
      </lineSegments>
      <Html position={[0, size[1] / 2 + 0.5, 0]} center>
        <div className="bg-white/90 backdrop-blur-sm rounded px-2 py-1 text-xs font-medium shadow-lg">
          {component.properties.name || "Room"} -{" "}
          {component.properties.area || "100"} sq ft
        </div>
      </Html>
    </group>
  );
};

// Airflow Visualization
const AirflowParticles: React.FC<{
  components: HVACComponent3D[];
  visible: boolean;
}> = ({ components, visible }) => {
  const [particles, setParticles] = useState<AirflowParticle[]>([]);
  const particlesRef = useRef<THREE.Points>(null);

  useEffect(() => {
    if (!visible) return;

    const newParticles: AirflowParticle[] = [];
    const particleCount = 200;

    for (let i = 0; i < particleCount; i++) {
      const sourceComponent = components.find((c) => c.type === "ahu");
      if (sourceComponent) {
        newParticles.push({
          id: `particle-${i}`,
          position: new THREE.Vector3(...sourceComponent.position),
          velocity: new THREE.Vector3(
            (Math.random() - 0.5) * 0.02,
            (Math.random() - 0.5) * 0.02,
            (Math.random() - 0.5) * 0.02,
          ),
          lifecycle: 0,
          maxLifecycle: 100 + Math.random() * 100,
        });
      }
    }

    setParticles(newParticles);
  }, [components, visible]);

  useFrame(() => {
    if (!visible || !particlesRef.current) return;

    setParticles((prevParticles) =>
      prevParticles.map((particle) => {
        const newParticle = { ...particle };
        newParticle.position.add(newParticle.velocity);
        newParticle.lifecycle += 1;

        if (newParticle.lifecycle > newParticle.maxLifecycle) {
          const sourceComponent = components.find((c) => c.type === "ahu");
          if (sourceComponent) {
            newParticle.position.set(...sourceComponent.position);
            newParticle.lifecycle = 0;
          }
        }

        return newParticle;
      }),
    );
  });

  if (!visible) return null;

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particles.length}
          array={
            new Float32Array(
              particles.flatMap((p) => [
                p.position.x,
                p.position.y,
                p.position.z,
              ]),
            )
          }
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.02} color="#60a5fa" transparent opacity={0.6} />
    </points>
  );
};

// Connection Lines
const SystemConnections: React.FC<{
  components: HVACComponent3D[];
  visible: boolean;
}> = ({ components, visible }) => {
  if (!visible) return null;

  const connections = components.flatMap((comp) =>
    comp.connections
      .map((connId) => {
        const targetComp = components.find((c) => c.id === connId);
        if (!targetComp) return null;

        return (
          <Line
            key={`${comp.id}-${connId}`}
            points={[comp.position, targetComp.position]}
            color="#64748b"
            lineWidth={2}
            transparent
            opacity={0.5}
          />
        );
      })
      .filter(Boolean),
  );

  return <>{connections}</>;
};

// Main 3D Scene
const HVAC3DScene: React.FC<{
  components: HVACComponent3D[];
  selectedComponent: string | null;
  onComponentSelect: (id: string | null) => void;
  showAirflow: boolean;
  showConnections: boolean;
  animationSpeed: number;
}> = ({
  components,
  selectedComponent,
  onComponentSelect,
  showAirflow,
  showConnections,
  animationSpeed,
}) => {
  const renderComponent = (component: HVACComponent3D) => {
    const isSelected = selectedComponent === component.id;
    const onClick = () => onComponentSelect(isSelected ? null : component.id);

    switch (component.type) {
      case "ahu":
        return (
          <AHUComponent
            key={component.id}
            component={component}
            selected={isSelected}
            onClick={onClick}
          />
        );
      case "duct":
        return (
          <DuctComponent
            key={component.id}
            component={component}
            selected={isSelected}
            onClick={onClick}
          />
        );
      case "diffuser":
        return (
          <DiffuserComponent
            key={component.id}
            component={component}
            selected={isSelected}
            onClick={onClick}
          />
        );
      case "room":
        return (
          <RoomComponent
            key={component.id}
            component={component}
            selected={isSelected}
            onClick={onClick}
          />
        );
      default:
        return null;
    }
  };

  return (
    <>
      <Environment preset="warehouse" />
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
      <pointLight position={[-10, -10, -5]} intensity={0.5} />

      <Grid
        position={[0, -2, 0]}
        args={[20, 20]}
        cellSize={1}
        cellThickness={0.5}
        cellColor="#6b7280"
        sectionSize={5}
        sectionThickness={1}
        sectionColor="#374151"
        infiniteGrid
      />

      {components.map(renderComponent)}

      <SystemConnections components={components} visible={showConnections} />
      <AirflowParticles components={components} visible={showAirflow} />

      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={2}
        maxDistance={50}
        autoRotate={false}
        autoRotateSpeed={animationSpeed}
      />
    </>
  );
};

// Control Panel
const ControlPanel: React.FC<{
  showAirflow: boolean;
  setShowAirflow: (value: boolean) => void;
  showConnections: boolean;
  setShowConnections: (value: boolean) => void;
  animationSpeed: number;
  setAnimationSpeed: (value: number) => void;
  onReset: () => void;
  onExport: () => void;
}> = ({
  showAirflow,
  setShowAirflow,
  showConnections,
  setShowConnections,
  animationSpeed,
  setAnimationSpeed,
  onReset,
  onExport,
}) => {
  return (
    <Card className="absolute top-4 left-4 w-80 z-10 bg-white/95 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Move3d className="w-5 h-5" />
          3D Visualization Controls
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <Label htmlFor="airflow-toggle" className="flex items-center gap-2">
            <Eye className="w-4 h-4" />
            Show Airflow
          </Label>
          <Switch
            id="airflow-toggle"
            checked={showAirflow}
            onCheckedChange={setShowAirflow}
          />
        </div>

        <div className="flex items-center justify-between">
          <Label
            htmlFor="connections-toggle"
            className="flex items-center gap-2"
          >
            <Layers className="w-4 h-4" />
            Show Connections
          </Label>
          <Switch
            id="connections-toggle"
            checked={showConnections}
            onCheckedChange={setShowConnections}
          />
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Animation Speed: {animationSpeed}x
          </Label>
          <Slider
            value={[animationSpeed]}
            onValueChange={(value) => setAnimationSpeed(value[0])}
            min={0}
            max={5}
            step={0.1}
            className="w-full"
          />
        </div>

        <div className="flex gap-2">
          <Button
            onClick={onReset}
            variant="outline"
            size="sm"
            className="flex-1"
          >
            <RotateCcw className="w-4 h-4 mr-1" />
            Reset View
          </Button>
          <Button
            onClick={onExport}
            variant="outline"
            size="sm"
            className="flex-1"
          >
            <Download className="w-4 h-4 mr-1" />
            Export
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

// Component Details Panel
const ComponentDetailsPanel: React.FC<{
  component: HVACComponent3D | null;
  onClose: () => void;
}> = ({ component, onClose }) => {
  if (!component) return null;

  return (
    <Card className="absolute top-4 right-4 w-80 z-10 bg-white/95 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg capitalize">
            {component.type} Details
          </CardTitle>
          <Button onClick={onClose} variant="ghost" size="sm">
            <EyeOff className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <Label className="text-sm font-medium text-gray-600">ID</Label>
          <p className="text-sm">{component.id}</p>
        </div>

        <div>
          <Label className="text-sm font-medium text-gray-600">Position</Label>
          <p className="text-sm">
            X: {component.position[0].toFixed(1)}, Y:{" "}
            {component.position[1].toFixed(1)}, Z:{" "}
            {component.position[2].toFixed(1)}
          </p>
        </div>

        <div>
          <Label className="text-sm font-medium text-gray-600">Type</Label>
          <Badge variant="secondary" className="ml-2 capitalize">
            {component.type}
          </Badge>
        </div>

        {Object.entries(component.properties).length > 0 && (
          <div>
            <Label className="text-sm font-medium text-gray-600">
              Properties
            </Label>
            <div className="space-y-1 mt-1">
              {Object.entries(component.properties).map(([key, value]) => (
                <div key={key} className="flex justify-between text-sm">
                  <span className="capitalize">{key}:</span>
                  <span className="font-medium">{String(value)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {component.connections.length > 0 && (
          <div>
            <Label className="text-sm font-medium text-gray-600">
              Connected To
            </Label>
            <div className="flex flex-wrap gap-1 mt-1">
              {component.connections.map((connId) => (
                <Badge key={connId} variant="outline" className="text-xs">
                  {connId}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Main Component
export const HVAC3DVisualization: React.FC = () => {
  const { state } = useHVAC();
  const [selectedComponent, setSelectedComponent] = useState<string | null>(
    null,
  );
  const [showAirflow, setShowAirflow] = useState(true);
  const [showConnections, setShowConnections] = useState(true);
  const [animationSpeed, setAnimationSpeed] = useState(1);

  // Generate 3D components from HVAC state
  const generate3DComponents = (): HVACComponent3D[] => {
    const components: HVACComponent3D[] = [];

    // Add AHU
    components.push({
      id: "ahu-main",
      type: "ahu",
      position: [0, 1, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      color: "#3b82f6",
      properties: {
        capacity: state.airflowCalculation?.totalCFM || 1000,
        pressure: "2.5 in WG",
        efficiency: "85%",
      },
      connections: ["duct-supply", "duct-return"],
    });

    // Add Supply Duct System
    components.push({
      id: "duct-supply",
      type: "duct",
      position: [3, 1, 0],
      rotation: [0, 0, Math.PI / 2],
      scale: [1, 1, 1],
      color: "#10b981",
      properties: {
        diameter: 16,
        length: 6,
        airflow: state.airflowCalculation?.supplyAirflow || 800,
        material: "Galvanized Steel",
      },
      connections: ["ahu-main", "diffuser-1", "diffuser-2"],
    });

    // Add Return Duct System
    components.push({
      id: "duct-return",
      type: "duct",
      position: [-3, 1, 0],
      rotation: [0, 0, Math.PI / 2],
      scale: [1, 1, 1],
      color: "#6366f1",
      properties: {
        diameter: 14,
        length: 6,
        airflow: state.airflowCalculation?.returnAirflow || 700,
        material: "Galvanized Steel",
      },
      connections: ["ahu-main", "room-1", "room-2"],
    });

    // Add Diffusers
    components.push({
      id: "diffuser-1",
      type: "diffuser",
      position: [6, 2.5, 2],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      color: "#f59e0b",
      properties: {
        size: "24x24",
        airflow: 400,
        throwPattern: "4-way",
      },
      connections: ["duct-supply"],
    });

    components.push({
      id: "diffuser-2",
      type: "diffuser",
      position: [6, 2.5, -2],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      color: "#f59e0b",
      properties: {
        size: "24x24",
        airflow: 400,
        throwPattern: "4-way",
      },
      connections: ["duct-supply"],
    });

    // Add Rooms
    components.push({
      id: "room-1",
      type: "room",
      position: [8, 1.5, 2],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      color: "#8b5cf6",
      properties: {
        name: "Office 1",
        area: state.buildingDimensions?.area || 200,
        volume:
          (state.buildingDimensions?.area || 200) *
          (state.buildingDimensions?.height || 10),
        occupancy: 4,
      },
      connections: ["diffuser-1", "duct-return"],
    });

    components.push({
      id: "room-2",
      type: "room",
      position: [8, 1.5, -2],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      color: "#8b5cf6",
      properties: {
        name: "Office 2",
        area: state.buildingDimensions?.area || 200,
        volume:
          (state.buildingDimensions?.area || 200) *
          (state.buildingDimensions?.height || 10),
        occupancy: 4,
      },
      connections: ["diffuser-2", "duct-return"],
    });

    return components;
  };

  const components = generate3DComponents();
  const selectedComponentData =
    components.find((c) => c.id === selectedComponent) || null;

  const handleReset = () => {
    setSelectedComponent(null);
  };

  const handleExport = () => {
    // Implementation for exporting 3D scene
    console.log("Exporting 3D scene...");
  };

  return (
    <div className="relative w-full h-[600px] bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg overflow-hidden">
      <Canvas
        camera={{ position: [15, 10, 15], fov: 60 }}
        shadows
        gl={{ antialias: true, alpha: true }}
      >
        <Suspense fallback={null}>
          <HVAC3DScene
            components={components}
            selectedComponent={selectedComponent}
            onComponentSelect={setSelectedComponent}
            showAirflow={showAirflow}
            showConnections={showConnections}
            animationSpeed={animationSpeed}
          />
        </Suspense>
      </Canvas>

      <ControlPanel
        showAirflow={showAirflow}
        setShowAirflow={setShowAirflow}
        showConnections={showConnections}
        setShowConnections={setShowConnections}
        animationSpeed={animationSpeed}
        setAnimationSpeed={setAnimationSpeed}
        onReset={handleReset}
        onExport={handleExport}
      />

      <ComponentDetailsPanel
        component={selectedComponentData}
        onClose={() => setSelectedComponent(null)}
      />

      <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg p-3">
        <div className="text-xs text-gray-600 space-y-1">
          <p>
            <strong>Click</strong> components to inspect
          </p>
          <p>
            <strong>Drag</strong> to rotate ��� <strong>Scroll</strong> to zoom
          </p>
          <p>
            <strong>Right-click</strong> to pan
          </p>
        </div>
      </div>
    </div>
  );
};
