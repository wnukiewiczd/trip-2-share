export const BACKEND_HOSTNAME = "trip2share.api.wnukiewicz.dev";

// Dla development - ustaw LOCAL_IP na IP swojego komputera
// Dla production - zostaw puste (użyje BACKEND_HOSTNAME)
const LOCAL_IP = ""; // np. "192.168.1.25"

// Detekcja środowiska - sprawdzamy czy używamy https jako proxy dla production
const IS_PRODUCTION = typeof window !== "undefined" ? window.location.protocol === "https:" : false;

export const BACKEND_BASE_URL = LOCAL_IP
	? `http://${LOCAL_IP}:8000`
	: IS_PRODUCTION
		? `https://${BACKEND_HOSTNAME}`
		: `http://localhost:8000`;
