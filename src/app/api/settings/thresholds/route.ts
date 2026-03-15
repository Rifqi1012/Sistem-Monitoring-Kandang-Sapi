import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

const ThresholdSchema = z.object({
  minTemperature: z.number().min(-50).max(100),
  maxTemperature: z.number().min(-50).max(100),
  minHumidity: z.number().min(0).max(100),
  maxHumidity: z.number().min(0).max(100),
  maxAmmonia: z.number().min(0).max(500),
});

export async function GET() {
  try {
    const settings = await prisma.thresholdSetting.findFirst();

    if (!settings) {
      return NextResponse.json({
        id: "default",
        minTemperature: 20,
        maxTemperature: 30,
        minHumidity: 40,
        maxHumidity: 70,
        maxAmmonia: 25,
      });
    }

    return NextResponse.json({
      id: settings.id,
      minTemperature: settings.minTemperature,
      maxTemperature: settings.maxTemperature,
      minHumidity: settings.minHumidity,
      maxHumidity: settings.maxHumidity,
      maxAmmonia: settings.maxAmmonia,
    });
  } catch (error) {
    console.error("Error fetching thresholds:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const result = ThresholdSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid data", details: result.error.flatten() },
        { status: 400 }
      );
    }

    // Validate min < max
    if (result.data.minTemperature >= result.data.maxTemperature) {
      return NextResponse.json(
        { error: "Min temperature must be less than max temperature" },
        { status: 400 }
      );
    }
    if (result.data.minHumidity >= result.data.maxHumidity) {
      return NextResponse.json(
        { error: "Min humidity must be less than max humidity" },
        { status: 400 }
      );
    }

    let settings = await prisma.thresholdSetting.findFirst();

    if (settings) {
      settings = await prisma.thresholdSetting.update({
        where: { id: settings.id },
        data: result.data,
      });
    } else {
      settings = await prisma.thresholdSetting.create({
        data: result.data,
      });
    }

    return NextResponse.json({
      id: settings.id,
      minTemperature: settings.minTemperature,
      maxTemperature: settings.maxTemperature,
      minHumidity: settings.minHumidity,
      maxHumidity: settings.maxHumidity,
      maxAmmonia: settings.maxAmmonia,
    });
  } catch (error) {
    console.error("Error updating thresholds:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
