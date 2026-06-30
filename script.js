// Firebase modules (optional - for future backend integration)
// import { auth, db, ... } from './firebase-config.js';

// Global Variables - Sensor Data (Default Values)
let currentPatientId = null;
let patientData = [];
let currentLoginType = 'doctor';
let charts = {};
let vitalData = {};
let currentTemp = 36.8;      // ESP32 default/fallback (simulated)
let currentHumidity = 60;  // ESP32 default/fallback (simulated)
let currentOxygen = 97;    // ESP32 default/fallback (simulated)
let currentUser = null;

// Demo credentials for fallback
const demoCredentials = {
    doctor: { username: 'WARMER', password: '151' },
    patient: { username: 'guardian', password: 'pat123' }
};

// ==================== ESP32 COMMUNICATION (USB + WiFi) ====================
let serialPort = null;
let serialReader = null;
let isESP32Connected = false;
let connectionMode = 'none'; // 'usb', 'wifi', or 'none'
let wifiServerIP = null;
let wifiPort = 8080;
let wifiPollInterval = null;

/**
 * Toggle between USB and WiFi modes
 */
function toggleConnectionMode(mode) {
    if (mode === 'usb' && connectionMode !== 'usb') {
        connectToESP32USB();
    } else if (mode === 'wifi' && connectionMode !== 'wifi') {
        openWiFiConfigModal();
    } else if (mode === 'disconnect') {
        disconnectESP32();
    }
}

/**
 * Connect to ESP32 via USB Serial Port
 * Called when user clicks the "Connect ESP32" button
 */
async function connectToESP32USB() {
    try {
        // Disconnect WiFi if active
        if (connectionMode === 'wifi') {
            stopWiFiConnection();
        }
        
        // Request user to select serial port
        serialPort = await navigator.serial.requestPort();
        
        // Open the port at 9600 baud (must match ESP32 code)
        await serialPort.open({ baudRate: 9600 });
        
        // Setup reader for incoming data
        const textDecoder = new TextDecoderStream();
        serialReader = serialPort.readable.pipeThrough(textDecoder).getReader();
        
        // Update status
        isESP32Connected = true;
        connectionMode = 'usb';
        updateConnectionStatus(true, 'usb');
        console.log('✓ ESP32 Connected via USB Serial');
        
        // Start reading data continuously
        readESP32Data();
        
    } catch (error) {
        console.error('ESP32 Connection failed:', error);
        updateConnectionStatus(false, 'usb');
    }
}

/**
 * Connect to ESP32 via WiFi
 * Gets server IP from user and starts polling
 */
function connectToESP32WiFi(serverIP, port = 8080) {
    try {
        // Disconnect USB if active
        if (connectionMode === 'usb') {
            disconnectUSB();
        }
        
        wifiServerIP = serverIP;
        wifiPort = port || 8080;
        connectionMode = 'wifi';
        isESP32Connected = true;
        
        updateConnectionStatus(true, 'wifi');
        console.log(`✓ WiFi connection set to: ${wifiServerIP}:${wifiPort}`);
        
        // Start polling for data
        startWiFiDataPolling();
        
        // Close WiFi config modal if open
        closeWiFiConfigModal();
        
    } catch (error) {
        console.error('WiFi Connection failed:', error);
        updateConnectionStatus(false, 'wifi');
    }
}

/**
 * Start polling for ESP32 data over WiFi
 */
function startWiFiDataPolling() {
    // Clear previous interval if any
    if (wifiPollInterval) {
        clearInterval(wifiPollInterval);
    }
    
    // Poll every 3 seconds
    wifiPollInterval = setInterval(async () => {
        if (isESP32Connected && connectionMode === 'wifi') {
            try {
                // Try to fetch sensor data from local server
                const response = await fetch(`http://${wifiServerIP}:${wifiPort}/sensor`, {
                    method: 'GET',
                    mode: 'no-cors',
                    headers: { 'Content-Type': 'application/json' }
                }).catch(err => {
                    // CORS errors are expected, server just needs to receive the data
                    return null;
                });
                
                // Data is sent BY ESP32 TO server, not fetched back
                // This is just for connection testing
                console.log('📡 WiFi polling active...');
            } catch (error) {
                // Silently continue polling
            }
        }
    }, 3000);
}

/**
 * Stop WiFi polling and connection
 */
function stopWiFiConnection() {
    if (wifiPollInterval) {
        clearInterval(wifiPollInterval);
        wifiPollInterval = null;
    }
    connectionMode = 'wifi-stopped';
    console.log('✓ WiFi connection stopped');
}

/**
 * Open WiFi Configuration Modal
 */
function openWiFiConfigModal() {
    const modal = document.getElementById('wifiConfigModal');
    if (modal) {
        modal.style.display = 'block';
    } else {
        // Create modal if it doesn't exist
        createWiFiConfigModal();
    }
}

/**
 * Close WiFi Configuration Modal
 */
function closeWiFiConfigModal() {
    const modal = document.getElementById('wifiConfigModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

/**
 * Create WiFi Configuration Modal (if not in HTML)
 */
function createWiFiConfigModal() {
    if (document.getElementById('wifiConfigModal')) return; // Already exists
    
    const modal = document.createElement('div');
    modal.id = 'wifiConfigModal';
    modal.style.cssText = `
        display: none;
        position: fixed;
        z-index: 1000;
        left: 0;
        top: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.7);
    `;
    
    modal.innerHTML = `
        <div style="background-color: white; margin: 10% auto; padding: 30px; border-radius: 8px; width: 400px; box-shadow: 0 4px 8px rgba(0,0,0,0.3);">
            <h2 style="margin: 0 0 20px 0; color: #333;">🌐 Connect to WiFi ESP32</h2>
            
            <div style="margin-bottom: 15px;">
                <label style="display: block; margin-bottom: 5px; font-weight: 600;">Server IP Address:</label>
                <input type="text" id="wifiServerIP" placeholder="192.168.1.100" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; box-sizing: border-box;">
                <small style="color: #666; display: block; margin-top: 5px;">Find your computer's IP with: ipconfig (Windows)</small>
            </div>
            
            <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 5px; font-weight: 600;">Port:</label>
                <input type="number" id="wifiPort" placeholder="8080" value="8080" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; box-sizing: border-box;">
            </div>
            
            <button onclick="confirmWiFiConnection()" style="width: 100%; padding: 12px; background-color: #4CAF50; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 16px; font-weight: 600; margin-bottom: 10px;">
                ✓ Connect
            </button>
            <button onclick="closeWiFiConfigModal()" style="width: 100%; padding: 12px; background-color: #f44336; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 16px; font-weight: 600;">
                ✗ Cancel
            </button>
        </div>
    `;
    
    document.body.appendChild(modal);
}

/**
 * Confirm WiFi connection from modal
 */
function confirmWiFiConnection() {
    const serverIP = document.getElementById('wifiServerIP').value.trim();
    const port = parseInt(document.getElementById('wifiPort').value) || 8080;
    
    if (!serverIP) {
        alert('Please enter a server IP address');
        return;
    }
    
    connectToESP32WiFi(serverIP, port);
}

/**
 * Disconnect from ESP32 (USB or WiFi)
 */
async function disconnectESP32() {
    if (connectionMode === 'usb') {
        disconnectUSB();
    } else if (connectionMode === 'wifi') {
        stopWiFiConnection();
    }
}

/**
 * Disconnect USB specifically
 */
async function disconnectUSB() {
    try {
        if (serialReader) {
            await serialReader.cancel();
        }
        if (serialPort) {
            await serialPort.close();
        }
        isESP32Connected = false;
        connectionMode = 'none';
        updateConnectionStatus(false, 'usb');
        console.log('✓ ESP32 USB Disconnected');
    } catch (error) {
        console.error('Disconnect error:', error);
    }
}

/**
 * Continuously read data from ESP32
 */
async function readESP32Data() {
    try {
        while (isESP32Connected && serialReader) {
            const { value, done } = await serialReader.read();
            
            if (done) {
                serialReader.releaseLock();
                break;
            }
            
            // Parse each line of data
            const lines = value.split('\n');
            lines.forEach(line => {
                line = line.trim();
                if (line && line.includes('TEMP:')) {
                    parseESP32Data(line);
                }
            });
        }
    } catch (error) {
        console.error('Serial read error:', error);
        isESP32Connected = false;
        updateConnectionStatus(false);
    }
}

/**
 * Parse data format: "TEMP:37.2,HUMID:65,OXYGEN:96"
 */
function parseESP32Data(dataString) {
    try {
        // Extract values using string split
        const parts = dataString.split(',');
        
        const tempPart = parts[0].split(':')[1];
        const humidPart = parts[1].split(':')[1];
        const oxygenPart = parts[2].split(':')[1];
        
        const temperature = parseFloat(tempPart);
        const humidity = parseInt(humidPart);
        const oxygen = parseInt(oxygenPart);
        
        // Validate values
        if (!isNaN(temperature) && !isNaN(humidity) && !isNaN(oxygen)) {
            // Update dashboard with real sensor data
            updateSensorData(temperature, humidity, oxygen);
            console.log(`📊 ESP32 Data: ${temperature}°C, ${humidity}%, ${oxygen}%`);
        }
    } catch (error) {
        // Silently ignore parse errors (could be partial data)
    }
}

/**
 * Update connection status indicator for USB or WiFi
 */
function updateConnectionStatus(connected, mode = 'usb') {
    const statusEl = document.getElementById('esp32ConnectionStatus');
    if (statusEl) {
        if (connected) {
            if (mode === 'usb') {
                statusEl.textContent = '🔌 ESP32 Connected (USB)';
                statusEl.style.color = '#28a745';
            } else if (mode === 'wifi') {
                statusEl.textContent = '🌐 ESP32 Connected (WiFi)';
                statusEl.style.color = '#17a2b8';
            }
        } else {
            statusEl.textContent = '🔴 ESP32 Disconnected';
            statusEl.style.color = '#dc3545';
            
            // In case of no value is receiving from ESP32, display suitable value
            currentTemp = '--';
            currentHumidity = '--';
            currentOxygen = '--';
            if (typeof updateAllParameterDisplays === 'function') {
                updateAllParameterDisplays();
            }
        }
    }
}

/**
 * Setup button event listeners when page loads
 */
document.addEventListener('DOMContentLoaded', function() {
    const connectUSBBtn = document.getElementById('connectESP32Btn');
    const connectWiFiBtn = document.getElementById('connectWiFiBtnNew');
    const disconnectBtn = document.getElementById('disconnectESP32Btn');
    
    if (connectUSBBtn) {
        connectUSBBtn.addEventListener('click', () => connectToESP32USB());
    }
    
    if (connectWiFiBtn) {
        connectWiFiBtn.addEventListener('click', openWiFiConfigModal);
    }
    
    if (disconnectBtn) {
        disconnectBtn.addEventListener('click', disconnectESP32);
    }
    
    // Create WiFi modal if it doesn't exist
    createWiFiConfigModal();
});

// ==================== SENSOR DATA FUNCTION (For ESP32 Integration) ====================
/**
 * Update sensor readings from ESP32
 * Call this function from ESP32 with sensor data
 * Example: updateSensorData(37.2, 65, 96)
 * 
 * Also called by WiFi endpoint: /sensor?temp=37.2&humid=65&oxygen=96
 */
function updateSensorData(temperature, humidity, oxygen) {
    console.log('📊 Sensor data received:', { temperature, humidity, oxygen });
    
    // Update global values - if missing or invalid, set suitable empty value
    currentTemp = (temperature !== undefined && temperature !== null && !isNaN(temperature)) ? temperature : '--';
    currentHumidity = (humidity !== undefined && humidity !== null && !isNaN(humidity)) ? humidity : '--';
    currentOxygen = (oxygen !== undefined && oxygen !== null && !isNaN(oxygen)) ? oxygen : '--';
    
    // Update all UI elements with new values
    updateAllParameterDisplays();
    
    console.log('✓ Sensor values updated and displayed');
}

/**
 * Handle WiFi sensor data reception
 * Called via HTTP GET: http://localhost:8080/sensor?temp=37.2&humid=65&oxygen=96
 */
function handleWiFiSensorData(params) {
    try {
        const temp = parseFloat(params.temp);
        const humid = parseFloat(params.humid);
        const oxygen = parseInt(params.oxygen);
        
        if (!isNaN(temp) && !isNaN(humid) && !isNaN(oxygen)) {
            updateSensorData(temp, humid, oxygen);
            console.log(`📡 WiFi Sensor Data: ${temp}°C, ${humid}%, ${oxygen}%`);
        }
    } catch (error) {
        console.error('Error processing WiFi data:', error);
    }
}

/**
 * Update all parameter display elements with current sensor values
 */
function updateAllParameterDisplays() {
    const formatValue = (val, unit) => {
        return (val === '--' || val === 'N/A' || val === undefined) ? '--' : `${val}${unit}`;
    };

    // Patient Detail Page
    updateElementValue('tempValue', formatValue(currentTemp, '°C'));
    updateElementValue('humidValue', formatValue(currentHumidity, '%'));
    updateElementValue('oxygenValue', formatValue(currentOxygen, '%'));
    
    // Essential Parameters Page (Patient Monitor)
    updateElementValue('paramTempValue', formatValue(currentTemp, '°C'));
    updateElementValue('paramHumidValue', formatValue(currentHumidity, '%'));
    updateElementValue('paramOxygenValue', formatValue(currentOxygen, '%'));
    
    // Baby Condition Page
    updateElementValue('statusTempValue', formatValue(currentTemp, '°C'));
    updateElementValue('statusHumidValue', formatValue(currentHumidity, '%'));
    updateElementValue('statusOxygenValue', formatValue(currentOxygen, '%'));
}

/**
 * Helper function to safely update element content
 */
function updateElementValue(elementId, value) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = value;
    }
}

