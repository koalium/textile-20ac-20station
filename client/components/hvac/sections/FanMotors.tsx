import React, { useState, useEffect, useRef, useMemo } from "react";
import { Block } from "../shared/Block";
import { FormField } from "../shared/FormField";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ScatterController,
} from "chart.js";
import { Scatter } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ScatterController,
);

interface PerformanceData {
  fan_id: number;
  blade_angle_deg: number;
  airflow_m3_s: number;
  delta_p_tot_kpm2?: number;
  motor_shaft_power_kw?: number;
}

// Comprehensive fan performance data
const performanceDataRaw: PerformanceData[] = [
  // Fan ID 1: B 410-1120, Dia: 1120, RPM: 1500
  // Pressure data (retained for consistency with previous request)
  {
    fan_id: 1,
    blade_angle_deg: 5.0,
    airflow_m3_s: 10.0,
    delta_p_tot_kpm2: 22.4,
  },
  {
    fan_id: 1,
    blade_angle_deg: 5.0,
    airflow_m3_s: 12.5,
    delta_p_tot_kpm2: 20.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 5.0,
    airflow_m3_s: 14.0,
    delta_p_tot_kpm2: 18.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 5.0,
    airflow_m3_s: 16.0,
    delta_p_tot_kpm2: 16.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 5.0,
    airflow_m3_s: 18.0,
    delta_p_tot_kpm2: 14.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 5.0,
    airflow_m3_s: 20.0,
    delta_p_tot_kpm2: 12.5,
  },
  {
    fan_id: 1,
    blade_angle_deg: 5.0,
    airflow_m3_s: 22.4,
    delta_p_tot_kpm2: 10.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 8.0,
    airflow_m3_s: 10.0,
    delta_p_tot_kpm2: 36.5,
  },
  {
    fan_id: 1,
    blade_angle_deg: 8.0,
    airflow_m3_s: 12.5,
    delta_p_tot_kpm2: 31.5,
  },
  {
    fan_id: 1,
    blade_angle_deg: 8.0,
    airflow_m3_s: 14.0,
    delta_p_tot_kpm2: 28.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 8.0,
    airflow_m3_s: 16.0,
    delta_p_tot_kpm2: 25.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 8.0,
    airflow_m3_s: 18.0,
    delta_p_tot_kpm2: 22.4,
  },
  {
    fan_id: 1,
    blade_angle_deg: 8.0,
    airflow_m3_s: 20.0,
    delta_p_tot_kpm2: 20.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 8.0,
    airflow_m3_s: 22.4,
    delta_p_tot_kpm2: 18.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 8.0,
    airflow_m3_s: 25.0,
    delta_p_tot_kpm2: 16.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 8.0,
    airflow_m3_s: 28.0,
    delta_p_tot_kpm2: 14.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 11.0,
    airflow_m3_s: 10.0,
    delta_p_tot_kpm2: 50.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 11.0,
    airflow_m3_s: 12.5,
    delta_p_tot_kpm2: 45.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 11.0,
    airflow_m3_s: 14.0,
    delta_p_tot_kpm2: 40.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 11.0,
    airflow_m3_s: 16.0,
    delta_p_tot_kpm2: 36.5,
  },
  {
    fan_id: 1,
    blade_angle_deg: 11.0,
    airflow_m3_s: 18.0,
    delta_p_tot_kpm2: 31.5,
  },
  {
    fan_id: 1,
    blade_angle_deg: 11.0,
    airflow_m3_s: 20.0,
    delta_p_tot_kpm2: 28.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 11.0,
    airflow_m3_s: 22.4,
    delta_p_tot_kpm2: 25.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 11.0,
    airflow_m3_s: 25.0,
    delta_p_tot_kpm2: 22.4,
  },
  {
    fan_id: 1,
    blade_angle_deg: 11.0,
    airflow_m3_s: 28.0,
    delta_p_tot_kpm2: 20.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 11.0,
    airflow_m3_s: 31.5,
    delta_p_tot_kpm2: 18.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 14.0,
    airflow_m3_s: 10.0,
    delta_p_tot_kpm2: 63.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 14.0,
    airflow_m3_s: 12.5,
    delta_p_tot_kpm2: 56.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 14.0,
    airflow_m3_s: 14.0,
    delta_p_tot_kpm2: 50.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 14.0,
    airflow_m3_s: 16.0,
    delta_p_tot_kpm2: 45.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 14.0,
    airflow_m3_s: 18.0,
    delta_p_tot_kpm2: 40.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 14.0,
    airflow_m3_s: 20.0,
    delta_p_tot_kpm2: 36.5,
  },
  {
    fan_id: 1,
    blade_angle_deg: 14.0,
    airflow_m3_s: 22.4,
    delta_p_tot_kpm2: 31.5,
  },
  {
    fan_id: 1,
    blade_angle_deg: 14.0,
    airflow_m3_s: 25.0,
    delta_p_tot_kpm2: 28.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 14.0,
    airflow_m3_s: 28.0,
    delta_p_tot_kpm2: 25.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 14.0,
    airflow_m3_s: 31.5,
    delta_p_tot_kpm2: 22.4,
  },
  {
    fan_id: 1,
    blade_angle_deg: 14.0,
    airflow_m3_s: 35.5,
    delta_p_tot_kpm2: 20.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 17.0,
    airflow_m3_s: 12.5,
    delta_p_tot_kpm2: 71.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 17.0,
    airflow_m3_s: 14.0,
    delta_p_tot_kpm2: 63.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 17.0,
    airflow_m3_s: 16.0,
    delta_p_tot_kpm2: 56.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 17.0,
    airflow_m3_s: 18.0,
    delta_p_tot_kpm2: 50.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 17.0,
    airflow_m3_s: 20.0,
    delta_p_tot_kpm2: 45.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 17.0,
    airflow_m3_s: 22.4,
    delta_p_tot_kpm2: 40.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 17.0,
    airflow_m3_s: 25.0,
    delta_p_tot_kpm2: 36.5,
  },
  {
    fan_id: 1,
    blade_angle_deg: 17.0,
    airflow_m3_s: 28.0,
    delta_p_tot_kpm2: 31.5,
  },
  {
    fan_id: 1,
    blade_angle_deg: 17.0,
    airflow_m3_s: 31.5,
    delta_p_tot_kpm2: 28.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 17.0,
    airflow_m3_s: 35.5,
    delta_p_tot_kpm2: 25.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 20.0,
    airflow_m3_s: 16.0,
    delta_p_tot_kpm2: 80.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 20.0,
    airflow_m3_s: 18.0,
    delta_p_tot_kpm2: 71.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 20.0,
    airflow_m3_s: 20.0,
    delta_p_tot_kpm2: 63.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 20.0,
    airflow_m3_s: 22.4,
    delta_p_tot_kpm2: 56.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 20.0,
    airflow_m3_s: 25.0,
    delta_p_tot_kpm2: 50.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 20.0,
    airflow_m3_s: 28.0,
    delta_p_tot_kpm2: 45.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 20.0,
    airflow_m3_s: 31.5,
    delta_p_tot_kpm2: 40.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 20.0,
    airflow_m3_s: 35.5,
    delta_p_tot_kpm2: 36.5,
  },
  {
    fan_id: 1,
    blade_angle_deg: 23.0,
    airflow_m3_s: 20.0,
    delta_p_tot_kpm2: 80.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 23.0,
    airflow_m3_s: 22.4,
    delta_p_tot_kpm2: 71.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 23.0,
    airflow_m3_s: 25.0,
    delta_p_tot_kpm2: 63.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 23.0,
    airflow_m3_s: 28.0,
    delta_p_tot_kpm2: 56.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 23.0,
    airflow_m3_s: 31.5,
    delta_p_tot_kpm2: 50.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 23.0,
    airflow_m3_s: 35.5,
    delta_p_tot_kpm2: 45.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 26.0,
    airflow_m3_s: 25.0,
    delta_p_tot_kpm2: 80.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 26.0,
    airflow_m3_s: 28.0,
    delta_p_tot_kpm2: 71.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 26.0,
    airflow_m3_s: 31.5,
    delta_p_tot_kpm2: 63.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 26.0,
    airflow_m3_s: 35.5,
    delta_p_tot_kpm2: 56.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 29.0,
    airflow_m3_s: 31.5,
    delta_p_tot_kpm2: 80.0,
  },
  {
    fan_id: 1,
    blade_angle_deg: 29.0,
    airflow_m3_s: 35.5,
    delta_p_tot_kpm2: 71.0,
  },
  // Motor power data for Fan ID 1
  {
    fan_id: 1,
    blade_angle_deg: 5,
    airflow_m3_s: 10,
    motor_shaft_power_kw: 5.5,
  },
  { fan_id: 1, blade_angle_deg: 11, airflow_m3_s: 14, motor_shaft_power_kw: 9 },
  {
    fan_id: 1,
    blade_angle_deg: 14,
    airflow_m3_s: 18,
    motor_shaft_power_kw: 12.4,
  },
  {
    fan_id: 1,
    blade_angle_deg: 17,
    airflow_m3_s: 20,
    motor_shaft_power_kw: 17,
  },
  {
    fan_id: 1,
    blade_angle_deg: 20,
    airflow_m3_s: 22.4,
    motor_shaft_power_kw: 21.6,
  },
  {
    fan_id: 1,
    blade_angle_deg: 26,
    airflow_m3_s: 28,
    motor_shaft_power_kw: 26,
  },
  {
    fan_id: 1,
    blade_angle_deg: 26,
    airflow_m3_s: 31.5,
    motor_shaft_power_kw: 26,
  },
  {
    fan_id: 1,
    blade_angle_deg: 29,
    airflow_m3_s: 31.5,
    motor_shaft_power_kw: 33,
  },
  {
    fan_id: 1,
    blade_angle_deg: 29,
    airflow_m3_s: 35.5,
    motor_shaft_power_kw: 32,
  },

  // Fan ID 6: B 410-1400, Dia: 1400, RPM: 1000
  {
    fan_id: 6,
    blade_angle_deg: 5.0,
    airflow_m3_s: 10.0,
    delta_p_tot_kpm2: 22.4,
  },
  {
    fan_id: 6,
    blade_angle_deg: 5.0,
    airflow_m3_s: 11.2,
    delta_p_tot_kpm2: 20.0,
  },
  {
    fan_id: 6,
    blade_angle_deg: 5.0,
    airflow_m3_s: 12.5,
    delta_p_tot_kpm2: 18.0,
  },
  {
    fan_id: 6,
    blade_angle_deg: 5.0,
    airflow_m3_s: 14.0,
    delta_p_tot_kpm2: 16.0,
  },
  {
    fan_id: 6,
    blade_angle_deg: 5.0,
    airflow_m3_s: 16.0,
    delta_p_tot_kpm2: 14.0,
  },
  {
    fan_id: 6,
    blade_angle_deg: 5.0,
    airflow_m3_s: 18.0,
    delta_p_tot_kpm2: 12.5,
  },
  {
    fan_id: 6,
    blade_angle_deg: 5.0,
    airflow_m3_s: 20.0,
    delta_p_tot_kpm2: 11.2,
  },
  {
    fan_id: 6,
    blade_angle_deg: 5.0,
    airflow_m3_s: 22.4,
    delta_p_tot_kpm2: 10.0,
  },
  {
    fan_id: 6,
    blade_angle_deg: 5.0,
    airflow_m3_s: 25.0,
    delta_p_tot_kpm2: 9.0,
  },
  {
    fan_id: 6,
    blade_angle_deg: 8.0,
    airflow_m3_s: 10.0,
    delta_p_tot_kpm2: 31.5,
  },
  {
    fan_id: 6,
    blade_angle_deg: 8.0,
    airflow_m3_s: 11.2,
    delta_p_tot_kpm2: 28.0,
  },
  {
    fan_id: 6,
    blade_angle_deg: 8.0,
    airflow_m3_s: 12.5,
    delta_p_tot_kpm2: 25.0,
  },
  {
    fan_id: 6,
    blade_angle_deg: 14.0,
    airflow_m3_s: 28.0,
    delta_p_tot_kpm2: 22.4,
  },
  {
    fan_id: 6,
    blade_angle_deg: 14.0,
    airflow_m3_s: 31.5,
    delta_p_tot_kpm2: 20.0,
  },
  {
    fan_id: 6,
    blade_angle_deg: 17.0,
    airflow_m3_s: 16.0,
    delta_p_tot_kpm2: 56.0,
  },
  {
    fan_id: 6,
    blade_angle_deg: 17.0,
    airflow_m3_s: 18.0,
    delta_p_tot_kpm2: 50.0,
  },
  {
    fan_id: 6,
    blade_angle_deg: 17.0,
    airflow_m3_s: 20.0,
    delta_p_tot_kpm2: 45.0,
  },
  {
    fan_id: 6,
    blade_angle_deg: 17.0,
    airflow_m3_s: 22.4,
    delta_p_tot_kpm2: 40.0,
  },
  {
    fan_id: 6,
    blade_angle_deg: 17.0,
    airflow_m3_s: 25.0,
    delta_p_tot_kpm2: 35.5,
  },
  {
    fan_id: 6,
    blade_angle_deg: 17.0,
    airflow_m3_s: 28.0,
    delta_p_tot_kpm2: 31.5,
  },
  {
    fan_id: 6,
    blade_angle_deg: 17.0,
    airflow_m3_s: 31.5,
    delta_p_tot_kpm2: 28.0,
  },
  {
    fan_id: 6,
    blade_angle_deg: 17.0,
    airflow_m3_s: 35.5,
    delta_p_tot_kpm2: 25.0,
  },
  {
    fan_id: 6,
    blade_angle_deg: 20.0,
    airflow_m3_s: 20.0,
    delta_p_tot_kpm2: 63.0,
  },
  {
    fan_id: 6,
    blade_angle_deg: 20.0,
    airflow_m3_s: 22.4,
    delta_p_tot_kpm2: 56.0,
  },
  {
    fan_id: 6,
    blade_angle_deg: 20.0,
    airflow_m3_s: 25.0,
    delta_p_tot_kpm2: 50.0,
  },
  {
    fan_id: 6,
    blade_angle_deg: 20.0,
    airflow_m3_s: 28.0,
    delta_p_tot_kpm2: 45.0,
  },
  {
    fan_id: 6,
    blade_angle_deg: 20.0,
    airflow_m3_s: 31.5,
    delta_p_tot_kpm2: 40.0,
  },
  {
    fan_id: 6,
    blade_angle_deg: 20.0,
    airflow_m3_s: 35.5,
    delta_p_tot_kpm2: 35.5,
  },
  {
    fan_id: 6,
    blade_angle_deg: 23.0,
    airflow_m3_s: 25.0,
    delta_p_tot_kpm2: 63.0,
  },
  {
    fan_id: 6,
    blade_angle_deg: 23.0,
    airflow_m3_s: 28.0,
    delta_p_tot_kpm2: 56.0,
  },
  {
    fan_id: 6,
    blade_angle_deg: 23.0,
    airflow_m3_s: 31.5,
    delta_p_tot_kpm2: 50.0,
  },
  {
    fan_id: 6,
    blade_angle_deg: 23.0,
    airflow_m3_s: 35.5,
    delta_p_tot_kpm2: 45.0,
  },
  {
    fan_id: 6,
    blade_angle_deg: 26.0,
    airflow_m3_s: 31.5,
    delta_p_tot_kpm2: 63.0,
  },
  {
    fan_id: 6,
    blade_angle_deg: 26.0,
    airflow_m3_s: 35.5,
    delta_p_tot_kpm2: 56.0,
  },
  {
    fan_id: 6,
    blade_angle_deg: 29.0,
    airflow_m3_s: 35.5,
    delta_p_tot_kpm2: 63.0,
  },
  // Motor power data for Fan ID 6
  { fan_id: 6, blade_angle_deg: 8, airflow_m3_s: 14, motor_shaft_power_kw: 8 },
  { fan_id: 6, blade_angle_deg: 11, airflow_m3_s: 18, motor_shaft_power_kw: 9 },
  {
    fan_id: 6,
    blade_angle_deg: 14,
    airflow_m3_s: 22.4,
    motor_shaft_power_kw: 11,
  },
  {
    fan_id: 6,
    blade_angle_deg: 17,
    airflow_m3_s: 25,
    motor_shaft_power_kw: 13.4,
  },
  {
    fan_id: 6,
    blade_angle_deg: 20,
    airflow_m3_s: 28,
    motor_shaft_power_kw: 18.2,
  },
  {
    fan_id: 6,
    blade_angle_deg: 23,
    airflow_m3_s: 31.5,
    motor_shaft_power_kw: 20,
  },
  {
    fan_id: 6,
    blade_angle_deg: 23,
    airflow_m3_s: 35.5,
    motor_shaft_power_kw: 20,
  },
  {
    fan_id: 6,
    blade_angle_deg: 26,
    airflow_m3_s: 35.5,
    motor_shaft_power_kw: 23,
  },
  {
    fan_id: 6,
    blade_angle_deg: 29,
    airflow_m3_s: 40,
    motor_shaft_power_kw: 29,
  },
  {
    fan_id: 6,
    blade_angle_deg: 29,
    airflow_m3_s: 45,
    motor_shaft_power_kw: 30,
  },

  // Fan ID 7: B 410-1600, Dia: 1600, RPM: 1000
  {
    fan_id: 7,
    blade_angle_deg: 5.0,
    airflow_m3_s: 14.0,
    delta_p_tot_kpm2: 22.4,
  },
  {
    fan_id: 7,
    blade_angle_deg: 5.0,
    airflow_m3_s: 16.0,
    delta_p_tot_kpm2: 20.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 5.0,
    airflow_m3_s: 18.0,
    delta_p_tot_kpm2: 18.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 5.0,
    airflow_m3_s: 20.0,
    delta_p_tot_kpm2: 16.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 5.0,
    airflow_m3_s: 22.4,
    delta_p_tot_kpm2: 14.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 5.0,
    airflow_m3_s: 25.0,
    delta_p_tot_kpm2: 12.5,
  },
  {
    fan_id: 7,
    blade_angle_deg: 5.0,
    airflow_m3_s: 28.0,
    delta_p_tot_kpm2: 11.2,
  },
  {
    fan_id: 7,
    blade_angle_deg: 5.0,
    airflow_m3_s: 31.5,
    delta_p_tot_kpm2: 10.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 5.0,
    airflow_m3_s: 35.5,
    delta_p_tot_kpm2: 8.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 8.0,
    airflow_m3_s: 16.0,
    delta_p_tot_kpm2: 31.5,
  },
  {
    fan_id: 7,
    blade_angle_deg: 8.0,
    airflow_m3_s: 18.0,
    delta_p_tot_kpm2: 28.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 8.0,
    airflow_m3_s: 20.0,
    delta_p_tot_kpm2: 25.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 8.0,
    airflow_m3_s: 22.4,
    delta_p_tot_kpm2: 22.4,
  },
  {
    fan_id: 7,
    blade_angle_deg: 8.0,
    airflow_m3_s: 25.0,
    delta_p_tot_kpm2: 20.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 8.0,
    airflow_m3_s: 28.0,
    delta_p_tot_kpm2: 18.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 8.0,
    airflow_m3_s: 31.5,
    delta_p_tot_kpm2: 16.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 8.0,
    airflow_m3_s: 35.5,
    delta_p_tot_kpm2: 14.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 8.0,
    airflow_m3_s: 40.0,
    delta_p_tot_kpm2: 12.5,
  },
  {
    fan_id: 7,
    blade_angle_deg: 11.0,
    airflow_m3_s: 18.0,
    delta_p_tot_kpm2: 40.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 11.0,
    airflow_m3_s: 20.0,
    delta_p_tot_kpm2: 35.5,
  },
  {
    fan_id: 7,
    blade_angle_deg: 11.0,
    airflow_m3_s: 22.4,
    delta_p_tot_kpm2: 31.5,
  },
  {
    fan_id: 7,
    blade_angle_deg: 11.0,
    airflow_m3_s: 25.0,
    delta_p_tot_kpm2: 28.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 11.0,
    airflow_m3_s: 28.0,
    delta_p_tot_kpm2: 25.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 11.0,
    airflow_m3_s: 31.5,
    delta_p_tot_kpm2: 22.4,
  },
  {
    fan_id: 7,
    blade_angle_deg: 11.0,
    airflow_m3_s: 35.5,
    delta_p_tot_kpm2: 20.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 11.0,
    airflow_m3_s: 40.0,
    delta_p_tot_kpm2: 18.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 11.0,
    airflow_m3_s: 45.0,
    delta_p_tot_kpm2: 16.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 14.0,
    airflow_m3_s: 22.4,
    delta_p_tot_kpm2: 50.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 14.0,
    airflow_m3_s: 25.0,
    delta_p_tot_kpm2: 45.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 14.0,
    airflow_m3_s: 28.0,
    delta_p_tot_kpm2: 40.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 14.0,
    airflow_m3_s: 31.5,
    delta_p_tot_kpm2: 35.5,
  },
  {
    fan_id: 7,
    blade_angle_deg: 14.0,
    airflow_m3_s: 35.5,
    delta_p_tot_kpm2: 31.5,
  },
  {
    fan_id: 7,
    blade_angle_deg: 14.0,
    airflow_m3_s: 40.0,
    delta_p_tot_kpm2: 28.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 14.0,
    airflow_m3_s: 45.0,
    delta_p_tot_kpm2: 25.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 14.0,
    airflow_m3_s: 50.0,
    delta_p_tot_kpm2: 22.4,
  },
  {
    fan_id: 7,
    blade_angle_deg: 17.0,
    airflow_m3_s: 28.0,
    delta_p_tot_kpm2: 56.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 17.0,
    airflow_m3_s: 31.5,
    delta_p_tot_kpm2: 50.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 17.0,
    airflow_m3_s: 35.5,
    delta_p_tot_kpm2: 45.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 17.0,
    airflow_m3_s: 40.0,
    delta_p_tot_kpm2: 40.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 17.0,
    airflow_m3_s: 45.0,
    delta_p_tot_kpm2: 35.5,
  },
  {
    fan_id: 7,
    blade_angle_deg: 17.0,
    airflow_m3_s: 50.0,
    delta_p_tot_kpm2: 31.5,
  },
  {
    fan_id: 7,
    blade_angle_deg: 17.0,
    airflow_m3_s: 56.0,
    delta_p_tot_kpm2: 28.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 20.0,
    airflow_m3_s: 31.5,
    delta_p_tot_kpm2: 63.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 20.0,
    airflow_m3_s: 35.5,
    delta_p_tot_kpm2: 56.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 20.0,
    airflow_m3_s: 40.0,
    delta_p_tot_kpm2: 50.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 20.0,
    airflow_m3_s: 45.0,
    delta_p_tot_kpm2: 45.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 20.0,
    airflow_m3_s: 50.0,
    delta_p_tot_kpm2: 40.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 20.0,
    airflow_m3_s: 56.0,
    delta_p_tot_kpm2: 35.5,
  },
  {
    fan_id: 7,
    blade_angle_deg: 20.0,
    airflow_m3_s: 63.0,
    delta_p_tot_kpm2: 31.5,
  },
  {
    fan_id: 7,
    blade_angle_deg: 23.0,
    airflow_m3_s: 35.5,
    delta_p_tot_kpm2: 71.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 23.0,
    airflow_m3_s: 40.0,
    delta_p_tot_kpm2: 63.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 23.0,
    airflow_m3_s: 45.0,
    delta_p_tot_kpm2: 56.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 23.0,
    airflow_m3_s: 50.0,
    delta_p_tot_kpm2: 50.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 23.0,
    airflow_m3_s: 56.0,
    delta_p_tot_kpm2: 45.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 23.0,
    airflow_m3_s: 63.0,
    delta_p_tot_kpm2: 40.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 26.0,
    airflow_m3_s: 45.0,
    delta_p_tot_kpm2: 71.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 26.0,
    airflow_m3_s: 50.0,
    delta_p_tot_kpm2: 63.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 26.0,
    airflow_m3_s: 56.0,
    delta_p_tot_kpm2: 56.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 26.0,
    airflow_m3_s: 63.0,
    delta_p_tot_kpm2: 50.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 29.0,
    airflow_m3_s: 50.0,
    delta_p_tot_kpm2: 71.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 29.0,
    airflow_m3_s: 56.0,
    delta_p_tot_kpm2: 63.0,
  },
  {
    fan_id: 7,
    blade_angle_deg: 29.0,
    airflow_m3_s: 63.0,
    delta_p_tot_kpm2: 56.0,
  },
  // Motor power data for Fan ID 7
  {
    fan_id: 7,
    blade_angle_deg: 5,
    airflow_m3_s: 12.5,
    motor_shaft_power_kw: 9,
  },
  { fan_id: 7, blade_angle_deg: 5, airflow_m3_s: 14, motor_shaft_power_kw: 9 },
  {
    fan_id: 7,
    blade_angle_deg: 5,
    airflow_m3_s: 16,
    motor_shaft_power_kw: 8.8,
  },
  { fan_id: 7, blade_angle_deg: 8, airflow_m3_s: 14, motor_shaft_power_kw: 14 },
  {
    fan_id: 7,
    blade_angle_deg: 8,
    airflow_m3_s: 16,
    motor_shaft_power_kw: 13.66,
  },
  {
    fan_id: 7,
    blade_angle_deg: 8,
    airflow_m3_s: 18,
    motor_shaft_power_kw: 11.68,
  },
  {
    fan_id: 7,
    blade_angle_deg: 8,
    airflow_m3_s: 20,
    motor_shaft_power_kw: 12.5,
  },
  {
    fan_id: 7,
    blade_angle_deg: 11,
    airflow_m3_s: 16,
    motor_shaft_power_kw: 18,
  },
  {
    fan_id: 7,
    blade_angle_deg: 11,
    airflow_m3_s: 18,
    motor_shaft_power_kw: 18,
  },
  {
    fan_id: 7,
    blade_angle_deg: 11,
    airflow_m3_s: 20,
    motor_shaft_power_kw: 18,
  },
  {
    fan_id: 7,
    blade_angle_deg: 11,
    airflow_m3_s: 22.4,
    motor_shaft_power_kw: 17.68,
  },
  {
    fan_id: 7,
    blade_angle_deg: 11,
    airflow_m3_s: 25,
    motor_shaft_power_kw: 18.22,
  },
  {
    fan_id: 7,
    blade_angle_deg: 11,
    airflow_m3_s: 28,
    motor_shaft_power_kw: 14,
  },
  {
    fan_id: 7,
    blade_angle_deg: 14,
    airflow_m3_s: 18,
    motor_shaft_power_kw: 22.34,
  },
  {
    fan_id: 7,
    blade_angle_deg: 14,
    airflow_m3_s: 20,
    motor_shaft_power_kw: 22.4,
  },
  {
    fan_id: 7,
    blade_angle_deg: 14,
    airflow_m3_s: 22.4,
    motor_shaft_power_kw: 22.33,
  },
  {
    fan_id: 7,
    blade_angle_deg: 14,
    airflow_m3_s: 25,
    motor_shaft_power_kw: 21.71,
  },
  {
    fan_id: 7,
    blade_angle_deg: 14,
    airflow_m3_s: 35.5,
    motor_shaft_power_kw: 17,
  },
  {
    fan_id: 7,
    blade_angle_deg: 17,
    airflow_m3_s: 22.4,
    motor_shaft_power_kw: 26.66,
  },
  {
    fan_id: 7,
    blade_angle_deg: 17,
    airflow_m3_s: 25,
    motor_shaft_power_kw: 26.55,
  },
  {
    fan_id: 7,
    blade_angle_deg: 17,
    airflow_m3_s: 28,
    motor_shaft_power_kw: 26,
  },
  {
    fan_id: 7,
    blade_angle_deg: 17,
    airflow_m3_s: 35.5,
    motor_shaft_power_kw: 23.77,
  },
  {
    fan_id: 7,
    blade_angle_deg: 17,
    airflow_m3_s: 40,
    motor_shaft_power_kw: 20.7,
  },
  {
    fan_id: 7,
    blade_angle_deg: 20,
    airflow_m3_s: 25,
    motor_shaft_power_kw: 31.5,
  },
  {
    fan_id: 7,
    blade_angle_deg: 20,
    airflow_m3_s: 28,
    motor_shaft_power_kw: 31.5,
  },
  {
    fan_id: 7,
    blade_angle_deg: 20,
    airflow_m3_s: 31.5,
    motor_shaft_power_kw: 31.5,
  },
  {
    fan_id: 7,
    blade_angle_deg: 20,
    airflow_m3_s: 35.5,
    motor_shaft_power_kw: 20.8,
  },
  {
    fan_id: 7,
    blade_angle_deg: 20,
    airflow_m3_s: 40,
    motor_shaft_power_kw: 30.3,
  },
  {
    fan_id: 7,
    blade_angle_deg: 20,
    airflow_m3_s: 45,
    motor_shaft_power_kw: 26.9,
  },
  {
    fan_id: 7,
    blade_angle_deg: 23,
    airflow_m3_s: 28,
    motor_shaft_power_kw: 40,
  },
  {
    fan_id: 7,
    blade_angle_deg: 23,
    airflow_m3_s: 31.5,
    motor_shaft_power_kw: 43,
  },
  {
    fan_id: 7,
    blade_angle_deg: 23,
    airflow_m3_s: 35.5,
    motor_shaft_power_kw: 37,
  },
  {
    fan_id: 7,
    blade_angle_deg: 23,
    airflow_m3_s: 40,
    motor_shaft_power_kw: 35.88,
  },
  {
    fan_id: 7,
    blade_angle_deg: 23,
    airflow_m3_s: 45,
    motor_shaft_power_kw: 35,
  },
  {
    fan_id: 7,
    blade_angle_deg: 23,
    airflow_m3_s: 50,
    motor_shaft_power_kw: 32.3,
  },
  {
    fan_id: 7,
    blade_angle_deg: 26,
    airflow_m3_s: 35.5,
    motor_shaft_power_kw: 45,
  },
  {
    fan_id: 7,
    blade_angle_deg: 26,
    airflow_m3_s: 40,
    motor_shaft_power_kw: 43,
  },
  {
    fan_id: 7,
    blade_angle_deg: 26,
    airflow_m3_s: 45,
    motor_shaft_power_kw: 43,
  },
  {
    fan_id: 7,
    blade_angle_deg: 26,
    airflow_m3_s: 50,
    motor_shaft_power_kw: 41,
  },
  {
    fan_id: 7,
    blade_angle_deg: 26,
    airflow_m3_s: 55,
    motor_shaft_power_kw: 36.6,
  },
  {
    fan_id: 7,
    blade_angle_deg: 29,
    airflow_m3_s: 40,
    motor_shaft_power_kw: 53,
  },
  {
    fan_id: 7,
    blade_angle_deg: 29,
    airflow_m3_s: 45,
    motor_shaft_power_kw: 50,
  },
  {
    fan_id: 7,
    blade_angle_deg: 29,
    airflow_m3_s: 50,
    motor_shaft_power_kw: 52,
  },
  {
    fan_id: 7,
    blade_angle_deg: 29,
    airflow_m3_s: 55,
    motor_shaft_power_kw: 52.2,
  },
  {
    fan_id: 7,
    blade_angle_deg: 29,
    airflow_m3_s: 63,
    motor_shaft_power_kw: 63,
  },
];

