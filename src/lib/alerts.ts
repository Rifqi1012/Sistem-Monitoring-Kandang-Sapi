import prisma from "./prisma";

interface ReadingInput {
  temperature: number;
  humidity: number;
  ammonia: number;
  deviceId: string;
}

export async function checkThresholdsAndCreateAlerts(reading: ReadingInput) {
  const settings = await prisma.thresholdSetting.findFirst();
  if (!settings) return;

  const alerts: { type: string; severity: string; message: string }[] = [];

  // Temperature checks
  if (reading.temperature > settings.maxTemperature) {
    alerts.push({
      type: "temperature",
      severity: reading.temperature > settings.maxTemperature + 5 ? "critical" : "warning",
      message: `Suhu ${reading.temperature}°C melebihi batas maksimum ${settings.maxTemperature}°C`,
    });
  } else if (reading.temperature < settings.minTemperature) {
    alerts.push({
      type: "temperature",
      severity: reading.temperature < settings.minTemperature - 5 ? "critical" : "warning",
      message: `Suhu ${reading.temperature}°C di bawah batas minimum ${settings.minTemperature}°C`,
    });
  }

  // Humidity checks
  if (reading.humidity > settings.maxHumidity) {
    alerts.push({
      type: "humidity",
      severity: reading.humidity > settings.maxHumidity + 15 ? "critical" : "warning",
      message: `Kelembapan ${reading.humidity}% melebihi batas maksimum ${settings.maxHumidity}%`,
    });
  } else if (reading.humidity < settings.minHumidity) {
    alerts.push({
      type: "humidity",
      severity: reading.humidity < settings.minHumidity - 15 ? "critical" : "warning",
      message: `Kelembapan ${reading.humidity}% di bawah batas minimum ${settings.minHumidity}%`,
    });
  }

  // Ammonia checks
  if (reading.ammonia > settings.maxAmmonia) {
    alerts.push({
      type: "ammonia",
      severity: reading.ammonia > settings.maxAmmonia + 10 ? "critical" : "warning",
      message: `Amonia ${reading.ammonia}ppm melebihi batas aman ${settings.maxAmmonia}ppm`,
    });
  }

  // Create alerts in database
  for (const alert of alerts) {
    await prisma.alert.create({
      data: {
        deviceId: reading.deviceId,
        ...alert,
      },
    });
  }

  return alerts;
}
