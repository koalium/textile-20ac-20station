import React, { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Eye, EyeOff, RotateCcw, Settings, Zap, Wind, 
  Thermometer, Droplets, Gauge, Play, Pause,
  Info, X, Maximize, Minimize, Camera, Lightbulb
} from "lucide-react";
import { useHVAC } from "@/context/HVACContext";
import { cn } from "@/lib/utils";

interface HVACView3DProps {
  className?: string;
}

interface ViewControls {
  backgroundMode: string;
  lightIntensity: number;
  wallOpacity: number;
  cameraAngle: string;
  wireframeMode: boolean;
  fanSpeed: number;
  filterSpeed: number;
  showFogger1: boolean;
  showFogger2: boolean;
  fogger1Intensity: number;
  fogger2Intensity: number;
  freshDamper1: boolean;
  freshDamper2: boolean;
  exhaustDamper1: boolean;
  exhaustDamper2: boolean;
  returnDamper: boolean;
}

export function HVACView3D({ className }: HVACView3DProps) {
  const { state } = useHVAC();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedObject, setSelectedObject] = useState<string | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [animationPlaying, setAnimationPlaying] = useState(true);
  
  const [controls, setControls] = useState<ViewControls>({
    backgroundMode: "light",
    lightIntensity: 1.0,
    wallOpacity: 25,
    cameraAngle: "perspective",
    wireframeMode: false,
    fanSpeed: 1000,
    filterSpeed: 1,
    showFogger1: false,
    showFogger2: false,
    fogger1Intensity: 40,
    fogger2Intensity: 60,
    freshDamper1: false,
    freshDamper2: false,
    exhaustDamper1: true,
    exhaustDamper2: true,
    returnDamper: false
  });

  // Calculate system parameters from HVAC state
  const systemData = React.useMemo(() => {
    const area = parseFloat(state.buildingDimensions.length || "0") * 
                 parseFloat(state.buildingDimensions.width || "0");
    const height = parseFloat(state.buildingDimensions.height || "0");
    const coolingCapacity = parseFloat(state.projectData.coolingCapacity || "0");
    const airflow = parseFloat(state.projectData.airflowRequirements || "0") || area * 3;
    
    return {
      area: area || 1000,
      height: height || 3,
      coolingCapacity: coolingCapacity || area * 0.1,
      airflow,
      equipmentCount: state.acBlocks.length,
      selectedEquipmentCount: state.selectedEquipment?.length || 0
    };
  }, [state]);

  useEffect(() => {
    if (!containerRef.current) return;

    // Initialize Three.js scene
    initializeThreeJS();
    
    // Cleanup on unmount
    return () => {
      cleanup();
    };
  }, []);

  useEffect(() => {
    // Update 3D visualization when HVAC state changes
    updateVisualizationFromState();
  }, [state, systemData]);

  const initializeThreeJS = () => {
    const container = containerRef.current;
    if (!container) return;

    // Create script elements for Three.js libraries
    const threeScript = document.createElement('script');
    threeScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    threeScript.onload = () => {
      const controlsScript = document.createElement('script');
      controlsScript.src = 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js';
      controlsScript.onload = () => {
        setTimeout(() => {
          setupScene();
          setIsLoading(false);
        }, 100);
      };
      document.head.appendChild(controlsScript);
    };
    document.head.appendChild(threeScript);
  };

  const setupScene = () => {
    const container = containerRef.current;
    if (!container || !window.THREE) return;

    // Scene setup using the Three.js logic from the provided file
    const scene = new window.THREE.Scene();
    scene.background = new window.THREE.Color(0xf0f0f0);
    
    const camera = new window.THREE.PerspectiveCamera(
      60, 
      container.clientWidth / container.clientHeight, 
      0.1, 
      1000
    );
    camera.position.set(20, 15, 20);
    
    const renderer = new window.THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);
    
    // Add orbit controls if available
    if (window.THREE.OrbitControls) {
      const orbitControls = new window.THREE.OrbitControls(camera, renderer.domElement);
      orbitControls.enableDamping = true;
      orbitControls.dampingFactor = 0.05;
      orbitControls.minDistance = 3;
      orbitControls.maxDistance = 50;
      
      // Store controls for updates
      (window as any).hvacControls = orbitControls;
    }
    
    // Add lights
    const ambientLight = new window.THREE.AmbientLight(0x404040, 0.5);
    scene.add(ambientLight);
    
    const directionalLight = new window.THREE.DirectionalLight(0xffffff, controls.lightIntensity);
    directionalLight.position.set(5, 10, 7);
    directionalLight.castShadow = true;
    scene.add(directionalLight);
    
    // Create HVAC system based on current state
    createHVACSystem(scene);
    
    // Add grid helper
    const gridHelper = new window.THREE.GridHelper(30, 30);
    scene.add(gridHelper);
    
    // Store scene objects globally for updates
    (window as any).hvacScene = scene;
    (window as any).hvacCamera = camera;
    (window as any).hvacRenderer = renderer;
    (window as any).hvacDirectionalLight = directionalLight;
    
    // Start animation loop
    animate();
    
    // Add click listeners
    renderer.domElement.addEventListener('click', handleObjectClick);
    
    // Handle resize
    const handleResize = () => {
      if (!container || !camera || !renderer) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    
    window.addEventListener('resize', handleResize);
    (window as any).hvacResizeHandler = handleResize;
  };

  const createHVACSystem = (scene: any) => {
    if (!window.THREE) return;

    const system = new window.THREE.Group();
    
    // Create main ventilation room based on building dimensions
    const roomWidth = Math.max(8, systemData.area / 100);
    const roomDepth = 25;
    const roomHeight = Math.max(5, systemData.height);
    
    const room = createVentilationRoom(roomWidth, roomHeight, roomDepth);
    system.add(room);
    
    // Create tower
    const tower = createTower(roomWidth * 0.75, roomHeight, roomDepth * 0.16);
    tower.position.y = roomHeight;
    system.add(tower);
    
    // Add fans based on equipment count
    const fanCount = Math.max(2, systemData.equipmentCount);
    for (let i = 0; i < fanCount; i++) {
      const fan = createFan(1.6, true);
      fan.position.set(-roomWidth/2 - 1, roomHeight/2, -roomDepth/2 + i * 3);
      fan.rotation.y = Math.PI/2;
      system.add(fan);
      
      // Store fan references for animation
      (window as any)[`hvacFan${i}`] = fan;
    }
    
    // Add filters
    const filter1 = createRotaryFilter();
    filter1.position.set(-roomWidth/4, roomHeight/2, roomDepth/3);
    system.add(filter1);
    
    const filter2 = createRotaryFilter();
    filter2.position.set(roomWidth/4, roomHeight/2, roomDepth/3);
    system.add(filter2);
    
    // Store filter references
    (window as any).hvacFilter1 = filter1;
    (window as any).hvacFilter2 = filter2;
    
    // Add dampers
    createDampers(system, roomWidth, roomHeight);
    
    // Add fogging system if required
    if (controls.showFogger1 || controls.showFogger2) {
      createFoggingSystem(system, roomWidth, roomHeight);
    }
    
    scene.add(system);
    (window as any).hvacSystem = system;
  };

  const createVentilationRoom = (width: number, height: number, depth: number) => {
    const room = new window.THREE.Group();
    
    const wallMaterial = new window.THREE.MeshPhongMaterial({ 
      color: 0xAAAAAA,
      transparent: true,
      opacity: controls.wallOpacity / 100,
      side: window.THREE.DoubleSide
    });
    
    // Floor
    const floor = new window.THREE.Mesh(
      new window.THREE.BoxGeometry(width, 0.2, depth),
      new window.THREE.MeshPhongMaterial({ color: 0x555555 })
    );
    floor.position.y = 0.1;
    floor.receiveShadow = true;
    room.add(floor);
    
    // Walls
    const leftWall = new window.THREE.Mesh(
      new window.THREE.BoxGeometry(0.4, height, depth),
      wallMaterial
    );
    leftWall.position.set(-width/2, height/2, 0);
    room.add(leftWall);
    
    const rightWall = new window.THREE.Mesh(
      new window.THREE.BoxGeometry(0.4, height, depth),
      wallMaterial
    );
    rightWall.position.set(width/2, height/2, 0);
    room.add(rightWall);
    
    const backWall = new window.THREE.Mesh(
      new window.THREE.BoxGeometry(width, height, 0.4),
      wallMaterial
    );
    backWall.position.set(0, height/2, -depth/2);
    room.add(backWall);
    
    const frontWall = new window.THREE.Mesh(
      new window.THREE.BoxGeometry(width, height, 0.4),
      wallMaterial
    );
    frontWall.position.set(0, height/2, depth/2);
    room.add(frontWall);
    
    // Ceiling
    const ceiling = new window.THREE.Mesh(
      new window.THREE.BoxGeometry(width, 0.3, depth),
      new window.THREE.MeshPhongMaterial({ color: 0xDDDD44, transparent: true, opacity: 0.8 })
    );
    ceiling.position.y = height - 0.15;
    room.add(ceiling);
    
    return room;
  };

  const createTower = (width: number, height: number, depth: number) => {
    const tower = new window.THREE.Group();
    
    const wallMaterial = new window.THREE.MeshPhongMaterial({ 
      color: 0xADD8E6,
      transparent: true,
      opacity: controls.wallOpacity / 100
    });
    
    // Tower structure similar to main room but smaller
    const towerBox = new window.THREE.Mesh(
      new window.THREE.BoxGeometry(width, height, depth),
      wallMaterial
    );
    towerBox.position.y = height/2;
    tower.add(towerBox);
    
    return tower;
  };

  const createFan = (diameter: number, isSupply: boolean = true) => {
    const fan = new window.THREE.Group();
    const color = isSupply ? 0x4169E1 : 0xFF4500;
    
    // Fan housing
    const housing = new window.THREE.Mesh(
      new window.THREE.CylinderGeometry(diameter/2, diameter/2, 0.2, 32),
      new window.THREE.MeshPhongMaterial({ color: 0x333333 })
    );
    housing.rotation.x = Math.PI / 2;
    fan.add(housing);
    
    // Fan blades
    const bladeMaterial = new window.THREE.MeshPhongMaterial({ color });
    for (let i = 0; i < 5; i++) {
      const blade = new window.THREE.Mesh(
        new window.THREE.BoxGeometry(diameter * 0.4, 0.05, 0.1),
        bladeMaterial
      );
      blade.position.set(
        Math.cos(i * Math.PI * 2 / 5) * diameter * 0.2,
        Math.sin(i * Math.PI * 2 / 5) * diameter * 0.2,
        0.1
      );
      blade.rotation.z = i * (Math.PI * 2 / 5);
      fan.add(blade);
    }
    
    return fan;
  };

  const createRotaryFilter = () => {
    const filter = new window.THREE.Group();
    
    // Filter cylinder
    const cylinder = new window.THREE.Mesh(
      new window.THREE.CylinderGeometry(1.25, 1.25, 5.1, 32),
      new window.THREE.MeshPhongMaterial({ 
        color: 0x55FF66,
        transparent: true,
        opacity: 0.7
      })
    );
    cylinder.rotation.x = Math.PI / 2;
    filter.add(cylinder);
    
    // Filter frame
    const frame = new window.THREE.Mesh(
      new window.THREE.CylinderGeometry(1.3, 1.3, 5.1, 32, 1, true),
      new window.THREE.MeshPhongMaterial({ 
        color: 0x333333,
        wireframe: true
      })
    );
    frame.rotation.x = Math.PI / 2;
    filter.add(frame);
    
    return filter;
  };

  const createDampers = (system: any, roomWidth: number, roomHeight: number) => {
    // Create dampers based on control states
    const damperMaterial = new window.THREE.MeshPhongMaterial({ 
      color: 0x444444,
      transparent: true,
      opacity: 0.8
    });
    
    // Fresh air dampers
    const freshDamper1 = new window.THREE.Mesh(
      new window.THREE.BoxGeometry(1.8, 2.5, 0.3),
      damperMaterial
    );
    freshDamper1.position.set(-roomWidth/4, roomHeight + 2.5, -2);
    system.add(freshDamper1);
    
    const freshDamper2 = new window.THREE.Mesh(
      new window.THREE.BoxGeometry(1.8, 2.5, 0.3),
      damperMaterial
    );
    freshDamper2.position.set(roomWidth/4, roomHeight + 2.5, -2);
    system.add(freshDamper2);
    
    // Store damper references
    (window as any).hvacFreshDamper1 = freshDamper1;
    (window as any).hvacFreshDamper2 = freshDamper2;
  };

  const createFoggingSystem = (system: any, roomWidth: number, roomHeight: number) => {
    if (controls.showFogger1) {
      const fogger1 = new window.THREE.Mesh(
        new window.THREE.BoxGeometry(0.75, 0.65, 0.55),
        new window.THREE.MeshPhongMaterial({ color: 0x0066FF })
      );
      fogger1.position.set(-roomWidth/4, 1, -5);
      system.add(fogger1);
      
      // Add fog particles
      createFogParticles(system, -roomWidth/4, -5, controls.fogger1Intensity);
    }
    
    if (controls.showFogger2) {
      const fogger2 = new window.THREE.Mesh(
        new window.THREE.BoxGeometry(0.75, 0.65, 0.55),
        new window.THREE.MeshPhongMaterial({ color: 0x0066FF })
      );
      fogger2.position.set(roomWidth/4, 1, -3);
      system.add(fogger2);
      
      // Add fog particles
      createFogParticles(system, roomWidth/4, -3, controls.fogger2Intensity);
    }
  };

  const createFogParticles = (system: any, x: number, z: number, intensity: number) => {
    const particleCount = Math.floor(150 * (intensity / 100));
    const positions = new Float32Array(particleCount * 3);
    
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = x + (Math.random() - 0.5) * 5;
      positions[i * 3 + 1] = Math.random() * 5;
      positions[i * 3 + 2] = z + (Math.random() - 0.5) * 2;
    }
    
    const geometry = new window.THREE.BufferGeometry();
    geometry.setAttribute('position', new window.THREE.BufferAttribute(positions, 3));
    
    const material = new window.THREE.PointsMaterial({
      color: 0xAAAAFF,
      size: 0.05,
      transparent: true,
      opacity: 0.6 * (intensity / 100)
    });
    
    const particles = new window.THREE.Points(geometry, material);
    system.add(particles);
  };

  const animate = () => {
    if (!animationPlaying) return;
    
    requestAnimationFrame(animate);
    
    const scene = (window as any).hvacScene;
    const camera = (window as any).hvacCamera;
    const renderer = (window as any).hvacRenderer;
    const orbitControls = (window as any).hvacControls;
    
    if (!scene || !camera || !renderer) return;
    
    // Animate fans
    const fanRadPerFrame = (controls.fanSpeed / 60) * Math.PI * 2 / 60;
    for (let i = 0; i < 10; i++) {
      const fan = (window as any)[`hvacFan${i}`];
      if (fan) {
        fan.rotation.z += fanRadPerFrame;
      }
    }
    
    // Animate filters
    const filterRadPerFrame = (controls.filterSpeed / 60) * Math.PI * 2 / 60;
    const filter1 = (window as any).hvacFilter1;
    const filter2 = (window as any).hvacFilter2;
    if (filter1) filter1.rotation.z += filterRadPerFrame;
    if (filter2) filter2.rotation.z += filterRadPerFrame;
    
    if (orbitControls) orbitControls.update();
    renderer.render(scene, camera);
  };

  const updateVisualizationFromState = () => {
    // Update fan speeds based on airflow requirements
    const calculatedFanSpeed = Math.min(2900, Math.max(500, systemData.airflow * 0.1));
    setControls(prev => ({ ...prev, fanSpeed: calculatedFanSpeed }));
    
    // Update equipment visibility based on selected equipment
    if (systemData.selectedEquipmentCount > 0) {
      setControls(prev => ({ 
        ...prev, 
        showFogger1: true,
        showFogger2: systemData.selectedEquipmentCount > 1
      }));
    }
  };

  const handleObjectClick = (event: MouseEvent) => {
    // Implementation for object selection and info display
    console.log('Object clicked', event);
  };

  const handleControlChange = (key: keyof ViewControls, value: any) => {
    setControls(prev => ({ ...prev, [key]: value }));
    
    // Update Three.js scene based on control changes
    updateSceneControls(key, value);
  };

  const updateSceneControls = (key: keyof ViewControls, value: any) => {
    const scene = (window as any).hvacScene;
    const light = (window as any).hvacDirectionalLight;
    
    if (!scene) return;
    
    switch (key) {
      case 'backgroundMode':
        const bgColor = value === 'dark' ? 0x333333 : value === 'blue' ? 0x0066cc : 0xf0f0f0;
        scene.background = new window.THREE.Color(bgColor);
        break;
        
      case 'lightIntensity':
        if (light) light.intensity = value;
        break;
        
      case 'wallOpacity':
        // Update wall materials opacity
        scene.traverse((child: any) => {
          if (child.isMesh && child.material && child.material.transparent) {
            child.material.opacity = value / 100;
          }
        });
        break;
        
      case 'wireframeMode':
        scene.traverse((child: any) => {
          if (child.isMesh && child.material) {
            child.material.wireframe = value;
          }
        });
        break;
    }
  };

  const resetView = () => {
    const camera = (window as any).hvacCamera;
    if (camera) {
      camera.position.set(20, 15, 20);
      camera.lookAt(0, 0, 0);
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const toggleAnimation = () => {
    setAnimationPlaying(!animationPlaying);
    if (!animationPlaying) {
      animate();
    }
  };

  const cleanup = () => {
    const renderer = (window as any).hvacRenderer;
    const resizeHandler = (window as any).hvacResizeHandler;
    
    if (renderer && renderer.domElement && renderer.domElement.parentNode) {
      renderer.domElement.parentNode.removeChild(renderer.domElement);
    }
    
    if (resizeHandler) {
      window.removeEventListener('resize', resizeHandler);
    }
    
    // Clean up global references
    delete (window as any).hvacScene;
    delete (window as any).hvacCamera;
    delete (window as any).hvacRenderer;
    delete (window as any).hvacControls;
    delete (window as any).hvacDirectionalLight;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading 3D Visualization...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">3D HVAC System Visualization</h2>
          <p className="text-gray-600">Interactive 3D model of your HVAC design</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-blue-50">
            <Wind className="w-3 h-3 mr-1" />
            {systemData.airflow.toFixed(0)} CFM
          </Badge>
          <Badge variant="outline" className="bg-green-50">
            <Thermometer className="w-3 h-3 mr-1" />
            {systemData.coolingCapacity.toFixed(0)} kW
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={toggleAnimation}
            className="flex items-center gap-1"
          >
            {animationPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {animationPlaying ? 'Pause' : 'Play'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={toggleFullscreen}
            className="flex items-center gap-1"
          >
            {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            Fullscreen
          </Button>
        </div>
      </div>

      {/* System Info */}
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          Building Area: {systemData.area.toFixed(0)}m² | Equipment: {systemData.equipmentCount} units | 
          Selected Equipment: {systemData.selectedEquipmentCount} | Fan Speed: {controls.fanSpeed} RPM
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* 3D Viewport */}
        <div className={cn(
          "lg:col-span-3 relative bg-gray-100 rounded-lg overflow-hidden",
          isFullscreen && "fixed inset-0 z-50 lg:col-span-4"
        )}>
          <div 
            ref={containerRef}
            className={cn(
              "w-full bg-gradient-to-br from-gray-50 to-blue-50",
              isFullscreen ? "h-screen" : "h-96 lg:h-[600px]"
            )}
            style={{ minHeight: '400px' }}
          />
          
          {/* Overlay Controls */}
          <div className="absolute top-4 left-4 flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowControls(!showControls)}
              className="bg-white/90 backdrop-blur-sm"
            >
              <Settings className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={resetView}
              className="bg-white/90 backdrop-blur-sm"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>

          {/* Camera Angle Quick Controls */}
          <div className="absolute top-4 right-4">
            <Select 
              value={controls.cameraAngle} 
              onValueChange={(value) => handleControlChange('cameraAngle', value)}
            >
              <SelectTrigger className="w-32 bg-white/90 backdrop-blur-sm">
                <Camera className="w-4 h-4 mr-2" />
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

          {/* Object Info Panel */}
          {showInfo && selectedObject && (
            <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-sm rounded-lg p-4 max-w-xs">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold">{selectedObject}</h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowInfo(false)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-sm text-gray-600">
                Click on HVAC components to see detailed information and specifications.
              </p>
            </div>
          )}
        </div>

        {/* Control Panel */}
        {showControls && (
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                3D Controls
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Display Settings */}
              <div className="space-y-3">
                <h4 className="font-medium">Display</h4>
                
                <div>
                  <Label>Background</Label>
                  <Select 
                    value={controls.backgroundMode} 
                    onValueChange={(value) => handleControlChange('backgroundMode', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">Light</SelectItem>
                      <SelectItem value="dark">Dark</SelectItem>
                      <SelectItem value="blue">Blue</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Light Intensity: {controls.lightIntensity.toFixed(1)}</Label>
                  <Slider
                    value={[controls.lightIntensity]}
                    onValueChange={([value]) => handleControlChange('lightIntensity', value)}
                    max={2}
                    min={0.1}
                    step={0.1}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label>Wall Transparency: {controls.wallOpacity}%</Label>
                  <Slider
                    value={[controls.wallOpacity]}
                    onValueChange={([value]) => handleControlChange('wallOpacity', value)}
                    max={90}
                    min={10}
                    step={5}
                    className="mt-2"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label>Wireframe Mode</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleControlChange('wireframeMode', !controls.wireframeMode)}
                  >
                    {controls.wireframeMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
              </div>

              {/* Equipment Controls */}
              <div className="space-y-3">
                <h4 className="font-medium">Equipment</h4>
                
                <div>
                  <Label>Fan Speed: {controls.fanSpeed} RPM</Label>
                  <Slider
                    value={[controls.fanSpeed]}
                    onValueChange={([value]) => handleControlChange('fanSpeed', value)}
                    max={2900}
                    min={100}
                    step={100}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label>Filter Speed: {controls.filterSpeed} RPM</Label>
                  <Slider
                    value={[controls.filterSpeed]}
                    onValueChange={([value]) => handleControlChange('filterSpeed', value)}
                    max={30}
                    min={0}
                    step={0.1}
                    className="mt-2"
                  />
                </div>
              </div>

              {/* Fogger Controls */}
              <div className="space-y-3">
                <h4 className="font-medium">Fogging System</h4>
                
                <div className="flex items-center justify-between">
                  <Label>Fogger 1</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleControlChange('showFogger1', !controls.showFogger1)}
                    className={controls.showFogger1 ? 'bg-blue-50' : ''}
                  >
                    {controls.showFogger1 ? 'ON' : 'OFF'}
                  </Button>
                </div>

                {controls.showFogger1 && (
                  <div>
                    <Label>Intensity: {controls.fogger1Intensity}%</Label>
                    <Slider
                      value={[controls.fogger1Intensity]}
                      onValueChange={([value]) => handleControlChange('fogger1Intensity', value)}
                      max={100}
                      min={0}
                      step={5}
                      className="mt-2"
                    />
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <Label>Fogger 2</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleControlChange('showFogger2', !controls.showFogger2)}
                    className={controls.showFogger2 ? 'bg-blue-50' : ''}
                  >
                    {controls.showFogger2 ? 'ON' : 'OFF'}
                  </Button>
                </div>

                {controls.showFogger2 && (
                  <div>
                    <Label>Intensity: {controls.fogger2Intensity}%</Label>
                    <Slider
                      value={[controls.fogger2Intensity]}
                      onValueChange={([value]) => handleControlChange('fogger2Intensity', value)}
                      max={100}
                      min={0}
                      step={5}
                      className="mt-2"
                    />
                  </div>
                )}
              </div>

              {/* Damper Controls */}
              <div className="space-y-3">
                <h4 className="font-medium">Dampers</h4>
                
                {[
                  { key: 'freshDamper1', label: 'Fresh Air 1' },
                  { key: 'freshDamper2', label: 'Fresh Air 2' },
                  { key: 'exhaustDamper1', label: 'Exhaust 1' },
                  { key: 'exhaustDamper2', label: 'Exhaust 2' },
                  { key: 'returnDamper', label: 'Return' }
                ].map(damper => (
                  <div key={damper.key} className="flex items-center justify-between">
                    <Label>{damper.label}</Label>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleControlChange(damper.key as keyof ViewControls, !controls[damper.key as keyof ViewControls])}
                      className={controls[damper.key as keyof ViewControls] ? 'bg-green-50' : 'bg-red-50'}
                    >
                      {controls[damper.key as keyof ViewControls] ? 'OPEN' : 'CLOSED'}
                    </Button>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-4 border-t">
                <Button 
                  onClick={resetView} 
                  variant="outline" 
                  className="w-full"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset View
                </Button>
                <Button 
                  onClick={toggleAnimation} 
                  variant="outline" 
                  className="w-full"
                >
                  {animationPlaying ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                  {animationPlaying ? 'Pause' : 'Play'} Animation
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
