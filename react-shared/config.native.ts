import Constants from "expo-constants";

export const isWeb = false;
export const HOSTNAME = Constants.expoConfig?.hostUri?.split(":")[0] || "localhost";
export const API_BASE_URL = `http://${HOSTNAME}:8000`;