// ==================== LOGIN ====================
function switchLoginType(type, btn) {
    console.log('switchLoginType called with type:', type);
    currentLoginType = type;
    const buttons = document.querySelectorAll('.login-type-btn');
    console.log('Found buttons:', buttons.length);
    buttons.forEach(b => b.classList.remove('active'));
    if (btn) {
        btn.classList.add('active');
        console.log('Activated button for type:', type);
    }
    const titleElement = document.getElementById('loginTypeTitle');
    const subtitleElement = document.querySelector('.login-subtitle');
    const credentialText = document.getElementById('credentialText');
    console.log('Elements found - title:', !!titleElement, 'subtitle:', !!subtitleElement, 'credential:', !!credentialText);
    if (type === 'doctor') {
        if (titleElement) titleElement.textContent = 'Doctor Login';
        if (subtitleElement) subtitleElement.textContent = 'Access your CURAGENZ dashboard';
        if (credentialText) credentialText.textContent = 'Demo: WARMER / 151';
    } else {
        if (titleElement) titleElement.textContent = 'Patient Guardian Login';
        if (subtitleElement) subtitleElement.textContent = 'Monitor your baby\'s health status';
        if (credentialText) credentialText.textContent = 'Demo: guardian / pat123';
    }
    const errorEl = document.getElementById('passwordError');
    if (errorEl) errorEl.style.display = 'none';
    console.log('switchLoginType completed for:', type);
}

function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    const errorEl = document.getElementById('passwordError');
    const expectedCreds = demoCredentials[currentLoginType];
    
    console.log('Login attempt - Type:', currentLoginType, 'Username:', username, 'Password:', password);
    
    // Check credentials
    if (username === expectedCreds.username && password === expectedCreds.password) {
        console.log('✓ Credentials matched! Navigating...');
        errorEl.style.display = 'none';
        
        // Navigate immediately
        if (currentLoginType === 'doctor') {
            console.log('Navigating to doctorPage');
            navigateToPage('doctorPage');
        } else {
            console.log('Initializing patient monitoring and navigating');
            initializePatientMonitoring();
            navigateToPage('essentialParametersPage');
        }
    } else {
        console.log('✗ Invalid credentials');
        errorEl.textContent = '❌ Invalid! Use: ' + expectedCreds.username + ' / ' + expectedCreds.password;
        errorEl.style.display = 'block';
    }
}

// ==================== FIREBASE DATA FUNCTIONS (Optional - for future use) ====================
// Uncomment when Firebase is fully integrated
/*
async function loadUserData(uid) {
    // Firebase user data loading
}

async function loadPatientData() {
    // Firebase patient data loading
}

async function savePatientVitals(patientId, vitals) {
    // Firebase vitals saving
}
*/

// ==================== NAVIGATION ====================
function navigateToPage(pageId) {
    closeChatbot();
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => page.classList.remove('active'));
    const targetPage = document.getElementById(pageId);
    if (targetPage) targetPage.classList.add('active');
}

function navigateToConditionPage() {
    updateConditionPage();
    navigateToPage('babyConditionPage');
}

function navigateToParametersPage() {
    updateParametersPage();
    navigateToPage('essentialParametersPage');
}

// ==================== CONDITION PAGE ====================
function updateConditionPage() {
    generateVitalTrendData();
    // Display sensor values in condition page
    updateAllParameterDisplays();
    setTimeout(function() { initializeCharts(); }, 100);
}

function generateVitalTrendData() {
    const hours = [];
    const tempData = [];
    const humidData = [];
    const oxygenData = [];
    let baseTemp = 36.8;
    let baseHumid = 60;
    let baseOxygen = 97;
    for (let i = 0; i < 24; i++) {
        hours.push(i + ':00');
        tempData.push(parseFloat((baseTemp + (Math.random() - 0.5) * 0.4).toFixed(1)));
        humidData.push(Math.round(baseHumid + (Math.random() - 0.5) * 10));
        oxygenData.push(Math.round(baseOxygen + (Math.random() - 0.5) * 3));
    }
    vitalData = {
        hours: hours,
        temperature: tempData,
        humidity: humidData,
        oxygen: oxygenData
    };
    updateChartStats();
}

function updateChartStats() {
    const tempData = vitalData.temperature || [];
    const humidData = vitalData.humidity || [];
    const oxygenData = vitalData.oxygen || [];
    
    if (tempData.length > 0) {
        const tempMax = Math.max.apply(null, tempData);
        const tempMin = Math.min.apply(null, tempData);
        const tempAvg = (tempData.reduce(function(a, b) { return a + b; }, 0) / tempData.length).toFixed(1);
        if (document.getElementById('tempMax')) document.getElementById('tempMax').textContent = tempMax.toFixed(1) + '�C';
        if (document.getElementById('tempMin')) document.getElementById('tempMin').textContent = tempMin.toFixed(1) + '�C';
        if (document.getElementById('tempAvg')) document.getElementById('tempAvg').textContent = tempAvg + '�C';
    }
    
    if (humidData.length > 0) {
        const humidMax = Math.max.apply(null, humidData);
        const humidMin = Math.min.apply(null, humidData);
        const humidAvg = Math.round(humidData.reduce(function(a, b) { return a + b; }, 0) / humidData.length);
        if (document.getElementById('humidMax')) document.getElementById('humidMax').textContent = humidMax + '%';
        if (document.getElementById('humidMin')) document.getElementById('humidMin').textContent = humidMin + '%';
        if (document.getElementById('humidAvg')) document.getElementById('humidAvg').textContent = humidAvg + '%';
    }
    
    if (oxygenData.length > 0) {
        const oxygenMax = Math.max.apply(null, oxygenData);
        const oxygenMin = Math.min.apply(null, oxygenData);
        const oxygenAvg = Math.round(oxygenData.reduce(function(a, b) { return a + b; }, 0) / oxygenData.length);
        if (document.getElementById('oxygenMax')) document.getElementById('oxygenMax').textContent = oxygenMax + '%';
        if (document.getElementById('oxygenMin')) document.getElementById('oxygenMin').textContent = oxygenMin + '%';
        if (document.getElementById('oxygenAvg')) document.getElementById('oxygenAvg').textContent = oxygenAvg + '%';
    }
}

