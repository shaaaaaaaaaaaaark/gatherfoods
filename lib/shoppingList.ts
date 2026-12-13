export type RecipeLike = {
  title: string;
  ingredients: { name: string; quantity: number; unit?: string }[];
};

export type ShoppingItem = {
  name: string;
  quantity: number;
  unit: string;
  fromRecipes: number;
};

/**
 * Combines the ingredients of every planned recipe into one list.
 * Ingredients are merged when BOTH the name and the unit match (ignoring case
 * and extra spaces). Different units stay as separate lines because the
 * prototype does not convert units. A recipe planned twice counts twice.
 */
export function aggregateIngredients(recipes: RecipeLike[]): ShoppingItem[] {
  const map = new Map<string, ShoppingItem & { titles: Set<string> }>();
  for (const r of recipes) {
    for (const ing of r.ingredients) {
      const name = ing.name.trim();
      const unit = (ing.unit ?? "").trim();
      const key = `${name.toLowerCase()}|${unit.toLowerCase()}`;
      const cur = map.get(key);
      if (cur) {
        cur.quantity += ing.quantity;
        cur.titles.add(r.title);
      } else {
        map.set(key, { name, unit, quantity: ing.quantity, fromRecipes: 0, titles: new Set([r.title]) });
      }
    }
  }
  return Array.from(map.values())
    .map(({ titles, ...rest }) => ({
      ...rest,
      quantity: Math.round(rest.quantity * 100) / 100,
      fromRecipes: titles.size,
    }))
    .sort((a, b) => a.name.localeCompare(b.name) || a.unit.localeCompare(b.unit));
}
