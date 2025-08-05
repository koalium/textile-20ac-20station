import React from "react";
import { Block } from "../shared/Block";

export function AirWasher() {
  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-teal-500 pb-4">
        Air Washer
      </h2>
      <Block
        title="Air Washer Configuration"
        defaultExpanded
        gradient="from-teal-50 to-cyan-50"
      >
        <div className="text-center py-8">
          <p className="text-gray-600 text-lg">
            Air washer design tools coming soon...
          </p>
        </div>
      </Block>
    </div>
  );
}
