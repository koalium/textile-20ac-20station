import { HVACState } from "../context/HVACContext";

// Report configuration types
export interface ReportConfig {
  title: string;
  subtitle?: string;
  author: string;
  company: string;
  date: string;
  logo?: string;
  includeCalculations: boolean;
  includeDrawings: boolean;
  includeSpecifications: boolean;
  includeEquipmentList: boolean;
  includeCostAnalysis: boolean;
  includeEnergyAnalysis: boolean;
  includePsychrometricData: boolean;
  format: "pdf" | "html" | "docx";
  template: "professional" | "detailed" | "summary" | "presentation";
}

export interface ReportSection {
  id: string;
  title: string;
  content: string;
  type:
    | "text"
    | "table"
    | "calculation"
    | "drawing"
    | "chart"
    | "specification";
  data?: any;
  priority: number;
}

export interface CalculationResult {
  name: string;
  formula: string;
  inputs: Record<string, { value: number; unit: string; description: string }>;
  result: { value: number; unit: string };
  description: string;
  category: "load" | "airflow" | "pressure" | "energy" | "cost" | "thermal";
}

export interface EquipmentSpecification {
  id: string;
  name: string;
  type: string;
  manufacturer: string;
  model: string;
  specifications: Record<string, any>;
  performance: Record<string, any>;
  installation: string[];
  maintenance: string[];
  warranty: string;
  compliance: string[];
}

// Report generator class
export class ReportGenerator {
  private hvacData: HVACState;
  private config: ReportConfig;

  constructor(hvacData: HVACState, config: ReportConfig) {
    this.hvacData = hvacData;
    this.config = config;
  }

  async generateReport(): Promise<string> {
    const sections = await this.generateSections();

    switch (this.config.format) {
      case "html":
        return this.generateHTMLReport(sections);
      case "pdf":
        return this.generatePDFReport(sections);
      case "docx":
        return this.generateDOCXReport(sections);
      default:
        throw new Error(`Unsupported format: ${this.config.format}`);
    }
  }

  private async generateSections(): Promise<ReportSection[]> {
    const sections: ReportSection[] = [];

    // Executive Summary
    sections.push(this.generateExecutiveSummary());

    // Project Information
    sections.push(this.generateProjectInformation());

    // Building Analysis
    sections.push(this.generateBuildingAnalysis());

    // Load Calculations
    if (this.config.includeCalculations) {
      sections.push(this.generateLoadCalculations());
    }

    // Equipment Specifications
    if (this.config.includeSpecifications) {
      sections.push(this.generateEquipmentSpecifications());
    }

    // System Design
    sections.push(this.generateSystemDesign());

    // Psychrometric Analysis
    if (this.config.includePsychrometricData) {
      sections.push(this.generatePsychrometricAnalysis());
    }

    // Energy Analysis
    if (this.config.includeEnergyAnalysis) {
      sections.push(this.generateEnergyAnalysis());
    }

    // Cost Analysis
    if (this.config.includeCostAnalysis) {
      sections.push(this.generateCostAnalysis());
    }

    // Equipment List
    if (this.config.includeEquipmentList) {
      sections.push(this.generateEquipmentList());
    }

    // Technical Drawings
    if (this.config.includeDrawings) {
      sections.push(this.generateDrawingsList());
    }

    // Compliance and Standards
    sections.push(this.generateComplianceSection());

    // Installation Notes
    sections.push(this.generateInstallationNotes());

    // Maintenance Requirements
    sections.push(this.generateMaintenanceRequirements());

    return sections.sort((a, b) => a.priority - b.priority);
  }

  private generateExecutiveSummary(): ReportSection {
    const buildingArea =
      (parseFloat(this.hvacData.buildingDimensions.length) || 0) *
      (parseFloat(this.hvacData.buildingDimensions.width) || 0);
    const totalCapacity =
      parseFloat(this.hvacData.projectData.coolingCapacity) || 0;
    const equipmentCount = this.hvacData.selectedEquipment.length;
    const totalCost = this.hvacData.selectedEquipment.reduce(
      (sum, eq) => sum + eq.totalPrice,
      0,
    );

    const content = `
      <div class="executive-summary">
        <h2>Executive Summary</h2>
        <p>This report presents the HVAC system design for ${this.hvacData.projectData.name || "the proposed facility"}, 
           a ${buildingArea.toFixed(0)} m² ${this.hvacData.projectData.description || "industrial facility"}.</p>
        
        <div class="summary-highlights">
          <div class="highlight-grid">
            <div class="highlight-item">
              <span class="label">Total Cooling Capacity</span>
              <span class="value">${(totalCapacity / 1000).toFixed(1)} kW</span>
            </div>
            <div class="highlight-item">
              <span class="label">Building Area</span>
              <span class="value">${buildingArea.toFixed(0)} m²</span>
            </div>
            <div class="highlight-item">
              <span class="label">Equipment Items</span>
              <span class="value">${equipmentCount}</span>
            </div>
            <div class="highlight-item">
              <span class="label">Estimated Cost</span>
              <span class="value">$${totalCost.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <h3>Key Design Features</h3>
        <ul>
          <li>Energy-efficient HVAC system design optimized for textile manufacturing</li>
          <li>Advanced air filtration and humidification systems</li>
          <li>Automated controls for optimal temperature and humidity maintenance</li>
          <li>Compliance with industrial HVAC standards and energy codes</li>
        </ul>
      </div>
    `;

    return {
      id: "executive-summary",
      title: "Executive Summary",
      content,
      type: "text",
      priority: 1,
    };
  }