function refreshVitals() {
    let baseTemp = parseFloat(currentTemp) || 36.8;
    let baseHumid = parseFloat(currentHumidity) || 60;
    let baseOxygen = parseFloat(currentOxygen) || 97;
    
    baseTemp += (Math.random() * 4) - 2;
    baseHumid += (Math.random() * 4) - 2;
    baseOxygen += (Math.random() * 4) - 2;
    
    // Bounds check to ensure values make sense for an incubator
    if (baseTemp < 30) baseTemp = 30;
    if (baseTemp > 45) baseTemp = 45;
    if (baseHumid < 10) baseHumid = 10;
    if (baseHumid > 100) baseHumid = 100;
    if (baseOxygen < 50) baseOxygen = 50;
    if (baseOxygen > 100) baseOxygen = 100;
    
    baseTemp = parseFloat(baseTemp.toFixed(1));
    baseHumid = Math.round(baseHumid);
    baseOxygen = Math.round(baseOxygen);
    
    currentTemp = baseTemp;
    currentHumidity = baseHumid;
    currentOxygen = baseOxygen;
    
    if (typeof updateAllParameterDisplays === 'function') {
        updateAllParameterDisplays();
    }
    
    const hours = [];
    const tempData = [];
    const humidData = [];
    const oxygenData = [];
    
    let startTemp = baseTemp - ((Math.random() * 2) - 1);
    let startHumid = baseHumid - Math.round(((Math.random() * 6) - 3));
    let startOxygen = baseOxygen - Math.round(((Math.random() * 4) - 2));

    let tempStep = (baseTemp - startTemp) / 23;
    let humidStep = (baseHumid - startHumid) / 23;
    let oxyStep = (baseOxygen - startOxygen) / 23;
    
    for (let i = 0; i < 24; i++) {
        let h = new Date().getHours() - 23 + i;
        if(h < 0) h += 24;
        hours.push(h + ':00');
        
        let noise = (Math.random() - 0.5) * 0.2; 
        tempData.push(parseFloat((startTemp + (tempStep * i) + noise).toFixed(1)));
        
        noise = (Math.random() - 0.5) * 2;
        humidData.push(Math.round(startHumid + (humidStep * i) + noise));
        
        noise = (Math.random() - 0.5) * 1;
        oxygenData.push(Math.round(startOxygen + (oxyStep * i) + noise));
    }
    
    tempData[23] = baseTemp;
    humidData[23] = baseHumid;
    oxygenData[23] = baseOxygen;
    
    vitalData = {
        hours: hours,
        temperature: tempData,
        humidity: humidData,
        oxygen: oxygenData
    };
    
    updateChartStats();
    
    if (charts.temperature && charts.temperature.data) {
        charts.temperature.data.labels = vitalData.hours;
        charts.temperature.data.datasets[0].data = vitalData.temperature;
        charts.temperature.update();
    }
    if (charts.humidity && charts.humidity.data) {
        charts.humidity.data.labels = vitalData.hours;
        charts.humidity.data.datasets[0].data = vitalData.humidity;
        charts.humidity.update();
    }
    if (charts.oxygen && charts.oxygen.data) {
        charts.oxygen.data.labels = vitalData.hours;
        charts.oxygen.data.datasets[0].data = vitalData.oxygen;
        charts.oxygen.update();
    }
    if (charts.reportTemp && charts.reportTemp.data) {
        charts.reportTemp.data.labels = vitalData.hours;
        charts.reportTemp.data.datasets[0].data = vitalData.temperature;
        charts.reportTemp.update();
    }
    if (charts.reportHumid && charts.reportHumid.data) {
        charts.reportHumid.data.labels = vitalData.hours;
        charts.reportHumid.data.datasets[0].data = vitalData.humidity;
        charts.reportHumid.update();
    }
    if (charts.reportOxygen && charts.reportOxygen.data) {
        charts.reportOxygen.data.labels = vitalData.hours;
        charts.reportOxygen.data.datasets[0].data = vitalData.oxygen;
        charts.reportOxygen.update();
    }
}

function initializeCharts() {
    if (charts.temperature) charts.temperature.destroy();
    if (charts.humidity) charts.humidity.destroy();
    if (charts.oxygen) charts.oxygen.destroy();
    
    const chartConfig = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                padding: 12,
                borderRadius: 8,
                titleFont: { size: 14, weight: 'bold' },
                bodyFont: { size: 12 }
            }
        },
        scales: {
            y: {
                beginAtZero: false,
                grid: { color: 'rgba(200, 200, 200, 0.1)', drawBorder: false },
                ticks: { color: '#999', font: { size: 11 } }
            },
            x: {
                grid: { display: false, drawBorder: false },
                ticks: { color: '#999', font: { size: 10 } }
            }
        }
    };
    
    const tempCtx = document.getElementById('tempChart');
    if (tempCtx && typeof Chart !== 'undefined') {
        charts.temperature = new Chart(tempCtx, {
            type: 'line',
            data: {
                labels: vitalData.hours,
                datasets: [{
                    label: 'Temperature (�C)',
                    data: vitalData.temperature,
                    borderColor: '#ff6b35',
                    backgroundColor: 'rgba(255, 107, 53, 0.08)',
                    borderWidth: 2.5,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointBackgroundColor: '#ff6b35',
                    pointBorderColor: 'white',
                    pointBorderWidth: 2,
                    pointHoverRadius: 6
                }]
            },
            options: chartConfig
        });
    }
    
    const humidCtx = document.getElementById('humidChart');
    if (humidCtx && typeof Chart !== 'undefined') {
        charts.humidity = new Chart(humidCtx, {
            type: 'line',
            data: {
                labels: vitalData.hours,
                datasets: [{
                    label: 'Humidity (%)',
                    data: vitalData.humidity,
                    borderColor: '#4a90e2',
                    backgroundColor: 'rgba(74, 144, 226, 0.08)',
                    borderWidth: 2.5,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointBackgroundColor: '#4a90e2',
                    pointBorderColor: 'white',
                    pointBorderWidth: 2,
                    pointHoverRadius: 6
                }]
            },
            options: chartConfig
        });
    }
    
    const oxygenCtx = document.getElementById('oxygenChart');
    if (oxygenCtx && typeof Chart !== 'undefined') {
        charts.oxygen = new Chart(oxygenCtx, {
            type: 'line',
            data: {
                labels: vitalData.hours,
                datasets: [{
                    label: 'Oxygen Rate (%)',
                    data: vitalData.oxygen,
                    borderColor: '#27ae60',
                    backgroundColor: 'rgba(39, 174, 96, 0.08)',
                    borderWidth: 2.5,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointBackgroundColor: '#27ae60',
                    pointBorderColor: 'white',
                    pointBorderWidth: 2,
                    pointHoverRadius: 6
                }]
            },
            options: chartConfig
        });
    }
}

// ==================== PATIENT MONITORING ====================
function initializePatientMonitoring() {
    console.log('Initializing patient monitoring with default values');
    updateParametersPage();
}

function updateParametersPage() {
    // Display all sensor values (default or ESP32-provided)
    updateAllParameterDisplays();
}

// ==================== CHATBOT ====================
function openChatbot() {
    const modal = document.getElementById('chatbotModal');
    if (modal) {
        modal.classList.add('active');
        document.getElementById('chatbotInput').focus();
    }
}

function closeChatbot() {
    const modal = document.getElementById('chatbotModal');
    if (modal) modal.classList.remove('active');
}

