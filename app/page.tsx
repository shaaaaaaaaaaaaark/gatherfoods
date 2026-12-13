import Link from "next/link";

const features = [
  { icon: "📖", title: "Your recipe collection", text: "Save recipes with ingredients and step-by-step instructions, and edit them any time." },
  { icon: "🗓️", title: "Weekly meal planner", text: "Drop recipes into breakfast, lunch, dinner and snack slots for each day of the week." },
  { icon: "🛒", title: "Automatic shopping list", text: "Ingredients from your planned meals are combined into one checklist you can print." },
  { icon: "🔎", title: "Cook with what you have", text: "Type the ingredients in your kitchen and see which of your recipes match." },
];

export default function Home() {
  return (
    <main>
      <section className="hero">
        <div className="container">
          <h1>Plan your meals. <span>Shop once.</span> Cook with ease.</h1>
          <p>GatherFoods keeps your recipes in one place, turns them into a weekly meal plan, and builds your grocery list for you.</p>
          <div className="row">
            <Link href="/register" className="btn btn-lg">Get started - it's free</Link>
            <Link href="/login" className="btn btn-outline btn-lg">Log in</Link>
          </div>
        </div>
      </section>

      <section className="features container">
        <h2 className="section-title">Everything you need for the week ahead</h2>
        <div className="grid grid-4">
          {features.map((f) => (
            <div key={f.title} className="card">
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p className="muted small">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container" style={{ paddingBottom: "4rem" }}>
        <h2 className="section-title">How it works</h2>
        <div className="grid grid-3 steps">
          <div className="step"><h3>Add your recipes</h3><p className="muted small">Enter ingredients with quantities and units.</p></div>
          <div className="step"><h3>Plan the week</h3><p className="muted small">Pick a recipe for each meal slot.</p></div>
          <div className="step"><h3>Shop and cook</h3><p className="muted small">Check items off the generated list as you shop.</p></div>
        </div>
      </section>
    </main>
  );
}
