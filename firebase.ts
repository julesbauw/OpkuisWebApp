// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyADVHr-HVX2Rrb5F4Uk2ZeqiOo8cxILp54",
  authDomain: "opkuisapp-3789e.firebaseapp.com",
  projectId: "opkuisapp-3789e",
  storageBucket: "opkuisapp-3789e.firebasestorage.app",
  messagingSenderId: "69173495324",
  appId: "1:69173495324:web:d02d07826e9b165f9981d9",
  measurementId: "G-CP2KM4Z9QB"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
