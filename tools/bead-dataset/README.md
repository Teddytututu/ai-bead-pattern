# Reference-pattern collection and indexing

[Simplified Chinese](README.zh-CN.md)

These tools record the sources, content hashes and categories of reference bead patterns, then build an offline gallery and index. The versioned [snapshot](snapshot/) stores metadata for a fixed batch. Source images, complete manifests, saved pages and SQLite data live in the Git-ignored output/datasets directory.

The fixed reference batch records 2,435 valid PNG files. That is a snapshot count, not a count of approved training samples. Image dimensions do not determine grid dimensions. Leave unknown grid sizes unknown, and review hexagonal or multi-part layouts separately.

## Use

Run from the remote repository root, with Pillow installed in the environment used by these commands:

~~~bash
services/sam2-sidecar/.venv/bin/python tools/bead-dataset/index_dataset.py
services/sam2-sidecar/.venv/bin/python tools/bead-dataset/finalize_notes.py
node tools/bead-dataset/validate_gallery.cjs
~~~

The scripts use fixed batch paths and need the existing source images, manifest and collection reports. The indexer validates source-image hashes and writes JSON/JSONL, SQLite, contact sheets and gallery pages. It does not train a model.

collect.py and expand.py collect data over the network; ordinary checks do not run them. Public pages can change, so recollecting them may not reproduce the snapshot. Read the manifest rather than inferring membership from an image directory, which may retain excluded files.

## What the records mean

Source review, usage eligibility and visual classification are separate fields in snapshot. The current reference batch is not a paired dataset of source illustration, cartoon and final grid. A screenshot needs reviewed cell labels before it can be used as a grid target.

The [grid-review tools](../template-learning/README.md) produce calibration, part evidence and review records. Training eligibility remains a separate decision. See the [training plan](../../docs/training.md) for the two stages' inputs and targets.

Keep source images, author information, saved source pages and license records with the data. A README generated for a gallery describes that package and should stay with it.
