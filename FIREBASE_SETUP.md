# Firebase Integration Setup Guide

## ✅ What's Been Set Up

Your frontend is now connected to Firebase! Here's what was integrated:

### 1. **Firebase Configuration** (`firebase-config.js`)
   - Initializes Firebase app with your config
   - Exports Authentication, Firestore, and utilities
   - Uses Firebase SDK v10.7.0 via CDN

### 2. **Authentication Updates** (`script.js`)
   - `handleLogin()` - Authenticates users via Firebase
   - `handleLogout()` - Signs out users from Firebase
   - Fallback to demo mode if Firebase unavailable
   - `onAuthStateChanged()` - Monitors login state automatically

### 3. **Firestore Integration** (`script.js`)
   - `loadUserData()` - Fetch user profile from Firestore
   - `loadPatientData()` - Fetch all patients from Firestore
   - `savePatientVitals()` - Save patient vital signs to Firestore

---

## 🚀 How to Use

### Login with Firebase
Users can now login with their Firebase email/password:
```
Email: user@example.com
Password: yourPassword
```

### Login with Demo Credentials (Fallback)
If Firebase is unavailable, login with demo credentials:
```
Username: WARMER
Password: 151
```

---

## 🔥 Firestore Database Structure

Set up these collections in your Firebase Console:

### 1. `users` Collection
```json
{
  "uid": "user-id",
  "email": "doctor@hospital.com",
  "role": "doctor",
  "name": "Dr. Rajesh Kumar",
  "specialization": "Neonatal Care"
}
```

### 2. `patients` Collection
```json
{
  "id": "patient-id",
  "parentName": "John Doe",
  "babyName": "Baby John",
  "age": "5 days",
  "temperature": 36.8,
  "humidity": 60,
  "oxygen": 97,
  "lastUpdated": "2024-04-14T10:30:00Z"
}
```

### 3. `vitals` Sub-Collection (under `patients`)
```json
{
  "timestamp": "2024-04-14T10:30:00Z",
  "temperature": 36.8,
  "humidity": 60,
  "oxygen": 97,
  "notes": "Normal readings"
}
```

---

## 📝 Step-by-Step Setup in Firebase Console

### 1. Go to Firebase Console
   - Visit: https://console.firebase.google.com
   - Select your project: `ai-nxt`

### 2. Enable Authentication
   - Go to **Authentication** → **Sign-in method**
   - Enable **Email/Password** provider
   - Click **Save**

### 3. Create Firestore Database
   - Go to **Firestore Database**
   - Click **Create Database**
   - Choose **Start in production mode** or **test mode** (for development)
   - Select **us-central1** (or your preferred region)
   - Click **Enable**

### 4. Create Collections and Documents
   ```
   users/
   ├── user-id-1/
   │   ├── email: "doctor@hospital.com"
   │   ├── role: "doctor"
   │   └── name: "Dr. Rajesh Kumar"
   
   patients/
   ├── patient-1/
   │   ├── babyName: "Baby John"
   │   ├── temperature: 36.8
   │   ├── humidity: 60
   │   └── oxygen: 97
   ```

---

## 🔐 Firestore Security Rules (for testing)

For **development/testing only**, use these rules:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;  // WARNING: Unsafe, development only!
    }
  }
}
```

For **production**, use stricter rules:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth.uid == uid;
    }
    match /patients/{patientId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

---

## 🧪 Testing the Integration

### 1. Add Test User in Firebase Console
   - Go to **Authentication** → **Users**
   - Click **Add User**
   - Email: `doctor@hospital.com`
   - Password: `test123456`
   - Click **Create User**

### 2. Test Login
   - Open `index.html` in browser
   - Enter: 
     - Email: `doctor@hospital.com`
     - Password: `test123456`
   - Click **CONTINUE**
   - Check browser console (F12) for logs

### Expected Console Output:
```
Firebase login successful for user: doctor@hospital.com
User data loaded: {email: "...", role: "doctor", ...}
```

---

## 💻 Code Examples

### Fetch and Display Patient Data
```javascript
// In your code, call this after login
const patients = await loadPatientData();
console.log('Loaded patients:', patients);

// Display in your dashboard
patients.forEach(patient => {
    console.log(patient.babyName, '- Temp:', patient.temperature);
});
```

### Save Patient Updates
```javascript
// Save vital signs to Firestore
const vitals = {
    temperature: 36.9,
    humidity: 61,
    oxygen: 98
};

await savePatientVitals('patient-id-1', vitals);
```

### Access Current User
```javascript
if (currentUser) {
    console.log('Logged in as:', currentUser.email);
}
```

---

## ⚠️ Troubleshooting

### Issue: "Module not found" Error
- **Fix**: Ensure `firebase-config.js` is in the same directory as `index.html`

### Issue: Login fails, falls back to demo mode
- **Check**: 
  1. Firebase credentials in `firebase-config.js` are correct
  2. Authentication is enabled in Firebase Console
  3. User exists in Firebase with correct email/password

### Issue: Can't load patient data
- **Check**:
  1. `patients` collection exists in Firestore
  2. Firestore security rules allow reads
  3. User is authenticated before loading data

### Issue: Nothing logged to console
- **Fix**: 
  1. Open browser Developer Tools (F12)
  2. Go to **Console** tab
  3. Refresh page (Ctrl+F5)
  4. Check for any red errors

---

## 🔄 Next Steps

1. **Create test users** in Firebase Authentication
2. **Add sample data** in Firestore with the structure above
3. **Update Firestore security rules** for production
4. **Test login flow** with Firebase credentials
5. **Implement real-time updates** using Firestore listeners (optional)

---

## 📞 Support

For Firebase documentation:
- https://firebase.google.com/docs/web/setup
- https://firebase.google.com/docs/auth/web/password-auth
- https://firebase.google.com/docs/firestore/quickstart

---

**Note**: Your app still works in demo mode if Firebase is unavailable. Use credentials:
- Username: `WARMER`
- Password: `151`
