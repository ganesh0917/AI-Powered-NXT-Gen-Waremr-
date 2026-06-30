# Complete ESP32 USB Serial Connection Guide (From Beginning)

## 🎯 Goal
Connect an ESP32 via **USB cable** and send sensor data (Temperature, Humidity, Oxygen) that displays in real-time on your dashboard.

---

## 📋 What You Need

### Hardware:
- ✅ **ESP32 DevKit** board
- ✅ **USB-C or Micro-USB cable** (depends on your ESP32 model)
- ✅ **DHT22 or DHT11 temperature/humidity sensor** (optional - can use dummy data)
- ✅ **Computer running Windows** (where your HTML file is)

### Software:
- ✅ **Arduino IDE** (free download)
- ✅ **ESP32 board support** (installed via Arduino)
- ✅ **Your HTML dashboard** (already set up!)

---

## 🔧 Step 1: Install Arduino IDE

### 1.1 Download
Go to: https://www.arduino.cc/en/software
Download the **Windows Installer** version

### 1.2 Install
- Run the installer
- Click "Install" for all components
- Takes 5-10 minutes
- Finish installation

### 1.3 Open Arduino IDE
- Launch Arduino IDE from Start Menu
- Go to **File** → **Preferences**

---

## 📦 Step 2: Add ESP32 Support

### 2.1 Add Board Manager URL
In **Preferences** window:
- Find: **"Additional Boards Manager URLs"** field
- Paste this URL:
  ```
  https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
  ```
- Click **OK**

### 2.2 Install ESP32
- Go to **Tools** → **Board** → **Boards Manager**
- Search: `esp32`
- Click on **"esp32 by Espressif Systems"**
- Click **Install** (takes 2-3 minutes)
- Wait for "INSTALLED" message
- Close Boards Manager

### 2.3 Select Your Board
- Go to **Tools** → **Board** → **ESP32 Arduino**
- Select: **"ESP32 Dev Module"** (or your specific board)

---

## 🔌 Step 3: Connect ESP32 via USB

### 3.1 Physical Connection
1. Plug USB cable into **ESP32**
2. Plug other end into **your computer USB port**
3. Wait 5 seconds for driver to install

### 3.2 Select COM Port
- Go to **Tools** → **Port**
- You should see: **"COM3"** or **"COM4"** (or higher)
- Click to select it
- If you don't see any port, restart Arduino IDE

### 3.3 Test Connection
- Go to **Tools** → **Get Board Info**
- Should show your ESP32 board details
- If success, you're connected! ✅

---

## 💻 Step 4: Simple Test Code (No Sensors)

First, let's test with **dummy data** (no real sensors needed):

### 4.1 Code to Copy-Paste

Open Arduino IDE and paste this code:

```cpp
// =====================================================
// ESP32 Sensor Data Sender (USB Serial - Test Version)
// =====================================================
// This code sends dummy temperature, humidity, oxygen data
// through USB to your web dashboard

// Pin definitions (only needed if using real sensors)
// #define DHTPIN 4  // GPIO4 for DHT sensor
// DHT dht(DHTPIN, DHT22);  // Uncomment if using DHT22

void setup() {
  // Start Serial communication at 9600 baud
  Serial.begin(9600);
  
  // Wait for Serial to be ready
  while (!Serial) {
    delay(10);
  }
  
  Serial.println("ESP32 Started! Sending sensor data...");
  delay(2000);
}

void loop() {
  // Generate dummy sensor values
  float temperature = 36.8 + (random(-5, 5) / 10.0);  // 36.3 to 37.3°C
  float humidity = 60 + random(-10, 10);              // 50 to 70%
  int oxygen = 97 + random(-2, 2);                    // 95 to 99%
  
  // Send data in format: TEMP:37.2,HUMID:65,OXYGEN:96
  String data = "TEMP:" + String(temperature, 1) + 
                ",HUMID:" + String(humidity) + 
                ",OXYGEN:" + String(oxygen);
  
  Serial.println(data);
  
  // Send every 2 seconds
  delay(2000);
}
```

### 4.2 Upload Code
1. Copy the code above
2. In Arduino IDE, select all (Ctrl+A) and delete
3. Paste the code
4. Click **Upload** (arrow button at top)
5. Wait for "Upload Complete" message

### 4.3 Check Serial Output
- Go to **Tools** → **Serial Monitor**
- Set baud rate to **9600** (bottom right)
- You should see:
  ```
  ESP32 Started! Sending sensor data...
  TEMP:37.2,HUMID:65,OXYGEN:96
  TEMP:36.9,HUMID:58,OXYGEN:97
  TEMP:37.1,HUMID:62,OXYGEN:95
  ```

✅ **If you see this data, your ESP32 is working!**

---

## 🌐 Step 5: Receive Data in Web Dashboard

Now we'll read this USB serial data and display it on your dashboard.

### 5.1 Create a Web Serial Handler

Add this code to the bottom of your **HTML file** (before closing `</body>`):

