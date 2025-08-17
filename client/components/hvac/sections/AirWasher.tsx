import React, { useState, useMemo } from "react";
import { Block } from "../shared/Block";
import { FormField } from "../shared/FormField";
import { CalculationResults } from "../shared/CalculationResults";
import { useHVAC } from "../../../context/HVACContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BeakerIcon,
  CogIcon,
  ChartBarIcon,
  WrenchScrewdriverIcon,
  BuildingStorefrontIcon,
  FireIcon,
  ScaleIcon,
  ArrowPathIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  CurrencyDollarIcon,
  MagnifyingGlassIcon,
  AdjustmentsHorizontalIcon,
  RectangleStackIcon,
  Square3Stack3DIcon,
  CircleStackIcon,
  ClipboardDocumentListIcon,
  ListBulletIcon,
  DocumentChartBarIcon,
  ShoppingCartIcon,
  PrinterIcon,
  ArrowDownTrayIcon,
} from "@heroicons/react/24/outline";
import { AirFlowStationIndicator } from "../shared/AirFlowStationIndicator";

// Air Washer Component Interface
interface AirWasherComponent {
  id: string;
  description: string;
  specification: string;
  unit: string;
  quantity: number;
  unitCost?: number;
  totalCost?: number;
  material?: string;
  note?: string;
}

