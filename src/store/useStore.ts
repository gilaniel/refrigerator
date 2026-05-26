import { create } from "zustand";
import { generateFakeData, type ChartDataPoint } from "../utils/generateData";

interface ManualPoint {
  time: string;
  temp: number;
}

interface AppState {
  vehicle: string;
  startTime: string;
  endTime: string;
  startTemp: number;
  targetTemp: number;
  delayMinutes: number; // Изменено
  variance: number;
  manualPoints: ManualPoint[];
  chartData: ChartDataPoint[];

  setField: <K extends keyof AppState>(field: K, value: AppState[K]) => void;
  addManualPoint: (point: ManualPoint) => void;
  removeManualPoint: (index: number) => void;
  generateChart: () => void;
}

export const useStore = create<AppState>((set, get) => ({
  vehicle: "IVECO Eurocargo c716вх55",
  startTime: "04:00",
  endTime: "08:00",
  startTemp: -15,
  targetTemp: -20,
  delayMinutes: 40, // Первые 40 минут будет прямая линия на -15°C
  variance: 2,
  manualPoints: [],
  chartData: [],

  setField: (field, value) => set({ [field]: value }),

  addManualPoint: (point) =>
    set((state) => ({
      manualPoints: [...state.manualPoints, point],
    })),

  removeManualPoint: (index) =>
    set((state) => ({
      manualPoints: state.manualPoints.filter((_, i) => i !== index),
    })),

  generateChart: () => {
    const {
      startTime,
      endTime,
      startTemp,
      targetTemp,
      delayMinutes,
      variance,
      manualPoints,
    } = get();

    const newData = generateFakeData(
      startTime,
      endTime,
      startTemp,
      targetTemp,
      delayMinutes,
      variance,
      manualPoints,
    );

    set({ chartData: newData });
  },
}));
