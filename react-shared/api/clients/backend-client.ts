import axios, { AxiosRequestConfig, AxiosError, AxiosResponse, HttpStatusCode } from "axios";
import { Result } from "../types/result";
import { storage } from "../../storage";
import { ApiEndpoints } from "../types/endpoints";
import { refreshAuthToken } from "../services/firebase-service";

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
		await handleReceivedFirebaseToken(res);
		const { data } = res.data;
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
	const comesFromFirebaseAuth = [ApiEndpoints.FirebaseSignIn, ApiEndpoints.FirebaseRefresh].some((endpoint) =>
		response.config.url?.includes(endpoint)
	);
	if (comesFromFirebaseAuth) {
		if (response.data?.data?.idToken) {
			await storage.setItem("idToken", response.data.data.idToken);
		}
		if (response.data?.data?.refreshToken) {
			await storage.setItem("refreshToken", response.data.data.refreshToken);
		}
	}
}

async function handleAuthError(error: AxiosError<Result>, originalRequest: AxiosRequestConfig) {
	try {
		const refreshToken = await storage.getItem("refreshToken");
		if (!refreshToken) {
			throw new Error("Brak refresh tokena");
		}

		const { idToken, refreshToken: newRefreshToken } = await refreshAuthToken(refreshToken);

		if (idToken) {
			await storage.setItem("idToken", idToken);
		}
		if (newRefreshToken) {
			await storage.setItem("refreshToken", newRefreshToken);
		}

		if (idToken) {
			originalRequest.headers = {
				...originalRequest.headers,
				Authorization: `Bearer ${idToken}`,
			};
		}

		return axiosInstance.request(originalRequest);
	} catch (refreshError: any) {
		console.error("Nie udało się odświeżyć tokena." + refreshError?.message || "");
	}
}
