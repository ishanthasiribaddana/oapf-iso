# Firebase Setup Guide for OAPF Meeting Form

This guide explains how to configure Firebase for the OAPF Meeting Participation Request Notice form.

---

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"**
3. Enter a project name (e.g., `oapf-meeting-form`)
4. Enable Google Analytics (optional, can skip for now)
5. Click **"Create project"**

---

## Step 2: Enable Firestore Database

1. In Firebase Console, click **"Build"** → **"Firestore Database"**
2. Click **"Create database"**
3. Select a location (choose closest to your users, e.g., Sri Lanka: `asia-south1`)
4. Choose **"Start in test mode"** (for development)
5. Click **"Enable"**

---

## Step 3: Get Firebase Configuration

1. In Firebase Console, click the **⚙️ (Settings)** icon next to "Project Overview"
2. Select **"General"** tab
3. Scroll down to **"Your apps"** section
4. Click **"Web (</>)"** icon
5. Enter an app nickname (e.g., `OAPF Meeting Form`)
6. **DO NOT** check "Firebase Hosting" (we'll do this separately if needed)
7. Click **"Register app"**
8. Copy the **firebaseConfig** object (it looks like this):

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};
```

---

## Step 4: Update the HTML File

1. Open `meeting-participation-form.html`
2. Find the `firebaseConfig` object around line 417
3. Replace the placeholder values with your actual Firebase config:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_ACTUAL_API_KEY",
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

4. Save the file

---

## Step 5: Configure Firestore Security Rules (Optional but Recommended)

For production, you should set up proper security rules. For now, test mode allows read/write access.

To update rules:
1. Go to **Firestore Database** → **Rules** tab
2. Replace with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true; // Test mode - change for production
    }
  }
}
```

For production, consider:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /meeting_participations/{document=**} {
      allow read, write: if request.auth != null; // Requires authentication
    }
  }
}
```

---

## Step 6: Test the Integration

1. Open `meeting-participation-form.html` in a browser
2. Check the status bar at the bottom — it should show:
   - **🟢 Firebase Connected** — Working
   - **🟡 Local Storage Only** — Config not set correctly
3. Fill out the form and click **"Save Draft"**
4. Click **"Load Draft"** to verify data loads from Firebase
5. Open browser console (F12) to see Firebase logs

---

## Step 7: Optional - Deploy to Firebase Hosting

For a public URL:

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize in your project folder
cd F:\OAPF
firebase init

# Select options:
# - Hosting
# - Use an existing project
# - Select your Firebase project
# - Public directory: . (current folder)
# - Configure as single-page app: No
# - Set up automatic builds: No

# Deploy
firebase deploy
```

Your form will be available at: `https://your-project.web.app`

---

## Data Structure

The form stores data in Firestore collection `meeting_participations`:

| Field | Type | Description |
|-------|------|-------------|
| `id` | number | Timestamp-based unique ID |
| `name` | string | Draft name (from meeting reason) |
| `data` | object | Complete form data |
| `savedAt` | timestamp | Server timestamp |

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| **🟡 Local Storage Only** | Check that `firebaseConfig` values are correctly replaced |
| **"Missing or insufficient permissions"** | Firestore is in locked mode — enable test mode or update rules |
| **"Firebase initialization error"** | Check console for specific error, verify project ID and API key |
| **Data not syncing** | Check browser console for network errors |

---

## Cost

For 50 users, Firebase Free Tier (Spark Plan) is sufficient:
- **50,000 reads/day** — More than enough
- **20,000 writes/day** — More than enough
- **1 GB storage** — More than enough
- **Total cost: $0/month**

---

## Next Steps

Once Firebase is configured:
1. All 50 users can access the same form
2. Drafts are shared across all users
3. Admin can view all submissions via Firebase Console
4. No server maintenance required
