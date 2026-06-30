# Firebase Integration Architecture

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    BROWSER (Client)                         │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │             index.html (UI)                            │ │
│  │  - Login Form                                          │ │
│  │  - Doctor Dashboard                                    │ │
│  │  - Patient Monitor                                     │ │
│  └────────────────────────────────────────────────────────┘ │
│                          ↓                                    │
│  ┌────────────────────────────────────────────────────────┐ │
│  │          script.js (Business Logic)                    │ │
│  │  ├── handleLogin()          ← Firebase Auth           │ │
│  │  ├── handleLogout()         ← Firebase SignOut        │ │
│  │  ├── loadUserData()         ← Firestore Read          │ │
│  │  ├── loadPatientData()      ← Firestore Read          │ │
│  │  └── savePatientVitals()    ← Firestore Write         │ │
│  └────────────────────────────────────────────────────────┘ │
│                          ↓                                    │
│  ┌────────────────────────────────────────────────────────┐ │
│  │        firebase-config.js (Firebase Setup)            │ │
│  │  ├── initializeApp()                                   │ │
│  │  ├── getAuth()      → Authentication                  │ │
│  │  └── getFirestore() → Database                        │ │
│  └────────────────────────────────────────────────────────┘ │
│                          ↓                                    │
│  ┌────────────────────────────────────────────────────────┐ │
│  │          Firebase SDK (v10.7.0)                       │ │
│  │    (Downloaded from CDN at runtime)                   │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
└─────────────────────────────────────────────────────────────┘
              ↓                                  ↓
      ┌──────────────┐                  ┌──────────────┐
      │ Firebase Auth│                  │  Firestore   │
      │              │                  │   Database   │
      │ - Users      │                  │              │
      │ - Sessions   │                  │ - users/     │
      │ - Passwords  │                  │ - patients/  │
      └──────────────┘                  │ - vitals/    │
                                        └──────────────┘
```

---

## Data Flow Diagram

### **Login Flow**
```
User enters credentials
        ↓
   script.js: handleLogin()
        ↓
   Try Firebase auth
   ├─ Success → Load user data from Firestore
   │           ↓
   │           User Object: { uid, email, role, name }
   │           ↓
   │           Navigate to dashboard
   │
   └─ Failed → Try demo credentials
              ├─ Match → Use demo data
              └─ No match → Show error
```

### **Load Patient Data**
```
Doctor logs in
    ↓
loadPatientData()
    ↓
Query: WHERE parentName == currentUser.email
    ↓
Firestore returns matching patients
    ↓
Update patientData[] array
    ↓
Display in UI
```

### **Save Patient Updates**
```
Doctor updates patient vitals
    ↓
User clicks "Save"
    ↓
savePatientVitals(patientId, vitals)
    ↓
Write to Firestore: patients/{patientId}
    ↓
Success response
    ↓
Show confirmation
```

---

## File Structure

```
AI NXTW/
├── index.html                    ← Main UI (updated: type="module")
├── script.js                     ← Business logic (new Firebase imports)
├── firebase-config.js            ← Firebase initialization (NEW)
├── styles.css                    ← Styling (unchanged)
├── INTEGRATION_SUMMARY.md        ← Summary of changes (NEW)
├── FIREBASE_SETUP.md             ← Complete setup guide (NEW)
├── TESTING_GUIDE.md              ← Testing instructions
├── button_test.html              ← Testing utility
└── logo/                         ← Images

Firebase Backend (Cloud):
└── ai-nxt project
    ├── Authentication
    │   └── Email/Password provider
    ├── Firestore Database
    │   ├── users/ collection
    │   ├── patients/ collection
    │   └── vitals/ sub-collection
    └── Storage (optional)
        └── Profile pictures, reports, etc.
```

---

## Authentication Flow

```
┌─────────────────────────────────────┐
│   User visits index.html            │
└─────────────────────────────────────┘
        ↓
┌─────────────────────────────────────┐
│ onAuthStateChanged() listener runs  │
│ (Checks for existing session)       │
└─────────────────────────────────────┘
        ↓
    ┌───┴───┐
    │       │
 YES│       │NO (Not logged in)
    ↓       ↓
 Auto-   Show Login
