import React from "react";
import { Block } from "../shared/Block";

export function Dehumidifier() {
  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-pink-500 pb-4">
        Dehumidifier
      </h2>
      <Block
        title="Dehumidifier Selection"
        defaultExpanded
        gradient="from-pink-50 to-rose-50"
      >
        <div className="text-center py-8">
          <p className="text-gray-600 text-lg">
            Dehumidifier selection tools coming soon...
          </p>
        </div>
      </Block>
    </div>
  );
}
