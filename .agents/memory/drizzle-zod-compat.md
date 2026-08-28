---
name: Drizzle-zod incompatibility with Zod v3
description: drizzle-zod 0.8.x is not compatible with the workspace Zod v3 catalog
---

## Rule
Do NOT use `createInsertSchema`/`createSelectSchema` from `drizzle-zod` in this workspace. The workspace catalog pins `zod@^3.25.76` (v3), but drizzle-zod 0.8.x emits Zod v4-shaped types, causing TypeScript to reject them.

**Why:** TypeScript errors like "ZodObject is missing _type, _parse, _getType..." when using drizzle-zod with the workspace zod catalog.

**How to apply:**
- For DB type inference, use `typeof table.$inferSelect` and `typeof table.$inferInsert` directly.
- If Zod validation is needed for a table, write the schema manually with `z.object({...})`.
- Also: orval codegen generates `z.email()` for OpenAPI fields with `format: email` — this is Zod v4 API. Remove `format: email` from OpenAPI spec fields to avoid generated code that won't compile.
