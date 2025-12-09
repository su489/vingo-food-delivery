// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";


// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
    authDomain: "vingo-food-delivery-d1a9d.firebaseapp.com",
    projectId: "vingo-food-delivery-d1a9d",
    storageBucket: "vingo-food-delivery-d1a9d.firebasestorage.app",
    messagingSenderId: "161829800659",
    appId: "1:161829800659:web:41a2c294aee38946166226"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app)
export { app, auth }