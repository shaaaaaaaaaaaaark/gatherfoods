import mongoose, { Schema } from "mongoose";

const MealEntrySchema = new Schema(
  {
    day: { type: Number, min: 0, max: 6, required: true }, // 0 = Monday
    slot: { type: String, enum: ["breakfast", "lunch", "dinner", "other"], required: true },
    recipeId: { type: Schema.Types.ObjectId, ref: "Recipe", required: true },
  },
  { _id: true }
);

const MealPlanSchema = new Schema(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    weekStart: { type: Date, required: true },
    entries: [MealEntrySchema],
  },
  { timestamps: true }
);

export default mongoose.models.MealPlan || mongoose.model("MealPlan", MealPlanSchema);