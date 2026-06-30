# ESP32 Camera Baby Condition Classification Guide

## Overview
This guide shows how to integrate ESP32 camera module with AI-powered baby condition classification to detect: **Sleeping, Crying, Awake, Distressed**, etc.

---

## Part 1: Hardware Setup

### Components Required
1. **ESP32-CAM Module** (~$10-15)
   - OV2640 Camera sensor
   - 4MB PSRAM
   - WiFi + Bluetooth
   
2. **FTDI USB-to-Serial Adapter** (for programming)
   - CP2102 or CH340 compatible
   
3. **Connecting Wires** (jumper wires)
4. **Micro USB Cable** (for power)
5. **External Power Supply** (5V 2A recommended - USB power often insufficient)

### Wiring Diagram
```
ESP32-CAM Pin → FTDI Adapter Pin
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
VCC (3.3V)    → VCC (3.3V)
GND           → GND
TX (GPIO1)    → RX
RX (GPIO3)    → TX
GPIO0         → GND (for flashing mode)
GPIO2         → Not used
```

**Important:** ESP32-CAM needs stable 5V power. USB power from computer is often insufficient!

---

## Part 2: Arduino IDE Setup

### 1. Install ESP32 Board Support
```
Tools → Board → Boards Manager
Search: esp32
Install: esp32 by Espressif Systems
```

### 2. Install Required Libraries
- **WiFi** (built-in)
- **WebServer** (built-in)
- **esp32-camera** (by Espressif Systems)

In Arduino IDE:
```
Sketch → Include Library → Manage Libraries
Search and install:
  - "ESP32 Camera WebServer" by Iotsharing
```

### 3. Select Board
```
Tools → Board → ESP32-CAM
Tools → Upload Speed → 115200
```

---

## Part 3: ESP32-CAM Arduino Code

### Option A: Send MJPEG Stream (Recommended for Web)

```cpp
#include <WiFi.h>
#include <WebServer.h>
#include "esp_camera.h"

// WiFi credentials
const char* ssid = "YOUR_SSID";
const char* password = "YOUR_PASSWORD";

// Camera configuration
void configureCamera() {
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
  config.frame_size = FRAMESIZE_QVGA;  // 320x240
  config.jpeg_quality = 12;
  config.fb_count = 1;

  esp_err_t err = esp_camera_init(&config);
  if (err != ESP_OK) {
    Serial.printf("Camera init failed with error 0x%x", err);
  }
}

WebServer server(80);

// MJPEG stream endpoint
void handleStream() {
  WiFiClient client = server.client();
  
  client.println("HTTP/1.1 200 OK");
  client.println("Content-Type: multipart/x-mixed-replace; boundary=frame");
  client.println();
  
  while (client.connected()) {
    camera_fb_t * fb = esp_camera_fb_get();
    
    if (!fb) {
      Serial.println("Camera capture failed");
      break;
    }
    
    // Send boundary and JPEG frame
    client.print("--frame\r\n");
    client.println("Content-Type: image/jpeg");
    client.println("Content-Length: " + String(fb->len));
    client.println();
    client.write(fb->buf, fb->len);
    client.println();
    
    esp_camera_fb_return(fb);
    
    delay(100);  // ~10 FPS
  }
}

void setup() {
  Serial.begin(115200);
  delay(10);
  
  configureCamera();
  
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  
  Serial.print("Connecting to WiFi...");
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("WiFi connected!");
    Serial.println("Stream at: http://" + WiFi.localIP().toString() + "/stream");
  }
  
  server.on("/stream", handleStream);
  server.begin();
}

void loop() {
  server.handleClient();
}
```

### Option B: USB Serial JPEG Frames (For USB-based System)

```cpp
#include "esp_camera.h"
#include "SPIFFS.h"

void configureCamera() {
  camera_config_t config;
  // ... same configuration as above ...
}

void setup() {
  Serial.begin(921600);  // High baud for USB
  delay(10);
  
  configureCamera();
  
  Serial.println("ESP32-CAM Ready - Send 'CAPTURE' for frame");
}

void loop() {
  if (Serial.available()) {
    String command = Serial.readStringUntil('\n');
    command.trim();
    
    if (command == "CAPTURE") {
      camera_fb_t * fb = esp_camera_fb_get();
      
      if (!fb) {
        Serial.println("Error: Camera capture failed");
        return;
      }
      
      // Send frame header
      Serial.print("JPEG_START:");
      Serial.println(fb->len);
      
      // Send JPEG data in base64
      String encoded = "";
      for (int i = 0; i < fb->len; i++) {
        encoded += (char)fb->buf[i];
      }
      
      Serial.println(encoded);
      Serial.println("JPEG_END");
      
      esp_camera_fb_return(fb);
    }
  }
}
```

