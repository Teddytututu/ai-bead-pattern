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

`packages/pattern-core/src/pipeline.ts` owns the final recount after all seam edits. `inventory.ts` preserves an omitted color key as unrestricted stock. `services/pattern-api/src/worker.ts` carries final shortages into candidate views; `server.ts` enforces opt-in and adds the list to warning JSON. UI current-candidate validity is a separate rule.

Analysis adapters can supply masks and regions. SAM/GroundingDINO support on the analysis side does not mean facial protection is active in the generation entry point: facial fields are filtered there. No model service is contacted by the offline tour.
