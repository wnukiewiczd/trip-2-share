import { storage } from "../../storage";
import { StorageKeys } from "../types/constants";
import { CurrentUser } from "../types/firebase";

class AuthStorage {
	private logOutHandler: (() => void) | null = null;

	setLogOutHandler(handler: () => void) {
		this.logOutHandler = handler;
	}

	async saveToken(token: string) {
		try {
			await storage.setItem(StorageKeys.USER_TOKEN_KEY, token);
		} catch (error) {
			throw error;
		}
	}

	async getToken(): Promise<string | null> {
		try {
			const token = await storage.getItem(StorageKeys.USER_TOKEN_KEY);
			return token;
		} catch (error) {
			throw error;
		}
	}

	async saveRefreshToken(token: string) {
		try {
			await storage.setItem(StorageKeys.USER_REFRESH_TOKEN_KEY, token);
		} catch (error) {
			throw error;
		}
	}

	async getRefreshToken(): Promise<string | null> {
		try {
			const token = await storage.getItem(StorageKeys.USER_REFRESH_TOKEN_KEY);
			return token;
		} catch (error) {
			throw error;
		}
	}

	async saveEmail(email: string) {
		try {
			await storage.setItem(StorageKeys.USER_EMAIL_KEY, email);
		} catch (error) {
			throw error;
		}
	}

	async getEmail(): Promise<string | null> {
		try {
			const email = await storage.getItem(StorageKeys.USER_EMAIL_KEY);
			return email;
		} catch (error) {
			throw error;
		}
	}

	async saveFirebaseId(firebaseId: string) {
		try {
			await storage.setItem(StorageKeys.USER_FIREBASE_ID, firebaseId);
		} catch (error) {
			throw error;
		}
	}

	async getFirebaseId(): Promise<string | null> {
		try {
			const firebaseId = await storage.getItem(StorageKeys.USER_FIREBASE_ID);
			return firebaseId;
		} catch (error) {
			throw error;
		}
	}

	async saveUser(user: CurrentUser) {
		try {
			await storage.setItem(StorageKeys.USER_DATA_KEY, JSON.stringify(user));
		} catch (error) {
			throw error;
		}
	}

	async getUser(): Promise<CurrentUser | null> {
		try {
			const data = await storage.getItem(StorageKeys.USER_DATA_KEY);
			return data ? JSON.parse(data) : null;
		} catch (error) {
			throw error;
		}
	}

	async removeUser() {
		try {
			await storage.removeItem(StorageKeys.USER_DATA_KEY);
		} catch (error) {
			throw error;
		}
	}
  
	async getFirebaseId(): Promise<string | null> {
		try {
			const firebaseId = await storage.getItem(StorageKeys.USER_FIREBASE_ID);
			return firebaseId;
		} catch (error) {
			throw error;
		}
	}

	async clearCurrentUserCredentials() {
		try {
			await storage.removeItem(StorageKeys.USER_TOKEN_KEY);
			await storage.removeItem(StorageKeys.USER_REFRESH_TOKEN_KEY);
			await storage.removeItem(StorageKeys.USER_EMAIL_KEY);
			await storage.removeItem(StorageKeys.USER_FIREBASE_ID);
			await this.removeUser();

			if (this.logOutHandler) {
				this.logOutHandler();
			}
		} catch (error) {
			throw error;
		}
	}
}

export const authStorage = new AuthStorage();
