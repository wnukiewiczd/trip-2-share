export const BACKEND_HOSTNAME = "nonharmoniously-indusial-tristian.ngrok-free.dev"; // TUTAJ ZMIENIC NA .env
export const WEB_DASHBOARD_HOSTNAME = ""; // TUTAJ ZMIENIC NA .env

const LOCAL_IP = "192.168.1.25"; // Trzeba podać ip komputera na którym postawiony jest backend, jeżeli chcemy lokalnie pracować

export const BACKEND_BASE_URL = LOCAL_IP ? `http://${LOCAL_IP}:8000` : `https://${BACKEND_HOSTNAME}`;
export const WEB_BASE_URL = LOCAL_IP ? `http://${LOCAL_IP}:4000` : `https://${WEB_DASHBOARD_HOSTNAME}`;

export const APP_SCHEME = "exp";