Login    Form
    ↓       ↓
 Load   User enters
User    credentials
Data      ↓
    │   signInWithEmailAndPassword
    │   (firebase-config.js)
    │     ↓
    │   ┌─────────┐
    │   │ Success?│
    │   └────┬─┬──┘
    │        │ │
    │      Y │ │ N
    │        ↓ ↓
    │      Load Try Demo
    │      Data Mode
    │        ↓   ↓
    └────────┴───┘
           ↓
    ┌──────────────┐
    │ currentUser  │
    │ populated    │
    └──────────────┘
           ↓
    ┌──────────────┐
    │ Navigate     │
    │ to Dashboard │
    └──────────────┘
```

---

## Firestore Database Schema

```javascript
// Collection: users/
{
  uid: "firebase-uid",
  email: "doctor@hospital.com",
  role: "doctor",  // or "patient"
  name: "Dr. Rajesh Kumar",
  specialization: "Neonatal Care",
  hospitalId: "hospital-1",
  createdAt: timestamp,
  lastLogin: timestamp
}

// Collection: patients/
{
  id: "patient-1",
  parentName: "John Doe",
  parentEmail: "john@example.com",
  babyName: "Baby John",
  babySex: "Male",
  age: "5 days",
  weight: "3.2 kg",
  temperature: 36.8,
  humidity: 60,
  oxygen: 97,
  doctorId: "doctor-uid",
  createdAt: timestamp,
  lastUpdated: timestamp,
  
  // Sub-collection: vitals/
  vitals: {
    "2024-04-14T10:30": {
      temperature: 36.8,
      humidity: 60,
      oxygen: 97,
      notes: "Normal"
    }
  }
}
```

---

## API Endpoints Used

### Firebase Authentication
```javascript
signInWithEmailAndPassword(auth, email, password)
  ← Email/password login
  
signOut(auth)
  ← Logout and clear session
  
onAuthStateChanged(auth, callback)
  ← Listen for login/logout events
```

### Firestore Database
```javascript
getDoc(doc(db, 'users', uid))
  ← Read single user document
  
getDocs(collection(db, 'patients'))
  ← Read all patients
  
setDoc(doc(db, 'patients', id), data, { merge: true })
  ← Update patient data
  
query(collection, where(...))
  ← Query with filters
```

---

## Environment Variables

Currently using hardcoded Firebase config. For production, consider:

```javascript
// Option 1: Environment variables (if using build tool)
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  // ... etc
};

// Option 2: Keep in firebase-config.js (current setup)
// Note: API key is public in web apps by design
// Use Firestore security rules to control access
```

---

## Security Layers

```
Layer 1: Firebase Authentication
  │
  ├─ Email/Password validation
  ├─ Session management
  └─ Token-based access

Layer 2: Firestore Security Rules
  │
  ├─ Role-based access control
  ├─ Document-level permissions
  └─ Field-level encryption (optional)

Layer 3: Data Validation
  │
  ├─ Type checking in script.js
  ├─ Input sanitization
  └─ Error handling
```

---

## Deployment Considerations

### Option 1: Firebase Hosting (Recommended)
```
firebase deploy
  ↓
Your app hosted at: https://ai-nxt.web.app
```

### Option 2: Static Web Server
```
Deploy index.html, script.js, styles.css
firebase-config.js (no backend needed)
```

### Option 3: Docker Container
```docker
FROM nginx:latest
COPY . /usr/share/nginx/html/
```

---

## Monitoring & Debugging

### Browser Console (F12)
```javascript
// Check authentication status
console.log(currentUser);

// Check loaded data
console.log(patientData);

// Manual function calls
await loadPatientData();
await savePatientVitals('patient-1', {...});
```

### Firebase Console
- Monitor authentication usage
- View Firestore reads/writes
- Check error logs
- Analyze performance

---

## Next Optimization Ideas

1. **Real-time Updates** - Use Firestore listeners
2. **Image Upload** - Firebase Storage for photos
3. **Caching** - IndexedDB for offline support
4. **Analytics** - Track user behavior
5. **Cloud Functions** - Server-side logic
6. **Push Notifications** - Cloud Messaging

