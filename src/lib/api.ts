import axios, { AxiosRequestConfig } from "axios";

const apiClient = axios.create({
    baseURL: process.env.NODE_ENV === "production" ? process.env.NEXT_PUBLIC_API_URL : "http://localhost:3001/api",
    headers: {
        "Content-Type": "application/json",
        withCredentials: true,
        timeout: 10_000,
    },
});

export const api = axios.create({
    baseURL: '/api/backend',
    headers: {
        "Content-Type": "application/json",
        withCredentials: true,
        timeout: 10_000,
    },
})

export async function apiRequest<T>(config: AxiosRequestConfig) {
    const response = await apiClient.request<T>(config)
    return response.data
}