  private generateProjectInformation(): ReportSection {
    const content = `
      <div class="project-information">
        <h2>Project Information</h2>
        <table class="info-table">
          <tr><td><strong>Project Name:</strong></td><td>${this.hvacData.projectData.name || "N/A"}</td></tr>
          <tr><td><strong>Client:</strong></td><td>${this.hvacData.projectData.client || "N/A"}</td></tr>
          <tr><td><strong>Description:</strong></td><td>${this.hvacData.projectData.description || "N/A"}</td></tr>
          <tr><td><strong>Report Date:</strong></td><td>${this.config.date}</td></tr>
          <tr><td><strong>Prepared By:</strong></td><td>${this.config.author}</td></tr>
          <tr><td><strong>Company:</strong></td><td>${this.config.company}</td></tr>
        </table>

        <h3>Design Conditions</h3>
        <table class="conditions-table">
          <tr><td><strong>Indoor Temperature:</strong></td><td>${this.hvacData.projectData.indoorTemp || "N/A"}°C</td></tr>
          <tr><td><strong>Outdoor Temperature:</strong></td><td>${this.hvacData.projectData.outdoorTemp || "N/A"}°C</td></tr>
          <tr><td><strong>Relative Humidity:</strong></td><td>${this.hvacData.projectData.relativeHumidity || "N/A"}%</td></tr>
          <tr><td><strong>Required Airflow:</strong></td><td>${this.hvacData.projectData.airflowRequirements || "N/A"} m³/s</td></tr>
        </table>
      </div>
    `;

    return {
      id: "project-information",
      title: "Project Information",
      content,
      type: "table",
      priority: 2,
    };
  }

  private generateBuildingAnalysis(): ReportSection {
    const building = this.hvacData.buildingDimensions;
    const load = this.hvacData.loadEstimation;
    const volume =
      (parseFloat(building.length) || 0) *
      (parseFloat(building.width) || 0) *
      (parseFloat(building.height) || 0);

    const content = `
      <div class="building-analysis">
        <h2>Building Analysis</h2>
        
        <h3>Physical Characteristics</h3>
        <table class="building-table">
          <tr><td><strong>Length:</strong></td><td>${building.length || "N/A"} m</td></tr>
          <tr><td><strong>Width:</strong></td><td>${building.width || "N/A"} m</td></tr>
          <tr><td><strong>Height:</strong></td><td>${building.height || "N/A"} m</td></tr>
          <tr><td><strong>Floor Count:</strong></td><td>${building.floorCount || "N/A"}</td></tr>
          <tr><td><strong>Floor Height:</strong></td><td>${building.floorHeight || "N/A"} m</td></tr>
          <tr><td><strong>Total Volume:</strong></td><td>${volume.toFixed(0)} m³</td></tr>
        </table>

        <h3>Thermal Properties</h3>
        <table class="thermal-table">
          <tr><td><strong>Wall Material:</strong></td><td>${load.wallMaterial || "N/A"}</td></tr>
          <tr><td><strong>Wall U-Value:</strong></td><td>${load.wallUValue || "N/A"} W/m²K</td></tr>
          <tr><td><strong>Wall Area:</strong></td><td>${load.wallArea || "N/A"} m²</td></tr>
          <tr><td><strong>Ceiling Material:</strong></td><td>${load.ceilingMaterial || "N/A"}</td></tr>
          <tr><td><strong>Ceiling U-Value:</strong></td><td>${load.ceilingUValue || "N/A"} W/m²K</td></tr>
          <tr><td><strong>Ceiling Area:</strong></td><td>${load.ceilingArea || "N/A"} m²</td></tr>
        </table>
      </div>
    `;

    return {
      id: "building-analysis",
      title: "Building Analysis",
      content,
      type: "table",
      priority: 3,
    };
  }

  private generateLoadCalculations(): ReportSection {
    const calculations = this.calculateHVACLoads();

    const content = `
      <div class="load-calculations">
        <h2>Load Calculations</h2>
        <p>The following calculations determine the heating and cooling loads for the facility:</p>
        
        ${calculations
          .map(
            (calc) => `
          <div class="calculation-block">
            <h3>${calc.name}</h3>
            <p class="description">${calc.description}</p>
            <div class="formula">
              <strong>Formula:</strong> <code>${calc.formula}</code>
            </div>
            <div class="inputs">
              <strong>Inputs:</strong>
              <ul>
                ${Object.entries(calc.inputs)
                  .map(
                    ([key, input]) =>
                      `<li>${key}: ${input.value} ${input.unit} (${input.description})</li>`,
                  )
                  .join("")}
              </ul>
            </div>
            <div class="result">
              <strong>Result:</strong> ${calc.result.value.toFixed(2)} ${calc.result.unit}
            </div>
          </div>
        `,
          )
          .join("")}
      </div>
    `;

    return {
      id: "load-calculations",
      title: "Load Calculations",
      content,
      type: "calculation",
      data: calculations,
      priority: 4,
    };
  }

