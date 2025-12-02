import axios, { AxiosError, AxiosRequestConfig } from "axios";
import { storage } from "../../storage";
import { StorageKeys } from "../types/constants";
import { ApiEndpoints } from "../types/endpoints";
import { Result } from "../types/result";

// Do Expo GO należy wpisać swój lokalny adres IP zamiast localhost w baseURL
const BASE_URL = "http://localhost:8000/api";

const axiosInstance = axios.create({
	baseURL: BASE_URL,
	timeout: 50000,
});

axiosInstance.interceptors.request.use(
	async (config) => {
		const token = await storage.getItem(StorageKeys.USER_TOKEN_KEY);
		if (token) {
			if (!config.headers) config.headers = {} as any;
			config.headers.Authorization = `Bearer ${token}`;
		}
		return config;
	},
	(error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
	async (res) => {
		const { data } = res.data;
		const url = res.config.url;

		if (url?.includes(ApiEndpoints.FirebaseSignIn) || url?.includes(ApiEndpoints.FirebaseGoogleLoginCallback)) {
			if (data?.idToken) {
				await storage.setItem(StorageKeys.USER_TOKEN_KEY, data.idToken);
			}
			if (data?.refreshToken) {
				await storage.setItem(StorageKeys.USER_REFRESH_TOKEN_KEY, data.refreshToken);
			}
		}
		return data;
	},
	async (error: AxiosError<Result>) => {
		const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };
		if (error.response?.status === 403 && !originalRequest._retry) {
			originalRequest._retry = true;
			try {
				const refreshToken = await storage.getItem(StorageKeys.USER_REFRESH_TOKEN_KEY);
				if (!refreshToken) throw new Error("Brak refresh tokena");
				const response = await axios.post(`${BASE_URL}${ApiEndpoints.FirebaseRefresh}`, {
					refreshToken,
				});
				const { idToken, refreshToken: newRefreshToken } = response.data.data;
				await storage.setItem(StorageKeys.USER_TOKEN_KEY, idToken);
				await storage.setItem(StorageKeys.USER_REFRESH_TOKEN_KEY, newRefreshToken);
				originalRequest.headers = {
					...originalRequest.headers,
					Authorization: `Bearer ${idToken}`,
				};
				return axiosInstance(originalRequest);
			} catch (refreshError) {
				await storage.removeItem(StorageKeys.USER_TOKEN_KEY);
				await storage.removeItem(StorageKeys.USER_REFRESH_TOKEN_KEY);
			}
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
