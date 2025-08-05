import React from 'react';
import { useHVAC } from '../../context/HVACContext';
import { ProblemDefinition } from './sections/ProblemDefinition';
import { BuildingDimension } from './sections/BuildingDimension';
import { LoadEstimation } from './sections/LoadEstimation';
import { ACStation } from './sections/ACStation';
import { AirflowCalculation } from './sections/AirflowCalculation';
import { DuctVentilation } from './sections/DuctVentilation';
import { RotaryFiltration } from './sections/RotaryFiltration';
import { AirWasher } from './sections/AirWasher';
import { DamperCoil } from './sections/DamperCoil';
import { FanMotors } from './sections/FanMotors';
import { Report } from './sections/Report';
import { BOM } from './sections/BOM';
import { PlanDrawing } from './sections/PlanDrawing';
import { HeatExchangers } from './sections/HeatExchangers';
import { Humidifier } from './sections/Humidifier';
import { Dehumidifier } from './sections/Dehumidifier';
import { FileDatabase } from './sections/FileDatabase';

export function MainContent() {
  const { state } = useHVAC();

  const renderSection = () => {
    switch (state.activeSection) {
      case 'problem-definition':
        return <ProblemDefinition />;
      case 'building-dimension':
        return <BuildingDimension />;
      case 'load-estimation':
        return <LoadEstimation />;
      case 'ac-station':
        return <ACStation />;
      case 'airflow-calculation':
        return <AirflowCalculation />;
      case 'duct-ventilation':
        return <DuctVentilation />;
      case 'rotary-filtration':
        return <RotaryFiltration />;
      case 'air-washer':
        return <AirWasher />;
      case 'damper-coil':
        return <DamperCoil />;
      case 'fan-motors':
        return <FanMotors />;
      case 'report':
        return <Report />;
      case 'bom':
        return <BOM />;
      case 'plan-drawing':
        return <PlanDrawing />;
      case 'heat-exchangers':
        return <HeatExchangers />;
      case 'humidifier':
        return <Humidifier />;
      case 'dehumidifier':
        return <Dehumidifier />;
      case 'file-database':
        return <FileDatabase />;
      default:
        return <ProblemDefinition />;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-7xl mx-auto p-6">
        {renderSection()}
      </div>
    </div>
  );
}