interface FanInfo {
  id: number;
  name: string;
  diameter: number;
  rpm: number;
}

const fanInfo: Record<number, FanInfo> = {
  1: { id: 1, name: "B 410-1120", diameter: 1120, rpm: 1500 },
  6: { id: 6, name: "B 410-1400", diameter: 1400, rpm: 1000 },
  7: { id: 7, name: "B 410-1600", diameter: 1600, rpm: 1000 },
};

export function FanMotors() {
  const [selectedFanId, setSelectedFanId] = useState<number>(7);
  const [currentFanData, setCurrentFanData] = useState<PerformanceData[]>([]);
  const [groupedPressureData, setGroupedPressureData] = useState<
    Record<string, PerformanceData[]>
  >({});
  const [groupedPowerData, setGroupedPowerData] = useState<
    Record<string, PerformanceData[]>
  >({});
  const [uniqueBladeAngles, setUniqueBladeAngles] = useState<number[]>([]);

  // User inputs for calculations
  const [findAngleAirflow, setFindAngleAirflow] = useState<string>("30.0");
  const [findAnglePressure, setFindAnglePressure] = useState<string>("20.0");
  const [findAirflowAngle, setFindAirflowAngle] = useState<string>("9.5");
  const [findAirflowPressure, setFindAirflowPressure] =
    useState<string>("22.0");
  const [findPressureAngle, setFindPressureAngle] = useState<string>("12.0");
  const [findPressureAirflow, setFindPressureAirflow] =
    useState<string>("30.0");
  const [findPowerAngle, setFindPowerAngle] = useState<string>("15.0");
  const [findPowerAirflow, setFindPowerAirflow] = useState<string>("30.0");

  // Results
  const [angleResult, setAngleResult] = useState<{
    value: number;
    isError: boolean;
    message: string;
  } | null>(null);
  const [airflowResult, setAirflowResult] = useState<{
    value: number;
    isError: boolean;
    message: string;
  } | null>(null);
  const [pressureResult, setPressureResult] = useState<{
    value: number;
    isError: boolean;
    message: string;
  } | null>(null);
  const [powerResult, setPowerResult] = useState<{
    value: number;
    isError: boolean;
    message: string;
  } | null>(null);

  // Chart point details
  const [chartPointDetails, setChartPointDetails] = useState<string>("");
  const [powerChartPointDetails, setPowerChartPointDetails] =
    useState<string>("");

  // User input points for charts
  const [userPressureInputs, setUserPressureInputs] = useState<
    Array<{ x: number; y: number }>
  >([]);
  const [userPowerInputs, setUserPowerInputs] = useState<
    Array<{ x: number; y: number }>
  >([]);

  // Interpolated points for charts
  const [interpolatedPressurePoint, setInterpolatedPressurePoint] = useState<{
    x: number;
    y: number;
    angle: number;
  } | null>(null);
  const [interpolatedPowerPoint, setInterpolatedPowerPoint] = useState<{
    x: number;
    y: number;
    angle: number;
  } | null>(null);

  // Load fan data when fan selection changes
  useEffect(() => {
    const fanData = performanceDataRaw.filter(
      (d) => d.fan_id === selectedFanId,
    );
    setCurrentFanData(fanData);

    // Group data by blade angle for pressure and power separately
    const pressureGrouped = groupDataByBladeAngle(fanData, "delta_p_tot_kpm2");
    const powerGrouped = groupDataByBladeAngle(fanData, "motor_shaft_power_kw");

    setGroupedPressureData(pressureGrouped);
    setGroupedPowerData(powerGrouped);

    // Get unique blade angles
    const angles = [
      ...new Set(fanData.map((d) => parseFloat(d.blade_angle_deg.toFixed(1)))),
    ].sort((a, b) => a - b);
    setUniqueBladeAngles(angles);

    // Clear previous results and chart points
    clearResults();
  }, [selectedFanId]);

  // Interpolation functions
  const linearInterpolate = (
    x: number,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
  ): number => {
    if (x1 === x0) return y0;
    return y0 + ((x - x0) * (y1 - y0)) / (x1 - x0);
  };

  const interpolateValue = (
    dataPoints: Array<{ x: number; y: number }>,
    xValue: number,
  ): number | null => {
    if (!dataPoints || dataPoints.length < 2) return null;

    const sortedData = [...dataPoints].sort((a, b) => a.x - b.x);

    // Check for exact match
    for (const point of sortedData) {
      if (point.x === xValue) return point.y;
    }

    // Extrapolation or interpolation
    if (xValue < sortedData[0].x) {
      const p0 = sortedData[0];
      const p1 = sortedData[1];
      return linearInterpolate(xValue, p0.x, p0.y, p1.x, p1.y);
    }

    if (xValue > sortedData[sortedData.length - 1].x) {
      const p0 = sortedData[sortedData.length - 2];
      const p1 = sortedData[sortedData.length - 1];
      return linearInterpolate(xValue, p0.x, p0.y, p1.x, p1.y);
    }

    // Find interpolation range
    for (let i = 0; i < sortedData.length - 1; i++) {
      const p0 = sortedData[i];
      const p1 = sortedData[i + 1];
      if (xValue >= p0.x && xValue <= p1.x) {
        return linearInterpolate(xValue, p0.x, p0.y, p1.x, p1.y);
      }
    }

    return null;
  };

  const groupDataByBladeAngle = (
    data: PerformanceData[],
    valueKey: keyof PerformanceData,
  ): Record<string, PerformanceData[]> => {
    const grouped: Record<string, PerformanceData[]> = {};
    data.forEach((item) => {
      if (item[valueKey] !== null && typeof item[valueKey] !== "undefined") {
        const angle = item.blade_angle_deg.toFixed(1);
        if (!grouped[angle]) {
          grouped[angle] = [];
        }
        grouped[angle].push(item);
      }
    });
    return grouped;
  };

  const findBladeAngle = (
    targetAirflow: number,
    targetPressure: number,
  ): number | null => {
    const interpolatedPressurePoints: Array<{
      blade_angle: number;
      pressure: number;
    }> = [];

    for (const angle of uniqueBladeAngles) {
      const dataForAngle = groupedPressureData[angle.toFixed(1)];
      if (dataForAngle && dataForAngle.length >= 2) {
        const pressureAtAirflow = interpolateValue(
          dataForAngle.map((d) => ({
            x: d.airflow_m3_s,
            y: d.delta_p_tot_kpm2!,
          })),
          targetAirflow,
        );
        if (pressureAtAirflow !== null) {
          interpolatedPressurePoints.push({
            blade_angle: angle,
            pressure: pressureAtAirflow,
          });
        }
      }
    }

    if (interpolatedPressurePoints.length < 2) return null;

    interpolatedPressurePoints.sort((a, b) => a.pressure - b.pressure);

    return interpolateValue(
      interpolatedPressurePoints.map((p) => ({
        x: p.pressure,
        y: p.blade_angle,
      })),
      targetPressure,
    );
  };

  const findValueByAngleAndAirflow = (
    targetBladeAngle: number,
    targetAirflow: number,
    valueKey: keyof PerformanceData,
    groupedSourceData: Record<string, PerformanceData[]>,
  ): number | null => {
    const angleKey = targetBladeAngle.toFixed(1);

    if (groupedSourceData[angleKey]) {
      const dataForExactAngle = groupedSourceData[angleKey];
      return interpolateValue(
        dataForExactAngle.map((d) => ({
          x: d.airflow_m3_s,
          y: d[valueKey] as number,
        })),
        targetAirflow,
      );
    } else {
      let lowerAngle: number | null = null;
      let upperAngle: number | null = null;

      for (let i = 0; i < uniqueBladeAngles.length; i++) {
        if (uniqueBladeAngles[i] < targetBladeAngle) {
          lowerAngle = uniqueBladeAngles[i];
        } else if (uniqueBladeAngles[i] > targetBladeAngle) {
          upperAngle = uniqueBladeAngles[i];
          break;
        }
      }

      if (lowerAngle === null || upperAngle === null) {
        if (targetBladeAngle < uniqueBladeAngles[0]) {
          lowerAngle = uniqueBladeAngles[0];
          upperAngle = uniqueBladeAngles[1];
        } else {
          lowerAngle = uniqueBladeAngles[uniqueBladeAngles.length - 2];
          upperAngle = uniqueBladeAngles[uniqueBladeAngles.length - 1];
        }
        if (lowerAngle === undefined || upperAngle === undefined) return null;
      }

      const dataForLowerAngle = groupedSourceData[lowerAngle.toFixed(1)];
      const dataForUpperAngle = groupedSourceData[upperAngle.toFixed(1)];

      if (
        !dataForLowerAngle ||
        dataForLowerAngle.length < 2 ||
        !dataForUpperAngle ||
        dataForUpperAngle.length < 2
      ) {
        return null;
      }

      const valueAtLowerAngle = interpolateValue(
        dataForLowerAngle.map((d) => ({
          x: d.airflow_m3_s,
          y: d[valueKey] as number,
        })),
        targetAirflow,
      );
      const valueAtUpperAngle = interpolateValue(
        dataForUpperAngle.map((d) => ({
          x: d.airflow_m3_s,
          y: d[valueKey] as number,
        })),
        targetAirflow,
      );

      if (valueAtLowerAngle === null || valueAtUpperAngle === null) return null;

      return linearInterpolate(
        targetBladeAngle,
        lowerAngle,
        valueAtLowerAngle,
        upperAngle,
        valueAtUpperAngle,
      );
    }
  };

  const findAirflow = (
    targetBladeAngle: number,
    targetPressure: number,
  ): number | null => {
    const angleKey = targetBladeAngle.toFixed(1);

    if (groupedPressureData[angleKey]) {
      const dataForExactAngle = groupedPressureData[angleKey];
      return interpolateValue(
        dataForExactAngle.map((d) => ({
          x: d.delta_p_tot_kpm2!,
          y: d.airflow_m3_s,
        })),
        targetPressure,
      );
    } else {
      let lowerAngle: number | null = null;
      let upperAngle: number | null = null;

      for (let i = 0; i < uniqueBladeAngles.length; i++) {
        if (uniqueBladeAngles[i] < targetBladeAngle) {
          lowerAngle = uniqueBladeAngles[i];
        } else if (uniqueBladeAngles[i] > targetBladeAngle) {
          upperAngle = uniqueBladeAngles[i];
          break;
        }
      }

      if (lowerAngle === null || upperAngle === null) {
        if (targetBladeAngle < uniqueBladeAngles[0]) {
          lowerAngle = uniqueBladeAngles[0];
          upperAngle = uniqueBladeAngles[1];
        } else {
          lowerAngle = uniqueBladeAngles[uniqueBladeAngles.length - 2];
          upperAngle = uniqueBladeAngles[uniqueBladeAngles.length - 1];
        }
        if (lowerAngle === undefined || upperAngle === undefined) return null;
      }

      const dataForLowerAngle = groupedPressureData[lowerAngle.toFixed(1)];
      const dataForUpperAngle = groupedPressureData[upperAngle.toFixed(1)];

      if (
        !dataForLowerAngle ||
        dataForLowerAngle.length < 2 ||
        !dataForUpperAngle ||
        dataForUpperAngle.length < 2
      ) {
        return null;
      }

      const airflowAtLowerAngle = interpolateValue(
        dataForLowerAngle.map((d) => ({
          x: d.delta_p_tot_kpm2!,
          y: d.airflow_m3_s,
        })),
        targetPressure,
      );
      const airflowAtUpperAngle = interpolateValue(
        dataForUpperAngle.map((d) => ({
          x: d.delta_p_tot_kpm2!,
          y: d.airflow_m3_s,
        })),
        targetPressure,
      );

      if (airflowAtLowerAngle === null || airflowAtUpperAngle === null)
        return null;

      return linearInterpolate(
        targetBladeAngle,
        lowerAngle,
        airflowAtLowerAngle,
        upperAngle,
        airflowAtUpperAngle,
      );
    }
  };

  const findPressure = (
    targetBladeAngle: number,
    targetAirflow: number,
  ): number | null => {
    return findValueByAngleAndAirflow(
      targetBladeAngle,
      targetAirflow,
      "delta_p_tot_kpm2",
      groupedPressureData,
    );
  };

  const findMotorPower = (
    targetBladeAngle: number,
    targetAirflow: number,
  ): number | null => {
    return findValueByAngleAndAirflow(
      targetBladeAngle,
      targetAirflow,
      "motor_shaft_power_kw",
      groupedPowerData,
    );
  };

  // Chart colors
  const getAngleColor = (angle: number): string => {
    const colors = [
      "#FF6384",
      "#36A2EB",
      "#FFCE56",
      "#4BC0C0",
      "#9966FF",
      "#FF9F40",
      "#C7C7C7",
      "#8A2BE2",
      "#3CB371",
      "#FF4500",
      "#1E90FF",
      "#DAA520",
    ];
    const index = uniqueBladeAngles.indexOf(angle);
    return colors[index % colors.length];
  };

  // Generate chart data for pressure chart
  const pressureChartData = useMemo(() => {
    const datasets: any[] = [];

    // Data curves for each blade angle
    for (const angle of uniqueBladeAngles) {
      const dataForAngle = groupedPressureData[angle.toFixed(1)];
      if (dataForAngle && dataForAngle.length > 0) {
        const filteredData = dataForAngle
          .filter(
            (d) =>
              d.delta_p_tot_kpm2 !== null &&
              typeof d.delta_p_tot_kmp2 !== "undefined",
          )
          .map((d) => ({ x: d.airflow_m3_s, y: d.delta_p_tot_kpm2! }));

        if (filteredData.length > 0) {
          datasets.push({
            label: `Blade Angle: ${angle}°`,
            data: filteredData,
            borderColor: getAngleColor(angle),
            backgroundColor: getAngleColor(angle),
            fill: false,
            tension: 0.2,
            showLine: true,
            pointRadius: 5,
            pointHoverRadius: 7,
            pointStyle: "circle",
          });
        }
      }
    }

    // Add interpolated point
    if (interpolatedPressurePoint) {
      datasets.push({
        label: "Interpolated Point (Pressure)",
        data: [interpolatedPressurePoint],
        borderColor: "rgba(255, 255, 0, 1)",
        backgroundColor: "rgba(255, 255, 0, 1)",
        pointRadius: 10,
        pointStyle: "star",
        borderWidth: 2,
        showLine: false,
      });
    }

    // Add user input points
    if (userPressureInputs.length > 0) {
      datasets.push({
        label: "User Input (Pressure)",
        data: userPressureInputs,
        borderColor: "rgba(255, 0, 0, 1)",
        backgroundColor: "rgba(255, 0, 0, 1)",
        pointRadius: 8,
        pointStyle: "rect",
        borderWidth: 2,
        showLine: false,
      });
    }

    return { datasets };
  }, [
    uniqueBladeAngles,
    groupedPressureData,
    interpolatedPressurePoint,
    userPressureInputs,
  ]);

  // Generate chart data for power chart
  const powerChartData = useMemo(() => {
    const datasets: any[] = [];

    // Data curves for each blade angle
    for (const angle of uniqueBladeAngles) {
      const dataForAngle = groupedPowerData[angle.toFixed(1)];
      if (dataForAngle && dataForAngle.length > 0) {
        const filteredData = dataForAngle
          .filter(
            (d) =>
              d.motor_shaft_power_kw !== null &&
              typeof d.motor_shaft_power_kw !== "undefined",
          )
          .map((d) => ({ x: d.airflow_m3_s, y: d.motor_shaft_power_kw! }));

        if (filteredData.length > 0) {
          datasets.push({
            label: `Blade Angle: ${angle}°`,
            data: filteredData,
            borderColor: getAngleColor(angle),
            backgroundColor: getAngleColor(angle),
            fill: false,
            tension: 0.2,
            showLine: true,
            pointRadius: 5,
            pointHoverRadius: 7,
            pointStyle: "circle",
          });
        }
      }
    }

    // Add interpolated point
    if (interpolatedPowerPoint) {
      datasets.push({
        label: "Interpolated Power",
        data: [interpolatedPowerPoint],
        borderColor: "rgba(0, 128, 0, 1)",
        backgroundColor: "rgba(0, 128, 0, 1)",
        pointRadius: 10,
        pointStyle: "star",
        borderWidth: 2,
        showLine: false,
      });
    }

    // Add user input points
    if (userPowerInputs.length > 0) {
      datasets.push({
        label: "User Input (Power)",
        data: userPowerInputs,
        borderColor: "rgba(128, 0, 128, 1)",
        backgroundColor: "rgba(128, 0, 128, 1)",
        pointRadius: 8,
        pointStyle: "rect",
        borderWidth: 2,
        showLine: false,
      });
    }

    return { datasets };
  }, [
    uniqueBladeAngles,
    groupedPowerData,
    interpolatedPowerPoint,
    userPowerInputs,
  ]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      title: {
        display: true,
        text: "Fan Performance Chart",
        font: {
          size: 18,
        },
      },
    },
    scales: {
      x: {
        type: "linear" as const,
        position: "bottom" as const,
        title: {
          display: true,
          text: "Airflow (m³/s)",
          font: { size: 16 },
        },
      },
      y: {
        type: "linear" as const,
        title: {
          display: true,
          text: "Total Pressure (kmp²)",
          font: { size: 16 },
        },
      },
    },
  };

  const powerChartOptions = {
    ...chartOptions,
    plugins: {
      title: {
        display: true,
        text: "Fan Motor Power Chart",
        font: {
          size: 18,
        },
      },
    },
    scales: {
      x: {
        type: "linear" as const,
        position: "bottom" as const,
        title: {
          display: true,
          text: "Airflow (m³/s)",
          font: { size: 16 },
        },
      },
      y: {
        type: "linear" as const,
        title: {
          display: true,
          text: "Motor Power (kW)",
          font: { size: 16 },
        },
      },
    },
  };

  // Calculation handlers
  const calculateBladeAngle = () => {
    const airflow = parseFloat(findAngleAirflow);
    const pressure = parseFloat(findAnglePressure);

    if (isNaN(airflow) || isNaN(pressure)) {
      setAngleResult({
        value: 0,
        isError: true,
        message: "Please enter both airflow and pressure values.",
      });
      return;
    }

    const result = findBladeAngle(airflow, pressure);
    if (result !== null) {
      setAngleResult({
        value: result,
        isError: false,
        message: `Estimated value: ${result.toFixed(2)} degrees`,
      });
      setInterpolatedPressurePoint({ x: airflow, y: pressure, angle: result });
      setUserPressureInputs([{ x: airflow, y: pressure }]);
    } else {
      setAngleResult({
        value: 0,
        isError: true,
        message:
          "Calculation error. Please check inputs and ensure they are within data range.",
      });
      setUserPressureInputs([{ x: airflow, y: pressure }]);
      setInterpolatedPressurePoint(null);
    }

    // Clear other chart inputs
    setUserPowerInputs([]);
    setInterpolatedPowerPoint(null);
  };

  const calculateAirflow = () => {
    const angle = parseFloat(findAirflowAngle);
    const pressure = parseFloat(findAirflowPressure);

    if (isNaN(angle) || isNaN(pressure)) {
      setAirflowResult({
        value: 0,
        isError: true,
        message: "Please enter both blade angle and pressure values.",
      });
      return;
    }

    const result = findAirflow(angle, pressure);
    if (result !== null) {
      setAirflowResult({
        value: result,
        isError: false,
        message: `Estimated value: ${result.toFixed(2)} m³/s`,
      });
      setInterpolatedPressurePoint({ x: result, y: pressure, angle: angle });
      setUserPressureInputs([{ x: result, y: pressure }]);
    } else {
      setAirflowResult({
        value: 0,
        isError: true,
        message:
          "Calculation error. Please check inputs and ensure they are within data range.",
      });
      setUserPressureInputs([{ x: 0, y: pressure }]);
      setInterpolatedPressurePoint(null);
    }

    // Clear other chart inputs
    setUserPowerInputs([]);
    setInterpolatedPowerPoint(null);
  };

  const calculatePressure = () => {
    const angle = parseFloat(findPressureAngle);
    const airflow = parseFloat(findPressureAirflow);

    if (isNaN(angle) || isNaN(airflow)) {
      setPressureResult({
        value: 0,
        isError: true,
        message: "Please enter both blade angle and airflow values.",
      });
      return;
    }

    const result = findPressure(angle, airflow);
    if (result !== null) {
      setPressureResult({
        value: result,
        isError: false,
        message: `Estimated value: ${result.toFixed(2)} kpm²`,
      });
      setInterpolatedPressurePoint({ x: airflow, y: result, angle: angle });
      setUserPressureInputs([{ x: airflow, y: result }]);
    } else {
      setPressureResult({
        value: 0,
        isError: true,
        message:
          "Calculation error. Please check inputs and ensure they are within data range.",
      });
      setUserPressureInputs([{ x: airflow, y: 0 }]);
      setInterpolatedPressurePoint(null);
    }

    // Clear other chart inputs
    setUserPowerInputs([]);
    setInterpolatedPowerPoint(null);
  };

  const calculateMotorPower = () => {
    const angle = parseFloat(findPowerAngle);
    const airflow = parseFloat(findPowerAirflow);

    if (isNaN(angle) || isNaN(airflow)) {
      setPowerResult({
        value: 0,
        isError: true,
        message: "Please enter both blade angle and airflow values.",
      });
      return;
    }

    const result = findMotorPower(angle, airflow);
    if (result !== null) {
      setPowerResult({
        value: result,
        isError: false,
        message: `Estimated value: ${result.toFixed(2)} kW`,
      });
      setInterpolatedPowerPoint({ x: airflow, y: result, angle: angle });
      setUserPowerInputs([{ x: airflow, y: result }]);
    } else {
      setPowerResult({
        value: 0,
        isError: true,
        message:
          "Calculation error. Please check inputs and ensure they are within data range.",
      });
      setUserPowerInputs([{ x: airflow, y: 0 }]);
      setInterpolatedPowerPoint(null);
    }

    // Clear other chart inputs
    setUserPressureInputs([]);
    setInterpolatedPressurePoint(null);
  };

  const clearResults = () => {
    setAngleResult(null);
    setAirflowResult(null);
    setPressureResult(null);
    setPowerResult(null);
    setChartPointDetails("");
    setPowerChartPointDetails("");
    setUserPressureInputs([]);
    setUserPowerInputs([]);
    setInterpolatedPressurePoint(null);
    setInterpolatedPowerPoint(null);
  };

  // Generate table data
  const tableData = useMemo(() => {
    const sortedData = [...currentFanData].sort((a, b) => {
      if (a.blade_angle_deg !== b.blade_angle_deg) {
        return a.blade_angle_deg - b.blade_angle_deg;
      }
      return a.airflow_m3_s - b.airflow_m3_s;
    });

    // Remove duplicates and merge pressure/power data
    const uniqueDataPoints: Array<{
      blade_angle_deg: number;
      airflow_m3_s: number;
      delta_p_tot_kpm2?: number;
      motor_shaft_power_kw?: number;
    }> = [];

    const seen = new Set();
    sortedData.forEach((item) => {
      const key = `${item.blade_angle_deg.toFixed(1)}-${item.airflow_m3_s.toFixed(1)}`;
      if (!seen.has(key)) {
        uniqueDataPoints.push(item);
        seen.add(key);
      } else {
        const existingItem = uniqueDataPoints.find(
          (d) =>
            `${d.blade_angle_deg.toFixed(1)}-${d.airflow_m3_s.toFixed(1)}` ===
            key,
        );
        if (existingItem) {
          if (
            typeof item.delta_p_tot_kpm2 !== "undefined" &&
            item.delta_p_tot_kpm2 !== null
          ) {
            existingItem.delta_p_tot_kpm2 = item.delta_p_tot_kpm2;
          }
          if (
            typeof item.motor_shaft_power_kw !== "undefined" &&
            item.motor_shaft_power_kw !== null
          ) {
            existingItem.motor_shaft_power_kw = item.motor_shaft_power_kw;
          }
        }
      }
    });

    return uniqueDataPoints;
  }, [currentFanData]);

  return (
    <div className="space-y-6" dir="rtl">
      <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b-2 border-purple-500 pb-4">
        محاسبه و تحلیل مشخصات فن
      </h2>

      <div className="bg-yellow-50 border-r-4 border-yellow-400 p-4 mb-6">
        <h3 className="font-bold text-yellow-800 mb-2">
          نکات مهم در مورد میان‌یابی:
        </h3>
        <ul className="list-disc list-inside text-sm text-yellow-700 space-y-1">
          <li>
            <strong>میان‌یابی خطی:</strong> این ابزار از میان‌یابی خطی استفاده
            می‌کند که در بازه‌های کوچک داده‌ای معمولاً دقت خوبی دارد.
          </li>
          <li>
            <strong>برون‌یابی (Extrapolation):</strong> اگر مقادیر ورودی خارج از
            محدوده داده‌های موجود باشند، ابزار اقدام به برون‌یابی می‌کند و یک
            هشدار نمایش می‌دهد.
          </li>
          <li>
            <strong>دقت اعشاری:</strong> برخی از مقادیر زاویه پره برای گروه‌بندی
            داده‌ها به یک رقم اعشار گرد می‌شوند.
          </li>
        </ul>
      </div>

      {/* Fan Selection */}
      <Block
        title="انتخاب فن"
        defaultExpanded
        gradient="from-blue-50 to-indigo-50"
      >
        <div className="mb-4">
          <FormField
            label="شناسه فن را انتخاب کنید:"
            type="select"
            value={selectedFanId.toString()}
            onChange={(value) => setSelectedFanId(parseInt(value))}
            options={[
              {
                value: "1",
                label: "Fan ID 1 (B 410-1120, Dia: 1120, RPM: 1500)",
              },
              {
                value: "6",
                label: "Fan ID 6 (B 410-1400, Dia: 1400, RPM: 1000)",
              },
              {
                value: "7",
                label: "Fan ID 7 (B 410-1600, Dia: 1600, RPM: 1000)",
              },
            ]}
          />
        </div>
      </Block>

      {/* Pressure Chart */}
      <Block
        title="نمودار عملکرد دبی-فشار فن"
        defaultExpanded
        gradient="from-green-50 to-teal-50"
      >
        <div className="h-96 mb-4">
          <Scatter data={pressureChartData} options={chartOptions} />
        </div>
        <div className="bg-blue-50 border-r-4 border-blue-400 p-4">
          <h4 className="font-bold text-blue-800 mb-2">
            توضیحات نمودار دبی-فشار:
          </h4>
          <ul className="list-disc list-inside text-sm text-blue-700 space-y-1">
            <li>
              هر خط رنگی نشان‌دهنده عملکرد فن در یک زاویه پره ثابت است (رابطه
              دبی-فشار).
            </li>
            <li>
              نقاط دایره‌ای روی خطوط، <strong>نقاط داده واقعی</strong> از جدول
              پایین هستند.
            </li>
            <li>
              نقطه <strong>ستاره زرد بزرگ</strong>،{" "}
              <strong>نقطه میان‌یابی شده</strong> ناشی از آخرین محاسبه شماست.
            </li>
            <li>
              نقاط <strong>مربع قرمز</strong>، <strong>نقاط ورودی کاربر</strong>{" "}
              برای محاسبات هستند.
            </li>
          </ul>
        </div>
        {chartPointDetails && (
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded">
            <div dangerouslySetInnerHTML={{ __html: chartPointDetails }} />
          </div>
        )}
      </Block>

      {/* Power Chart */}
      <Block
        title="نمودار توان موتور فن"
        defaultExpanded
        gradient="from-orange-50 to-red-50"
      >
        <div className="h-96 mb-4">
          <Scatter data={powerChartData} options={powerChartOptions} />
        </div>
        <div className="bg-orange-50 border-r-4 border-orange-400 p-4">
          <h4 className="font-bold text-orange-800 mb-2">
            توضیحات نمودار توان موتور:
          </h4>
          <ul className="list-disc list-inside text-sm text-orange-700 space-y-1">
            <li>
              این نمودار رابطه دبی هوا و توان مصرفی موتور را برای هر زاویه پره
              نشان می‌دهد.
            </li>
            <li>
              نقاط دایره‌ای روی خطوط، <strong>نقاط داده واقعی</strong> از جدول
              پایین هستند.
            </li>
            <li>
              نقطه <strong>ستاره سبز بزرگ</strong>،{" "}
              <strong>توان میان‌یابی شده</strong> ناشی از آخرین محاسبه شما در
              بخش توان موتور است.
            </li>
            <li>
              نقاط <strong>مربع بنفش</strong>، <strong>نقاط ورودی کاربر</strong>{" "}
              برای محاسبه توان موتور هستند.
            </li>
          </ul>
        </div>
        {powerChartPointDetails && (
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded">
            <div dangerouslySetInnerHTML={{ __html: powerChartPointDetails }} />
          </div>
        )}
      </Block>

      {/* Calculation Sections */}
      <Block
        title="۱. یافتن زاویه پره (با داشتن دبی و فشار)"
        gradient="from-yellow-50 to-amber-50"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <FormField
            label="دبی هوا (m³/s):"
            type="number"
            value={findAngleAirflow}
            onChange={setFindAngleAirflow}
          />
          <FormField
            label="فشار کل (kpm²):"
            type="number"
            value={findAnglePressure}
            onChange={setFindAnglePressure}
          />
        </div>
        <button
          onClick={calculateBladeAngle}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition-colors"
        >
          محاسبه زاویه پره
        </button>
        {angleResult && (
          <div
            className={`mt-4 p-4 rounded ${angleResult.isError ? "bg-red-50 border border-red-200 text-red-800" : "bg-green-50 border border-green-200 text-green-800"}`}
          >
            {angleResult.message}
          </div>
        )}
      </Block>

      <Block
        title="۲. یافتن دبی هوا (با داشتن زاویه پره و فشار)"
        gradient="from-green-50 to-emerald-50"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <FormField
            label="ز��ویه پره (درجه):"
            type="number"
            value={findAirflowAngle}
            onChange={setFindAirflowAngle}
          />
          <FormField
            label="فشار کل (kpm²):"
            type="number"
            value={findAirflowPressure}
            onChange={setFindAirflowPressure}
          />
        </div>
        <button
          onClick={calculateAirflow}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition-colors"
        >
          محاسبه دبی هوا
        </button>
        {airflowResult && (
          <div
            className={`mt-4 p-4 rounded ${airflowResult.isError ? "bg-red-50 border border-red-200 text-red-800" : "bg-green-50 border border-green-200 text-green-800"}`}
          >
            {airflowResult.message}
          </div>
        )}
      </Block>

      <Block
        title="۳. یافتن فشار کل (با داشتن زاویه پره و دبی)"
        gradient="from-purple-50 to-pink-50"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <FormField
            label="زاویه پره (درجه):"
            type="number"
            value={findPressureAngle}
            onChange={setFindPressureAngle}
          />
          <FormField
            label="دب�� هوا (m³/s):"
            type="number"
            value={findPressureAirflow}
            onChange={setFindPressureAirflow}
          />
        </div>
        <button
          onClick={calculatePressure}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition-colors"
        >
          محاسبه فشار کل
        </button>
        {pressureResult && (
          <div
            className={`mt-4 p-4 rounded ${pressureResult.isError ? "bg-red-50 border border-red-200 text-red-800" : "bg-green-50 border border-green-200 text-green-800"}`}
          >
            {pressureResult.message}
          </div>
        )}
      </Block>

      <Block
        title="۴. یافتن توان موتور (با داشتن زاویه پره و دبی)"
        gradient="from-red-50 to-orange-50"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <FormField
            label="زاویه پره (درجه):"
            type="number"
            value={findPowerAngle}
            onChange={setFindPowerAngle}
          />
          <FormField
            label="دبی هوا (m³/s):"
            type="number"
            value={findPowerAirflow}
            onChange={setFindPowerAirflow}
          />
        </div>
        <button
          onClick={calculateMotorPower}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition-colors"
        >
          محاسبه توان موتور
        </button>
        {powerResult && (
          <div
            className={`mt-4 p-4 rounded ${powerResult.isError ? "bg-red-50 border border-red-200 text-red-800" : "bg-green-50 border border-green-200 text-green-800"}`}
          >
            {powerResult.message}
          </div>
        )}
      </Block>

      {/* Data Table */}
      <Block
        title="داده‌های عملکرد فن انتخاب شده"
        defaultExpanded
        gradient="from-gray-50 to-blue-50"
      >
        <p className="mb-4 text-gray-700">
          این داده‌ها شامل زاویه پره (Blade Angle)، دبی هوا (Airflow)، فشار کل
          (Total Pressure) و توان موتور (Motor Shaft Power) برای فن انتخاب شده
          است.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300">
            <thead>
              <tr className="bg-purple-600 text-white">
                <th className="border border-gray-300 px-4 py-2">
                  Blade Angle (deg)
                </th>
                <th className="border border-gray-300 px-4 py-2">
                  Airflow (m³/s)
                </th>
                <th className="border border-gray-300 px-4 py-2">
                  Pressure (kmp²)
                </th>
                <th className="border border-gray-300 px-4 py-2">
                  Motor Power (kW)
                </th>
              </tr>
            </thead>
            <tbody>
              {tableData.map((row, index) => (
                <tr
                  key={index}
                  className={index % 2 === 0 ? "bg-gray-50" : "bg-white"}
                >
                  <td className="border border-gray-300 px-4 py-2">
                    {row.blade_angle_deg}
                  </td>
                  <td className="border border-gray-300 px-4 py-2">
                    {row.airflow_m3_s}
                  </td>
                  <td className="border border-gray-300 px-4 py-2">
                    {row.delta_p_tot_kpm2 !== null &&
                    typeof row.delta_p_tot_kpm2 !== "undefined"
                      ? row.delta_p_tot_kpm2
                      : "-"}
                  </td>
                  <td className="border border-gray-300 px-4 py-2">
                    {row.motor_shaft_power_kw !== null &&
                    typeof row.motor_shaft_power_kw !== "undefined"
                      ? row.motor_shaft_power_kw
                      : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Block>
    </div>
  );
}
