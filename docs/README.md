# Documentation

[Simplified Chinese](README.zh-CN.md)

Start with the guide for the part you want to use. Each page describes the current implementation and labels planned work. Runtime versions come from lockfiles and service configuration; dataset counts come from manifests and review records.

| Topic | Guide |
| --- | --- |
| Components and generation pipeline | [Architecture](architecture.md) |
| Source images, cartoons and final grids | [Training plan](training.md) |
| SSH, installation, port forwarding and backups | [Remote development](remote-development.md) |
| Uploads, retention and service deployment | [Data handling](privacy.md) |
| HTTP jobs and exports | [Pattern API](../services/pattern-api/README.md) |
| Mobile client | [WeChat mini-program](../apps/wechat-miniapp/README.md) |
| Reviewing source-to-cartoon pairs | [Teacher review](../apps/teacher-review/README.md) |
| The 1,162 accepted Qwen teacher cartoons | [Download and use](qwen-teachers-1162.md) |
| Teacher service, frozen data, training and backups | [Teacher Loop](../tools/teacher-loop/README.md) |
| Eye targets on complete grids | [Training annotation](region-annotation-guide.md) |
| Local repairs in the workbench | [Region generation v3](region-generation-v3.md) |
| Physical palette data | [Palette directory](../assets/palettes/README.md), [Perler sources](perler-123.md) |
| Mask-editing evaluation | [Mask Gate](mask-failure-gate.md) |
| Portrait-analysis evaluation | [Vision Gate](vision-gate.md) |
| Reference patterns and historical review packages | [Dataset tools](../tools/bead-dataset/README.md), [grid-reading and review tools](../tools/template-learning/README.md) |

The other guides in this directory are currently in Chinese; package README files have English and Chinese editions. Each model-service README covers its purpose, setup and tests. Update that guide when its behavior changes, and keep one current entry point for a replacement workflow. Run logs, experiment reports and frozen-data notes stay with their own artifacts.
