import { z } from "zod";

export const recipeSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120),
  instructions: z.string().trim().min(1, "Instructions are required"),
  ingredients: z
    .array(
      z.object({
        name: z.string().trim().min(1, "Each ingredient needs a name"),
        quantity: z.number().positive("Quantity must be greater than 0"),
        unit: z.string().trim().max(20).default(""),
      })
    )
    .min(1, "Add at least one ingredient"),
});