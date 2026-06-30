# CURAGENZ Medical Dashboard - Testing Guide

## Patient Login Flow Test

### Step 1: Open Browser Developer Tools
1. Open `index.html` in your browser
2. Press **F12** to open Developer Tools
3. Go to the **Console** tab
4. Clear any existing messages (clear() command)

### Step 2: Test Patient Login
1. On the login page, you should see:
   - Two buttons at the bottom: "DOCTOR" (active, highlighted) and "PATIENT"
   - A login form with email/username and password fields
   - Form title saying "Doctor Login"

2. **Click the PATIENT button**
   - Expected: Form title changes to "Patient Login"
   - Expected: PATIENT button becomes highlighted/active
   - Check Console: Should see log "Login type switched to: patient"

3. **Enter any credentials** (they don't need to be real)
   - Email: `patient@example.com`
   - Password: `test123`
   - Check "Remember me" (optional)

4. **Click CONTINUE TO DASHBOARD button**
   - Expected: You should see multiple alerts appearing (this is for debugging):
     - Alert 1: Shows the current login type
     - Alert 2: Shows navigation progress
   - Check Console: Should see multiple logs starting with:
     - "Login attempt with currentLoginType: patient"
     - "Initializing patient monitoring..."
     - "Navigating to patient monitoring page"
   - Expected: The page should change to show the patient monitoring dashboard

### Step 3: Verify Patient Dashboard
Once the patient page loads, you should see:
- **Top Bar (Navbar)**:
  - CURAGENZ logo on the left
  - Title "CURAGENZ - Baby Monitor"
  - SEND ALERT button (red)
  - LOGOUT button

- **Main Content (Patient Monitor)**:
  - **Left Column**: Live Video Feed (dark video placeholder with 📹 icon)
  - **Right Column**: 
    - Essential Parameters (Temperature, Humidity, Oxygen Rate with real-time values)
    - Equipment Status (Fan, Humidifier, Heater with status indicators)
  - **Bottom Sections**:
    - Baby Condition Status (showing overall status)
    - AI Health Assistant (chat interface)

### Step 4: Debug Troubleshooting

If the patient page does NOT appear, check the Console tab for errors:

#### Error: "Page element not found: patientMonitoringPage"
- **Cause**: The HTML div with `id="patientMonitoringPage"` could not be found
- **Fix**: Verify the index.html file contains a div labeled `<div id="patientMonitoringPage" class="page">`

#### Error: "currentLoginType" is undefined
- **Cause**: Global variable not initialized properly
- **Fix**: Check that script.js has `let currentLoginType = 'doctor';` at the top

#### No logs appearing in console
- **Cause**: JavaScript might not be loading
- **Fix**: Check browser console for syntax errors, refresh page (Ctrl+F5), check that script.js link exists in HTML

#### Page stays on login screen
- **Cause**: navigateToPage function not executing or CSS display issue
- **Check**:
  1. In Console, type: `currentLoginType` - should show "patient"
  2. Check if any JavaScript errors are displayed
  3. Try clicking patient button again - title should change
  4. Check Network tab - make sure script.js loaded successfully

### Step 5: Test Doctor Login (for comparison)
1. Refresh the page (F5)
2. **Click DOCTOR button** (should already be active by default)
3. Enter credentials and click CONTINUE
4. Expected: Should navigate to Doctor Dashboard (not Patient Dashboard)
5. Doctor page should show:
   - Profile section with doctor details
   - Hospital information
   - Patient list with 35 entries
   - Option to view patient details

### Console Commands for Manual Testing
If you want to manually test without clicking buttons, run these in the Console:

```javascript
// Test 1: Switch to patient login
switchLoginType('patient');
console.log('Current login type:', currentLoginType);

// Test 2: Initialize patient page
initializePatientMonitoring();

// Test 3: Navigate to patient page
navigateToPage('patientMonitoringPage');

// Test 4: Check patient monitoring page element
console.log('Patient page element:', document.getElementById('patientMonitoringPage'));
console.log('Patient page display:', window.getComputedStyle(document.getElementById('patientMonitoringPage')).display);
```

### Expected Console Output
When you click PATIENT and then CONTINUE, you should see logs like this:

```
Login type switched to: patient
Form title updated, currentLoginType is now: patient
Login attempt with currentLoginType: patient
Initializing patient monitoring...
Set baby name: Baby Arjun age: 5
Found elements - temp: true humid: true oxygen: true chat: true
Set temp value
Set humidity value
Set oxygen value
Set chat message
Patient monitoring initialized successfully
Navigating to page: patientMonitoringPage
Found 5 pages total
Deactivated page: loginPage
Deactivated page: doctorPage
Deactivated page: patientListPage
Deactivated page: patientDetailPage
Target page element: found
Added active class to patientMonitoringPage
Page display style: block
```

## Need Help?
If you're still not seeing the patient page:
1. **Open the Console** (F12) and share the error messages you see
2. **Check if the patient monitoring page shows** - sometimes it renders but CSS makes it hard to see
3. **Try refreshing the page** (Ctrl+F5) to clear cache
4. ** Test with a different browser** to rule out browser-specific issues

---

## Summary
The patient login flow should work as follows:
1. Click PATIENT button → Form title changes to "Patient Login"
2. Enter any credentials
3. Click CONTINUE → Patient Monitoring Dashboard appears
4. Dashboard shows baby's real-time health parameters and AI assistant

If any step fails, consul the Console for error messages and refer to the Troubleshooting section above.