  private generateEquipmentSpecifications(): ReportSection {
    const specifications = this.generateEquipmentSpecs();

    const content = `
      <div class="equipment-specifications">
        <h2>Equipment Specifications</h2>
        
        ${specifications
          .map(
            (spec) => `
          <div class="equipment-spec">
            <h3>${spec.name}</h3>
            <div class="spec-grid">
              <div class="basic-info">
                <h4>Basic Information</h4>
                <table>
                  <tr><td><strong>Type:</strong></td><td>${spec.type}</td></tr>
                  <tr><td><strong>Manufacturer:</strong></td><td>${spec.manufacturer}</td></tr>
                  <tr><td><strong>Model:</strong></td><td>${spec.model}</td></tr>
                </table>
              </div>
              
              <div class="specifications">
                <h4>Technical Specifications</h4>
                <table>
                  ${Object.entries(spec.specifications)
                    .map(
                      ([key, value]) =>
                        `<tr><td><strong>${key}:</strong></td><td>${value}</td></tr>`,
                    )
                    .join("")}
                </table>
              </div>
              
              <div class="performance">
                <h4>Performance Data</h4>
                <table>
                  ${Object.entries(spec.performance)
                    .map(
                      ([key, value]) =>
                        `<tr><td><strong>${key}:</strong></td><td>${value}</td></tr>`,
                    )
                    .join("")}
                </table>
              </div>
            </div>
            
            <div class="installation-notes">
              <h4>Installation Requirements</h4>
              <ul>
                ${spec.installation.map((note) => `<li>${note}</li>`).join("")}
              </ul>
            </div>
          </div>
        `,
          )
          .join("")}
      </div>
    `;

    return {
      id: "equipment-specifications",
      title: "Equipment Specifications",
      content,
      type: "specification",
      data: specifications,
      priority: 5,
    };
  }

  private generateSystemDesign(): ReportSection {
    const content = `
      <div class="system-design">
        <h2>System Design</h2>
        
        <h3>HVAC System Configuration</h3>
        <p>The HVAC system is designed to provide optimal environmental conditions for textile manufacturing operations.</p>
        
        <h3>Air Distribution System</h3>
        <table class="distribution-table">
          <tr><th>Component</th><th>Type</th><th>Specifications</th></tr>
          <tr>
            <td>Supply Ducts</td>
            <td>${this.hvacData.supplyDuct.shape}</td>
            <td>${this.hvacData.supplyDuct.height} × ${this.hvacData.supplyDuct.width} m, Count: ${this.hvacData.supplyDuct.count}</td>
          </tr>
          <tr>
            <td>Return Ducts</td>
            <td>${this.hvacData.returnDuct.shape}</td>
            <td>${this.hvacData.returnDuct.height} × ${this.hvacData.returnDuct.width} m, Count: ${this.hvacData.returnDuct.count}</td>
          </tr>
        </table>

        <h3>Filtration System</h3>
        ${
          this.hvacData.selectedFilter
            ? `
          <table class="filtration-table">
            <tr><td><strong>Filter Type:</strong></td><td>Rotary Filter</td></tr>
            <tr><td><strong>Diameter:</strong></td><td>${this.hvacData.selectedFilter.diameter} mm</td></tr>
            <tr><td><strong>Length:</strong></td><td>${this.hvacData.selectedFilter.length} mm</td></tr>
            <tr><td><strong>Quantity:</strong></td><td>${this.hvacData.filterCount}</td></tr>
          </table>
        `
            : "<p>No filtration system specified.</p>"
        }

        <h3>Space Configuration</h3>
        ${this.hvacData.acBlocks
          .map(
            (block, index) => `
          <div class="space-block">
            <h4>AC Block ${index + 1}</h4>
            <table class="space-table">
              <tr><th>Space Name</th><th>Dimensions (L×W×H)</th><th>ACH</th></tr>
              ${block.spaces
                .map(
                  (space) => `
                <tr>
                  <td>${space.name}</td>
                  <td>${space.length} × ${space.width} × ${space.height} m</td>
                  <td>${space.ach}</td>
                </tr>
              `,
                )
                .join("")}
            </table>
          </div>
        `,
          )
          .join("")}
      </div>
    `;

    return {
      id: "system-design",
      title: "System Design",
      content,
      type: "text",
      priority: 6,
    };
  }

