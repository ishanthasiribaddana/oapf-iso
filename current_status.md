# OAPF Meeting Participation Form — Project Status

**Last Updated:** May 16, 2026

---

## Project Overview

The OAPF Meeting Participation Request Notice is an ISO-styled HTML form for recording meeting participation. It is now deployed to Firebase Hosting with Firebase Firestore for centralized data storage.

**Public URL:** https://oapf-iso-project.web.app

---

## Firebase Configuration

| Setting | Value |
|---------|-------|
| **Project ID** | oapf-iso-project |
| **Project Name** | OAPF-ISO-Project |
| **Auth Domain** | oapf-iso-project.firebaseapp.com |
| **Hosting URL** | https://oapf-iso-project.web.app |
| **Firestore Collection** | meeting_participations |

### Firebase Config (in meeting-participation-form.html)

```javascript
const firebaseConfig = {
    apiKey: "AIzaSyAhP4or9cijGIrhOUsIuIXmvp209ihCUBC",
    authDomain: "oapf-iso-project.firebaseapp.com",
    projectId: "oapf-iso-project",
    storageBucket: "oapf-iso-project.appspot.com",
    messagingSenderId: "237447819297",
    appId: "1:237447819297:web:00306f2f48b46f7033f360"
};
```

**⚠️ Security Note:** These credentials are stored in the HTML file. While this is acceptable for a non-mission-critical internal app, consider moving to environment variables or Firebase Hosting configuration for production security.

---

## File Structure

```
F:\OAPF\
├── meeting-participation-form.html    # Main form file (source)
├── public\
│   ├── index.html                     # Deployed copy of main form
│   ├── login.html                     # Dedicated login page
│   ├── members.json                   # Members data (JSON)
│   ├── oapf-logo.jpg                  # OAPF logo
│   ├── ISO Logo.png                   # ISO logo
│   ├── Ananda_logo.png                # Ananda College logo
│   ├── Ishantha Siribaddana Signature.png
│   └── TS Thushara Sirimanna Signature.jpg
├── firebase.json                      # Firebase Hosting + Firestore config
├── firestore.rules                    # Firestore security rules
├── members.json                       # Members data (source)
├── members.csv                        # Members data (CSV export)
├── import-members.js                  # Script to import members to Firestore
├── convert-excel.js                   # Script to convert Excel to CSV/JSON
├── FIREBASE_SETUP_GUIDE.md            # Setup instructions
├── current_status.md                  # This file
├── Membership Update 20 Sep 23 Chamila version.xlsx  # Source member data
└── ...
```

---

## Deployment Details

### Hosting
- **Provider:** Firebase Hosting
- **Status:** Active
- **URL:** https://oapf-iso-project.web.app
- **Deploy Command:** `npx firebase-tools deploy --project oapf-iso-project`

### Database
- **Provider:** Firebase Firestore
- **Collections:**
  - `meeting_participations` — saved form data
  - `members` — 249 OAPF members (imported from Excel)
  - `document_sequences` — auto-incrementing document numbers
- **Security Rules:** Open access (read/write: true)
- **Free Tier:** Within limits (50 users)

---

## How to Update the Form

### To Make Changes to the Form

1. **Edit the source file:**
   ```
   F:\OAPF\meeting-participation-form.html
   ```

2. **Copy to public directory:**
   ```bash
   copy meeting-participation-form.html public\index.html
   ```

3. **Deploy to Firebase:**
   ```bash
   npx firebase-tools deploy --project oapf-iso-project
   ```

### Quick Deployment Script

```bash
cd F:\OAPF
copy meeting-participation-form.html public\index.html
npx firebase-tools deploy --project oapf-iso-project
```

---

## Features

### Authentication & Login
- **Dedicated login page** at `/login.html`
- **Role-based access control** (user / admin)
- **User credentials:**
  - `msg` / `0218` (role: user)
  - `Erandi` / `0218` (role: user)
  - `Ishantha` / `Java0218#@` (role: admin)
- **Session management** via localStorage
- **Auto-redirect** to login if not authenticated

### Form Features
- ISO 9001:2015 compliant document design
- Meeting information fields (reason, date, time, venue, type, etc.)
- Dynamic participant table (add/remove rows)
- **Participant autocomplete** — search members by first/last name from Firestore database
- Special instructions section
- Authorization section with pre-populated signatories
- Print-optimized layout
- **OAPF, ISO, and Ananda College logos** in document header

### Data Features
- **Firebase Firestore** for centralized storage
- **Save to Database** — saves form permanently to Firestore, auto-downloads PDF, auto-clears form
- **Auto-incrementing document numbers** (OAPF/ADM/MPN/2026/001, 002, etc.)
- **Auto-save** (1.5 second debounce)
- **Draft management** (save/load/delete up to 20 drafts)
- **Export to JSON** for backup
- **LocalStorage fallback** if Firebase unavailable
- **Real-time sync** across all 50 users

### Members Database
- **249 members** imported from Excel (Membership Update 20 Sep 23)
- **Members panel** — searchable table with debounce
- **Fields:** S/No, Title, First Name, Last Name, Full Name, Bank Reference, Date
- **Autocomplete integration** — used in participant names field

### Admin Panel
- **Admin-only access** (visible only to admin role)
- **Reset document sequence** functionality
- **Current sequence display**
- **Admin credentials:** Ishantha / Java0218#@

### UI Features
- Tailwind CSS styling with OAPF brand colors (maroon/gold theme)
- Toast notifications for all actions
- Connection status indicator
- Responsive design
- PDF download (html2pdf.js)

