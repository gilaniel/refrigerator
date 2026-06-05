import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useStore } from "./store/useStore";

export default function App() {
  const store = useStore();
  const [newPointTime, setNewPointTime] = useState("05:30");
  const [newPointTemp, setNewPointTemp] = useState(0);

  useEffect(() => {
    store.generateChart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddPoint = () => {
    if (!newPointTime) return;
    store.addManualPoint({ time: newPointTime, temp: newPointTemp });
    setNewPointTemp(0);
    store.generateChart();
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-sm">
          <p className="font-bold text-gray-800">{label}</p>
          <p className="text-blue-600 font-medium">
            Температура: {data.temp}°C
          </p>
          {data.isManual && (
            <p className="text-xs text-amber-500 mt-1 font-semibold">
              (Задано вручную)
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Генератор отчетов
            </h1>
            <p className="text-sm text-gray-500">
              Эмулятор температурных режимов
            </p>
          </div>
          <button
            onClick={store.generateChart}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium transition-colors"
          >
            Сгенерировать график
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-5">
              <h2 className="text-lg font-semibold text-gray-700 mb-4">
                Параметры
              </h2>

              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Транспортное средство
                </label>
                <input
                  type="text"
                  value={store.vehicle}
                  onChange={(e) => store.setField("vehicle", e.target.value)}
                  className="w-full border border-gray-300 rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">
                    Начало
                  </label>
                  <input
                    type="time"
                    value={store.startTime}
                    onChange={(e) =>
                      store.setField("startTime", e.target.value)
                    }
                    className="w-full border border-gray-300 rounded-md p-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">
                    Конец
                  </label>
                  <input
                    type="time"
                    value={store.endTime}
                    onChange={(e) => store.setField("endTime", e.target.value)}
                    className="w-full border border-gray-300 rounded-md p-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">
                    Старт t°C
                  </label>
                  <input
                    type="number"
                    min={-99}
                    value={store.startTemp}
                    onChange={(e) =>
                      store.setField("startTemp", Number(e.target.value))
                    }
                    className="w-full border border-gray-300 rounded-md p-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">
                    Цель t°C
                  </label>
                  <input
                    type="number"
                    value={store.targetTemp}
                    onChange={(e) =>
                      store.setField("targetTemp", Number(e.target.value))
                    }
                    className="w-full border border-gray-300 rounded-md p-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">
                    Охлаждение (мин)
                  </label>
                  <input
                    type="number"
                    value={store.dropDuration}
                    onChange={(e) =>
                      store.setField("dropDuration", Number(e.target.value))
                    }
                    className="w-full border border-gray-300 rounded-md p-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">
                    Шум (+t°C)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={store.variance}
                    onChange={(e) =>
                      store.setField("variance", Number(e.target.value))
                    }
                    className="w-full border border-gray-300 rounded-md p-2 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
              <h2 className="text-lg font-semibold text-gray-700">
                Контрольные точки
              </h2>
              <div className="flex gap-2">
                <input
                  type="time"
                  value={newPointTime}
                  onChange={(e) => setNewPointTime(e.target.value)}
                  className="w-1/2 border border-gray-300 rounded-md p-2 text-sm"
                />
                <input
                  type="number"
                  value={newPointTemp}
                  onChange={(e) => setNewPointTemp(Number(e.target.value))}
                  placeholder="t°C"
                  className="w-1/4 border border-gray-300 rounded-md p-2 text-sm"
                />
                <button
                  onClick={handleAddPoint}
                  className="w-1/4 bg-gray-800 hover:bg-gray-900 text-white rounded-md text-sm font-medium transition-colors"
                >
                  Плюс
                </button>
              </div>

              {store.manualPoints.length > 0 && (
                <div className="mt-4 space-y-2">
                  {store.manualPoints.map((pt, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center bg-gray-50 px-3 py-2 rounded-md border border-gray-100 text-sm"
                    >
                      <span className="font-medium text-gray-700">
                        {pt.time}
                      </span>
                      <span className="text-blue-600 font-bold">
                        {pt.temp}°C
                      </span>
                      <button
                        onClick={() => {
                          store.removeManualPoint(idx);
                          setNewPointTemp(0);
                          store.generateChart();
                        }}
                        className="text-red-500 hover:text-red-700 text-xs font-medium"
                      >
                        Удалить
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-3 bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col">
            <div className="mb-6 pb-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-800 text-lg">
                График температуры
              </h3>
              <div className="flex space-x-6 mt-2 text-sm text-gray-600">
                <p>
                  <span className="font-medium">ТС:</span> {store.vehicle}
                </p>
                <p>
                  <span className="font-medium">Датчик:</span> Внешний датчик
                  температуры
                </p>
              </div>
            </div>

            <div className="flex-grow min-h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%" minHeight={400}>
                <LineChart
                  data={store.chartData}
                  margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={true}
                    stroke="#e5e7eb"
                  />
                  <XAxis
                    dataKey="time"
                    tick={{ fontSize: 12, fill: "#6b7280" }}
                    tickMargin={10}
                    minTickGap={30}
                  />
                  <YAxis
                    domain={["auto", "auto"]}
                    tick={{ fontSize: 12, fill: "#6b7280" }}
                    tickFormatter={(val) => `${val}°C`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="linear"
                    dataKey="temp"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dot={(props: any) => {
                      const { cx, cy, payload } = props;
                      if (payload.isManual) {
                        return (
                          <circle
                            cx={cx}
                            cy={cy}
                            r={4}
                            fill="#f59e0b"
                            stroke="none"
                            key={payload.time}
                          />
                        );
                      }
                      return <span key={payload.time} />;
                    }}
                    activeDot={{ r: 6, fill: "#2563eb", strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
