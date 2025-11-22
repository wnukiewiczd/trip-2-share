import axios, { AxiosRequestConfig, AxiosError, AxiosResponse } from "axios";
import { Result } from "../types/result";

const axiosInstance = axios.create({
    baseURL: "http://localhost:8000/api",
    timeout: 50000,
});


axiosInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("idToken");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error),
);


axiosInstance.interceptors.response.use(
    (res: AxiosResponse<Result<any>>) => {
        const { data, message } = res.data;

        if (res.config.url?.includes("firebase/signin")) {
            if (data?.idToken) {
                localStorage.setItem("idToken", data.idToken);
            }
            if (data?.refreshToken) {
                localStorage.setItem("refreshToken", data.refreshToken);
            }
        }

        return data;
    },
    async (error: AxiosError<Result>) => {
        const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

        if (error.response?.status === 403 && !originalRequest._retry) {
            originalRequest._retry = true;
            try {
                const refreshToken = localStorage.getItem("refreshToken");
                if (!refreshToken) throw new Error("Brak refresh tokena");

                // Wywołaj endpoint refresh
                const response = await axios.post("http://localhost:8000/api/firebase/refresh/", { refreshToken });
                const { idToken, refreshToken: newRefreshToken } = response.data.data;

                localStorage.setItem("idToken", idToken);
                localStorage.setItem("refreshToken", newRefreshToken);

                originalRequest.headers = {
                    ...originalRequest.headers,
                    Authorization: `Bearer ${idToken}`,
                };
                return axiosInstance(originalRequest);
            } catch (refreshError) {
                localStorage.removeItem("idToken");
                localStorage.removeItem("refreshToken");
            }
        }
        return Promise.reject(error);
    },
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
