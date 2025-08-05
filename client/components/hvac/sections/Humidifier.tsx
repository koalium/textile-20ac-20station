import React from "react";
import { Block } from "../shared/Block";

export function Humidifier() {
  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-blue-500 pb-4">
        Humidifier
      </h2>
      <Block
        title="Humidifier Selection"
        defaultExpanded
        gradient="from-blue-50 to-cyan-50"
      >
        <div className="text-center py-8">
          <p className="text-gray-600 text-lg">
            Humidifier selection tools coming soon...
          </p>
        </div>
      </Block>
    </div>
  );
}
