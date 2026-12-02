# Minimal CPU example

[Simplified Chinese](README.zh-CN.md)

Generate bead patterns from two repository images, then read the exports back to check every cell and material count. This example uses the built Pattern Core, material catalog and the root sharp dependency. It runs without a web app, API or model service. Run all commands from the repository root with Node 24 and pnpm 11.19.0.

## Install, generate and read back

~~~bash
npm exec --yes --package=pnpm@11.19.0 -- pnpm install --frozen-lockfile
npm exec --yes --package=pnpm@11.19.0 -- pnpm build:cpu
node examples/cpu-pattern/generate.mjs --output output/cpu-pattern
node examples/cpu-pattern/check.mjs output/cpu-pattern/pattern.json output/cpu-pattern/materials.csv
~~~

If the required pnpm version is already installed, `pnpm example:cpu` builds the two CPU packages and runs the default frog example. Decoding applies EXIF orientation, converts to sRGB/RGBA and resizes proportionally to a longest edge of at most 512 without upscaling. The example selects preserve/0 and disables inner and outer contours so transparency and material mapping are easier to inspect. See the [planning example](../human-planning/README.md) for contour behavior. A fixed clock value of 0 makes `generatedAt` reproducible; it is not the run date.

| Default input | Grid | Beads | Materials | Empty cells |
| --- | --- | ---: | ---: | ---: |
| `tests/fixtures/images/frog.jpg` | 32×32 | 1,024 | 12 | 0 |
| `tests/fixtures/images/kitten.jfif` | 32×32 | 672 | 11 | 352 |

To run the second image:

~~~bash
node examples/cpu-pattern/generate.mjs --input tests/fixtures/images/kitten.jfif --output output/cpu-kitten
node examples/cpu-pattern/check.mjs output/cpu-kitten/pattern.json output/cpu-kitten/materials.csv
~~~

`expected.json` stores the input SHA-256 values, palette version, generation identity and per-color counts as fixed regression references. The results describe these two images.

## Output files

A successful run exits with 0 and writes a new `checks.json`.

| File | Contents |
| --- | --- |
| `request.json` | Input identity, decoded dimensions, palette identity, options and supplied inventory |
| `pattern.json` | `bead-pattern-document-v1`: row-major material grid, colors, per-color counts and metadata |
| `preview.png` | RGB filled from the same JSON grid; empty cells use alpha=0; nearest-neighbor scaling by 16 |
| `pattern.svg` | Actual color codes in each cell, black or white text chosen for contrast, and a material-count legend |
| `materials.csv` | UTF-8 BOM, CRLF, full quoting and formula-prefix escaping; columns for brand, palette, version, code, HEX and quantity |
| `checks.json` | Independent grid recount against candidate statistics, document, CSV and declared inventory; read-back checks of every PNG RGBA pixel and SVG cell position, fill, code and nominal text contrast of at least 4.5:1 |
| `diagnostics.json` | No valid candidate or a runtime error, with exit code 2 or 1 respectively |

The command manages the seven filenames above. Once the command line has been parsed successfully, each run clears its old outputs first. A later input, generation or export failure therefore cannot leave an old `checks.json`. Files with other names remain untouched. Success writes `checks.json` last and removes previous diagnostics. Choose a separate output directory for each result you want to keep.

## Transparency and inventory

Empty board and white beads are separate values. Inventory counts occupied cells.

| Option | Meaning |
| --- | --- |
| `--alpha mask` (default) | If the image has transparent pixels, alpha supplies a subject mask with recorded provenance. The transparent exterior stays empty. Generation rejects an image whose alpha is entirely below 0.5. |
| `--alpha composite` | No subject mask is created. The core composites alpha onto the background before sampling, so transparent regions inside the frame become material cells. |
| `--inventory JSON` | A JSON object maps `colorId` to non-negative integer counts. Omitted colors are unrestricted; 0 excludes a color; insufficient positive stock makes the candidate invalid. |
| `--grid N` | Integer 1–96 for an N×N output. The image is fitted proportionally and the padding stays empty. |
| `--max-colors N` | Limited to 1–48 in this example. Actual color use may be below the budget. |
| `--palette ID` | Defaults to `perler-123`; `mard-291` and `generic-24` are also available. |

The default frog needs 458 beads of `80-19001`. The included `stock-short.json` supplies only 457:

~~~bash
node examples/cpu-pattern/generate.mjs --inventory examples/cpu-pattern/stock-short.json --output output/cpu-stock-short
~~~

Expected exit code: **2**. The diagnostic is `inventory-exceeded`, with 458 required / 457 available / 1 missing. Only the request and diagnostic remain. The current implementation reports the shortage; it does not recolor white cells to fit stock.

## Checker and regressions

The checker reads the exported bytes and recounts them independently. It checks grid indices, cell counts, per-color counts, color codes, HEX/RGB, metadata totals and CSV rows. Supply the optional inventory JSON path to check declared stock too.

~~~bash
node examples/cpu-pattern/check.mjs output/cpu-pattern/pattern.json output/cpu-pattern/materials.csv examples/cpu-pattern/stock-short.json
node --test examples/cpu-pattern/test.mjs
~~~

The first command exits with **1** because stock is short by 1. The second runs regressions for transparent subjects, cleanup after failed reruns, and valid or damaged exports. The checker validates supplied data; it does not infer inventory, judge appearance or calibrate physical colors.
