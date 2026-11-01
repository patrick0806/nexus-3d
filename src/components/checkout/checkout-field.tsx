import { useFormContext } from "react-hook-form"
import type { RegisterOptions } from "react-hook-form"

import { Input } from "@/components/ui/input"
import type { CheckoutValues } from "@/types/checkout"

type CheckoutFieldProps = {
  name: keyof CheckoutValues
  label: string
  options?: RegisterOptions<CheckoutValues>
  formatter?: (value: string) => string
  disabled?: boolean
  type?: string
  inputMode?: "text" | "numeric" | "email" | "tel"
  placeholder?: string
}

export function CheckoutField({
  name,
  label,
  options,
  formatter,
  disabled,
  type,
  inputMode,
  placeholder,
}: CheckoutFieldProps) {
  const {
    register,
    setValue,
    formState: { errors },
  } = useFormContext<CheckoutValues>()
  const error = errors[name]?.message

  return (
    <label className="grid gap-2 text-xs font-bold tracking-wider text-muted-foreground uppercase">
      {label}
      <Input
        {...register(name, { required: "Campo obrigatório.", ...options })}
        type={type}
        inputMode={inputMode}
        placeholder={placeholder}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        {...(formatter
          ? {
              onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
                setValue(name, formatter(event.target.value) as never, {
                  shouldDirty: true,
                  shouldValidate: true,
                }),
            }
          : {})}
        className="h-11 bg-background font-normal normal-case disabled:cursor-wait"
      />
      {error && (
        <span className="text-xs font-normal text-destructive normal-case">
          {error}
        </span>
      )}
    </label>
  )
}
