"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { MetricCards } from "./metric-cards";
import { MonitoringChart } from "./monitoring-chart";
import { ConditionStatus } from "./condition-status";
import { GaugeWidgets } from "./gauge-widgets";
import { RecentAlerts } from "./recent-alerts";
import { SensorTable } from "./sensor-table";
import { RefreshCw } from "lucide-react";
import type { DashboardData } from "@/lib/types";

export function DashboardClient({ initialData }: { initialData: DashboardData }) {
  const [data, setData] = useState<DashboardData>(initialData);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setIsRefreshing(true);
      const [readingsRes, alertsRes, devicesRes, thresholdsRes] = await Promise.all([
        fetch("/api/readings/latest"),
        fetch("/api/alerts"),
        fetch("/api/device/status"),
        fetch("/api/settings/thresholds"),
      ]);

      const readings = await readingsRes.json();
      const alerts = await alertsRes.json();
      const devices = await devicesRes.json();
      const thresholds = await thresholdsRes.json();

      const latestReading = readings.length > 0 ? readings[readings.length - 1] : null;

      setData({
        latestReading,
        readings,
        alerts,
        devices,
        thresholds,
      });
      setLastUpdated(new Date());
    } catch (error) {
      console.error("Gagal memuat data:", error);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  // SSE: Listen for real-time updates from ESP32
  useEffect(() => {
    const connectSSE = () => {
      const eventSource = new EventSource("/api/events");
      eventSourceRef.current = eventSource;

      eventSource.onmessage = (event) => {
        if (event.data === "new-data") {
          // New data from ESP32 — refresh dashboard
          fetchData();
        }
      };

      eventSource.onerror = () => {
        // Reconnect after 5 seconds on error
        eventSource.close();
        setTimeout(connectSSE, 5000);
      };
    };

    connectSSE();

    return () => {
      eventSourceRef.current?.close();
    };
  }, [fetchData]);

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Terakhir diperbarui */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
          </span>
          <span>Live — Terakhir diperbarui: {lastUpdated.toLocaleTimeString("id-ID")}</span>
        </div>
        <button
          onClick={fetchData}
          disabled={isRefreshing}
          className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold text-primary bg-primary/10 rounded-lg hover:bg-primary/20 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`size-3 ${isRefreshing ? "animate-spin" : ""}`} />
          Perbarui
        </button>
      </div>

      {/* Kartu Metrik */}
      <MetricCards reading={data.latestReading} thresholds={data.thresholds} />

      {/* Grafik */}
      <MonitoringChart readings={data.readings} />

      {/* Grid Bawah */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <div className="lg:col-span-2 space-y-6 md:space-y-8">
          <ConditionStatus reading={data.latestReading} thresholds={data.thresholds} />
          <GaugeWidgets reading={data.latestReading} thresholds={data.thresholds} />
        </div>
        <div>
          <RecentAlerts alerts={data.alerts} />
        </div>
      </div>

      {/* Tabel Sensor */}
      <SensorTable devices={data.devices} />
    </div>
  );
}
