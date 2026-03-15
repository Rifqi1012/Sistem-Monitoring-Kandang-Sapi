"use client";

import type { SensorData, ThresholdData } from "@/lib/types";

interface GaugeWidgetsProps {
  reading: SensorData | null;
  thresholds: ThresholdData;
}

function GaugeRing({
  value,
  max,
  unit,
  label,
  color,
  rangeText,
}: {
  value: number;
  max: number;
  unit: string;
  label: string;
  color: string;
  rangeText: string;
}) {
  const percentage = Math.min(100, (value / max) * 100);
  const dashArray = `${percentage}, 100`;

  return (
    <div className="glass p-4 md:p-6 rounded-xl text-center">
      <p className="text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 md:mb-4">
        {label}
      </p>
      <div className="relative size-24 md:size-32 mx-auto mb-3 md:mb-4 flex items-center justify-center">
        <svg className="size-full -rotate-90" viewBox="0 0 36 36">
          <path
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            fill="none"
            stroke="#eee"
            strokeDasharray="100, 100"
            strokeWidth="3"
          />
          <path
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            fill="none"
            stroke={color}
            strokeDasharray={dashArray}
            strokeLinecap="round"
            strokeWidth="3"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <span className="absolute text-lg md:text-xl font-bold">
          {value}{unit}
        </span>
      </div>
      <p className="text-[10px] md:text-xs font-medium text-slate-500">{rangeText}</p>
    </div>
  );
}

export function GaugeWidgets({ reading, thresholds }: GaugeWidgetsProps) {
  if (!reading) return null;

  return (
    <div className="grid grid-cols-3 gap-3 md:gap-6">
      <GaugeRing
        value={reading.temperature}
        max={thresholds.maxTemperature + 10}
        unit="°"
        label="Suhu"
        color="#2f7f33"
        rangeText={`Normal: ${thresholds.minTemperature}-${thresholds.maxTemperature}°C`}
      />
      <GaugeRing
        value={reading.humidity}
        max={100}
        unit="%"
        label="Kelembapan"
        color="#4FC3F7"
        rangeText={`Normal: ${thresholds.minHumidity}-${thresholds.maxHumidity}%`}
      />
      <GaugeRing
        value={reading.ammonia}
        max={thresholds.maxAmmonia + 25}
        unit=""
        label="Amonia"
        color="#fb8c00"
        rangeText={`Batas aman: <${thresholds.maxAmmonia}ppm`}
      />
    </div>
  );
}
