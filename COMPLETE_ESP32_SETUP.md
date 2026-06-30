# 🚀 ESP32 Complete Setup Guide - USB + WiFi (Updated)

## Overview

Your ESP32 now supports **both USB and WiFi connections**! Choose what works best for you.

| Feature | USB | WiFi |
|---------|-----|------|
| **Power** | USB cable | USB cable |
| **Data** | Serial via USB | WiFi network |
| **Setup** | Simple | Moderate |
| **Range** | Limited by cable | WiFi range (~50m) |
| **Best For** | Testing/Debugging | Production use |

---

## ⚡ Quick Start (5 minutes)

### Option A: USB Connection (Fastest)
```
USB Cable → ESP32 → Serial to Browser
```
1. Install Arduino IDE: https://www.arduino.cc/en/software
2. Add ESP32 support (see Step 1 below)
3. Upload USB code to ESP32
4. Open `index.html` in browser
5. Click **🔌 Connect ESP32 (USB)**
6. Done! Data updates every second

### Option B: WiFi Connection (Recommended)
```
USB Power → ESP32 → WiFi Router → Browser
```
1. Install Node.js: https://nodejs.org (LTS)
2. In project folder, run: `node server.js`
3. Copy WiFi code to Arduino IDE
4. Configure WiFi SSID/password
5. Upload to ESP32
6. Open `index.html` in browser
7. Click **🌐 Connect WiFi**
8. Enter your computer IP
9. Done! Data updates every 3 seconds

---

## 🔧 Step 1: Install Arduino IDE & ESP32

### 1.1 Download Arduino IDE
- Go to: https://www.arduino.cc/en/software
- Download **Windows Installer**
- Install with default settings

### 1.2 Add ESP32 Board Support
1. Open Arduino IDE
2. **File** → **Preferences**
3. Find: **"Additional Boards Manager URLs"**
4. Paste: `https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json`
5. Click **OK**

### 1.3 Install ESP32
1. **Tools** → **Board** → **Boards Manager**
2. Search: `esp32`
3. Find "esp32 by Espressif Systems"
4. Click **Install** (wait 2-3 minutes)
5. Close Boards Manager

### 1.4 Select Board
1. **Tools** → **Board** → **ESP32 Arduino**
2. Select: **ESP32 Dev Module**
3. **Tools** → **Port** → Select your COM port

---

## 🔌 Step 2: Option A - USB Connection

### 2.1 Arduino Code for USB
Copy and paste this into Arduino IDE:

```cpp
// =====================================================
// ESP32 USB Serial - Real-time Sensor Data
// =====================================================

void setup() {
  Serial.begin(9600);
  delay(1000);
  Serial.println("\n✓ ESP32 USB Serial Ready!");
}

void loop() {
  // Generate sensor readings (replace with real sensors)
  float temp = 36.8 + (random(-10, 10) / 10.0);
  int humid = 60 + random(-15, 15);
  int oxygen = 97 + random(-3, 3);
  
  // Send in format: TEMP:37.2,HUMID:65,OXYGEN:96
  Serial.print("TEMP:");
  Serial.print(temp, 1);
  Serial.print(",HUMID:");
  Serial.print(humid);
  Serial.print(",OXYGEN:");
  Serial.println(oxygen);
  
  delay(1000); // Update every second
}
```

### 2.2 Upload & Test
1. Click **Upload** button (arrow)
2. Wait for "Upload complete"
3. Go to **Tools** → **Serial Monitor**
4. Set baud to **9600**
5. Should see: `TEMP:37.2,HUMID:65,OXYGEN:96`

---

## 🌐 Step 3: Option B - WiFi Connection

### 3.1 Start the Local Server

#### Windows (PowerShell):
```powershell
# Navigate to your project folder
cd "C:\Users\GANESHRAM\Desktop\AI NXTW"

# Start the server
node server.js
```

Should show:
```
╔════════════════════════════════════════╗
║  ESP32 WiFi Sensor Server               ║
║  Running on http://localhost:8080       ║
╚════════════════════════════════════════╝
```

### 3.2 Find Your Computer's IP

**Command Prompt:**
```
ipconfig
```

Look for **IPv4 Address** under your WiFi adapter. Example: `192.168.1.100`

### 3.3 Arduino Code for WiFi

Copy and paste this into Arduino IDE:

```cpp
#include <WiFi.h>
#include <HTTPClient.h>

// ==================== CONFIGURATION ====================
const char* ssid = "YOUR_WIFI_NAME";           // Change this!
const char* password = "YOUR_WIFI_PASSWORD";   // Change this!
const char* serverIP = "192.168.1.100";        // Your computer IP
const int serverPort = 8080;

// ==================== SETUP ====================
void setup() {
  Serial.begin(9600);
  delay(1000);
  
  Serial.println("\n\n=== ESP32 WiFi Sensor System ===");
  
  // Connect to WiFi
  Serial.print("🔌 Connecting to WiFi: ");
  Serial.println(ssid);
  
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✓ WiFi Connected!");
    Serial.print("IP: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\n✗ WiFi Failed!");
  }
}

// ==================== MAIN LOOP ====================
void loop() {
  delay(3000);
  
  // Generate sensor readings (replace with real sensors)
  float temp = 36.8 + (random(-10, 10) / 10.0);
  int humid = 60 + random(-15, 15);
  int oxygen = 97 + random(-3, 3);
  
  Serial.print("📊 Temp: ");
  Serial.print(temp, 1);
  Serial.print("°C | Humid: ");
  Serial.print(humid);
  Serial.print("% | Oxygen: ");
  Serial.println(oxygen);
  
  sendSensorData(temp, humid, oxygen);
}

// ==================== SEND DATA ====================
void sendSensorData(float temp, float humid, int oxygen) {
  
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    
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
    
    http.begin(url);
    int httpCode = http.GET();
    
    if (httpCode > 0) {
      Serial.print("✓ Response: ");
      Serial.println(httpCode);
    } else {
      Serial.print("✗ Error: ");
      Serial.println(httpCode);
    }
    
    http.end();
  }
}
```

