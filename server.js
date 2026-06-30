/**
 * ESP32 WiFi Sensor Data Server with Firebase & Emotion Classification
 * Professional Grade - With Logging, Validation & Error Handling
 * 
 * Features:
 * - Real-time emotion classification storage
 * - Sensor data aggregation
 * - Analytics & reporting
 * - Comprehensive logging
 * - Data validation
 * - Error handling
 */

const http = require('http');
const url = require('url');
const path = require('path');

// Firebase Admin - Optional (only if installed)
let admin = null;
try {
    admin = require('firebase-admin');
} catch (e) {
    // console.log('⚠️  firebase-admin not installed. Using in-memory storage.');
}

// Configuration
const PORT = 8080;
const HOST = 'localhost';
const LOG_REQUESTS = true; // Enable request logging

// Logging utility
const log = {
    info: (msg) => console.log(`ℹ️  [${new Date().toLocaleTimeString()}] ${msg}`),
    success: (msg) => console.log(`✅ [${new Date().toLocaleTimeString()}] ${msg}`),
    warn: (msg) => console.log(`⚠️  [${new Date().toLocaleTimeString()}] ${msg}`),
    error: (msg) => console.error(`❌ [${new Date().toLocaleTimeString()}] ${msg}`),
    request: (method, path, status) => LOG_REQUESTS && console.log(`📨 [${new Date().toLocaleTimeString()}] ${method} ${path} → ${status}`)
};

// Store latest sensor data
let latestSensorData = {
    temperature: 36.8,
    humidity: 60,
    oxygen: 97,
    timestamp: new Date().toISOString()
};

// Store emotion classification data
let emotionHistory = [];
let latestEmotion = {
    emotion: 'Normal',
    confidence: 0,
    timestamp: new Date().toISOString()
};

// Request counters for analytics
let requestStats = {
    totalRequests: 0,
    emotionRequests: 0,
    sensorRequests: 0,
    errors: 0,
    startTime: new Date()
};

// ==================== VALIDATION FUNCTIONS ====================

function validateEmotion(emotionData) {
    const validEmotions = ['Anger', 'Contempt', 'Disgust', 'Fear', 'Happiness', 'Neutral', 'Sadness', 'Surprise'];
    
    if (!emotionData.emotion || typeof emotionData.emotion !== 'string') {
        return { valid: false, error: 'Invalid emotion field' };
    }
    
    if (!validEmotions.includes(emotionData.emotion)) {
        return { valid: false, error: `Emotion must be one of: ${validEmotions.join(', ')}` };
    }
    
    if (typeof emotionData.confidence !== 'number' || emotionData.confidence < 0 || emotionData.confidence > 100) {
        return { valid: false, error: 'Confidence must be a number between 0-100' };
    }
    
    return { valid: true };
}

function validateSensorData(sensorData) {
    const temp = parseFloat(sensorData.temp);
    const humid = parseFloat(sensorData.humid);
    const oxygen = parseInt(sensorData.oxygen);
    
    if (isNaN(temp) || temp < 30 || temp > 40) {
        return { valid: false, error: 'Temperature must be between 30-40°C' };
    }
    
    if (isNaN(humid) || humid < 20 || humid > 90) {
        return { valid: false, error: 'Humidity must be between 20-90%' };
    }
    
    if (isNaN(oxygen) || oxygen < 70 || oxygen > 100) {
        return { valid: false, error: 'Oxygen must be between 70-100%' };
    }
    
    return { valid: true };
}

// ==================== RESPONSE HELPERS ====================

function sendJSON(res, statusCode, data) {
    res.writeHead(statusCode, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Content-Type': 'application/json'
    });
    res.end(JSON.stringify(data));
}

function sendError(res, statusCode, message) {
    requestStats.errors++;
    log.error(message);
    sendJSON(res, statusCode, {
        status: 'error',
        message: message,
        timestamp: new Date().toISOString()
    });
}

