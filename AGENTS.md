# Project decisions
- Use dnd-kit for content-item sorting with pointer and keyboard handles, preserving accessible movement controls.
- Stage content ordering locally and save explicitly; refresh only the edited category to avoid blocking other drafts.
- Use Vitest and Testing Library with mocked Supabase for frontend behaviour tests, so tests never modify live member data.- GitHub Pages deploy workflow installs and builds with Bun from bun.lockb, because package-lock.json is not kept in sync and `npm ci` fails.
