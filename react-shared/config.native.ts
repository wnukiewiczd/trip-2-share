export const HOSTNAME = "nonharmoniously-indusial-tristian.ngrok-free.dev"; // TUTAJ ZMIENIC NA .env
const LOCAL_IP = "192.168.0.234"; // Trzeba podać ip komputera na którym postawiony jest backend, jeżeli chcemy lokalnie pracować
export const BACKEND_BASE_URL = LOCAL_IP ? `http://${LOCAL_IP}:8000` : `https://${HOSTNAME}`;

export const APP_SCHEME = "exp";