```html
<!-- ESP32 Serial Communication -->
<script>
    let port = null;
    let reader = null;
    
    // Request port selection
    async function connectESP32() {
        try {
            port = await navigator.serial.requestPort();
            await port.open({ baudRate: 9600 });
            
            const textDecoder = new TextDecoderStream();
            reader = port.readable.pipeThrough(textDecoder).getReader();
            
            console.log('✓ Connected to ESP32 via USB');
            document.getElementById('connectionStatus').textContent = '🟢 Connected';
            
            // Start reading data
            readSerialData();
        } catch (error) {
            console.error('Connection failed:', error);
            document.getElementById('connectionStatus').textContent = '🔴 Disconnected';
        }
    }
    
    // Read and parse serial data
    async function readSerialData() {
        try {
            while (true) {
                const { value, done } = await reader.read();
                if (done) break;
                
                // Parse incoming data
                const lines = value.split('\n');
                lines.forEach(line => {
                    if (line.includes('TEMP:')) {
                        parseAndUpdateSensorData(line);
                    }
                });
            }
        } catch (error) {
            console.error('Read error:', error);
        }
    }
    
    // Parse data: "TEMP:37.2,HUMID:65,OXYGEN:96"
    function parseAndUpdateSensorData(data) {
        try {
            const parts = data.split(',');
            const temp = parseFloat(parts[0].split(':')[1]);
            const humid = parseInt(parts[1].split(':')[1]);
            const oxygen = parseInt(parts[2].split(':')[1]);
            
            // Update dashboard with real sensor values
            updateSensorData(temp, humid, oxygen);
            
            console.log(`📊 Received: ${temp}°C, ${humid}%, ${oxygen}%`);
        } catch (error) {
            console.log('Parse error - data format may be different');
        }
    }
    
    // Connect button click handler
    document.addEventListener('DOMContentLoaded', function() {
        const connectBtn = document.getElementById('connectESP32Btn');
        if (connectBtn) {
            connectBtn.addEventListener('click', connectESP32);
        }
    });
</script>

<!-- Connection Status Display -->
<style>
    #connectionStatus {
        position: fixed;
        top: 10px;
        right: 10px;
        padding: 10px 15px;
        background: white;
        border-radius: 5px;
        font-weight: bold;
        z-index: 9999;
    }
    
    #connectESP32Btn {
        position: fixed;
        top: 60px;
        right: 10px;
        padding: 10px 15px;
        background: #007bff;
        color: white;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        z-index: 9999;
    }
    
    #connectESP32Btn:hover {
        background: #0056b3;
    }
</style>

<!-- Add these elements in your HTML body -->
<div id="connectionStatus">🔴 Disconnected</div>
<button id="connectESP32Btn">🔌 Connect ESP32</button>
```

### 5.2 Add HTML Button
Add this button near the top of your `<body>` tag:

```html
<div style="position: fixed; top: 10px; right: 10px; z-index: 9999;">
    <div id="connectionStatus" style="padding: 10px 15px; background: white; border-radius: 5px; font-weight: bold; margin-bottom: 10px;">
        🔴 Disconnected
    </div>
    <button id="connectESP32Btn" style="padding: 10px 15px; background: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer;">
        🔌 Connect ESP32
    </button>
</div>
```

---

## 🧪 Step 6: Test Everything Together

### 6.1 Start Your Dashboard
1. Open your `index.html` in browser
2. Login with: `WARMER` / `151`
3. Go to **Patient Monitor** page

### 6.2 Connect ESP32
1. Click **🔌 Connect ESP32** button
2. Browser will ask you to **"Select a port"**
3. Choose **COM3, COM4, etc.** (your ESP32)
4. Click **Connect**

### 6.3 Watch Data Flow
- Status changes to: **🟢 Connected**
- Parameters update in real-time:
  - 🌡️ Temperature
  - 💧 Humidity
  - O₂ Oxygen Rate

✅ **You're done! Real-time monitoring is working!**

---

## 📡 Step 7: Use Real Sensors (DHT22)

Once basic test works, add a **real temperature/humidity sensor**.

### 7.1 Install DHT Library
- Go to **Tools** → **Manage Libraries**
- Search: `DHT`
- Install: **"DHT sensor library by Adafruit"**
- Click Install

### 7.2 Wiring Diagram

```
DHT22 Sensor:
  Pin 1 (VCC)   → ESP32 3.3V
  Pin 2 (Data)  → ESP32 GPIO4
  Pin 3 (NC)    → Not connected
  Pin 4 (GND)   → ESP32 GND

ESP32:
  USB → Computer
```

### 7.3 Real Sensor Code

Replace your previous code with this:

