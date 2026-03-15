"use client";

import { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { cn } from "@/lib/utils";
import type { SensorData } from "@/lib/types";

interface MonitoringChartProps {
  readings: SensorData[];
}

type TimeRange = "24h" | "7d" | "30d";

export function MonitoringChart({ readings }: MonitoringChartProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>("24h");

  const chartData = readings.map((r) => {
    const date = new Date(r.recordedAt);
    return {
      time: date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false }),
      fullTime: date.toLocaleString("id-ID"),
      temperature: r.temperature,
      humidity: r.humidity,
      ammonia: r.ammonia,
    };
  });

  const ranges: TimeRange[] = ["24h", "7d", "30d"];

  return (
    <div className="glass p-4 md:p-8 rounded-xl shadow-sm">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3 mb-6 md:mb-8">
        <div>
          <h3 className="text-lg md:text-xl font-bold mb-1">Metrik Lingkungan Real-Time</h3>
          <p className="text-xs md:text-sm text-slate-500">Data langsung dari semua sensor</p>
        </div>
        <div className="flex gap-2">
          {ranges.map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={cn(
                "px-3 py-1.5 text-xs font-bold rounded-lg transition-colors",
                timeRange === range
                  ? "bg-primary/10 text-primary"
                  : "text-slate-400 hover:bg-slate-100"
              )}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      <div className="h-[200px] md:h-[300px] w-full bg-slate-50/50 rounded-lg p-2 md:p-4">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="gradTemp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2f7f33" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="#2f7f33" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradHumidity" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4FC3F7" stopOpacity={0.15} />
                  <stop offset="100%" stopColor="#4FC3F7" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradAmmonia" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fb8c00" stopOpacity={0.1} />
                  <stop offset="100%" stopColor="#fb8c00" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 4" stroke="#cbd5e1" opacity={0.3} />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 10, fontWeight: 700, fill: "#94a3b8" }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "#94a3b8" }}
                tickLine={false}
                axisLine={false}
                width={35}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(255,255,255,0.95)",
                  border: "1px solid #e2e8f0",
                  borderRadius: "12px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                  fontSize: "12px",
                }}
                labelFormatter={(label) => `Waktu: ${label}`}
              />
              <Area
                type="monotone"
                dataKey="temperature"
                stroke="#2f7f33"
                strokeWidth={3}
                fill="url(#gradTemp)"
                name="Suhu (°C)"
              />
              <Area
                type="monotone"
                dataKey="humidity"
                stroke="#4FC3F7"
                strokeWidth={3}
                strokeDasharray="6 4"
                fill="url(#gradHumidity)"
                name="Kelembapan (%)"
              />
              <Area
                type="monotone"
                dataKey="ammonia"
                stroke="#fb8c00"
                strokeWidth={2}
                strokeDasharray="3 3"
                fill="url(#gradAmmonia)"
                name="Amonia (ppm)"
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-slate-400 text-sm">
            Tidak ada data
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-4 md:gap-6 mt-4 md:mt-6">
        <div className="flex items-center gap-2">
          <span className="size-3 rounded-full bg-primary" />
          <span className="text-xs font-medium">Suhu (°C)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="size-3 rounded-full bg-accent-blue" />
          <span className="text-xs font-medium">Kelembapan (%)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="size-3 rounded-full bg-accent-orange" />
          <span className="text-xs font-medium">Amonia (ppm)</span>
        </div>
      </div>
    </div>
  );
}
