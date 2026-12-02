# DINOv2 image-pair scoring

[Simplified Chinese](README.zh-CN.md)

This service uses pinned facebook/dinov2-small weights to compare source and candidate views of the full image, subject, head and important local regions. It returns CLS similarity and patch-correspondence metrics. Raw embeddings stay inside the service.

[contracts.py](src/dinov2_sidecar/contracts.py) records the model revision, input contract and provenance. Views are fitted onto a 224×224 white canvas with their aspect ratio preserved. Similarity helps rank candidates. Check the materials and final grid before making a pattern.

## Start

Run these commands from the repository root with uv available.

~~~bash
pnpm dinov2:setup
uv run --project services/dinov2-sidecar --python 3.11 python -m dinov2_sidecar.prefetch
pnpm dinov2:test
DINOV2_PORT=7106 pnpm dinov2:start
~~~

The default port is 7105, which conflicts with Pattern API. The example therefore uses 7106. Set DINOV2_ENDPOINT=http://127.0.0.1:7106 in the Demo as well. DINOV2_DEVICE=cpu selects CPU execution; assign a GPU explicitly when using CUDA.

/health distinguishes missing weights, cached weights and a loaded model. Prefetch weights before use. DINOV2_ALLOW_DOWNLOAD=1 allows missing weights to be downloaded during a request. Evaluate ranking quality separately on real image pairs.
