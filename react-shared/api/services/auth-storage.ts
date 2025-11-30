import { storage } from "@shared/storage";

const TOKEN_KEY = "idToken";
const REFRESH_TOKEN_KEY = "refreshToken";
const USER_EMAIL_KEY = "user_email";

export const authStorage = {
	async saveToken(token: string) {
		try {
			await storage.setItem(TOKEN_KEY, token);
		} catch (error) {
			throw error;
		}
	},

	async getToken(): Promise<string | null> {
		try {
			const token = await storage.getItem(TOKEN_KEY);
			return token;
		} catch (error) {
			throw error;
		}
	},

	async saveRefreshToken(token: string) {
		try {
			await storage.setItem(REFRESH_TOKEN_KEY, token);
		} catch (error) {
			throw error;
		}
	},

	async getRefreshToken(): Promise<string | null> {
		try {
			const token = await storage.getItem(REFRESH_TOKEN_KEY);
			return token;
		} catch (error) {
			throw error;
		}
	},

	async saveEmail(email: string) {
		try {
			await storage.setItem(USER_EMAIL_KEY, email);
		} catch (error) {
			throw error;
		}
	},

	async getEmail(): Promise<string | null> {
		try {
			const email = await storage.getItem(USER_EMAIL_KEY);
			return email;
		} catch (error) {
			throw error;
		}
	},

	async clearAuth() {
		try {
			await storage.removeItem(TOKEN_KEY);
			await storage.removeItem(REFRESH_TOKEN_KEY);
			await storage.removeItem(USER_EMAIL_KEY);
		} catch (error) {
			throw error;
		}
	},
};
