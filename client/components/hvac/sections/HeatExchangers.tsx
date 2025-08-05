import React from 'react';
import { Block } from '../shared/Block';

export function HeatExchangers() {
  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-orange-500 pb-4">
        Heat Exchangers
      </h2>
      <Block title="Exchanger Sizing" defaultExpanded gradient="from-orange-50 to-red-50">
        <div className="text-center py-8">
          <p className="text-gray-600 text-lg">Heat exchanger sizing tools coming soon...</p>
        </div>
      </Block>
    </div>
  );
}