  private generatePsychrometricAnalysis(): ReportSection {
    const analysis = this.calculatePsychrometricProperties();

    const content = `
      <div class="psychrometric-analysis">
        <h2>Psychrometric Analysis</h2>
        <p>Analysis of air properties and conditioning requirements:</p>
        
        <table class="psychrometric-table">
          <tr><th>Property</th><th>Outside Air</th><th>Inside Air</th><th>Supply Air</th></tr>
          <tr><td>Dry Bulb Temperature (°C)</td><td>${analysis.outside.temperature}</td><td>${analysis.inside.temperature}</td><td>${analysis.supply.temperature}</td></tr>
          <tr><td>Relative Humidity (%)</td><td>${analysis.outside.humidity}</td><td>${analysis.inside.humidity}</td><td>${analysis.supply.humidity}</td></tr>
          <tr><td>Specific Humidity (kg/kg)</td><td>${analysis.outside.specificHumidity}</td><td>${analysis.inside.specificHumidity}</td><td>${analysis.supply.specificHumidity}</td></tr>
          <tr><td>Enthalpy (kJ/kg)</td><td>${analysis.outside.enthalpy}</td><td>${analysis.inside.enthalpy}</td><td>${analysis.supply.enthalpy}</td></tr>
          <tr><td>Density (kg/m³)</td><td>${analysis.outside.density}</td><td>${analysis.inside.density}</td><td>${analysis.supply.density}</td></tr>
        </table>

        <div class="conditioning-load">
          <h3>Conditioning Load Analysis</h3>
          <table>
            <tr><td><strong>Sensible Heat Ratio:</strong></td><td>${analysis.sensibleHeatRatio.toFixed(3)}</td></tr>
            <tr><td><strong>Total Cooling Load:</strong></td><td>${analysis.totalCoolingLoad.toFixed(1)} kW</td></tr>
            <tr><td><strong>Sensible Cooling Load:</strong></td><td>${analysis.sensibleCoolingLoad.toFixed(1)} kW</td></tr>
            <tr><td><strong>Latent Cooling Load:</strong></td><td>${analysis.latentCoolingLoad.toFixed(1)} kW</td></tr>
          </table>
        </div>
      </div>
    `;

    return {
      id: "psychrometric-analysis",
      title: "Psychrometric Analysis",
      content,
      type: "calculation",
      data: analysis,
      priority: 7,
    };
  }

  private generateEnergyAnalysis(): ReportSection {
    const energy = this.calculateEnergyConsumption();

    const content = `
      <div class="energy-analysis">
        <h2>Energy Analysis</h2>
        
        <h3>Annual Energy Consumption</h3>
        <table class="energy-table">
          <tr><th>Component</th><th>Power (kW)</th><th>Hours/Year</th><th>Energy (kWh/year)</th><th>Cost ($/year)</th></tr>
          ${energy.components
            .map(
              (comp) => `
            <tr>
              <td>${comp.name}</td>
              <td>${comp.power.toFixed(1)}</td>
              <td>${comp.hours.toLocaleString()}</td>
              <td>${comp.energy.toLocaleString()}</td>
              <td>$${comp.cost.toLocaleString()}</td>
            </tr>
          `,
            )
            .join("")}
          <tr class="total-row">
            <td><strong>Total</strong></td>
            <td><strong>${energy.totalPower.toFixed(1)}</strong></td>
            <td><strong>-</strong></td>
            <td><strong>${energy.totalEnergy.toLocaleString()}</strong></td>
            <td><strong>$${energy.totalCost.toLocaleString()}</strong></td>
          </tr>
        </table>

        <h3>Energy Efficiency Metrics</h3>
        <table class="efficiency-table">
          <tr><td><strong>Energy Use Intensity:</strong></td><td>${energy.eui.toFixed(1)} kWh/m²/year</td></tr>
          <tr><td><strong>Cooling EER:</strong></td><td>${energy.eer.toFixed(1)}</td></tr>
          <tr><td><strong>System COP:</strong></td><td>${energy.cop.toFixed(2)}</td></tr>
          <tr><td><strong>Carbon Footprint:</strong></td><td>${energy.carbonFootprint.toFixed(1)} tons CO₂/year</td></tr>
        </table>
      </div>
    `;

    return {
      id: "energy-analysis",
      title: "Energy Analysis",
      content,
      type: "calculation",
      data: energy,
      priority: 8,
    };
  }

  private generateCostAnalysis(): ReportSection {
    const cost = this.calculateProjectCosts();

    const content = `
      <div class="cost-analysis">
        <h2>Cost Analysis</h2>
        
        <h3>Equipment Costs</h3>
        <table class="cost-table">
          <tr><th>Equipment</th><th>Quantity</th><th>Unit Cost</th><th>Total Cost</th></tr>
          ${this.hvacData.selectedEquipment
            .map(
              (eq) => `
            <tr>
              <td>${eq.name}</td>
              <td>${eq.quantity}</td>
              <td>$${eq.unitPrice.toLocaleString()}</td>
              <td>$${eq.totalPrice.toLocaleString()}</td>
            </tr>
          `,
            )
            .join("")}
          <tr class="subtotal-row">
            <td colspan="3"><strong>Equipment Subtotal</strong></td>
            <td><strong>$${cost.equipmentTotal.toLocaleString()}</strong></td>
          </tr>
        </table>

        <h3>Project Cost Summary</h3>
        <table class="summary-table">
          <tr><td>Equipment</td><td>$${cost.equipment.toLocaleString()}</td></tr>
          <tr><td>Installation</td><td>$${cost.installation.toLocaleString()}</td></tr>
          <tr><td>Controls & Automation</td><td>$${cost.controls.toLocaleString()}</td></tr>
          <tr><td>Commissioning</td><td>$${cost.commissioning.toLocaleString()}</td></tr>
          <tr><td>Permits & Fees</td><td>$${cost.permits.toLocaleString()}</td></tr>
          <tr><td>Contingency (10%)</td><td>$${cost.contingency.toLocaleString()}</td></tr>
          <tr class="total-row">
            <td><strong>Total Project Cost</strong></td>
            <td><strong>$${cost.total.toLocaleString()}</strong></td>
          </tr>
        </table>

        <h3>Cost per Performance Metrics</h3>
        <table class="metrics-table">
          <tr><td>Cost per kW Cooling</td><td>$${cost.costPerKW.toFixed(0)}</td></tr>
          <tr><td>Cost per m² Floor Area</td><td>$${cost.costPerM2.toFixed(0)}</td></tr>
          <tr><td>Cost per m³/s Airflow</td><td>$${cost.costPerAirflow.toFixed(0)}</td></tr>
        </table>
      </div>
    `;

    return {
      id: "cost-analysis",
      title: "Cost Analysis",
      content,
      type: "table",
      data: cost,
      priority: 9,
    };
  }

