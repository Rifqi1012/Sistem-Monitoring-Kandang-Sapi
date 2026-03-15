import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getStatus(
  value: number,
  min: number,
  max: number,
  type: "range" | "max" = "range"
): "safe" | "warning" | "danger" {
  if (type === "max") {
    if (value >= max) return "danger";
    if (value >= max * 0.8) return "warning";
    return "safe";
  }
  if (value < min || value > max) return "danger";
  if (value < min + (max - min) * 0.15 || value > max - (max - min) * 0.15) return "warning";
  return "safe";
}

export function getOverallStatus(
  tempStatus: "safe" | "warning" | "danger",
  humidityStatus: "safe" | "warning" | "danger",
  ammoniaStatus: "safe" | "warning" | "danger"
): { label: string; status: "safe" | "warning" | "danger" } {
  const statuses = [tempStatus, humidityStatus, ammoniaStatus];
  if (statuses.includes("danger")) return { label: "Critical", status: "danger" };
  if (statuses.includes("warning")) return { label: "Warning", status: "warning" };
  return { label: "Good", status: "safe" };
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatTime(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min${minutes > 1 ? "s" : ""} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function isDeviceOnline(lastSeenAt: Date | null): boolean {
  if (!lastSeenAt) return false;
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
  return lastSeenAt > fiveMinutesAgo;
}

export const statusColors = {
  safe: { bg: "bg-primary/10", text: "text-primary", badge: "bg-primary text-white" },
  warning: { bg: "bg-accent-orange/10", text: "text-accent-orange", badge: "bg-accent-orange text-white" },
  danger: { bg: "bg-accent-red/10", text: "text-accent-red", badge: "bg-accent-red text-white" },
};

export const statusLabels = {
  safe: "Safe",
  warning: "Warning",
  danger: "Danger",
};
