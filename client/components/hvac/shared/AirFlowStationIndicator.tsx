import React from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { CalculatorIcon, ArrowRightIcon } from "@heroicons/react/24/outline";
import { useHVAC } from "@/context/HVACContext";

interface AirFlowStationIndicatorProps {
  className?: string;
  showDetails?: boolean;
  compact?: boolean;
}

export function AirFlowStationIndicator({ 
  className = "", 
  showDetails = false, 
  compact = false 
}: AirFlowStationIndicatorProps) {
  const { state } = useHVAC();
  
  const totalAirflowM3Hr = parseFloat(state.projectData.airflowRequirements) || 0;
  const totalAirflowM3S = totalAirflowM3Hr / 3600;
  const totalAirflowCfm = totalAirflowM3Hr / 1.699;

  if (compact) {
    return (
      <div className={`inline-flex items-center gap-2 ${className}`}>
        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
          <CalculatorIcon className="w-3 h-3 mr-1" />
          Air Flow Station: {(totalAirflowM3Hr / 1000).toFixed(1)}k m³/h
        </Badge>
      </div>
    );
  }

  if (showDetails) {
    return (
      <Card className={`border-blue-200 bg-blue-50/50 ${className}`}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-lg">
              <CalculatorIcon className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-semibold text-blue-900">Air Flow Station Reference</h4>
              <p className="text-xs text-blue-700">Calculated from all spaces in Airflow section</p>
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center p-2 bg-white/60 rounded">
              <div className="text-lg font-bold text-blue-900">
                {totalAirflowM3Hr.toLocaleString()}
              </div>
              <div className="text-xs text-blue-700">m³/h</div>
            </div>
            <div className="text-center p-2 bg-white/60 rounded">
              <div className="text-lg font-bold text-blue-900">
                {totalAirflowM3S.toFixed(2)}
              </div>
              <div className="text-xs text-blue-700">m³/s</div>
            </div>
            <div className="text-center p-2 bg-white/60 rounded">
              <div className="text-lg font-bold text-blue-900">
                {totalAirflowCfm.toLocaleString()}
              </div>
              <div className="text-xs text-blue-700">CFM</div>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 text-xs text-blue-700">
            <ArrowRightIcon className="w-3 h-3" />
            <span>Used by: Air Washer, Fan Motors, Ducts, Equipment Selection, Energy Analysis</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={`flex items-center gap-2 text-sm text-gray-600 ${className}`}>
      <CalculatorIcon className="w-4 h-4 text-blue-600" />
      <span>
        🔗 Using Air Flow Station: 
        <span className="font-semibold text-blue-700 ml-1">
          {totalAirflowM3Hr.toLocaleString()} m³/h
        </span>
        {totalAirflowM3S > 0 && (
          <span className="text-gray-500 ml-1">
            ({totalAirflowM3S.toFixed(2)} m³/s)
          </span>
        )}
      </span>
    </div>
  );
}