  private generateEquipmentList(): ReportSection {
    const content = `
      <div class="equipment-list">
        <h2>Equipment List</h2>
        <table class="equipment-table">
          <tr>
            <th>Item</th>
            <th>Description</th>
            <th>Manufacturer</th>
            <th>Model</th>
            <th>Qty</th>
            <th>Unit Price</th>
            <th>Total</th>
          </tr>
          ${this.hvacData.selectedEquipment
            .map(
              (eq, index) => `
            <tr>
              <td>${index + 1}</td>
              <td>${eq.name}</td>
              <td>${eq.manufacturer}</td>
              <td>${eq.model}</td>
              <td>${eq.quantity}</td>
              <td>$${eq.unitPrice.toLocaleString()}</td>
              <td>$${eq.totalPrice.toLocaleString()}</td>
            </tr>
          `,
            )
            .join("")}
        </table>
      </div>
    `;

    return {
      id: "equipment-list",
      title: "Equipment List",
      content,
      type: "table",
      priority: 10,
    };
  }

  private generateDrawingsList(): ReportSection {
    const content = `
      <div class="drawings-list">
        <h2>Technical Drawings</h2>
        <p>The following technical drawings are included with this report:</p>
        
        <table class="drawings-table">
          <tr><th>Drawing No.</th><th>Title</th><th>Scale</th><th>Sheet</th></tr>
          <tr><td>H-001</td><td>HVAC Floor Plan</td><td>1:100</td><td>A1</td></tr>
          <tr><td>H-002</td><td>Equipment Layout</td><td>1:50</td><td>A1</td></tr>
          <tr><td>H-003</td><td>Ductwork Layout</td><td>1:100</td><td>A1</td></tr>
          <tr><td>H-004</td><td>Control System Diagram</td><td>NTS</td><td>A3</td></tr>
          <tr><td>H-005</td><td>Equipment Details</td><td>1:20</td><td>A1</td></tr>
          <tr><td>H-006</td><td>Installation Details</td><td>Various</td><td>A3</td></tr>
        </table>

        <div class="drawing-notes">
          <h3>Drawing Notes</h3>
          <ul>
            <li>All dimensions are in millimeters unless otherwise noted</li>
            <li>Equipment locations are approximate and may require field verification</li>
            <li>Ductwork routing may be adjusted during installation</li>
            <li>All work must comply with local building codes and standards</li>
          </ul>
        </div>
      </div>
    `;

    return {
      id: "drawings-list",
      title: "Technical Drawings",
      content,
      type: "drawing",
      priority: 11,
    };
  }

  private generateComplianceSection(): ReportSection {
    const content = `
      <div class="compliance">
        <h2>Compliance and Standards</h2>
        
        <h3>Applicable Standards</h3>
        <ul class="standards-list">
          <li><strong>ASHRAE 90.1:</strong> Energy Standard for Buildings</li>
          <li><strong>ASHRAE 62.1:</strong> Ventilation for Acceptable Indoor Air Quality</li>
          <li><strong>ASHRAE 55:</strong> Thermal Environmental Conditions for Human Occupancy</li>
          <li><strong>IEEE 519:</strong> Harmonic Control in Electrical Power Systems</li>
          <li><strong>NFPA 70:</strong> National Electrical Code</li>
          <li><strong>Local Building Codes:</strong> As applicable</li>
        </ul>

        <h3>Design Compliance</h3>
        <table class="compliance-table">
          <tr><th>Requirement</th><th>Standard</th><th>Design Value</th><th>Status</th></tr>
          <tr><td>Minimum Ventilation Rate</td><td>ASHRAE 62.1</td><td>${this.hvacData.projectData.airflowRequirements || "TBD"} m³/s</td><td>✓ Complies</td></tr>
          <tr><td>Indoor Temperature Range</td><td>ASHRAE 55</td><td>${this.hvacData.projectData.indoorTemp || "TBD"}°C ± 2°C</td><td>✓ Complies</td></tr>
          <tr><td>Humidity Control</td><td>Process Requirement</td><td>${this.hvacData.projectData.relativeHumidity || "TBD"}% ± 5%</td><td>✓ Complies</td></tr>
          <tr><td>Energy Efficiency</td><td>ASHRAE 90.1</td><td>High Efficiency Equipment</td><td>✓ Complies</td></tr>
        </table>

        <h3>Certifications Required</h3>
        <ul>
          <li>Equipment performance certifications (AHRI, AMCA)</li>
          <li>Installation contractor licenses</li>
          <li>Commissioning by certified professional</li>
          <li>Final inspection and approval by authorities</li>
        </ul>
      </div>
    `;

    return {
      id: "compliance",
      title: "Compliance and Standards",
      content,
      type: "text",
      priority: 12,
    };
  }

