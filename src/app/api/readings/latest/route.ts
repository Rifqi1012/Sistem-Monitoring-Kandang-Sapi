import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const readings = await prisma.sensorReading.findMany({
      orderBy: { recordedAt: "desc" },
      take: 48,
    });

    return NextResponse.json(
      readings.reverse().map((r) => ({
        id: r.id,
        deviceId: r.deviceId,
        temperature: r.temperature,
        humidity: r.humidity,
        ammonia: r.ammonia,
        recordedAt: r.recordedAt.toISOString(),
      }))
    );
  } catch (error) {
    console.error("Error fetching latest readings:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
