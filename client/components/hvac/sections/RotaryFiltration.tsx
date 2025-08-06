import React, { useState, useMemo } from "react";
import { Block } from "../shared/Block";
import { FormField } from "../shared/FormField";
import { CalculationResults } from "../shared/CalculationResults";
import { useHVAC } from "../../../context/HVACContext";
import {
  FunnelIcon,
  CogIcon,
  ChartBarIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ArrowPathIcon,
  ClockIcon,
  CurrencyDollarIcon,
  WrenchScrewdriverIcon,
  ShieldCheckIcon,
  BuildingStorefrontIcon,
  FireIcon,
  ClipboardDocumentListIcon,
  CloudArrowUpIcon,
  DocumentArrowUpIcon,
  BeakerIcon,
  ScaleIcon,
  LinkIcon,
  MagnifyingGlassIcon,
  ArrowsRightLeftIcon,
  XMarkIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";

interface RotaryFilter {
  id: string;
  model: string;
  manufacturer: string;
  type: "bag" | "cartridge" | "hepa" | "electrostatic" | "ceramic";
  diameter: number; // meters
  length: number; // meters
  filterArea: number; // m²
  maxAirflow: number; // m³/h
  efficiency: {
    dust: number; // %
    fiber: number; // %
    pm25: number; // %
    pm10: number; // %
  };
  pressureDrop: {
    clean: number; // Pa
    dirty: number; // Pa
  };
  rotationSpeed: number; // rpm
  material: string;
  washingSystem: boolean;
  selfCleaning: boolean;
  power: number; // kW
  weight: number; // kg
  cost: number; // USD
  maintenanceInterval: number; // hours
  lifespan: number; // years
  applications: string[];
  textileIndustryRating: number; // 1-10
  isUploaded?: boolean;
  uploadedAt?: string;
  customFeatures?: string[];
}

interface UploadedFilterData {
  id: string;
  name: string;
  specifications: any;
  features: string[];
  performanceData: any;
  uploadedAt: string;
  fileType: string;
  originalFileName: string;
}

const rotaryFiltersDatabase: RotaryFilter[] = [
  {
    id: "textile_premium_rf200",
    model: "TextileMax RF-200",
    manufacturer: "Industrial Air Systems",
    type: "bag",
    diameter: 2.0,
    length: 4.0,
    filterArea: 200,
    maxAirflow: 15000,
    efficiency: { dust: 99.5, fiber: 99.8, pm25: 95.0, pm10: 98.5 },
    pressureDrop: { clean: 150, dirty: 450 },
    rotationSpeed: 2,
    material: "PTFE Membrane",
    washingSystem: true,
    selfCleaning: true,
    power: 5.5,
    weight: 850,
    cost: 45000,
    maintenanceInterval: 2000,
    lifespan: 8,
    applications: [
      "Textile Manufacturing",
      "Cotton Processing",
      "Synthetic Fiber",
    ],
    textileIndustryRating: 10,
  },
  {
    id: "cotton_dust_rf150",
    model: "CottonGuard RF-150",
    manufacturer: "Textile Filtration Co.",
    type: "cartridge",
    diameter: 1.8,
    length: 3.5,
    filterArea: 150,
    maxAirflow: 12000,
    efficiency: { dust: 99.2, fiber: 99.6, pm25: 92.0, pm10: 97.0 },
    pressureDrop: { clean: 120, dirty: 380 },
    rotationSpeed: 3,
    material: "Polyester with PTFE",
    washingSystem: true,
    selfCleaning: false,
    power: 4.0,
    weight: 650,
    cost: 32000,
    maintenanceInterval: 1500,
    lifespan: 6,
    applications: ["Cotton Mills", "Yarn Production", "Weaving"],
    textileIndustryRating: 9,
  },
  {
    id: "hepa_precision_rf100",
    model: "PrecisionAir RF-100H",
    manufacturer: "HEPA Solutions",
    type: "hepa",
    diameter: 1.5,
    length: 3.0,
    filterArea: 100,
    maxAirflow: 8000,
    efficiency: { dust: 99.97, fiber: 99.99, pm25: 99.97, pm10: 99.99 },
    pressureDrop: { clean: 200, dirty: 600 },
    rotationSpeed: 1.5,
    material: "Glass Fiber HEPA",
    washingSystem: false,
    selfCleaning: true,
    power: 3.5,
    weight: 480,
    cost: 55000,
    maintenanceInterval: 3000,
    lifespan: 10,
    applications: ["Clean Rooms", "Quality Control", "Sensitive Processes"],
    textileIndustryRating: 8,
  },
  {
    id: "electrostatic_rf250",
    model: "ElectroClean RF-250",
    manufacturer: "Advanced Filtration",
    type: "electrostatic",
    diameter: 2.2,
    length: 4.5,
    filterArea: 250,
    maxAirflow: 18000,
    efficiency: { dust: 98.5, fiber: 98.8, pm25: 96.5, pm10: 99.0 },
    pressureDrop: { clean: 100, dirty: 300 },
    rotationSpeed: 2.5,
    material: "Electrostatic Media",
    washingSystem: true,
    selfCleaning: true,
    power: 7.2,
    weight: 950,
    cost: 65000,
    maintenanceInterval: 2500,
    lifespan: 12,
    applications: ["Heavy Dust", "Fiber Processing", "Industrial Scale"],
    textileIndustryRating: 9,
  },
  {
    id: "ceramic_durable_rf180",
    model: "CeramicPro RF-180",
    manufacturer: "Durable Filters Inc.",
    type: "ceramic",
    diameter: 1.9,
    length: 3.8,
    filterArea: 180,
    maxAirflow: 13500,
    efficiency: { dust: 99.0, fiber: 99.3, pm25: 90.0, pm10: 96.0 },
    pressureDrop: { clean: 180, dirty: 420 },
    rotationSpeed: 2.2,
    material: "Ceramic Membrane",
    washingSystem: true,
    selfCleaning: true,
    power: 6.0,
    weight: 780,
    cost: 48000,
    maintenanceInterval: 4000,
    lifespan: 15,
    applications: ["High Temperature", "Chemical Resistance", "Long Term"],
    textileIndustryRating: 7,
  },
];

// Textile dust characteristics
const textileDustTypes = {
  cotton: { density: 1.5, size_range: "0.5-50μm", challenge_level: "high" },
  polyester: { density: 1.38, size_range: "1-30μm", challenge_level: "medium" },
  wool: { density: 1.3, size_range: "2-100μm", challenge_level: "high" },
  silk: { density: 1.25, size_range: "0.5-20μm", challenge_level: "medium" },
  synthetic: { density: 1.4, size_range: "0.3-40μm", challenge_level: "high" },
  mixed: {
    density: 1.35,
    size_range: "0.3-100μm",
    challenge_level: "very_high",
  },
};

export function RotaryFiltration() {
  const { state, dispatch } = useHVAC();

  // Filter selection criteria
  const [requiredAirflow, setRequiredAirflow] = useState<string>("12000");
  const [dustType, setDustType] = useState<string>("cotton");
  const [dustConcentration, setDustConcentration] = useState<string>("50"); // mg/m³
  const [efficiencyTarget, setEfficiencyTarget] = useState<string>("99");
  const [maxPressureDrop, setMaxPressureDrop] = useState<string>("400");
  const [operatingHours, setOperatingHours] = useState<string>("16"); // hours per day

  // Environmental conditions
  const [temperature, setTemperature] = useState<string>("25");
  const [humidity, setHumidity] = useState<string>("65");
  const [chemicalExposure, setChemicalExposure] = useState<boolean>(false);
  const [highDustLoad, setHighDustLoad] = useState<boolean>(true);

  // Selected filter
  const [selectedFilter, setSelectedFilter] = useState<string>("");

  // Filter dimension selection
  const [selectedFilterLength, setSelectedFilterLength] =
    useState<string>("3.4");
  const [selectedFilterDiameter, setSelectedFilterDiameter] =
    useState<string>("2.5");
  const [filterCount, setFilterCount] = useState<string>("1");

  // Advanced calculations
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);

  // Upload functionality
  const [uploadedFilters, setUploadedFilters] = useState<UploadedFilterData[]>(
    [],
  );
  const [showUploadSection, setShowUploadSection] = useState<boolean>(false);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState<boolean>(false);

  // Feature relationship analysis
  const [showFeatureAnalysis, setShowFeatureAnalysis] =
    useState<boolean>(false);
  const [selectedFiltersForComparison, setSelectedFiltersForComparison] =
    useState<string[]>([]);
  const [featureMatrix, setFeatureMatrix] = useState<any>(null);

  // Economic analysis
  const [economicParams, setEconomicParams] = useState({
    electricityRate: "0.12", // $/kWh
    laborCostPerHour: "35", // $/hour
    inflationRate: "3", // %
    discountRate: "8", // %
    projectLifespan: "15", // years
    maintenanceCrewSize: "2", // people
    downtime: {
      filterChange: "4", // hours per change
      maintenance: "8", // hours per maintenance
      breakdown: "24", // hours per breakdown
    },
    productionLoss: "500", // $/hour of downtime
    insuranceRate: "0.5", // % of equipment cost
    taxRate: "25", // %
  });
  const [showEconomicAnalysis, setShowEconomicAnalysis] =
    useState<boolean>(false);

  // Filter suitable filters based on criteria
  const suitableFilters = useMemo(() => {
    const airflow = parseFloat(requiredAirflow);
    const efficiency = parseFloat(efficiencyTarget);
    const maxPD = parseFloat(maxPressureDrop);

    if (isNaN(airflow) || isNaN(efficiency)) return rotaryFiltersDatabase;

    let filtered = rotaryFiltersDatabase.filter((filter) => {
      // Airflow capacity check
      const airflowMatch = filter.maxAirflow >= airflow * 0.8; // 20% safety margin

      // Efficiency check based on dust type
      const efficiencyMatch =
        filter.efficiency.fiber >= efficiency &&
        filter.efficiency.dust >= efficiency;

      // Pressure drop check
      const pressureMatch = !isNaN(maxPD)
        ? filter.pressureDrop.dirty <= maxPD
        : true;

      // Textile industry suitability
      const textileRating = filter.textileIndustryRating >= 7;

      // Dust type specific filtering
      const dustTypeMatch = filter.applications.some(
        (app) =>
          app.toLowerCase().includes(dustType.toLowerCase()) ||
          app.toLowerCase().includes("textile"),
      );

      return (
        airflowMatch &&
        efficiencyMatch &&
        pressureMatch &&
        textileRating &&
        dustTypeMatch
      );
    });

    // Sort by textile industry rating and efficiency
    filtered.sort((a, b) => {
      const scoreA = a.textileIndustryRating * 10 + a.efficiency.fiber;
      const scoreB = b.textileIndustryRating * 10 + b.efficiency.fiber;
      return scoreB - scoreA;
    });

    return filtered;
  }, [requiredAirflow, dustType, efficiencyTarget, maxPressureDrop]);

  // Filter dimension calculations based on provided module
  const calculateFilterDimensions = () => {
    const len1_7 = 1.7;
    const len3 = 3.4;
    const len5 = 5.1;
    const diam2 = 2;
    const diam2_5 = 2.5;
    const diam3 = 3;

    const filterArea3_2 = diam2 * Math.PI * len3;
    const filterArea3_25 = diam2_5 * Math.PI * len3;
    const filterArea3_3 = diam3 * Math.PI * len3;
    const filterArea5_2 = diam2 * Math.PI * len5;
    const filterArea5_25 = diam2_5 * Math.PI * len5;
    const filterArea5_3 = diam3 * Math.PI * len5;
    const filterArea1_2 = diam2 * Math.PI * len1_7;
    const filterArea1_25 = diam2_5 * Math.PI * len1_7;
    const filterArea1_3 = diam3 * Math.PI * len1_7;

    // Calculate selected filter area
    const selectedDiameter = parseFloat(selectedFilterDiameter);
    const selectedLength = parseFloat(selectedFilterLength);
    const calculatedSelectedFilterArea =
      selectedDiameter * Math.PI * selectedLength;

    // Calculate total filter area and air velocity
    const count = parseInt(filterCount) || 1;
    const totalFilterArea = calculatedSelectedFilterArea * count;
    const airflow = parseFloat(requiredAirflow);
    const filterAirVelocity =
      totalFilterArea > 0 ? airflow / totalFilterArea / 3600 : 0; // m/s

    // Component calculations
    const dustFanTotal = count * 2;
    const dustBagTotal = count * 2;
    const dustHeaderTotal = Math.ceil((count * selectedLength) / 1.7);
    const dustCRMTotal = Math.ceil((count * selectedLength) / 1.7);
    const dustGearMotorTotal = count;

    return {
      predefinedAreas: {
        filterArea1_2: Math.round(filterArea1_2 * 100) / 100,
        filterArea1_25: Math.round(filterArea1_25 * 100) / 100,
        filterArea1_3: Math.round(filterArea1_3 * 100) / 100,
        filterArea3_2: Math.round(filterArea3_2 * 100) / 100,
        filterArea3_25: Math.round(filterArea3_25 * 100) / 100,
        filterArea3_3: Math.round(filterArea3_3 * 100) / 100,
        filterArea5_2: Math.round(filterArea5_2 * 100) / 100,
        filterArea5_25: Math.round(filterArea5_25 * 100) / 100,
        filterArea5_3: Math.round(filterArea5_3 * 100) / 100,
      },
      selectedFilterCalculations: {
        calculatedSelectedFilterArea:
          Math.round(calculatedSelectedFilterArea * 100) / 100,
        totalFilterArea: Math.round(totalFilterArea * 100) / 100,
        filterAirVelocity: Math.round(filterAirVelocity * 100) / 100,
      },
      componentTotals: {
        dustFanTotal,
        dustBagTotal,
        dustHeaderTotal,
        dustCRMTotal,
        dustGearMotorTotal,
      },
    };
  };

  const filterCalculations = calculateFilterDimensions();

  // Economic analysis calculations
  const calculateEconomicAnalysis = (filter: RotaryFilter) => {
    const count = parseInt(filterCount) || 1;
    const electricityRate = parseFloat(economicParams.electricityRate);
    const laborRate = parseFloat(economicParams.laborCostPerHour);
    const inflationRate = parseFloat(economicParams.inflationRate) / 100;
    const discountRate = parseFloat(economicParams.discountRate) / 100;
    const lifespan = parseInt(economicParams.projectLifespan);
    const crewSize = parseInt(economicParams.maintenanceCrewSize);
    const productionLoss = parseFloat(economicParams.productionLoss);
    const insuranceRate = parseFloat(economicParams.insuranceRate) / 100;
    const taxRate = parseFloat(economicParams.taxRate) / 100;

    // Initial Investment
    const equipmentCost = filter.cost * count;
    const installationCost = equipmentCost * 0.25; // 25% of equipment cost
    const commissioning = equipmentCost * 0.05; // 5% for commissioning
    const totalInitialInvestment =
      equipmentCost + installationCost + commissioning;

    // Annual Operating Costs
    const airflow = parseFloat(requiredAirflow);
    const hours = parseFloat(operatingHours);
    const operatingDays = 250; // working days per year
    const annualOperatingHours = hours * operatingDays;

    // Energy consumption
    const performance = calculateFilterPerformance(filter);
    const annualEnergyConsumption =
      parseFloat(performance.annualEnergy) * count;
    const annualEnergyCost = annualEnergyConsumption * electricityRate;

    // Maintenance costs
    const maintenanceFrequency =
      annualOperatingHours / filter.maintenanceInterval;
    const maintenanceHours = parseFloat(economicParams.downtime.maintenance);
    const annualMaintenanceLaborCost =
      maintenanceFrequency * maintenanceHours * crewSize * laborRate;
    const annualMaintenanceParts = filter.cost * 0.03 * count; // 3% of equipment cost
    const totalAnnualMaintenance =
      annualMaintenanceLaborCost + annualMaintenanceParts;

    // Filter replacement costs
    const filterLifeYears = Math.min(filter.lifespan, lifespan);
    const replacementFrequency = lifespan / filterLifeYears;
    const annualReplacementCost = (filter.cost * count * 0.6) / filterLifeYears; // 60% of original cost

    // Downtime costs
    const changeHours = parseFloat(economicParams.downtime.filterChange);
    const breakdownHours = parseFloat(economicParams.downtime.breakdown);
    const annualChangeDowntime = maintenanceFrequency * changeHours;
    const annualBreakdownDowntime =
      (1 - filter.textileIndustryRating / 10) * breakdownHours * 2; // reliability factor
    const totalAnnualDowntime = annualChangeDowntime + annualBreakdownDowntime;
    const annualProductionLoss = totalAnnualDowntime * productionLoss;

    // Insurance and taxes
    const annualInsurance = equipmentCost * insuranceRate;
    const annualTaxes = totalInitialInvestment * taxRate * 0.02; // 2% property tax

    // Total annual operating cost
    const totalAnnualOperatingCost =
      annualEnergyCost +
      totalAnnualMaintenance +
      annualReplacementCost +
      annualProductionLoss +
      annualInsurance +
      annualTaxes;

    // NPV and ROI calculations
    let npv = -totalInitialInvestment;
    let totalCashFlows = 0;
    const yearlyData = [];

    for (let year = 1; year <= lifespan; year++) {
      const inflatedOperatingCost =
        totalAnnualOperatingCost * Math.pow(1 + inflationRate, year - 1);
      const discountedCashFlow =
        -inflatedOperatingCost / Math.pow(1 + discountRate, year);
      npv += discountedCashFlow;
      totalCashFlows += inflatedOperatingCost;

      yearlyData.push({
        year,
        operatingCost: inflatedOperatingCost,
        cumulativeCost:
          totalInitialInvestment + (totalCashFlows * year) / lifespan,
        discountedCashFlow,
      });
    }

    // Salvage value
    const salvageValue = equipmentCost * 0.1; // 10% salvage value
    npv += salvageValue / Math.pow(1 + discountRate, lifespan);

    // Payback period (simplified)
    const annualSavings = 0; // Assume no direct savings, just compliance/production benefits
    const paybackPeriod =
      totalInitialInvestment / Math.abs(totalAnnualOperatingCost * 0.1); // 10% efficiency benefit

    // Total cost of ownership
    const totalCostOfOwnership =
      totalInitialInvestment + totalAnnualOperatingCost * lifespan;

    // Cost per m³ of air filtered
    const lifetimeAirVolume = airflow * annualOperatingHours * lifespan;
    const costPerCubicMeter = totalCostOfOwnership / lifetimeAirVolume;

    // Efficiency metrics
    const filtrationEfficiency = filter.efficiency.fiber;
    const costPerEfficiencyPoint = totalCostOfOwnership / filtrationEfficiency;

    return {
      initialInvestment: {
        equipment: Math.round(equipmentCost),
        installation: Math.round(installationCost),
        commissioning: Math.round(commissioning),
        total: Math.round(totalInitialInvestment),
      },
      annualCosts: {
        energy: Math.round(annualEnergyCost),
        maintenance: Math.round(totalAnnualMaintenance),
        replacement: Math.round(annualReplacementCost),
        downtime: Math.round(annualProductionLoss),
        insurance: Math.round(annualInsurance),
        taxes: Math.round(annualTaxes),
        total: Math.round(totalAnnualOperatingCost),
      },
      economicMetrics: {
        npv: Math.round(npv),
        totalCostOfOwnership: Math.round(totalCostOfOwnership),
        paybackPeriod: Math.round(paybackPeriod * 10) / 10,
        costPerCubicMeter: Math.round(costPerCubicMeter * 1000) / 1000,
        costPerEfficiencyPoint: Math.round(costPerEfficiencyPoint),
        annualDowntimeHours: Math.round(totalAnnualDowntime),
        lifetimeAirVolume: Math.round(lifetimeAirVolume / 1000000), // millions of m³
      },
      yearlyProjection: yearlyData,
    };
  };

  // Calculate filter performance
  const calculateFilterPerformance = (filter: RotaryFilter) => {
    const airflow = parseFloat(requiredAirflow);
    const concentration = parseFloat(dustConcentration);
    const hours = parseFloat(operatingHours);

    // Face velocity calculation
    const faceVelocity = airflow / filter.filterArea / 3600; // m/s

    // Dust load calculation
    const dailyDustLoad = (airflow * concentration * hours) / 1000000; // kg/day
    const annualDustLoad = dailyDustLoad * 365; // kg/year

    // Filter life estimation
    const filterLoadingCapacity = filter.filterArea * 2; // kg/m² typical capacity
    const estimatedLife = filterLoadingCapacity / dailyDustLoad; // days

    // Pressure drop at operating conditions
    const operatingPD =
      filter.pressureDrop.clean +
      (filter.pressureDrop.dirty - filter.pressureDrop.clean) * 0.6; // 60% loaded

    // Energy consumption
    const fanPower = (airflow * operatingPD) / (3600 * 1000 * 0.75); // kW (75% fan efficiency)
    const totalPower = fanPower + filter.power; // Including filter motor
    const dailyEnergy = totalPower * hours; // kWh/day
    const annualEnergy = dailyEnergy * 365; // kWh/year

    // Operating costs
    const energyCost = annualEnergy * 0.12; // $/kWh
    const maintenanceCost = (8760 / filter.maintenanceInterval) * 500; // Annual maintenance
    const filterReplacementCost = filter.cost * 0.15; // 15% annual replacement cost
    const totalAnnualCost =
      energyCost + maintenanceCost + filterReplacementCost;

    return {
      faceVelocity: faceVelocity.toFixed(2),
      dailyDustLoad: dailyDustLoad.toFixed(2),
      annualDustLoad: annualDustLoad.toFixed(0),
      estimatedLife: Math.min(estimatedLife, 90).toFixed(0), // Max 90 days
      operatingPD: operatingPD.toFixed(0),
      totalPower: totalPower.toFixed(1),
      dailyEnergy: dailyEnergy.toFixed(1),
      annualEnergy: annualEnergy.toFixed(0),
      energyCost: energyCost.toFixed(0),
      maintenanceCost: maintenanceCost.toFixed(0),
      totalAnnualCost: totalAnnualCost.toFixed(0),
    };
  };

  // Get detailed analysis for selected filter
  const getSelectedFilterAnalysis = () => {
    const filter = rotaryFiltersDatabase.find((f) => f.id === selectedFilter);
    if (!filter) return null;

    const performance = calculateFilterPerformance(filter);
    const dustInfo =
      textileDustTypes[dustType as keyof typeof textileDustTypes];

    return { filter, performance, dustInfo };
  };

  const selectedAnalysis = getSelectedFilterAnalysis();

  // Generate recommendations
  const generateRecommendations = () => {
    const recommendations = [];
    const airflow = parseFloat(requiredAirflow);
    const concentration = parseFloat(dustConcentration);

    if (concentration > 100) {
      recommendations.push({
        type: "warning",
        title: "High Dust Concentration",
        message:
          "Consider pre-filtration or cyclone separators to reduce filter loading.",
      });
    }

    if (airflow > 15000) {
      recommendations.push({
        type: "info",
        title: "High Airflow Requirement",
        message:
          "Multiple filters in parallel may be more efficient than a single large unit.",
      });
    }

    if (dustType === "cotton") {
      recommendations.push({
        type: "info",
        title: "Cotton Dust Handling",
        message:
          "Ensure filter has fire suppression system due to cotton dust fire risk.",
      });
    }

    if (highDustLoad) {
      recommendations.push({
        type: "warning",
        title: "Heavy Dust Load",
        message:
          "Select filters with self-cleaning capability and robust washing systems.",
      });
    }

    recommendations.push({
      type: "success",
      title: "Textile Industry Standards",
      message:
        "Ensure compliance with OSHA PEL limits for textile dust exposure.",
    });

    return recommendations;
  };

  const recommendations = generateRecommendations();

  // File upload handlers
  const handleFileUpload = async (files: FileList) => {
    setIsUploading(true);
    setUploadProgress(0);

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      // Simulate upload progress
      for (let progress = 0; progress <= 100; progress += 10) {
        setUploadProgress(progress);
        await new Promise((resolve) => setTimeout(resolve, 50));
      }

      try {
        const fileContent = await parseFilterFile(file);
        const newFilter: UploadedFilterData = {
          id: `uploaded_${Date.now()}_${i}`,
          name: file.name.replace(/\.[^/.]+$/, ""),
          specifications: fileContent.specifications || {},
          features: fileContent.features || [],
          performanceData: fileContent.performanceData || {},
          uploadedAt: new Date().toISOString(),
          fileType: file.type,
          originalFileName: file.name,
        };

        setUploadedFilters((prev) => [...prev, newFilter]);
      } catch (error) {
        console.error("Error parsing file:", error);
      }
    }

    setIsUploading(false);
    setUploadProgress(0);
  };

  const parseFilterFile = async (file: File): Promise<any> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          if (file.type === "application/json" || file.name.endsWith(".json")) {
            const data = JSON.parse(e.target?.result as string);
            resolve(data);
          } else if (file.type.includes("text") || file.name.endsWith(".csv")) {
            const csvData = parseCSVToFilter(e.target?.result as string);
            resolve(csvData);
          } else {
            // For other file types, create a placeholder structure
            resolve({
              specifications: { fileName: file.name, size: file.size },
              features: ["Custom Upload"],
              performanceData: { uploadedFile: true },
            });
          }
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = () => reject(new Error("File reading failed"));
      reader.readAsText(file);
    });
  };

  const parseCSVToFilter = (csvContent: string): any => {
    const lines = csvContent.split("\n");
    const headers = lines[0]?.split(",") || [];
    const data = lines.slice(1).map((line) => {
      const values = line.split(",");
      const obj: any = {};
      headers.forEach((header, index) => {
        obj[header.trim()] = values[index]?.trim();
      });
      return obj;
    });

    return {
      specifications: data[0] || {},
      features: headers.filter((h) => h.toLowerCase().includes("feature")),
      performanceData: data,
    };
  };

  const handleDragEvents = {
    onDragEnter: (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(true);
    },
    onDragLeave: (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
    },
    onDragOver: (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
    },
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);

      const files = e.dataTransfer.files;
      if (files.length > 0) {
        handleFileUpload(files);
      }
    },
  };

  // Feature relationship analysis
  const analyzeFeatureRelationships = () => {
    const allFilters = [
      ...rotaryFiltersDatabase,
      ...convertUploadedToStandard(),
    ];
    const selectedFilters = allFilters.filter((f) =>
      selectedFiltersForComparison.includes(f.id),
    );

    if (selectedFilters.length < 2) return;

    const features = [
      "efficiency",
      "pressureDrop",
      "filterArea",
      "maxAirflow",
      "power",
      "cost",
      "maintenance",
      "selfCleaning",
      "washingSystem",
      "textileRating",
    ];

    const matrix = features.map((feature) => {
      const featureData = selectedFilters.map((filter) => {
        switch (feature) {
          case "efficiency":
            return filter.efficiency?.fiber || 0;
          case "pressureDrop":
            return filter.pressureDrop?.dirty || 0;
          case "textileRating":
            return filter.textileIndustryRating || 0;
          case "selfCleaning":
            return filter.selfCleaning ? 1 : 0;
          case "washingSystem":
            return filter.washingSystem ? 1 : 0;
          default:
            return (filter as any)[feature] || 0;
        }
      });

      return {
        feature,
        values: featureData,
        correlation: calculateCorrelation(featureData),
        average: featureData.reduce((a, b) => a + b, 0) / featureData.length,
        range: Math.max(...featureData) - Math.min(...featureData),
      };
    });

    setFeatureMatrix(matrix);
    setShowFeatureAnalysis(true);
  };

  const calculateCorrelation = (values: number[]): number => {
    if (values.length < 2) return 0;
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance =
      values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
    return variance > 0 ? 1 - variance / (mean * mean) : 0;
  };

  const convertUploadedToStandard = (): RotaryFilter[] => {
    return uploadedFilters.map((uploaded) => ({
      id: uploaded.id,
      model: uploaded.name,
      manufacturer: "Custom Upload",
      type: "bag" as const,
      diameter: parseFloat(uploaded.specifications.diameter) || 2.0,
      length: parseFloat(uploaded.specifications.length) || 4.0,
      filterArea: parseFloat(uploaded.specifications.filterArea) || 100,
      maxAirflow: parseFloat(uploaded.specifications.maxAirflow) || 10000,
      efficiency: {
        dust: parseFloat(uploaded.specifications.dustEfficiency) || 95,
        fiber: parseFloat(uploaded.specifications.fiberEfficiency) || 95,
        pm25: parseFloat(uploaded.specifications.pm25Efficiency) || 90,
        pm10: parseFloat(uploaded.specifications.pm10Efficiency) || 95,
      },
      pressureDrop: {
        clean: parseFloat(uploaded.specifications.cleanPD) || 150,
        dirty: parseFloat(uploaded.specifications.dirtyPD) || 400,
      },
      rotationSpeed: parseFloat(uploaded.specifications.rotationSpeed) || 2,
      material: uploaded.specifications.material || "Custom Material",
      washingSystem: uploaded.specifications.washingSystem === "true" || false,
      selfCleaning: uploaded.specifications.selfCleaning === "true" || false,
      power: parseFloat(uploaded.specifications.power) || 5,
      weight: parseFloat(uploaded.specifications.weight) || 500,
      cost: parseFloat(uploaded.specifications.cost) || 30000,
      maintenanceInterval:
        parseFloat(uploaded.specifications.maintenanceInterval) || 2000,
      lifespan: parseFloat(uploaded.specifications.lifespan) || 5,
      applications: uploaded.features || ["Custom Application"],
      textileIndustryRating:
        parseFloat(uploaded.specifications.textileRating) || 5,
      isUploaded: true,
      uploadedAt: uploaded.uploadedAt,
      customFeatures: uploaded.features,
    }));
  };

  const toggleFilterSelection = (filterId: string) => {
    setSelectedFiltersForComparison((prev) =>
      prev.includes(filterId)
        ? prev.filter((id) => id !== filterId)
        : [...prev, filterId],
    );
  };

  const removeUploadedFilter = (filterId: string) => {
    setUploadedFilters((prev) => prev.filter((f) => f.id !== filterId));
    setSelectedFiltersForComparison((prev) =>
      prev.filter((id) => id !== filterId),
    );
  };

  // Combine database and uploaded filters for selection
  const allAvailableFilters = [
    ...suitableFilters,
    ...convertUploadedToStandard(),
  ];

  return (
    <div className="space-y-6">
      {/* Enhanced Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-8 text-white shadow-2xl">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-16 -translate-x-16"></div>

        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/30">
              <FunnelIcon className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-4xl font-bold tracking-tight">
                Rotary Filtration System
              </h1>
              <p className="text-xl text-blue-100 font-medium">
                Advanced dust collection for textile manufacturing
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-2xl font-bold">{suitableFilters.length}</div>
              <div className="text-sm text-blue-200">Suitable Filters</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-2xl font-bold">{efficiencyTarget}%</div>
              <div className="text-sm text-blue-200">Target Efficiency</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-2xl font-bold">{requiredAirflow}</div>
              <div className="text-sm text-blue-200">m³/h Airflow</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
              <div className="text-2xl font-bold">{dustType}</div>
              <div className="text-sm text-blue-200">Dust Type</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Selection Criteria */}
      <Block
        title="Textile Factory Filter Requirements"
        defaultExpanded
        gradient="from-blue-50 to-indigo-50"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <FormField
            label="Required Airflow (m³/h)"
            type="number"
            value={requiredAirflow}
            onChange={setRequiredAirflow}
            placeholder="Total air volume to filter"
          />

          <FormField
            label="Textile Dust Type"
            type="select"
            value={dustType}
            onChange={setDustType}
            options={[
              { value: "cotton", label: "Cotton Fibers" },
              { value: "polyester", label: "Polyester/Synthetic" },
              { value: "wool", label: "Wool Fibers" },
              { value: "silk", label: "Silk Fibers" },
              { value: "synthetic", label: "Synthetic Blend" },
              { value: "mixed", label: "Mixed Textile Dust" },
            ]}
          />

          <FormField
            label="Dust Concentration (mg/m³)"
            type="number"
            value={dustConcentration}
            onChange={setDustConcentration}
            placeholder="Expected dust loading"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <FormField
            label="Efficiency Target (%)"
            type="number"
            value={efficiencyTarget}
            onChange={setEfficiencyTarget}
            min="85"
            max="99.99"
            step="0.1"
          />

          <FormField
            label="Max Pressure Drop (Pa)"
            type="number"
            value={maxPressureDrop}
            onChange={setMaxPressureDrop}
            placeholder="Maximum allowable ΔP"
          />

          <FormField
            label="Operating Hours/Day"
            type="number"
            value={operatingHours}
            onChange={setOperatingHours}
            min="1"
            max="24"
          />

          <FormField
            label="Operating Temperature (°C)"
            type="number"
            value={temperature}
            onChange={setTemperature}
            placeholder="Ambient temperature"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div className="flex items-center space-x-3">
            <input
              type="checkbox"
              id="chemicalExposure"
              checked={chemicalExposure}
              onChange={(e) => setChemicalExposure(e.target.checked)}
              className="rounded"
            />
            <label htmlFor="chemicalExposure" className="text-sm font-medium">
              Chemical/Dye Exposure
            </label>
          </div>

          <div className="flex items-center space-x-3">
            <input
              type="checkbox"
              id="highDustLoad"
              checked={highDustLoad}
              onChange={(e) => setHighDustLoad(e.target.checked)}
              className="rounded"
            />
            <label htmlFor="highDustLoad" className="text-sm font-medium">
              Heavy Dust Loading
            </label>
          </div>

          <FormField
            label="Humidity (%)"
            type="number"
            value={humidity}
            onChange={setHumidity}
            min="0"
            max="100"
          />
        </div>
      </Block>

      {/* Filter Dimension Selection Table */}
      <Block
        title="Rotary Filter Dimension Selection"
        defaultExpanded
        gradient="from-emerald-50 to-green-50"
      >
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-emerald-200 shadow-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <ScaleIcon className="w-5 h-5 text-emerald-600" />
              Standard Filter Dimensions & Areas
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-emerald-600 text-white">
                    <th className="border border-gray-300 px-4 py-3 text-left">
                      Length (m)
                    </th>
                    <th className="border border-gray-300 px-4 py-3 text-center">
                      Ø2.0m
                    </th>
                    <th className="border border-gray-300 px-4 py-3 text-center">
                      Ø2.5m
                    </th>
                    <th className="border border-gray-300 px-4 py-3 text-center">
                      Ø3.0m
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-300 px-4 py-3 font-medium">
                      1.7m
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-center">
                      <button
                        onClick={() => {
                          setSelectedFilterDiameter("2");
                          setSelectedFilterLength("1.7");
                        }}
                        className={`px-3 py-2 rounded transition-colors ${
                          selectedFilterDiameter === "2" &&
                          selectedFilterLength === "1.7"
                            ? "bg-emerald-500 text-white"
                            : "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                        }`}
                      >
                        {filterCalculations.predefinedAreas.filterArea1_2} m²
                      </button>
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-center">
                      <button
                        onClick={() => {
                          setSelectedFilterDiameter("2.5");
                          setSelectedFilterLength("1.7");
                        }}
                        className={`px-3 py-2 rounded transition-colors ${
                          selectedFilterDiameter === "2.5" &&
                          selectedFilterLength === "1.7"
                            ? "bg-emerald-500 text-white"
                            : "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                        }`}
                      >
                        {filterCalculations.predefinedAreas.filterArea1_25} m²
                      </button>
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-center">
                      <button
                        onClick={() => {
                          setSelectedFilterDiameter("3");
                          setSelectedFilterLength("1.7");
                        }}
                        className={`px-3 py-2 rounded transition-colors ${
                          selectedFilterDiameter === "3" &&
                          selectedFilterLength === "1.7"
                            ? "bg-emerald-500 text-white"
                            : "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                        }`}
                      >
                        {filterCalculations.predefinedAreas.filterArea1_3} m²
                      </button>
                    </td>
                  </tr>
                  <tr className="bg-white">
                    <td className="border border-gray-300 px-4 py-3 font-medium">
                      3.4m
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-center">
                      <button
                        onClick={() => {
                          setSelectedFilterDiameter("2");
                          setSelectedFilterLength("3.4");
                        }}
                        className={`px-3 py-2 rounded transition-colors ${
                          selectedFilterDiameter === "2" &&
                          selectedFilterLength === "3.4"
                            ? "bg-emerald-500 text-white"
                            : "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                        }`}
                      >
                        {filterCalculations.predefinedAreas.filterArea3_2} m²
                      </button>
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-center">
                      <button
                        onClick={() => {
                          setSelectedFilterDiameter("2.5");
                          setSelectedFilterLength("3.4");
                        }}
                        className={`px-3 py-2 rounded transition-colors ${
                          selectedFilterDiameter === "2.5" &&
                          selectedFilterLength === "3.4"
                            ? "bg-emerald-500 text-white"
                            : "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                        }`}
                      >
                        {filterCalculations.predefinedAreas.filterArea3_25} m²
                      </button>
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-center">
                      <button
                        onClick={() => {
                          setSelectedFilterDiameter("3");
                          setSelectedFilterLength("3.4");
                        }}
                        className={`px-3 py-2 rounded transition-colors ${
                          selectedFilterDiameter === "3" &&
                          selectedFilterLength === "3.4"
                            ? "bg-emerald-500 text-white"
                            : "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                        }`}
                      >
                        {filterCalculations.predefinedAreas.filterArea3_3} m²
                      </button>
                    </td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-300 px-4 py-3 font-medium">
                      5.1m
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-center">
                      <button
                        onClick={() => {
                          setSelectedFilterDiameter("2");
                          setSelectedFilterLength("5.1");
                        }}
                        className={`px-3 py-2 rounded transition-colors ${
                          selectedFilterDiameter === "2" &&
                          selectedFilterLength === "5.1"
                            ? "bg-emerald-500 text-white"
                            : "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                        }`}
                      >
                        {filterCalculations.predefinedAreas.filterArea5_2} m²
                      </button>
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-center">
                      <button
                        onClick={() => {
                          setSelectedFilterDiameter("2.5");
                          setSelectedFilterLength("5.1");
                        }}
                        className={`px-3 py-2 rounded transition-colors ${
                          selectedFilterDiameter === "2.5" &&
                          selectedFilterLength === "5.1"
                            ? "bg-emerald-500 text-white"
                            : "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                        }`}
                      >
                        {filterCalculations.predefinedAreas.filterArea5_25} m²
                      </button>
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-center">
                      <button
                        onClick={() => {
                          setSelectedFilterDiameter("3");
                          setSelectedFilterLength("5.1");
                        }}
                        className={`px-3 py-2 rounded transition-colors ${
                          selectedFilterDiameter === "3" &&
                          selectedFilterLength === "5.1"
                            ? "bg-emerald-500 text-white"
                            : "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                        }`}
                      >
                        {filterCalculations.predefinedAreas.filterArea5_3} m²
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mt-4 p-3 bg-emerald-50 rounded-lg">
              <p className="text-sm text-emerald-800">
                <strong>Selection:</strong> Click on any dimension to select it.
                The selected combination shows {selectedFilterDiameter}m
                diameter × {selectedFilterLength}m length
              </p>
            </div>
          </div>

          {/* Selected Filter Configuration */}
          <div className="bg-white p-6 rounded-xl border border-blue-200 shadow-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <CogIcon className="w-5 h-5 text-blue-600" />
              Selected Filter Configuration
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <FormField
                label="Filter Diameter (m)"
                type="number"
                value={selectedFilterDiameter}
                onChange={setSelectedFilterDiameter}
                step="0.1"
                min="1"
                max="5"
              />

              <FormField
                label="Filter Length (m)"
                type="number"
                value={selectedFilterLength}
                onChange={setSelectedFilterLength}
                step="0.1"
                min="1"
                max="10"
              />

              <FormField
                label="Number of Filters"
                type="number"
                value={filterCount}
                onChange={setFilterCount}
                min="1"
                max="50"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-3">
                  Filter Calculations
                </h4>
                <CalculationResults
                  results={[
                    {
                      label: "Single Filter Area",
                      value:
                        filterCalculations.selectedFilterCalculations
                          .calculatedSelectedFilterArea,
                      unit: "m²",
                    },
                    {
                      label: "Total Filter Area",
                      value:
                        filterCalculations.selectedFilterCalculations
                          .totalFilterArea,
                      unit: "m²",
                    },
                    {
                      label: "Filter Air Velocity",
                      value:
                        filterCalculations.selectedFilterCalculations
                          .filterAirVelocity,
                      unit: "m/s",
                    },
                  ]}
                />
              </div>

              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-semibold text-green-800 mb-3">
                  Component Requirements
                </h4>
                <CalculationResults
                  results={[
                    {
                      label: "Dust Fans Required",
                      value: filterCalculations.componentTotals.dustFanTotal,
                    },
                    {
                      label: "Dust Bags Required",
                      value: filterCalculations.componentTotals.dustBagTotal,
                    },
                    {
                      label: "Gear Motors Required",
                      value:
                        filterCalculations.componentTotals.dustGearMotorTotal,
                    },
                  ]}
                />
              </div>

              <div className="bg-purple-50 p-4 rounded-lg">
                <h4 className="font-semibold text-purple-800 mb-3">
                  System Components
                </h4>
                <CalculationResults
                  results={[
                    {
                      label: "Header Sections",
                      value: filterCalculations.componentTotals.dustHeaderTotal,
                    },
                    {
                      label: "CRM Sections",
                      value: filterCalculations.componentTotals.dustCRMTotal,
                    },
                    {
                      label: "Filter Units",
                      value: filterCount,
                    },
                  ]}
                />
              </div>
            </div>

            {/* Performance Indicators */}
            <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg">
                <div className="text-2xl font-bold">
                  {
                    filterCalculations.selectedFilterCalculations
                      .filterAirVelocity
                  }
                </div>
                <div className="text-sm opacity-90">Air Velocity (m/s)</div>
              </div>
              <div className="text-center p-3 bg-gradient-to-br from-green-500 to-green-600 text-white rounded-lg">
                <div className="text-2xl font-bold">
                  {
                    filterCalculations.selectedFilterCalculations
                      .totalFilterArea
                  }
                </div>
                <div className="text-sm opacity-90">Total Area (m²)</div>
              </div>
              <div className="text-center p-3 bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-lg">
                <div className="text-2xl font-bold">{filterCount}</div>
                <div className="text-sm opacity-90">Filter Units</div>
              </div>
              <div className="text-center p-3 bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-lg">
                <div className="text-2xl font-bold">
                  {(parseFloat(requiredAirflow) / 1000).toFixed(1)}k
                </div>
                <div className="text-sm opacity-90">Airflow (m³/h)</div>
              </div>
            </div>

            {/* Performance Assessment */}
            <div className="mt-6 p-4 rounded-lg border-l-4 border-blue-500 bg-blue-50">
              <h4 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
                <ChartBarIcon className="w-5 h-5" />
                Performance Assessment
              </h4>
              <div className="text-sm text-blue-700">
                {filterCalculations.selectedFilterCalculations
                  .filterAirVelocity < 1.5 ? (
                  <p className="flex items-center gap-2">
                    <CheckCircleIcon className="w-4 h-4 text-green-600" />
                    Air velocity is within optimal range (&lt; 1.5 m/s) for
                    efficient filtration
                  </p>
                ) : filterCalculations.selectedFilterCalculations
                    .filterAirVelocity < 2.5 ? (
                  <p className="flex items-center gap-2">
                    <ExclamationTriangleIcon className="w-4 h-4 text-yellow-600" />
                    Air velocity is acceptable but consider increasing filter
                    area for better efficiency
                  </p>
                ) : (
                  <p className="flex items-center gap-2">
                    <ExclamationTriangleIcon className="w-4 h-4 text-red-600" />
                    Air velocity is too high (&gt; 2.5 m/s) - increase filter
                    area or add more filters
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </Block>

      {/* Upload Custom Filters Section */}
      <Block
        title="Upload Custom Filter Specifications"
        gradient="from-indigo-50 to-purple-50"
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <CloudArrowUpIcon className="w-5 h-5 text-indigo-600" />
                Custom Filter Upload
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                Upload your own filter specifications (JSON, CSV, or text files)
              </p>
            </div>
            <button
              onClick={() => setShowUploadSection(!showUploadSection)}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
            >
              <PlusIcon className="w-4 h-4" />
              {showUploadSection ? "Hide Upload" : "Show Upload"}
            </button>
          </div>

          {showUploadSection && (
            <div className="space-y-4">
              <div
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${
                  dragActive
                    ? "border-indigo-500 bg-indigo-50"
                    : "border-gray-300 hover:border-indigo-400 hover:bg-gray-50"
                }`}
                {...handleDragEvents}
              >
                <CloudArrowUpIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h4 className="text-lg font-semibold text-gray-900 mb-2">
                  Drop filter files here or click to browse
                </h4>
                <p className="text-gray-600 mb-4">
                  Supported formats: JSON, CSV, TXT (Max 10MB per file)
                </p>
                <input
                  type="file"
                  multiple
                  accept=".json,.csv,.txt"
                  onChange={(e) =>
                    e.target.files && handleFileUpload(e.target.files)
                  }
                  className="hidden"
                  id="filter-upload"
                />
                <label
                  htmlFor="filter-upload"
                  className="inline-flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 cursor-pointer transition-colors"
                >
                  <DocumentArrowUpIcon className="w-5 h-5" />
                  Choose Files
                </label>
              </div>

              {isUploading && (
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center gap-3 mb-2">
                    <ArrowPathIcon className="w-5 h-5 text-blue-600 animate-spin" />
                    <span className="font-medium text-blue-900">
                      Uploading and processing files...
                    </span>
                  </div>
                  <div className="w-full bg-blue-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                  <p className="text-sm text-blue-700 mt-1">
                    {uploadProgress}% complete
                  </p>
                </div>
              )}

              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <h4 className="font-semibold text-yellow-800 mb-2 flex items-center gap-2">
                  <BeakerIcon className="w-5 h-5" />
                  Expected File Format
                </h4>
                <div className="text-sm">
                  <p className="font-medium text-yellow-900 mb-2">
                    JSON Format Example:
                  </p>
                  <div className="bg-yellow-100 p-2 rounded text-xs overflow-x-auto">
                    specifications: diameter, length, filterArea, maxAirflow,
                    fiberEfficiency, power
                  </div>
                </div>
              </div>
            </div>
          )}

          {uploadedFilters.length > 0 && (
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <ClipboardDocumentListIcon className="w-5 h-5 text-purple-600" />
                Uploaded Filters ({uploadedFilters.length})
              </h4>

              <div className="grid gap-4">
                {uploadedFilters.map((filter) => (
                  <div
                    key={filter.id}
                    className="bg-white p-4 rounded-lg border border-purple-200 shadow-sm"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h5 className="font-semibold text-gray-900 flex items-center gap-2">
                          <DocumentArrowUpIcon className="w-4 h-4 text-purple-600" />
                          {filter.name}
                        </h5>
                        <p className="text-sm text-gray-600">
                          Uploaded:{" "}
                          {new Date(filter.uploadedAt).toLocaleDateString()} •
                          File: {filter.originalFileName}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => toggleFilterSelection(filter.id)}
                          className={`px-3 py-1 rounded text-sm transition-colors ${
                            selectedFiltersForComparison.includes(filter.id)
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          }`}
                        >
                          {selectedFiltersForComparison.includes(filter.id)
                            ? "Selected"
                            : "Select"}
                        </button>
                        <button
                          onClick={() => removeUploadedFilter(filter.id)}
                          className="px-3 py-1 bg-red-100 text-red-800 rounded text-sm hover:bg-red-200 transition-colors"
                        >
                          <XMarkIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                      <div>
                        <span className="text-gray-500">Features:</span>
                        <div className="font-medium">
                          {filter.features.length} items
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-500">File Type:</span>
                        <div className="font-medium">
                          {filter.fileType || "Unknown"}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-500">Status:</span>
                        <div className="font-medium text-green-600">
                          Processed
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-500">Data Points:</span>
                        <div className="font-medium">
                          {Object.keys(filter.specifications).length}
                        </div>
                      </div>
                    </div>

                    {filter.features.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {filter.features.map((feature, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded"
                          >
                            {feature}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </Block>

      {/* Feature Relationship Analysis */}
      {(uploadedFilters.length > 0 ||
        selectedFiltersForComparison.length > 0) && (
        <Block
          title="Filter Feature Relationship Analysis"
          gradient="from-cyan-50 to-blue-50"
        >
          <div className="space-y-6">
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <LinkIcon className="w-5 h-5 text-cyan-600" />
                Select Filters for Comparison
              </h4>

              <div className="grid gap-3 mb-4">
                {allAvailableFilters.map((filter) => (
                  <div
                    key={filter.id}
                    className={`p-3 rounded-lg border cursor-pointer transition-all ${
                      selectedFiltersForComparison.includes(filter.id)
                        ? "border-cyan-500 bg-cyan-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => toggleFilterSelection(filter.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h5 className="font-medium text-gray-900 flex items-center gap-2">
                          {filter.isUploaded && (
                            <DocumentArrowUpIcon className="w-4 h-4 text-purple-600" />
                          )}
                          {filter.model}
                          {filter.isUploaded && (
                            <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">
                              Uploaded
                            </span>
                          )}
                        </h5>
                        <p className="text-sm text-gray-600">
                          {filter.manufacturer} • Efficiency:{" "}
                          {filter.efficiency.fiber}%
                        </p>
                      </div>
                      <div
                        className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                          selectedFiltersForComparison.includes(filter.id)
                            ? "border-cyan-500 bg-cyan-500"
                            : "border-gray-300"
                        }`}
                      >
                        {selectedFiltersForComparison.includes(filter.id) && (
                          <CheckCircleIcon className="w-3 h-3 text-white" />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={analyzeFeatureRelationships}
                  disabled={selectedFiltersForComparison.length < 2}
                  className="bg-cyan-600 text-white px-6 py-3 rounded-lg hover:bg-cyan-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                >
                  <ArrowsRightLeftIcon className="w-5 h-5" />
                  Analyze Relationships ({
                    selectedFiltersForComparison.length
                  }{" "}
                  selected)
                </button>

                <button
                  onClick={() => setSelectedFiltersForComparison([])}
                  className="bg-gray-600 text-white px-4 py-3 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Clear Selection
                </button>
              </div>
            </div>

            {showFeatureAnalysis && featureMatrix && (
              <div className="bg-white p-6 rounded-xl border border-cyan-200 shadow-lg">
                <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <MagnifyingGlassIcon className="w-5 h-5 text-cyan-600" />
                  Feature Relationship Matrix
                </h4>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-gray-300">
                    <thead>
                      <tr className="bg-cyan-600 text-white">
                        <th className="border border-gray-300 px-4 py-2 text-left">
                          Feature
                        </th>
                        <th className="border border-gray-300 px-4 py-2 text-center">
                          Average
                        </th>
                        <th className="border border-gray-300 px-4 py-2 text-center">
                          Range
                        </th>
                        <th className="border border-gray-300 px-4 py-2 text-center">
                          Correlation
                        </th>
                        <th className="border border-gray-300 px-4 py-2 text-center">
                          Values
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {featureMatrix.map((row: any, index: number) => (
                        <tr
                          key={index}
                          className={
                            index % 2 === 0 ? "bg-gray-50" : "bg-white"
                          }
                        >
                          <td className="border border-gray-300 px-4 py-2 font-medium capitalize">
                            {row.feature.replace(/([A-Z])/g, " $1")}
                          </td>
                          <td className="border border-gray-300 px-4 py-2 text-center">
                            {row.average.toFixed(2)}
                          </td>
                          <td className="border border-gray-300 px-4 py-2 text-center">
                            {row.range.toFixed(2)}
                          </td>
                          <td className="border border-gray-300 px-4 py-2 text-center">
                            <span
                              className={`px-2 py-1 rounded text-xs font-medium ${
                                row.correlation > 0.8
                                  ? "bg-green-100 text-green-800"
                                  : row.correlation > 0.6
                                    ? "bg-yellow-100 text-yellow-800"
                                    : "bg-red-100 text-red-800"
                              }`}
                            >
                              {(row.correlation * 100).toFixed(0)}%
                            </span>
                          </td>
                          <td className="border border-gray-300 px-4 py-2 text-center text-sm">
                            {row.values.map((val: number, i: number) => (
                              <span key={i} className="inline-block mx-1">
                                {val.toFixed(1)}
                                {i < row.values.length - 1 ? "," : ""}
                              </span>
                            ))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 p-4 bg-cyan-50 rounded-lg">
                  <h5 className="font-semibold text-cyan-800 mb-2">
                    Analysis Insights
                  </h5>
                  <ul className="text-sm text-cyan-700 space-y-1">
                    <li>
                      • High correlation features move together consistently
                    </li>
                    <li>
                      • Medium correlation features have some relationship
                    </li>
                    <li>• Low correlation features are independent</li>
                    <li>• Range indicates variation between filters</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </Block>
      )}

      {/* Economic Analysis & ROI Calculator */}
      <Block
        title="Economic Analysis & ROI Calculator"
        gradient="from-yellow-50 to-amber-50"
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <CurrencyDollarIcon className="w-5 h-5 text-yellow-600" />
                Financial Impact Analysis
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                Calculate total cost of ownership, ROI, and financial
                projections for your filtration system
              </p>
            </div>
            <button
              onClick={() => setShowEconomicAnalysis(!showEconomicAnalysis)}
              className="bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition-colors flex items-center gap-2"
            >
              <CurrencyDollarIcon className="w-4 h-4" />
              {showEconomicAnalysis ? "Hide Analysis" : "Show Analysis"}
            </button>
          </div>

          {showEconomicAnalysis && (
            <div className="space-y-6">
              {/* Economic Parameters */}
              <div className="bg-white p-6 rounded-xl border border-yellow-200 shadow-lg">
                <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <WrenchScrewdriverIcon className="w-5 h-5 text-yellow-600" />
                  Economic Parameters
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <FormField
                    label="Electricity Rate ($/kWh)"
                    type="number"
                    value={economicParams.electricityRate}
                    onChange={(value) =>
                      setEconomicParams((prev) => ({
                        ...prev,
                        electricityRate: value,
                      }))
                    }
                    step="0.01"
                  />

                  <FormField
                    label="Labor Cost ($/hour)"
                    type="number"
                    value={economicParams.laborCostPerHour}
                    onChange={(value) =>
                      setEconomicParams((prev) => ({
                        ...prev,
                        laborCostPerHour: value,
                      }))
                    }
                  />

                  <FormField
                    label="Production Loss ($/hour)"
                    type="number"
                    value={economicParams.productionLoss}
                    onChange={(value) =>
                      setEconomicParams((prev) => ({
                        ...prev,
                        productionLoss: value,
                      }))
                    }
                  />

                  <FormField
                    label="Project Lifespan (years)"
                    type="number"
                    value={economicParams.projectLifespan}
                    onChange={(value) =>
                      setEconomicParams((prev) => ({
                        ...prev,
                        projectLifespan: value,
                      }))
                    }
                    min="5"
                    max="30"
                  />

                  <FormField
                    label="Discount Rate (%)"
                    type="number"
                    value={economicParams.discountRate}
                    onChange={(value) =>
                      setEconomicParams((prev) => ({
                        ...prev,
                        discountRate: value,
                      }))
                    }
                    step="0.1"
                  />

                  <FormField
                    label="Inflation Rate (%)"
                    type="number"
                    value={economicParams.inflationRate}
                    onChange={(value) =>
                      setEconomicParams((prev) => ({
                        ...prev,
                        inflationRate: value,
                      }))
                    }
                    step="0.1"
                  />
                </div>

                <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    label="Maintenance Crew Size"
                    type="number"
                    value={economicParams.maintenanceCrewSize}
                    onChange={(value) =>
                      setEconomicParams((prev) => ({
                        ...prev,
                        maintenanceCrewSize: value,
                      }))
                    }
                    min="1"
                    max="10"
                  />

                  <FormField
                    label="Insurance Rate (%)"
                    type="number"
                    value={economicParams.insuranceRate}
                    onChange={(value) =>
                      setEconomicParams((prev) => ({
                        ...prev,
                        insuranceRate: value,
                      }))
                    }
                    step="0.1"
                  />

                  <FormField
                    label="Tax Rate (%)"
                    type="number"
                    value={economicParams.taxRate}
                    onChange={(value) =>
                      setEconomicParams((prev) => ({ ...prev, taxRate: value }))
                    }
                    step="0.1"
                  />
                </div>

                <div className="mt-4 p-4 bg-yellow-50 rounded-lg">
                  <h5 className="font-semibold text-yellow-800 mb-2">
                    Downtime Parameters (hours)
                  </h5>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <FormField
                      label="Filter Change"
                      type="number"
                      value={economicParams.downtime.filterChange}
                      onChange={(value) =>
                        setEconomicParams((prev) => ({
                          ...prev,
                          downtime: { ...prev.downtime, filterChange: value },
                        }))
                      }
                    />
                    <FormField
                      label="Maintenance"
                      type="number"
                      value={economicParams.downtime.maintenance}
                      onChange={(value) =>
                        setEconomicParams((prev) => ({
                          ...prev,
                          downtime: { ...prev.downtime, maintenance: value },
                        }))
                      }
                    />
                    <FormField
                      label="Breakdown"
                      type="number"
                      value={economicParams.downtime.breakdown}
                      onChange={(value) =>
                        setEconomicParams((prev) => ({
                          ...prev,
                          downtime: { ...prev.downtime, breakdown: value },
                        }))
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Economic Analysis Results */}
              {selectedFilter &&
                suitableFilters.find((f) => f.id === selectedFilter) && (
                  <div className="bg-white p-6 rounded-xl border border-green-200 shadow-lg">
                    <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <ChartBarIcon className="w-5 h-5 text-green-600" />
                      Financial Analysis Results
                    </h4>

                    {(() => {
                      const filter = suitableFilters.find(
                        (f) => f.id === selectedFilter,
                      )!;
                      const economics = calculateEconomicAnalysis(filter);

                      return (
                        <div className="space-y-6">
                          {/* Investment Summary */}
                          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            <div className="bg-blue-50 p-4 rounded-lg">
                              <h5 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
                                <BuildingStorefrontIcon className="w-5 h-5" />
                                Initial Investment
                              </h5>
                              <CalculationResults
                                results={[
                                  {
                                    label: "Equipment Cost",
                                    value:
                                      economics.initialInvestment.equipment.toLocaleString(),
                                    unit: "$",
                                  },
                                  {
                                    label: "Installation",
                                    value:
                                      economics.initialInvestment.installation.toLocaleString(),
                                    unit: "$",
                                  },
                                  {
                                    label: "Commissioning",
                                    value:
                                      economics.initialInvestment.commissioning.toLocaleString(),
                                    unit: "$",
                                  },
                                  {
                                    label: "Total Investment",
                                    value:
                                      economics.initialInvestment.total.toLocaleString(),
                                    unit: "$",
                                  },
                                ]}
                              />
                            </div>

                            <div className="bg-red-50 p-4 rounded-lg">
                              <h5 className="font-semibold text-red-800 mb-3 flex items-center gap-2">
                                <ClockIcon className="w-5 h-5" />
                                Annual Operating Costs
                              </h5>
                              <CalculationResults
                                results={[
                                  {
                                    label: "Energy Costs",
                                    value:
                                      economics.annualCosts.energy.toLocaleString(),
                                    unit: "$",
                                  },
                                  {
                                    label: "Maintenance",
                                    value:
                                      economics.annualCosts.maintenance.toLocaleString(),
                                    unit: "$",
                                  },
                                  {
                                    label: "Downtime Loss",
                                    value:
                                      economics.annualCosts.downtime.toLocaleString(),
                                    unit: "$",
                                  },
                                  {
                                    label: "Total Annual",
                                    value:
                                      economics.annualCosts.total.toLocaleString(),
                                    unit: "$",
                                  },
                                ]}
                              />
                            </div>

                            <div className="bg-green-50 p-4 rounded-lg">
                              <h5 className="font-semibold text-green-800 mb-3 flex items-center gap-2">
                                <ScaleIcon className="w-5 h-5" />
                                Economic Metrics
                              </h5>
                              <CalculationResults
                                results={[
                                  {
                                    label: "Total Cost of Ownership",
                                    value:
                                      economics.economicMetrics.totalCostOfOwnership.toLocaleString(),
                                    unit: "$",
                                  },
                                  {
                                    label: "Payback Period",
                                    value:
                                      economics.economicMetrics.paybackPeriod,
                                    unit: "years",
                                  },
                                  {
                                    label: "Cost per m³ Filtered",
                                    value:
                                      economics.economicMetrics
                                        .costPerCubicMeter,
                                    unit: "$",
                                  },
                                  {
                                    label: "Annual Downtime",
                                    value:
                                      economics.economicMetrics
                                        .annualDowntimeHours,
                                    unit: "hours",
                                  },
                                ]}
                              />
                            </div>
                          </div>

                          {/* Cost Breakdown Chart */}
                          <div className="bg-gray-50 p-6 rounded-lg">
                            <h5 className="font-semibold text-gray-800 mb-4">
                              Annual Cost Breakdown
                            </h5>
                            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                              {[
                                {
                                  label: "Energy",
                                  value: economics.annualCosts.energy,
                                  color: "bg-yellow-500",
                                },
                                {
                                  label: "Maintenance",
                                  value: economics.annualCosts.maintenance,
                                  color: "bg-blue-500",
                                },
                                {
                                  label: "Replacement",
                                  value: economics.annualCosts.replacement,
                                  color: "bg-purple-500",
                                },
                                {
                                  label: "Downtime",
                                  value: economics.annualCosts.downtime,
                                  color: "bg-red-500",
                                },
                                {
                                  label: "Insurance",
                                  value: economics.annualCosts.insurance,
                                  color: "bg-green-500",
                                },
                                {
                                  label: "Taxes",
                                  value: economics.annualCosts.taxes,
                                  color: "bg-orange-500",
                                },
                              ].map((item, index) => {
                                const percentage =
                                  (item.value / economics.annualCosts.total) *
                                  100;
                                return (
                                  <div key={index} className="text-center">
                                    <div
                                      className={`w-full h-20 ${item.color} rounded-lg flex items-end justify-center relative mb-2`}
                                    >
                                      <div
                                        className="w-full bg-white/20 rounded-t"
                                        style={{
                                          height: `${Math.max(percentage, 5)}%`,
                                        }}
                                      ></div>
                                      <span className="absolute bottom-2 text-white text-xs font-bold">
                                        {percentage.toFixed(0)}%
                                      </span>
                                    </div>
                                    <div className="text-sm font-medium">
                                      {item.label}
                                    </div>
                                    <div className="text-xs text-gray-600">
                                      ${item.value.toLocaleString()}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Performance vs Cost Analysis */}
                          <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg">
                            <h5 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                              <MagnifyingGlassIcon className="w-5 h-5 text-purple-600" />
                              Performance vs Cost Analysis
                            </h5>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                              <div className="text-center p-4 bg-white rounded-lg shadow">
                                <div className="text-2xl font-bold text-blue-600">
                                  {filter.efficiency.fiber}%
                                </div>
                                <div className="text-sm text-gray-600">
                                  Fiber Efficiency
                                </div>
                                <div className="text-xs text-gray-500 mt-1">
                                  $
                                  {economics.economicMetrics.costPerEfficiencyPoint.toLocaleString()}
                                  /point
                                </div>
                              </div>
                              <div className="text-center p-4 bg-white rounded-lg shadow">
                                <div className="text-2xl font-bold text-green-600">
                                  {economics.economicMetrics.lifetimeAirVolume}M
                                </div>
                                <div className="text-sm text-gray-600">
                                  m³ Lifetime
                                </div>
                                <div className="text-xs text-gray-500 mt-1">
                                  ${economics.economicMetrics.costPerCubicMeter}
                                  /m³
                                </div>
                              </div>
                              <div className="text-center p-4 bg-white rounded-lg shadow">
                                <div className="text-2xl font-bold text-purple-600">
                                  {(
                                    (economics.initialInvestment.total /
                                      economics.economicMetrics
                                        .totalCostOfOwnership) *
                                    100
                                  ).toFixed(0)}
                                  %
                                </div>
                                <div className="text-sm text-gray-600">
                                  Upfront vs Total
                                </div>
                                <div className="text-xs text-gray-500 mt-1">
                                  Investment Ratio
                                </div>
                              </div>
                              <div className="text-center p-4 bg-white rounded-lg shadow">
                                <div className="text-2xl font-bold text-orange-600">
                                  {(filter.textileIndustryRating * 10).toFixed(
                                    0,
                                  )}
                                  %
                                </div>
                                <div className="text-sm text-gray-600">
                                  Reliability Score
                                </div>
                                <div className="text-xs text-gray-500 mt-1">
                                  {
                                    economics.economicMetrics
                                      .annualDowntimeHours
                                  }
                                  h downtime/year
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Financial Recommendations */}
                          <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-200">
                            <h5 className="font-semibold text-yellow-800 mb-4 flex items-center gap-2">
                              <ExclamationTriangleIcon className="w-5 h-5" />
                              Financial Recommendations
                            </h5>
                            <div className="space-y-2 text-sm">
                              {economics.economicMetrics.paybackPeriod > 10 && (
                                <p className="flex items-center gap-2 text-red-700">
                                  <ExclamationTriangleIcon className="w-4 h-4" />
                                  Long payback period (
                                  {economics.economicMetrics.paybackPeriod}{" "}
                                  years) - consider more cost-effective
                                  alternatives
                                </p>
                              )}
                              {economics.annualCosts.downtime >
                                economics.annualCosts.energy && (
                                <p className="flex items-center gap-2 text-orange-700">
                                  <ClockIcon className="w-4 h-4" />
                                  Downtime costs exceed energy costs - invest in
                                  higher reliability filters
                                </p>
                              )}
                              {economics.annualCosts.energy >
                                economics.annualCosts.maintenance * 3 && (
                                <p className="flex items-center gap-2 text-blue-700">
                                  <FireIcon className="w-4 h-4" />
                                  High energy costs - consider more efficient
                                  filtration technology
                                </p>
                              )}
                              <p className="flex items-center gap-2 text-green-700">
                                <CheckCircleIcon className="w-4 h-4" />
                                Total project cost: $
                                {economics.economicMetrics.totalCostOfOwnership.toLocaleString()}{" "}
                                over {economicParams.projectLifespan} years
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}

              {!selectedFilter && (
                <div className="text-center py-8">
                  <CurrencyDollarIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 text-lg">
                    Select a filter to see economic analysis
                  </p>
                  <p className="text-gray-500">
                    Choose from the recommended filters above
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </Block>

      {/* Suitable Filters */}
      <Block
        title="Recommended Filtration Systems"
        defaultExpanded
        gradient="from-green-50 to-teal-50"
      >
        {suitableFilters.length > 0 ? (
          <div className="space-y-4">
            {suitableFilters.map((filter) => {
              const performance = calculateFilterPerformance(filter);

              return (
                <div
                  key={filter.id}
                  className={`p-6 border rounded-xl cursor-pointer transition-all ${
                    selectedFilter === filter.id
                      ? "border-blue-500 bg-blue-50 shadow-lg"
                      : "border-gray-200 hover:border-gray-300 hover:shadow-md"
                  }`}
                  onClick={() => setSelectedFilter(filter.id)}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="text-xl font-semibold text-gray-900">
                        {filter.model}
                      </h4>
                      <p className="text-gray-600">
                        {filter.manufacturer} • {filter.type.toUpperCase()}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded">
                          Textile Rating: {filter.textileIndustryRating}/10
                        </span>
                        {filter.selfCleaning && (
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded">
                            Self-Cleaning
                          </span>
                        )}
                        {filter.washingSystem && (
                          <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs font-medium rounded">
                            Washing System
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-blue-600">
                        {filter.efficiency.fiber}%
                      </div>
                      <div className="text-sm text-gray-500">
                        Fiber Efficiency
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Max Airflow:</span>
                      <div className="font-medium">
                        {filter.maxAirflow.toLocaleString()} m³/h
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-500">Filter Area:</span>
                      <div className="font-medium">{filter.filterArea} m²</div>
                    </div>
                    <div>
                      <span className="text-gray-500">Face Velocity:</span>
                      <div className="font-medium">
                        {performance.faceVelocity} m/s
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-500">Pressure Drop:</span>
                      <div className="font-medium">
                        {performance.operatingPD} Pa
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-500">Annual Cost:</span>
                      <div className="font-medium">
                        ${performance.totalAnnualCost}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1">
                    {filter.applications.map((app, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                      >
                        {app}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <FunnelIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">
              No filters match your criteria
            </p>
            <p className="text-gray-500">Try adjusting your requirements</p>
          </div>
        )}
      </Block>

      {/* Detailed Analysis for Selected Filter */}
      {selectedAnalysis && (
        <Block
          title="Selected Filter Analysis"
          defaultExpanded
          gradient="from-purple-50 to-pink-50"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Technical Specifications */}
            <div>
              <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <CogIcon className="w-5 h-5 text-purple-600" />
                Technical Specifications
              </h4>
              <CalculationResults
                results={[
                  { label: "Model", value: selectedAnalysis.filter.model },
                  {
                    label: "Type",
                    value: selectedAnalysis.filter.type.toUpperCase(),
                  },
                  {
                    label: "Dimensions",
                    value: `${selectedAnalysis.filter.diameter}m × ${selectedAnalysis.filter.length}m`,
                  },
                  {
                    label: "Filter Area",
                    value: selectedAnalysis.filter.filterArea,
                    unit: "m²",
                  },
                  {
                    label: "Max Capacity",
                    value: selectedAnalysis.filter.maxAirflow.toLocaleString(),
                    unit: "m³/h",
                  },
                  {
                    label: "Rotation Speed",
                    value: selectedAnalysis.filter.rotationSpeed,
                    unit: "rpm",
                  },
                  {
                    label: "Material",
                    value: selectedAnalysis.filter.material,
                  },
                  {
                    label: "Power Rating",
                    value: selectedAnalysis.filter.power,
                    unit: "kW",
                  },
                ]}
              />
            </div>

            {/* Performance Analysis */}
            <div>
              <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <ChartBarIcon className="w-5 h-5 text-green-600" />
                Performance Analysis
              </h4>
              <CalculationResults
                results={[
                  {
                    label: "Face Velocity",
                    value: selectedAnalysis.performance.faceVelocity,
                    unit: "m/s",
                  },
                  {
                    label: "Daily Dust Load",
                    value: selectedAnalysis.performance.dailyDustLoad,
                    unit: "kg/day",
                  },
                  {
                    label: "Operating Pressure Drop",
                    value: selectedAnalysis.performance.operatingPD,
                    unit: "Pa",
                  },
                  {
                    label: "Total Power",
                    value: selectedAnalysis.performance.totalPower,
                    unit: "kW",
                  },
                  {
                    label: "Daily Energy",
                    value: selectedAnalysis.performance.dailyEnergy,
                    unit: "kWh",
                  },
                  {
                    label: "Filter Life",
                    value: selectedAnalysis.performance.estimatedLife,
                    unit: "days",
                  },
                  {
                    label: "Energy Cost/Year",
                    value: "$" + selectedAnalysis.performance.energyCost,
                  },
                  {
                    label: "Total Annual Cost",
                    value: "$" + selectedAnalysis.performance.totalAnnualCost,
                  },
                ]}
              />
            </div>
          </div>

          {/* Efficiency Breakdown */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <ShieldCheckIcon className="w-5 h-5 text-blue-600" />
              Filtration Efficiency Breakdown
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {selectedAnalysis.filter.efficiency.dust}%
                </div>
                <div className="text-sm text-gray-600">General Dust</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {selectedAnalysis.filter.efficiency.fiber}%
                </div>
                <div className="text-sm text-gray-600">Textile Fibers</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {selectedAnalysis.filter.efficiency.pm25}%
                </div>
                <div className="text-sm text-gray-600">PM2.5</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {selectedAnalysis.filter.efficiency.pm10}%
                </div>
                <div className="text-sm text-gray-600">PM10</div>
              </div>
            </div>
          </div>

          {/* Maintenance Schedule */}
          <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <WrenchScrewdriverIcon className="w-5 h-5 text-yellow-600" />
              Maintenance Schedule
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <div className="font-medium">Daily</div>
                <ul className="text-gray-600 mt-1 space-y-1">
                  <li>• Visual inspection</li>
                  <li>• Pressure drop monitoring</li>
                  <li>• Rotation check</li>
                </ul>
              </div>
              <div>
                <div className="font-medium">Weekly</div>
                <ul className="text-gray-600 mt-1 space-y-1">
                  <li>• Filter washing cycle</li>
                  <li>• Compressed air check</li>
                  <li>• Dust collection emptying</li>
                </ul>
              </div>
              <div>
                <div className="font-medium">
                  Every {selectedAnalysis.filter.maintenanceInterval} hours
                </div>
                <ul className="text-gray-600 mt-1 space-y-1">
                  <li>• Filter media inspection</li>
                  <li>• Motor maintenance</li>
                  <li>• System calibration</li>
                </ul>
              </div>
            </div>
          </div>
        </Block>
      )}

      {/* Engineering Recommendations */}
      <Block
        title="Engineering Recommendations"
        gradient="from-orange-50 to-red-50"
      >
        <div className="space-y-4">
          {recommendations.map((rec, index) => (
            <div
              key={index}
              className={`p-4 rounded-lg border-l-4 ${
                rec.type === "warning"
                  ? "border-yellow-400 bg-yellow-50"
                  : rec.type === "info"
                    ? "border-blue-400 bg-blue-50"
                    : "border-green-400 bg-green-50"
              }`}
            >
              <div className="flex items-start gap-3">
                {rec.type === "warning" ? (
                  <ExclamationTriangleIcon className="w-5 h-5 text-yellow-600 mt-0.5" />
                ) : rec.type === "info" ? (
                  <ClipboardDocumentListIcon className="w-5 h-5 text-blue-600 mt-0.5" />
                ) : (
                  <CheckCircleIcon className="w-5 h-5 text-green-600 mt-0.5" />
                )}
                <div>
                  <h4 className="font-semibold">{rec.title}</h4>
                  <p className="text-sm mt-1">{rec.message}</p>
                </div>
              </div>
            </div>
          ))}

          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-semibold text-blue-800 mb-2">
              Textile Industry Best Practices
            </h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>
                • Install fire suppression systems for cotton dust applications
              </li>
              <li>• Implement regular filter media inspection schedules</li>
              <li>• Monitor differential pressure continuously</li>
              <li>• Ensure compliance with OSHA standards for textile dust</li>
              <li>• Consider explosion-proof electrical components</li>
              <li>• Plan for emergency shutdown procedures</li>
              <li>• Maintain spare filter media inventory</li>
            </ul>
          </div>
        </div>
      </Block>
    </div>
  );
}
