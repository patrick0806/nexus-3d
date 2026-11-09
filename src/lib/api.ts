import axios, { AxiosRequestConfig } from "axios"
import { ApiError } from "@/types/error"

const API_URL = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "")

export const api = axios.create({
  baseURL: typeof window === "undefined" ? API_URL : "/api",
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
  timeout: 10_000,
})

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response) {
      throw new ApiError(error.response.data ?? {}, error.response.status)
    }
    throw error
  }
)

export async function apiRequest<T>(config: AxiosRequestConfig) {
  const response = await api.request<T>(config)
  return response.data
}
