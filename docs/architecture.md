# Architecture

```mermaid
flowchart TD
  A["RGBA input"] --> B["Grid and occupancy"]
  B --> C["Physical palette matching"]
  C --> D["Cleanup and tile seams"]
  D --> E["Final material recount"]
  E --> F{"Inventory satisfied?"}
  F -->|Yes| G["Standard export"]
  F -->|No| H["Invalid candidate + shortfalls"]
  H --> I["Explicit API best-effort draft"]
```

`packages/pattern-core/src/pipeline.ts` recounts materials after the final seam edits. In `inventory.ts`, an omitted color key means unrestricted stock. `services/pattern-api/src/worker.ts` passes shortages to candidate views, and `server.ts` requires explicit opt-in before exporting an invalid candidate with warning JSON. The UI must check the selected candidate’s validity.

Analysis adapters supply masks and regions. The generation entry point filters facial fields from SAM/GroundingDINO analysis, so those fields do not guide facial protection. The offline tour uses no model services.
