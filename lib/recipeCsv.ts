export type CsvIngredient = {
  name: string;
  quantity: number;
  unit: string;
};

export type CsvRecipe = {
  title: string;
  categories: string[];
  tags: string[];
  ingredients: CsvIngredient[];
  instructions: string;
};

function escapeCell(value: string): string {
  const s = value ?? "";
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function formatIngredientsForCsv(ingredients: CsvIngredient[]): string {
  return ingredients
    .map((i) => `${i.quantity}|${(i.unit ?? "").trim()}|${i.name.trim()}`)
    .join("; ");
}

export function recipesToCsv(recipes: CsvRecipe[]): string {
  const header = ["title", "categories", "tags", "ingredients", "instructions"].join(",");
  const rows = recipes.map((r) =>
    [
      escapeCell(r.title),
      escapeCell((r.categories ?? []).join("; ")),
      escapeCell((r.tags ?? []).join("; ")),
      escapeCell(formatIngredientsForCsv(r.ingredients ?? [])),
      escapeCell(r.instructions ?? ""),
    ].join(",")
  );
  return "\uFEFF" + [header, ...rows].join("\r\n");
}

export const SAMPLE_RECIPE_CSV = recipesToCsv([
  {
    title: "Garlic Butter Shrimp",
    categories: ["Dinner", "Seafood"],
    tags: ["quick", "15-minute"],
    ingredients: [
      { quantity: 400, unit: "g", name: "Shrimp" },
      { quantity: 3, unit: "tbsp", name: "Butter" },
      { quantity: 5, unit: "clove", name: "Garlic" },
      { quantity: 0.5, unit: "tsp", name: "Salt" },
    ],
    instructions: "Melt butter in a skillet.\nAdd minced garlic and saute 1 minute.\nAdd shrimp and salt, cook 3-4 minutes until pink.",
  },
]);

function parseCsvGrid(text: string): string[][] {
  const clean = text.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\r") {
      if (clean[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (ch === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

const KNOWN_UNITS = new Set([
  "g", "kg", "mg", "ml", "l", "cup", "cups", "tbsp", "tsp", "oz", "lb", "lbs",
  "clove", "cloves", "piece", "pieces", "pc", "pcs", "slice", "slices",
  "can", "cans", "pack", "packs", "pinch", "dash", "bunch", "head",
]);

function parseSingleIngredient(raw: string): CsvIngredient | null {
  const s = raw.trim();
  if (!s) return null;

  // Format 1: qty|unit|name (or qty|name)
  if (s.includes("|")) {
    const parts = s.split("|").map((p) => p.trim());
    if (parts.length >= 3) {
      const qty = Number(parts[0]);
      const name = parts.slice(2).join(" ").trim();
      if (!name) return null;
      return {
        quantity: Number.isFinite(qty) && qty > 0 ? qty : 1,
        unit: parts[1].slice(0, 20),
        name,
      };
    }
    if (parts.length === 2) {
      const leftMatch = parts[0].match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
      const name = parts[1];
      if (!name) return null;
      if (leftMatch) {
        const qty = Number(leftMatch[1]);
        return {
          quantity: Number.isFinite(qty) && qty > 0 ? qty : 1,
          unit: leftMatch[2].trim().slice(0, 20),
          name,
        };
      }
      return { quantity: 1, unit: "", name };
    }
  }

  // Format 2: natural text like "2 cup Flour", "200g Chicken", "3 Egg"
  const numMatch = s.match(/^(\d+(?:\.\d+)?)\s*([a-zA-Z]+)?\s+(.+)$/);
  if (numMatch) {
    const qty = Number(numMatch[1]);
    const second = (numMatch[2] ?? "").trim();
    const rest = numMatch[3].trim();
    if (second && KNOWN_UNITS.has(second.toLowerCase())) {
      return {
        quantity: Number.isFinite(qty) && qty > 0 ? qty : 1,
        unit: second.slice(0, 20),
        name: rest,
      };
    }
    return {
      quantity: Number.isFinite(qty) && qty > 0 ? qty : 1,
      unit: "",
      name: second ? `${second} ${rest}` : rest,
    };
  }

  const compactMatch = s.match(/^(\d+(?:\.\d+)?)([a-zA-Z]+)\s+(.+)$/);
  if (compactMatch) {
    const qty = Number(compactMatch[1]);
    return {
      quantity: Number.isFinite(qty) && qty > 0 ? qty : 1,
      unit: compactMatch[2].slice(0, 20),
      name: compactMatch[3].trim(),
    };
  }

  return { quantity: 1, unit: "", name: s };
}

function splitList(raw: string): string[] {
  return Array.from(
    new Set(
      raw
        .split(/[;\n]+/)
        .map((x) => x.trim())
        .filter(Boolean)
    )
  );
}

export function parseRecipesCsv(text: string): CsvRecipe[] {
  const grid = parseCsvGrid(text);
  if (grid.length < 2) return [];

  const headers = grid[0].map((h) => h.trim().toLowerCase());
  const col = (...names: string[]) => headers.findIndex((h) => names.includes(h));

  const titleIdx = col("title", "name", "recipe");
  const catIdx = col("categories", "category");
  const tagIdx = col("tags", "tag");
  const ingIdx = col("ingredients", "ingredient");
  const instIdx = col("instructions", "instruction", "steps", "directions");

  if (titleIdx === -1) return [];

  const recipes: CsvRecipe[] = [];
  for (let i = 1; i < grid.length; i++) {
    const r = grid[i];
    const title = (r[titleIdx] ?? "").trim().slice(0, 120);
    if (!title) continue;

    const categories = catIdx >= 0 ? splitList(r[catIdx] ?? "").slice(0, 5) : [];
    const tags = tagIdx >= 0 ? splitList(r[tagIdx] ?? "").slice(0, 10) : [];
    const rawIngs = ingIdx >= 0 ? (r[ingIdx] ?? "").split(/[;\n]+/) : [];
    const ingredients = rawIngs
      .map(parseSingleIngredient)
      .filter((x): x is CsvIngredient => Boolean(x));
    const instructions = instIdx >= 0 ? (r[instIdx] ?? "").trim() : "";

    recipes.push({
      title,
      categories,
      tags,
      ingredients,
      instructions,
    });
  }

  return recipes;
}
