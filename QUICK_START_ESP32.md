# 🚀 Quick Start - ESP32 USB Connection

## What Was Just Added

✅ **script.js** - Functions to receive data from ESP32 via USB
✅ **index.html** - Connection buttons and status indicator
✅ **Full Guide** - Complete step-by-step instructions in ESP32_USB_GUIDE.md

---

## ⚡ 5-Minute Quick Start

### Step 1: Install Arduino IDE
Download from: https://www.arduino.cc/en/software

### Step 2: Add ESP32 Support
- Arduino IDE → File → Preferences
- Paste: `https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json`
- Tools → Boards Manager → Search "esp32" → Install

### Step 3: Copy This Code to Arduino IDE

```cpp
void setup() {
  Serial.begin(9600);
  Serial.println("ESP32 Started!");
}

void loop() {
  // Dummy sensor values (replace with real sensors)
  float temp = 36.8 + (random(-5, 5) / 10.0);
  int humid = 60 + random(-10, 10);
  int oxygen = 97 + random(-2, 2);
  
  // Send in this exact format
  Serial.print("TEMP:");
  Serial.print(temp, 1);
  Serial.print(",HUMID:");
  Serial.print(humid);
  Serial.print(",OXYGEN:");
  Serial.println(oxygen);
  
  delay(2000);
}
```

### Step 4: Configure Arduino IDE
- Tools → Board → Select "ESP32 Dev Module"
- Tools → Port → Select your COM port (COM3, COM4, etc.)

### Step 5: Upload Code
- Click the Upload button (arrow icon)
- Wait for "Upload Complete"

### Step 6: Test in Arduino
- Tools → Serial Monitor
- Set baud rate to 9600
- Should see: `TEMP:37.2,HUMID:65,OXYGEN:96`

### Step 7: Open Your Dashboard
- Open `index.html` in browser
- Login with: `WARMER` / `151`
- Go to Patient Monitor page

### Step 8: Connect to ESP32
- Click **🔌 Connect ESP32** button
- Select your COM port
- Status changes to: **🟢 ESP32 Connected**
- Watch values update in real-time!

---

## 📡 Data Format

Your ESP32 MUST send data in this exact format:
```
TEMP:37.2,HUMID:65,OXYGEN:96
```

**Breaking it down:**
- `TEMP:37.2` - Temperature (float with 1 decimal)
- `HUMID:65` - Humidity (integer percentage)
- `OXYGEN:96` - Oxygen rate (integer percentage)

---

## 🧪 Test Without Sensors

The dummy code above works WITHOUT any sensors:
- Generates random values in realistic ranges
- Sends them every 2 seconds
- Perfect for testing the system

---

## 📍 Real Sensor (DHT22) - Later

Come back to this after testing dummy data:

```cpp
#include "DHT.h"
#define DHTPIN 4
#define DHTTYPE DHT22
DHT dht(DHTPIN, DHTTYPE);

void setup() {
  Serial.begin(9600);
  dht.begin();
}

void loop() {
  float temp = dht.readTemperature();
  float humid = dht.readHumidity();
  int oxygen = 97;
  
  Serial.print("TEMP:");
  Serial.print(temp, 1);
  Serial.print(",HUMID:");
  Serial.print((int)humid);
  Serial.print(",OXYGEN:");
  Serial.println(oxygen);
  
  delay(2000);
}
```

---

## 🎯 Full Detailed Guide

For **complete step-by-step with images and troubleshooting**, open:
📄 **[ESP32_USB_GUIDE.md](ESP32_USB_GUIDE.md)**

---

## ✅ Checklist

- [ ] Arduino IDE installed
- [ ] USB cable connected to ESP32
- [ ] Dummy code uploaded to ESP32
- [ ] Serial Monitor shows data
- [ ] Dashboard open and logged in
- [ ] Clicked "Connect ESP32"
- [ ] Selected COM port
- [ ] Status shows 🟢 Connected
- [ ] Temperature/Humidity/Oxygen updating

---

## 🎉 That's It!

Your system now:
- ✅ Receives sensor data from ESP32
- ✅ Updates dashboard in real-time
- ✅ Shows default values if disconnected
- ✅ Works with dummy or real sensors
- ✅ No WiFi needed (USB only)

---

## ❓ Troubleshooting

| Problem | Solution |
|---------|----------|
| No COM port in Arduino | Try different USB port, restart Intel IDE |
| Upload fails | Check board is "ESP32 Dev Module" |
| Serial Monitor empty | Check baud rate is 9600 |
| Browser won't connect | Use Chrome/Edge, not Firefox |
| Values not updating | Check data format is exactly correct |

---

## 📞 Need Help?

1. Check **Serial Monitor** - Does it show data?
2. Check **Browser Console** (F12) - Any JavaScript errors?
3. Check **Dashboard buttons** - Are they visible?
4. Read **ESP32_USB_GUIDE.md** - Full detailed troubleshooting

---

**Ready? Start with Step 1 above!** → Arduino IDE → Dummy Code → Upload → Test

