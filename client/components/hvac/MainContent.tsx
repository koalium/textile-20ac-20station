import React from "react";
import { useHVAC } from "../../context/HVACContext";
import { ProblemDefinition } from "./sections/ProblemDefinition";
import { BuildingDimension } from "./sections/BuildingDimension";
import { LoadEstimation } from "./sections/LoadEstimation";
import { ACStation } from "./sections/ACStation";
import { AirflowCalculation } from "./sections/AirflowCalculation";
import { DuctVentilation } from "./sections/DuctVentilation";
import { RotaryFiltration } from "./sections/RotaryFiltration";
import { AirWasher } from "./sections/AirWasher";
import { DamperCoil } from "./sections/DamperCoil";
import { PLC } from "./sections/PLC";
import { FanMotors } from "./sections/FanMotors";
import { Report } from "./sections/Report";
import { BOM } from "./sections/BOM";
import { PlanDrawing } from "./sections/PlanDrawing";
import { HeatExchangers } from "./sections/HeatExchangers";
import { Humidifier } from "./sections/Humidifier";
import { Dehumidifier } from "./sections/Dehumidifier";
import { FileDatabase } from "./sections/FileDatabase";
import { EquipmentSelection } from "./sections/EquipmentSelection";
import { CostEstimation } from "./sections/CostEstimation";
import { EnergyAnalysis } from "./sections/EnergyAnalysis";
import { HVACView3D } from "./sections/HVACView3D";
import { TechnicalDrawings } from "./sections/TechnicalDrawings";
import { EnhancedMTO } from "./sections/EnhancedMTO";
import { MRCreator } from "./sections/MRCreator";
import { OptionalFeatures } from "./sections/OptionalFeatures";
import { AdditionalFeatures } from "./sections/AdditionalFeatures";
import { HVAC3DVisualization } from "./sections/HVAC3DVisualization";
import { AIEnergyOptimization } from "./sections/AIEnergyOptimization";
import { EnhancedMRCreator } from "./sections/EnhancedMRCreator";
import { WeatherIntegration } from "./sections/WeatherIntegration";
import { Enhanced3DVisualization } from "./sections/Enhanced3DVisualization";

export function MainContent() {
  const { state } = useHVAC();

  const renderSection = () => {
    switch (state.activeSection) {
      case "problem-definition":
        return <ProblemDefinition />;
      case "building-dimension":
        return <BuildingDimension />;
      case "load-estimation":
        return <LoadEstimation />;
      case "ac-station":
      case "ac-station-main":
        return <ACStation />;
      case "airflow-calculation":
        return <AirflowCalculation />;
      case "duct-ventilation":
        return <DuctVentilation />;
      case "rotary-filtration":
        return <RotaryFiltration />;
      case "air-washer":
        return <AirWasher />;
      case "damper-coil":
        return <DamperCoil />;
      case "plc":
        return <PLC />;
      case "fan-motors":
        return <FanMotors />;
      case "report":
      case "report-main":
        return <Report />;
      case "energy-analysis":
        return <EnergyAnalysis />;
      case "bom":
        return <BOM />;
      case "plan-drawing":
      case "plan-drawing-main":
        return <PlanDrawing />;
      case "technical-drawings":
        return <TechnicalDrawings />;
      case "heat-exchangers":
        return <HeatExchangers />;
      case "humidifier":
        return <Humidifier />;
      case "dehumidifier":
        return <Dehumidifier />;
      case "file-database":
        return <FileDatabase />;
      case "equipment-selection":
        return <EquipmentSelection />;
      case "cost-estimation":
      case "cost-estimation-main":
        return <CostEstimation />;
      case "mto":
        return <EnhancedMTO />;
      case "mr-creator":
        return <EnhancedMRCreator />;
      case "3d-view":
        return <HVACView3D />;
      case "3d-visualization":
        return <HVAC3DVisualization />;
      case "enhanced-3d-visualization":
        return <Enhanced3DVisualization />;
      case "ai-energy-optimization":
        return <AIEnergyOptimization />;
      case "weather-integration":
        return <WeatherIntegration />;
      case "optional-features":
      case "optional-features-main":
        return <OptionalFeatures />;
      case "additional-features":
        return <AdditionalFeatures />;
      default:
        return <ProblemDefinition />;
    }
  };

  return (
    <div
      className="flex-1 min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30 
                    overflow-y-auto relative"
    >
      {/* Animated background elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-10 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 
                        w-[600px] h-[600px] bg-gradient-to-r from-blue-500/3 to-purple-500/3 
                        rounded-full blur-3xl animate-spin"
          style={{ animationDuration: "30s" }}
        ></div>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto p-8">
        {/* Page transition animation */}
        <div className="animate-fade-in">{renderSection()}</div>
      </div>
    </div>
  );
}
