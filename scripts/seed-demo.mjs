// Adds sample recipes to an existing account so you can try the planner right away.
// Usage: node --env-file=.env.local scripts/seed-demo.mjs you@example.com
import mongoose from "mongoose";

const email = (process.argv[2] ?? "").trim().toLowerCase();
if (!email) {
  console.error("Usage: node --env-file=.env.local scripts/seed-demo.mjs email");
  process.exit(1);
}

await mongoose.connect(process.env.MONGODB_URI);
const user = await mongoose.connection.collection("users").findOne({ email });
if (!user) {
  console.error(`No user with email ${email}. Register first, then run this again.`);
  process.exit(1);
}

const now = new Date();
const mk = (title, ingredients, instructions) => ({ ownerId: user._id, title, ingredients, instructions, categories: [], tags: [], status: "saved", createdAt: now, updatedAt: now });
const recipes = [
  mk("Garlic Fried Rice", [
    { name: "Cooked rice", quantity: 3, unit: "cup" },
    { name: "Garlic", quantity: 6, unit: "clove" },
    { name: "Egg", quantity: 2, unit: "" },
    { name: "Cooking oil", quantity: 2, unit: "tbsp" },
    { name: "Salt", quantity: 1, unit: "tsp" },
  ], "Fry the minced garlic in oil until golden.\nAdd rice and break up the clumps.\nPush aside, scramble the eggs, then mix everything together.\nSeason with salt and serve."),
  mk("Chicken Adobo", [
    { name: "Chicken thigh", quantity: 800, unit: "g" },
    { name: "Soy sauce", quantity: 0.5, unit: "cup" },
    { name: "Vinegar", quantity: 0.25, unit: "cup" },
    { name: "Garlic", quantity: 5, unit: "clove" },
    { name: "Bay leaf", quantity: 2, unit: "" },
  ], "Combine everything in a pot and marinate 30 minutes.\nSimmer covered for 35 minutes until tender.\nReduce the sauce and serve with rice."),
  mk("Tomato Omelette", [
    { name: "Egg", quantity: 3, unit: "" },
    { name: "Tomato", quantity: 1, unit: "" },
    { name: "Onion", quantity: 0.5, unit: "" },
    { name: "Cooking oil", quantity: 1, unit: "tbsp" },
  ], "Saute the onion and tomato.\nPour in beaten eggs and cook until set.\nFold and serve."),
  mk("Banana Oatmeal", [
    { name: "Rolled oats", quantity: 1, unit: "cup" },
    { name: "Milk", quantity: 1.5, unit: "cup" },
    { name: "Banana", quantity: 1, unit: "" },
    { name: "Honey", quantity: 1, unit: "tbsp" },
  ], "Simmer oats in milk for 5 minutes.\nTop with sliced banana and honey."),
];

await mongoose.connection.collection("recipes").insertMany(recipes);
console.log(`Added ${recipes.length} sample recipes to ${email}`);
await mongoose.disconnect();
