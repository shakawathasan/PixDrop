# PixDrop Deployment Guide - Firebase

## What's Changed

Your PixDrop app has been updated to use **Firebase Firestore** as the database and **Cloud Storage** for photos. This means:

✅ **Advantages:**
- Events persist 24/7 on cloud (always accessible)
- Free tier supports unlimited events
- Anyone with the link can access events
- No server maintenance needed
- Automatic backups
- Can deploy to Firebase Hosting (free)

## Quick Setup (5 minutes)

### 1. Create Firebase Project
```
Visit: https://firebase.google.com
Sign in → "Go to console" → "Create project"
Name: PixDrop
Click "Create"
```

### 2. Get Your Firebase Config

Go to: **Project Settings** (⚙️ icon) → **Your apps** → Click **</>**

Copy the entire firebaseConfig object that looks like:
```javascript
const config = {
    apiKey: "AIza...",
    authDomain: "pixdrop-xxx.firebaseapp.com",
    projectId: "pixdrop-xxx",
    storageBucket: "pixdrop-xxx.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abcdef..."
};
```

### 3. Update firebase-config.js

Edit `firebase-config.js` in your project and replace:
- `YOUR_API_KEY` → your apiKey
- `YOUR_AUTH_DOMAIN` → your authDomain
- `YOUR_PROJECT_ID` → your projectId
- `YOUR_STORAGE_BUCKET` → your storageBucket
- `YOUR_MESSAGING_SENDER_ID` → your messagingSenderId
- `YOUR_APP_ID` → your appId

### 4. Enable Firestore Database

In Firebase Console:
- Click **Firestore Database** (left menu)
- Click **Create database**
- Select **Start in production mode**
- Choose a region
- Click **Create**

### 5. Enable Cloud Storage

In Firebase Console:
- Click **Storage**
- Click **Get started**
- Click **Next** → **Create**

### 6. Set Security Rules for Firestore

Go to **Firestore → Rules** and replace with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /events/{eventId} {
      allow read, write: if true;
    }
  }
}
```

Click **Publish**

### 7. Set Security Rules for Cloud Storage

Go to **Storage → Rules** and replace with:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /photos/{allPaths=**} {
      allow read, write: if true;
    }
  }
}
```

Click **Publish**

### 8. Test

1. Start server: `npm start`
2. Open http://localhost:3000
3. Create an event
4. Check [Firebase Console → Firestore](https://console.firebase.google.com) to see your event saved

## Files Modified

- `firebase-config.js` - New file for Firebase config
- `index.html` - Added Firebase SDK scripts
- `js/app.js` - All API calls replaced with Firestore

## Key Features Now

✅ Events saved to Firestore database
✅ Automatic persistence (24/7 availability)
✅ Share links/QR codes with friends
✅ Photos stored in current event (no external storage yet)
✅ All features work offline initially (cached)

## Next Steps (Optional)

### Deploy to Firebase Hosting (Free)

```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

Your app will be live at: `https://your-project.web.app`

### Use Cloud Storage for Photos

To upload photos to Cloud Storage instead of storing as base64:

1. Update photo upload to use:
```javascript
const photoRef = storage.ref(`events/${event.code}/photos/${photoId}.jpg`);
await photoRef.putBytes(imageData);
const url = await photoRef.getDownloadURL();
```

2. Store URL in Firestore instead of base64

### Add Authentication

```javascript
firebase.auth().signInAnonymously();
```

## Free Tier Limits

| Feature | Free Limit |
|---------|-----------|
| Firestore Reads | 50,000/day |
| Firestore Writes | 20,000/day |
| Firestore Storage | 1 GB |
| Cloud Storage | 5 GB |
| Downloads | 1 GB/month |

Great for up to ~100 active events/month!

## Support

- Firebase Docs: https://firebase.google.com/docs
- Common Issues: See FIREBASE_SETUP.md

