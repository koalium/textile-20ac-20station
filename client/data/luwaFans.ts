export interface PerformancePoint {
  rpm: number;
  airflowCFM: number;
  staticPressurePa: number;
  powerKW: number;
  efficiency: number;
}

export interface AeroData {
  reynoldsNumber: number;
  flowCoefficient: number;
  pressureCoefficient: number;
  powerCoefficient: number;
  specificSpeed: number;
  specificDiameter: number;
  surgeMargin: number;
  stallMargin: number;
}

export interface LuwaFan {
  series: string;
  type: string;
  bladeNumber: number;
  bladeAngle: number;
  bladeDiameter: number;
  hubDiameter: number;
  motorPowerHP: number;
  motorPowerKW: number;
  motorRPM: number;
  maxAirflowCFM: number;
  maxStaticPressurePa: number;
  soundPowerLevel: number;
  weight: number;
  housingMaterial: string;
  performanceCurve: PerformancePoint[];
  aeroData: AeroData;
}

export const luwaFans: Record<string, LuwaFan> = {
  "F-1120A": {
    series: "1120",
    type: "Axial",
    bladeNumber: 5,
    bladeAngle: 15.0,
    bladeDiameter: 1120,
    hubDiameter: 280,
    motorPowerHP: 20.1,
    motorPowerKW: 15.0,
    motorRPM: 2900,
    maxAirflowCFM: 12000,
    maxStaticPressurePa: 800,
    soundPowerLevel: 82.5,
    weight: 145,
    housingMaterial: "Galvanized steel",
    performanceCurve: [
      { rpm: 2900, airflowCFM: 0, staticPressurePa: 950, powerKW: 3.9, efficiency: 0 },
      { rpm: 2900, airflowCFM: 2000, staticPressurePa: 920, powerKW: 6.3, efficiency: 45 },
      { rpm: 2900, airflowCFM: 4000, staticPressurePa: 880, powerKW: 8.4, efficiency: 62 },
      { rpm: 2900, airflowCFM: 6000, staticPressurePa: 850, powerKW: 10.3, efficiency: 72 },
      { rpm: 2900, airflowCFM: 8000, staticPressurePa: 820, powerKW: 12.3, efficiency: 77 },
      { rpm: 2900, airflowCFM: 10000, staticPressurePa: 800, powerKW: 15.0, efficiency: 78.5 },
      { rpm: 2900, airflowCFM: 12000, staticPressurePa: 750, powerKW: 16.8, efficiency: 76 },
      { rpm: 2900, airflowCFM: 14000, staticPressurePa: 680, powerKW: 18.5, efficiency: 70 },
      { rpm: 2900, airflowCFM: 16000, staticPressurePa: 600, powerKW: 19.5, efficiency: 62 },
      { rpm: 2900, airflowCFM: 18000, staticPressurePa: 500, powerKW: 20.1, efficiency: 52 }
    ],
    aeroData: {
      reynoldsNumber: 2.5E6,
      flowCoefficient: 0.125,
      pressureCoefficient: 0.85,
      powerCoefficient: 0.045,
      specificSpeed: 82.5,
      specificDiameter: 1.45,
      surgeMargin: 15.0,
      stallMargin: 12.0
    }
  },
  "F-1120B": {
    series: "1120",
    type: "Axial",
    bladeNumber: 10,
    bladeAngle: 18.5,
    bladeDiameter: 1120,
    hubDiameter: 280,
    motorPowerHP: 25.3,
    motorPowerKW: 18.9,
    motorRPM: 2900,
    maxAirflowCFM: 15000,
    maxStaticPressurePa: 950,
    soundPowerLevel: 84.0,
    weight: 155,
    housingMaterial: "Galvanized steel",
    performanceCurve: [
      { rpm: 2900, airflowCFM: 0, staticPressurePa: 1100, powerKW: 4.5, efficiency: 0 },
      { rpm: 2900, airflowCFM: 2500, staticPressurePa: 1070, powerKW: 7.8, efficiency: 50 },
      { rpm: 2900, airflowCFM: 5000, staticPressurePa: 1030, powerKW: 10.5, efficiency: 67 },
      { rpm: 2900, airflowCFM: 7500, staticPressurePa: 990, powerKW: 13.2, efficiency: 75 },
      { rpm: 2900, airflowCFM: 10000, staticPressurePa: 960, powerKW: 16.0, efficiency: 80 },
      { rpm: 2900, airflowCFM: 12500, staticPressurePa: 930, powerKW: 18.5, efficiency: 82 },
      { rpm: 2900, airflowCFM: 15000, staticPressurePa: 880, powerKW: 20.5, efficiency: 80 },
      { rpm: 2900, airflowCFM: 17500, staticPressurePa: 800, powerKW: 21.8, efficiency: 75 },
      { rpm: 2900, airflowCFM: 20000, staticPressurePa: 700, powerKW: 22.5, efficiency: 65 },
      { rpm: 2900, airflowCFM: 22500, staticPressurePa: 550, powerKW: 22.8, efficiency: 52 }
    ],
    aeroData: {
      reynoldsNumber: 2.6E6,
      flowCoefficient: 0.130,
      pressureCoefficient: 0.88,
      powerCoefficient: 0.048,
      specificSpeed: 85.0,
      specificDiameter: 1.42,
      surgeMargin: 16.0,
      stallMargin: 13.0
    }
  },
  "F-1400A": {
    series: "1400",
    type: "Axial",
    bladeNumber: 5,
    bladeAngle: 12.5,
    bladeDiameter: 1400,
    hubDiameter: 350,
    motorPowerHP: 16.1,
    motorPowerKW: 12.0,
    motorRPM: 1450,
    maxAirflowCFM: 9500,
    maxStaticPressurePa: 650,
    soundPowerLevel: 80.0,
    weight: 180,
    housingMaterial: "Galvanized steel",
    performanceCurve: [
      { rpm: 1450, airflowCFM: 0, staticPressurePa: 750, powerKW: 2.5, efficiency: 0 },
      { rpm: 1450, airflowCFM: 1500, staticPressurePa: 720, powerKW: 4.8, efficiency: 42 },
      { rpm: 1450, airflowCFM: 3000, staticPressurePa: 690, powerKW: 6.5, efficiency: 58 },
      { rpm: 1450, airflowCFM: 4500, staticPressurePa: 670, powerKW: 8.0, efficiency: 68 },
      { rpm: 1450, airflowCFM: 6000, staticPressurePa: 650, powerKW: 9.5, efficiency: 73 },
      { rpm: 1450, airflowCFM: 7500, staticPressurePa: 630, powerKW: 11.0, efficiency: 75 },
      { rpm: 1450, airflowCFM: 9000, staticPressurePa: 590, powerKW: 12.0, efficiency: 72 },
      { rpm: 1450, airflowCFM: 10500, staticPressurePa: 530, powerKW: 12.5, efficiency: 65 },
      { rpm: 1450, airflowCFM: 12000, staticPressurePa: 450, powerKW: 12.8, efficiency: 55 },
      { rpm: 1450, airflowCFM: 13500, staticPressurePa: 350, powerKW: 12.9, efficiency: 42 }
    ],
    aeroData: {
      reynoldsNumber: 2.2E6,
      flowCoefficient: 0.115,
      pressureCoefficient: 0.80,
      powerCoefficient: 0.042,
      specificSpeed: 78.0,
      specificDiameter: 1.50,
      surgeMargin: 14.0,
      stallMargin: 11.0
    }
  },
  "F-1400B": {
    series: "1400",
    type: "Axial",
    bladeNumber: 10,
    bladeAngle: 17.0,
    bladeDiameter: 1400,
    hubDiameter: 350,
    motorPowerHP: 30.5,
    motorPowerKW: 22.8,
    motorRPM: 1450,
    maxAirflowCFM: 18000,
    maxStaticPressurePa: 1100,
    soundPowerLevel: 85.5,
    weight: 210,
    housingMaterial: "Galvanized steel",
    performanceCurve: [
      { rpm: 1450, airflowCFM: 0, staticPressurePa: 1250, powerKW: 4.0, efficiency: 0 },
      { rpm: 1450, airflowCFM: 3000, staticPressurePa: 1220, powerKW: 7.5, efficiency: 52 },
      { rpm: 1450, airflowCFM: 6000, staticPressurePa: 1180, powerKW: 10.5, efficiency: 70 },
      { rpm: 1450, airflowCFM: 9000, staticPressurePa: 1140, powerKW: 13.5, efficiency: 78 },
      { rpm: 1450, airflowCFM: 12000, staticPressurePa: 1100, powerKW: 16.5, efficiency: 82 },
      { rpm: 1450, airflowCFM: 15000, staticPressurePa: 1050, powerKW: 19.5, efficiency: 83 },
      { rpm: 1450, airflowCFM: 18000, staticPressurePa: 950, powerKW: 22.0, efficiency: 80 },
      { rpm: 1450, airflowCFM: 21000, staticPressurePa: 800, powerKW: 23.5, efficiency: 72 },
      { rpm: 1450, airflowCFM: 24000, staticPressurePa: 600, powerKW: 24.0, efficiency: 60 },
      { rpm: 1450, airflowCFM: 27000, staticPressurePa: 350, powerKW: 24.2, efficiency: 45 }
    ],
    aeroData: {
      reynoldsNumber: 2.8E6,
      flowCoefficient: 0.140,
      pressureCoefficient: 0.92,
      powerCoefficient: 0.052,
      specificSpeed: 88.0,
      specificDiameter: 1.38,
      surgeMargin: 17.0,
      stallMargin: 14.0
    }
  },
  "F-1600A": {
    series: "1600",
    type: "Axial",
    bladeNumber: 10,
    bladeAngle: 22.0,
    bladeDiameter: 1600,
    hubDiameter: 400,
    motorPowerHP: 40.2,
    motorPowerKW: 30.0,
    motorRPM: 1450,
    maxAirflowCFM: 25000,
    maxStaticPressurePa: 1500,
    soundPowerLevel: 88.0,
    weight: 245,
    housingMaterial: "Galvanized steel",
    performanceCurve: [
      { rpm: 1450, airflowCFM: 0, staticPressurePa: 1700, powerKW: 6.0, efficiency: 0 },
      { rpm: 1450, airflowCFM: 4000, staticPressurePa: 1650, powerKW: 11.0, efficiency: 55 },
      { rpm: 1450, airflowCFM: 8000, staticPressurePa: 1600, powerKW: 15.5, efficiency: 72 },
      { rpm: 1450, airflowCFM: 12000, staticPressurePa: 1550, powerKW: 19.5, efficiency: 80 },
      { rpm: 1450, airflowCFM: 16000, staticPressurePa: 1500, powerKW: 24.0, efficiency: 84.5 },
      { rpm: 1450, airflowCFM: 20000, staticPressurePa: 1420, powerKW: 28.0, efficiency: 85 },
      { rpm: 1450, airflowCFM: 24000, staticPressurePa: 1300, powerKW: 31.0, efficiency: 82 },
      { rpm: 1450, airflowCFM: 28000, staticPressurePa: 1100, powerKW: 33.0, efficiency: 75 },
      { rpm: 1450, airflowCFM: 32000, staticPressurePa: 800, powerKW: 34.0, efficiency: 65 },
      { rpm: 1450, airflowCFM: 36000, staticPressurePa: 450, powerKW: 34.2, efficiency: 50 }
    ],
    aeroData: {
      reynoldsNumber: 3.0E6,
      flowCoefficient: 0.150,
      pressureCoefficient: 0.95,
      powerCoefficient: 0.055,
      specificSpeed: 90.0,
      specificDiameter: 1.35,
      surgeMargin: 18.0,
      stallMargin: 15.0
    }
  },
  "F-2000A": {
    series: "2000",
    type: "Mixed Flow",
    bladeNumber: 10,
    bladeAngle: 18.0,
    bladeDiameter: 2000,
    hubDiameter: 500,
    motorPowerHP: 60.1,
    motorPowerKW: 44.8,
    motorRPM: 720,
    maxAirflowCFM: 35000,
    maxStaticPressurePa: 2200,
    soundPowerLevel: 92.0,
    weight: 380,
    housingMaterial: "Galvanized steel",
    performanceCurve: [
      { rpm: 720, airflowCFM: 0, staticPressurePa: 2400, powerKW: 10.0, efficiency: 0 },
      { rpm: 720, airflowCFM: 6000, staticPressurePa: 2350, powerKW: 17.0, efficiency: 62 },
      { rpm: 720, airflowCFM: 12000, staticPressurePa: 2300, powerKW: 23.5, efficiency: 78 },
      { rpm: 720, airflowCFM: 18000, staticPressurePa: 2250, powerKW: 30.0, efficiency: 85 },
      { rpm: 720, airflowCFM: 24000, staticPressurePa: 2200, powerKW: 36.5, efficiency: 90 },
      { rpm: 720, airflowCFM: 30000, staticPressurePa: 2120, powerKW: 42.5, efficiency: 91 },
      { rpm: 720, airflowCFM: 36000, staticPressurePa: 2000, powerKW: 48.0, efficiency: 89 },
      { rpm: 720, airflowCFM: 42000, staticPressurePa: 1800, powerKW: 52.5, efficiency: 85 },
      { rpm: 720, airflowCFM: 48000, staticPressurePa: 1500, powerKW: 55.5, efficiency: 78 },
      { rpm: 720, airflowCFM: 54000, staticPressurePa: 1100, powerKW: 56.5, efficiency: 68 }
    ],
    aeroData: {
      reynoldsNumber: 3.6E6,
      flowCoefficient: 0.180,
      pressureCoefficient: 1.10,
      powerCoefficient: 0.070,
      specificSpeed: 100.0,
      specificDiameter: 1.20,
      surgeMargin: 22.0,
      stallMargin: 19.0
    }
  }
};

export const fanSeries = ['1120', '1400', '1600', '1800', '2000'];

export const getFansBySeroes = (series: string): LuwaFan[] => {
  return Object.entries(luwaFans)
    .filter(([_, fan]) => fan.series === series)
    .map(([_, fan]) => fan);
};
