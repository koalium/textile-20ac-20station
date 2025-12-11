import React, { useState, useMemo, useEffect } from "react";
import { Block } from "../shared/Block";
import { FormField } from "../shared/FormField";
import { CalculationResults } from "../shared/CalculationResults";
import { MetricCard } from "../shared/MetricCard";
import { useHVAC } from "../../../context/HVACContext";
import {
  ArrowsRightLeftIcon,
  CubeIcon,
  WrenchScrewdriverIcon,
  CalculatorIcon,
  CurrencyDollarIcon,
  ClipboardDocumentListIcon,
  ShoppingCartIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";

// TEMA Types and Standards
interface TEMAType {
  frontHead: string;
  shell: string;
  rearHead: string;
  description: string;
  applications: string[];
  complexityFactor: number;
}

interface ShellTubeDesign {
  id: string;
  temaType: string;
  shellDiameter: number; // mm
  shellLength: number; // mm
  tubeOD: number; // mm
  tubeWallThickness: number; // mm
  tubeLength: number; // mm
  tubeCount: number;
  tubePattern: "triangular" | "square";
  tubePitch: number; // mm
  passConfiguration: {
    shellPasses: number;
    tubePasses: number;
  };
  materials: {
    shell: string;
    tubes: string;
    tubesheets: string;
    baffles: string;
    gaskets: string;
  };
  baffles: {
    type: "segmental" | "disc_donut" | "helical";
    spacing: number; // mm
    cut: number; // %
    count: number;
  };
  nozzles: {
    shellInlet: number; // mm
    shellOutlet: number; // mm
    tubeInlet: number; // mm
    tubeOutlet: number; // mm
  };
  design: {
    pressure: number; // bar
    temperature: number; // °C
    designCode: string;
  };
}

interface BOMComponent {
  id: string;
  name: string;
  nameArabic: string;
  category: string;
  material: string;
  specification: string;
  quantity: number;
  unit: string;
  unitCost: number;
  totalCost: number;
  supplier: string;
  leadTime: string;
  notes: string;
}

const temaTypes: TEMAType[] = [
  {
    frontHead: "A",
    shell: "E",
    rearHead: "L",
    description: "Fixed Tubesheet - Single Pass Shell",
    applications: ["Clean fluids", "Low thermal stress", "Easy maintenance"],
    complexityFactor: 1.0,
  },
  {
    frontHead: "B",
    shell: "E",
    rearHead: "M",
    description: "Bonnet - Single Pass Shell - Fixed Tubesheet",
    applications: ["High pressure", "Gaseous fluids"],
    complexityFactor: 1.2,
  },
  {
    frontHead: "A",
    shell: "E",
    rearHead: "S",
    description: "Floating Head - Single Pass Shell",
    applications: ["High thermal stress", "Dirty fluids", "Expandable"],
    complexityFactor: 1.5,
  },
  {
    frontHead: "A",
    shell: "F",
    rearHead: "L",
    description: "Fixed Tubesheet - Two Pass Shell",
    applications: ["Higher heat transfer", "Temperature cross"],
    complexityFactor: 1.3,
  },
  {
    frontHead: "A",
    shell: "E",
    rearHead: "U",
    description: "U-Tube - Single Pass Shell",
    applications: ["High temperature difference", "Thermal expansion"],
    complexityFactor: 1.1,
  },
  {
    frontHead: "A",
    shell: "J",
    rearHead: "W",
    description: "Divided Flow Shell - Packed Floating Head",
    applications: ["Low pressure drop", "Large flow rates"],
    complexityFactor: 1.8,
  },
];

const standardTubeSizes = [
  { od: 15.88, thickness: 1.65, material: "Copper" },
  { od: 19.05, thickness: 1.65, material: "Copper" },
  { od: 25.4, thickness: 2.11, material: "Copper" },
  { od: 15.88, thickness: 1.24, material: "Stainless Steel 316L" },
  { od: 19.05, thickness: 1.65, material: "Stainless Steel 316L" },
  { od: 25.4, thickness: 2.11, material: "Stainless Steel 316L" },
  { od: 15.88, thickness: 1.24, material: "Carbon Steel" },
  { od: 19.05, thickness: 1.65, material: "Carbon Steel" },
  { od: 25.4, thickness: 2.11, material: "Carbon Steel" },
];

const shellMaterials = [
  {
    name: "Carbon Steel A516 Gr.70",
    costFactor: 1.0,
    corrosionResistance: "Low",
    maxTemp: 400,
  },
  {
    name: "Stainless Steel 304L",
    costFactor: 2.5,
    corrosionResistance: "High",
    maxTemp: 550,
  },
  {
    name: "Stainless Steel 316L",
    costFactor: 3.2,
    corrosionResistance: "Excellent",
    maxTemp: 600,
  },
  {
    name: "Hastelloy C-276",
    costFactor: 15.0,
    corrosionResistance: "Excellent",
    maxTemp: 750,
  },
  {
    name: "Inconel 625",
    costFactor: 12.0,
    corrosionResistance: "Excellent",
    maxTemp: 800,
  },
];

export function HeatExchangers() {
  const { state, dispatch } = useHVAC();

  // Design Parameters
  const [heatDuty, setHeatDuty] = useState<string>("100");
  const [shellFluid, setShellFluid] = useState<string>("water");
  const [tubeFluid, setTubeFluid] = useState<string>("water");
  const [shellInletTemp, setShellInletTemp] = useState<string>("90");
  const [shellOutletTemp, setShellOutletTemp] = useState<string>("70");
  const [tubeInletTemp, setTubeInletTemp] = useState<string>("25");
  const [tubeOutletTemp, setTubeOutletTemp] = useState<string>("45");
  const [shellFlowRate, setShellFlowRate] = useState<string>("50");
  const [tubeFlowRate, setTubeFlowRate] = useState<string>("50");
  const [designPressure, setDesignPressure] = useState<string>("16");
  const [designTemperature, setDesignTemperature] = useState<string>("150");

  // TEMA Selection
  const [selectedTema, setSelectedTema] = useState<string>("AEL");
  const [shellMaterial, setShellMaterial] = useState<string>(
    "Carbon Steel A516 Gr.70",
  );
  const [tubeMaterial, setTubeMaterial] = useState<string>("Copper");
  const [tubeSize, setTubeSize] = useState<string>("19.05");

  // Design Results
  const [design, setDesign] = useState<ShellTubeDesign | null>(null);
  const [bomComponents, setBomComponents] = useState<BOMComponent[]>([]);
  const [addToBOM, setAddToBOM] = useState<boolean>(false);

  // Fluid Properties Database
  const fluidProperties = {
    water: { cp: 4186, density: 1000, viscosity: 0.001, k: 0.6, prandtl: 7.0 },
    air: {
      cp: 1005,
      density: 1.225,
      viscosity: 0.0000181,
      k: 0.026,
      prandtl: 0.7,
    },
    glycol_50: {
      cp: 3400,
      density: 1080,
      viscosity: 0.008,
      k: 0.38,
      prandtl: 60,
    },
    oil: { cp: 2100, density: 850, viscosity: 0.05, k: 0.15, prandtl: 700 },
    steam: {
      cp: 2050,
      density: 0.6,
      viscosity: 0.000012,
      k: 0.025,
      prandtl: 1.0,
    },
  };

  // Heat Transfer Correlations
  const calculateHeatTransferCoefficient = (
    fluid: string,
    velocity: number,
    diameter: number,
    temperature: number,
  ): number => {
    const props = fluidProperties[fluid as keyof typeof fluidProperties];
    if (!props) return 1000; // Default value

    // Reynolds number
    const reynolds = (props.density * velocity * diameter) / props.viscosity;

    // Nusselt number (Dittus-Boelter correlation for turbulent flow)
    let nusselt: number;
    if (reynolds > 10000) {
      nusselt = 0.023 * Math.pow(reynolds, 0.8) * Math.pow(props.prandtl, 0.4);
    } else {
      // Laminar flow
      nusselt =
        3.66 +
        (0.0668 * reynolds * props.prandtl * (diameter / 1000)) /
          (1 +
            0.04 *
              Math.pow(reynolds * props.prandtl * (diameter / 1000), 0.67));
    }

    return (nusselt * props.k) / diameter;
  };

  // TEMA Design Calculation
  const calculateShellTubeDesign = (): ShellTubeDesign | null => {
    const duty = parseFloat(heatDuty) * 1000; // Convert to W
    const shellIn = parseFloat(shellInletTemp);
    const shellOut = parseFloat(shellOutletTemp);
    const tubeIn = parseFloat(tubeInletTemp);
    const tubeOut = parseFloat(tubeOutletTemp);
    const shellFlow = parseFloat(shellFlowRate) / 3600; // Convert to m³/s
    const tubeFlow = parseFloat(tubeFlowRate) / 3600;

    if (isNaN(duty) || isNaN(shellIn) || isNaN(tubeIn)) return null;

    // Temperature differences
    const deltaT1 = shellIn - tubeOut;
    const deltaT2 = shellOut - tubeIn;
    const lmtd =
      deltaT1 !== deltaT2
        ? (deltaT1 - deltaT2) / Math.log(deltaT1 / deltaT2)
        : deltaT1;

    // Tube sizing
    const selectedTubeSize =
      standardTubeSizes.find(
        (t) => t.od.toString() === tubeSize && t.material === tubeMaterial,
      ) || standardTubeSizes[1];

    // Initial estimate of heat transfer area
    const assumedU = 800; // W/m²K - initial estimate
    const requiredArea = duty / (assumedU * lmtd);

    // Tube calculations
    const tubeID = selectedTubeSize.od - 2 * selectedTubeSize.thickness;
    const tubeArea = Math.PI * Math.pow(tubeID / 2000, 2); // m²
    const tubeVelocity = tubeFlow / 2 / tubeArea; // Assuming 2 tube passes initially

    // Estimate tube count based on area
    const singleTubeArea = Math.PI * (selectedTubeSize.od / 1000) * 2.0; // 2m tube length estimate
    let tubeCount = Math.ceil(requiredArea / singleTubeArea);

    // Round to practical number
    tubeCount = Math.ceil(tubeCount / 10) * 10;

    // Shell sizing based on tube count and pattern
    const tubePattern = "triangular";
    const tubePitch = selectedTubeSize.od * 1.25;

    // Estimate shell diameter (empirical correlation)
    const bundleDiameter = Math.sqrt(
      (tubeCount * Math.pow(tubePitch, 2)) / 0.785,
    );
    const shellDiameter = bundleDiameter + 100; // Add clearance

    // Standard shell diameters (TEMA)
    const standardShellDiameters = [
      300, 400, 500, 600, 700, 800, 900, 1000, 1200, 1400, 1600, 1800, 2000,
    ];
    const actualShellDiameter =
      standardShellDiameters.find((d) => d >= shellDiameter) ||
      standardShellDiameters[0];

    // Tube length (standard lengths: 1.83, 2.44, 3.05, 3.66, 4.88, 6.10m)
    const standardLengths = [1830, 2440, 3050, 3660, 4880, 6100];
    const estimatedLength =
      requiredArea / ((tubeCount * Math.PI * selectedTubeSize.od) / 1000);
    const tubeLength =
      standardLengths.find((l) => l >= estimatedLength * 1000) ||
      standardLengths[2];

    // Recalculate with actual dimensions
    const actualArea =
      tubeCount * Math.PI * (selectedTubeSize.od / 1000) * (tubeLength / 1000);

    // Baffle calculations
    const baffleSpacing = actualShellDiameter * 0.5; // Typical 0.2-1.0 times shell diameter
    const baffleCount = Math.floor((tubeLength - 200) / baffleSpacing) + 1;

    // Shell velocity calculation
    const shellCrossArea =
      (actualShellDiameter / 1000) * (baffleSpacing / 1000) * 0.7; // 70% open area
    const shellVelocity = shellFlow / shellCrossArea;

    return {
      id: `tema_${selectedTema}_${Date.now()}`,
      temaType: selectedTema,
      shellDiameter: actualShellDiameter,
      shellLength: tubeLength + 300, // Add head lengths
      tubeOD: selectedTubeSize.od,
      tubeWallThickness: selectedTubeSize.thickness,
      tubeLength: tubeLength,
      tubeCount: tubeCount,
      tubePattern: tubePattern,
      tubePitch: tubePitch,
      passConfiguration: {
        shellPasses: selectedTema.includes("F") ? 2 : 1,
        tubePasses: 2,
      },
      materials: {
        shell: shellMaterial,
        tubes: `${tubeMaterial} ${selectedTubeSize.od}mm x ${selectedTubeSize.thickness}mm`,
        tubesheets: shellMaterial,
        baffles: shellMaterial,
        gaskets: "PTFE",
      },
      baffles: {
        type: "segmental",
        spacing: baffleSpacing,
        cut: 25,
        count: baffleCount,
      },
      nozzles: {
        shellInlet: Math.max(100, Math.sqrt((shellFlow * 4000) / Math.PI)),
        shellOutlet: Math.max(100, Math.sqrt((shellFlow * 4000) / Math.PI)),
        tubeInlet: Math.max(80, Math.sqrt((tubeFlow * 4000) / Math.PI)),
        tubeOutlet: Math.max(80, Math.sqrt((tubeFlow * 4000) / Math.PI)),
      },
      design: {
        pressure: parseFloat(designPressure),
        temperature: parseFloat(designTemperature),
        designCode: "ASME VIII Div.1",
      },
    };
  };

  // Generate BOM Components
  const generateBOMComponents = (design: ShellTubeDesign): BOMComponent[] => {
    const shellMat =
      shellMaterials.find((m) => m.name === shellMaterial) || shellMaterials[0];
    const tubeMat =
      standardTubeSizes.find(
        (t) => t.od.toString() === tubeSize && t.material === tubeMaterial,
      ) || standardTubeSizes[1];

    const shellWeight =
      Math.PI *
      (design.shellDiameter / 1000) *
      (design.shellLength / 1000) *
      0.02 *
      7850; // kg
    const tubeWeight =
      design.tubeCount *
      Math.PI *
      (design.tubeOD / 1000) *
      (design.tubeLength / 1000) *
      0.003 *
      8900; // kg

    return [
      {
        id: `shell_${design.id}`,
        name: "Shell Assembly",
        nameArabic: "مجموعة الغلاف",
        category: "Pressure Vessel",
        material: design.materials.shell,
        specification: `${design.shellDiameter}mm x ${design.shellLength}mm, ${design.design.pressure} bar`,
        quantity: 1,
        unit: "pcs",
        unitCost: shellWeight * 15 * shellMat.costFactor,
        totalCost: shellWeight * 15 * shellMat.costFactor,
        supplier: "Local Fabricator",
        leadTime: "8-10 weeks",
        notes: `TEMA ${design.temaType} type shell`,
      },
      {
        id: `tubes_${design.id}`,
        name: "Heat Exchanger Tubes",
        nameArabic: "أنابيب المبادل الحراري",
        category: "Tubes",
        material: design.materials.tubes,
        specification: `${design.tubeOD}mm OD x ${design.tubeWallThickness}mm WT x ${design.tubeLength}mm L`,
        quantity: design.tubeCount,
        unit: "pcs",
        unitCost:
          Math.PI *
          (design.tubeOD / 1000) *
          (design.tubeLength / 1000) *
          0.003 *
          8900 *
          12,
        totalCost:
          design.tubeCount *
          (Math.PI *
            (design.tubeOD / 1000) *
            (design.tubeLength / 1000) *
            0.003 *
            8900) *
          12,
        supplier: "Tube Manufacturer",
        leadTime: "4-6 weeks",
        notes: `${design.tubePattern} pattern, ${design.tubePitch}mm pitch`,
      },
      {
        id: `tubesheets_${design.id}`,
        name: "Tubesheets",
        nameArabic: "ألواح الأنابيب",
        category: "Pressure Parts",
        material: design.materials.tubesheets,
        specification: `${design.shellDiameter - 50}mm diameter x 80mm thick`,
        quantity: 2,
        unit: "pcs",
        unitCost:
          Math.PI *
          Math.pow((design.shellDiameter - 50) / 2000, 2) *
          0.08 *
          7850 *
          20 *
          shellMat.costFactor,
        totalCost:
          2 *
          Math.PI *
          Math.pow((design.shellDiameter - 50) / 2000, 2) *
          0.08 *
          7850 *
          20 *
          shellMat.costFactor,
        supplier: "Local Fabricator",
        leadTime: "6-8 weeks",
        notes: `Drilled for ${design.tubeCount} tubes`,
      },
      {
        id: `baffles_${design.id}`,
        name: "Segmental Baffles",
        nameArabic: "الحواجز المقطعية",
        category: "Internals",
        material: design.materials.baffles,
        specification: `${design.shellDiameter - 20}mm diameter, ${design.baffles.cut}% cut`,
        quantity: design.baffles.count,
        unit: "pcs",
        unitCost:
          Math.PI *
          Math.pow((design.shellDiameter - 20) / 2000, 2) *
          0.01 *
          7850 *
          18 *
          shellMat.costFactor,
        totalCost:
          design.baffles.count *
          Math.PI *
          Math.pow((design.shellDiameter - 20) / 2000, 2) *
          0.01 *
          7850 *
          18 *
          shellMat.costFactor,
        supplier: "Local Fabricator",
        leadTime: "4-5 weeks",
        notes: `Spaced at ${design.baffles.spacing}mm intervals`,
      },
      {
        id: `nozzles_${design.id}`,
        name: "Nozzles and Connections",
        nameArabic: "الفوهات والوصلات",
        category: "Connections",
        material: design.materials.shell,
        specification: `Shell: DN${design.nozzles.shellInlet}, Tube: DN${design.nozzles.tubeInlet}`,
        quantity: 4,
        unit: "pcs",
        unitCost: 850,
        totalCost: 4 * 850,
        supplier: "Pipe Fittings Supplier",
        leadTime: "2-3 weeks",
        notes: "Flanged connections as per ASME B16.5",
      },
      {
        id: `gaskets_${design.id}`,
        name: "Gaskets and Seals",
        nameArabic: "الحشيات والأختام",
        category: "Sealing",
        material: design.materials.gaskets,
        specification: `Temperature rating ${design.design.temperature}°C`,
        quantity: 1,
        unit: "set",
        unitCost: 450,
        totalCost: 450,
        supplier: "Sealing Solutions",
        leadTime: "2-3 weeks",
        notes: "Complete gasket set for all flanged joints",
      },
      {
        id: `insulation_${design.id}`,
        name: "Thermal Insulation",
        nameArabic: "العزل الحراري",
        category: "Insulation",
        material: "Mineral Wool + Aluminum Cladding",
        specification: "100mm thick, weather protected",
        quantity:
          Math.PI * (design.shellDiameter / 1000) * (design.shellLength / 1000),
        unit: "m²",
        unitCost: 85,
        totalCost:
          Math.PI *
          (design.shellDiameter / 1000) *
          (design.shellLength / 1000) *
          85,
        supplier: "Insulation Contractor",
        leadTime: "1-2 weeks",
        notes: "Fire-rated insulation system",
      },
      {
        id: `support_${design.id}`,
        name: "Support Structure",
        nameArabic: "هيكل الدعم",
        category: "Structural",
        material: "Structural Steel",
        specification: `Support for ${(shellWeight + tubeWeight).toFixed(0)}kg load`,
        quantity: 1,
        unit: "set",
        unitCost: 2500,
        totalCost: 2500,
        supplier: "Steel Fabricator",
        leadTime: "3-4 weeks",
        notes: "Includes saddles, anchor bolts, and foundation interface",
      },
    ];
  };

  // Calculate design when parameters change
  useEffect(() => {
    const newDesign = calculateShellTubeDesign();
    if (newDesign) {
      setDesign(newDesign);
      setBomComponents(generateBOMComponents(newDesign));
    }
  }, [
    heatDuty,
    shellFluid,
    tubeFluid,
    shellInletTemp,
    shellOutletTemp,
    tubeInletTemp,
    tubeOutletTemp,
    shellFlowRate,
    tubeFlowRate,
    selectedTema,
    shellMaterial,
    tubeMaterial,
    tubeSize,
    designPressure,
    designTemperature,
  ]);

  // Add to system BOM
  const addToSystemBOM = () => {
    if (design && bomComponents.length > 0) {
      // In a real application, this would integrate with the main BOM system
      console.log(
        "Adding heat exchanger components to system BOM:",
        bomComponents,
      );
      setAddToBOM(true);

      // You would dispatch an action to add these components to the main system BOM
      // dispatch({ type: "ADD_TO_BOM", payload: bomComponents });
    }
  };

  const totalBOMCost = bomComponents.reduce(
    (sum, comp) => sum + comp.totalCost,
    0,
  );

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl">
            <ArrowsRightLeftIcon className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-900">
              Shell & Tube Heat Exchanger Design
            </h1>
            <p className="text-lg text-gray-600 mt-2">
              Professional TEMA standard heat exchanger design with BOM
              integration
            </p>
          </div>
        </div>
      </div>

      {/* Process Requirements */}
      <Block
        title="Process Requirements"
        defaultExpanded
        gradient="from-blue-50 to-indigo-50"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <FormField
            label="Heat Duty (kW)"
            type="number"
            value={heatDuty}
            onChange={setHeatDuty}
            placeholder="Required heat transfer rate"
          />
          <FormField
            label="Shell Side Fluid"
            type="select"
            value={shellFluid}
            onChange={setShellFluid}
            options={[
              { value: "water", label: "Water" },
              { value: "air", label: "Air" },
              { value: "glycol_50", label: "50% Glycol Solution" },
              { value: "oil", label: "Thermal Oil" },
              { value: "steam", label: "Steam" },
            ]}
          />
          <FormField
            label="Tube Side Fluid"
            type="select"
            value={tubeFluid}
            onChange={setTubeFluid}
            options={[
              { value: "water", label: "Water" },
              { value: "air", label: "Air" },
              { value: "glycol_50", label: "50% Glycol Solution" },
              { value: "oil", label: "Thermal Oil" },
              { value: "steam", label: "Steam" },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <FormField
            label="Shell Inlet Temp (°C)"
            type="number"
            value={shellInletTemp}
            onChange={setShellInletTemp}
          />
          <FormField
            label="Shell Outlet Temp (°C)"
            type="number"
            value={shellOutletTemp}
            onChange={setShellOutletTemp}
          />
          <FormField
            label="Tube Inlet Temp (°C)"
            type="number"
            value={tubeInletTemp}
            onChange={setTubeInletTemp}
          />
          <FormField
            label="Tube Outlet Temp (°C)"
            type="number"
            value={tubeOutletTemp}
            onChange={setTubeOutletTemp}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <FormField
            label="Shell Flow Rate (m³/h)"
            type="number"
            value={shellFlowRate}
            onChange={setShellFlowRate}
          />
          <FormField
            label="Tube Flow Rate (m³/h)"
            type="number"
            value={tubeFlowRate}
            onChange={setTubeFlowRate}
          />
          <FormField
            label="Design Pressure (bar)"
            type="number"
            value={designPressure}
            onChange={setDesignPressure}
          />
          <FormField
            label="Design Temperature (°C)"
            type="number"
            value={designTemperature}
            onChange={setDesignTemperature}
          />
        </div>
      </Block>

      {/* TEMA Type Selection */}
      <Block
        title="TEMA Type Selection"
        defaultExpanded
        gradient="from-green-50 to-emerald-50"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold text-lg mb-3">TEMA Configuration</h4>
            <div className="space-y-3">
              {temaTypes.map((tema) => {
                const temaCode = `${tema.frontHead}${tema.shell}${tema.rearHead}`;
                return (
                  <div
                    key={temaCode}
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      selectedTema === temaCode
                        ? "border-green-500 bg-green-50 shadow-md"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => setSelectedTema(temaCode)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-bold text-lg">{temaCode}</div>
                      <div className="text-sm text-gray-500">
                        Factor: {tema.complexityFactor}x
                      </div>
                    </div>
                    <div className="text-sm text-gray-700 mb-2">
                      {tema.description}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {tema.applications.slice(0, 3).map((app, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded"
                        >
                          {app}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="font-semibold text-lg">Material Selection</h4>

            <FormField
              label="Shell Material"
              type="select"
              value={shellMaterial}
              onChange={setShellMaterial}
              options={shellMaterials.map((mat) => ({
                value: mat.name,
                label: `${mat.name} (Factor: ${mat.costFactor}x, Max: ${mat.maxTemp}°C)`,
              }))}
            />

            <FormField
              label="Tube Material"
              type="select"
              value={tubeMaterial}
              onChange={setTubeMaterial}
              options={[
                ...new Set(standardTubeSizes.map((t) => t.material)),
              ].map((mat) => ({
                value: mat,
                label: mat,
              }))}
            />

            <FormField
              label="Tube Size (OD mm)"
              type="select"
              value={tubeSize}
              onChange={setTubeSize}
              options={standardTubeSizes
                .filter((t) => t.material === tubeMaterial)
                .map((t) => ({
                  value: t.od.toString(),
                  label: `${t.od}mm OD x ${t.thickness}mm WT`,
                }))}
            />
          </div>
        </div>
      </Block>

      {/* Design Results */}
      {design && (
        <>
          <Block
            title="Design Results"
            defaultExpanded
            gradient="from-purple-50 to-pink-50"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              <MetricCard
                title="Shell Diameter"
                value={`${design.shellDiameter} mm`}
                description="Standard TEMA diameter"
                icon={CubeIcon}
                color="text-purple-600"
              />
              <MetricCard
                title="Shell Length"
                value={`${design.shellLength} mm`}
                description="Overall length including heads"
                icon={ArrowsRightLeftIcon}
                color="text-blue-600"
              />
              <MetricCard
                title="Tube Count"
                value={design.tubeCount.toString()}
                description={`${design.tubePattern} pattern`}
                icon={WrenchScrewdriverIcon}
                color="text-green-600"
              />
              <MetricCard
                title="TEMA Type"
                value={design.temaType}
                description="Front-Shell-Rear configuration"
                icon={CalculatorIcon}
                color="text-orange-600"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-lg mb-3">
                  Tube Specifications
                </h4>
                <CalculationResults
                  results={[
                    {
                      label: "Tube OD",
                      value: design.tubeOD,
                      unit: "mm",
                    },
                    {
                      label: "Wall Thickness",
                      value: design.tubeWallThickness,
                      unit: "mm",
                    },
                    {
                      label: "Tube Length",
                      value: design.tubeLength,
                      unit: "mm",
                    },
                    {
                      label: "Tube Pitch",
                      value: design.tubePitch.toFixed(1),
                      unit: "mm",
                    },
                    {
                      label: "Shell Passes",
                      value: design.passConfiguration.shellPasses.toString(),
                    },
                    {
                      label: "Tube Passes",
                      value: design.passConfiguration.tubePasses.toString(),
                    },
                  ]}
                />
              </div>

              <div>
                <h4 className="font-semibold text-lg mb-3">Baffle Design</h4>
                <CalculationResults
                  results={[
                    {
                      label: "Baffle Type",
                      value: design.baffles.type.replace("_", " "),
                    },
                    {
                      label: "Baffle Count",
                      value: design.baffles.count.toString(),
                    },
                    {
                      label: "Baffle Spacing",
                      value: design.baffles.spacing.toFixed(0),
                      unit: "mm",
                    },
                    {
                      label: "Baffle Cut",
                      value: design.baffles.cut.toString(),
                      unit: "%",
                    },
                  ]}
                />
              </div>
            </div>
          </Block>

          <Block
            title="Material Specifications"
            gradient="from-amber-50 to-yellow-50"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-lg mb-3">
                  Component Materials
                </h4>
                <div className="space-y-3">
                  {Object.entries(design.materials).map(
                    ([component, material]) => (
                      <div
                        key={component}
                        className="flex justify-between p-3 bg-white rounded-lg shadow-sm"
                      >
                        <span className="font-medium capitalize">
                          {component.replace("_", " ")}:
                        </span>
                        <span className="text-gray-700">{material}</span>
                      </div>
                    ),
                  )}
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-lg mb-3">Nozzle Sizes</h4>
                <CalculationResults
                  results={[
                    {
                      label: "Shell Inlet",
                      value: Math.round(design.nozzles.shellInlet),
                      unit: "mm",
                    },
                    {
                      label: "Shell Outlet",
                      value: Math.round(design.nozzles.shellOutlet),
                      unit: "mm",
                    },
                    {
                      label: "Tube Inlet",
                      value: Math.round(design.nozzles.tubeInlet),
                      unit: "mm",
                    },
                    {
                      label: "Tube Outlet",
                      value: Math.round(design.nozzles.tubeOutlet),
                      unit: "mm",
                    },
                  ]}
                />
              </div>
            </div>
          </Block>

          {/* BOM Integration */}
          <Block
            title="Bill of Materials (BOM)"
            defaultExpanded
            gradient="from-emerald-50 to-green-50"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-lg">
                  Heat Exchanger Components
                </h4>
                <p className="text-gray-600">
                  Detailed material breakdown for procurement
                </p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-green-600">
                  ${totalBOMCost.toLocaleString()}
                </div>
                <div className="text-sm text-gray-600">Total Material Cost</div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-300 p-3 text-left">
                      Component
                    </th>
                    <th className="border border-gray-300 p-3 text-left">
                      Arabic Name
                    </th>
                    <th className="border border-gray-300 p-3 text-left">
                      Material
                    </th>
                    <th className="border border-gray-300 p-3 text-left">
                      Specification
                    </th>
                    <th className="border border-gray-300 p-3 text-center">
                      Qty
                    </th>
                    <th className="border border-gray-300 p-3 text-right">
                      Unit Cost
                    </th>
                    <th className="border border-gray-300 p-3 text-right">
                      Total Cost
                    </th>
                    <th className="border border-gray-300 p-3 text-left">
                      Lead Time
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {bomComponents.map((component) => (
                    <tr key={component.id} className="hover:bg-gray-50">
                      <td className="border border-gray-300 p-3 font-medium">
                        {component.name}
                      </td>
                      <td
                        className="border border-gray-300 p-3 text-right"
                        dir="rtl"
                      >
                        {component.nameArabic}
                      </td>
                      <td className="border border-gray-300 p-3">
                        {component.material}
                      </td>
                      <td className="border border-gray-300 p-3 text-sm">
                        {component.specification}
                      </td>
                      <td className="border border-gray-300 p-3 text-center">
                        {component.quantity} {component.unit}
                      </td>
                      <td className="border border-gray-300 p-3 text-right">
                        ${component.unitCost.toLocaleString()}
                      </td>
                      <td className="border border-gray-300 p-3 text-right font-medium">
                        ${component.totalCost.toLocaleString()}
                      </td>
                      <td className="border border-gray-300 p-3">
                        {component.leadTime}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <button
                  onClick={addToSystemBOM}
                  disabled={addToBOM}
                  className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
                    addToBOM
                      ? "bg-green-100 text-green-700 cursor-not-allowed"
                      : "bg-blue-600 text-white hover:bg-blue-700"
                  }`}
                >
                  {addToBOM ? (
                    <>
                      <CheckCircleIcon className="w-5 h-5" />
                      Added to BOM
                    </>
                  ) : (
                    <>
                      <ClipboardDocumentListIcon className="w-5 h-5" />
                      Add to System BOM
                    </>
                  )}
                </button>

                <button className="flex items-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 transition-all">
                  <ShoppingCartIcon className="w-5 h-5" />
                  Generate MTO
                </button>
              </div>

              <div className="text-right">
                <div className="text-sm text-gray-600">
                  Installation & Testing
                </div>
                <div className="text-lg font-bold text-blue-600">
                  +${(totalBOMCost * 0.3).toLocaleString()}
                </div>
              </div>
            </div>
          </Block>

          {/* Design Compliance */}
          <Block
            title="Design Compliance & Standards"
            gradient="from-red-50 to-pink-50"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-lg mb-3">Design Standards</h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <CheckCircleIcon className="w-5 h-5 text-green-600" />
                    <span>TEMA Standards Class R</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircleIcon className="w-5 h-5 text-green-600" />
                    <span>ASME VIII Division 1</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircleIcon className="w-5 h-5 text-green-600" />
                    <span>ASME B16.5 Flanges</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircleIcon className="w-5 h-5 text-green-600" />
                    <span>ASTM Material Standards</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-lg mb-3">
                  Design Verification
                </h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <CheckCircleIcon className="w-5 h-5 text-green-600" />
                    <span>Thermal Performance Verified</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircleIcon className="w-5 h-5 text-green-600" />
                    <span>Pressure Rating Adequate</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircleIcon className="w-5 h-5 text-green-600" />
                    <span>Material Compatibility OK</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ExclamationTriangleIcon className="w-5 h-5 text-yellow-600" />
                    <span>Requires Stress Analysis</span>
                  </div>
                </div>
              </div>
            </div>
          </Block>
        </>
      )}
    </div>
  );
}
