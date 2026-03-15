import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { checkThresholdsAndCreateAlerts } from "@/lib/alerts";
import { dataEvents } from "@/lib/events";

const IngestSchema = z.object({
  deviceId: z.string().min(1),
  temperature: z.number(),
  humidity: z.number(),
  ammonia: z.number(),
  timestamp: z.string().datetime().optional(),
});

export async function POST(request: NextRequest) {
  try {
    // Validate API key
    const apiKey = request.headers.get("x-api-key");
    if (!apiKey) {
      return NextResponse.json({ error: "Missing API key" }, { status: 401 });
    }

    // Find device by API key
    const device = await prisma.device.findFirst({
      where: { apiKey },
    });

    if (!device) {
      return NextResponse.json({ error: "Invalid API key" }, { status: 403 });
    }

    // Parse and validate payload
    const body = await request.json();
    const result = IngestSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid payload", details: result.error.flatten() },
        { status: 400 }
      );
    }

    const { deviceId, temperature, humidity, ammonia, timestamp } = result.data;

    // Verify deviceId matches the device found by API key
    if (deviceId !== device.deviceId) {
      return NextResponse.json({ error: "Device ID mismatch" }, { status: 403 });
    }

    // Store the reading
    const reading = await prisma.sensorReading.create({
      data: {
        deviceId,
        temperature,
        humidity,
        ammonia,
        recordedAt: timestamp ? new Date(timestamp) : new Date(),
      },
    });

    // Update device last seen
    await prisma.device.update({
      where: { deviceId },
      data: {
        lastSeenAt: new Date(),
        status: "online",
      },
    });

    // Check thresholds and create alerts
    const alerts = await checkThresholdsAndCreateAlerts({
      temperature,
      humidity,
      ammonia,
      deviceId,
    });

    // Notify connected dashboard clients via SSE
    dataEvents.emit();

    return NextResponse.json({
      success: true,
      readingId: reading.id,
      alertsGenerated: alerts?.length || 0,
    });
  } catch (error) {
    console.error("Ingest error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
