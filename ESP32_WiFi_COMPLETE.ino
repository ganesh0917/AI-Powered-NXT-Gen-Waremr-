// =====================================================
// ESP32 WiFi CONNECTION - COMPLETE CODE
// Power: USB Cable | Data: WiFi Network
// Update Frequency: Every 3 seconds
// =====================================================

#include <WiFi.h>
#include <HTTPClient.h>

// =====================================================
// ⚙️  CONFIGURATION - CHANGE THESE VALUES
// =====================================================

// Your WiFi credentials
const char* ssid = "YOUR_WIFI_SSID";           // ← Change to your WiFi name
const char* password = "YOUR_WIFI_PASSWORD";   // ← Change to your WiFi password

// Your computer IP address
const char* serverIP = "192.168.1.100";        // ← Change to your computer IP (from ipconfig)
const int serverPort = 8080;                    // Port (keep as is - must match server.js)

// =====================================================
// SENSOR CONFIGURATION
// =====================================================

// GPIO pin where DHT22 sensor is connected (optional - can use dummy data)
#define DHTPIN 4

// Uncomment the line below to use DHT22 sensor
// #include "DHT.h"
// #define DHTTYPE DHT22
// DHT dht(DHTPIN, DHTTYPE);

// =====================================================
// GLOBAL VARIABLES
// =====================================================

unsigned long lastSendTime = 0;
const unsigned long sendInterval = 3000;  // Send data every 3 seconds
int connectionAttempts = 0;
bool wifiConnected = false;

// =====================================================
// SETUP
// =====================================================

void setup() {
  // Initialize Serial communication
  Serial.begin(9600);
  delay(2000);
  
  // Print startup banner
  printStartupBanner();
  
  // Initialize DHT sensor (if using real sensor)
  // dht.begin();
  // Serial.println("✓ DHT sensor initialized");
  
  // Connect to WiFi
  connectToWiFi();
}

// =====================================================
// MAIN LOOP
// =====================================================

void loop() {
  // Check WiFi connection
  if (WiFi.status() != WL_CONNECTED) {
    if (!wifiConnected) {
      Serial.println("⚠️  WiFi disconnected! Attempting to reconnect...");
      connectToWiFi();
    }
  } else {
    wifiConnected = true;
  }
  
  // Send data every 3 seconds
  if (millis() - lastSendTime >= sendInterval) {
    lastSendTime = millis();
    
    // Read sensor values
    float temperature = getTemperature();
    int humidity = getHumidity();
    int oxygen = getOxygen();
    
    // Print to Serial Monitor
    Serial.print("📊 Temp: ");
    Serial.print(temperature, 1);
    Serial.print("°C | Humid: ");
    Serial.print(humidity);
    Serial.print("% | Oxygen: ");
    Serial.print(oxygen);
    Serial.println("%");
    
    // Send to server via WiFi
    if (WiFi.status() == WL_CONNECTED) {
      sendSensorData(temperature, humidity, oxygen);
    } else {
      Serial.println("⚠️  WiFi not connected - data not sent");
    }
  }
}

// =====================================================
// WiFi CONNECTION
// =====================================================

void connectToWiFi() {
  Serial.println("\n╔════════════════════════════════════════╗");
  Serial.println("║   ESP32 WiFi Sensor System              ║");
  Serial.println("╚════════════════════════════════════════╝\n");
  
  Serial.print("🔌 Connecting to WiFi: ");
  Serial.println(ssid);
  
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  
  connectionAttempts = 0;
  
  // Try to connect for 20 seconds
  while (WiFi.status() != WL_CONNECTED && connectionAttempts < 20) {
    delay(500);
    Serial.print(".");
    connectionAttempts++;
  }
  
  Serial.println(); // New line after dots
  
  if (WiFi.status() == WL_CONNECTED) {
    wifiConnected = true;
    Serial.println("\n✓ WiFi Connected!");
    Serial.print("IP Address: ");
    Serial.println(WiFi.localIP());
    Serial.print("Server: ");
    Serial.print(serverIP);
    Serial.print(":");
    Serial.println(serverPort);
    Serial.println("\n📡 Starting to send sensor data...\n");
  } else {
    wifiConnected = false;
    Serial.println("\n✗ WiFi Connection Failed!");
    Serial.println("⚠️  Check your SSID and password in the code");
    Serial.println("   Will try again in 10 seconds...\n");
  }
}

