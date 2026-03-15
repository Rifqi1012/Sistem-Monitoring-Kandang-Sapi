#include <WiFiManager.h>
#include <WebServer.h>
#include <HTTPClient.h>  // Untuk mengirim data ke server Next.js
#include <DHT.h>
#include <TFT_eSPI.h>
#include <MQ135.h>
#include <time.h>
#include <qrcode_custom.h>

// --- KONFIGURASI PIN & SENSOR ---
#define DHTPIN 27
#define DHTTYPE DHT22
#define MQ135_PIN 34

DHT dht(DHTPIN, DHTTYPE);
TFT_eSPI tft = TFT_eSPI();
MQ135 mq135_sensor = MQ135(MQ135_PIN);
WebServer server(80);

// --- KONFIGURASI SERVER NEXT.JS ---
// Ganti IP ini dengan IP komputer yang menjalankan Next.js
// Pastikan ESP32 dan komputer berada di jaringan WiFi yang sama
const char* NEXTJS_SERVER = "http://192.168.110.186:3000";
const char* API_KEY = "smartbarn-esp32-api-key-2024";
const long SEND_INTERVAL = 30000; // Kirim data setiap 30 detik

// --- VARIABEL GLOBAL ---
String deviceId = "esp32-barn-01";
float t = 0.0;
float h = 0.0;
float ammonia = 0.0;

unsigned long previousMillis = 0;
const long interval = 2000;          // Baca sensor setiap 2 detik

unsigned long previousSendMillis = 0; // Timer untuk kirim ke server
bool serverConnected = false;         // Status koneksi ke server

// --- FUNGSI TIMESTAMP ---
String getTimestamp() {
  struct tm timeinfo;
  if (!getLocalTime(&timeinfo)) return "1970-01-01T00:00:00Z"; 
  char buffer[30];
  strftime(buffer, sizeof(buffer), "%Y-%m-%dT%H:%M:%SZ", &timeinfo);
  return String(buffer);
}

// --- LOCAL API (untuk debug via browser) ---
void handleData() {
  String json = "{\n  \"deviceId\": \"" + deviceId + 
    "\",\n  \"temperature\": " + String(t, 1) + 
    ",\n  \"humidity\": " + String(h, 1) + 
    ",\n  \"ammonia\": " + String(ammonia, 1) + 
    ",\n  \"timestamp\": \"" + getTimestamp() + "\"\n}";
  server.send(200, "application/json", json);
}

// --- FUNGSI KIRIM DATA KE SERVER NEXT.JS ---
void sendToServer() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("[ERROR] WiFi tidak terhubung, skip kirim data");
    serverConnected = false;
    return;
  }

  HTTPClient http;
  String url = String(NEXTJS_SERVER) + "/api/device/ingest";
  
  http.begin(url);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("x-api-key", API_KEY);
  http.setTimeout(10000); // Timeout 10 detik

  // Buat JSON payload
  String payload = "{";
  payload += "\"deviceId\":\"" + deviceId + "\",";
  payload += "\"temperature\":" + String(t, 1) + ",";
  payload += "\"humidity\":" + String(h, 1) + ",";
  payload += "\"ammonia\":" + String(ammonia, 1) + ",";
  payload += "\"timestamp\":\"" + getTimestamp() + "\"";
  payload += "}";

  Serial.println("[SEND] Mengirim ke: " + url);
  Serial.println("[SEND] Payload: " + payload);

  int httpCode = http.POST(payload);

  if (httpCode == 200) {
    String response = http.getString();
    Serial.println("[OK] Server response: " + response);
    serverConnected = true;
  } else if (httpCode > 0) {
    String response = http.getString();
    Serial.println("[ERROR] HTTP Code: " + String(httpCode));
    Serial.println("[ERROR] Response: " + response);
    serverConnected = false;
  } else {
    Serial.println("[ERROR] Koneksi gagal: " + http.errorToString(httpCode));
    serverConnected = false;
  }

  http.end();
}

// --- UI TFT ---
void drawStaticUI() {
  tft.fillScreen(TFT_BLACK);
  tft.fillRect(0, 0, 320, 30, TFT_NAVY);
  tft.setTextColor(TFT_WHITE, TFT_NAVY);
  tft.setTextDatum(MC_DATUM); 
  tft.drawString("SISTEM MONITORING KANDANG", 160, 15, 2);
  tft.setTextColor(TFT_LIGHTGREY, TFT_BLACK);
  tft.setTextDatum(TC_DATUM); 
  tft.drawString("SUHU (C)", 53, 50, 2);
  tft.drawString("LEMBAP (%)", 160, 50, 2);
  tft.drawString("AMONIA (PPM)", 266, 50, 2);
  tft.drawFastVLine(106, 40, 80, TFT_DARKGREY);
  tft.drawFastVLine(213, 40, 80, TFT_DARKGREY);
  tft.drawFastHLine(0, 140, 320, TFT_DARKGREY);
  
  // Status bar bawah
  tft.setTextColor(TFT_CYAN, TFT_BLACK);
  tft.setTextDatum(ML_DATUM); 
  tft.drawString("IP: " + WiFi.localIP().toString(), 10, 156, 2);
  
  // Status koneksi server
  updateServerStatus();
}

