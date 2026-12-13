import mongoose from "mongoose";
import User from "@/models/User";
import Comment from "@/models/Comment";
import Image from "@/models/Image";

export async function nameMap(ids: unknown[]) {
  const unique = [...new Set(ids.map(String))];
  const users: any[] = unique.length ? await User.find({ _id: { $in: unique } }).select("name").lean() : [];
  return new Map(users.map((u) => [String(u._id), u.name as string]));
}

export type PostStats = { comments: number; ratings: number; average: number };

export async function statsFor(postIds: unknown[]) {
  const ids = postIds.map((i) => new mongoose.Types.ObjectId(String(i)));
  const rows = ids.length
    ? await Comment.aggregate([
        { $match: { postId: { $in: ids } } },
        {
          $group: {
            _id: "$postId",
            comments: { $sum: 1 },
            ratings: { $sum: { $cond: [{ $ne: ["$rating", null] }, 1, 0] } },
            total: { $sum: { $ifNull: ["$rating", 0] } },
          },
        },
      ])
    : [];
  const map = new Map<string, PostStats>();
  for (const r of rows) {
    map.set(String(r._id), {
      comments: r.comments,
      ratings: r.ratings,
      average: r.ratings ? Math.round((r.total / r.ratings) * 10) / 10 : 0,
    });
  }
  return map;
}

/** Returns only the image ids that exist and belong to this user (prevents attaching someone else's images). */
export async function ownedImageIds(ids: string[], userId: string) {
  const valid = [...new Set(ids)].filter((i) => mongoose.isValidObjectId(i));
  if (valid.length !== ids.length) return null;
  const count = await Image.countDocuments({ _id: { $in: valid }, ownerId: userId });
  return count === valid.length ? valid : null;
}
