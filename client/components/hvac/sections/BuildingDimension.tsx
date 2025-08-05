import React from 'react';
import { useHVAC } from '../../../context/HVACContext';
import { Block } from '../shared/Block';
import { FormField } from '../shared/FormField';

export function BuildingDimension() {
  const { state, dispatch } = useHVAC();

  const updateBuildingDimensions = (field: string, value: string) => {
    dispatch({
      type: 'UPDATE_BUILDING_DIMENSIONS',
      payload: { [field]: value }
    });
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-green-500 pb-4">
        Building Dimension
      </h2>

      <Block title="Building Dimensions" defaultExpanded gradient="from-green-50 to-emerald-50">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FormField
            label="Length (m)"
            type="number"
            value={state.buildingDimensions.length}
            onChange={(value) => updateBuildingDimensions('length', value)}
            placeholder="0"
            min="0"
            step="0.1"
          />
          
          <FormField
            label="Width (m)"
            type="number"
            value={state.buildingDimensions.width}
            onChange={(value) => updateBuildingDimensions('width', value)}
            placeholder="0"
            min="0"
            step="0.1"
          />
          
          <FormField
            label="Height (m)"
            type="number"
            value={state.buildingDimensions.height}
            onChange={(value) => updateBuildingDimensions('height', value)}
            placeholder="0"
            min="0"
            step="0.1"
          />
        </div>
      </Block>

      <Block title="Floor Information" gradient="from-teal-50 to-green-50">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            label="Number of Floors"
            type="number"
            value={state.buildingDimensions.floorCount}
            onChange={(value) => updateBuildingDimensions('floorCount', value)}
            placeholder="1"
            min="1"
          />
          
          <FormField
            label="Floor to Floor Height (m)"
            type="number"
            value={state.buildingDimensions.floorHeight}
            onChange={(value) => updateBuildingDimensions('floorHeight', value)}
            placeholder="3.0"
            min="0"
            step="0.1"
          />
        </div>
      </Block>
    </div>
  );
}