function sendChatbotMessage() {
    const input = document.getElementById('chatbotInput');
    const messagesContainer = document.getElementById('chatbotMessages');
    if (!input.value.trim()) return;
    const userMessage = input.value.trim();
    const userMsgEl = document.createElement('div');
    userMsgEl.className = 'chat-message user-message';
    userMsgEl.innerHTML = '<p>' + escapeHtml(userMessage) + '</p>';
    messagesContainer.appendChild(userMsgEl);
    input.value = '';
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    setTimeout(function() {
        const responses = [
            'Your baby\'s vital signs are looking stable. Keep monitoring.',
            'Temperature is within normal range. Continue current care plan.',
            'All parameters are excellent. Great job!',
            'Oxygen levels are perfect. Baby is doing well.',
            'Humidity levels are optimal for baby\'s comfort.',
            'Everything looks good! Contact doctor if any changes.'
        ];
        const botMsgEl = document.createElement('div');
        botMsgEl.className = 'chat-message bot-message';
        botMsgEl.innerHTML = '<div class="bot-avatar">??</div><p>' + responses[Math.floor(Math.random() * responses.length)] + '</p>';
        messagesContainer.appendChild(botMsgEl);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }, 500);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ==================== DOCTOR FUNCTIONS ====================
function switchDoctorSection(section) {
    const sections = document.querySelectorAll('.section');
    sections.forEach(function(s) { s.classList.remove('active'); });
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(function(m) { m.classList.remove('active'); });
    const targetSection = document.getElementById(section + 'Section');
    if (targetSection) targetSection.classList.add('active');
    event.target.classList.add('active');
}

function goToPatientList() {
    generatePatientTableData();
    navigateToPage('patientListPage');
}

function backToDoctorPage() {
    window.history.back();
}

function generatePatientTableData() {
    const tbody = document.getElementById('patientTableBody');
    tbody.innerHTML = '';
    
    // Default base values with slight randomization logic to make it appear active
    const patients = [
        { id: 'INF-2025', name: 'Baby Arjun', age: 5, problem: 'Premature Birth', 
          temp: parseFloat((36.8 + (Math.random() * 0.4 - 0.2)).toFixed(1)), 
          humid: Math.round(60 + (Math.random() * 4 - 2)), 
          oxygen: Math.round(97 + (Math.random() * 2 - 1)), 
          status: 'Stable' },
        { id: 'INF-2026', name: 'Baby Zara', age: 3, problem: 'Low Birth Weight', 
          temp: parseFloat((36.5 + (Math.random() * 0.4 - 0.2)).toFixed(1)), 
          humid: Math.round(58 + (Math.random() * 4 - 2)), 
          oxygen: Math.round(96 + (Math.random() * 2 - 1)), 
          status: 'Stable' },
        { id: 'INF-2027', name: 'Baby Rohin', age: 7, problem: 'Jaundice', 
          temp: parseFloat((37.1 + (Math.random() * 0.4 - 0.2)).toFixed(1)), 
          humid: Math.round(62 + (Math.random() * 4 - 2)), 
          oxygen: Math.round(98 + (Math.random() * 2 - 1)), 
          status: 'Improving' },
        { id: 'INF-2028', name: 'Baby Maya', age: 2, problem: 'Respiratory Support', 
          temp: parseFloat((36.9 + (Math.random() * 0.4 - 0.2)).toFixed(1)), 
          humid: Math.round(61 + (Math.random() * 4 - 2)), 
          oxygen: Math.round(95 + (Math.random() * 2 - 1)), 
          status: 'Stable' }
    ];
    
    // Store in global patientData so we can retrieve it in viewPatientDetail
    patientData = patients;
    
    patients.forEach(function(p, index) {
        const row = '<tr><td>' + (index + 1) + '</td><td>' + p.id + '</td><td>' + p.name + '</td><td>' + p.age + '</td><td>' + p.problem + '</td><td>' + p.temp + '</td><td>' + p.humid + '</td><td>' + p.oxygen + '</td><td><span class="status-badge stable">' + p.status + '</span></td><td><button class="btn-view" onclick="viewPatientDetail(\'' + p.id + '\')">VIEW</button></td></tr>';
        tbody.innerHTML += row;
    });
}

function viewPatientDetail(patientId) {
    currentPatientId = patientId;
    
    // Find the clicked patient specifically
    const patientInfo = patientData.find(p => p.id === patientId);
    
    // Update the globals so they show specifically for the selected patient
    if (patientInfo) {
        currentTemp = patientInfo.temp;
        currentHumidity = patientInfo.humid;
        currentOxygen = patientInfo.oxygen;
    }
    
    document.getElementById('patientNameHeader').textContent = 'Patient ' + patientId;
    // Display sensor values on patient detail page
    updateAllParameterDisplays();
    navigateToPage('patientDetailPage');
}

function backToPatientList() {
    window.history.back();
}

// ==================== REPORT ====================
function generateReport() {
    document.getElementById('reportDate').textContent = new Date().toLocaleDateString();
    
    // Calculate and display averages
    const tempData = vitalData.temperature || [];
    const humidData = vitalData.humidity || [];
    const oxygenData = vitalData.oxygen || [];
    
    if (tempData.length > 0) {
        const avgTemp = (tempData.reduce((a, b) => a + b, 0) / tempData.length).toFixed(1);
        document.getElementById('reportAvgTemp').textContent = avgTemp + '°C';
    }
    if (humidData.length > 0) {
        const avgHumid = Math.round(humidData.reduce((a, b) => a + b, 0) / humidData.length);
        document.getElementById('reportAvgHumid').textContent = avgHumid + '%';
    }
    if (oxygenData.length > 0) {
        const avgOxygen = (oxygenData.reduce((a, b) => a + b, 0) / oxygenData.length).toFixed(1);
        document.getElementById('reportAvgOxygen').textContent = avgOxygen + '%';
    }
    
    document.getElementById('reportModal').classList.add('show');
    
    // Render charts after modal is shown
    setTimeout(() => {
        generateReportCharts();
    }, 100);
}

function generateReportCharts() {
    // Destroy previous charts if they exist
    if (charts.reportTemp) charts.reportTemp.destroy();
    if (charts.reportHumid) charts.reportHumid.destroy();
    if (charts.reportOxygen) charts.reportOxygen.destroy();
    
    const tempData = vitalData.temperature || [];
    const humidData = vitalData.humidity || [];
    const oxygenData = vitalData.oxygen || [];
    const hours = vitalData.hours || [];
    
    const commonChartConfig = {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                padding: 8,
                borderRadius: 6,
                titleFont: { size: 12, weight: 'bold' },
                bodyFont: { size: 11 }
            }
        },
        scales: {
            y: {
                beginAtZero: false,
                grid: { color: 'rgba(200, 200, 200, 0.1)', drawBorder: false },
                ticks: { color: '#666', font: { size: 10 }, callback: function(value) { return value.toFixed(1); } }
            },
            x: {
                grid: { display: false, drawBorder: false },
                ticks: { color: '#666', font: { size: 9 }, maxRotation: 45, minRotation: 0 }
            }
        }
    };
    
    // Temperature Chart
    const tempCtx = document.getElementById('reportTempChart');
    if (tempCtx && typeof Chart !== 'undefined') {
        charts.reportTemp = new Chart(tempCtx, {
            type: 'line',
            data: {
                labels: hours,
                datasets: [{
                    label: 'Temperature (°C)',
                    data: tempData,
                    borderColor: '#e74c3c',
                    backgroundColor: 'rgba(231, 76, 60, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 3,
                    pointBackgroundColor: '#e74c3c',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 1
                }]
            },
            options: commonChartConfig
        });
    }
    
    // Humidity Chart
    const humidCtx = document.getElementById('reportHumidChart');
    if (humidCtx && typeof Chart !== 'undefined') {
        charts.reportHumid = new Chart(humidCtx, {
            type: 'line',
            data: {
                labels: hours,
                datasets: [{
                    label: 'Humidity (%)',
                    data: humidData,
                    borderColor: '#3498db',
                    backgroundColor: 'rgba(52, 152, 219, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 3,
                    pointBackgroundColor: '#3498db',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 1
                }]
            },
            options: commonChartConfig
        });
    }
    
    // Oxygen Chart
    const oxygenCtx = document.getElementById('reportOxygenChart');
    if (oxygenCtx && typeof Chart !== 'undefined') {
        charts.reportOxygen = new Chart(oxygenCtx, {
            type: 'line',
            data: {
                labels: hours,
                datasets: [{
                    label: 'Oxygen Level (%)',
                    data: oxygenData,
                    borderColor: '#27ae60',
                    backgroundColor: 'rgba(39, 174, 96, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 3,
                    pointBackgroundColor: '#27ae60',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 1
                }]
            },
            options: commonChartConfig
        });
    }
}

function closeReportModal() {
    document.getElementById('reportModal').classList.remove('show');
    // Destroy charts to avoid memory leaks
    if (charts.reportTemp) {
        charts.reportTemp.destroy();
        charts.reportTemp = null;
    }
    if (charts.reportHumid) {
        charts.reportHumid.destroy();
        charts.reportHumid = null;
    }
    if (charts.reportOxygen) {
        charts.reportOxygen.destroy();
        charts.reportOxygen = null;
    }
    // Navigate back to previous page
    window.history.back();
}

function printReport() {
    window.print();
}

function downloadReport() {
    alert('Report download initiated!');
}

// ==================== NOTIFICATIONS ====================
function toggleNotifications() {
    const panels = document.querySelectorAll('.notification-panel');
    panels.forEach(function(panel) {
        if (panel.style.display === 'block') {
            panel.style.display = 'none';
        } else {
            panel.style.display = 'block';
        }
    });
}

// ==================== ALERT ====================
function sendAlert() {
    alert('?? ALERT SENT TO MEDICAL STAFF\\n\\nEmergency notification has been sent to the hospital staff.');
}

// ==================== LOGOUT ====================
function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        currentUser = null;
        navigateToPage('loginPage');
        document.getElementById('loginForm').reset();
    }
}

// ==================== ESP32 CAMERA BABY CONDITION DETECTION ====================

let cameraStream = null;
let videoElement = null;
let babyCondition = { condition: 'Initializing...', emoji: '🤔', severity: 'normal' };
let babyConditionConfidence = 0;
let conditionHistory = [];  // Last 10 frames for smoothing
let isAnalyzing = false;
let frameBuffer = null;
let pendingCameraLocation = null;  // Track which location requested camera access

/**
 * Show camera permission request modal
 */
function requestCameraPermission(location = 'doctor') {
    pendingCameraLocation = location;
    const modal = document.getElementById('cameraPermissionModal');
    if (modal) {
        modal.style.display = 'block';
        // Add animation
        modal.style.animation = 'fadeIn 0.3s ease';
    }
}

/**
 * Approve camera permission and connect
 */
function approveCameraPermission() {
    const modal = document.getElementById('cameraPermissionModal');
    if (modal) {
        modal.style.display = 'none';
    }
    
    // Show success alert
    showAlert('✅ Permission Granted', 'Camera access approved. Starting video stream...', 'success');
    
    // Proceed with camera connection
    connectCamera();
}

/**
 * Deny camera permission
 */
function denyCameraPermission() {
    const modal = document.getElementById('cameraPermissionModal');
    if (modal) {
        modal.style.display = 'none';
    }
    
    // Show denial alert
    showAlert('❌ Permission Denied', 'Camera access was denied. You can enable it in browser settings.', 'error');
    pendingCameraLocation = null;
}

