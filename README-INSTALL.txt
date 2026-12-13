GATHERFOODS - WEBSITE UPDATE (white + green design)
===================================================

STEP 1  Stop the dev server (Ctrl+C in the terminal).

STEP 2  DELETE this old file if you still have it (it moved to components/LogoutButton.tsx):
          app/dashboard/LogoutButton.tsx
        (Everything else with the same name is simply overwritten.)

STEP 3  Extract this zip INTO your project root (the folder that has package.json).
        Say "Replace" / "Yes to all" when Windows asks about existing files.
        It adds/overwrites: app/, components/, lib/, models/, scripts/

STEP 4  Start the server again:   npm run dev
        Open http://localhost:3000

STEP 5  Create an admin account (optional, for the /admin page).
        First register normally on the website, then in a NEW terminal:
          node --env-file=.env.local scripts/seed-admin.mjs your@email.com "YourPassword123" "Your Name"
        (Use the same email to promote your account, or a new email to make a separate admin.)
        Log out and back in; an "Admin" link appears in the top bar.

STEP 6  (Optional) Add sample recipes so the planner has something to use:
          node --env-file=.env.local scripts/seed-demo.mjs your@email.com

UPDATE 3: ANALYSIS SYNC (ADMIN CATEGORIES, DRAFTS, CLEAR PLAN)
  - Admin Category Management (/admin): create, rename, and delete recipe categories
    stored in MongoDB (models/Category.ts). Default categories are seeded automatically
    on first load. Renaming/deleting updates existing recipes and community posts.
  - Admin User Actions: confirmation banner shown after deactivating/reactivating a user.
  - Recipe Drafts: "Save as draft" and "Discard draft" options on recipe forms. Drafts
    show a Draft badge in /recipes and are excluded from the planner, ingredient finder,
    and community sharing until saved.
  - Meal Planner (/planner): "Delete meal plan" button to clear a whole week's plan.
  - Recipe CSV Import / Export (/recipes and /recipes/new):
      * Export all/filtered recipes or individual recipes as CSV
      * Import CSV on /recipes or /recipes/new to auto-fill all recipe form fields
      * Bulk-import multi-recipe CSV files or download a sample CSV template

UPDATE 2: CATEGORIES + COMMUNITY
  - Categories on recipes (pick up to 5), filter chips on /recipes
  - New "Community" link in the top bar (/community):
      * share a recipe (from a recipe page or /community/new) with optional note + photos
      * heart button, comments, optional 1-5 star rating, photos on comments
      * sort by newest / most hearted, filter by category, search
      * "Save to my recipes" copies a community recipe into your own collection
      * authors can remove their post/comments; admins can remove any
  - Photos are stored in MongoDB for now (models/Image.ts). When the site goes online,
    swap that for cloud storage.
  - No new packages or .env values are needed.

WHAT'S NEW (UPDATE 1)
  - Landing page, navbar, full white + green styling (plain CSS in app/globals.css)
  - Dashboard with counts and today's meals
  - Recipes: search by title, find by ingredients (/recipes/find)
  - Weekly meal planner (/planner) with previous/next week
  - Auto-generated shopping list (/shopping-list): check off, copy, print
  - Profile page (change name/password)
  - Admin page (stats, deactivate/reactivate users)
