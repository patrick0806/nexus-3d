import { fireEvent, render, screen } from "@testing-library/react"
import { useState } from "react"
import { describe, expect, it } from "vitest"

import { MoneyInput } from "./money-input"

function ControlledMoneyInput({ initialValue = 0 }: { initialValue?: number }) {
  const [value, setValue] = useState(initialValue)
  return <MoneyInput name="price" value={value} onChange={setValue} />
}

describe("MoneyInput", () => {
  it("formats the initial value as Brazilian currency", () => {
    render(<ControlledMoneyInput initialValue={12.34} />)

    expect(screen.getByRole("textbox")).toHaveValue("R$ 12,34")
  })

  it("converts typed digits to a decimal amount", () => {
    render(<ControlledMoneyInput />)
    const input = screen.getByRole("textbox")

    fireEvent.change(input, { target: { value: "R$ 1.234,56" } })

    expect(input).toHaveValue("R$ 1234,56")
  })

  it("rounds fractional cents before formatting", () => {
    render(<ControlledMoneyInput initialValue={10.129} />)

    expect(screen.getByRole("textbox")).toHaveValue("R$ 10,13")
  })
})