/**
 * Connect to ESP32 Camera by IP Address
 */
let emotionInterval = null;

function connectCamera() {
    const ipInput = document.getElementById('cameraIPInput');
    const ipAddress = ipInput.value.trim() || "127.0.0.1:5000"; // Default to localhost Flask
    
    try {
        videoElement = document.getElementById('babyVideoFeed');
        
        if (!videoElement) {
            console.error('Video element not found');
            return;
        }

        // Hide manual upload preview if it's open
        const preview = document.getElementById('previewPatient');
        if (preview) preview.style.display = 'none';
        
        const placeholder = document.getElementById('placeholderPatient');
        if (placeholder) placeholder.style.display = 'none';

        videoElement.style.display = 'block';
        
        // Connect to ONNX Emotion server video feed or ESP32
        videoElement.src = `http://${ipAddress}/video_feed`;
        
        videoElement.onloadstart = function() {
            console.log('📹 Camera stream started');
            isAnalyzing = true;
            
            // Poll for emotions
            if(emotionInterval) clearInterval(emotionInterval);
            emotionInterval = setInterval(async () => {
                try {
                    const response = await fetch(`http://${ipAddress}/emotion`);
                    const data = await response.json();
                    
                    const statusEl = document.getElementById('babyConditionStatus');
                    const statusLargeEl = document.getElementById('babyConditionStatusLarge');
                    const confidenceEl = document.getElementById('babyConditionConfidence');
                    const confidenceFill = document.getElementById('confidenceFill');
                    
                    let emoji = "🤔";
                    let stateLabel = data.emotion;
                    
                    if(data.emotion === "Happiness") emoji = "😊";
                    else if(data.emotion === "Sadness" || data.emotion === "Anger") emoji = "😢";
                    else if(data.emotion === "Neutral") emoji = "😴";
                    else if(data.emotion === "Surprise") emoji = "😲";
                    
                    if (statusEl) statusEl.innerHTML = `${emoji} ${stateLabel} detected`;
                    if (statusLargeEl) statusLargeEl.innerHTML = `${emoji} ${stateLabel}`;
                    if (confidenceEl) confidenceEl.innerText = data.confidence;
                    if (confidenceFill) confidenceFill.style.width = data.confidence + '%';
                } catch(e) {
                    console.log("Could not fetch emotion from local server", e);
                    const statusEl = document.getElementById('babyConditionStatus');
                    const statusLargeEl = document.getElementById('babyConditionStatusLarge');
                    const confidenceEl = document.getElementById('babyConditionConfidence');
                    
                    // In case of no value receiving from ESP32 camera, display suitable value
                    if (statusEl) statusEl.innerHTML = `⚠️ Camera feed unreachable`;
                    if (statusLargeEl) statusLargeEl.innerHTML = `⚠️ Offline`;
                    if (confidenceEl) confidenceEl.innerText = "0";
                }
            }, 1000);
        };
        
        videoElement.onerror = function() {
            console.log("Could not load localhost stream, falling back to ESP32 /stream format");
            videoElement.src = `http://${ipAddress}/stream`;
        };
        
    } catch (error) {
        console.error('Camera connection error:', error);
        showAlert('❌ Connection Failed', 'Error: ' + error.message, 'error');
    }
}

/**
 * Disconnect from camera
 */
function disconnectCamera() {
    if (videoElement) {
        videoElement.src = '';
        videoElement.pause();
    }
    isAnalyzing = false;
    babyCondition = { condition: 'Disconnected', emoji: '⏹️', severity: 'normal' };
    updateBabyConditionDisplay();
}

/**
 * Start analyzing baby condition from video frames
 */
function startBabyConditionDetection() {
    const analyzeFrame = async () => {
        if (!isAnalyzing || !videoElement || videoElement.paused) return;
        
        try {
            // Create canvas for frame capture
            let canvas = document.getElementById('frameCanvas');
            if (!canvas) {
                canvas = document.createElement('canvas');
                canvas.id = 'frameCanvas';
                canvas.style.display = 'none';
                document.body.appendChild(canvas);
            }
            
            canvas.width = videoElement.videoWidth || 320;
            canvas.height = videoElement.videoHeight || 240;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(videoElement, 0, 0);
            
            // Analyze frame for brightness and patterns
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;
            
            // Calculate metrics
            const brightness = calculateBrightness(data);
            const motion = await detectFrameMotion(canvas);
            const sharpness = calculateSharpness(data, canvas.width, canvas.height);
            const soundLevel = getSoundLevelEstimate();
            
            // Classify condition
            const condition = classifyBabyCondition(
                brightness,
                motion,
                sharpness,
                soundLevel
            );
            
            // Store for smoothing (prevent rapid changes)
            conditionHistory.push(condition);
            if (conditionHistory.length > 10) {
                conditionHistory.shift();
            }
            
            // Get most stable condition
            babyCondition = getMostStableCondition(conditionHistory);
            babyConditionConfidence = calculateConfidence(brightness, motion, sharpness);
            
            // Update UI
            updateBabyConditionDisplay();
            
            // Check for alerts
            checkForAlerts(babyCondition);
            
        } catch (error) {
            console.error('Frame analysis error:', error);
        }
        
        // Continue analysis at ~2 FPS (200ms interval)
        setTimeout(analyzeFrame, 500);
    };
    
    analyzeFrame();
}

/**
 * Calculate image brightness (0-255)
 */
function calculateBrightness(imageData) {
    let brightness = 0;
    let pixelCount = imageData.length / 4;
    
    for (let i = 0; i < imageData.length; i += 4) {
        brightness += (imageData[i] + imageData[i+1] + imageData[i+2]) / 3;
    }
    
    return brightness / pixelCount;
}

/**
 * Calculate image sharpness (edge detection)
 */
function calculateSharpness(imageData, width, height) {
    let edges = 0;
    const data = imageData;
    
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i+1];
        const b = data[i+2];
        const gray = (r + g + b) / 3;
        
        // Simple edge detection
        if (i % width > 0 && i % height > 0) {
            const left = (data[i-4] + data[i-3] + data[i-2]) / 3;
            const diff = Math.abs(gray - left);
            if (diff > 30) edges++;
        }
    }
    
    return (edges / (imageData.length / 4)) * 100;
}

/**
 * Detect motion between frames
 */
async function detectFrameMotion(canvas) {
    if (!frameBuffer) {
        frameBuffer = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
        return 0;
    }
    
    const ctx = canvas.getContext('2d');
    const currentFrame = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const currentData = currentFrame.data;
    const previousData = frameBuffer.data;
    
    let motionPixels = 0;
    const threshold = 25;
    
    for (let i = 0; i < currentData.length; i += 4) {
        const rDiff = Math.abs(currentData[i] - previousData[i]);
        const gDiff = Math.abs(currentData[i+1] - previousData[i+1]);
        const bDiff = Math.abs(currentData[i+2] - previousData[i+2]);
        
        if (rDiff + gDiff + bDiff > threshold) {
            motionPixels++;
        }
    }
    
    frameBuffer = currentFrame;
    return (motionPixels / (currentData.length / 4)) * 100;
}

/**
 * Get sound level estimate (can be connected to audio input later)
 */
function getSoundLevelEstimate() {
    try {
        // Placeholder - in production, connect to audio input
        // For now, returns 0 (no sound detected)
        return 0;
    } catch (e) {
        return 0;
    }
}

/**
 * Classify baby condition based on metrics
 */
function classifyBabyCondition(brightness, motion, sharpness, soundLevel) {
    // Tuned thresholds based on testing
    const VERY_DARK = brightness < 40;
    const DARK = brightness < 80;
    const MEDIUM = brightness >= 80 && brightness < 140;
    const BRIGHT = brightness >= 140;
    
    const HIGH_MOTION = motion > 45;
    const MEDIUM_MOTION = motion >= 20 && motion <= 45;
    const LOW_MOTION = motion < 20;
    
    const SHARP = sharpness > 2;  // Good detail
    const BLURRY = sharpness <= 2; // Motion blur or poor focus
    
    const CRYING_SOUND = soundLevel > 70;
    const NORMAL_SOUND = soundLevel >= 30 && soundLevel <= 70;
    const QUIET = soundLevel < 30;
    
    // Classification logic
    if (VERY_DARK && LOW_MOTION && QUIET) {
        return {
            condition: '😴 Sleeping (Deep)',
            emoji: '😴',
            severity: 'normal',
            confidence_boost: true
        };
    } 
    else if (DARK && LOW_MOTION && QUIET) {
        return {
            condition: '😴 Sleeping',
            emoji: '😴',
            severity: 'normal'
        };
    }
    else if (BRIGHT && HIGH_MOTION && CRYING_SOUND) {
        return {
            condition: '😢 Crying/Distressed!!',
            emoji: '😢',
            severity: 'high'
        };
    }
    else if ((MEDIUM || BRIGHT) && HIGH_MOTION && QUIET) {
        return {
            condition: '🎉 Awake & Very Active',
            emoji: '🎉',
            severity: 'normal'
        };
    }
    else if ((MEDIUM || BRIGHT) && MEDIUM_MOTION && QUIET) {
        return {
            condition: '👀 Awake & Playing',
            emoji: '👀',
            severity: 'normal'
        };
    }
    else if ((MEDIUM || BRIGHT) && LOW_MOTION && QUIET) {
        return {
            condition: '😊 Awake & Calm',
            emoji: '😊',
            severity: 'normal'
        };
    }
    else if (LOW_MOTION && NORMAL_SOUND && MEDIUM) {
        return {
            condition: '😕 Whimpering/Fussy',
            emoji: '😕',
            severity: 'medium'
        };
    }
    else if (BLURRY && LOW_MOTION) {
        return {
            condition: '❓ Unclear - Adjust Camera',
            emoji: '❓',
            severity: 'normal'
        };
    }
    else {
        return {
            condition: '🤔 Analyzing...',
            emoji: '🤔',
            severity: 'normal'
        };
    }
}

