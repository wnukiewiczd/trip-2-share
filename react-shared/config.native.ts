import Constants from "expo-constants";

export const isWeb = false;

export const HOSTNAME = Constants.expoConfig?.hostUri?.split(":")[0] || "localhost";
export const BACKEND_BASE_URL = `http://${HOSTNAME}:8000`;
export const BACKEND_API_BASE_URL = `http://${HOSTNAME}:8000/api`;
export const BACKEND_FIREBASE_BASE_URL = `http://${HOSTNAME}:8000/firebase`;

export const APP_SCHEME = "trip2share";
