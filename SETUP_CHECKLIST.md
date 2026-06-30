# ✅ Complete Setup Checklist - USB & WiFi

## 📋 Overview

Two complete working setups ready to go:
- **Option A: USB** - Simplest, fastest (2 min setup)
- **Option B: WiFi** - Wireless, recommended (10 min setup)

---

## 🎯 Choose Your Path

### **Path 1: USB Setup (5 minutes)**

For fastest results with no WiFi needed.

#### Step 1: Install Arduino IDE
- [ ] Download from https://www.arduino.cc/en/software
- [ ] Run installer
- [ ] Click "Install All"
- [ ] Wait for installation (5 min)
- [ ] Launch Arduino IDE

#### Step 2: Add ESP32 Support
- [ ] Go to **File** → **Preferences**
- [ ] Find "Additional Boards Manager URLs"
- [ ] Paste: `https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json`
- [ ] Click **OK**
- [ ] Go to **Tools** → **Board** → **Boards Manager**
- [ ] Search: `esp32`
- [ ] Click on "esp32 by Espressif Systems"
- [ ] Click **Install** (wait 2-3 minutes)
- [ ] Close Boards Manager

#### Step 3: Configure Board
- [ ] Go to **Tools** → **Board** → **ESP32 Arduino** → **ESP32 Dev Module**
- [ ] Go to **Tools** → **Port** → Select your **COM port** (COM3, COM4, etc.)

#### Step 4: Copy Code
- [ ] Open file: `ESP32_USB_COMPLETE.ino` (in your project folder)
- [ ] Copy ALL the code
- [ ] Arduino IDE: **File** → **New**
- [ ] Paste all code
- [ ] **File** → **Save As** → Name: `ESP32_USB`

#### Step 5: Connect ESP32
- [ ] Plug USB cable into ESP32
- [ ] Plug other end into computer USB port
- [ ] Wait 5 seconds for driver to install
- [ ] Check **Tools** → **Port** shows your COM port

#### Step 6: Upload Code
- [ ] Click **Upload** button (arrow icon)
- [ ] Wait for: **"Upload complete"**

#### Step 7: Verify
- [ ] Go to **Tools** → **Serial Monitor**
- [ ] Set baud rate to **9600** (bottom right)
- [ ] Should see: `TEMP:37.2,HUMID:65,OXYGEN:96` appearing
- [ ] Values update every 1 second ✓

#### Step 8: Open Dashboard
- [ ] Open `index.html` in web browser
- [ ] Login: **WARMER** / **151**
- [ ] Go to **Patient Monitor** page

#### Step 9: Connect to ESP32
- [ ] Click **🔌 USB** button
- [ ] A dialog box will appear
- [ ] Select your **COM port** (COM3, COM4, etc.)
- [ ] Click **Connect**
- [ ] Status should show: **🔌 ESP32 Connected (USB)**

#### Step 10: Watch Data Update
- [ ] Dashboard shows real-time data
- [ ] Temperature, Humidity, Oxygen update every 1 second
- [ ] Done! ✅

---

### **Path 2: WiFi Setup (15 minutes) - RECOMMENDED**

For wireless connection with automatic data sync.

#### Step 1: Install Node.js
- [ ] Download from https://nodejs.org (LTS version)
- [ ] Run installer
- [ ] Click "Next" all the way through
- [ ] Launch PowerShell/Terminal to verify:
  ```
  node --version
  npm --version
  ```
- [ ] Both should show version numbers ✓

#### Step 2: Install Arduino IDE & ESP32
- [ ] Same as USB Path - Steps 1-3 ✓

#### Step 3: Find Your Computer IP
- [ ] Open **Command Prompt** or **PowerShell**
- [ ] Type: `ipconfig`
- [ ] Look for **"IPv4 Address"** under WiFi adapter
- [ ] Note the IP address (example: `192.168.1.100`)
- [ ] **This is important - save it!**

#### Step 4: Start the Server
- [ ] Open **PowerShell** or **Command Prompt**
- [ ] Navigate to your project folder:
  ```
  cd "C:\Users\GANESHRAM\Desktop\AI NXTW"
  ```
- [ ] Run the server:
  ```
  node server.js
  ```
- [ ] Should show:
  ```
  ╔════════════════════════════════════════╗
  ║  ESP32 WiFi Sensor Server               ║
  ║  Running on http://localhost:8080       ║
  ╚════════════════════════════════════════╝
  ```
- [ ] **Keep this terminal open!** ⚠️

#### Step 5: Copy WiFi Code
- [ ] Open file: `ESP32_WiFi_COMPLETE.ino`
- [ ] Copy ALL the code
- [ ] Arduino IDE: **File** → **New**
- [ ] Paste all code
- [ ] **File** → **Save As** → Name: `ESP32_WiFi`

#### Step 6: Configure WiFi Credentials
- [ ] Find these lines in the code:
  ```cpp
  const char* ssid = "YOUR_WIFI_SSID";
  const char* password = "YOUR_WIFI_PASSWORD";
  const char* serverIP = "192.168.1.100";
  ```
- [ ] Replace with YOUR values:
  - `ssid` = Your WiFi network name
  - `password` = Your WiFi password
  - `serverIP` = Your computer IP (from Step 3)
- [ ] **Save the file**: Ctrl+S

#### Step 7: Upload Code
- [ ] Click **Upload** button (arrow icon)
- [ ] Wait for: **"Upload complete"**

