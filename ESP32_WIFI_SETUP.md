# 🌐 ESP32 WiFi Connection Guide (Powered by USB)

## Setup Overview
**Power**: USB cable (powered from computer)  
**Data**: WiFi to local network (wireless)

---

## 📋 What You Need

### Hardware:
- ✅ **ESP32 DevKit**
- ✅ **USB-C or Micro-USB cable** (for power only)
- ✅ **DHT22 or DHT11 sensor** (optional - can use dummy data)
- ✅ **WiFi Router** (existing home/office network)

### Software:
- ✅ **Arduino IDE** (free download)
- ✅ **Your HTML dashboard** (already ready!)

---

## 🔧 Step 1: Find Your Computer's IP Address

### Windows:
1. Open Command Prompt (Win + R, type `cmd`)
2. Type: `ipconfig`
3. Look for **IPv4 Address** under your WiFi adapter
4. Note it down (usually looks like: `192.168.x.x`)

**Example:** `192.168.1.100`

---

## 🔧 Step 2: Install Arduino IDE & ESP32

### 2.1 Download Arduino IDE
- Go to: https://www.arduino.cc/en/software
- Download Windows Installer

### 2.2 Add ESP32 Support
- Arduino IDE → **File** → **Preferences**
- Paste in **"Additional Boards Manager URLs"**:
  ```
  https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
  ```
- Click **OK**
- Go to **Tools** → **Boards Manager**
- Search: `esp32`
- Click **Install**

### 2.3 Select Board
- **Tools** → **Board** → **ESP32 Arduino** → **ESP32 Dev Module**

---

## 🔌 Step 3: Connect ESP32 via USB (for Power Only)

1. Plug USB cable into ESP32
2. Plug other end into computer USB port
3. Wait 5 seconds for driver install
4. Select port in **Tools** → **Port**

---

## 💻 Step 4: Copy & Upload This Code

Open **Arduino IDE** and copy this code:

```cpp
#include <WiFi.h>
#include <HTTPClient.h>
#include "DHT.h"

// ==================== CONFIGURATION ====================
const char* ssid = "YOUR_WIFI_SSID";           // Your WiFi name
const char* password = "YOUR_WIFI_PASSWORD";   // Your WiFi password

const char* serverIP = "192.168.1.100";        // Your computer's IP (from Step 1)
const int serverPort = 8080;                    // Port number (keep as is)

// Sensor setup (DHT22 on GPIO 4)
#define DHTPIN 4
#define DHTTYPE DHT22
DHT dht(DHTPIN, DHTTYPE);

// ==================== SETUP ====================
void setup() {
  Serial.begin(9600);
  delay(1000);
  
  Serial.println("\n\n=== ESP32 WiFi Sensor System ===");
  
  // Initialize DHT sensor
  dht.begin();
  Serial.println("✓ DHT sensor initialized");
  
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
    Serial.print("IP Address: ");
    Serial.println(WiFi.localIP());
    Serial.print("Server: ");
    Serial.print(serverIP);
    Serial.print(":");
    Serial.println(serverPort);
  } else {
    Serial.println("\n✗ WiFi Connection Failed!");
  }
}

// ==================== MAIN LOOP ====================
void loop() {
  // Read sensor values every 3 seconds
  delay(3000);
  
  // Read temperature
  float temperature = dht.readTemperature();
  
  // Read humidity
  float humidity = dht.readHumidity();
  
  // Dummy oxygen value (replace with real sensor)
  int oxygen = 97 + random(-2, 2);
  
  // Check if readings are valid
  if (isnan(temperature) || isnan(humidity)) {
    Serial.println("⚠️ Failed to read DHT sensor!");
    // Use dummy values
    temperature = 36.8 + (random(-5, 5) / 10.0);
    humidity = 60 + random(-10, 10);
  }
  
  // Print to Serial Monitor
  Serial.print("📊 Temp: ");
  Serial.print(temperature, 1);
  Serial.print("°C | Humid: ");
  Serial.print(humidity, 1);
  Serial.print("% | Oxygen: ");
  Serial.print(oxygen);
  Serial.println("%");
  
  // Send to dashboard via WiFi
  sendSensorData(temperature, humidity, oxygen);
}

// ==================== SEND DATA FUNCTION ====================
void sendSensorData(float temp, float humid, int oxygen) {
  
  // Only try to send if WiFi is connected
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    
    // Build the URL
    String url = "http://";
    url += serverIP;
    url += ":";
    url += serverPort;
    url += "/sensor?temp=";
    url += String(temp, 1);
    url += "&humid=";
    url += String(humid, 1);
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
  } else {
    Serial.println("⚠️ WiFi Not Connected - Data not sent");
  }
}
```

