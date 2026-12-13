import mongoose, { Schema } from "mongoose";

const CommentSchema = new Schema(
  {
    postId: { type: Schema.Types.ObjectId, ref: "Post", required: true, index: true },
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true, trim: true },
    rating: { type: Number, min: 1, max: 5, default: null }, // optional star rating
    images: { type: [Schema.Types.ObjectId], default: [] },
  },
  { timestamps: true }
);

// at most one star rating per user per post (comments without a rating are unlimited)
CommentSchema.index(
  { postId: 1, authorId: 1 },
  { unique: true, partialFilterExpression: { rating: { $type: "number" } } }
);

const Comment: mongoose.Model<any> = mongoose.models.Comment || mongoose.model("Comment", CommentSchema);
export default Comment;
