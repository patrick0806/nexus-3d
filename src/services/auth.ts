import { apiRequest } from "@/lib/api"

type SignUpData = {
  name: string
  email: string
  password: string
}

export type EmailVerificationResponse = {
  email?: string
}

export type SignInResponse = {
  mfaRequired?: boolean
  mfaSetupRequired?: boolean
}

export type MfaEnrollment = {
  issuer: string
  account: string
  secret: string
  otpauthUri: string
}

export type MfaConfirmationResponse = {
  mfaVerified: true
  recoveryCodes?: string[]
}

export function signIn(data: { email: string; password: string }) {
  return apiRequest<SignInResponse>({
    method: "POST",
    url: "/v1/auth/sign-in",
    data,
  })
}

export function enrollAdminMfa() {
  return apiRequest<MfaEnrollment>({
    method: "POST",
    url: "/v1/auth/admin/mfa/enroll",
  })
}

export function confirmAdminMfa(code: string) {
  return apiRequest<MfaConfirmationResponse>({
    method: "POST",
    url: "/v1/auth/admin/mfa/confirm",
    data: { code },
  })
}

export function verifyMfa(code: string) {
  return apiRequest<{ mfaVerified: true; recoveryCodes?: string[] }>({
    method: "POST",
    url: "/v1/auth/mfa/verify",
    data: { code },
  })
}

export function verifyMfaRecovery(recoveryCode: string) {
  return apiRequest<{ mfaVerified: true }>({
    method: "POST",
    url: "/v1/auth/mfa/recovery",
    data: { recoveryCode },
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
