# Reference-grid reading and historical review tools

[Simplified Chinese](README.zh-CN.md)

The directory keeps its historical name. It now handles source inventories, grid calibration, model part evidence and historical review packages. There is no active rule-template library or trained template/full-grid generation model.

The tools still validate historical template-learning-v1 files. prepare copies [task-contract.md](task-contract.md) and [evaluation-protocol.md](evaluation-protocol.md) into each new run and hashes them. Keep those files with the preparation workflow.

## Prepare and read grids

From the remote repository root, using the configured SAM2 environment:

~~~bash
services/sam2-sidecar/.venv/bin/python tools/template-learning/run.py prepare --manifest output/datasets/bead-patterns-2026-09-29/manifest.jsonl --data-root output/datasets/bead-patterns-2026-09-29 --output output/template-learning/new-run
services/sam2-sidecar/.venv/bin/python tools/template-learning/run.py grid-pilot --run output/template-learning/new-run --limit 24
services/sam2-sidecar/.venv/bin/python -m unittest discover -s tools/template-learning/tests -v
~~~

Use a new output directory to preserve frozen files, predictions and review corrections. prepare validates source images and exports candidates, leaving the training manifest empty. grid-pilot proposes panels for the square-grid layouts it supports; inspect those proposals before treating them as read grids.

## Model evidence and review

runtime, group-pilot and preannotate provide model smoke tests, similar-group suggestions and part pre-annotations. Assign a GPU before real inference. Save model predictions separately from reviewed targets.

review.py build creates the historical review UI; import reads its exports into a new directory. Reviews cover full-grid spacing and occupancy, part boxes, color roles, anchors, visibility and source relationships. Keep white beads, empty board, unknown values and padding distinct. Use unknown when a value cannot be confirmed.

The historical review page and frozen protocols remain for data compatibility. Use [eye-target annotation](../../docs/region-annotation-guide.md) for new eye targets and the [training plan](../../docs/training.md) for new two-stage pairs. Old role matrices need a reviewed mapping before they can serve as new grid supervision.
