import axios, { type AxiosRequestConfig, type AxiosError, type AxiosResponse } from "axios";
import {Result, ResultStatus} from "../types/result";

const axiosInstance = axios.create({
    baseURL: "http://localhost:8000/api",
    timeout: 50000,
    headers: { "Content-Type": "application/json;charset=utf-8" },
});


axiosInstance.interceptors.request.use(
    (config) => {
        config.headers.Authorization = "Bearer Token";
        if (config.data instanceof FormData) {
            delete config.headers['Content-Type'];
        }
        return config;
    },
    (error) => Promise.reject(error),
);

axiosInstance.interceptors.response.use(
    (res: AxiosResponse<Result<any>>) => {
        if (!res.data) throw new Error("sys.api.apiRequestFailed");
        const { status, data, message } = res.data;
        if (status === ResultStatus.SUCCESS) {
            return data;
        }
        throw new Error(message || "sys.api.apiRequestFailed");
    },
    (error: AxiosError<Result>) => {
        // TODO Po dodaniu autoryzacji dodać obsługę błędu; patrz web/src/api/apiClient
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
