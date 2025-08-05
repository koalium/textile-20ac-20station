import React from 'react';
import { useHVAC } from '../../../context/HVACContext';
import { Block } from '../shared/Block';
import { FormField } from '../shared/FormField';

export function ProblemDefinition() {
  const { state, dispatch } = useHVAC();

  const updateProjectData = (field: string, value: string) => {
    dispatch({
      type: 'UPDATE_PROJECT_DATA',
      payload: { [field]: value }
    });
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-red-500 pb-4">
        Problem Definition
      </h2>

      <Block title="Project Information" defaultExpanded gradient="from-red-50 to-pink-50">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            label="Project Name"
            value={state.projectData.name}
            onChange={(value) => updateProjectData('name', value)}
            placeholder="Enter project name"
          />
          
          <FormField
            label="Client Name"
            value={state.projectData.client}
            onChange={(value) => updateProjectData('client', value)}
            placeholder="Enter client name"
          />
        </div>
        
        <FormField
          label="Project Description"
          type="textarea"
          value={state.projectData.description}
          onChange={(value) => updateProjectData('description', value)}
          placeholder="Enter project description"
          rows={3}
        />
      </Block>

      <Block title="Design Requirements" gradient="from-orange-50 to-red-50">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FormField
            label="Cooling Capacity (Ton)"
            type="number"
            value={state.projectData.coolingCapacity}
            onChange={(value) => updateProjectData('coolingCapacity', value)}
            placeholder="0"
            min="0"
          />
          
          <FormField
            label="Heating Capacity (kW)"
            type="number"
            value={state.projectData.heatingCapacity}
            onChange={(value) => updateProjectData('heatingCapacity', value)}
            placeholder="0"
            min="0"
          />
          
          <FormField
            label="Airflow Requirements (CFM)"
            type="number"
            value={state.projectData.airflowRequirements}
            onChange={(value) => updateProjectData('airflowRequirements', value)}
            placeholder="0"
            min="0"
          />
        </div>
      </Block>

      <Block title="Environmental Conditions" gradient="from-blue-50 to-indigo-50">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FormField
            label="Outdoor Design Temperature (°C)"
            type="number"
            value={state.projectData.outdoorTemp}
            onChange={(value) => updateProjectData('outdoorTemp', value)}
            placeholder="25"
          />
          
          <FormField
            label="Indoor Design Temperature (°C)"
            type="number"
            value={state.projectData.indoorTemp}
            onChange={(value) => updateProjectData('indoorTemp', value)}
            placeholder="22"
          />
          
          <FormField
            label="Relative Humidity (%)"
            type="number"
            value={state.projectData.relativeHumidity}
            onChange={(value) => updateProjectData('relativeHumidity', value)}
            placeholder="50"
            min="0"
            max="100"
          />
        </div>
      </Block>
    </div>
  );
}
