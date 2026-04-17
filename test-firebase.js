// Firebase Connection Test
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: "AIzaSyCv16XkuEZq2RiT5CZWh152avsZB74JV9Q",
    authDomain: "pixdrop-94a40.firebaseapp.com",
    projectId: "pixdrop-94a40",
    storageBucket: "pixdrop-94a40.firebasestorage.app",
    messagingSenderId: "4616170171",
    appId: "1:4616170171:web:3f80d4fe0525faa1a2d79e"
};

console.log('Testing Firebase connection...');

try {
    const app = initializeApp(firebaseConfig);
    const db = getFirestore(app);

    console.log('✅ Firebase initialized successfully');

    // Test adding a document
    addDoc(collection(db, 'test'), {
        message: 'Firebase test from Node.js',
        timestamp: new Date()
    }).then((docRef) => {
        console.log('✅ Document added with ID:', docRef.id);
        console.log('🎉 Firebase is working! Your PixDrop app should work now.');
        process.exit(0);
    }).catch((error) => {
        console.error('❌ Error adding document:', error.message);
        process.exit(1);
    });

} catch (error) {
    console.error('❌ Firebase initialization failed:', error.message);
    process.exit(1);
}