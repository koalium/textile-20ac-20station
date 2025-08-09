import React from "react";

interface MetricCardProps {
  title: string;
  value: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
  color?: string;
}

export function MetricCard({ 
  title, 
  value, 
  description, 
  icon: Icon, 
  color = "text-blue-600" 
}: MetricCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-all duration-300">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="text-sm font-medium text-gray-600 mb-1">{title}</h3>
          <div className="text-2xl font-bold text-gray-900">{value}</div>
          {description && (
            <p className="text-xs text-gray-500 mt-1">{description}</p>
          )}
        </div>
        {Icon && (
          <div className={`p-2 rounded-lg bg-gray-50`}>
            <Icon className={`w-6 h-6 ${color}`} />
          </div>
        )}
      </div>
    </div>
  );
}
