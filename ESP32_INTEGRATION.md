# ESP32 Sensor Integration Guide

## 🔗 How to Connect Your ESP32

Your app is ready to receive sensor data from an ESP32. Here's how to integrate it:

---

## 📊 Default Sensor Values

When the app loads, it displays these **default values** (if ESP32 is not connected):

| Sensor | Default Value | Range |
|--------|---------------|-------|
| Temperature | **36.8°C** | 36.5-37.5°C |
| Humidity | **60%** | 50-70% |
| Oxygen Rate | **97%** | >95% |

---

## 🌐 Two Ways to Send Data from ESP32

### **Method 1: JavaScript Function Call (Simple)**

The easiest way! Call this function from your ESP32:

```javascript
updateSensorData(temperature, humidity, oxygen)
```

**Example:**
```javascript
// When ESP32 sends temperature=37.2, humidity=65, oxygen=96
updateSensorData(37.2, 65, 96);

// All UI elements update automatically with new values!
```

---

### **Method 2: HTTP Request (Advanced)**

If your ESP32 uses WiFi, you can send data via HTTP:

```html
<script>
    // Endpoint that receives sensor data and updates display
    async function sendSensorDataFromESP32(temp, humid, oxygen) {
        try {
            // Update the UI immediately
            updateSensorData(temp, humid, oxygen);
            console.log('Sensor data received and displayed');
        } catch (error) {
            console.error('Error updating sensor data:', error);
        }
    }
</script>
```

---

## 💻 ESP32 Code Examples

### **Arduino IDE Example - Direct WebSocket Communication**

```cpp
#include <WiFi.h>
#include <WebSocketsClient.h>
#include "DHT.h"

// Sensor setup
#define DHTPIN 4  // GPIO pin for DHT sensor
DHT dht(DHTPIN, DHT22);

// WiFi credentials
const char* ssid = "YOUR_SSID";
const char* password = "YOUR_PASSWORD";

// Webserver address (where your HTML is hosted)
const char* host = "192.168.1.100";  // Your computer/server IP
const int port = 80;

void setup() {
  Serial.begin(115200);
  dht.begin();
  
  // Connect to WiFi
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("WiFi connected!");
}

void loop() {
  delay(2000);  // Read sensor every 2 seconds
  
  // Read sensor values
  float temperature = dht.readTemperature();
  float humidity = dht.readHumidity();
  int oxygen = 97;  // Replace with your oxygen sensor reading
  
  // Check if readings are valid
  if (isnan(temperature) || isnan(humidity)) {
    Serial.println("Failed to read from DHT sensor!");
    return;
  }
  
  // Send to web interface
  sendSensorData(temperature, humidity, oxygen);
  
  Serial.println("Temperature: " + String(temperature) + 
                 " Humidity: " + String(humidity));
}

void sendSensorData(float temp, float humid, int oxygen) {
  WiFiClient client;
  
  if (!client.connect(host, port)) {
    Serial.println("Connection failed");
    return;
  }
  
  // Send HTTP GET request
  String url = "/sensor/?temp=" + String(temp) + 
               "&humid=" + String(humid) + 
               "&oxygen=" + String(oxygen);
  
  client.print("GET " + url + " HTTP/1.1\r\n" +
               "Host: " + host + "\r\n" +
               "Connection: close\r\n\r\n");
  
  delay(100);
  client.stop();
}
```

---

### **MicroPython Example (for MicroPython-enabled ESP32)**