### 3.4 Configure WiFi
Replace these lines with YOUR details:
```cpp
const char* ssid = "YOUR_WIFI_NAME";           // Your WiFi network name
const char* password = "YOUR_WIFI_PASSWORD";   // Your WiFi password
const char* serverIP = "192.168.1.100";        // Your computer IP (from step 3.2)
```

### 3.5 Upload to ESP32
1. Click **Upload**
2. Wait for "Upload complete"
3. Go to **Tools** → **Serial Monitor**
4. Set baud to **9600**
5. Should show:
   ```
   ✓ WiFi Connected!
   IP: 192.168.x.x
   📡 Sending: http://192.168.1.100:8080/sensor?temp=37.2&humid=65...
   ✓ Response: 200
   ```

---

## 📊 Step 4: Use the Dashboard

### 4.1 Open Dashboard
1. Open `index.html` in your web browser
2. Login: `WARMER` / `151`
3. Go to **Patient Monitor** page

### 4.2 Connect ESP32

#### USB Method:
1. Click **🔌 Connect ESP32 (USB)**
2. Select your COM port
3. Status: **🔌 ESP32 Connected (USB)**
4. Watch values update!

#### WiFi Method:
1. Server must be running (`node server.js`)
2. Click **🌐 Connect WiFi**
3. Enter your computer's IP: `192.168.1.100`
4. Click **Connect**
5. Status: **🌐 ESP32 Connected (WiFi)**
6. Watch values update!

---

## 🔧 Adding Real Sensors

### DHT22 Temperature & Humidity

**Install library:**
1. **Sketch** → **Include Library** → **Manage Libraries**
2. Search: `DHT`
3. Install "DHT sensor library by Adafruit"

**Code example:**
```cpp
#include "DHT.h"

#define DHTPIN 4      // GPIO 4
#define DHTTYPE DHT22
DHT dht(DHTPIN, DHTTYPE);

void setup() {
  dht.begin();
}

void loop() {
  float temp = dht.readTemperature();
  float humid = dht.readHumidity();
  
  if (isnan(temp) || isnan(humid)) {
    Serial.println("DHT read failed!");
  } else {
    // Send temp and humid to dashboard
  }
}
```

**Wiring:**
```
DHT22 Pin | ESP32 Pin
   VCC   |   3.3V
   GND   |   GND
  DATA   |   GPIO 4
```

### Oxygen Sensor (Pulse Oximeter)
- For real medical-grade pulse oximetry, consider MAX30102 sensor
- More complex calibration required
- For demo: use random values in 95-99% range

---

## ✅ Troubleshooting

### ❌ USB Connection Issues
- **No COM port appears**: Try different USB port or restart Arduino IDE
- **"Port not found"**: Check Device Manager for "USB Serial Device"
- **Garbled data**: Make sure baud rate is 9600

### ❌ WiFi Connection Issues
- **Won't connect to WiFi**: Check SSID/password (case-sensitive!)
- **Server not found**: Make sure `node server.js` is running
- **Wrong IP address**: Run `ipconfig` in Command Prompt to verify
- **Firewall blocking**: Allow Node.js through Windows Firewall

### ❌ Dashboard Not Showing Data
- **USB**: Check Serial Monitor shows data, then reload browser
- **WiFi**: Check server.js shows "Data stored", then reload browser

---

## 📡 Dashboard Status Indicators

| Indicator | Meaning |
|-----------|---------|
| 🔌 USB | Connected via serial USB |
| 🌐 WiFi | Connected via WiFi network |
| 🔴 Disconnected | No ESP32 connection |
| 37.2°C | Live temperature reading |
| 60% | Live humidity reading |
| 97% | Live oxygen saturation |

---

## 🎯 Next Steps

1. ✅ Choose USB or WiFi method
2. ✅ Upload code to ESP32
3. ✅ Start server (WiFi only): `node server.js`
4. ✅ Open dashboard and connect
5. ✅ Watch real-time data display
6. ✅ Add real sensors (DHT22, Pulse Ox)
7. ✅ Customize alerts and reports

---

## 📞 Support

- **Arduino Issues**: Check https://www.arduino.cc/en/Guide
- **ESP32 Issues**: Check https://github.com/espressif/arduino-esp32/issues
- **DHT Sensor**: Check Adafruit DHT library documentation
- **Node.js**: Check https://nodejs.org/en/docs/

Enjoy your smart baby warmer system! 👶🌟