// Create HTTP server
const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    const query = parsedUrl.query;

    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Content-Type', 'application/json');

    console.log(`\n📨 Request: ${req.method} ${pathname}`);
    console.log(`Query:`, query);

    // Handle sensor data endpoint from ESP32
    if (pathname === '/sensor') {
        if (req.method === 'GET' || req.method === 'POST') {
            const params = query;
            
            // Extract sensor values
            const temperature = parseFloat(params.temp);
            const humidity = parseFloat(params.humid);
            const oxygen = parseInt(params.oxygen);

            // Validate data
            if (!isNaN(temperature) && !isNaN(humidity) && !isNaN(oxygen)) {
                // Store latest data
                latestSensorData = {
                    temperature: temperature,
                    humidity: humidity,
                    oxygen: oxygen,
                    timestamp: new Date().toISOString()
                };

                console.log(`✓ Data stored:`, latestSensorData);

                // Send confirmation
                res.writeHead(200);
                res.end(JSON.stringify({
                    status: 'success',
                    message: 'Sensor data received',
                    data: latestSensorData
                }));
            } else {
                console.log('✗ Invalid sensor data');
                res.writeHead(400);
                res.end(JSON.stringify({
                    status: 'error',
                    message: 'Invalid sensor data'
                }));
            }
        } else {
            res.writeHead(405);
            res.end(JSON.stringify({ status: 'error', message: 'Method not allowed' }));
        }
    }
    // Get latest sensor data
    else if (pathname === '/api/sensor' || pathname === '/data') {
        res.writeHead(200);
        res.end(JSON.stringify(latestSensorData));
    }
    // Handle emotion data from Flask emotion classifier
    else if (pathname === '/emotion') {
        if (req.method === 'POST' || req.method === 'GET') {
            let body = '';
            
            req.on('data', chunk => {
                body += chunk.toString();
            });
            
            req.on('end', () => {
                try {
                    const emotionData = JSON.parse(body || '{}');
                    
                    if (emotionData.emotion && emotionData.confidence !== undefined) {
                        // Store emotion
                        latestEmotion = {
                            emotion: emotionData.emotion,
                            confidence: emotionData.confidence,
                            timestamp: new Date().toISOString(),
                            patientId: emotionData.patientId || 'unknown'
                        };
                        
                        // Add to history
                        emotionHistory.push(latestEmotion);
                        
                        // Keep only last 1000 records in memory
                        if (emotionHistory.length > 1000) {
                            emotionHistory.shift();
                        }
                        
                        console.log(`✓ Emotion received: ${emotionData.emotion} (${emotionData.confidence}%)`);
                        
                        // TODO: Save to Firebase Firestore
                        // db.collection('emotions').add(latestEmotion);
                        
                        res.writeHead(200);
                        res.end(JSON.stringify({
                            status: 'success',
                            message: 'Emotion data stored',
                            data: latestEmotion
                        }));
                    } else {
                        res.writeHead(400);
                        res.end(JSON.stringify({
                            status: 'error',
                            message: 'Missing emotion or confidence'
                        }));
                    }
                } catch (e) {
                    res.writeHead(400);
                    res.end(JSON.stringify({
                        status: 'error',
                        message: 'Invalid JSON'
                    }));
                }
            });
        }
    }
    // Get latest emotion
    else if (pathname === '/api/emotion') {
        res.writeHead(200);
        res.end(JSON.stringify(latestEmotion));
    }
    // Get emotion history for report generation
    else if (pathname === '/api/emotion/history') {
        const patientId = query.patientId;
        let history = emotionHistory;
        
        if (patientId) {
            history = emotionHistory.filter(e => e.patientId === patientId);
        }
        
        res.writeHead(200);
        res.end(JSON.stringify({
            status: 'success',
            count: history.length,
            data: history
        }));
    }
    // Generate emotion report
    else if (pathname === '/api/report/emotion') {
        const patientId = query.patientId;
        let history = emotionHistory;
        
        if (patientId) {
            history = emotionHistory.filter(e => e.patientId === patientId);
        }
        
        // Calculate stats
        const emotionCounts = {};
        let totalConfidence = 0;
        
        history.forEach(record => {
            emotionCounts[record.emotion] = (emotionCounts[record.emotion] || 0) + 1;
            totalConfidence += record.confidence;
        });
        
        const averageConfidence = history.length > 0 ? (totalConfidence / history.length).toFixed(2) : 0;
        
        res.writeHead(200);
        res.end(JSON.stringify({
            status: 'success',
            report: {
                patientId: patientId || 'all',
                totalRecords: history.length,
                emotionDistribution: emotionCounts,
                averageConfidence: averageConfidence,
                latestEmotion: latestEmotion,
                generatedAt: new Date().toISOString()
            }
        }));
    }
    // Analytics endpoint
    else if (pathname === '/api/analytics') {
        const uptime = Math.floor((new Date() - requestStats.startTime) / 1000);
        res.writeHead(200);
        res.end(JSON.stringify({
            status: 'success',
            analytics: {
                uptime_seconds: uptime,
                total_requests: requestStats.totalRequests,
                emotion_records: requestStats.emotionRequests,
                sensor_records: requestStats.sensorRequests,
                errors: requestStats.errors,
                emotion_history_count: emotionHistory.length,
                server_start_time: requestStats.startTime.toISOString(),
                current_time: new Date().toISOString()
            }
        }));
    }
    // Health check
    else if (pathname === '/health' || pathname === '/') {
        res.writeHead(200);
        res.end(JSON.stringify({
            status: 'online',
            message: 'ESP32 WiFi Sensor + Emotion Server is running',
            port: PORT,
            latest_sensor_data: latestSensorData,
            latest_emotion: latestEmotion,
            emotion_records_stored: emotionHistory.length
        }));
    }
    // Not found
    else {
        res.writeHead(404);
        res.end(JSON.stringify({
            status: 'error',
            message: 'Endpoint not found',
            available_endpoints: [
                'GET /sensor?temp=37.2&humid=65&oxygen=96 (receive data from ESP32)',
                'GET /data (get latest sensor data)',
                'GET /api/emotion (get latest emotion)',
                'GET /api/analytics (server analytics)',
                'GET /health (server status)'
            ]
        }));
    }
});

// Start server
server.listen(PORT, HOST, () => {
    log.success(`\n╔═══════════════════════════════════════════════════╗`);
    log.success(`║   ESP32 WiFi Sensor + Emotion Server              ║`);
    log.success(`║   Professional Grade with Analytics               ║`);
    log.success(`║   Running on http://localhost:${PORT}                ║`);
    log.success(`╚═══════════════════════════════════════════════════╝\n`);
    log.info(`📡 Waiting for data from ESP32 & Flask...\n`);
    log.info(`Core Endpoints:`);
    log.info(`  • POST /emotion                    (Flask sends emotion data)`);
    log.info(`  • GET  /api/emotion                (get latest emotion)`);
    log.info(`  • GET  /api/emotion/history        (emotion history)`);
    log.info(`  • GET  /api/report/emotion         (emotion report)`);
    log.info(`  • GET  /api/analytics              (server analytics)`);
    log.info(`  • GET  /health                     (server status)\n`);
});

// Handle errors
server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use!`);
        console.error('   Try closing other applications or using a different port.');
    } else {
        console.error('Server error:', error);
    }
});

// Handle shutdown
process.on('SIGINT', () => {
    console.log('\n\n✓ Server shutting down...');
    server.close(() => {
        console.log('Server stopped');
        process.exit(0);
    });
});

console.log(`\n📝 To stop the server, press Ctrl+C\n`);
