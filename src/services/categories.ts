import { apiRequest } from "@/lib/api"
import { Category } from "@/types/category"
import { PaginatedResponse } from "@/types/page"

export async function listCategories() {
    const data = await apiRequest<PaginatedResponse<Category>>({
        method: "GET",
        url: "v1/categories",
        params: { page: 1, pageSize: 100 }
    })
    return data
}