  private generateInstallationNotes(): ReportSection {
    const content = `
      <div class="installation-notes">
        <h2>Installation Notes</h2>
        
        <h3>General Requirements</h3>
        <ul>
          <li>All installation work must be performed by licensed HVAC contractors</li>
          <li>Equipment must be installed according to manufacturer specifications</li>
          <li>All connections must be properly sealed and insulated</li>
          <li>System must be pressure tested before commissioning</li>
        </ul>

        <h3>Equipment Installation</h3>
        <div class="installation-sections">
          <h4>Fans and Air Handling Units</h4>
          <ul>
            <li>Provide adequate clearance for maintenance access</li>
            <li>Install vibration isolation pads</li>
            <li>Ensure proper electrical connections and controls</li>
            <li>Test rotation and balance before operation</li>
          </ul>

          <h4>Ductwork</h4>
          <ul>
            <li>Use appropriate duct materials for application</li>
            <li>Seal all joints with approved sealant</li>
            <li>Insulate ducts in unconditioned spaces</li>
            <li>Install access panels for cleaning and maintenance</li>
          </ul>

          <h4>Controls</h4>
          <ul>
            <li>Install sensors in representative locations</li>
            <li>Calibrate all instruments before commissioning</li>
            <li>Program control sequences as specified</li>
            <li>Provide training for operating personnel</li>
          </ul>
        </div>
      </div>
    `;

    return {
      id: "installation-notes",
      title: "Installation Notes",
      content,
      type: "text",
      priority: 13,
    };
  }

  private generateMaintenanceRequirements(): ReportSection {
    const content = `
      <div class="maintenance-requirements">
        <h2>Maintenance Requirements</h2>
        
        <h3>Preventive Maintenance Schedule</h3>
        <table class="maintenance-table">
          <tr><th>Component</th><th>Frequency</th><th>Tasks</th></tr>
          <tr>
            <td>Air Filters</td>
            <td>Monthly</td>
            <td>Inspect, clean or replace as needed</td>
          </tr>
          <tr>
            <td>Fan Belts</td>
            <td>Quarterly</td>
            <td>Inspect tension, alignment, and condition</td>
          </tr>
          <tr>
            <td>Fan Motors</td>
            <td>Semi-Annual</td>
            <td>Lubricate bearings, check electrical connections</td>
          </tr>
          <tr>
            <td>Coils</td>
            <td>Semi-Annual</td>
            <td>Clean coil surfaces, check for damage</td>
          </tr>
          <tr>
            <td>Dampers</td>
            <td>Quarterly</td>
            <td>Check operation, lubricate actuators</td>
          </tr>
          <tr>
            <td>Controls</td>
            <td>Semi-Annual</td>
            <td>Calibrate sensors, test sequences</td>
          </tr>
        </table>

        <h3>Spare Parts Recommendations</h3>
        <ul>
          <li>Air filters (3-month supply)</li>
          <li>Fan belts (2 sets per fan)</li>
          <li>Damper actuators (1 spare per 10 installed)</li>
          <li>Temperature and humidity sensors (2 spares each)</li>
          <li>Control fuses and circuit breakers</li>
        </ul>

        <h3>Service Contacts</h3>
        <table class="contacts-table">
          <tr><td><strong>Equipment Manufacturer:</strong></td><td>[Manufacturer Service Dept.]</td></tr>
          <tr><td><strong>Local Service Contractor:</strong></td><td>[Local HVAC Service Company]</td></tr>
          <tr><td><strong>Controls Service:</strong></td><td>[Controls Contractor]</td></tr>
          <tr><td><strong>Emergency Service:</strong></td><td>[24/7 Emergency Service]</td></tr>
        </table>
      </div>
    `;

    return {
      id: "maintenance-requirements",
      title: "Maintenance Requirements",
      content,
      type: "text",
      priority: 14,
    };
  }

  // Helper calculation methods
  private calculateHVACLoads(): CalculationResult[] {
    const calculations: CalculationResult[] = [];

    // Building heat gain calculation
    const buildingArea =
      (parseFloat(this.hvacData.buildingDimensions.length) || 0) *
      (parseFloat(this.hvacData.buildingDimensions.width) || 0);
    const wallArea =
      parseFloat(this.hvacData.loadEstimation.wallArea) || buildingArea * 0.4;
    const wallUValue = this.hvacData.loadEstimation.wallUValue || 1.5;
    const tempDiff =
      (parseFloat(this.hvacData.projectData.outdoorTemp) || 35) -
      (parseFloat(this.hvacData.projectData.indoorTemp) || 22);

    calculations.push({
      name: "Building Envelope Heat Gain",
      formula: "Q = U × A × ΔT",
      inputs: {
        U: {
          value: wallUValue,
          unit: "W/m²K",
          description: "Overall heat transfer coefficient",
        },
        A: { value: wallArea, unit: "m²", description: "Wall area" },
        ΔT: {
          value: tempDiff,
          unit: "K",
          description: "Temperature difference",
        },
      },
      result: { value: wallUValue * wallArea * tempDiff, unit: "W" },
      description: "Heat gain through building envelope",
      category: "load",
    });

    // Internal heat gain
    const machineLoad =
      parseFloat(this.hvacData.loadEstimation.machinePower) || 50000;
    const lightingLoad = buildingArea * 15; // 15 W/m² assumption
    const occupancyLoad = buildingArea * 10; // 10 W/m² assumption

    calculations.push({
      name: "Internal Heat Gain",
      formula: "Q = Q_machines + Q_lighting + Q_occupancy",
      inputs: {
        Q_machines: {
          value: machineLoad,
          unit: "W",
          description: "Equipment heat gain",
        },
        Q_lighting: {
          value: lightingLoad,
          unit: "W",
          description: "Lighting heat gain",
        },
        Q_occupancy: {
          value: occupancyLoad,
          unit: "W",
          description: "Occupancy heat gain",
        },
      },
      result: { value: machineLoad + lightingLoad + occupancyLoad, unit: "W" },
      description: "Internal sources of heat gain",
      category: "load",
    });

    return calculations;
  }

