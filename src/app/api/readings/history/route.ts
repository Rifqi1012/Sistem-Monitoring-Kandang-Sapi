import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const range = searchParams.get("range") || "24h";
    const from = searchParams.get("from");
    const to = searchParams.get("to");

    let startDate: Date;
    const endDate = to ? new Date(to) : new Date();

    if (from) {
      startDate = new Date(from);
    } else {
      switch (range) {
        case "7d":
          startDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case "30d":
          startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        case "24h":
        default:
          startDate = new Date(endDate.getTime() - 24 * 60 * 60 * 1000);
          break;
      }
    }

    const readings = await prisma.sensorReading.findMany({
      where: {
        recordedAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { recordedAt: "asc" },
    });

    return NextResponse.json(
      readings.map((r) => ({
        id: r.id,
        deviceId: r.deviceId,
        temperature: r.temperature,
        humidity: r.humidity,
        ammonia: r.ammonia,
        recordedAt: r.recordedAt.toISOString(),
      }))
    );
  } catch (error) {
    console.error("Error fetching history:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
