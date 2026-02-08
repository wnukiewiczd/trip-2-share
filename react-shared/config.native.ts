export const BACKEND_HOSTNAME = "trip2share.api.wnukiewicz.dev";
export const WEB_DASHBOARD_HOSTNAME = "trip2share.wnukiewicz.dev";

const LOCAL_IP = ""; // Trzeba podać ip komputera na którym postawiony jest backend, jeżeli chcemy lokalnie pracować

export const BACKEND_BASE_URL = LOCAL_IP ? `http://${LOCAL_IP}:8000` : `https://${BACKEND_HOSTNAME}`;
export const WEB_BASE_URL = LOCAL_IP ? `http://${LOCAL_IP}:4000` : `https://${WEB_DASHBOARD_HOSTNAME}`;

export const APP_SCHEME = "trip2share";