---

## Access & Permissions

### User Access
- **Total Users:** 50 (estimated)
- **Authentication:** Required (login page)
- **Login URL:** https://oapf-iso-project.web.app/login.html
- **Access Control:** Role-based (user / admin)

### Firestore Security Rules
Currently in open access mode:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

**Note:** For production, add authentication-based rules.

---

## Firebase Console Access

1. **Project Console:** https://console.firebase.google.com/project/oapf-iso-project/overview
2. **Firestore Database:** Build → Firestore Database
3. **Hosting:** Build → Hosting
4. **Project Settings:** ⚙️ Settings → General

---

## Cost Summary

### Firebase Free Tier (Spark Plan)
- **Storage:** 1 GB (sufficient for this project)
- **Reads:** 50,000/day (sufficient for 50 users)
- **Writes:** 20,000/day (sufficient for 50 users)
- **Download:** 10 GB/month (sufficient for this project)
- **Monthly Cost:** $0

### Firebase Hosting
- **Bandwidth:** 10 GB/month free
- **Builds:** 125/month free
- **Monthly Cost:** $0

**Total Monthly Cost: $0**

---

## Maintenance Notes

### Regular Tasks
- Monitor Firestore usage in Firebase Console
- Update security rules before production use
- Backup Firestore data periodically (export JSON)
- Test form functionality after updates

### If Form Stops Working
1. Check Firebase Console for service status
2. Verify Firestore collection exists
3. Check browser console for errors (F12)
4. Verify Firebase config is correct in HTML file

### To Add Authentication (Optional)
1. Enable Firebase Auth in Firebase Console
2. Update Firestore security rules to require authentication
3. Add auth UI to the form
4. Update form to use Firebase Auth SDK

---

## Contact Information

### OAPF Contacts
- **Joint Secretary:** Dr. Ishantha Siribaddana
  - Email: [ADD EMAIL HERE]
  - Phone: [ADD PHONE HERE]

- **Joint Secretary:** AVM. Thushara Sirimanna
  - Email: [ADD EMAIL HERE]
  - Phone: [ADD PHONE HERE]

### Technical Contact
- **Project Administrator:** [ADD NAME HERE]
  - Email: [ADD EMAIL HERE]
  - Phone: [ADD PHONE HERE]

### Firebase Account
- **Firebase Account Email:** [ADD FIREBASE ACCOUNT EMAIL]
- **Project Owner:** [ADD NAME HERE]

### Office Address
```
Old Anandians' Professional Forum (OAPF)
3B 1/4, Havelock Road, Colombo 05, Sri Lanka.
```

---

## Contact & Support

### Firebase Resources
- Firebase Console: https://console.firebase.google.com
- Firebase Docs: https://firebase.google.com/docs
- Firestore Docs: https://firebase.google.com/docs/firestore
- Hosting Docs: https://firebase.google.com/docs/hosting

### Project Files
- **Source Form:** `F:\OAPF\meeting-participation-form.html`
- **Setup Guide:** `F:\OAPF\FIREBASE_SETUP_GUIDE.md`
- **This Status File:** `F:\OAPF\current_status.md`

---

## Quick Reference Commands

```bash
# Deploy to Firebase Hosting
npx firebase-tools deploy --project oapf-iso-project

# Login to Firebase (if needed)
npx firebase-tools login

# View Firebase projects
npx firebase-tools projects:list

# View logs
npx firebase-tools functions:log --project oapf-iso-project
```

---

## Version History

| Date | Change | Description |
|------|--------|-------------|
| May 16, 2026 | Initial Deployment | Form deployed to Firebase Hosting with Firestore integration |
| May 16, 2026 | Firebase Integration | Added Firebase SDK, Firestore storage, auto-save, draft management |
| May 16, 2026 | Auto Doc Numbers | Auto-incrementing document numbers (OAPF/ADM/MPN/2026/XXX) |
| May 16, 2026 | Admin Panel | Added admin panel with sequence reset functionality |
| May 16, 2026 | User Authentication | Added login system with 3 users (msg, Erandi, Ishantha) |
| May 16, 2026 | Separate Login Page | Created dedicated login.html with redirect logic |
| May 16, 2026 | ISO Logo | Added ISO logo to document header |
| May 16, 2026 | Save to DB | Save to database button with auto PDF download and form clear |
| May 16, 2026 | Members Database | Imported 249 members from Excel to Firestore |
| May 16, 2026 | Participant Autocomplete | Autocomplete search for participant names from members DB |
| May 16, 2026 | Save Button Enhancements | Added toast messages, visual feedback, disabled state after save |
| May 16, 2026 | New Button | Added New button to clear form and prepare next document with auto-incremented doc number |
| May 16, 2026 | Document Number Fix | Document number now loads from Firestore on page load to prevent reset to 001 |
| May 16, 2026 | Clear Button Fix | Clear button no longer resets document number to 001 |
| May 16, 2026 | PDF Fixes | Fixed PDF to show header on page 1, removed overflow-hidden, cleared signature fields for physical signing |
| May 16, 2026 | Button Layout | Moved Download PDF and Print buttons to Save/New button container |
| May 16, 2026 | Footer Cleanup | Added no-print class to "Powered by Java Institute" footer text |
| May 16, 2026 | Member Data Merge | Merged Registered Users CSV (112 members) and Excel file (272 members) into member database |
| May 16, 2026 | Updated Members Database | Imported 246 members with updated contact info (email, mobileNumber, designation) to Firestore |
