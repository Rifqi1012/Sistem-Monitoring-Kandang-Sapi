"use client";

import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AlertData } from "@/lib/types";

interface RecentAlertsProps {
  alerts: AlertData[];
}

export function RecentAlerts({ alerts }: RecentAlertsProps) {
  const severityStyles = {
    warning: {
      bg: "bg-accent-orange/10",
      border: "border-accent-orange",
      text: "text-accent-orange",
    },
    critical: {
      bg: "bg-accent-red/10",
      border: "border-accent-red",
      text: "text-accent-red",
    },
    info: {
      bg: "bg-primary/10",
      border: "border-primary",
      text: "text-primary",
    },
  };

  const formatTime = (date: Date) =>
    date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="glass p-4 md:p-6 rounded-xl shadow-sm h-full flex flex-col">
      <h3 className="text-base md:text-lg font-bold mb-4 md:mb-6 flex items-center gap-2">
        <AlertTriangle className="size-5 text-accent-red" />
        Peringatan Terbaru
      </h3>

      <div className="space-y-3 md:space-y-4 flex-1">
        {alerts.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-slate-400 text-sm">
            Tidak ada peringatan
          </div>
        ) : (
          alerts.slice(0, 4).map((alert) => {
            const styles = severityStyles[alert.severity] || severityStyles.info;
            return (
              <div
                key={alert.id}
                className={cn(
                  "p-3 md:p-4 rounded-xl border-l-4",
                  styles.bg,
                  styles.border
                )}
              >
                <div className="flex justify-between items-start mb-1">
                  <p className={cn("text-xs font-bold uppercase tracking-wider", styles.text)}>
                    {alert.severity === "critical" ? "Kritis" : alert.severity === "warning" ? "Peringatan" : "Info"}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    {formatTime(new Date(alert.createdAt))}
                  </p>
                </div>
                <p className="text-sm font-semibold">{alert.message.split(" - ")[0]}</p>
                {alert.message.includes(" - ") && (
                  <p className="text-xs text-slate-500 mt-1">
                    {alert.message.split(" - ").slice(1).join(" - ")}
                  </p>
                )}
              </div>
            );
          })
        )}
      </div>

      <button className="w-full mt-4 md:mt-6 py-2.5 text-xs font-bold text-slate-400 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
        Lihat Semua Peringatan
      </button>
    </div>
  );
}
