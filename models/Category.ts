import mongoose, { Schema } from "mongoose";

const CategorySchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
  },
  { timestamps: true }
);

const Category: mongoose.Model<any> =
  mongoose.models.Category || mongoose.model("Category", CategorySchema);
export default Category;
