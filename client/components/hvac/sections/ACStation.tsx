import React from 'react';
import { Block } from '../shared/Block';

export function ACStation() {
  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-purple-500 pb-4">
        AC Station
      </h2>

      <Block title="AC Unit Selection" defaultExpanded gradient="from-purple-50 to-indigo-50">
        <div className="text-center py-8">
          <p className="text-gray-600 text-lg">
            This section will contain details for AC unit selection and sizing.
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Coming soon...
          </p>
        </div>
      </Block>
    </div>
  );
}