// =====================================================
// SEND SENSOR DATA TO SERVER
// =====================================================

void sendSensorData(float temp, float humid, int oxygen) {
  HTTPClient http;
  
  // Build the URL
  String url = "http://";
  url += serverIP;
  url += ":";
  url += serverPort;
  url += "/sensor?temp=";
  url += String(temp, 1);
  url += "&humid=";
  url += String(humid);
  url += "&oxygen=";
  url += String(oxygen);
  
  Serial.print("📡 Sending: ");
  Serial.println(url);
  
  // Make HTTP GET request
  http.begin(url);
  int httpResponseCode = http.GET();
  
  if (httpResponseCode > 0) {
    Serial.print("✓ Server Response: ");
    Serial.println(httpResponseCode);
  } else {
    Serial.print("✗ Error Code: ");
    Serial.println(httpResponseCode);
  }
  
  http.end();
}

// =====================================================
// SENSOR READING FUNCTIONS (Dummy Data)
// =====================================================

/**
 * Get temperature reading (default 36.5-37.5°C)
 * Replace with real DHT22 sensor data
 */
float getTemperature() {
  // Dummy data with slight variation
  float baseTemp = 36.8;
  float variation = (random(-10, 10) / 10.0);  // -1 to +1°C
  float temp = baseTemp + variation;
  
  // Keep in realistic range
  if (temp < 35) temp = 35;
  if (temp > 40) temp = 40;
  
  return temp;
  
  /* TO USE REAL DHT22 SENSOR, replace above with:
  float temp = dht.readTemperature();
  if (isnan(temp)) {
    Serial.println("DHT read failed!");
    return 36.8;  // fallback to default
  }
  return temp;
  */
}

/**
 * Get humidity reading (default 40-80%)
 * Replace with real DHT22 sensor data
 */
int getHumidity() {
  // Dummy data with variation
  int baseHumidity = 60;
  int variation = random(-20, 20);   // -20 to +20%
  int humidity = baseHumidity + variation;
  
  // Keep in realistic range
  if (humidity < 30) humidity = 30;
  if (humidity > 100) humidity = 100;
  
  return humidity;
  
  /* TO USE REAL DHT22 SENSOR, replace above with:
  float humid = dht.readHumidity();
  if (isnan(humid)) {
    Serial.println("DHT read failed!");
    return 60;  // fallback to default
  }
  return (int)humid;
  */
}

/**
 * Get oxygen saturation reading (default 95-100%)
 * For real sensor, use MAX30102 pulse oximeter
 */
int getOxygen() {
  // Dummy data - realistic SpO2 values
  int baseOxygen = 97;
  int variation = random(-3, 3);     // -3 to +3%
  int oxygen = baseOxygen + variation;
  
  // Keep in realistic range
  if (oxygen < 90) oxygen = 90;
  if (oxygen > 100) oxygen = 100;
  
  return oxygen;
}

// =====================================================
// UTILITY FUNCTIONS
// =====================================================

void printStartupBanner() {
  Serial.println("\n\n╔════════════════════════════════════════╗");
  Serial.println("║  ESP32 WiFi Sensor System v1.0         ║");
  Serial.println("║  Mode: WiFi (Wireless)                 ║");
  Serial.println("╚════════════════════════════════════════╝\n");
  
  Serial.print("WiFi SSID: ");
  Serial.println(ssid);
  Serial.print("Server IP: ");
  Serial.println(serverIP);
  Serial.print("Server Port: ");
  Serial.println(serverPort);
  Serial.println("\nInitializing...\n");
}

// =====================================================
// OPTIONAL: ADD REAL DHT22 SENSOR
// =====================================================
/*
SETUP INSTRUCTIONS FOR REAL SENSOR:

1. INSTALL DHT LIBRARY
   - Arduino IDE → Sketch → Include Library → Manage Libraries
   - Search: "DHT sensor library"
   - Install version by Adafruit

2. UNCOMMENT LINES IN THIS CODE
   - Uncomment: #include "DHT.h"
   - Uncomment: #define DHTTYPE DHT22
   - Uncomment: DHT dht(DHTPIN, DHTTYPE);
   - Uncomment: dht.begin(); (in setup)
   - Replace getTemperature() and getHumidity() functions

3. WIRING DIAGRAM
   DHT22 Pin  →  ESP32 Pin
   ─────────────────────────
   VCC (1)    →  3.3V (pin 3)
   DATA (2)   →  GPIO 4 (pin D4)
   NC (3)     →  (not used)
   GND (4)    →  GND (pin GND)

4. UPLOAD AND TEST
   - Serial Monitor should show real temperature/humidity
   - Values should update every 3 seconds
*/

