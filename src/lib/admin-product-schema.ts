import { z } from "zod"

const imageFile = z.custom<File>(
  (value) => typeof File !== "undefined" && value instanceof File,
  "Selecione um arquivo de imagem válido."
)

export const adminProductSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe o nome do produto.")
    .max(100, "O nome pode ter no máximo 100 caracteres."),
  description: z
    .string()
    .trim()
    .min(20, "A descrição precisa ter pelo menos 20 caracteres.")
    .max(1000, "A descrição pode ter no máximo 1000 caracteres."),
  categoryId: z.string().min(1, "Selecione uma categoria."),
  themeId: z.string().optional(),
  price: z.coerce
    .number()
    .finite("Informe um preço válido.")
    .min(0, "O preço não pode ser negativo."),
  height: z.string().trim().min(1, "Informe a altura."),
  width: z.string().trim().min(1, "Informe a largura."),
  depth: z.string().trim().min(1, "Informe a profundidade."),
  images: z
    .array(imageFile)
    .min(1, "Adicione pelo menos uma imagem.")
    .superRefine((files, context) => {
      files.forEach((file, index) => {
        if (file.size === 0)
          context.addIssue({
            code: "custom",
            path: [index],
            message: "A imagem está vazia.",
          })
        if (!file.type.startsWith("image/"))
          context.addIssue({
            code: "custom",
            path: [index],
            message: "Selecione apenas arquivos de imagem.",
          })
      })
    }),
})

export type AdminProductFormInput = z.input<typeof adminProductSchema>
export type AdminProductFormValues = z.output<typeof adminProductSchema>
