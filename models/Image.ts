import mongoose, { Schema } from "mongoose";

// Uploaded images are stored in MongoDB for the prototype.
// When the site goes online, swap this for cloud storage (S3, Cloudinary...) and keep only a URL.
const ImageSchema = new Schema(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    contentType: { type: String, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);

const Image: mongoose.Model<any> = mongoose.models.Image || mongoose.model("Image", ImageSchema);
export default Image;
