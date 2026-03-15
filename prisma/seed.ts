import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Clean existing data
  await prisma.alert.deleteMany();
  await prisma.sensorReading.deleteMany();
  await prisma.device.deleteMany();
  await prisma.user.deleteMany();
  await prisma.thresholdSetting.deleteMany();

  // Create admin user
  const passwordHash = await bcrypt.hash("password123", 12);
  const admin = await prisma.user.create({
    data: {
      name: "Admin",
      email: "admin@smartbarn.io",
      passwordHash,
      role: "admin",
    },
  });
  console.log(`✅ Created admin user: ${admin.email}`);

  // Create device
  const device = await prisma.device.create({
    data: {
      deviceId: "esp32-barn-01",
      name: "ESP32 Barn Sensor #01",
      apiKey: "smartbarn-esp32-api-key-2024",
      location: "North Wing",
      lastSeenAt: new Date(),
      status: "online",
    },
  });
  console.log(`✅ Created device: ${device.deviceId}`);

  // Create threshold settings
  const thresholds = await prisma.thresholdSetting.create({
    data: {
      minTemperature: 20,
      maxTemperature: 30,
      minHumidity: 40,
      maxHumidity: 70,
      maxAmmonia: 25,
    },
  });
  console.log(`✅ Created threshold settings`);

  // Generate 48 sample readings (every 30 min for 24 hours)
  const now = new Date();
  const readings = [];
  for (let i = 47; i >= 0; i--) {
    const recordedAt = new Date(now.getTime() - i * 30 * 60 * 1000);
    const baseTemp = 26 + Math.sin(i / 6) * 3;
    const baseHumidity = 60 + Math.cos(i / 8) * 10;
    const baseAmmonia = 15 + Math.sin(i / 4) * 5;

    readings.push({
      deviceId: "esp32-barn-01",
      temperature: parseFloat((baseTemp + (Math.random() - 0.5) * 2).toFixed(1)),
      humidity: parseFloat((baseHumidity + (Math.random() - 0.5) * 5).toFixed(1)),
      ammonia: parseFloat(Math.max(0, baseAmmonia + (Math.random() - 0.5) * 4).toFixed(1)),
      recordedAt,
    });
  }

  await prisma.sensorReading.createMany({ data: readings });
  console.log(`✅ Created ${readings.length} sensor readings`);

  // Create sample alerts
  const alerts = await Promise.all([
    prisma.alert.create({
      data: {
        deviceId: "esp32-barn-01",
        type: "ammonia",
        severity: "warning",
        message: "High Ammonia Detected - Section B reporting 22ppm (rising)",
        createdAt: new Date(now.getTime() - 15 * 60 * 1000),
      },
    }),
    prisma.alert.create({
      data: {
        deviceId: "esp32-barn-01",
        type: "device",
        severity: "critical",
        message: "Sensor Disconnected - DHT22-004 (South Wing) is offline",
        createdAt: new Date(now.getTime() - 48 * 60 * 1000),
      },
    }),
    prisma.alert.create({
      data: {
        deviceId: "esp32-barn-01",
        type: "system",
        severity: "info",
        message: "Daily Report Ready - All morning metrics within limits",
        createdAt: new Date(now.getTime() - 150 * 60 * 1000),
      },
    }),
    prisma.alert.create({
      data: {
        deviceId: "esp32-barn-01",
        type: "temperature",
        severity: "warning",
        message: "Temperature rising - North Wing at 31.2°C, exceeding 30°C threshold",
        createdAt: new Date(now.getTime() - 300 * 60 * 1000),
      },
    }),
    prisma.alert.create({
      data: {
        deviceId: "esp32-barn-01",
        type: "humidity",
        severity: "info",
        message: "Humidity normalized - All zones back within 40-70% range",
        createdAt: new Date(now.getTime() - 600 * 60 * 1000),
      },
    }),
  ]);
  console.log(`✅ Created ${alerts.length} alerts`);

  console.log("\n🎉 Seeding complete!\n");
  console.log("📋 Login credentials:");
  console.log("   Email: admin@smartbarn.io");
  console.log("   Password: password123");
  console.log(`\n📡 Device API Key: ${device.apiKey}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