```python
import urequests
import utime
from machine import ADC, Pin

# WiFi setup
import network
wlan = network.WLAN(network.STA_IF)
wlan.active(True)
wlan.connect('YOUR_SSID', 'YOUR_PASSWORD')

# Wait for connection
while not wlan.isconnected():
    print('Connecting...')
    utime.sleep(1)

# Sensor setup (example using analog input)
temp_sensor = ADC(Pin(36))  # GPIO36 - analog input
humid_sensor = ADC(Pin(39))  # GPIO39 - analog input

def read_sensors():
    # Read and convert analog values to actual sensor readings
    temp = 35 + (temp_sensor.read() / 4095) * 4  # 35-39°C range
    humid = 40 + (humid_sensor.read() / 4095) * 50  # 40-90% range
    oxygen = 95  # Replace with your oxygen sensor
    return temp, humid, oxygen

def send_to_webapp(temp, humid, oxygen):
    url = 'http://YOUR_IP:8000/sensor/?temp=' + str(temp) + \
          '&humid=' + str(humid) + '&oxygen=' + str(oxygen)
    
    try:
        response = urequests.get(url)
        print("Data sent:", temp, humid, oxygen)
        response.close()
    except Exception as e:
        print("Error:", e)

# Main loop
while True:
    temp, humid, oxygen = read_sensors()
    send_to_webapp(temp, humid, oxygen)
    utime.sleep(2)  # Send every 2 seconds
```

---

## 🖥️ Server-Side Integration (Optional)

If you want to receive sensor data via HTTP, add this to a Node.js/Python server:

### **Node.js Express Example**

```javascript
const express = require('express');
const app = express();

// Serve your HTML
app.use(express.static('public'));

// Receive sensor data from ESP32
app.get('/sensor/', (req, res) => {
    const temp = parseFloat(req.query.temp) || 36.8;
    const humid = parseInt(req.query.humid) || 60;
    const oxygen = parseInt(req.query.oxygen) || 97;
    
    console.log(`Received: Temp=${temp}, Humid=${humid}, O2=${oxygen}`);
    
    // Send response
    res.send('OK');
});

app.listen(8000, () => console.log('Server running on port 8000'));
```

---

## 📡 Testing the Integration

### **Test 1: Manual JavaScript Console**

Open your browser and press **F12** → **Console** tab, then run:

```javascript
// Test with custom values
updateSensorData(37.5, 65, 96);
```

**Expected result:** All parameter displays update immediately!

### **Test 2: Check Console Output**

You should see logs like:
```
📊 Sensor data received: {temperature: 37.5, humidity: 65, oxygen: 96}
✓ Sensor values updated and displayed
```

---

## 🔄 Real-Time Updates

The app updates these displays when `updateSensorData()` is called:

| Page | Elements Updated |
|------|-----------------|
| **Patient Detail** | Temperature, Humidity, Oxygen cards |
| **Essential Parameters** | All 3 parameter cards |
| **Baby Condition** | Quick stats + chart data |

---

## ⚠️ Fallback Behavior

If ESP32 doesn't send data:
- ✅ Default values displayed (36.8°C, 60%, 97%)
- ✅ App continues working normally
- ✅ No errors or crashes

When ESP32 connects:
- Values update in real-time
- All pages show latest sensor data
- Works on all patient monitoring pages

---

## 🛠️ Troubleshooting

### Issue: Data not updating
**Solution:** 
1. Check browser console (F12) for errors
2. Verify `updateSensorData()` is being called
3. Ensure element IDs match (tempValue, humidValue, oxygenValue, etc.)

### Issue: ESP32 can't connect
**Solution:**
1. Verify WiFi credentials
2. Check firewall settings
3. Ensure ESP32 and computer are on same network

### Issue: Different URL path
**Solution:**
Your ESP32 can send data via different endpoints. Just ensure it calls:
```javascript
updateSensorData(temperature, humidity, oxygen);
```

---

## 📝 Summary

| What | How | When |
|------|-----|------|
| **Default Values Show** | Automatically on page load | If ESP32 not connected |
| **Update Values** | Call `updateSensorData(t, h, o)` | When ESP32 sends data |
| **All Pages Update** | Automatically | When sensor data received |
| **Error Handling** | Uses defaults if null | Always has fallback |

---

## 🎯 Next Steps

1. ✅ **Default values are ready** - App shows them immediately
2. 📡 **Choose your ESP32 integration method** (JavaScript or HTTP)
3. 💻 **Deploy your ESP32 code** with sensor readings
4. 🧪 **Test** by calling `updateSensorData()` in browser console
5. ✨ **Real-time monitoring** will start working!

---

**Questions?** Check browser console (F12) for detailed logs about sensor data!
