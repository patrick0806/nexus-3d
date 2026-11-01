import axios, { AxiosRequestConfig } from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "")

export const api = axios.create({
    baseURL: typeof window === "undefined" ? API_URL : "/api",
    headers: {
        "Content-Type": "application/json",
    },
    withCredentials: true,
    timeout: 10_000,
})

export async function apiRequest<T>(config: AxiosRequestConfig) {
    const response = await api.request<T>(config)
    return response.data
}