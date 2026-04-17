# Firebase Configuration Guide for PixDrop

## Step 1: Create Firebase Project

1. Go to [https://firebase.google.com](https://firebase.google.com)
2. Click "Go to console"
3. Click "Create a new project"
4. Project name: `PixDrop`
5. Disable Google Analytics (optional)
6. Click "Create project"

## Step 2: Add Web App

1. In Firebase Console, click **</> (Add app)**
2. Select **Web**
3. App name: `PixDrop`
4. Check "Also set up Firebase Hosting for this app" (optional)
5. Copy the config object (see Step 4)

## Step 3: Enable Firestore Database

1. Click **Firestore Database** (left menu)
2. Click **Create database**
3. Select **Start in production mode**
4. Choose your region
5. Click **Create**

## Step 4: Enable Cloud Storage

1. Click **Storage** (left menu)
2. Click **Get started**
3. Click **Next**
4. Click **Create**

## Step 5: Add Your Firebase Config

In your project folder, edit `firebase-config.js` and replace:

```javascript
const FIREBASE_CONFIG = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_STORAGE_BUCKET",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

With your actual Firebase config from the console.

## Step 6: Set Firestore Security Rules

Go to **Firestore Database → Rules** and replace with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow anyone to read and write events
    // In production, you may want to add stricter rules
    match /events/{eventId} {
      allow read, write: if true;
    }
  }
}
```

## Step 7: Set Cloud Storage Security Rules

Go to **Storage → Rules** and replace with:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Allow anyone to upload and download photos
    // In production, add size and format restrictions
    match /photos/{allPaths=**} {
      allow read, write: if true;
    }
  }
}
```

## Step 8: Test Your Setup

1. Start the server: `npm start`
2. Open http://localhost:3000
3. Create a test event
4. Verify the event appears in Firestore Console

## Security Note

⚠️ **WARNING**: The security rules above allow anyone to read and write all data. For production:

1. Add authentication
2. Restrict file sizes (max 50MB per photo)
3. Validate file types (images only)
4. Add rate limiting
5. Add ownership checks

## Environment Variables (Optional)

For deployment, create a `.env.local` file:

```
VITE_FIREBASE_API_KEY=YOUR_API_KEY
VITE_FIREBASE_AUTH_DOMAIN=YOUR_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET=YOUR_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID=YOUR_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID=YOUR_APP_ID
```

Then update `firebase-config.js` to use these values.

## Pricing

- **Firestore**: 50,000 free reads/day, 20,000 free writes/day
- **Cloud Storage**: 5 GB free storage, 1 GB free download/month
- **Firebase Hosting**: 10 GB free storage

See [Firebase Pricing](https://firebase.google.com/pricing) for details.
