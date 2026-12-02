# SDXL teacher loop

[Simplified Chinese](README.zh-CN.md)

These tools generate 256×256 cartoon previews from high-resolution source images and support generation rounds, A/B review, versioned exports, training snapshots and LoRA training. The teacher loop runs separately from the product generator. The second-stage full-grid network is not implemented.

See the [teacher-review guide](../../apps/teacher-review/README.md) for the review workflow and the [training plan](../../docs/training.md) for the stage definitions.

## Data and training

Preparation builds inputs from animal photos and anime faces. The manifest fixes the items, sources, hashes and split. Train from that manifest, not by scanning images. Number mappings preserve old IDs so existing annotations remain valid.

New rounds save a high-resolution render and a padded, aspect-preserving 256×256 preview, with hashes for both. Once the preview is accepted, teacher LoRA training uses the corresponding render and text. This is style training: the source image is not a paired UNet condition; the fixed Canny condition is used at inference when ControlNet is enabled.

A freeze takes the latest review decision for each input. A new rejection removes an older target, and each input contributes at most one target. Only train items enter training; validation/test stay out of gradient updates. At least 20 accepted, independent train inputs are required to start. Model quality is evaluated separately.

Snapshots and artifacts retain training parameters, the pinned base model, seeds and adapter identity. Compare a trained adapter's new round against fixed validation sources before adopting it.

## Run remotely

From the repository root, with dependencies already installed, run the preparation steps you need:

~~~bash
source scripts/dev/remote-env.sh
services/sam2-sidecar/.venv/bin/python tools/teacher-loop/prepare.py
services/sdxl-region-sidecar/.venv/bin/python tools/teacher-loop/number_dataset.py
services/sdxl-region-sidecar/.venv/bin/python tools/teacher-loop/prefetch.py
services/sdxl-region-sidecar/.venv/bin/python tools/teacher-loop/prefetch-control.py
services/sam2-sidecar/.venv/bin/python tools/teacher-loop/controls.py
~~~

prepare refuses to overwrite an existing manifest. Do not initialize again when data already exists. Use server.py --gpu to select the single GPU assigned to you; --port defaults to 7119. The service listens on loopback only and coordinates tasks with a GPU lock. See the worker section below for multi-GPU generation shards.

## Save and restore

The default data root is output/teacher-loop; TEACHER_LOOP_DATA overrides it. Keep the review database, history, snapshots and exports on persistent storage. If images, rounds or adapters are linked to temporary storage, keep a verified backup elsewhere.

Run the following from the repository root of a working copy with SSH already configured.

~~~powershell
pwsh -NoProfile -File scripts/dev/teacher-review.ps1 -Action tunnel
pwsh -NoProfile -File scripts/dev/teacher-review.ps1 -Action backup -Scope all
~~~

Check the archive hash after transfer. The backup tool takes a consistent SQLite snapshot and includes only completed items when collecting results and adapters. A database backup downloaded from the page does not contain every image. Restoration needs a matching dataset, numbering map, images, database, snapshots and adapters.

Group exports are named by range, and the backend stores versions in content-hash directories. When merging reviews, choose the newer review_version for each round_id+item_id. Repeated exports are versions of the same records, not new samples.

## Checks

Run these checks from the repository root. The browser check needs Playwright Chromium installed and the review service already running with the dataset expected by the script.

~~~bash
services/sdxl-region-sidecar/.venv/bin/python -m unittest discover -s tools/teacher-loop/tests -v
node tools/teacher-loop/tests/browser.mjs
~~~

Unit tests use temporary databases. The browser check intercepts review writes and export responses; page and data reads use the running local service. tests/gpu_smoke.py uses a real GPU for synthetic diagnostics, so select its device separately. Keep training logs, failure lists and review evidence with the task artifacts.

## Complete a round on multiple GPUs

Workers support --shard-index 0 through N-1 and --shard-count N. A fixed interleaved order gives each worker a disjoint set of inputs. Use a separate job record and an explicit --gpu for each worker. The default shard count is 1, preserving the single-GPU service behavior. A per-image file lock protects generation. Validated complete results are skipped, preserving reviewed candidate bytes. Before replacing parallel workers, stop the old workers and mark their jobs cancelled; completed results and reviews remain. Sharding applies to generation only, not formal training.