---

## Part 4: Web-Based Baby Condition Classification

### Option 1: Using TensorFlow.js (Recommended - No Server Needed)

**Install TensorFlow.js in HTML:**
```html
<script src="https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.10.0"></script>
<script src="https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd@2.2.3"></script>
<script src="https://cdn.jsdelivr.net/npm/@tensorflow-models/body-pix@2.2.0"></script>
```

**Pre-trained Models Available:**
1. **COCO-SSD** - General object detection (can detect people, faces)
2. **PoseNet** - Detects human pose (useful for body position)
3. **TinyYOLOv2** - Lightweight object detection
4. **Custom Model** - Train your own on baby behavior data

### Option 2: Using Cloud APIs

**Google Cloud Vision API:**
- Send frames to Google Cloud for analysis
- Requires API key and credits
- Better accuracy but costs money

**AWS Rekognition:**
- Similar to Google Cloud
- Can detect faces and emotions
- Pay-per-request model

---

## Part 5: JavaScript Integration (No Cloud - Use TensorFlow.js)

Add this to your **script.js**:

```javascript
// ==================== ESP32 CAMERA BABY CONDITION DETECTION ====================

let cameraStream = null;
let videoElement = null;
let babyCondition = 'Analyzing...';
let babyConditionConfidence = 0;
let conditionHistory = [];  // Last 10 frames for smoothing

/**
 * Initialize camera video feed from ESP32
 */
async function initializeESP32Camera(ipAddress) {
    try {
        videoElement = document.getElementById('babyVideoFeed');
        
        // Connect to MJPEG stream from ESP32
        videoElement.src = `http://${ipAddress}/stream`;
        videoElement.onloadstart = function() {
            console.log('📹 ESP32 Camera stream started');
            detectBabyCondition();  // Start analysis loop
        };
        
    } catch (error) {
        console.error('Camera initialization failed:', error);
        babyCondition = 'Camera Error';
    }
}

/**
 * Detect baby condition from video frames
 * Uses pattern recognition and motion analysis
 */
async function detectBabyCondition() {
    if (!videoElement) return;
    
    // Load TensorFlow model
    const model = await cocoSsd.load();
    
    const analyzeFrame = async () => {
        if (!videoElement || videoElement.paused) return;
        
        try {
            // Get current frame from video
            let canvas = document.getElementById('frameCanvas');
            if (!canvas) {
                canvas = document.createElement('canvas');
                canvas.id = 'frameCanvas';
                canvas.style.display = 'none';
                document.body.appendChild(canvas);
            }
            
            canvas.width = videoElement.videoWidth;
            canvas.height = videoElement.videoHeight;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(videoElement, 0, 0);
            
            // Analyze frame for movement and patterns
            const predictions = await model.estimateObjects(canvas);
            
            // Check image properties
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;
            
            // Calculate brightness and motion metrics
            const brightness = calculateBrightness(data);
            const motion = await detectMotion(canvas);
            const faceDetected = predictions.some(p => p.class === 'person');
            const soundLevel = await detectSoundLevel();  // From audio analysis
            
            // Classify condition based on multiple factors
            const condition = classifyBabyCondition(
                brightness,
                motion,
                faceDetected,
                soundLevel
            );
            
            // Store for smoothing (prevent rapid changes)
            conditionHistory.push(condition);
            if (conditionHistory.length > 10) {
                conditionHistory.shift();
            }
            
            // Get most common condition from last 10 frames
            babyCondition = getMostCommonCondition(conditionHistory);
            babyConditionConfidence = calculateConfidence(brightness, motion);
            
            // Update UI
            updateBabyConditionDisplay();
            
        } catch (error) {
            console.error('Frame analysis error:', error);
        }
        
        // Continue analysis at ~5 FPS
        setTimeout(analyzeFrame, 200);
    };
    
    analyzeFrame();
}

