# Architecture rules
- Keep schema 1.0 conversion in the pure shared/knowledge-schema module used by the browser and the local server, so saved files and job results follow migrate_schema.py consistently.
- Use the existing nested-tree view model inside the UI; adapt schema document metadata, node/content IDs, and edge attributes at load/save boundaries to preserve editing behavior.
- The backend is the local API in server/ (mounted into Vite by server/vite-plugin.ts); do not add hosted services. Generation jobs live in memory in server/generate.ts.
- Resolve generation credentials with shared/generation-keys and never put keys in job results or logs.
