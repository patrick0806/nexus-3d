import { fireEvent, render } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { AdminImagePicker } from "./admin-image-picker"

describe("AdminImagePicker", () => {
  it("returns the selected file and can remove it", () => {
    const onChange = vi.fn()
    const onRemove = vi.fn()
    const { container, getByRole } = render(
      <AdminImagePicker
        label="Imagem"
        onChange={onChange}
        onRemove={onRemove}
      />
    )
    const file = new File(["image"], "category.png", { type: "image/png" })
    const input = container.querySelector('input[type="file"]')

    expect(input).not.toBeNull()
    fireEvent.change(input!, { target: { files: [file] } })
    expect(onChange).toHaveBeenCalledWith(file)

    fireEvent.click(getByRole("button", { name: /remover imagem/i }))
    expect(onChange).toHaveBeenLastCalledWith(null)
    expect(onRemove).toHaveBeenCalledOnce()
  })
})