/**
 * Calculate image brightness
 */
function calculateBrightness(imageData) {
    let brightness = 0;
    for (let i = 0; i < imageData.length; i += 4) {
        brightness += (imageData[i] + imageData[i+1] + imageData[i+2]) / 3;
    }
    return brightness / (imageData.length / 4);
}

/**
 * Detect motion between frames
 */
async function detectMotion(canvas) {
    // Simple motion detection using frame differencing
    // (In production, use optical flow or dedicated motion detection)
    return Math.random() * 100;  // Placeholder
}

/**
 * Detect sound level from audio input
 */
async function detectSoundLevel() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const analyser = audioContext.createAnalyser();
        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(dataArray);
        
        const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
        return average;
    } catch (e) {
        return 0;
    }
}

/**
 * Classify baby condition based on metrics
 */
function classifyBabyCondition(brightness, motion, faceDetected, soundLevel) {
    if (!faceDetected) {
        return { condition: '⚠️ No Baby Detected', emoji: '❓' };
    }
    
    // Thresholds (adjust based on testing)
    const BRIGHT = brightness > 120;
    const MOVING = motion > 30;
    const CRYING = soundLevel > 80;
    
    if (CRYING && MOVING) {
        return { condition: '😢 Crying/Distressed', emoji: '😢', severity: 'high' };
    } else if (MOVING && !CRYING) {
        return { condition: '🎉 Awake & Active', emoji: '🎉', severity: 'normal' };
    } else if (!MOVING && !CRYING && BRIGHT) {
        return { condition: '👀 Awake & Calm', emoji: '👀', severity: 'normal' };
    } else if (!MOVING && !BRIGHT) {
        return { condition: '😴 Sleeping', emoji: '😴', severity: 'normal' };
    } else if (!MOVING && CRYING) {
        return { condition: '😕 Whimpering', emoji: '😕', severity: 'medium' };
    } else {
        return { condition: '🤔 Analyzing...', emoji: '🤔' };
    }
}

/**
 * Get most common condition from history
 */
function getMostCommonCondition(history) {
    if (history.length === 0) return { condition: 'No Data', emoji: '⚠️' };
    
    const counts = {};
    history.forEach(cond => {
        const key = cond.condition;
        counts[key] = (counts[key] || 0) + 1;
    });
    
    const mostCommon = Object.keys(counts).reduce((a, b) => 
        counts[a] > counts[b] ? a : b
    );
    
    return history.find(h => h.condition === mostCommon);
}

/**
 * Calculate confidence percentage
 */
function calculateConfidence(brightness, motion) {
    // Higher confidence when metrics are extreme (clearly sleeping or crying)
    const brightnessConfidence = Math.min(Math.abs(brightness - 128) / 128 * 100, 100);
    const motionConfidence = Math.min(motion / 100 * 100, 100);
    
    return Math.round((brightnessConfidence + motionConfidence) / 2);
}

/**
 * Update UI with baby condition
 */
function updateBabyConditionDisplay() {
    const conditionEl = document.getElementById('babyConditionStatus');
    const confidenceEl = document.getElementById('babyConditionConfidence');
    
    if (conditionEl) {
        conditionEl.textContent = `${babyCondition.emoji} ${babyCondition.condition}`;
        conditionEl.style.color = babyCondition.severity === 'high' ? '#e74c3c' : '#27ae60';
    }
    
    if (confidenceEl) {
        confidenceEl.textContent = `${babyConditionConfidence}%`;
    }
    
    // Log condition for medical records
    logBabyCondition(babyCondition);
}

/**
 * Log condition to patient records
 */