```cpp
#include "DHT.h"

// Sensor setup
#define DHTPIN 4      // GPIO4
#define DHTTYPE DHT22 // DHT22 sensor
DHT dht(DHTPIN, DHTTYPE);

void setup() {
  Serial.begin(9600);
  
  // Initialize DHT sensor
  dht.begin();
  
  while (!Serial) {
    delay(10);
  }
  
  Serial.println("ESP32 Started with Real DHT22 Sensor!");
  delay(2000);
}

void loop() {
  // Read sensor values
  float temperature = dht.readTemperature();
  float humidity = dht.readHumidity();
  int oxygen = 97;  // You can connect an O2 sensor to a pin here
  
  // Check if readings are valid
  if (isnan(temperature) || isnan(humidity)) {
    Serial.println("Sensor read failed!");
    delay(2000);
    return;
  }
  
  // Send formatted data
  String data = "TEMP:" + String(temperature, 1) + 
                ",HUMID:" + String(humidity, 0) + 
                ",OXYGEN:" + String(oxygen);
  
  Serial.println(data);
  
  // Read every 2 seconds
  delay(2000);
}
```

### 7.4 Upload and Test
1. Copy code into Arduino IDE
2. Click **Upload**
3. Open **Serial Monitor** to verify
4. Open dashboard and click **Connect ESP32**
5. Watch real temperature/humidity values!

---

## 🐛 Troubleshooting

### Problem: "No port available"
**Solution:**
1. Check USB cable is connected
2. Try different USB port on computer
3. Restart Arduino IDE
4. In Arduino IDE → **Tools** → **Get Board Info** should work

### Problem: "Upload fails"
**Solution:**
1. Check board is: **ESP32 Dev Module**
2. Check port is selected (under Tools → Port)
3. Disconnect Arduino IDE Serial Monitor
4. Try Upload again

### Problem: "Data doesn't appear on dashboard"
**Solution:**
1. Check Serial Monitor shows data (step 6.3)
2. Click the **🔌 Connect ESP32** button again
3. Select correct COM port
4. Check browser console (F12) for JavaScript errors

### Problem: "Browser won't let me select port"
**Solution:**
- Chrome/Edge needs **HTTPS** for Serial API
- For testing: Use **localhost** (works fine)
- Ensure you're on the actual page, not file:// URL

---

## 📊 Data Flow Diagram

```
ESP32 (with DHT22)
    ↓
    └─→ Reads Temperature, Humidity
    └─→ Reads Oxygen (mock data)
    ↓
USB Cable (Serial @ 9600 baud)
    ↓
Your Computer
    ↓
Browser JavaScript (Web Serial API)
    ↓
Parses: "TEMP:37.2,HUMID:65,OXYGEN:96"
    ↓
Calls: updateSensorData(37.2, 65, 96)
    ↓
Dashboard Updates:
    ├─ Patient Monitor Page
    ├─ Baby Condition Page
    └─ Patient Detail Page
```

---

## ✅ Complete Checklist

- [ ] Arduino IDE installed
- [ ] ESP32 board support added
- [ ] Board selected: ESP32 Dev Module
- [ ] COM port selected
- [ ] Test code uploaded successfully
- [ ] Serial Monitor shows: `TEMP:37.2,HUMID:65,OXYGEN:96`
- [ ] Web Serial code added to HTML
- [ ] Connect button visible in dashboard
- [ ] Click Connect → Select COM port
- [ ] Status shows: 🟢 Connected
- [ ] Sensor values display and update
- [ ] DHT22 sensor wired (optional)
- [ ] Real sensor code uploaded
- [ ] Real temperature/humidity values display

---

## 🎓 What's Happening Behind Scenes

1. **ESP32 reads** sensors via GPIO pins
2. **Sends data** through USB as serial text
3. **Browser receives** the serial stream
4. **Parses the data** into numbers
5. **Updates variables**: `currentTemp`, `currentHumidity`, `currentOxygen`
6. **Refreshes displays** on all 3 pages
7. **Falls back** to defaults if no signal

---

## 📝 Key Commands

| What | How |
|------|-----|
| Upload Code | Click upload arrow (top left) |
| View Serial Output | Tools → Serial Monitor |
| Select Board | Tools → Board → ESP32 Dev Module |
| Select Port | Tools → Port → COM3/COM4 |
| Get Board Info | Tools → Get Board Info |

---

## 🚀 Next: Deploy & Scale

Once working with one ESP32:
1. Add **multiple sensors** (O2 sensor on analog pin)
2. Send **status and alerts** back to web
3. **Log data** to Firestore
4. Create **historical charts** from saved readings
5. Set **automatic alerts** if values are abnormal

---

## ❓ Questions?

1. **Does my ESP32 need WiFi?** → NO! USB cable is enough
2. **Do I need real sensors?** → NO! Dummy data works for testing
3. **Will it work offline?** → YES! No internet needed for Serial
4. **Can I add multiple sensors?** → YES! Use different GPIO pins

---

## 📞 Support Resources

- ESP32 Pinout: https://randomnerdtutorials.com/esp32-pinout-reference/
- DHT22 Datasheet: Search "DHT22 datasheet" online
- Arduino IDE Help: https://support.arduino.cc/
- Web Serial API: https://developer.mozilla.org/en-US/docs/Web/API/Serial

---

**🎉 You're ready! Start with Step 1 and follow each step carefully.**

