import React from 'react';
import { Block } from '../shared/Block';

export function DuctVentilation() {
  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-orange-500 pb-4">
        Duct & Ventilation
      </h2>
      <Block title="Duct Configuration" defaultExpanded gradient="from-orange-50 to-red-50">
        <div className="text-center py-8">
          <p className="text-gray-600 text-lg">Duct and ventilation calculations coming soon...</p>
          <p className="text-sm text-gray-500 mt-2">
            This section will include supply and return duct sizing, velocity calculations, and ventilation requirements.
          </p>
        </div>
      </Block>
    </div>
  );
}