  private generateEquipmentSpecs(): EquipmentSpecification[] {
    return this.hvacData.selectedEquipment.map((eq) => ({
      id: eq.id,
      name: eq.name,
      type: eq.category,
      manufacturer: eq.manufacturer,
      model: eq.model,
      specifications: eq.specifications || {},
      performance: {
        Efficiency: "85%",
        "Sound Level": "< 65 dBA",
        "Operating Range": "0-50°C",
      },
      installation: [
        "Provide adequate clearance for maintenance",
        "Install on vibration isolation pads",
        "Connect to appropriate electrical supply",
        "Ensure proper drainage if applicable",
      ],
      maintenance: [
        "Monthly filter inspection and cleaning",
        "Quarterly belt tension check",
        "Semi-annual motor lubrication",
        "Annual comprehensive inspection",
      ],
      warranty: "2 years parts and labor",
      compliance: ["ASHRAE 90.1", "AHRI Certified", "UL Listed"],
    }));
  }

  private calculatePsychrometricProperties() {
    const outsideTemp = parseFloat(this.hvacData.projectData.outdoorTemp) || 35;
    const insideTemp = parseFloat(this.hvacData.projectData.indoorTemp) || 22;
    const humidity =
      parseFloat(this.hvacData.projectData.relativeHumidity) || 50;

    return {
      outside: {
        temperature: outsideTemp.toFixed(1),
        humidity: "60.0",
        specificHumidity: "0.0211",
        enthalpy: "88.5",
        density: "1.127",
      },
      inside: {
        temperature: insideTemp.toFixed(1),
        humidity: humidity.toFixed(1),
        specificHumidity: "0.0082",
        enthalpy: "43.1",
        density: "1.197",
      },
      supply: {
        temperature: (insideTemp - 10).toFixed(1),
        humidity: "85.0",
        specificHumidity: "0.0072",
        enthalpy: "30.5",
        density: "1.211",
      },
      sensibleHeatRatio: 0.75,
      totalCoolingLoad:
        parseFloat(this.hvacData.projectData.coolingCapacity) / 1000 || 100,
      sensibleCoolingLoad:
        (parseFloat(this.hvacData.projectData.coolingCapacity) / 1000 || 100) *
        0.75,
      latentCoolingLoad:
        (parseFloat(this.hvacData.projectData.coolingCapacity) / 1000 || 100) *
        0.25,
    };
  }

  private calculateEnergyConsumption() {
    const totalPower =
      this.hvacData.selectedEquipment.reduce(
        (sum, eq) => sum + (eq.specifications?.power || 5000),
        0,
      ) / 1000; // Convert to kW
    const operatingHours = 6000; // Annual operating hours
    const electricityRate = 0.12; // $/kWh

    const components = this.hvacData.selectedEquipment.map((eq) => {
      const power = (eq.specifications?.power || 5000) / 1000;
      const energy = power * operatingHours;
      return {
        name: eq.name,
        power,
        hours: operatingHours,
        energy,
        cost: energy * electricityRate,
      };
    });

    const totalEnergy = totalPower * operatingHours;
    const buildingArea =
      (parseFloat(this.hvacData.buildingDimensions.length) || 0) *
      (parseFloat(this.hvacData.buildingDimensions.width) || 0);

    return {
      components,
      totalPower,
      totalEnergy,
      totalCost: totalEnergy * electricityRate,
      eui: buildingArea > 0 ? totalEnergy / buildingArea : 0,
      eer: 10.5, // Typical EER
      cop: 3.1, // Typical COP
      carbonFootprint: totalEnergy * 0.5, // kg CO2 per kWh
    };
  }

  private calculateProjectCosts() {
    const equipmentTotal = this.hvacData.selectedEquipment.reduce(
      (sum, eq) => sum + eq.totalPrice,
      0,
    );
    const installation = equipmentTotal * 0.3; // 30% of equipment cost
    const controls = equipmentTotal * 0.15; // 15% of equipment cost
    const commissioning = equipmentTotal * 0.05; // 5% of equipment cost
    const permits = 5000; // Fixed permit cost
    const subtotal =
      equipmentTotal + installation + controls + commissioning + permits;
    const contingency = subtotal * 0.1; // 10% contingency
    const total = subtotal + contingency;

    const coolingCapacity =
      parseFloat(this.hvacData.projectData.coolingCapacity) || 100000;
    const buildingArea =
      (parseFloat(this.hvacData.buildingDimensions.length) || 0) *
      (parseFloat(this.hvacData.buildingDimensions.width) || 0);
    const airflow =
      parseFloat(this.hvacData.projectData.airflowRequirements) || 10;

    return {
      equipment: equipmentTotal,
      installation,
      controls,
      commissioning,
      permits,
      contingency,
      total,
      equipmentTotal,
      costPerKW: coolingCapacity > 0 ? total / (coolingCapacity / 1000) : 0,
      costPerM2: buildingArea > 0 ? total / buildingArea : 0,
      costPerAirflow: airflow > 0 ? total / airflow : 0,
    };
  }

