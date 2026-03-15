"use client";

import { useState, useEffect } from "react";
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
import { Calendar } from "lucide-react";
import type { SensorData } from "@/lib/types";

type TimeRange = "24h" | "7d" | "30d";

export default function HistoryPage() {
  const [range, setRange] = useState<TimeRange>("24h");
  const [readings, setReadings] = useState<SensorData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const res = await fetch(`/api/readings/history?range=${range}`);
        const data = await res.json();
        setReadings(data);
      } catch (error) {
        console.error("Gagal memuat data historis:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [range]);

  const chartData = readings.map((r) => {
    const date = new Date(r.recordedAt);
    let timeLabel: string;
    if (range === "24h") {
      timeLabel = date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false });
    } else if (range === "7d") {
      timeLabel = date.toLocaleDateString("id-ID", { weekday: "short", hour: "2-digit" });
    } else {
      timeLabel = date.toLocaleDateString("id-ID", { month: "short", day: "numeric" });
    }
    return {
      time: timeLabel,
      temperature: r.temperature,
      humidity: r.humidity,
      ammonia: r.ammonia,
    };
  });

  const ranges: { key: TimeRange; label: string }[] = [
    { key: "24h", label: "24 Jam Terakhir" },
    { key: "7d", label: "7 Hari Terakhir" },
    { key: "30d", label: "30 Hari Terakhir" },
  ];

  const avgTemp = readings.length > 0
    ? (readings.reduce((s, r) => s + r.temperature, 0) / readings.length).toFixed(1)
    : "—";
  const avgHumidity = readings.length > 0
    ? (readings.reduce((s, r) => s + r.humidity, 0) / readings.length).toFixed(1)
    : "—";
  const avgAmmonia = readings.length > 0
    ? (readings.reduce((s, r) => s + r.ammonia, 0) / readings.length).toFixed(1)
    : "—";
  const maxTemp = readings.length > 0 ? Math.max(...readings.map((r) => r.temperature)).toFixed(1) : "—";
  const minTemp = readings.length > 0 ? Math.min(...readings.map((r) => r.temperature)).toFixed(1) : "—";

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight">Data Historis</h2>
          <p className="text-xs md:text-sm text-slate-500">Lihat dan analisis data sensor sebelumnya</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {ranges.map((r) => (
            <button
              key={r.key}
              onClick={() => setRange(r.key)}
              className={cn(
                "px-3 md:px-4 py-2 text-xs md:text-sm font-bold rounded-xl transition-all",
                range === r.key
                  ? "bg-primary text-white shadow-lg shadow-primary/20"
                  : "bg-white text-slate-600 hover:bg-primary/10 hover:text-primary border border-slate-200"
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Ringkasan Statistik */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4">
        {[
          { label: "Rata-rata Suhu", value: `${avgTemp}°C`, color: "text-primary" },
          { label: "Rata-rata Kelembapan", value: `${avgHumidity}%`, color: "text-accent-blue" },
          { label: "Rata-rata Amonia", value: `${avgAmmonia} ppm`, color: "text-accent-orange" },
          { label: "Suhu Tertinggi", value: `${maxTemp}°C`, color: "text-accent-red" },
          { label: "Suhu Terendah", value: `${minTemp}°C`, color: "text-accent-blue" },
        ].map((stat) => (
          <div key={stat.label} className="glass p-3 md:p-4 rounded-xl text-center">
            <p className="text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{stat.label}</p>
            <p className={cn("text-lg md:text-2xl font-bold", stat.color)}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Grafik Suhu */}
      <div className="glass p-4 md:p-8 rounded-xl shadow-sm">
        <div className="flex items-center gap-2 mb-4 md:mb-6">
          <Calendar className="size-5 text-primary" />
          <h3 className="text-base md:text-lg font-bold">Tren Suhu</h3>
        </div>
        <div className="h-[200px] md:h-[300px]">
          {loading ? (
            <div className="flex items-center justify-center h-full text-slate-400">Memuat...</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="gradTempH" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2f7f33" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#2f7f33" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke="#cbd5e1" opacity={0.3} />
                <XAxis dataKey="time" tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} domain={["auto", "auto"]} />
                <Tooltip contentStyle={{ borderRadius: "12px", fontSize: "12px", border: "1px solid #e2e8f0" }} />
                <Area type="monotone" dataKey="temperature" stroke="#2f7f33" strokeWidth={3} fill="url(#gradTempH)" name="Suhu (°C)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Grafik Kelembapan & Amonia */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        <div className="glass p-4 md:p-8 rounded-xl shadow-sm">
          <h3 className="text-base md:text-lg font-bold mb-4 md:mb-6">Tren Kelembapan</h3>
          <div className="h-[180px] md:h-[250px]">
            {loading ? (
              <div className="flex items-center justify-center h-full text-slate-400">Memuat...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="gradHumH" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4FC3F7" stopOpacity={0.2} />
                      <stop offset="100%" stopColor="#4FC3F7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 4" stroke="#cbd5e1" opacity={0.3} />
                  <XAxis dataKey="time" tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ borderRadius: "12px", fontSize: "12px", border: "1px solid #e2e8f0" }} />
                  <Area type="monotone" dataKey="humidity" stroke="#4FC3F7" strokeWidth={3} fill="url(#gradHumH)" name="Kelembapan (%)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="glass p-4 md:p-8 rounded-xl shadow-sm">
          <h3 className="text-base md:text-lg font-bold mb-4 md:mb-6">Tren Amonia</h3>
          <div className="h-[180px] md:h-[250px]">
            {loading ? (
              <div className="flex items-center justify-center h-full text-slate-400">Memuat...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="gradAmmH" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#fb8c00" stopOpacity={0.2} />
                      <stop offset="100%" stopColor="#fb8c00" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 4" stroke="#cbd5e1" opacity={0.3} />
                  <XAxis dataKey="time" tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ borderRadius: "12px", fontSize: "12px", border: "1px solid #e2e8f0" }} />
                  <Area type="monotone" dataKey="ammonia" stroke="#fb8c00" strokeWidth={3} fill="url(#gradAmmH)" name="Amonia (ppm)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Tabel Data Mentah */}
      <div className="glass rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 md:p-6 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-base md:text-lg font-bold">Data Mentah</h3>
          <span className="text-xs text-slate-400">{readings.length} catatan</span>
        </div>
        <div className="overflow-x-auto max-h-96">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-400 text-[10px] font-bold uppercase tracking-widest sticky top-0">
              <tr>
                <th className="px-4 md:px-6 py-3 md:py-4">Waktu</th>
                <th className="px-4 md:px-6 py-3 md:py-4">Suhu</th>
                <th className="px-4 md:px-6 py-3 md:py-4">Kelembapan</th>
                <th className="px-4 md:px-6 py-3 md:py-4">Amonia</th>
                <th className="px-4 md:px-6 py-3 md:py-4 hidden sm:table-cell">Perangkat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {readings.slice().reverse().slice(0, 50).map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-4 md:px-6 py-3 text-xs text-slate-600">
                    {new Date(r.recordedAt).toLocaleString("id-ID")}
                  </td>
                  <td className="px-4 md:px-6 py-3 text-sm font-bold text-primary">{r.temperature}°C</td>
                  <td className="px-4 md:px-6 py-3 text-sm font-bold text-accent-blue">{r.humidity}%</td>
                  <td className="px-4 md:px-6 py-3 text-sm font-bold text-accent-orange">{r.ammonia} ppm</td>
                  <td className="px-4 md:px-6 py-3 text-xs text-slate-500 hidden sm:table-cell">{r.deviceId}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