// =====================================================
// COMPLETE SETUP GUIDE
// =====================================================
/*
STEP-BY-STEP SETUP:

1️⃣  INSTALL NODE.JS (for server)
    - Download: https://nodejs.org (LTS version)
    - Install with default settings

2️⃣  INSTALL ARDUINO IDE
    - Download: https://www.arduino.cc/en/software
    - Install with default settings

3️⃣  ADD ESP32 SUPPORT
    - Arduino IDE → File → Preferences
    - Paste in "Additional Boards Manager URLs":
      https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
    - Click OK
    - Tools → Board → Boards Manager
    - Search: "esp32"
    - Install "esp32 by Espressif Systems"

4️⃣  SELECT BOARD
    - Tools → Board → ESP32 Arduino → ESP32 Dev Module
    - Tools → Port → Select your COM port (COM3, COM4, etc.)

5️⃣  CONFIGURE WiFi CREDENTIALS
    - Edit THIS FILE (ESP32_WiFi_COMPLETE.ino)
    - Replace:
      const char* ssid = "YOUR_WIFI_SSID";
      const char* password = "YOUR_WIFI_PASSWORD";
      const char* serverIP = "192.168.1.100";  ← Your computer IP

6️⃣  FIND YOUR COMPUTER IP
    - Open Command Prompt
    - Type: ipconfig
    - Look for "IPv4 Address" under your WiFi adapter
    - Example: 192.168.1.100

7️⃣  UPLOAD CODE TO ESP32
    - Click Upload button (arrow icon)
    - Wait for "Upload complete"

8️⃣  START THE SERVER
    - Open Terminal/PowerShell in your project folder
    - Run: node server.js
    - Should show: "Running on http://localhost:8080"

9️⃣  VERIFY DATA IS SENDING
    - Arduino IDE → Tools → Serial Monitor
    - Set baud rate to 9600
    - Should see:
      ✓ WiFi Connected!
      📡 Sending: http://192.168.1.100:8080/sensor?temp=37.2...
      ✓ Server Response: 200

🔟 CONNECT DASHBOARD
    - Open index.html in web browser
    - Login: WARMER / 151
    - Go to Patient Monitor page
    - Click 🌐 WiFi button
    - Enter your computer IP: 192.168.1.100
    - Click Connect
    - Watch values update every 3 seconds!
*/

// =====================================================
// TROUBLESHOOTING
// =====================================================
/*
❌ "WiFi Connection Failed!"
   ✓ Check SSID spelling (case-sensitive!)
   ✓ Check password is correct
   ✓ Check 2.4GHz band is enabled (ESP32 doesn't support 5GHz)
   ✓ Make sure password contains no special characters

❌ "Server Response: 404" or "Error Code: -1"
   ✓ Check server is running: node server.js
   ✓ Check serverIP is correct: run ipconfig
   ✓ Check server port is 8080
   ✓ Restart server and ESP32

❌ No data in Serial Monitor
   ✓ Check baud rate = 9600
   ✓ Check COM port is correct
   ✓ Try restarting Arduino IDE

❌ "Connection failed" in dashboard
   ✓ Check server running: node server.js
   ✓ Check computer IP is correct
   ✓ Check firewall allows port 8080
   ✓ Both devices must be on same WiFi network

❌ Firewall blocking port 8080?
   - Allow Node.js through Windows Firewall:
   - Settings → Firewall & Network Protection
   - Allow an app through firewall
   - Find "Node.js" and check both boxes
*/

// =====================================================
// QUICK REFERENCE
// =====================================================
/*
UPDATE FREQUENCY: 3 seconds
DATA FORMAT: TEMP:37.2,HUMID:65,OXYGEN:96
SERVER ENDPOINT: http://192.168.1.100:8080/sensor?temp=37.2&humid=65&oxygen=96
BAUD RATE: 9600

Debug messages:
  ✓ = Success
  ✗ = Error
  ⚠️  = Warning
  📊 = Data
  📡 = Network
  🔌 = Connection
*/

// =====================================================
// VERSION INFO
// Version: 1.0 | Date: 2026-06-23
// =====================================================
