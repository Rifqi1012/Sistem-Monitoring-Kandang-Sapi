import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const devices = await prisma.device.findMany();

    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);

    return NextResponse.json(
      devices.map((d) => ({
        id: d.id,
        deviceId: d.deviceId,
        name: d.name,
        location: d.location,
        lastSeenAt: d.lastSeenAt?.toISOString() || null,
        status: d.lastSeenAt && d.lastSeenAt > fiveMinutesAgo ? "online" : "offline",
      }))
    );
  } catch (error) {
    console.error("Error fetching device status:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
