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
  dropDurationMinutes: number, // Вернули плавный спуск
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
  const totalDrop = startTemp - targetTemp;

  // Коридор термостата (например, дно -22, потолок -20)
  const minTemp = targetTemp;
  const maxTemp = targetTemp + Math.abs(variance);

  let phase: "COOLDOWN" | "THERMOSTAT" = "COOLDOWN";
  let isCooling = false; // Для фазы термостата
  let nextChangeMin = startMin;

  for (let m = startMin; m <= endMin; m++) {
    if (phase === "COOLDOWN") {
      if (m < startMin + dropDurationMinutes) {
        // Плавный спуск (линейная интерполяция)
        const progress = (m - startMin) / Math.max(1, dropDurationMinutes);
        currentTemp = startTemp - totalDrop * progress;

        // Добавляем микро-шум, чтобы линия не была искусственно идеальной
        currentTemp += (Math.random() - 0.5) * 0.4;
      } else {
        // Время охлаждения вышло, переключаемся в режим удержания (термостат)
        phase = "THERMOSTAT";
        currentTemp = minTemp;
        isCooling = false; // Начинаем с нагрева
        nextChangeMin = m + Math.floor(Math.random() * 2) + 1;
      }
    }

    if (phase === "THERMOSTAT") {
      if (m >= nextChangeMin) {
        if (isCooling) {
          // Компрессор включен: быстро сбрасываем температуру (по 1-1.5 градуса в мин)
          currentTemp -= 0.5 + Math.random() * 0.5;
          if (currentTemp <= minTemp) {
            currentTemp = minTemp;
            isCooling = false; // Переключаемся на нагрев
            // Сидим на самом дне 1-2 минуты (острый V-образный вырез)
            nextChangeMin = m + Math.floor(Math.random() * 2) + 1;
          } else {
            nextChangeMin = m + 1; // Продолжаем падать каждую минуту
          }
        } else {
          // Компрессор выключен: медленно нагреваемся (полками по 0.5 градуса)
          currentTemp += 0.5;
          if (currentTemp >= maxTemp) {
            currentTemp = maxTemp;
            isCooling = true; // Переключаемся на охлаждение
            // Держимся на пике 2-4 минуты
            nextChangeMin = m + Math.floor(Math.random() * 3) + 2;
          } else {
            // Держим промежуточную ступеньку 3-5 минут
            nextChangeMin = m + Math.floor(Math.random() * 3) + 3;
          }
        }
      }
    }

    // Жестко округляем до 0.5, чтобы график рисовался ровными ступенями
    let snappedTemp = Math.round(currentTemp * 2) / 2;

    // Проверка на ручные точки
    let isManual = false;
    const timeStr = formatTime(m);
    const manualPt = manualPoints.find((p) => p.time === timeStr);

    if (manualPt) {
      snappedTemp = Math.round(manualPt.temp * 2) / 2;
      isManual = true;
      // Если задали точку вручную, подстраиваем внутреннюю температуру под нее,
      // чтобы алгоритм не делал резких скачков обратно на следующем шаге
      currentTemp = snappedTemp;
    }

    // Защита от вылетов: термостат никогда не пробьет свой коридор
    if (!isManual && phase === "THERMOSTAT") {
      if (snappedTemp < minTemp) snappedTemp = minTemp;
      if (snappedTemp > maxTemp) snappedTemp = maxTemp;
    }

    dataMap.set(timeStr, { time: timeStr, temp: snappedTemp, isManual });
  }

  const getAbsoluteMinutes = (timeStr: string) => {
    const min = parseTime(timeStr);
    return min < startMin ? min + 24 * 60 : min;
  };

  return Array.from(dataMap.values()).sort(
    (a, b) => getAbsoluteMinutes(a.time) - getAbsoluteMinutes(b.time),
  );
};