void updateServerStatus() {
  // Hapus area status lama
  tft.fillRect(200, 145, 120, 25, TFT_BLACK);
  tft.setTextDatum(MR_DATUM);
  
  if (serverConnected) {
    tft.setTextColor(TFT_GREEN, TFT_BLACK);
    tft.drawString("SERVER: OK", 310, 156, 2);
  } else {
    tft.setTextColor(TFT_YELLOW, TFT_BLACK);
    tft.drawString("SERVER: --", 310, 156, 2);
  }
}

// --- QR CODE ---
void tampilkanQRCode(String ssid) {
  tft.fillScreen(TFT_BLACK);
  
  String wifiStr = "WIFI:S:" + ssid + ";T:nopass;;";
  
  QRCode qrcode;
  uint8_t qrcodeData[qrcode_getBufferSize(3)];
  qrcode_initText(&qrcode, qrcodeData, 3, 0, wifiStr.c_str());

  int scale = 4;
  int qrSize = qrcode.size * scale;
  int offsetX = (320 - qrSize) / 2;
  int offsetY = (172 - qrSize) / 2 + 10;

  tft.fillRect(offsetX - 10, offsetY - 10, qrSize + 20, qrSize + 20, TFT_WHITE);

  for (uint8_t y = 0; y < qrcode.size; y++) {
    for (uint8_t x = 0; x < qrcode.size; x++) {
      if (qrcode_getModule(&qrcode, x, y)) {
        tft.fillRect(offsetX + x * scale, offsetY + y * scale, scale, scale, TFT_BLACK);
      }
    }
  }

  tft.setTextColor(TFT_WHITE, TFT_BLACK);
  tft.setTextDatum(TC_DATUM);
  tft.drawString("SCAN UNTUK SETUP WIFI", 160, 10, 2);
}

// === SETUP ===
void setup() {
  Serial.begin(115200);
  Serial.println("\n=== Smart Barn Monitor ===");

  dht.begin();
  tft.init();
  tft.setRotation(1); 
  
  // Tampilkan QR Code untuk WiFi setup
  String apName = "KandangSapi_SMK";
  tampilkanQRCode(apName);

  WiFiManager wm;
  
  // HAPUS BARIS INI setelah deploy ke kandang!
  // Ini memaksa AP muncul setiap boot (hanya untuk testing)
  wm.resetSettings(); 

  bool res = wm.autoConnect(apName.c_str());
  if (!res) {
    Serial.println("Gagal terhubung WiFi, restart...");
    ESP.restart();
  }

  Serial.println("WiFi terhubung! IP: " + WiFi.localIP().toString());

  // Sinkronisasi waktu (GMT+7 untuk WIB)
  configTime(7 * 3600, 0, "pool.ntp.org", "time.nist.gov");

  // Tampilkan UI monitoring
  drawStaticUI();
  tft.setTextPadding(80); 

  // Local API server (untuk debug)
  server.on("/api/data", handleData);
  server.begin();
  Serial.println("Local API aktif di http://" + WiFi.localIP().toString() + "/api/data");
  Serial.println("Server target: " + String(NEXTJS_SERVER));

  // Kirim data pertama setelah 5 detik
  previousSendMillis = millis() - SEND_INTERVAL + 5000;
}

// === LOOP ===
void loop() {
  server.handleClient(); 

  unsigned long currentMillis = millis();
  
  // Baca sensor setiap 2 detik
  if (currentMillis - previousMillis >= interval) {
    previousMillis = currentMillis;

    h = dht.readHumidity();
    t = dht.readTemperature();
    ammonia = mq135_sensor.getPPM();

    if (isnan(h) || isnan(t)) {
      t = 0.0;
      h = 0.0;
    }

    // Update tampilan TFT
    uint16_t colorSuhu = (t < 30.0) ? TFT_GREEN : TFT_RED;
    uint16_t colorLembap = (h >= 50.0 && h <= 70.0) ? TFT_GREEN : TFT_YELLOW;
    uint16_t colorAmonia = TFT_GREEN;
    if (ammonia > 25.0) colorAmonia = TFT_RED;
    else if (ammonia >= 20.0) colorAmonia = TFT_YELLOW;

    tft.setTextDatum(TC_DATUM); 
    tft.setTextColor(colorSuhu, TFT_BLACK);
    tft.drawFloat(t, 1, 53, 80, 4);
    tft.setTextColor(colorLembap, TFT_BLACK);
    tft.drawFloat(h, 1, 160, 80, 4); 
    tft.setTextColor(colorAmonia, TFT_BLACK);
    tft.drawFloat(ammonia, 1, 266, 80, 4); 
  }

  // Kirim data ke server Next.js setiap 30 detik
  if (currentMillis - previousSendMillis >= SEND_INTERVAL) {
    previousSendMillis = currentMillis;
    
    // Hanya kirim jika sensor sudah pernah dibaca (bukan 0 semua)
    if (t != 0.0 || h != 0.0) {
      sendToServer();
      updateServerStatus(); // Update indikator di TFT
    }
  }
}
