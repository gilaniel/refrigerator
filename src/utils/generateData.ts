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
  dropDurationMinutes: number,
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

  const manualPts = manualPoints
    .map((p) => {
      let min = parseTime(p.time);
      if (min < startMin) min += 24 * 60;
      return { min, temp: p.temp, time: p.time };
    })
    .sort((a, b) => a.min - b.min);

  const anchors = [
    { min: startMin, temp: startTemp, time: startTime },
    ...manualPts,
  ];

  const dataMap = new Map<string, ChartDataPoint>();

  const minTemp = targetTemp;
  const maxTemp = targetTemp + Math.abs(variance);

  let phase: "ANCHOR" | "COOLDOWN" | "THERMOSTAT" = "ANCHOR";
  let isCooling = false;
  let nextChangeMin = startMin;
  let currentTemp = startTemp;
  let currentAnchorIdx = 0;

  for (let m = startMin; m <= endMin; m++) {
    let isManual = false;
    const timeStr = formatTime(m);

    const nextAnchor =
      currentAnchorIdx + 1 < anchors.length
        ? anchors[currentAnchorIdx + 1]
        : null;

    // 1. ФАЗА ЯКОРЕЙ (между контрольными точками)
    if (nextAnchor && m <= nextAnchor.min) {
      const prevAnchor = anchors[currentAnchorIdx];
      const progress =
        (m - prevAnchor.min) / Math.max(1, nextAnchor.min - prevAnchor.min);

      let idealTemp =
        prevAnchor.temp + (nextAnchor.temp - prevAnchor.temp) * progress;

      if (m === nextAnchor.min) {
        isManual = true;
        currentTemp = nextAnchor.temp;
        currentAnchorIdx++;
        if (currentAnchorIdx === anchors.length - 1) {
          nextChangeMin = m + 1;
        }
      } else if (m > prevAnchor.min) {
        idealTemp += (Math.random() - 0.5) * 0.4;

        // ФИКС: Жесткая блокировка обратного хода между точками
        if (nextAnchor.temp < prevAnchor.temp) {
          currentTemp = Math.min(currentTemp, idealTemp); // Только вниз или ровно
        } else if (nextAnchor.temp > prevAnchor.temp) {
          currentTemp = Math.max(currentTemp, idealTemp); // Только вверх или ровно
        } else {
          currentTemp = idealTemp;
        }
      }

      const snappedTemp = Math.round(currentTemp * 2) / 2;
      dataMap.set(timeStr, { time: timeStr, temp: snappedTemp, isManual });
      continue;
    }

    const lastAnchor = anchors[anchors.length - 1];
    const timeSinceLastAnchor = m - lastAnchor.min;

    // 2. ФАЗА ОХЛАЖДЕНИЯ (основной спуск)
    if (
      currentTemp > targetTemp &&
      timeSinceLastAnchor <= dropDurationMinutes
    ) {
      phase = "COOLDOWN";
      const progress = timeSinceLastAnchor / Math.max(1, dropDurationMinutes);
      const idealTemp =
        lastAnchor.temp - (lastAnchor.temp - targetTemp) * progress;

      const noisyTemp = idealTemp + (Math.random() - 0.5) * 0.4;

      // ФИКС: Жесткая блокировка скачков вверх во время охлаждения
      currentTemp = Math.min(currentTemp, noisyTemp);
    }
    // 3. ФАЗА ТЕРМОСТАТА
    else {
      if (phase !== "THERMOSTAT") {
        phase = "THERMOSTAT";
        currentTemp = Math.max(minTemp, Math.min(maxTemp, currentTemp));
        isCooling = currentTemp >= maxTemp;
        nextChangeMin = m + 1;
      }

      if (m >= nextChangeMin) {
        if (isCooling) {
          currentTemp -= 0.5 + Math.random() * 0.5;
          if (currentTemp <= minTemp) {
            currentTemp = minTemp;
            isCooling = false;
            nextChangeMin = m + Math.floor(Math.random() * 2) + 1;
          } else {
            nextChangeMin = m + 1;
          }
        } else {
          currentTemp += 0.5;
          if (currentTemp >= maxTemp) {
            currentTemp = maxTemp;
            isCooling = true;
            nextChangeMin = m + Math.floor(Math.random() * 3) + 2;
          } else {
            nextChangeMin = m + Math.floor(Math.random() * 3) + 3;
          }
        }
      }
    }

    let snappedTemp = Math.round(currentTemp * 2) / 2;

    if (phase === "THERMOSTAT") {
      if (snappedTemp < minTemp) snappedTemp = minTemp;
      if (snappedTemp > maxTemp) snappedTemp = maxTemp;
    }

    dataMap.set(timeStr, { time: timeStr, temp: snappedTemp, isManual: false });
  }

  const getAbsoluteMinutes = (tStr: string) => {
    const min = parseTime(tStr);
    return min < startMin ? min + 24 * 60 : min;
  };

  return Array.from(dataMap.values()).sort(
    (a, b) => getAbsoluteMinutes(a.time) - getAbsoluteMinutes(b.time),
  );
};