export function AirWasher() {
  const { state } = useHVAC();

  // Air Washer Window Configuration - Using your specifications
  const [awWindowWidth, setAwWindowWidth] = useState<string>("4.5"); // 4500mm default
  const [awWindowHeight, setAwWindowHeight] = useState<string>("3.5"); // 3500mm default

  // Zone Configuration
  const [awZoneNumber, setAwZoneNumber] = useState<string>("2"); // zn
  const [awCollectorPerZone, setAwCollectorPerZone] = useState<string>("1");
  
  // Nozzle Bank Configuration - From your specifications
  const [collectorOD, setCollectorOD] = useState<string>("90"); // cod = 90mm (4 inch)
  const [collectorThickness, setCollectorThickness] = useState<string>("8"); // cth = 8mm
  const [riserSpacing, setRiserSpacing] = useState<string>("304"); // rs = 304mm
  const [riserOD, setRiserOD] = useState<string>("40"); // rod = 40mm (1 1/4 inch)
  const [riserThickness, setRiserThickness] = useState<string>("3"); // rth = 3mm
  const [nozzleSpacing, setNozzleSpacing] = useState<string>("76"); // ns = 76mm
  const [awNozzleFlow, setAwNozzleFlow] = useState<string>("2.5");

  // Pump Configuration
  const [awPumpHead, setAwPumpHead] = useState<string>("25");

  // Baffle Configuration
  const [awBaffleWidth, setAwBaffleWidth] = useState<string>("2.8");
  const [awBaffleHeight, setAwBaffleHeight] = useState<string>("2.3");

  // Eliminator Configuration
  const [awEliminatorWidth, setAwEliminatorWidth] = useState<string>("3.0");
  const [awEliminatorSpaces, setAwEliminatorSpaces] = useState<string>("125");

  // Get total airflow from state (Air Flow Station) or use default
  const totalAirflow = parseFloat(state.projectData.airflowRequirements) || 10000;

  // Enhanced Air Washer calculations with detailed MTO/BOM
  const calculateDetailedAirWasher = useMemo(() => {
    const windowWidth = parseFloat(awWindowWidth) * 1000; // Convert to mm (ww)
    const windowHeight = parseFloat(awWindowHeight) * 1000; // Convert to mm (wh)
    const zoneNumber = parseInt(awZoneNumber); // zn
    const collectorCount = zoneNumber; // cc = zn (1 per zone)
    
    // Collector calculations
    const collectorLength = windowWidth - 122; // cl = ww - 122mm
    const collectorODValue = parseFloat(collectorOD); // cod
    const collectorThicknessValue = parseFloat(collectorThickness); // cth
    
    // Riser calculations
    const riserSpacingValue = parseFloat(riserSpacing); // rs
    const riserODValue = parseFloat(riserOD); // rod
    const riserThicknessValue = parseFloat(riserThickness); // rth
    const riserLength = windowHeight - collectorODValue; // rl = wh - cod
    const riserCountPerCollector = Math.floor(collectorLength / riserSpacingValue); // rcpc = cl/rs
    const riserCountTotal = collectorCount * riserCountPerCollector; // rct = sum of rcpc for each collector
    
    // Nozzle calculations
    const nozzleSpacingValue = parseFloat(nozzleSpacing); // ns
    const nozzlePerRiser = Math.floor(riserLength / nozzleSpacingValue); // npr = rl/ns
    const nozzleCountTotal = riserCountTotal * nozzlePerRiser; // nct = rct * npr
    
    // Water flow calculations
    const nozzleFlow = parseFloat(awNozzleFlow);
    const waterFlowLtrMin = nozzleCountTotal * nozzleFlow;
    
    // Performance calculations
    const awArea = (windowWidth * windowHeight) / 1000000; // Convert back to m²
    const awAirVelocity = awArea > 0 ? totalAirflow / awArea / 3600 : 0; // m/s
    
    // Pump calculations
    const pumpHead = parseFloat(awPumpHead);
    const awPumpFlowRateM3Hr = (waterFlowLtrMin * 60) / 1000;
    const awPumpFlowRateM3S = awPumpFlowRateM3Hr / 3600;
    const awPumpFlowRateLitS = waterFlowLtrMin / 60;
    
    // Baffle calculations
    const baffleWidth = parseFloat(awBaffleWidth);
    const baffleHeight = parseFloat(awBaffleHeight);
    const awBaffleArea = baffleWidth * baffleHeight;
    const awBaffleAirVelocity = awBaffleArea > 0 ? totalAirflow / awBaffleArea / 3600 : 0;
    
    // Eliminator calculations
    const eliminatorWidth = parseFloat(awEliminatorWidth);
    const eliminatorSpaces = parseFloat(awEliminatorSpaces);
    const awEliminatorCount = Math.round((eliminatorWidth * 1000) / eliminatorSpaces);
    
    return {
      window: {
        width: windowWidth,
        height: windowHeight,
        area: Math.round(awArea * 100) / 100,
        airVelocity: Math.round(awAirVelocity * 100) / 100,
      },
      collector: {
        count: collectorCount,
        length: collectorLength,
        od: collectorODValue,
        thickness: collectorThicknessValue,
      },
      risers: {
        length: riserLength,
        od: riserODValue,
        thickness: riserThicknessValue,
        spacing: riserSpacingValue,
        perCollector: riserCountPerCollector,
        total: riserCountTotal,
      },
      nozzles: {
        spacing: nozzleSpacingValue,
        perRiser: nozzlePerRiser,
        total: nozzleCountTotal,
      },
      water: {
        flowLtrMin: Math.round(waterFlowLtrMin * 10) / 10,
        pumpFlowRateM3Hr: Math.round(awPumpFlowRateM3Hr * 100) / 100,
        pumpFlowRateM3S: Math.round(awPumpFlowRateM3S * 1000) / 1000,
        pumpFlowRateLitS: Math.round(awPumpFlowRateLitS * 100) / 100,
      },
      baffle: {
        area: Math.round(awBaffleArea * 100) / 100,
        airVelocity: Math.round(awBaffleAirVelocity * 100) / 100,
      },
      eliminator: {
        count: awEliminatorCount,
      },
    };
  }, [
    awWindowWidth,
    awWindowHeight,
    awZoneNumber,
    collectorOD,
    collectorThickness,
    riserSpacing,
    riserOD,
    riserThickness,
    nozzleSpacing,
    awNozzleFlow,
    awPumpHead,
    awBaffleWidth,
    awBaffleHeight,
    awEliminatorWidth,
    awEliminatorSpaces,
    totalAirflow,
  ]);

  // Generate detailed BOM based on calculations and your specifications
  const generateDetailedBOM = useMemo((): AirWasherComponent[] => {
    const calc = calculateDetailedAirWasher;
    const bom: AirWasherComponent[] = [];

    // Nozzle Bank Components
    
    // 1. Collector
    bom.push({
      id: "collector",
      description: "Collector",
      specification: `PE pipe, OD=${calc.collector.od}mm (4"), thickness=${calc.collector.thickness}mm, L=${Math.round(calc.collector.length)}mm`,
      unit: "عدد",
      quantity: calc.collector.count,
      material: "PE",
      note: "4 inch collector pipe"
    });

    // 2. درپوش کالکتور (Collector caps)
    bom.push({
      id: "collector_caps",
      description: "درپوش کالکتور",
      specification: "Collector end caps",
      unit: "عدد",
      quantity: calc.collector.count * 2, // 2 per collector
      note: "End caps for collectors"
    });

    // 3. Welded flange
    bom.push({
      id: "welded_flange",
      description: "Welded flange",
      specification: "4 inch welded flange",
      unit: "عدد",
      quantity: calc.collector.count, // 1 per collector
      note: "Welded flange connection"
    });

    // 4. Risers
    bom.push({
      id: "risers",
      description: "Rizers",
      specification: `PVC pipe, OD=${calc.risers.od}mm (1 1/4"), thickness=${calc.risers.thickness}mm, L=${Math.round(calc.risers.length)}mm`,
      unit: "عدد",
      quantity: calc.risers.total,
      material: "PVC",
      note: `${calc.risers.perCollector} risers per collector, spaced at ${calc.risers.spacing}mm`
    });

    // 5. Welded cups
    bom.push({
      id: "welded_cups",
      description: "Welded cup",
      specification: "Welded connection cups for risers",
      unit: "عدد",
      quantity: calc.risers.total,
      note: "One cup per riser"
    });

    // 6. Welded cup caps
    bom.push({
      id: "welded_cup_caps",
      description: "Welded cup cap",
      specification: "Caps for welded cups",
      unit: "عدد",
      quantity: calc.risers.total,
      note: "One cap per cup"
    });

    // 7. Bush for rizers (PTFE/Teflon)
    bom.push({
      id: "rizer_bushes",
      description: "Bush for rizer",
      specification: "PTFE/Teflon bushes for riser connections",
      unit: "عدد",
      quantity: calc.risers.total,
      material: "PTFE/Teflon",
      note: "Sealing bushes for risers"
    });

    // 8. Cup O-rings
    bom.push({
      id: "cup_orings",
      description: "Cup oring",
      specification: "O-ring seals for cups",
      unit: "عدد",
      quantity: calc.risers.total,
      note: "Sealing O-rings"
    });

    // 9. Nozzle bodies
    bom.push({
      id: "nozzle_bodies",
      description: "Nozzle body",
      specification: `Spray nozzle bodies, spaced at ${calc.nozzles.spacing}mm`,
      unit: "عدد",
      quantity: calc.nozzles.total,
      note: `${calc.nozzles.perRiser} nozzles per riser`
    });

    // 10. Nozzle headers
    bom.push({
      id: "nozzle_headers",
      description: "Nozzle header",
      specification: "Nozzle header assemblies",
      unit: "عدد",
      quantity: calc.nozzles.total,
      note: "Header for each nozzle"
    });

    // 11. Washer sealers
    bom.push({
      id: "washer_sealers",
      description: "Washer sealer",
      specification: "Sealing washers for nozzles",
      unit: "عدد",
      quantity: calc.nozzles.total,
      note: "Sealing washers"
    });

    // 12. Steel clamps
    bom.push({
      id: "steel_clamps",
      description: "Steel clamp",
      specification: "Steel mounting clamps",
      unit: "عدد",
      quantity: Math.ceil(calc.nozzles.total * 1.18),
      material: "Steel",
      note: "Mounting clamps with 18% extra"
    });

    // 13. ناودانی افشانک (Spray gutters)
    bom.push({
      id: "spray_gutters",
      description: "ناودانی افشانک",
      specification: `1.5 x 88 x ${Math.round(calc.window.width)}mm spray gutters`,
      unit: "عدد",
      quantity: calc.collector.count, // 1 per collector
      note: "Spray collection gutters"
    });

    // 14. بست شکلاتی (Chocolate brackets)
    bom.push({
      id: "chocolate_brackets",
      description: "بست شکلاتی",
      specification: "Chocolate-style mounting brackets",
      unit: "عدد",
      quantity: 56,
      note: "Fixed quantity mounting brackets"
    });

    // 15. پیچ شش گوش M6x30 (Hex bolts M6x30)
    bom.push({
      id: "hex_bolts_m6x30",
      description: "پیچ شش گوش",
      specification: "M6 x 30mm hex bolts",
      unit: "عدد",
      quantity: 56,
      note: "Mounting bolts M6x30"
    });

    // 16. مهره 6 گوش M6 (Hex nuts M6)
    bom.push({
      id: "hex_nuts_m6",
      description: "مهره 6 گوش M6",
      specification: "M6 hex nuts",
      unit: "عدد",
      quantity: 56,
      note: "M6 hex nuts"
    });

    // 17. نبشی رایزر (Riser angle bracket)
    bom.push({
      id: "riser_angle_brackets",
      description: "نبشی رایزر",
      specification: "5 x 50 x 500mm angle brackets",
      unit: "عدد",
      quantity: calc.collector.count, // 1 per collector
      note: "Riser support angle brackets"
    });

    // 18. ناودانی پایه (Base gutter)
    bom.push({
      id: "base_gutter",
      description: "ناودانی پایه",
      specification: "6 x 60 x 200mm base gutter",
      unit: "عدد",
      quantity: 1,
      note: "Base collection gutter"
    });

    // 19. بست پایه (Base brackets)
    bom.push({
      id: "base_brackets",
      description: "بست پایه",
      specification: "2 x 50 x 210mm base mounting brackets",
      unit: "عدد",
      quantity: 2,
      note: "Base mounting brackets"
    });

    // 20. پیچ شش گوش M8x25 (Hex bolts M8x25)
    bom.push({
      id: "hex_bolts_m8x25",
      description: "پیچ شش گوش M8x25",
      specification: "M8 x 25mm hex bolts",
      unit: "عدد",
      quantity: 2,
      note: "Base mounting bolts"
    });

    // 21. مهره شش گوش M8 (Hex nuts M8)
    bom.push({
      id: "hex_nuts_m8",
      description: "مهره شش گوش M8",
      specification: "M8 hex nuts",
      unit: "عدد",
      quantity: 2,
      note: "M8 hex nuts for base"
    });

    return bom;
  }, [calculateDetailedAirWasher]);

  // Calculate BOM summary
  const bomSummary = useMemo(() => {
    const totalItems = generateDetailedBOM.length;
    const totalQuantity = generateDetailedBOM.reduce((sum, item) => sum + item.quantity, 0);
    const totalCost = generateDetailedBOM.reduce((sum, item) => sum + (item.totalCost || 0), 0);
    
    return {
      totalItems,
      totalQuantity,
      totalCost,
    };
  }, [generateDetailedBOM]);

  // Performance assessment
  const getPerformanceAssessment = () => {
    const assessments = [];

    if (calculateDetailedAirWasher.window.airVelocity < 2.0) {
      assessments.push({
        type: "success",
        message: "Window air velocity is optimal for efficient washing",
      });
    } else if (calculateDetailedAirWasher.window.airVelocity < 3.0) {
      assessments.push({
        type: "warning",
        message: "Window air velocity is acceptable but may reduce efficiency",
      });
    } else {
      assessments.push({
        type: "error",
        message: "Window air velocity is too high - increase window area",
      });
    }

    if (calculateDetailedAirWasher.baffle.airVelocity < 2.5) {
      assessments.push({
        type: "success",
        message: "Baffle air velocity is optimal for water separation",
      });
    } else {
      assessments.push({
        type: "warning",
        message: "Baffle air velocity is high - may cause water carryover",
      });
    }

    if (calculateDetailedAirWasher.water.flowLtrMin > 100) {
      assessments.push({
        type: "info",
        message: "High water flow rate - ensure adequate pump capacity",
      });
    }

    return assessments;
  };

  const performanceAssessments = getPerformanceAssessment();

  return (
    <div className="space-y-6">
      {/* Enhanced Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-teal-600 via-cyan-600 to-blue-600 p-8 text-white shadow-2xl">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-16 -translate-x-16"></div>

        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/30">
              <BeakerIcon className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-4xl font-bold tracking-tight">
                Air Washer System
              </h1>
              <p className="text-xl text-cyan-100 font-medium">
                Advanced air washing and humidification design with detailed MTO/BOM
              </p>
              <p className="text-sm text-cyan-200 mt-1">
                🔗 Using Air Flow Station: {(totalAirflow / 1000).toFixed(1)}k m³/h
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-2xl font-bold">
                {(totalAirflow / 1000).toFixed(1)}k
              </div>
              <div className="text-sm text-cyan-200">m³/h Airflow</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-2xl font-bold">
                {calculateDetailedAirWasher.nozzles.total}
              </div>
              <div className="text-sm text-cyan-200">Total Nozzles</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-2xl font-bold">
                {calculateDetailedAirWasher.water.flowLtrMin}
              </div>
              <div className="text-sm text-cyan-200">L/min Water Flow</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-2xl font-bold">{bomSummary.totalItems}</div>
              <div className="text-sm text-cyan-200">BOM Items</div>
            </div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="configuration" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="configuration">Configuration</TabsTrigger>
          <TabsTrigger value="calculations">Calculations</TabsTrigger>
          <TabsTrigger value="bom">Detailed BOM</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="configuration" className="space-y-6">
          {/* Window Configuration */}
          <Block
            title="Air Washer Window Configuration"
            defaultExpanded
            gradient="from-teal-50 to-cyan-50"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <RectangleStackIcon className="w-5 h-5 text-teal-600" />
                  Window Dimensions (mm)
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    label="Window Width (ww) - Default 4500mm"
                    type="number"
                    value={awWindowWidth}
                    onChange={setAwWindowWidth}
                    step="0.1"
                    min="1"
                    max="10"
                  />

                  <FormField
                    label="Window Height (wh) - Default 3500mm"
                    type="number"
                    value={awWindowHeight}
                    onChange={setAwWindowHeight}
                    step="0.1"
                    min="1"
                    max="5"
                  />
                </div>
              </div>

              <div className="bg-teal-50 p-4 rounded-lg">
                <h4 className="font-semibold text-teal-800 mb-3">
                  Window Performance
                </h4>
                <CalculationResults
                  results={[
                    {
                      label: "Window Width",
                      value: calculateDetailedAirWasher.window.width,
                      unit: "mm",
                    },
                    {
                      label: "Window Height", 
                      value: calculateDetailedAirWasher.window.height,
                      unit: "mm",
                    },
                    {
                      label: "Window Area",
                      value: calculateDetailedAirWasher.window.area,
                      unit: "m²",
                    },
                    {
                      label: "Air Velocity",
                      value: calculateDetailedAirWasher.window.airVelocity,
                      unit: "m/s",
                    },
                  ]}
                />
              </div>
            </div>
          </Block>

          {/* Nozzle Bank Configuration */}
          <Block
            title="Nozzle Bank Configuration"
            defaultExpanded
            gradient="from-cyan-50 to-blue-50"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Square3Stack3DIcon className="w-5 h-5 text-cyan-600" />
                  Zone & Collector Setup
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    label="Zone Number (zn)"
                    type="number"
                    value={awZoneNumber}
                    onChange={setAwZoneNumber}
                    min="1"
                    max="10"
                  />

                  <FormField
                    label="Collector OD (cod) - 4 inch"
                    type="number"
                    value={collectorOD}
                    onChange={setCollectorOD}
                    min="50"
                    max="150"
                  />

                  <FormField
                    label="Collector Thickness (cth)"
                    type="number"
                    value={collectorThickness}
                    onChange={setCollectorThickness}
                    min="3"
                    max="15"
                  />
                </div>

                <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mt-6">
                  <CircleStackIcon className="w-5 h-5 text-blue-600" />
                  Riser Configuration
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    label="Riser Spacing (rs) - 304mm"
                    type="number"
                    value={riserSpacing}
                    onChange={setRiserSpacing}
                    min="200"
                    max="500"
                  />

                  <FormField
                    label="Riser OD (rod) - 1 1/4 inch"
                    type="number"
                    value={riserOD}
                    onChange={setRiserOD}
                    min="25"
                    max="75"
                  />

                  <FormField
                    label="Riser Thickness (rth)"
                    type="number"
                    value={riserThickness}
                    onChange={setRiserThickness}
                    min="2"
                    max="8"
                  />

                  <FormField
                    label="Nozzle Spacing (ns) - 76mm"
                    type="number"
                    value={nozzleSpacing}
                    onChange={setNozzleSpacing}
                    min="50"
                    max="150"
                  />

                  <FormField
                    label="Nozzle Flow (L/min)"
                    type="number"
                    value={awNozzleFlow}
                    onChange={setAwNozzleFlow}
                    step="0.1"
                    min="1"
                    max="10"
                  />
                </div>
              </div>

              <div className="bg-cyan-50 p-4 rounded-lg">
                <h4 className="font-semibold text-cyan-800 mb-3">
                  Calculated Components
                </h4>
                <CalculationResults
                  results={[
                    {
                      label: "Collector Length (cl)",
                      value: calculateDetailedAirWasher.collector.length,
                      unit: "mm",
                    },
                    {
                      label: "Collector Count (cc)",
                      value: calculateDetailedAirWasher.collector.count,
                    },
                    {
                      label: "Riser Length (rl)",
                      value: calculateDetailedAirWasher.risers.length,
                      unit: "mm",
                    },
                    {
                      label: "Risers per Collector (rcpc)",
                      value: calculateDetailedAirWasher.risers.perCollector,
                    },
                    {
                      label: "Total Risers (rct)",
                      value: calculateDetailedAirWasher.risers.total,
                    },
                    {
                      label: "Nozzles per Riser (npr)",
                      value: calculateDetailedAirWasher.nozzles.perRiser,
                    },
                    {
                      label: "Total Nozzles (nct)",
                      value: calculateDetailedAirWasher.nozzles.total,
                    },
                  ]}
                />
              </div>
            </div>
          </Block>
        </TabsContent>

        <TabsContent value="calculations" className="space-y-6">
          {/* Water System Configuration */}
          <Block
            title="Water System & Pump Sizing"
            defaultExpanded
            gradient="from-blue-50 to-indigo-50"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <BeakerIcon className="w-5 h-5 text-blue-600" />
                  Pump Configuration
                </h4>

                <FormField
                  label="Pump Head (m)"
                  type="number"
                  value={awPumpHead}
                  onChange={setAwPumpHead}
                  min="10"
                  max="100"
                  step="5"
                />

                <div className="bg-blue-50 p-4 rounded-lg">
                  <h5 className="font-semibold text-blue-800 mb-2">
                    Water Flow Requirements
                  </h5>
                  <div className="text-sm text-blue-700">
                    <p>
                      • Total water consumption:{" "}
                      {calculateDetailedAirWasher.water.flowLtrMin} L/min
                    </p>
                    <p>
                      • Based on {calculateDetailedAirWasher.nozzles.total} nozzles at{" "}
                      {awNozzleFlow} L/min each
                    </p>
                    <p>
                      • Pump must handle {calculateDetailedAirWasher.water.pumpFlowRateM3Hr}{" "}
                      m³/hr at {awPumpHead}m head
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-3">
                  Water System Calculations
                </h4>
                <CalculationResults
                  results={[
                    {
                      label: "Water Flow Rate",
                      value: calculateDetailedAirWasher.water.flowLtrMin,
                      unit: "L/min",
                    },
                    {
                      label: "Pump Flow Rate",
                      value: calculateDetailedAirWasher.water.pumpFlowRateM3Hr,
                      unit: "m³/hr",
                    },
                    {
                      label: "Pump Flow Rate",
                      value: calculateDetailedAirWasher.water.pumpFlowRateM3S,
                      unit: "m³/s",
                    },
                    {
                      label: "Pump Flow Rate",
                      value: calculateDetailedAirWasher.water.pumpFlowRateLitS,
                      unit: "L/s",
                    },
                    { label: "Pump Head", value: awPumpHead, unit: "m" },
                  ]}
                />
              </div>
            </div>
          </Block>

          {/* Baffle and Eliminator Configuration */}
          <Block
            title="Baffle & Eliminator Design"
            defaultExpanded
            gradient="from-indigo-50 to-purple-50"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <AdjustmentsHorizontalIcon className="w-5 h-5 text-indigo-600" />
                  Baffle Configuration
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    label="Baffle Width (m)"
                    type="number"
                    value={awBaffleWidth}
                    onChange={setAwBaffleWidth}
                    step="0.1"
                    min="1"
                    max="5"
                  />

                  <FormField
                    label="Baffle Height (m)"
                    type="number"
                    value={awBaffleHeight}
                    onChange={setAwBaffleHeight}
                    step="0.1"
                    min="1"
                    max="4"
                  />
                </div>

                <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mt-6">
                  <ScaleIcon className="w-5 h-5 text-purple-600" />
                  Drift Eliminator
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    label="Eliminator Width (m)"
                    type="number"
                    value={awEliminatorWidth}
                    onChange={setAwEliminatorWidth}
                    step="0.1"
                    min="1"
                    max="5"
                  />

                  <FormField
                    label="Eliminator Spacing (mm)"
                    type="number"
                    value={awEliminatorSpaces}
                    onChange={setAwEliminatorSpaces}
                    min="50"
                    max="200"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-indigo-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-indigo-800 mb-3">
                    Baffle Performance
                  </h4>
                  <CalculationResults
                    results={[
                      {
                        label: "Baffle Area",
                        value: calculateDetailedAirWasher.baffle.area,
                        unit: "m²",
                      },
                      {
                        label: "Baffle Air Velocity",
                        value: calculateDetailedAirWasher.baffle.airVelocity,
                        unit: "m/s",
                      },
                    ]}
                  />
                </div>

                <div className="bg-purple-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-purple-800 mb-3">
                    Eliminator Calculations
                  </h4>
                  <CalculationResults
                    results={[
                      {
                        label: "Eliminator Count",
                        value: calculateDetailedAirWasher.eliminator.count,
                      },
                      {
                        label: "Eliminator Width",
                        value: awEliminatorWidth,
                        unit: "m",
                      },
                      { label: "Spacing", value: awEliminatorSpaces, unit: "mm" },
                    ]}
                  />
                </div>
              </div>
            </div>
          </Block>
        </TabsContent>

        <TabsContent value="bom" className="space-y-6">
          {/* Detailed BOM */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <ListBulletIcon className="w-6 h-6 text-blue-600" />
                  <div>
                    <CardTitle className="text-2xl">Detailed Bill of Materials (BOM)</CardTitle>
                    <p className="text-gray-600">Air Washer nozzle bank components</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    <PrinterIcon className="w-4 h-4 mr-2" />
                    Print
                  </Button>
                  <Button variant="outline" size="sm">
                    <ArrowDownTrayIcon className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* BOM Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{bomSummary.totalItems}</div>
                  <div className="text-sm text-gray-600">Total Items</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{bomSummary.totalQuantity}</div>
                  <div className="text-sm text-gray-600">Total Quantity</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {bomSummary.totalCost > 0 ? `$${bomSummary.totalCost.toLocaleString()}` : 'TBD'}
                  </div>
                  <div className="text-sm text-gray-600">Total Cost</div>
                </div>
              </div>

              {/* BOM Table */}
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">#</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Specification</TableHead>
                      <TableHead>Unit</TableHead>
                      <TableHead className="text-right">Quantity</TableHead>
                      <TableHead>Material</TableHead>
                      <TableHead>Note</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {generateDetailedBOM.map((item, index) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{index + 1}</TableCell>
                        <TableCell className="font-medium">{item.description}</TableCell>
                        <TableCell className="text-sm text-gray-600">{item.specification}</TableCell>
                        <TableCell>{item.unit}</TableCell>
                        <TableCell className="text-right font-medium">{item.quantity}</TableCell>
                        <TableCell>
                          {item.material && (
                            <Badge variant="outline" className="text-xs">
                              {item.material}
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-gray-500">{item.note}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          {/* Performance Summary */}
          <Block
            title="Performance Summary & Assessment"
            gradient="from-green-50 to-emerald-50"
          >
            <div className="space-y-6">
              {/* Key Performance Indicators */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-gradient-to-br from-teal-500 to-teal-600 text-white rounded-lg">
                  <div className="text-2xl font-bold">
                    {calculateDetailedAirWasher.window.airVelocity}
                  </div>
                  <div className="text-sm opacity-90">Window Velocity (m/s)</div>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-cyan-500 to-cyan-600 text-white rounded-lg">
                  <div className="text-2xl font-bold">
                    {calculateDetailedAirWasher.water.flowLtrMin}
                  </div>
                  <div className="text-sm opacity-90">Water Flow (L/min)</div>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg">
                  <div className="text-2xl font-bold">
                    {calculateDetailedAirWasher.nozzles.total}
                  </div>
                  <div className="text-sm opacity-90">Total Nozzles</div>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-indigo-500 to-indigo-600 text-white rounded-lg">
                  <div className="text-2xl font-bold">
                    {calculateDetailedAirWasher.baffle.airVelocity}
                  </div>
                  <div className="text-sm opacity-90">Baffle Velocity (m/s)</div>
                </div>
              </div>

              {/* Performance Assessments */}
              <div className="space-y-3">
                <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <ChartBarIcon className="w-5 h-5 text-green-600" />
                  Performance Assessment
                </h4>

                {performanceAssessments.map((assessment, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border-l-4 ${
                      assessment.type === "success"
                        ? "border-green-400 bg-green-50"
                        : assessment.type === "warning"
                          ? "border-yellow-400 bg-yellow-50"
                          : assessment.type === "error"
                            ? "border-red-400 bg-red-50"
                            : "border-blue-400 bg-blue-50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {assessment.type === "success" ? (
                        <CheckCircleIcon className="w-5 h-5 text-green-600 mt-0.5" />
                      ) : assessment.type === "warning" ? (
                        <ExclamationTriangleIcon className="w-5 h-5 text-yellow-600 mt-0.5" />
                      ) : assessment.type === "error" ? (
                        <ExclamationTriangleIcon className="w-5 h-5 text-red-600 mt-0.5" />
                      ) : (
                        <MagnifyingGlassIcon className="w-5 h-5 text-blue-600 mt-0.5" />
                      )}
                      <p className="text-sm">{assessment.message}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Design Recommendations */}
              <div className="bg-emerald-50 p-6 rounded-lg border border-emerald-200">
                <h4 className="font-semibold text-emerald-800 mb-4 flex items-center gap-2">
                  <WrenchScrewdriverIcon className="w-5 h-5" />
                  Design Recommendations
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-emerald-700">
                  <div>
                    <h5 className="font-semibold mb-2">
                      Optimal Operating Conditions:
                    </h5>
                    <ul className="space-y-1 list-disc list-inside">
                      <li>Window air velocity: 1.5-2.0 m/s</li>
                      <li>Baffle air velocity: &lt; 2.5 m/s</li>
                      <li>Water flow rate: 2-4 L/min per nozzle</li>
                      <li>Nozzle spacing: 76mm optimal</li>
                      <li>Riser spacing: 304mm standard</li>
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-semibold mb-2">Material Specifications:</h5>
                    <ul className="space-y-1 list-disc list-inside">
                      <li>Collector: PE material, 4" OD, 8mm thickness</li>
                      <li>Risers: PVC material, 1¼" OD, 3mm thickness</li>
                      <li>Bushes: PTFE/Teflon for chemical resistance</li>
                      <li>All fasteners: Stainless steel recommended</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </Block>
        </TabsContent>
      </Tabs>
    </div>
  );
}
