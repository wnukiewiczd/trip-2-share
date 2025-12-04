export const isWeb = true;
const HOSTNAME = new URL(window.location.origin).hostname || "localhost";
export const API_BASE_URL = `http://${HOSTNAME}:8000`;