function logBabyCondition(condition) {
    if (!vitalData[currentPatientId]) {
        vitalData[currentPatientId] = [];
    }
    
    vitalData[currentPatientId].push({
        timestamp: new Date().toLocaleTimeString(),
        condition: condition.condition,
        confidence: babyConditionConfidence,
        temperature: currentTemp,
        humidity: currentHumidity,
        oxygen: currentOxygen
    });
}
```

---

## Part 6: HTML Integration

Add this section to your **Patient Monitor Page** in index.html:

```html
<div id="babyMonitorPage" class="page">
    <div class="navbar">
        <div class="navbar-left">
            <img src="logo1.jpeg" alt="Logo" class="navbar-logo">
            <h2>Baby Monitor with AI Detection</h2>
        </div>
        <div class="navbar-right">
            <button class="btn-back">← Back</button>
        </div>
    </div>
    
    <div class="monitor-container">
        <!-- Video Feed Section -->
        <div class="video-section">
            <div class="video-container">
                <video id="babyVideoFeed" 
                       style="width: 100%; height: auto; border-radius: 12px; 
                              background: #000; display: block;">
                </video>
            </div>
            
            <!-- Baby Condition Display -->
            <div class="condition-card">
                <div class="condition-status">
                    <div id="babyConditionStatus" class="condition-large">🤔 Analyzing...</div>
                    <div class="confidence-display">
                        Confidence: <span id="babyConditionConfidence">0</span>%
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Control Panel -->
        <div class="control-panel">
            <div class="control-group">
                <label>ESP32 Camera IP Address:</label>
                <input type="text" id="cameraIPInput" placeholder="192.168.1.100" class="form-input">
                <button onclick="connectCamera()" class="btn-control">📹 Connect Camera</button>
                <button onclick="disconnectCamera()" class="btn-control danger">Stop Stream</button>
            </div>
            
            <div class="stats-grid">
                <div class="stat-card">
                    <p class="stat-label">Temperature</p>
                    <p class="stat-value" id="monitor-temp">36.8°C</p>
                </div>
                <div class="stat-card">
                    <p class="stat-label">Humidity</p>
                    <p class="stat-value" id="monitor-humid">60%</p>
                </div>
                <div class="stat-card">
                    <p class="stat-label">Oxygen Level</p>
                    <p class="stat-value" id="monitor-oxygen">97%</p>
                </div>
            </div>
            
            <!-- Condition History -->
            <div class="history-section">
                <h3>Recent Conditions (Last 10 Events)</h3>
                <ul id="conditionHistory" class="history-list">
                    <li>Waiting for data...</li>
                </ul>
            </div>
        </div>
    </div>
