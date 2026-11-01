export type AuthTokens = {
    accessToken: string
    expiresIn: string
    refreshToken: string
    refreshExpiresAt: string
}

export type CurrentUser = {
    id?: string
    name?: string
    email?: string
    cpf?: string | null
    birthdate?: string | null
    phoneNumber?: string | null
    emailVerified?: boolean
    isEmailVerified?: boolean
    verified?: boolean
    role?: string
    roles?: string[]
}