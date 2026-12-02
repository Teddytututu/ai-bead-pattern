# Physical bead palettes

[Simplified Chinese](README.zh-CN.md)

This directory holds frozen material data. [material-palettes](../../packages/material-palettes/) registers each palette and supplies its content version.

| File | Registered colors | Automatic matching |
| --- | ---: | --- |
| generic-24.json | 24 | Demo and test palette |
| mard-291.json | 291 | Uses the MARD-specific fill and outline policy |
| perler-123.json | 123 | 118 ordinary colors; 5 special finishes are listed but excluded |

id/code identify the material. RGB/HEX values are screen references, not measurements of physical color error. A transparent bead still occupies a cell; only the empty-cell index means that no bead is placed.

MARD sources and revision are stored in the JSON metadata. Perler products, reference colors, image hashes and exclusions are recorded in the [source records](sources/perler-123-provenance.json) and [rebuild guide](../../docs/perler-123.md). Keep third-party license texts in sources with the data.

After changing material data, check the registry, version hashes, matching restrictions, exported color codes and material counts together. Even display-name changes need these consistency checks.