### 4.1 Configure Your WiFi
**Replace these lines with your WiFi details:**
```cpp
const char* ssid = "YOUR_WIFI_SSID";           // Your WiFi name
const char* password = "YOUR_WIFI_PASSWORD";   // Your WiFi password
const char* serverIP = "192.168.1.100";        // Your computer's IP
```

---

## 📤 Step 5: Upload to ESP32

1. Click **Upload** button (arrow icon)
2. Wait for "Upload Complete"
3. Go to **Tools** → **Serial Monitor** (optional - to see debug messages)
4. Set baud rate to **9600**
5. Should see:
   ```
   ✓ WiFi Connected!
   IP Address: 192.168.x.x
   📊 Temp: 37.2°C | Humid: 65% | Oxygen: 96%
   ```

---

## 🌐 Step 6: Open Your Dashboard

1. Open **index.html** in your browser
2. Login: `WARMER` / `151`
3. Go to **Patient Monitor** page

---

## 📡 Step 7: Connect WiFi

### Option A: Using Connection Button (Recommended)
1. Click **"🌐 Connect WiFi"** button on dashboard
2. Enter your computer's IP: `192.168.1.100`
3. Click **Connect**
4. Status changes to: **🟢 WiFi Connected**
5. Watch values update automatically!

### Option B: Auto-Connect
The dashboard also listens for automatic WiFi connections on:
- **Port**: 8080
- **Endpoint**: `/sensor`
- **Data Format**: `?temp=37.2&humid=65&oxygen=96`

---

## ✅ Testing Checklist

- [ ] WiFi credentials entered correctly
- [ ] Computer IP address is correct
- [ ] ESP32 shows "WiFi Connected" in Serial Monitor
- [ ] Dashboard shows "🟢 WiFi Connected"
- [ ] Sensor values update every 3 seconds
- [ ] Real sensor data displays (or dummy values)

---

## 🔧 Troubleshooting

### ❌ ESP32 won't connect to WiFi
- Check WiFi SSID and password (case-sensitive!)
- Make sure 2.4GHz band is enabled (ESP32 doesn't support 5GHz)
- Restart ESP32 and try again

### ❌ Dashboard can't find server
- Verify computer IP is correct (`ipconfig` in Command Prompt)
- Make sure firewall allows port 8080
- ESP32 and computer must be on same WiFi network

### ❌ Values not updating
- Check Serial Monitor on Arduino IDE (should show data every 3 seconds)
- Make sure sensor is connected properly to GPIO 4
- If using dummy values, they should still display

---

## 📊 Sensor Pinout (ESP32)

```
DHT Sensor:
- VCC (Power) → 3.3V (ESP32 pin 3)
- GND → GND (ESP32 pin GND)
- DATA → GPIO 4 (ESP32 pin D4)

USB Power:
- USB to Computer
```

---

## 💡 Tips

✅ **USB provides power** - no need for batteries
✅ **WiFi sends data** - no cable length limits
✅ **Auto-update** - dashboard refreshes every 3 seconds
✅ **Multiple devices** - different dashboard instances can connect
✅ **Real sensors** - works with DHT22/DHT11, can add more sensors

Enjoy your real-time baby monitoring! 👶
