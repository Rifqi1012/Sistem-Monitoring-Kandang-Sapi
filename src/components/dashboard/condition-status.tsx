"use client";

import { cn, getStatus } from "@/lib/utils";
import type { SensorData, ThresholdData } from "@/lib/types";

interface ConditionStatusProps {
  reading: SensorData | null;
  thresholds: ThresholdData;
}

export function ConditionStatus({ reading, thresholds }: ConditionStatusProps) {
  if (!reading) return null;

  const tempStatus = getStatus(reading.temperature, thresholds.minTemperature, thresholds.maxTemperature);
  const humidityStatus = getStatus(reading.humidity, thresholds.minHumidity, thresholds.maxHumidity);
  const ammoniaStatus = getStatus(reading.ammonia, 0, thresholds.maxAmmonia, "max");

  const tempPercent = Math.min(100, ((reading.temperature - thresholds.minTemperature) / (thresholds.maxTemperature - thresholds.minTemperature)) * 100);
  const humidityPercent = Math.min(100, ((reading.humidity - thresholds.minHumidity) / (thresholds.maxHumidity - thresholds.minHumidity)) * 100);
  const ammoniaPercent = Math.min(100, (reading.ammonia / thresholds.maxAmmonia) * 100);

  const items = [
    {
      label: "Suhu",
      percent: tempPercent,
      status: tempStatus,
      statusLabel: tempStatus === "safe" ? "Optimal" : tempStatus === "warning" ? "Meningkat" : "Kritis",
      barColors: ["bg-accent-orange", "bg-primary", "bg-accent-red"],
      barWidths: ["20%", `${Math.max(0, Math.min(50, tempPercent))}%`, `${Math.max(0, 100 - 20 - Math.min(50, tempPercent))}%`],
    },
    {
      label: "Kelembapan",
      percent: humidityPercent,
      status: humidityStatus,
      statusLabel: humidityStatus === "safe" ? "Stabil" : humidityStatus === "warning" ? "Tidak Stabil" : "Kritis",
      barColors: ["bg-accent-blue"],
      barWidths: [`${Math.max(0, Math.min(100, humidityPercent))}%`],
    },
    {
      label: "Gas Amonia",
      percent: ammoniaPercent,
      status: ammoniaStatus,
      statusLabel: ammoniaStatus === "safe" ? "Aman" : ammoniaStatus === "warning" ? "Meningkat" : "Bahaya",
      barColors: ["bg-primary"],
      barWidths: [`${Math.max(0, Math.min(100, ammoniaPercent))}%`],
    },
  ];

  const badgeStyles = {
    safe: "bg-primary text-white",
    warning: "bg-accent-orange text-white",
    danger: "bg-accent-red text-white",
  };

  return (
    <div className="glass p-4 md:p-6 rounded-xl shadow-sm">
      <h3 className="text-base md:text-lg font-bold mb-4 md:mb-6">Status Kondisi Kandang</h3>
      <div className="space-y-4 md:space-y-6">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
            <div className="w-full sm:w-28 text-sm font-semibold text-slate-600">{item.label}</div>
            <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden flex">
              {item.barColors.map((color, i) => (
                <div
                  key={i}
                  className={cn("h-full transition-all duration-500", color)}
                  style={{ width: item.barWidths[i] }}
                />
              ))}
            </div>
            <div className="sm:w-24 sm:text-right">
              <span className={cn(
                "px-2 py-1 text-[10px] font-bold rounded uppercase",
                badgeStyles[item.status]
              )}>
                {item.statusLabel}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
