import axios from "axios"

import { adminCreate, adminDelete, adminUpdate } from "@/services/admin/shared"

export type UploadedAdminImage = {
  id?: string
  url: string
  key?: string
  altText?: string
  position: number
  variantId?: string
}

type UploadTicket = { uploadUrl: string; fileUrl: string; key: string }

export async function uploadAdminProductImage({
  productId,
  variantId,
  file,
  position,
  altText,
}: {
  productId: string
  variantId: string
  file: File
  position: number
  altText: string
}) {
  const ticket = await adminCreate<UploadTicket>(
    "/v1/products/generate-image-url",
    { productId, fileName: file.name, contentType: file.type }
  )
  await axios.put(ticket.uploadUrl, file, {
    headers: { "Content-Type": file.type },
    timeout: 30_000,
  })
  return adminCreate<UploadedAdminImage>(`/v1/products/${productId}/images`, {
    url: ticket.fileUrl,
    key: ticket.key,
    altText,
    position,
    variantId,
  })
}

export function deleteAdminProductImage(productId: string, imageId: string) {
  return adminDelete(`/v1/products/${productId}/images/${imageId}`)
}

export function reorderAdminProductImages(
  productId: string,
  images: Array<{ id: string; position: number }>,
  variantId?: string
) {
  return adminUpdate(`/v1/products/${productId}/images/order`, {
    variantId,
    images,
  })
}
