export interface ChartDataPoint {
  time: string;
  temp: number;
  isManual?: boolean;
}

export const generateFakeData = (
  startTime: string,
  endTime: string,
  startTemp: number,
  targetTemp: number,
  delayMinutes: number,
  variance: number,
  manualPoints: { time: string; temp: number }[],
): ChartDataPoint[] => {
  const parseTime = (timeStr: string) => {
    const [h, m] = timeStr.split(":").map(Number);
    return h * 60 + m;
  };

  const formatTime = (minutes: number) => {
    const h = Math.floor(minutes / 60) % 24;
    const m = Math.floor(minutes % 60);
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
  };

  const startMin = parseTime(startTime);
  let endMin = parseTime(endTime);
  if (endMin < startMin) endMin += 24 * 60;

  const dataMap = new Map<string, ChartDataPoint>();

  let currentTemp = startTemp;
  const totalActiveTime = endMin - (startMin + delayMinutes);

  let phase: "DELAY" | "COOLING" | "HEATING" = "DELAY";
  let nextActionMin = startMin + delayMinutes;

  for (let m = startMin; m <= endMin; m++) {
    let isManual = false;
    const timeStr = formatTime(m);

    // Ищем, не задал ли пользователь температуру на эту конкретную минуту
    const manualPt = manualPoints.find((p) => p.time === timeStr);

    if (manualPt) {
      // 1. Ручная точка: Перехватываем управление
      currentTemp = manualPt.temp;
      isManual = true;

      if (phase === "DELAY") {
        // Если точка поставлена во время стартовой задержки — прерываем полку
        // и переходим в фазу охлаждения (компрессор включился раньше)
        phase = "COOLING";
      }

      // Сбрасываем таймер, чтобы следующий шаг отталкивался уже от новой цифры
      nextActionMin = m + 1;
    } else {
      // 2. Стандартная автогенерация
      if (phase === "DELAY") {
        currentTemp = startTemp;
        if (m >= nextActionMin) {
          phase = "COOLING";
        }
      } else if (phase === "COOLING") {
        currentTemp -= 1.0 + Math.random() * 0.5;

        const bottomLimit = targetTemp - Math.abs(variance);
        const targetBottom = bottomLimit + Math.floor(Math.random() * 3) * 0.5;

        if (currentTemp <= targetBottom) {
          currentTemp = targetBottom;
          phase = "HEATING";
          nextActionMin = m + Math.floor(Math.random() * 2) + 1;
        }
      } else if (phase === "HEATING") {
        if (m >= nextActionMin) {
          const riseAmount = (Math.floor(Math.random() * 2) + 1) * 0.5;
          currentTemp += riseAmount;

          const progress =
            (m - (startMin + delayMinutes)) / Math.max(1, totalActiveTime);
          let initialPeak =
            startTemp < targetTemp ? targetTemp : startTemp - 1.0;
          const finalPeak = targetTemp + Math.abs(variance) / 2;
          if (initialPeak < finalPeak) initialPeak = finalPeak;

          const currentMaxPeak =
            initialPeak - (initialPeak - finalPeak) * progress;

          if (currentTemp >= currentMaxPeak) {
            currentTemp = Math.round(currentMaxPeak * 2) / 2;
            phase = "COOLING";
          } else {
            nextActionMin = m + Math.floor(Math.random() * 4) + 4;
          }
        }
      }
    }

    // Округляем до 0.5 для сохранения строгого шага датчика
    let snappedTemp = Math.round(currentTemp * 2) / 2;

    // Защита дна действует только на автогенерацию. Если ты вручную вобьешь -30, алгоритм это съест.
    if (!isManual && snappedTemp < targetTemp - Math.abs(variance) - 0.5) {
      snappedTemp = targetTemp - Math.abs(variance);
      phase = "HEATING"; // Принудительно отталкиваемся от дна
    }

    dataMap.set(timeStr, { time: timeStr, temp: snappedTemp, isManual });

    // Синхронизируем базовую температуру с итоговой, чтобы алгоритм не сбивался
    currentTemp = snappedTemp;
  }

  const getAbsoluteMinutes = (timeStr: string) => {
    const min = parseTime(timeStr);
    return min < startMin ? min + 24 * 60 : min;
  };

  return Array.from(dataMap.values()).sort(
    (a, b) => getAbsoluteMinutes(a.time) - getAbsoluteMinutes(b.time),
  );
};
