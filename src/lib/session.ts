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

export function clearClientSession() {
    // A sessão HttpOnly só pode ser encerrada pelo endpoint de sign-out.
    // Este helper existe para limpar apenas estado transitório do frontend.
}

export function isAdmin(user: CurrentUser | null | undefined) {
    const roles = [user?.role, ...(user?.roles ?? [])].map((role) =>
        role?.toUpperCase()
    )
    return roles.includes("ADMIN") || roles.includes("ROLE_ADMIN")
}

export function isEmailVerified(user: CurrentUser | null | undefined) {
    return (
        user?.emailVerified === true ||
        user?.isEmailVerified === true ||
        user?.verified === true
    )
}

export function hasUnverifiedEmail(user: CurrentUser | null | undefined) {
    return (
        user?.emailVerified === false ||
        user?.isEmailVerified === false ||
        user?.verified === false
    )
}
