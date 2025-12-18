import axios, { AxiosRequestConfig, AxiosError, AxiosResponse, HttpStatusCode } from "axios";
import { Result } from "../types/result";
import { storage } from "../../storage";
import { FirebaseEndpoints } from "../types/endpoints";
import { refreshAuthToken } from "../services/firebase-service";
import { BACKEND_BASE_URL } from "../../config";
import { StorageKeys } from "../types/constants";
import { authStorage, authEvents } from "../utils/auth-storage";

const axiosInstance = axios.create({
	baseURL: BACKEND_BASE_URL,
	timeout: 50000,
});

axiosInstance.interceptors.request.use(
	async (config) => {
		if (!config.headers) config.headers = {} as any;

		const token = await storage.getItem(StorageKeys.USER_TOKEN_KEY);
		if (token) {
			config.headers.Authorization = `Bearer ${token}`;
		}

		return config;
	},
	(error) => {
		return Promise.reject(error);
	}
);

axiosInstance.interceptors.response.use(
	async (res: AxiosResponse<Result<any>>) => {
		await handleReceivedFirebaseToken(res);
		const { data } = res.data || {};
		return data;
	},
	async (error: AxiosError<Result>) => {
		const originalRequest = error.config as AxiosRequestConfig & { token_refresh_attempted?: boolean };
		if (
			[HttpStatusCode.Forbidden, HttpStatusCode.Unauthorized].includes(error.response?.status!) &&
			!originalRequest.token_refresh_attempted
		) {
			originalRequest.token_refresh_attempted = true;
			return handleAuthError(error, originalRequest);
		}
		return Promise.reject(error);
	}
);

class BackendClient {
	get<T = unknown>(config: AxiosRequestConfig): Promise<T> {
		return this.request<T>({ ...config, method: "GET" });
	}
	post<T = unknown>(config: AxiosRequestConfig): Promise<T> {
		return this.request<T>({ ...config, method: "POST" });
	}
	put<T = unknown>(config: AxiosRequestConfig): Promise<T> {
		return this.request<T>({ ...config, method: "PUT" });
	}
	delete<T = unknown>(config: AxiosRequestConfig): Promise<T> {
		return this.request<T>({ ...config, method: "DELETE" });
	}
	request<T = unknown>(config: AxiosRequestConfig): Promise<T> {
		return axiosInstance.request<any, T>(config);
	}
}

export default new BackendClient();

async function handleReceivedFirebaseToken(response: AxiosResponse<Result<any>>) {
	const comesFromFirebaseAuth = [FirebaseEndpoints.SignIn, FirebaseEndpoints.Refresh].some((endpoint) =>
		response.config.url?.includes(endpoint)
	);
	if (comesFromFirebaseAuth) {
		if (response.data?.data?.idToken) {
			await authStorage.saveToken(response.data.data.idToken);
		}
		if (response.data?.data?.refreshToken) {
			await authStorage.saveRefreshToken(response.data.data.refreshToken);
		}
		if (response.data?.data?.email) {
			await authStorage.saveEmail(response.data.data.email);
		}
		if (response.data?.data?.localId) {
			await authStorage.saveFirebaseId(response.data.data.localId);
		}
	}
}

async function handleAuthError(error: AxiosError<Result>, originalRequest: AxiosRequestConfig) {
	try {
		const refreshToken = await authStorage.getRefreshToken();
		if (!refreshToken) {
			await handleExpiredSession();
			throw new Error("Brak refresh tokena");
		}

		const { idToken, refreshToken: newRefreshToken } = await refreshAuthToken(refreshToken);

		if (idToken) {
			await authStorage.saveToken(idToken);
		}
		if (newRefreshToken) {
			await authStorage.saveRefreshToken(newRefreshToken);
		}

		if (idToken) {
			originalRequest.headers = {
				...originalRequest.headers,
				Authorization: `Bearer ${idToken}`,
			};
		}

		return axiosInstance.request(originalRequest);
	} catch (refreshError: any) {
		console.error("Refresh error:", refreshError?.response?.data || refreshError?.message || "");

		const errorData = refreshError?.response?.data;
		if (
			errorData?.message === "REFRESH_TOKEN_EXPIRED" ||
			errorData?.data?.requiresReauth === true ||
			refreshError?.message?.includes("TOKEN_EXPIRED")
		) {
			console.log("Refresh token expired, logging out user");
			await handleExpiredSession();
		}

		throw refreshError;
	}
}

async function handleExpiredSession() {
	try {
		await authStorage.clearCurrentUserCredentials();
		authEvents.emit();
	} catch (error) {
		console.error("Error handling expired session:", error);
	}
}
