# Drawing principles and semantic planning: a CPU example

[Simplified Chinese](README.zh-CN.md)

This example runs drawing rules and prepared model responses through the main generator on one synthetic 32×32 input. It calls the real `HttpVisionProvider`, `CompositeImageAnalyzer` and `createPatternAlgorithm`, with fetch replaced by prepared responses. Real model calls and network requests both total **0**.

After installing repository dependencies and running `pnpm build`, run this from the repository root:

```bash
node examples/human-planning/run.mjs
```

Use `--output /path/to/results` to choose an output directory. The default is `output/human-planning/`. Outputs include the input PNG, `synthetic-wire.json`, request contract, merged `analysis.json`, two patterns with JSON/CSV/SVG/PNG previews, and `summary.json`. No model weights, Python or GPU are needed.

## Principles and observed behavior

| Source principle | Implementation and when it runs | Observation in this example |
| --- | --- | --- |
| [skeddles' outline tutorial](https://lospec.com/articles/pixel-art-outlines/), Where To Outline: outer contours separate a subject from its background; inner lines distinguish selected regions. | `planning/contour-planner.ts`: the MVP route uses an explicit subject mask for outer edges and semantic regions for inner edges. `structure.contours` controls them. | Toggling outer/inner contours with the same input and analysis changes 98 material cells. Both outputs contain 323 beads, 1 subject component and 1 hole. |
| [ilkkke's 16×16 tutorial](https://photonstorm.com/art/tutorials-art/16x16-pixel-art-tutorial), Base Colours → Shadows: place base colors before organizing shadows. | With mapped ear/torso semantics and no thin-line-protection bypass, the MVP route calls `buildValuePlan` and then `buildPalettePlan({ preserveCellColors: true })`. | It assigns 9 lightness roles and maps cells to Perler materials. With preserve selected, the lightness-planning stage leaves source L unchanged. It does not relight the image, and material mapping can change the lightness intervals. |

The relevant files are `packages/pattern-core/src/pipeline.ts`, `planning/value-planner.ts`, `planning/palette-planner.ts` and `planning/contour-planner.ts`. The tutorials supply drawing principles. Quantiles, color-error budgets and thresholds are this project's implementation choices.

## How synthetic model evidence reaches the generator

The script pins response identity to the current `grounded-sam2-local` manifest and exercises PNG/FormData input, COCO RLE decoding, gateway validation and semantic fusion. The prepared response contains subject, ear, torso and eye evidence. The public generation entry filters explicit eye regions and keypoints while retaining ear and torso guidance. Assertions check that removing eye evidence leaves the pattern and generationId unchanged, that the retained ear/torso evidence reaches the structure plan, and that an independent four-neighbor traversal finds 1 component/1 hole in the final occupancy.

The general importanceMap is zero in this example. The generation entry still accepts general importance maps, so the eye-removal result applies to the explicit eye fields tested here. Contours off uses 4 colors; contours on uses 7. The 98 changed cells include palette changes caused by the contour setting and should not be read as an outline-pixel count.

These fixed values are regression references for the current implementation. Real SAM accuracy, visual preference, per-material connectivity and physical color calibration need their own evaluation.
