
import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from 'firebase/app';
import { getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBmU_rNrzioEoqQbLU6OUvbqiu7PNyAlwE",
  authDomain: "krushi-express-120e4.firebaseapp.com",
  databaseURL: "https://krushi-express-120e4-default-rtdb.firebaseio.com",
  projectId: "krushi-express-120e4",
  storageBucket: "krushi-express-120e4.firebasestorage.app",
  messagingSenderId: "799865118985",
  appId: "1:799865118985:web:ed1bf34712d5edb62eb3d8",
  measurementId: "G-0840R7VJQR"
};

const app = initializeApp(firebaseConfig);

const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

const db = getFirestore(app);

export { auth, db };

