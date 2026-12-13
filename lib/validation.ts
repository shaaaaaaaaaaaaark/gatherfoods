import { z } from "zod";

export const recipeSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120),
  instructions: z.string().trim().min(1, "Instructions are required"),
  categories: z.array(z.string().trim().min(1).max(40)).max(5, "Choose up to 5 categories").default([]),
  tags: z.array(z.string().trim().min(1).max(30)).max(10, "Add up to 10 tags").default([]),
  status: z.enum(["draft", "saved"]).default("saved"),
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

export const categorySchema = z.object({
  name: z.string().trim().min(1, "Category name is required").max(40, "Category name is too long"),
});

export const profileSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8, "New password must be at least 8 characters").optional().or(z.literal("")),
});

const imageIds = z.array(z.string()).max(4, "You can attach up to 4 images").default([]);

export const sharePostSchema = z.object({
  recipeId: z.string(),
  description: z.string().trim().max(500, "Description is too long").default(""),
  images: imageIds,
});

export const commentSchema = z.object({
  text: z.string().trim().min(1, "Write a comment").max(1000, "Comment is too long"),
  rating: z.number().int().min(1).max(5).nullable().default(null),
  images: imageIds,
});
