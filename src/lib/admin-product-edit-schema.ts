import { z } from "zod"

export const adminProductEditSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome do produto.").max(100),
  description: z
    .string()
    .trim()
    .min(20, "A descrição precisa ter pelo menos 20 caracteres.")
    .max(1000),
  height: z.string().trim().min(1, "Informe a altura."),
  width: z.string().trim().min(1, "Informe a largura."),
  length: z.string().trim().min(1, "Informe o comprimento."),
  categoryId: z.string().min(1, "Selecione uma categoria."),
  themeId: z.string().optional(),
  status: z.enum(["ACTIVE", "ARCHIVED"]),
})

export type AdminProductEditValues = z.output<typeof adminProductEditSchema>
export type AdminProductEditInput = z.input<typeof adminProductEditSchema>
