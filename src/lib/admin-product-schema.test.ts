import { describe, expect, it } from "vitest"

import { adminProductSchema } from "./admin-product-schema"

function image(name = "product.png", type = "image/png") {
  return new File(["image"], name, { type })
}

const validProduct = {
  name: "Produto de teste",
  description: "Uma descrição suficientemente longa para o produto.",
  categoryId: "category-id",
  themeId: "theme-id",
  price: "49.90",
  height: "10",
  width: "10",
  length: "10",
  images: [image()],
}

describe("adminProductSchema", () => {
  it("accepts a product with an optional theme", () => {
    const result = adminProductSchema.safeParse(validProduct)

    expect(result.success).toBe(true)
    if (result.success) expect(result.data.price).toBe(49.9)
  })

  it("rejects products without category or image", () => {
    const result = adminProductSchema.safeParse({
      ...validProduct,
      categoryId: "",
      images: [],
    })

    expect(result.success).toBe(false)
  })

  it("rejects non-image files", () => {
    const result = adminProductSchema.safeParse({
      ...validProduct,
      images: [image("document.pdf", "application/pdf")],
    })

    expect(result.success).toBe(false)
  })
})