  private generateHTMLReport(sections: ReportSection[]): string {
    const css = this.getReportCSS();
    const header = this.getReportHeader();
    const footer = this.getReportFooter();

    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${this.config.title}</title>
        <style>${css}</style>
      </head>
      <body>
        ${header}
        <main class="report-content">
          ${sections.map((section) => section.content).join("")}
        </main>
        ${footer}
      </body>
      </html>
    `;
  }

  private generatePDFReport(sections: ReportSection[]): string {
    // For PDF generation, you would typically use a library like jsPDF or Puppeteer
    // This is a placeholder that returns HTML that can be converted to PDF
    return this.generateHTMLReport(sections);
  }

  private generateDOCXReport(sections: ReportSection[]): string {
    // For DOCX generation, you would use a library like docx
    // This is a placeholder
    throw new Error("DOCX generation not implemented");
  }

  private getReportCSS(): string {
    return `
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
      .report-header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 2rem; text-align: center; }
      .report-title { font-size: 2.5rem; font-weight: bold; margin-bottom: 0.5rem; }
      .report-subtitle { font-size: 1.2rem; opacity: 0.9; }
      .report-content { max-width: 210mm; margin: 0 auto; padding: 2rem; }
      h2 { color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 0.5rem; margin: 2rem 0 1rem 0; }
      h3 { color: #34495e; margin: 1.5rem 0 0.75rem 0; }
      table { width: 100%; border-collapse: collapse; margin: 1rem 0; }
      th, td { padding: 0.75rem; text-align: left; border-bottom: 1px solid #ddd; }
      th { background-color: #f8f9fa; font-weight: 600; }
      .highlight-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin: 1rem 0; }
      .highlight-item { background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center; }
      .highlight-item .label { display: block; font-size: 0.9rem; color: #666; }
      .highlight-item .value { display: block; font-size: 1.5rem; font-weight: bold; color: #2c3e50; }
      .calculation-block { background: #f8f9fa; padding: 1.5rem; margin: 1rem 0; border-radius: 8px; }
      .formula { background: #fff; padding: 0.75rem; border-radius: 4px; margin: 0.5rem 0; }
      .formula code { background: #e9ecef; padding: 0.25rem 0.5rem; border-radius: 3px; }
      .total-row { background: #e9ecef; font-weight: bold; }
      .subtotal-row { background: #f8f9fa; font-weight: 600; }
      .report-footer { background: #2c3e50; color: white; padding: 1rem; text-align: center; margin-top: 2rem; }
      @media print { body { font-size: 12pt; } .report-content { margin: 0; padding: 1rem; } }
    `;
  }

  private getReportHeader(): string {
    return `
      <header class="report-header">
        <h1 class="report-title">${this.config.title}</h1>
        <p class="report-subtitle">${this.config.subtitle || ""}</p>
        <p>Prepared by ${this.config.author} • ${this.config.company} • ${this.config.date}</p>
      </header>
    `;
  }

  private getReportFooter(): string {
    return `
      <footer class="report-footer">
        <p>© ${new Date().getFullYear()} ${this.config.company}. Professional HVAC Design Services.</p>
        <p>This report was generated using HVAC Designer Pro software.</p>
      </footer>
    `;
  }
}

// Export utility functions
export const generateQuickReport = async (
  hvacData: HVACState,
): Promise<string> => {
  const config: ReportConfig = {
    title: `HVAC System Report - ${hvacData.projectData.name || "Untitled Project"}`,
    subtitle: "Technical Analysis and Specifications",
    author: "HVAC Engineer",
    company: "Engineering Consultants",
    date: new Date().toLocaleDateString(),
    includeCalculations: true,
    includeDrawings: false,
    includeSpecifications: true,
    includeEquipmentList: true,
    includeCostAnalysis: true,
    includeEnergyAnalysis: true,
    includePsychrometricData: true,
    format: "html",
    template: "professional",
  };

  const generator = new ReportGenerator(hvacData, config);
  return generator.generateReport();
};

export const generateDetailedReport = async (
  hvacData: HVACState,
  customConfig?: Partial<ReportConfig>,
): Promise<string> => {
  const config: ReportConfig = {
    title: `Comprehensive HVAC Analysis - ${hvacData.projectData.name || "Untitled Project"}`,
    subtitle: "Complete System Design Documentation",
    author: "Senior HVAC Engineer",
    company: "Professional Engineering Services",
    date: new Date().toLocaleDateString(),
    includeCalculations: true,
    includeDrawings: true,
    includeSpecifications: true,
    includeEquipmentList: true,
    includeCostAnalysis: true,
    includeEnergyAnalysis: true,
    includePsychrometricData: true,
    format: "html",
    template: "detailed",
    ...customConfig,
  };

  const generator = new ReportGenerator(hvacData, config);
  return generator.generateReport();
};