#### Step 8: Verify Connection
- [ ] Go to **Tools** → **Serial Monitor**
- [ ] Set baud rate to **9600**
- [ ] Should see:
  ```
  ✓ WiFi Connected!
  IP Address: 192.168.x.x
  📡 Sending: http://192.168.1.100:8080/sensor?temp=37.2...
  ✓ Server Response: 200
  ```
- [ ] Data sending every 3 seconds ✓

#### Step 9: Verify Server Received Data
- [ ] Look at Terminal where server is running
- [ ] Should show:
  ```
  ✓ Data stored: { temperature: 37.2, humidity: 65, ... }
  ```
- [ ] If not, check: firewall, IP address, WiFi connection

#### Step 10: Open Dashboard
- [ ] Open `index.html` in web browser
- [ ] Login: **WARMER** / **151**
- [ ] Go to **Patient Monitor** page

#### Step 11: Connect WiFi
- [ ] Click **🌐 WiFi** button
- [ ] A modal dialog appears
- [ ] Enter your computer IP: `192.168.1.100`
- [ ] Port: `8080` (should auto-fill)
- [ ] Click **✓ Connect**
- [ ] Status should show: **🌐 ESP32 Connected (WiFi)**

#### Step 12: Watch Data Update
- [ ] Dashboard shows real-time data
- [ ] Temperature, Humidity, Oxygen update every 3 seconds
- [ ] Done! ✅

---

## 🔄 Switching Between USB and WiFi

You can use **both** on the same device:

**To switch from USB to WiFi:**
1. Click **⏹️ Disconnect** to stop USB
2. Wait 2 seconds
3. Click **🌐 WiFi** to start WiFi
4. Enter your IP and port
5. Click **Connect**

**To switch from WiFi to USB:**
1. Click **⏹️ Disconnect** to stop WiFi
2. Wait 2 seconds
3. Click **🔌 USB** to start USB
4. Select COM port
5. Click **Connect**

---

## 📊 Verification Checklist

### ✅ For USB Method:
- [ ] Arduino IDE shows "Upload complete"
- [ ] Serial Monitor shows: `TEMP:37.2,HUMID:65,OXYGEN:96`
- [ ] Data updates every 1 second
- [ ] Dashboard status shows: 🔌 ESP32 Connected (USB)
- [ ] Numbers change on dashboard in real-time

### ✅ For WiFi Method:
- [ ] Server terminal shows: "Running on http://localhost:8080"
- [ ] Serial Monitor shows: "✓ WiFi Connected!"
- [ ] Serial Monitor shows: "✓ Server Response: 200"
- [ ] Server terminal shows: "✓ Data stored"
- [ ] Dashboard status shows: 🌐 ESP32 Connected (WiFi)
- [ ] Numbers change on dashboard every 3 seconds

---

## 🚨 Troubleshooting

### USB Issues

| Problem | Solution |
|---------|----------|
| No COM port visible | Restart Arduino IDE, try different USB port, check Device Manager |
| "Upload failed" | Close Serial Monitor first, try different USB cable |
| Garbled data | Check Serial Monitor baud = 9600 |
| No data in Serial Monitor | Check board is set to "ESP32 Dev Module" |

### WiFi Issues

| Problem | Solution |
|---------|----------|
| "WiFi Connection Failed" | Check SSID/password, ensure 2.4GHz enabled, try restarting ESP32 |
| "Server Response: 404" | Check server running: `node server.js`, verify IP address |
| No connection to dashboard | Check firewall allows port 8080, both devices on same WiFi |
| Server won't start | Check port 8080 not used by another app, restart PowerShell |

---

## 📁 Files You're Using

| File | Purpose |
|------|---------|
| `ESP32_USB_COMPLETE.ino` | Ready-to-use USB code |
| `ESP32_WiFi_COMPLETE.ino` | Ready-to-use WiFi code |
| `server.js` | WiFi server (run with `node server.js`) |
| `index.html` | Dashboard UI |
| `script.js` | Dashboard logic |
| `styles.css` | Dashboard styling |

---

## 🎓 Next Steps After Setup

1. **Test with dummy data** (default - already works)
2. **Add real DHT22 sensor** (temperature + humidity)
3. **Add real pulse oximeter** (oxygen reading)
4. **Customize alerts** based on vital ranges
5. **Generate reports** with historical data
6. **Add Firebase** for cloud storage

---

## 💡 Tips

✅ **Save your computer IP** - You'll need it multiple times  
✅ **Keep server running** - Terminal must stay open for WiFi  
✅ **Test USB first** - Easier to debug than WiFi  
✅ **Use dummy data initially** - Easier than adding real sensors first  
✅ **Bookmark your setup** - Helps next time  

---

## 📞 Need Help?

**Stuck on Arduino Setup?**
- Check: https://www.arduino.cc/en/Guide
- Check: https://github.com/espressif/arduino-esp32

**WiFi Issues?**
- Verify IP: `ipconfig` in Command Prompt
- Check server: Look at Terminal window for errors
- Restart everything: Power cycle ESP32, restart server

**Dashboard Issues?**
- Refresh browser: Ctrl+R
- Clear cache: Ctrl+Shift+Delete
- Check console: F12 → Console tab for errors

---

## ✨ You're Ready!

Choose your path above and follow the checklist. You'll have real-time monitoring in under 15 minutes!

Good luck! 👶🌟

---

**Version:** 1.0  
**Last Updated:** 2026-06-23  
**Status:** Complete & Ready to Use ✅
