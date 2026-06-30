# CURAGENZ - Hospital Management Dashboard

## Project Overview
CURAGENZ is a professional medical dashboard system designed for doctors and patients in hospital neonatal care units. It features a comprehensive infant monitoring system with real-time parameter tracking, equipment status monitoring, and comprehensive reporting capabilities.

## 📋 Features

### Page 1: Login Page
- **Dual Login Options**: Separate login interfaces for DOCTORS and PATIENTS
- **Credentials**: 
  - Username: `WARMER`
  - Password: `151`
- **Security Features**:
  - Real-time password validation
  - Red error message for incorrect credentials
  - Forgot Password functionality with email reset
- **Professional Design**: Modern gradient interface with smooth animations

### Page 2: Doctor Professional Dashboard
This page is divided into 3 main sections accessible via sidebar:

#### Profile Section
- Doctor's personal information (Name: Dr. Rajesh Kumar)
- Age: 45 Years
- Date of Birth: 15th March, 1981
- Joined Date: 10th January, 2015
- License ID and Specialization
- **Continue Button**: Takes to patient list page

#### Hospital Details Section
- Government Medical Hospital - Neonatal Care Unit
- Founded Year: 1985
- Total Beds: 150
- Neonatal Unit Beds: 45
- Monthly Patient Count: 127

#### Equipment Management
- **Warmers**: 12 total, 8 active, 2 in maintenance, 1 active alert
- **Incubators**: 18 total, 15 active, 1 in maintenance, 2 active alerts
- **Monitors**: 25 total, 22 active, 1 in maintenance, 0 active alerts

#### Achievements Section
- Best Neonatal Care Provider 2023
- MD (Pediatrics) from Delhi Medical University
- DNB (Neonatology) from National Board of Examinations
- Advanced NICU Training Certification
- Excellence Award and Research Publications

#### Additional Features
- **Notification Icon** (Top Right): Shows 3 alerts related to warmers and incubators
- **Logout Button**: Returns to login page with confirmation
- **Notification Panel**: Displays warnings and system updates

### Page 3: Infant Monitoring List
- **Dynamic Table** with 35 rows of infant patients
- **Columns**:
  - Serial Number
  - Patient ID (INF-xxxx format)
  - Infant Name
  - Days Since Born
  - Medical Problem/Condition
  - Temperature (°C) - Suitable for infants
  - Humidity (%) - Incubator/Warmer humidity
  - Oxygen Rate (%) - SpO2 saturation
  - Status (Normal/Warning/Critical)
  - View Button - Access individual patient details

- **Generated Data**: 35 realistic patient records with random but appropriate parameters
- **Status Indicators**: Color-coded status system
- **Back Navigation**: Return to doctor profile

### Page 4: Individual Patient Monitoring Page

#### Video Feed Section
- **Live Video Placeholder**: ESP32 Webcam feed display
- **Upload Image Button**: For uploading images from live feed
- **Real-Time Parameters** displayed with:
  - Temperature (°C) - Shows 36.8°C, normal range 36.5-37.5°C
  - Humidity (%) - Shows 60%, normal range 50-70%
  - Oxygen Rate (%) - Shows 97%, normal range >95%
  - Auto-updating values every 3 seconds

#### Equipment Status Section
- **Fan Status**: 🟢 Running
- **Humidifier Status**: 🟢 Working
- **Heater Status**: 🟢 On
- **Operating Hours**: Dynamic counter (8+ hours)

#### Report Generation
- **Generate Report Button**: Creates comprehensive patient report
- **Report Includes**:
  - Patient name and ID
  - Age in days
  - Report timestamp
  - Parameter summaries with averages
  - Equipment performance status
  - Clinical notes
  - Print and Download options (PDF)

## 🚀 How to Use

### 1. Opening the Application
- Open `index.html` in any modern web browser (Chrome, Firefox, Safari, Edge)
- File menu → Open File → Select `index.html`

### 2. Login
1. You'll see the login page with two tabs: DOCTOR LOGIN and PATIENT LOGIN
2. Enter credentials:
   - Username: `WARMER`
   - Password: `151`
3. Click **CONTINUE**
4. If password is incorrect, red error message appears
5. Click **Forgot Password?** to reset (uses email verification)

### 3. Doctor Dashboard
1. Once logged in, view your profile information
2. Click menu items on the left sidebar:
   - **Profile** - View personal details
   - **Hospital Details** - See facility and equipment status
   - **Achievements** - View certifications and awards
3. Check notifications by clicking the bell icon (🔔) in top right
4. Click **CONTINUE** to view patient list

