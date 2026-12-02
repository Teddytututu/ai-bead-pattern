# Pattern Core

[Simplified Chinese](README.zh-CN.md)

A TypeScript core for bead-pattern generation. It takes decoded RGBA, a physical palette, generation options and optional ImageAnalysis, then returns candidate grids, material counts, scores and diagnostics. File access, model calls, login and uploads are handled by callers.

## Responsibilities

- Plan canvases such as 32/48/64/96, subject occupancy and source-image mapping.
- Provide A0/A1 sampling baselines and the MVP route for structure, contours, lightness, palette selection and cleanup.
- Preserve subject contours, body keypoints, non-facial part boundaries, thin lines and locked cells.
- Keep empty cells separate from white beads and apply material-availability restrictions.
- Return recommended, bestEffort or no valid candidate, and export core formats such as SVG and material CSV.
- Use adapt to apply fixed-cell constraints and material changes to an existing pattern.

The algorithm version is 0.12.1-material-checks. The generation entry point filters out eye, nose and mouth keypoints and part masks. Facial pixels go through the same sampling, palette and cleanup steps as the rest of the image: no reserved facial colors or cells, and no rejection based on facial completeness. Subject masks, body parts and ear contours still guide planning. The general importanceMap also remains in sampling. Filtering uses a copy, so callers retain the original analysis.

Rule-based facial templates, template search and added template colors have been removed. featureOverrides is no longer part of the input contract, and featurePlacements is no longer returned. Experimental analysis and planning interfaces still accept keypoint evidence for research and diagnostics.

## Call the generator

~~~ts
import { createPatternAlgorithm } from '@ai-bead-pattern/pattern-core'

const result = await createPatternAlgorithm().generate({
  image,       // width, height and RGBA data
  palette,     // MaterialPalette
  analysis,    // optional subject, part and keypoint evidence
  options: {
    canvas: { mode: 'fixed', size: { width: 64, height: 64 } },
    styles: ['faithful'],
    maxColors: 24,
    maxCandidates: 1,
    structure: { valueMode: 'preserve', valueStrength: 0 },
  },
})
const candidate = result.recommended ?? result.bestEffort
~~~

The [TypeScript example](README.zh-CN.md#generation-example) calls createPatternAlgorithm with an image, palette, optional analysis and generation options, then selects result.recommended or result.bestEffort. The Chinese comments describe RGBA data and the optional subject, part and keypoint evidence; the example's code and parameter values are preserved.

After cleanup and seam edits, the generator counts occupied cells against `palette.inventory`. An over-budget candidate carries `inventory-exceeded` and per-color `inventoryShortfalls`, and is excluded from valid recommendations. Omitted inventory entries are unrestricted. Independent adapt and export calls do not automatically inherit generation inventory. Printed color codes must be unique, and HEX must agree with integer RGB.

See the [CPU example](../../examples/cpu-pattern/README.md) for runnable file decoding and consistency checks, and the [planning example](../../examples/human-planning/README.md) for drawing principles and semantic evidence.

Callers decode images and decide how to handle best-effort results. [types.ts](src/types.ts) and [index.ts](src/index.ts) define the public types and exports; [experimental.ts](src/experimental.ts) contains the experimental planning interfaces.

## Development and scope

From the repository root, run pnpm --filter @ai-bead-pattern/pattern-core test or typecheck. Check the behavior affected by a change as well as its types.

The core supplies a baseline and post-processing for turning a 256 cartoon into a low-resolution grid. A trained grid network is still planned. See the [training guide](../../docs/training.md) for its paired inputs, targets and evaluation.
