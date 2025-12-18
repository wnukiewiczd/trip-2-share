import { storage } from "../../storage";
import { StorageKeys } from "../types/constants";

type AuthEventListener = () => void;

class AuthEventEmitter {
	private listeners: AuthEventListener[] = [];

	on(listener: AuthEventListener) {
		this.listeners.push(listener);
		return () => {
			this.listeners = this.listeners.filter((l) => l !== listener);
		};
	}

	emit() {
		this.listeners.forEach((listener) => listener());
	}
}

export const authEvents = new AuthEventEmitter();

export const authStorage = {
	async saveToken(token: string) {
		try {
			await storage.setItem(StorageKeys.USER_TOKEN_KEY, token);
		} catch (error) {
			throw error;
		}
	},

	async getToken(): Promise<string | null> {
		try {
			const token = await storage.getItem(StorageKeys.USER_TOKEN_KEY);
			return token;
		} catch (error) {
			throw error;
		}
	},

	async saveRefreshToken(token: string) {
		try {
			await storage.setItem(StorageKeys.USER_REFRESH_TOKEN_KEY, token);
		} catch (error) {
			throw error;
		}
	},

	async getRefreshToken(): Promise<string | null> {
		try {
			const token = await storage.getItem(StorageKeys.USER_REFRESH_TOKEN_KEY);
			return token;
		} catch (error) {
			throw error;
		}
	},

	async saveEmail(email: string) {
		try {
			await storage.setItem(StorageKeys.USER_EMAIL_KEY, email);
		} catch (error) {
			throw error;
		}
	},

	async getEmail(): Promise<string | null> {
		try {
			const email = await storage.getItem(StorageKeys.USER_EMAIL_KEY);
			return email;
		} catch (error) {
			throw error;
		}
	},

	async saveFirebaseId(firebaseId: string) {
		try {
			await storage.setItem(StorageKeys.USER_FIREBASE_ID, firebaseId);
		} catch (error) {
			throw error;
		}
	},

	async getFirebaseId(): Promise<string | null> {
		try {
			const firebaseId = await storage.getItem(StorageKeys.USER_FIREBASE_ID);
			return firebaseId;
		} catch (error) {
			throw error;
		}
	},

	async clearCurrentUserCredentials() {
		try {
			await storage.removeItem(StorageKeys.USER_TOKEN_KEY);
			await storage.removeItem(StorageKeys.USER_REFRESH_TOKEN_KEY);
			await storage.removeItem(StorageKeys.USER_EMAIL_KEY);
			await storage.removeItem(StorageKeys.USER_FIREBASE_ID);
		} catch (error) {
			throw error;
		}
	},
};