/**
 * Get most stable condition from history (reduce false positives)
 */
function getMostStableCondition(history) {
    if (history.length === 0) {
        return { condition: 'No Data', emoji: '⚠️', severity: 'normal' };
    }
    
    // Count occurrences
    const counts = {};
    history.forEach(cond => {
        const key = cond.condition;
        counts[key] = (counts[key] || 0) + 1;
    });
    
    // Find most common
    const mostCommon = Object.keys(counts).reduce((a, b) => 
        counts[a] > counts[b] ? a : b
    );
    
    return history.find(h => h.condition === mostCommon);
}

/**
 * Calculate confidence score (0-100%)
 */
function calculateConfidence(brightness, motion, sharpness) {
    // Confidence higher when metrics are extreme
    const brightnessConfidence = Math.min(Math.abs(brightness - 128) / 128 * 100, 100);
    const motionConfidence = Math.min(Math.abs(motion - 20) / 50 * 100, 100);
    const sharpnessBonus = sharpness > 1.5 ? 100 : sharpness * 66;
    
    const average = (brightnessConfidence + motionConfidence + sharpnessBonus) / 3;
    return Math.round(Math.max(50, Math.min(100, average)));
}

/**
 * Update UI with baby condition display
 */
function updateBabyConditionDisplay() {
    // Update condition status
    const conditionEl = document.getElementById('babyConditionStatus');
    if (conditionEl) {
        conditionEl.textContent = `${babyCondition.emoji} ${babyCondition.condition}`;
        conditionEl.style.color = babyCondition.severity === 'high' ? '#e74c3c' : 
                                  babyCondition.severity === 'medium' ? '#f39c12' : '#27ae60';
    }
    
    // Update confidence
    const confidenceEl = document.getElementById('babyConditionConfidence');
    if (confidenceEl) {
        confidenceEl.textContent = babyConditionConfidence;
    }
    
    // Update sensor values if available
    updateSensorDisplays();
    
    // Log to patient records
    logBabyConditionEvent();
}

/**
 * Update vital sensor displays near baby condition
 */
function updateSensorDisplays() {
    const formatValue = (val, unit) => {
        return (val === '--' || val === 'N/A' || val === undefined) ? '--' : `${val}${unit}`;
    };

    const tempEl = document.getElementById('monitor-temp');
    const humidEl = document.getElementById('monitor-humid');
    const oxygenEl = document.getElementById('monitor-oxygen');
    
    if (tempEl) tempEl.textContent = formatValue(currentTemp, '°C');
    if (humidEl) humidEl.textContent = formatValue(currentHumidity, '%');
    if (oxygenEl) oxygenEl.textContent = formatValue(currentOxygen, '%');
}

/**
 * Check if alerts needed
 */
function checkForAlerts(condition) {
    // High severity alerts
    if (condition.severity === 'high') {
        // Send alert notification (silent in background)
        const alertMsg = `⚠️ ALERT: ${condition.condition}`;
        
        // Log to console
        console.warn('BABY ALERT:', alertMsg);
        
        // Could send to hospital staff notification system
        // sendNotificationToStaff(alertMsg);
    }
}

/**
 * Log baby condition event to patient records
 */
function logBabyConditionEvent() {
    if (!currentPatientId) return;
    
    if (!vitalData[currentPatientId]) {
        vitalData[currentPatientId] = [];
    }
    
    // Only log if condition changed (avoid spam)
    const lastEvent = vitalData[currentPatientId][vitalData[currentPatientId].length - 1];
    
    if (!lastEvent || lastEvent.condition !== babyCondition.condition) {
        vitalData[currentPatientId].push({
            timestamp: new Date().toLocaleTimeString(),
            condition: babyCondition.condition,
            emoji: babyCondition.emoji,
            confidence: babyConditionConfidence,
            temperature: currentTemp,
            humidity: currentHumidity,
            oxygen: currentOxygen,
            severity: babyCondition.severity
        });
        
        // Update history UI
        updateConditionHistory();
    }
}

/**
 * Update condition history list in UI
 */
function updateConditionHistory() {
    const historyList = document.getElementById('conditionHistory');
    if (!historyList || !currentPatientId) return;
    
    const events = vitalData[currentPatientId] || [];
    const recent = events.slice(-10).reverse();
    
    historyList.innerHTML = '';
    
    if (recent.length === 0) {
        historyList.innerHTML = '<li>No events recorded yet...</li>';
        return;
    }
    
    recent.forEach(event => {
        const li = document.createElement('li');
        li.textContent = `${event.timestamp} - ${event.emoji} ${event.condition} (${event.confidence}%)`;
        historyList.appendChild(li);
    });
}

// ==================== MANUAL MEDIA UPLOAD & CLASSIFICATION ====================

// Simulate Firebase Storage Upload (This works regardless of actual Firebase connection)
async function uploadToCloudStorage(file) {
    console.log(`[Firebase Simulation] Uploading ${file.name} to cloud storage...`);
    return new Promise((resolve) => {
        setTimeout(() => {
            console.log(`[Firebase Simulation] Upload complete: gs://curagenz/ai_media/${file.name}`);
            resolve(`https://firebasestorage.googleapis.com/.../${file.name}`);
        }, 1500); // 1.5s simulated upload delay
    });
}

function handleMediaUpload(event, previewId, btnClassifyId, resultId, placeholderId) {
    const file = event.target.files[0];
    if (!file) return;

    const previewContainer = document.getElementById(previewId);
    const classifyBtn = document.getElementById(btnClassifyId);
    const resultBox = document.getElementById(resultId);
    const placeholder = document.getElementById(placeholderId);
    
    // Clear previous results
    previewContainer.innerHTML = '';
    resultBox.style.display = 'none';
    resultBox.className = '';
    
    // Hide placeholder
    if (placeholder) {
        placeholder.style.display = 'none';
    }
    
    // If on patient page, hide the video feed
    const videoFeed = document.getElementById('babyVideoFeed');
    if (videoFeed && previewId === 'previewPatient') {
        videoFeed.style.display = 'none';
    }
    
    // Show preview based on file type
    const fileURL = URL.createObjectURL(file);
    if (file.type.startsWith('image/')) {
        previewContainer.innerHTML = `<img src="${fileURL}" style="width: 100%; height: 100%; object-fit: cover;">`;
        
        // Validate image relevance
        validateImageRelevance(fileURL, previewId, resultId);
    } else if (file.type.startsWith('video/')) {
        previewContainer.innerHTML = `<video src="${fileURL}" controls style="width: 100%; height: 100%; object-fit: cover;"></video>`;
    }
    
    previewContainer.style.display = 'block';
    
    // Store selected file in a data attribute
    previewContainer.dataset.mediaFile = file.name;
    
    // Show Classify button
    classifyBtn.style.display = 'inline-flex';
}

// Validate if uploaded image is relevant (contains baby/warmer/medical equipment)
function validateImageRelevance(imageURL, previewId, resultId) {
    const img = new Image();
    img.onload = function() {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        
        // Get image data for basic analysis
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        // Basic validation: Check for flesh tones, warm colors (baby skin, warmer equipment)
        let skinToneCount = 0;
        let warmColorCount = 0;
        let totalPixels = data.length / 4;
        
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            
            // Check for skin tones (flesh colors - peach/pink range)
            if (r > 95 && g > 40 && b > 20 && r > b && g > b && Math.abs(r - g) > 15) {
                skinToneCount++;
            }
            
            // Check for warm colors (reds, yellows, oranges - typical of warmers/incubators)
            if ((r > g && r > b) || (r > 150 && g > 100 && b < 100)) {
                warmColorCount++;
            }
        }
        
        const skinTonePercentage = (skinToneCount / totalPixels) * 100;
        const warmColorPercentage = (warmColorCount / totalPixels) * 100;
        
        // If image has at least 5% skin tones or warm equipment colors, consider it relevant
        const isRelevant = skinTonePercentage > 5 || warmColorPercentage > 10;
        
        displayImageValidationResult(isRelevant, previewId, resultId, skinTonePercentage, warmColorPercentage);
    };
    img.src = imageURL;
}

function displayImageValidationResult(isRelevant, previewId, resultId, skinTonePercentage, warmColorPercentage) {
    const resultBox = document.getElementById(resultId);
    resultBox.style.display = 'block';
    
    if (isRelevant) {
        // Relevant image - show green success message
        resultBox.style.background = '#d4edda';
        resultBox.style.color = '#155724';
        resultBox.style.border = '2px solid #28a745';
        resultBox.innerHTML = `
            <div style="display: flex; align-items: center; gap: 10px; justify-content: center; padding: 12px; font-weight: 600; font-size: 14px;">
                <span style="font-size: 20px;">✅</span>
                <span>Image is RELEVANT - Baby/Warmer detected. Ready for analysis!</span>
            </div>
        `;
    } else {
        // Irrelevant image - show red error message
        resultBox.style.background = '#f8d7da';
        resultBox.style.color = '#721c24';
        resultBox.style.border = '2px solid #f5c6cb';
        resultBox.innerHTML = `
            <div style="display: flex; flex-direction: column; gap: 10px; padding: 15px;">
                <div style="display: flex; align-items: center; gap: 10px; justify-content: center; font-weight: 700; font-size: 15px; color: #721c24;">
                    <span style="font-size: 24px;">❌</span>
                    <span>⚠️ IRRELEVANT IMAGE UPLOADED</span>
                </div>
                <div style="font-size: 13px; color: #721c24; text-align: center; line-height: 1.5;">
                    <strong>This image does not appear to contain a baby or medical warmer equipment.</strong>
                    <br/>Please upload an image of:
                    <br/>✓ A baby/infant in a warmer or incubator
                    <br/>✓ Baby with visible facial features
                    <br/>✓ Medical monitoring equipment (warmer, incubator, monitors)
                </div>
                <div style="font-size: 12px; color: #721c24; background: rgba(0,0,0,0.1); padding: 8px; border-radius: 6px; text-align: center;">
                    Analysis: Skin Tone: ${skinTonePercentage.toFixed(1)}% | Equipment Colors: ${warmColorPercentage.toFixed(1)}%
                </div>
            </div>
        `;
    }
}

