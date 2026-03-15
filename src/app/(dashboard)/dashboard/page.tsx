import prisma from "@/lib/prisma";
import { DashboardClient } from "@/components/dashboard/dashboard-client";
import type { DashboardData } from "@/lib/types";

export const dynamic = "force-dynamic";

async function getDashboardData(): Promise<DashboardData> {
  const [readings, alerts, devices, thresholds] = await Promise.all([
    prisma.sensorReading.findMany({
      orderBy: { recordedAt: "desc" },
      take: 48,
    }),
    prisma.alert.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    prisma.device.findMany(),
    prisma.thresholdSetting.findFirst(),
  ]);

  // readings[0] is the NEWEST (desc order)
  const latestReading = readings[0] || null;
  // Reverse for chart display (oldest first → newest last)
  const sortedReadings = [...readings].reverse();

  const defaultThresholds = thresholds || {
    id: "default",
    minTemperature: 20,
    maxTemperature: 30,
    minHumidity: 40,
    maxHumidity: 70,
    maxAmmonia: 25,
  };

  return {
    latestReading: latestReading
      ? {
          id: latestReading.id,
          deviceId: latestReading.deviceId,
          temperature: latestReading.temperature,
          humidity: latestReading.humidity,
          ammonia: latestReading.ammonia,
          recordedAt: latestReading.recordedAt.toISOString(),
        }
      : null,
    readings: sortedReadings.map((r) => ({
      id: r.id,
      deviceId: r.deviceId,
      temperature: r.temperature,
      humidity: r.humidity,
      ammonia: r.ammonia,
      recordedAt: r.recordedAt.toISOString(),
    })),
    alerts: alerts.map((a) => ({
      id: a.id,
      deviceId: a.deviceId,
      type: a.type,
      severity: a.severity as "info" | "warning" | "critical",
      message: a.message,
      createdAt: a.createdAt.toISOString(),
    })),
    devices: devices.map((d) => ({
      id: d.id,
      deviceId: d.deviceId,
      name: d.name,
      location: d.location,
      lastSeenAt: d.lastSeenAt?.toISOString() || null,
      status: d.status,
    })),
    thresholds: {
      id: defaultThresholds.id,
      minTemperature: defaultThresholds.minTemperature,
      maxTemperature: defaultThresholds.maxTemperature,
      minHumidity: defaultThresholds.minHumidity,
      maxHumidity: defaultThresholds.maxHumidity,
      maxAmmonia: defaultThresholds.maxAmmonia,
    },
  };
}

export default async function DashboardPage() {
  const data = await getDashboardData();

  return <DashboardClient initialData={data} />;
}
