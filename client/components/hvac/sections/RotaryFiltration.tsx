import React from "react";
import { Block } from "../shared/Block";

export function RotaryFiltration() {
  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-blue-500 pb-4">
        Rotary Filtration
      </h2>
      <Block
        title="Filter Selection"
        defaultExpanded
        gradient="from-blue-50 to-indigo-50"
      >
        <div className="text-center py-8">
          <p className="text-gray-600 text-lg">
            Rotary filter selection tools coming soon...
          </p>
          <p className="text-sm text-gray-500 mt-2">
            This section will include filter sizing, air velocity calculations,
            and performance optimization.
          </p>
        </div>
      </Block>
    </div>
  );
}
