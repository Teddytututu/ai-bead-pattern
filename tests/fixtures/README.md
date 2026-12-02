# Test fixtures

[Simplified Chinese](README.zh-CN.md)

This directory contains fixed test resources, manifest formats and machine-readable baselines.

- images holds existing sample images. Check their permitted uses separately before training on them.
- benchmarks holds historical performance samples with measurement versions and times for regression comparison.
- dataset-manifest.schema.json defines evaluation manifests, including sources, content fingerprints, annotation locations and usage status. Restricted images remain in private storage.

Core and service tests live in their packages. Web unit and browser tests live in apps/demo/tests. Write screenshots, traces, temporary reports and test databases to output/tests instead of committing them here.

Synthetic regressions check code behavior. Real-image quality requires independent annotations and a frozen evaluation set. When changing a fixture, explain the behavior it represents and preserve a failing case until its cause is understood.
