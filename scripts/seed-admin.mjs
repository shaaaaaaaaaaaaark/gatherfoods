// Usage: node --env-file=.env.local scripts/seed-admin.mjs you@example.com "YourPassword" "Your Name"
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const [email, password, name = "Admin"] = process.argv.slice(2);
if (!email || !password) {
  console.error('Usage: node --env-file=.env.local scripts/seed-admin.mjs email password "Name"');
  process.exit(1);
}
if (password.length < 8) {
  console.error("Password must be at least 8 characters.");
  process.exit(1);
}

await mongoose.connect(process.env.MONGODB_URI);
const users = mongoose.connection.collection("users");
const passwordHash = await bcrypt.hash(password, 10);
const e = email.trim().toLowerCase();

const existing = await users.findOne({ email: e });
if (existing) {
  await users.updateOne({ email: e }, { $set: { role: "admin", isActive: true, passwordHash, name } });
  console.log(`Updated existing user ${e} -> admin`);
} else {
  await users.insertOne({ name, email: e, passwordHash, role: "admin", isActive: true, createdAt: new Date(), updatedAt: new Date() });
  console.log(`Created admin ${e}`);
}
await mongoose.disconnect();
