import mongoose, { Schema } from "mongoose";

const IngredientSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true },
    unit: { type: String, default: "" },
  },
  { _id: false }
);

const RecipeSchema = new Schema(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    ingredients: [IngredientSchema],
    instructions: { type: String, required: true },
    categories: { type: [String], default: [] },
    tags: [String],
    status: { type: String, enum: ["draft", "saved"], default: "saved" },
  },
  { timestamps: true }
);

const Recipe: mongoose.Model<any> = mongoose.models.Recipe || mongoose.model("Recipe", RecipeSchema);
export default Recipe;