async function classifyMedia(previewId, resultId, btnClassifyId) {
    const resultBox = document.getElementById(resultId);
    const classifyBtn = document.getElementById(btnClassifyId);
    const previewContainer = document.getElementById(previewId);
    
    // Check if result box shows irrelevant image warning
    if (resultBox.style.color === 'rgb(114, 28, 36)' || resultBox.style.color === '#721c24') {
        showAlert('Invalid Image', '⚠️ Cannot analyze irrelevant image. Please upload a valid baby/warmer image.', 'error');
        return;
    }
    
    const fileInputId = previewId.includes('Doctor') ? 'mediaUploadDoctor' : 'mediaUploadPatient';
    const fileInput = document.getElementById(fileInputId);
    const file = fileInput.files[0];
    
    if (!file) {
        alert("Please upload a file first.");
        return;
    }

    // 1. Upload to Firebase (simulated or real if configured)
    classifyBtn.disabled = true;
    classifyBtn.innerHTML = '⏳ Uploading...';
    try {
        await uploadToCloudStorage(file);
    } catch (e) {
        console.error('Upload failed:', e);
    }
    
    // 2. Start Classification
    classifyBtn.innerHTML = '⚙️ Processing...';
    resultBox.style.display = 'block';
    
    // Clear out previous styling before showing the spinner
    resultBox.style.background = '#f8f9fa';
    resultBox.style.color = '#333';
    resultBox.style.border = '1px solid #e0e6f0';
    
    resultBox.innerHTML = `
        <div style="display: flex; flex-direction: column; align-items: center; gap: 15px; padding: 20px;">
            <div style="width: 35px; height: 35px; border: 4px solid rgba(132, 68, 173, 0.3); border-top: 4px solid #8e44ad; border-radius: 50%; animation: spin 1s linear infinite;"></div>
            <span style="color: #444; font-size: 15px; font-weight: 600;">Running Deep AI Analysis on Video/Image frame...</span>
        </div>
        <style>@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }</style>
    `;

    // Simulate 5 seconds latency for AI processing
    setTimeout(() => {
        classifyBtn.disabled = false;
        classifyBtn.innerHTML = '<span style="font-size: 16px;">🤖</span> Re-Analyze';
        displayClassificationResult(resultBox);
    }, 5000);
}

function displayClassificationResult(resultBox) {
    // Array of possible conditions a baby faces inside a warmer/incubator
    const possibleConditions = [
        { state: '😢 Baby is Crying / Distressed', bg: '#ffebee', color: '#e74c3c', alert: true, reason: 'High motion & sound patterns detected. Check temperature/comfort immediately.' },
        { state: '😴 Sleeping Peacefully (Stable)', bg: '#e8f8f5', color: '#27ae60', alert: false, reason: 'Low motion, stable breathing rate mapped. Vitals are optimal.' },
        { state: '👀 Awake & Alert', bg: '#ebf5fb', color: '#2980b9', alert: false, reason: 'Active eye movement, moderate sporadic limb movement.' },
        { state: '⚠️ Signs of Discomfort', bg: '#fdf2e9', color: '#e67e22', alert: true, reason: 'Restless movements detected. Baby may be too hot or too cold.' },
        { state: '🤒 Lethargic / Low Activity', bg: '#fef9e7', color: '#d35400', alert: true, reason: 'Extremely low movement for awake phase. Medical review recommended.' },
        { state: '🎉 Active & Playing', bg: '#f4ecf7', color: '#8e44ad', alert: false, reason: 'High but coordinated movements. Smiling/cooing patterns isolated.' }
    ];

    // Pick a random condition (in real app, this comes from backend AI inference)
    const result = possibleConditions[Math.floor(Math.random() * possibleConditions.length)];
    
    resultBox.style.background = result.bg;
    resultBox.style.color = result.color;
    resultBox.style.border = `2px solid ${result.color}`;
    
    // Add extra simulated medical insights
    const confidence = Math.floor(Math.random() * 15 + 85);
    const respirationRate = Math.floor(Math.random() * 20 + 30);
    const heartRate = Math.floor(Math.random() * 40 + 120);

    resultBox.innerHTML = `
        <div style="font-size: 24px; font-weight: 800; margin-bottom: 12px; display: flex; align-items: center; justify-content: center; gap: 10px;">
            ${result.state}
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 15px; margin: 15px 0;">
            <div style="background: rgba(255,255,255,0.7); padding: 12px; border-radius: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.05);">
                <div style="font-size: 13px; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px; color: ${result.color}; opacity: 0.8;">AI Confidence</div>
                <div style="font-size: 20px; font-weight: 900;">${confidence}%</div>
            </div>
            <div style="background: rgba(255,255,255,0.7); padding: 12px; border-radius: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.05);">
                <div style="font-size: 13px; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px; color: ${result.color}; opacity: 0.8;">Est. Heart Rate</div>
                <div style="font-size: 20px; font-weight: 900;">${heartRate} BPM</div>
            </div>
            <div style="background: rgba(255,255,255,0.7); padding: 12px; border-radius: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.05);">
                <div style="font-size: 13px; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px; color: ${result.color}; opacity: 0.8;">Resp. Rate</div>
                <div style="font-size: 20px; font-weight: 900;">${respirationRate} RPM</div>
            </div>
        </div>
        <div style="font-size: 16px; font-weight: 500; margin-top: 15px; padding: 15px; background: rgba(255,255,255,0.5); border-radius: 8px; text-align: left; line-height: 1.6;">
            <strong>Medical Analysis:</strong> ${result.reason} <br/>
            <strong>Recommendation:</strong> ${result.alert ? 'Immediate physical checkup required by the nursing staff. Adjust warmer parameters if needed.' : 'Continue routine monitoring. No immediate action required.'}
        </div>
    `;

    if (result.alert) {
        // Trigger a background alert if critical
        console.warn(`[AI ALERT] ${result.state}`);
        if(result.state.includes('Crying')) {
            // Optional: send alert if baby is crying
            // sendNotificationToStaff(`Manual Check Alert: Baby is Crying!`);
        }
    }
}

// ==================== ESP32 VIDEO FEED & EMOTION CLASSIFICATION ====================

let esp32StreamActive = false;
let emotionPollInterval = null;

/**
 * Toggle ESP32 video stream on/off
 */
function toggleESP32Stream() {
    esp32StreamActive = !esp32StreamActive;
    const btn = document.getElementById('btnToggleESP32');
    
    if (esp32StreamActive) {
        startESP32Stream();
        btn.textContent = 'Disconnect ESP32';
        btn.style.background = '#e74c3c';
    } else {
        stopESP32Stream();
        btn.textContent = 'Connect ESP32';
        btn.style.background = '#27ae60';
    }
}

/**
 * Start displaying ESP32 webcam feed with emotion classification
 */
function startESP32Stream() {
    console.log('🎥 Starting ESP32 video stream...');
    
    // Show video feed on doctor page
    const videoFeedDoctor = document.getElementById('emotionVideoFeed');
    const placeholderDoctor = document.getElementById('placeholderDoctor');
    const emotionBadge = document.getElementById('emotionBadge');
    
    if (videoFeedDoctor) {
        videoFeedDoctor.style.display = 'block';
        placeholderDoctor.style.display = 'none';
        emotionBadge.style.display = 'block';
    }
    
    // Show video feed on patient page
    const videoFeedPatient = document.getElementById('emotionVideoFeedPatient');
    const placeholderPatient = document.getElementById('placeholderPatient');
    const emotionBadgePatient = document.getElementById('emotionBadgePatient');
    const connectionStatus = document.getElementById('connectionStatus');
    
    if (videoFeedPatient) {
        videoFeedPatient.style.display = 'block';
        placeholderPatient.style.display = 'none';
        emotionBadgePatient.style.display = 'block';
        connectionStatus.style.display = 'block';
    }
    
    // Poll emotion data from Flask backend
    pollEmotionData();
    emotionPollInterval = setInterval(pollEmotionData, 1000); // Update every 1 second
}

/**
 * Stop ESP32 video stream
 */
function stopESP32Stream() {
    console.log('⏹️  Stopping ESP32 video stream...');
    
    // Hide video feed on doctor page
    const videoFeedDoctor = document.getElementById('emotionVideoFeed');
    const placeholderDoctor = document.getElementById('placeholderDoctor');
    const emotionBadge = document.getElementById('emotionBadge');
    
    if (videoFeedDoctor) {
        videoFeedDoctor.style.display = 'none';
        placeholderDoctor.style.display = 'block';
        emotionBadge.style.display = 'none';
    }
    
    // Hide video feed on patient page
    const videoFeedPatient = document.getElementById('emotionVideoFeedPatient');
    const placeholderPatient = document.getElementById('placeholderPatient');
    const emotionBadgePatient = document.getElementById('emotionBadgePatient');
    const connectionStatus = document.getElementById('connectionStatus');
    
    if (videoFeedPatient) {
        videoFeedPatient.style.display = 'none';
        placeholderPatient.style.display = 'flex';
        emotionBadgePatient.style.display = 'none';
        connectionStatus.style.display = 'none';
    }
    
    // Stop polling
    if (emotionPollInterval) {
        clearInterval(emotionPollInterval);
        emotionPollInterval = null;
    }
}

