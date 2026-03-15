import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const alerts = await prisma.alert.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    return NextResponse.json(
      alerts.map((a) => ({
        id: a.id,
        deviceId: a.deviceId,
        type: a.type,
        severity: a.severity,
        message: a.message,
        createdAt: a.createdAt.toISOString(),
      }))
    );
  } catch (error) {
    console.error("Error fetching alerts:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