### 4. Patient List
1. See all 35 infants currently under care
2. View vital parameters at a glance
3. Check patient status (Normal/Warning/Critical)
4. Click **VIEW** button to access detailed monitoring

### 5. Patient Monitoring
1. Real-time parameters update automatically every 3 seconds
2. Monitor:
   - Temperature trends
   - Humidity levels
   - Oxygen saturation
3. Check equipment operational status
4. Click **Generate Report** to create patient report
5. **Print** or **Download PDF** of the report
6. Click **← Back to List** to return to patient list

### 6. Logout
- Click **LOGOUT** button in any page
- Confirm logout
- Returns to login page

## 🎨 Design Features

### Color Scheme
- **Primary**: Purple gradient (#667eea → #764ba2)
- **Secondary**: Dark gray (#2c3e50)
- **Accent**: Red for alerts (#e74c3c)
- **Success**: Green (#27ae60)
- **Info**: Blue (#3498db)

### Responsive Design
- **Desktop Optimized**: Full feature set on larger screens
- **Tablet Friendly**: Adjusted layouts for medium screens
- **Mobile Responsive**: Functional on smartphones with adapted navigation
- **Smooth Animations**: All transitions are smooth and professional

### Typography
- **Font**: Segoe UI, Tahoma, Geneva (Modern sans-serif)
- **Headers**: Bold, large sizes for emphasis
- **Body Text**: Clear, readable 13-14pt size
- **Professional Look**: Healthcare-industry appropriate styling

## 📊 Patient Data

### Randomly Generated Realistic Data
Each of 35 patients has:
- **Unique Patient ID**: INF-2025 through INF-2059
- **Name**: Realistic Indian infant names
- **Age**: 1-28 days since birth
- **Medical Conditions**: 
  - Respiratory Distress
  - Jaundice
  - Low Birth Weight
  - Sepsis Risk
  - Feeding Issues
  - And more conditions relevant to neonatal care

### Vital Parameters
- **Temperature**: 36.5-38.0°C (infant-appropriate)
- **Humidity**: 50-70% (incubator/warmer range)
- **Oxygen Rate**: 92-100% (SpO2 saturation)

## ⚙️ Technical Details

### Files Included
1. **index.html** - Main structure of all pages
2. **styles.css** - Complete styling (1400+ lines)
3. **script.js** - All interactive functionality
4. **README.md** - This documentation

### No External Dependencies
- Pure HTML5, CSS3, and vanilla JavaScript
- No libraries or frameworks required
- Works offline after loading
- Lightweight and fast loading

### Browser Compatibility
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🔒 Security Notes

### Current Implementation
- Credentials hardcoded for demonstration: Username: WARMER, Password: 151
- Forgot password shows alert (email integration not included)
- No actual backend or database

### Production Recommendations
1. Implement proper authentication server
2. Use JWT tokens for session management
3. Hash passwords using bcrypt or similar
4. Implement 2-factor authentication
5. Use HTTPS for all connections
6. Add role-based access control (RBAC)
7. Integrate real database (PostgreSQL, MongoDB)
8. Add audit logging for all actions
9. Implement rate limiting on login attempts
10. Add encryption for sensitive data

## 📱 Device Support

- **Desktop/Laptop**: Full functionality, optimized experience
- **Tablets**: All features accessible, touch-friendly buttons
- **Mobile Phones**: Responsive design, stacked layouts
- **Print**: Generate and print reports with proper formatting

## 🎯 Use Cases

1. **Doctor Monitoring**: View multiple patient vital signs at once
2. **Shift Handoff**: Generate reports for incoming staff
3. **Patient Assessment**: Access individual patient details quickly
4. **Equipment Tracking**: Monitor warmer and incubator availability
5. **Compliance**: Generate time-stamped reports for medical records
6. **Alerts**: Receive notifications for critical changes

## 🚀 Future Enhancements

1. Real ESP32 camera integration via WebSocket
2. Database backend for persistent storage
3. Multi-user support with different roles
4. Real-time alerts and notifications
5. Patient history and trends analysis
6. Integration with hospital EHR systems
7. SMS/Email notifications to staff
8. Mobile app version
9. Advanced analytics and dashboards
10. Video conferencing for remote consultation

## 📞 Support & Documentation

For more information or customization needs, please refer to:
- Code comments in each file
- HTML structure in index.html
- CSS organization by page in styles.css
- JavaScript functions documented with clear naming

## 📄 License

This project is for educational and demonstration purposes.

---

**Version**: 1.0  
**Created**: 2025  
**Updated**: April 13, 2026
**Application Name**: CURAGENZ - AI POWERED NXT GEN WARMER

Enjoy using CURAGENZ! 🏥💙
