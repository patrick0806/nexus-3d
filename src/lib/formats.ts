export function onlyDigits(value: string) {
    return value.replace(/\D/g, "")
}

export function formatCpf(value: string) {
    const digits = onlyDigits(value).slice(0, 11)
    return digits
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
}

export function formatPhone(value: string) {
    const digits = onlyDigits(value).slice(0, 11)
    if (digits.length <= 2) return digits.length ? `(${digits}` : ""
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

export function formatCep(value: string) {
    const digits = onlyDigits(value).slice(0, 8)
    return digits.replace(/(\d{5})(\d)/, "$1-$2")
}

export function formatCardExpiry(value: string) {
    const digits = onlyDigits(value).slice(0, 4)
    return digits.replace(/(\d{2})(\d)/, "$1/$2")
}

export function isValidCpf(value: string) {
    const digits = onlyDigits(value)
    if (digits.length !== 11 || /^([0-9])\1+$/.test(digits)) return false

    const calculateDigit = (length: number) => {
        const sum = digits
            .slice(0, length)
            .split("")
            .reduce(
                (total, digit, index) => total + Number(digit) * (length + 1 - index),
                0
            )
        const remainder = (sum * 10) % 11
        return remainder === 10 ? 0 : remainder
    }

    return (
        calculateDigit(9) === Number(digits[9]) &&
        calculateDigit(10) === Number(digits[10])
    )
}

export function isValidPhone(value: string) {
    const digits = onlyDigits(value)
    return digits.length === 10 || digits.length === 11
}

export function isValidCep(value: string) {
    return onlyDigits(value).length === 8
}

export function isValidCardExpiry(value: string) {
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(value)) return false
    const [month, year] = value.split("/").map(Number)
    const now = new Date()
    const currentYear = now.getFullYear() % 100
    const currentMonth = now.getMonth() + 1
    return year > currentYear || (year === currentYear && month >= currentMonth)
}
