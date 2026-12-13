import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getCategories } from "@/lib/categories";
import User from "@/models/User";
import Recipe from "@/models/Recipe";
import MealPlan from "@/models/MealPlan";
import UsersTable from "./UsersTable";
import CategoryManager from "./CategoryManager";

export default async function AdminPage() {
  const admin = await requireAdmin();
  await connectDB();

  const [users, userCount, activeCount, recipeCount, planCount, categories] = await Promise.all([
    User.find().select("name email role isActive createdAt").sort({ createdAt: -1 }).lean(),
    User.countDocuments(),
    User.countDocuments({ isActive: true }),
    Recipe.countDocuments(),
    MealPlan.countDocuments(),
    getCategories(),
  ]);

  const serializedUsers = users.map((u: any) => ({
    id: String(u._id),
    name: u.name as string,
    email: u.email as string,
    role: u.role as string,
    isActive: Boolean(u.isActive),
    joined: new Date(u.createdAt).toISOString().slice(0, 10),
  }));

  return (
    <main className="page container">
      <div className="page-head">
        <div>
          <h1>Admin</h1>
          <p>Platform overview, user accounts, and recipe categories.</p>
        </div>
      </div>

      <div className="grid grid-4" style={{ marginBottom: "2rem" }}>
        <div className="card stat"><div className="stat-num">{userCount}</div><div className="stat-label">Users</div></div>
        <div className="card stat"><div className="stat-num">{activeCount}</div><div className="stat-label">Active users</div></div>
        <div className="card stat"><div className="stat-num">{recipeCount}</div><div className="stat-label">Recipes</div></div>
        <div className="card stat"><div className="stat-num">{planCount}</div><div className="stat-label">Meal plans</div></div>
        <div className="card stat"><div className="stat-num">{categories.length}</div><div className="stat-label">Categories</div></div>
      </div>

      <section style={{ marginBottom: "2.25rem" }}>
        <h2>Users</h2>
        <UsersTable users={serializedUsers} currentAdminId={String(admin._id)} />
      </section>

      <section>
        <h2>Categories</h2>
        <p className="muted small" style={{ marginBottom: "0.75rem" }}>
          Manage the recipe categories shown when creating and filtering recipes.
        </p>
        <CategoryManager initialCategories={categories} />
      </section>
    </main>
  );
}
