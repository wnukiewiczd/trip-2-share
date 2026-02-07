export const BACKEND_HOSTNAME = "trip2share.wnukiewicz.dev";

const LOCAL_IP = ""; // Trzeba podać ip komputera na którym postawiony jest backend, jeżeli chcemy lokalnie pracować

export const BACKEND_BASE_URL = LOCAL_IP ? `http://${LOCAL_IP}:8000` : `https://${BACKEND_HOSTNAME}`;
