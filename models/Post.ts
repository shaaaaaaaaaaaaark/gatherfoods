import mongoose, { Schema } from "mongoose";

// A recipe shared to the community. It is a snapshot: later edits to the
// original recipe do not change the shared post.
const PostSchema = new Schema(
  {
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    sourceRecipeId: { type: Schema.Types.ObjectId, ref: "Recipe", required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    categories: { type: [String], default: [] },
    ingredients: [
      new Schema({ name: String, quantity: Number, unit: { type: String, default: "" } }, { _id: false }),
    ],
    instructions: { type: String, required: true },
    images: { type: [Schema.Types.ObjectId], default: [] },
    hearts: { type: [Schema.Types.ObjectId], default: [] }, // users who hearted
  },
  { timestamps: true }
);

// a recipe can only be shared once per user
PostSchema.index({ authorId: 1, sourceRecipeId: 1 }, { unique: true });
PostSchema.index({ createdAt: -1 });

const Post: mongoose.Model<any> = mongoose.models.Post || mongoose.model("Post", PostSchema);
export default Post;
