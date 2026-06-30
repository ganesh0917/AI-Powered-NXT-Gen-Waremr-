// =====================================================
// ESP32 USB SERIAL CONNECTION - COMPLETE CODE
// Power: USB Cable | Data: Serial via USB
// Update Frequency: Every 1 second
// =====================================================

// No additional libraries needed for USB!

void setup() {
  // Initialize Serial communication at 9600 baud
  Serial.begin(9600);
  
  // Wait for serial to initialize
  delay(2000);
  
  // Print startup message
  Serial.println("\n\n╔════════════════════════════════════════╗");
  Serial.println("║   ESP32 USB SENSOR DATA SENDER         ║");
  Serial.println("║   Status: Ready                        ║");
  Serial.println("╚════════════════════════════════════════╝\n");
  
  Serial.println("📊 Sending sensor data every 1 second...");
  Serial.println("Expected format: TEMP:37.2,HUMID:65,OXYGEN:96\n");
}

void loop() {
  // Read sensor values (using dummy data - replace with real sensors)
  float temperature = getTemperature();
  int humidity = getHumidity();
  int oxygen = getOxygen();
  
  // Send data in exact format: TEMP:37.2,HUMID:65,OXYGEN:96
  Serial.print("TEMP:");
  Serial.print(temperature, 1);      // 1 decimal place
  Serial.print(",HUMID:");
  Serial.print(humidity);             // integer
  Serial.print(",OXYGEN:");
  Serial.println(oxygen);             // integer, newline at end
  
  // Update every 1 second
  delay(1000);
}

// =====================================================
// DUMMY SENSOR FUNCTIONS (Replace with real sensors)
// =====================================================

/**
 * Get temperature reading
 * Default range: 36.5-37.5°C (normal infant body temp)
 * 
 * TO USE REAL SENSOR:
 * #include "DHT.h"
 * #define DHTPIN 4
 * #define DHTTYPE DHT22
 * DHT dht(DHTPIN, DHTTYPE);
 * 
 * Then replace this function with:
 * float temp = dht.readTemperature();
 * if (!isnan(temp)) return temp;
 * return 36.8;
 */
float getTemperature() {
  // Generate random variation around 36.8°C
  float baseTemp = 36.8;
  float variation = (random(-10, 10) / 10.0);  // -1.0 to +1.0°C
  float temp = baseTemp + variation;
  
  // Ensure realistic range
  if (temp < 35) temp = 35;
  if (temp > 40) temp = 40;
  
  return temp;
}

/**
 * Get humidity reading
 * Default range: 40-80% (normal incubator humidity)
 * 
 * TO USE REAL SENSOR:
 * float humid = dht.readHumidity();
 * if (!isnan(humid)) return (int)humid;
 * return 60;
 */
int getHumidity() {
  // Generate random variation around 60%
  int baseHumidity = 60;
  int variation = random(-20, 20);   // -20 to +20%
  int humidity = baseHumidity + variation;
  
  // Ensure realistic range
  if (humidity < 30) humidity = 30;
  if (humidity > 100) humidity = 100;
  
  return humidity;
}

/**
 * Get oxygen saturation reading (SpO2)
 * Normal range: 95-100%
 * 
 * TO USE REAL SENSOR (MAX30102):
 * int oxygen = readPulseOximeter();
 * if (oxygen > 0) return oxygen;
 * return 97;
 */
int getOxygen() {
  // Generate realistic SpO2 values
  int baseOxygen = 97;
  int variation = random(-3, 3);     // -3 to +3%
  int oxygen = baseOxygen + variation;
  
  // Ensure realistic range (>90% is normal)
  if (oxygen < 90) oxygen = 90;
  if (oxygen > 100) oxygen = 100;
  
  return oxygen;
}

// =====================================================
// OPTIONAL: ADD REAL DHT22 SENSOR
// =====================================================
/*
Uncomment these lines to use a real DHT22 sensor:

#include "DHT.h"

#define DHTPIN 4      // GPIO pin where DHT is connected
#define DHTTYPE DHT22 // DHT22 sensor type

DHT dht(DHTPIN, DHTTYPE);

// In setup(), add:
// dht.begin();

// Replace getTemperature() and getHumidity() with:

float getTemperature() {
  float temp = dht.readTemperature();
  
  if (isnan(temp)) {
    Serial.println("DHT read failed!");
    return 36.8; // fallback to default
  }
  
  return temp;
}

int getHumidity() {
  float humidity = dht.readHumidity();
  
  if (isnan(humidity)) {
    Serial.println("DHT read failed!");
    return 60; // fallback to default
  }
  
  return (int)humidity;
}

// Installation:
// 1. Arduino IDE → Sketch → Include Library → Manage Libraries
// 2. Search: "DHT sensor library" by Adafruit
// 3. Click Install
//
// Wiring:
// DHT22 Pin  →  ESP32 Pin
//   VCC     →  3.3V
//   GND     →  GND
//   DATA    →  GPIO 4
*/

// =====================================================
// USB SETUP INSTRUCTIONS
// =====================================================
/*
STEP 1: INSTALL ARDUINO IDE
- Download: https://www.arduino.cc/en/software
- Install with default settings

STEP 2: ADD ESP32 SUPPORT
- Arduino IDE → File → Preferences
- Find "Additional Boards Manager URLs"
- Paste: https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
- Click OK
- Tools → Board → Boards Manager
- Search: "esp32"
- Install "esp32 by Espressif Systems"

STEP 3: SELECT BOARD
- Tools → Board → ESP32 Arduino → ESP32 Dev Module
- Tools → Port → COM3 (or your port)

STEP 4: UPLOAD
- Click Upload button (arrow icon)
- Wait for "Upload complete"

STEP 5: VERIFY
- Tools → Serial Monitor
- Set baud rate to 9600
- Should see: TEMP:37.2,HUMID:65,OXYGEN:96

STEP 6: CONNECT DASHBOARD
- Open index.html in browser
- Login: WARMER / 151
- Go to Patient Monitor
- Click 🔌 USB button
- Select your COM port
- Watch values update every second!
*/

// =====================================================
// COMMON ISSUES & FIXES
// =====================================================
/*
❌ NO DATA IN SERIAL MONITOR
- Check: Board → ESP32 Dev Module selected?
- Check: Port selected in Tools → Port?
- Try: Disconnect USB, wait 5 sec, reconnect
- Try: Different USB port

❌ GARBLED DATA
- Check: Serial Monitor baud rate = 9600 (must match Serial.begin(9600))
- Try: Restart Arduino IDE

❌ "PORT NOT FOUND"
- Windows: Check Device Manager for "USB Serial Device"
- Try: Restart Arduino IDE
- Try: Different USB cable

❌ "UPLOAD FAILED"
- Check: COM port is not open in Serial Monitor (close it first!)
- Check: USB cable is working
- Try: Different USB port
*/

// =====================================================
// VERSION INFO
// Version: 1.0 | Date: 2026-06-23
// =====================================================
