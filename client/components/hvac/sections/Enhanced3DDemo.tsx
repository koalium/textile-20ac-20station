import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, Pause, RotateCcw, Settings, Zap, Activity } from "lucide-react";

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
    duration: 30000, // 30 seconds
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
      { time: 5000, type: "fan_speed", value: 80 }, // Emergency ventilation
      { time: 10000, type: "fan_speed", value: 0 },
      { time: 12000, type: "message", message: "System safely shut down" },
    ],
  },
  {
    id: "optimization",
    name: "Energy Optimization",
    description: "Demonstrates energy-efficient operation modes",
    duration: 25000,
    actions: [
      {
        time: 0,
        type: "message",
        message: "Optimizing for energy efficiency...",
      },
      { time: 2000, type: "fan_speed", value: 35 },
      { time: 4000, type: "damper", target: "fresh1", value: true },
      { time: 6000, type: "damper", target: "fresh2", value: false },
      { time: 8000, type: "fogger", target: "fogger1", value: true },
      { time: 10000, type: "camera", value: "side" },
      { time: 15000, type: "camera", value: "front" },
      { time: 20000, type: "message", message: "Optimal efficiency achieved" },
    ],
  },
];

export interface Enhanced3DDemoProps {
  onControlsChange: (controls: any) => void;
  currentControls: any;
}

export function Enhanced3DDemo({
  onControlsChange,
  currentControls,
}: Enhanced3DDemoProps) {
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

      // Execute actions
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
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Activity className="w-5 h-5" />
          Demo Scenarios
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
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

        {/* System Status */}
        <div className="border-t pt-4">
          <h4 className="font-medium text-sm text-gray-900 mb-3">
            System Status
          </h4>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-gray-600">Fan Speed:</span>
              <span className="ml-1 font-medium">
                {currentControls.fanSpeed}%
              </span>
            </div>
            <div>
              <span className="text-gray-600">Filter Speed:</span>
              <span className="ml-1 font-medium">
                {currentControls.filterSpeed}%
              </span>
            </div>
            <div>
              <span className="text-gray-600">Foggers:</span>
              <span className="ml-1 font-medium">
                {(currentControls.showFogger1 ? 1 : 0) +
                  (currentControls.showFogger2 ? 1 : 0)}
                /2
              </span>
            </div>
            <div>
              <span className="text-gray-600">Dampers Open:</span>
              <span className="ml-1 font-medium">
                {
                  Object.values(currentControls.damperStates).filter(Boolean)
                    .length
                }
                /6
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
