import { apiRequest } from "@/lib/api"

type SignUpData = {
  name: string
  email: string
  password: string
}

export type EmailVerificationResponse = {
  email?: string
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

export function resendEmailVerification() {
  return apiRequest({ method: "POST", url: "/v1/auth/mail/verification" })
}

export function verifyEmail(token: string) {
  return apiRequest<EmailVerificationResponse>({
    method: "POST",
    url: "/v1/auth/mail/verify",
    data: { token },
  })
}

export function requestPasswordRecovery(email: string) {
  return apiRequest({
    method: "POST",
    url: "/v1/auth/password/forgot",
    data: { email },
  })
}

export function resetPassword(token: string, password: string) {
  return apiRequest({
    method: "POST",
    url: "/v1/auth/password/reset",
    data: { token, password },
  })
}
