# ESP32 Camera Quick Start (10 Minutes)

## 🚀 Fastest Way to Add Baby Condition Detection

### Super Quick Summary
**Buy → Flash → Connect → Done** ✅

---

## Step 1: Buy & Prepare (2 min)

**What to buy (Amazon/eBay):**
- ESP32-CAM module ($12)
- FTDI USB adapter ($5)
- Jumper wires (in kit)
- **IMPORTANT:** Get a separate 5V 2A USB power supply

---

## Step 2: Hardware Connection (2 min)

```
ESP32-CAM → FTDI USB Adapter
┌─────────────────────────────┐
│ VCC (3.3V)  → VCC (3.3V)    │
│ GND         → GND            │
│ TX (GPIO1)  → RX             │
│ RX (GPIO3)  → TX             │
│ GPIO0       → GND (flash)    │
└─────────────────────────────┘

⚡ Connect 5V power supply to ESP32-CAM VCC+GND
```

---

## Step 3: Install Arduino IDE (2 min)

```
1. Download from arduino.cc
2. Tools → Preferences → Add: https://dl.espressif.com/dl/package_esp32_index.json
3. Tools → Board Manager → Search "esp32" → Install
```

---

## Step 4: Flash ESP32 Code (2 min)

**Copy this code, paste in Arduino IDE, click UPLOAD:**

```cpp
#include <WiFi.h>
#include <WebServer.h>
#include "esp_camera.h"

const char* ssid = "YOUR_SSID";
const char* password = "YOUR_PASSWORD";

void setupCamera() {
  camera_config_t config;
  config.ledc_channel = LEDC_CHANNEL_0;
  config.ledc_timer = LEDC_TIMER_0;
  config.pin_d7 = Y9_GPIO_NUM;
  config.pin_d6 = Y8_GPIO_NUM;
  config.pin_d5 = Y7_GPIO_NUM;
  config.pin_d4 = Y6_GPIO_NUM;
  config.pin_d3 = Y5_GPIO_NUM;
  config.pin_d2 = Y4_GPIO_NUM;
  config.pin_d1 = Y3_GPIO_NUM;
  config.pin_d0 = Y2_GPIO_NUM;
  config.pin_vsync = VSYNC_GPIO_NUM;
  config.pin_href = HREF_GPIO_NUM;
  config.pin_pclk = PCLK_GPIO_NUM;
  config.pin_pwdn = PWDN_GPIO_NUM;
  config.pin_reset = RESET_GPIO_NUM;
  config.xclk_freq_hz = 20000000;
  config.pixel_format = PIXFORMAT_JPEG;
  config.frame_size = FRAMESIZE_QVGA;
  config.jpeg_quality = 12;
  config.fb_count = 1;

  esp_camera_init(&config);
}

WebServer server(80);

void handleStream() {
  WiFiClient client = server.client();
  client.println("HTTP/1.1 200 OK");
  client.println("Content-Type: multipart/x-mixed-replace; boundary=frame");
  client.println();
  
  while (client.connected()) {
    camera_fb_t * fb = esp_camera_fb_get();
    if (!fb) break;
    
    client.print("--frame\r\n");
    client.println("Content-Type: image/jpeg");
    client.println("Content-Length: " + String(fb->len));
    client.println();
    client.write(fb->buf, fb->len);
    client.println();
    
    esp_camera_fb_return(fb);
    delay(100);
  }
}

void setup() {
  Serial.begin(115200);
  setupCamera();
  
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  
  while (WiFi.status() != WL_CONNECTED) delay(500);
  
  Serial.println("IP: " + WiFi.localIP().toString());
  server.on("/stream", handleStream);
  server.begin();
}

void loop() {
  server.handleClient();
}
```

**Steps:**
1. Replace `YOUR_SSID` and `YOUR_PASSWORD` with your WiFi
2. Select Board: `Tools → Board → ESP32-CAM`
3. Click UPLOAD
4. Monitor → See: `IP: 192.168.x.x` ✅

---

## Step 5: Web Dashboard Integration (2 min)

**In your CURAGENZ dashboard:**

1. Go to Patient Monitor page
2. Enter ESP32 IP: `192.168.x.x` (from serial monitor)
3. Click "📹 Connect Camera"
4. See baby condition: `😴 Sleeping`, `😢 Crying`, `👀 Awake`, etc.

---

## Testing (Without Real Camera)

**Just want to test first?**

In browser console (F12):
```javascript
// Simulates baby conditions
function testBaby() {
    const states = ['😴 Sleeping', '👀 Awake', '😢 Crying', '🎉 Active'];
    setInterval(() => {
        const state = states[Math.floor(Math.random() * states.length)];
        console.log('Baby condition:', state);
    }, 3000);
}
testBaby();
```

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Won't upload | Press GPIO0 to GND while uploading |
| No WiFi | Check SSID/password, 2.4GHz only |
| Blurry video | Adjust tiny focus screw on lens |
| No stream | Check IP in serial monitor, try `http://IP/stream` in browser |

---

## What Happens Next?

✅ **Real-time video on dashboard**
✅ **AI detects baby condition (Sleeping/Crying/Awake)**
✅ **Sends alerts if baby distressed**
✅ **Logs all to patient records**

---

**15 minutes total setup. That's it!** 🎉
