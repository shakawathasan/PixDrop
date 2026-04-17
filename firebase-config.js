// ===== FIREBASE CONFIGURATION =====
// Replace these values with your Firebase project credentials
// Get these from: Firebase Console → Project Settings → Your apps → </> (Web)

const FIREBASE_CONFIG = {
    apiKey: "AIzaSyCv16XkuEZq2RiT5CZWh152avsZB74JV9Q",
    authDomain: "pixdrop-94a40.firebaseapp.com",
    projectId: "pixdrop-94a40",
    storageBucket: "pixdrop-94a40.firebasestorage.app",
    messagingSenderId: "4616170171",
    appId: "1:4616170171:web:3f80d4fe0525faa1a2d79e"
};

// Initialize Firebase (called after Firebase SDK is loaded)
let db = null;
let storage = null;
let firebaseReady = false;

function initFirebase() {
    // Initialize Firestore Database
    db = firebase.firestore();
    
    // Initialize Cloud Storage
    storage = firebase.storage();
    
    firebaseReady = true;
    console.log('Firebase initialized successfully!');
    
    // Trigger app initialization if it's already loaded
    if (window.appReady) {
        window.appInitialize();
    }
}

// Collection names
const EVENTS_COLLECTION = 'events';
