export type PaginatedResponse<T> = {
    page: number
    pageSize: number
    totalElements: number
    totalPages: number
    content: T[]
}