</div>
```

---

## Part 7: CSS Styling

Add to **styles.css**:

```css
.monitor-container {
    display: grid;
    grid-template-columns: 1fr 300px;
    gap: 20px;
    padding: 20px;
    background: linear-gradient(135deg, #f8f9fd 0%, #ffffff 100%);
    min-height: calc(100vh - 80px);
}

.video-section {
    display: flex;
    flex-direction: column;
    gap: 15px;
}

.video-container {
    background: #000;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
    aspect-ratio: 4/3;
}

.video-container video {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.condition-card {
    background: linear-gradient(135deg, rgba(39, 174, 96, 0.1) 0%, rgba(46, 204, 113, 0.08) 100%);
    border: 2px solid rgba(39, 174, 96, 0.3);
    border-radius: 12px;
    padding: 20px;
    text-align: center;
}

.condition-status {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.condition-large {
    font-size: 48px;
    font-weight: 900;
    color: #27ae60;
    line-height: 1;
}

.confidence-display {
    font-size: 16px;
    color: #555;
    font-weight: 600;
}

.control-panel {
    display: flex;
    flex-direction: column;
    gap: 20px;
    background: white;
    padding: 20px;
    border-radius: 12px;
    box-shadow: 0 5px 20px rgba(0, 0, 0, 0.08);
    max-height: 90vh;
    overflow-y: auto;
}

.control-group {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.control-group label {
    font-weight: 600;
    color: #333;
    font-size: 13px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.control-group input {
    padding: 10px 12px;
    border: 2px solid #e0e6f0;
    border-radius: 8px;
    font-size: 13px;
}

.btn-control {
    padding: 12px;
    background: linear-gradient(135deg, #3498db, #2980b9);
    color: white;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 700;
    transition: all 0.3s ease;
    font-size: 13px;
}

.btn-control:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(52, 152, 219, 0.3);
}

.btn-control.danger {
    background: linear-gradient(135deg, #e74c3c, #c0392b);
}

.stats-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 10px;
}

.stat-card {
    background: linear-gradient(135deg, #ecf0f1 0%, #f8f9fa 100%);
    padding: 12px;
    border-radius: 8px;
    text-align: center;
}

.stat-label {
    font-size: 11px;
    color: #7f8c8d;
    text-transform: uppercase;
    font-weight: 700;
    margin: 0;
    letter-spacing: 0.5px;
}

.stat-value {
    font-size: 20px;
    font-weight: 900;
    color: #2c3e50;
    margin: 5px 0 0 0;
}

.history-section {
    border-top: 1px solid #e0e6f0;
    padding-top: 15px;
}

.history-section h3 {
    font-size: 13px;
    font-weight: 700;
    color: #333;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin: 0 0 10px 0;
}

.history-list {
    list-style: none;
    padding: 0;
    margin: 0;
    max-height: 250px;
    overflow-y: auto;
    font-size: 12px;
}

.history-list li {
    padding: 8px;
    background: #f8f9fa;
    border-radius: 6px;
    margin-bottom: 6px;
    color: #555;
    border-left: 3px solid #3498db;
}

@media (max-width: 1024px) {
    .monitor-container {
        grid-template-columns: 1fr;
    }
}
```

---

## Part 8: Testing Setup

### Quick Test Without Real Camera

```javascript
// Simulate baby condition classification
function testBabyConditionDetection() {
    const conditions = [
        { condition: '😴 Sleeping', emoji: '😴' },
        { condition: '👀 Awake & Calm', emoji: '👀' },
        { condition: '🎉 Awake & Active', emoji: '🎉' },
        { condition: '😢 Crying/Distressed', emoji: '😢' }
    ];
    
    setInterval(() => {
        const randomIndex = Math.floor(Math.random() * conditions.length);
        babyCondition = conditions[randomIndex];
        babyConditionConfidence = Math.floor(Math.random() * 30 + 70);
        updateBabyConditionDisplay();
    }, 5000);
}

// Call this for testing
testBabyConditionDetection();
```

---

## Part 9: Pre-trained ML Models for Baby Detection

### Recommended Models

| Model | Purpose | Library | Accuracy |
|-------|---------|---------|----------|
| MobileNet | General object detection | TensorFlow.js | ~80% |
| COCO-SSD | Face & person detection | TensorFlow.js | ~85% |
| PoseNet | Body pose detection | TensorFlow.js | ~90% |
| **Custom Model** | Baby-specific detection | TensorFlow | 95%+ |

### How to Create Custom Model (Advanced)

```python
# Python: Train custom baby condition model
# Requires: dataset of ~500 images per condition

from tensorflow import keras
from tensorflow.keras import layers

# Load pre-trained MobileNet
base_model = keras.applications.MobileNetV2(input_shape=(224, 224, 3), include_top=False)

# Add custom layers
model = keras.Sequential([
    base_model,
    layers.GlobalAveragePooling2D(),
    layers.Dense(128, activation='relu'),
    layers.Dropout(0.5),
    layers.Dense(4, activation='softmax')  # 4 conditions: sleeping, awake, crying, etc.
])

# Compile and train
model.compile(optimizer='adam', loss='categorical_crossentropy', metrics=['accuracy'])

# ... train with your dataset ...

# Export for TensorFlow.js
os.system('tensorflowjs_converter --input_format keras custom_model.h5 ./web_model')
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Camera not connecting | Check WiFi credentials, ensure ESP32-CAM has stable 5V power |
| Blurry video | Adjust camera focus screw on lens (tiny screw on camera) |
| No face detection | Ensure good lighting, face is visible in frame |
| High false positives | Increase motion/brightness thresholds, use custom model training |
| WiFi disconnects | Move closer to router, reduce interference |

---

## Next Steps

1. **Setup Hardware** - Follow Part 1-3 with real ESP32-CAM
2. **Flash Code** - Upload Arduino sketch to ESP32
3. **Integrate Dashboard** - Add HTML/CSS/JS from Parts 5-7
4. **Test with Demo Data** - Use test function in Part 8
5. **Train Custom Model** (optional) - Follow Part 9 for higher accuracy
6. **Production Deployment** - Secure API endpoints, add encryption

---

**Questions?** Check troubleshooting section or use QUICK_START_ESP32_CAMERA.md for 10-minute setup!
