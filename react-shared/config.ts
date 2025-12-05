import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

export const isWeb = true;

export const HOSTNAME = new URL(window.location.origin).hostname || "localhost";
export const BACKEND_BASE_URL = `http://${HOSTNAME}:8000`;
export const BACKEND_API_BASE_URL = `http://${HOSTNAME}:8000/api`;
export const BACKEND_FIREBASE_BASE_URL = `http://${HOSTNAME}:8000/firebase`;

// Firebase Configuration Only for Web
const firebaseConfig = {
	apiKey: "AIzaSyBk8RgQejaldhyEn7CAluZ1eX7fVxxHAWQ",
	authDomain: "trip2share-79e77.firebaseapp.com",
	projectId: "trip2share-79e77",
	storageBucket: "trip2share-79e77.firebasestorage.app",
	messagingSenderId: "581083872263",
	appId: "1:581083872263:web:efb5e4e8abbe39e45a3ea2",
	measurementId: "G-6FPZ1XGVQ7",
};

export const FIREBASE_APP = initializeApp(firebaseConfig);
export const FIREBASE_AUTH = getAuth(FIREBASE_APP);
