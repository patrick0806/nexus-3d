import { apiRequest } from "@/lib/api"

type SignUpData = {
  name: string
  email: string
  password: string
}

export function signIn(data: { email: string; password: string }) {
  return apiRequest({
    method: "POST",
    url: "/v1/auth/sign-in",
    data,
  })
}

export function signUp(data: SignUpData) {
  return apiRequest({
    method: "POST",
    url: "/v1/auth/sign-up",
    data,
  })
}

export function signOut() {
  return apiRequest({ method: "POST", url: "/v1/auth/sign-out" })
}
