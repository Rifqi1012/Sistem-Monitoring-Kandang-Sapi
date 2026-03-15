"use client";

import { Thermometer, Droplets, Wind, Leaf } from "lucide-react";
import { cn, getStatus, getOverallStatus, statusColors } from "@/lib/utils";
import type { SensorData, ThresholdData } from "@/lib/types";

interface MetricCardsProps {
  reading: SensorData | null;
  thresholds: ThresholdData;
}

export function MetricCards({ reading, thresholds }: MetricCardsProps) {
  if (!reading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="glass p-4 md:p-6 rounded-xl shadow-sm animate-pulse">
            <div className="h-10 w-10 bg-slate-200 rounded-lg mb-3" />
            <div className="h-4 w-20 bg-slate-200 rounded mb-2" />
            <div className="h-8 w-24 bg-slate-200 rounded" />
          </div>
        ))}
      </div>
    );
  }

  const tempStatus = getStatus(reading.temperature, thresholds.minTemperature, thresholds.maxTemperature);
  const humidityStatus = getStatus(reading.humidity, thresholds.minHumidity, thresholds.maxHumidity);
  const ammoniaStatus = getStatus(reading.ammonia, 0, thresholds.maxAmmonia, "max");
  const overall = getOverallStatus(tempStatus, humidityStatus, ammoniaStatus);

  const cards = [
    {
      icon: Thermometer,
      label: "Suhu",
      value: `${reading.temperature}°C`,
      status: tempStatus,
      badge: tempStatus === "safe" ? "Optimal" : tempStatus === "warning" ? "Tinggi" : "Kritis",
      iconColor: "text-primary",
      iconBg: "bg-primary/10",
    },
    {
      icon: Droplets,
      label: "Kelembapan",
      value: `${reading.humidity}% RH`,
      status: humidityStatus,
      badge: humidityStatus === "safe" ? "Stabil" : humidityStatus === "warning" ? "Tidak Stabil" : "Kritis",
      iconColor: "text-accent-blue",
      iconBg: "bg-accent-blue/10",
    },
    {
      icon: Wind,
      label: "Amonia",
      value: `${reading.ammonia} ppm`,
      status: ammoniaStatus,
      badge: ammoniaStatus === "safe" ? "Aman" : ammoniaStatus === "warning" ? "Meningkat" : "Bahaya",
      iconColor: "text-accent-orange",
      iconBg: "bg-accent-orange/10",
    },
    {
      icon: Leaf,
      label: "Kualitas Udara",
      value: overall.label === "Good" ? "Baik" : overall.label === "Fair" ? "Sedang" : "Buruk",
      status: overall.status,
      badge: overall.status === "safe" ? "Sehat" : overall.status === "warning" ? "Sedang" : "Buruk",
      iconColor: "text-primary",
      iconBg: "bg-primary/10",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
      {cards.map((card) => {
        const Icon = card.icon;
        const colors = statusColors[card.status];
        return (
          <div
            key={card.label}
            className="glass p-4 md:p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow group"
          >
            <div className="flex justify-between items-start mb-3 md:mb-4">
              <div className={cn("size-10 md:size-12 rounded-lg flex items-center justify-center", card.iconBg)}>
                <Icon className={cn("size-5 md:size-6", card.iconColor)} />
              </div>
              <span className={cn("text-[10px] md:text-xs font-bold py-1 px-2 rounded", colors.bg, colors.text)}>
                {card.badge}
              </span>
            </div>
            <p className="text-slate-500 text-xs md:text-sm font-medium mb-1">{card.label}</p>
            <h3 className="text-xl md:text-3xl font-bold tracking-tight">{card.value}</h3>
          </div>
        );
      })}
    </div>
  );
}
