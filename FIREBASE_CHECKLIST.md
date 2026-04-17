# PixDrop Firebase Setup - Step by Step

## ✅ What You've Done
- Created Firebase project: `pixdrop-94a40`
- Added web app configuration
- Installed Firebase SDK
- Updated app code

## 🔧 What You Need to Do Next

### Step 1: Enable Firestore Database
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select project **"pixdrop-94a40"**
3. Click **"Firestore Database"** (left menu)
4. Click **"Create Database"**
5. Select **"Start in production mode"**
6. Choose region: **"us-east1"**
7. Click **"Create"**

### Step 2: Set Security Rules
1. In Firestore, click **"Rules"** tab
2. Replace ALL the code with this exact text:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /events/{eventId} {
      allow read, write: if true;
    }
  }
}
```

3. Click **"Publish"**

### Step 3: Test
Run this command in your terminal:
```bash
cd C:\Users\shakawat\Desktop\PixDrop
node test-firebase.js
```

You should see:
```
✅ Firebase initialized successfully
✅ Document added with ID: [some-id]
🎉 Firebase is working! Your PixDrop app should work now.
```

### Step 4: Use Your App
```bash
npm start
```
Open http://localhost:3000 and create an event!

## 📋 Checklist
- [ ] Firestore Database created
- [ ] Security rules set (copy-paste exactly)
- [ ] Rules published
- [ ] Test script passes
- [ ] App works in browser

## 🔍 Troubleshooting

**If you see "PERMISSION_DENIED"**:
- Double-check the security rules are exactly as shown
- Make sure you clicked "Publish"
- Try refreshing the Firebase Console

**If you see other errors**:
- Check your internet connection
- Verify the project ID matches: `pixdrop-94a40`

## 🎯 Next Steps
Once working, you can:
- Deploy to Firebase Hosting (free)
- Add Cloud Storage for photos (requires Blaze plan)
- Add user authentication

Let me know when the test passes! 🚀