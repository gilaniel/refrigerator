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
  dropDuration: number; // Вернули обратно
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
  targetTemp: -22, // Дно графика
  dropDuration: 40, // 40 минут будем плавно ползти вниз до -22
  variance: 2, // Разброс будет от -22 до -20 (две "свечки")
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
      dropDuration,
      variance,
      manualPoints,
    } = get();

    const newData = generateFakeData(
      startTime,
      endTime,
      startTemp,
      targetTemp,
      dropDuration,
      variance,
      manualPoints,
    );

    set({ chartData: newData });
  },
}));