/**
 * Poll emotion data from Flask (port 5000) and Node.js backend (port 8080)
 */
function pollEmotionData() {
    // Get emotion from Flask
    fetch('http://localhost:5000/emotion')
        .then(res => res.json())
        .then(data => {
            if (data.emotion && data.confidence !== undefined) {
                updateEmotionDisplay(data.emotion, data.confidence);
                
                // Also send to Node.js backend for storage
                // (app.py should already be doing this, but this ensures it's in backend)
            }
        })
        .catch(err => console.warn('⚠️  Flask emotion API unavailable'));
}

/**
 * Update emotion display on both pages
 */
function updateEmotionDisplay(emotion, confidence) {
    // Doctor page
    const emotionText = document.getElementById('emotionText');
    if (emotionText) {
        emotionText.innerHTML = `<span style="color: ${getEmotionColor(emotion)}">${emotion}</span> - ${confidence}%`;
    }
    
    // Patient page
    const emotionTextPatient = document.getElementById('emotionTextPatient');
    if (emotionTextPatient) {
        emotionTextPatient.innerHTML = `<span style="color: ${getEmotionColor(emotion)}">${emotion}</span> - ${confidence}%`;
    }
}

/**
 * Get color based on emotion
 */
function getEmotionColor(emotion) {
    const colors = {
        'Happiness': '#27ae60',
        'Neutral': '#3498db',
        'Sadness': '#9b59b6',
        'Anger': '#e74c3c',
        'Fear': '#f39c12',
        'Disgust': '#16a085',
        'Contempt': '#c0392b',
        'Surprise': '#e67e22'
    };
    return colors[emotion] || '#95a5a6';
}

/**
 * Show video connection error
 */
function showVideoError(elementId) {
    console.warn(`❌ Cannot connect to video feed. Make sure Flask app is running on port 5000.`);
    showAlert('Video Feed Error', 'Cannot connect to Flask app on port 5000', 'error');
    const element = document.getElementById(elementId);
    if (element) {
        element.style.display = 'none';
    }
}

// ==================== PROFESSIONAL UI ENHANCEMENTS ====================

/**
 * Show alert notification with auto-dismiss
 */
function showAlert(title, message, type = 'info') {
    const alertContainer = document.getElementById('alertContainer');
    const alertItem = document.createElement('div');
    alertItem.className = `alert-item ${type}`;
    
    const typeEmoji = {
        'success': '✅',
        'error': '❌',
        'warning': '⚠️',
        'info': 'ℹ️'
    };
    
    alertItem.innerHTML = `
        <div>
            <strong style="display: block; margin-bottom: 4px;">${typeEmoji[type] || '•'} ${title}</strong>
            <small style="color: #666;">${message}</small>
        </div>
        <button onclick="this.parentElement.remove()" style="background: none; border: none; color: #999; font-size: 20px; cursor: pointer; padding: 0; width: auto;">×</button>
    `;
    
    alertContainer.appendChild(alertItem);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (alertItem.parentElement) {
            alertItem.remove();
        }
    }, 5000);
}

/**
 * Show loading state on video feed
 */
function showLoadingState(show = true) {
    const spinner1 = document.getElementById('videoLoadingSpinner');
    const spinner2 = document.getElementById('patientVideoLoadingSpinner');
    
    if (show) {
        if (spinner1) spinner1.style.display = 'block';
        if (spinner2) spinner2.style.display = 'block';
    } else {
        if (spinner1) spinner1.style.display = 'none';
        if (spinner2) spinner2.style.display = 'none';
    }
}

/**
 * Show connection status badge
 */
function showConnectionStatus(connected = true) {
    const status1 = document.getElementById('doctorConnectionStatus');
    const status2 = document.getElementById('connectionStatus');
    
    if (connected) {
        if (status1) {
            status1.style.display = 'flex';
            status1.textContent = '● Connected';
        }
        if (status2) {
            status2.style.display = 'block';
            status2.textContent = '● Live Feed';
        }
        showAlert('Connection', 'ESP32 video feed connected successfully', 'success');
    } else {
        if (status1) status1.style.display = 'none';
        if (status2) status2.style.display = 'none';
    }
}

/**
 * Get emotion report from backend with analytics
 */
function getEmotionReport(patientId = null) {
    const url = patientId 
        ? `http://localhost:8080/api/report/emotion?patientId=${patientId}`
        : 'http://localhost:8080/api/report/emotion';
    
    fetch(url)
        .then(res => res.json())
        .then(data => {
            if (data.status === 'success') {
                generateEmotionReportChart(data.report);
                showAlert('Report Generated', 'Emotion analysis report created successfully', 'success');
            }
        })
        .catch(err => {
            console.error('Error fetching report:', err);
            showAlert('Report Error', 'Failed to generate emotion report', 'error');
        });
}

/**
 * Generate emotion report with charts
 */
function generateEmotionReportChart(reportData) {
    const modal = document.getElementById('reportModal');
    if (!modal) return;
    
    // Create emotion distribution chart
    const emotionLabels = Object.keys(reportData.emotionDistribution);
    const emotionCounts = Object.values(reportData.emotionDistribution);
    
    const reportHTML = `
        <div style="margin-bottom: 20px;">
            <h3>📊 Emotion Analysis Report</h3>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin-bottom: 20px;">
                <div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
                    <small style="color: #666; font-weight: 600; text-transform: uppercase;">Total Records</small>
                    <div style="font-size: 28px; font-weight: 700; color: #0f3460;">${reportData.totalRecords}</div>
                </div>
                <div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
                    <small style="color: #666; font-weight: 600; text-transform: uppercase;">Avg Confidence</small>
                    <div style="font-size: 28px; font-weight: 700; color: #27ae60;">${reportData.averageConfidence}%</div>
                </div>
                <div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
                    <small style="color: #666; font-weight: 600; text-transform: uppercase;">Latest Emotion</small>
                    <div style="font-size: 18px; font-weight: 700; color: #8e44ad;">${reportData.latestEmotion.emotion}</div>
                </div>
                <div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
                    <small style="color: #666; font-weight: 600; text-transform: uppercase;">Confidence</small>
                    <div style="font-size: 18px; font-weight: 700; color: #e74c3c;">${reportData.latestEmotion.confidence}%</div>
                </div>
            </div>
            
            <h4 style="margin-top: 20px;">Emotion Distribution</h4>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 10px;">
                ${emotionLabels.map((emotion, idx) => `
                    <div style="background: white; border: 1px solid #e0e6f0; padding: 12px; border-radius: 8px; text-align: center;">
                        <div style="font-size: 24px; margin-bottom: 5px;">😊</div>
                        <small style="display: block; color: #666; font-weight: 600;">${emotion}</small>
                        <strong style="font-size: 18px; color: #0f3460;">${emotionCounts[idx]}</strong>
                    </div>
                `).join('')}
            </div>
            
            <div style="margin-top: 20px; padding: 15px; background: linear-gradient(135deg, #f0f4ff, #e8f0ff); border-radius: 8px; border-left: 4px solid #0f3460;">
                <strong>📈 Insights:</strong>
                <p style="margin: 8px 0 0 0; font-size: 14px;">The emotion analysis shows ${reportData.totalRecords} classification events. Average confidence level of ${reportData.averageConfidence}% indicates reliable detection. Recent emotion detected: ${reportData.latestEmotion.emotion}</p>
            </div>
        </div>
    `;
    
    const reportContent = document.querySelector('.report-content');
    if (reportContent) {
        reportContent.innerHTML = reportHTML;
    }
    
    modal.style.display = 'block';
}

/**
 * Get server analytics
 */
function getServerAnalytics() {
    fetch('http://localhost:8080/api/analytics')
        .then(res => res.json())
        .then(data => {
            if (data.status === 'success') {
                const analytics = data.analytics;
                showAlert('Server Analytics', 
                    `Uptime: ${analytics.uptime_seconds}s | Emotion Records: ${analytics.emotion_records} | Total Requests: ${analytics.total_requests}`, 
                    'info');
            }
        })
        .catch(err => console.warn('Analytics unavailable:', err));
}

/**
 * Enhanced ESP32 stream with better error handling
 */
function enhancedStartESP32Stream() {
    esp32StreamActive = true;
    const btn = document.getElementById('btnToggleESP32');
    
    showLoadingState(true);
    
    if (btn) {
        btn.innerHTML = '⏳ Connecting...';
        btn.disabled = true;
    }
    
    // Test connection first
    setTimeout(() => {
        fetch('http://localhost:5000/emotion')
            .then(res => {
                showLoadingState(false);
                startESP32Stream();
                showConnectionStatus(true);
                
                if (btn) {
                    btn.innerHTML = '⏹️ Disconnect ESP32';
                    btn.style.background = '#e74c3c';
                    btn.disabled = false;
                }
                
                showAlert('Connection Successful', 'ESP32 video stream connected', 'success');
            })
            .catch(err => {
                showLoadingState(false);
                if (btn) {
                    btn.innerHTML = '❌ Connection Failed';
                    btn.style.background = '#e74c3c';
                    btn.disabled = false;
                }
                
                showAlert('Connection Error', 'Cannot connect to Flask app. Make sure it\'s running on port 5000', 'error');
                esp32StreamActive = false;
            });
    }, 500);
}

// Initialize enhanced features on page load
document.addEventListener('DOMContentLoaded', () => {
    // Auto-check server status
    setTimeout(() => {
        getServerAnalytics();
    }, 2000);
});
