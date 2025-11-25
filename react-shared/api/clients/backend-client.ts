import axios, { AxiosRequestConfig, AxiosError, AxiosResponse } from "axios";
import { Result } from "../types/result";
import { storage } from "../../storage";
import { ApiEndpoints } from "../types/endpoints";

// Do Expo GO należy wpisać swój lokalny adres IP zamiast localhost w baseURL
const BASE_URL = "http://localhost:8000/api";

const axiosInstance = axios.create({
	baseURL: BASE_URL,
	timeout: 50000,
});

axiosInstance.interceptors.request.use(
	async (config) => {
		const token = await storage.getItem("idToken");
		if (token) {
			if (!config.headers) config.headers = {} as any;
			config.headers.Authorization = `Bearer ${token}`;
		}
		return config;
	},
	(error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
	async (res: AxiosResponse<Result<any>>) => {
		const { data } = res.data;
		if (res.config.url?.includes(ApiEndpoints.FirebaseSignIn)) {
			if (data?.idToken) {
				await storage.setItem("idToken", data.idToken);
			}
			if (data?.refreshToken) {
				await storage.setItem("refreshToken", data.refreshToken);
			}
		}
		return data;
	},
	async (error: AxiosError<Result>) => {
		const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };
		if (error.response?.status === 403 && !originalRequest._retry) {
			originalRequest._retry = true;
			try {
				const refreshToken = await storage.getItem("refreshToken");
				if (!refreshToken) throw new Error("Brak refresh tokena");
				const response = await axios.post(`${BASE_URL}${ApiEndpoints.FirebaseSignIn}`, { refreshToken });
				const { idToken, refreshToken: newRefreshToken } = response.data.data;
				await storage.setItem("idToken", idToken);
				await storage.setItem("refreshToken", newRefreshToken);
				originalRequest.headers = {
					...originalRequest.headers,
					Authorization: `Bearer ${idToken}`,
				};
				return axiosInstance(originalRequest);
			} catch (refreshError) {
				await storage.removeItem("idToken");
				await storage.removeItem("refreshToken");
				console.error("Nie udało się odświeżyć tokena.");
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
