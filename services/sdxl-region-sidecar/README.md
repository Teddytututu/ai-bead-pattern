# SDXL region-generation experiment

[Simplified Chinese](README.zh-CN.md)

This service generates candidates inside a selected area of a complete bead grid, using SDXL Inpainting and an optional LoRA. The source-to-256 cartoon-review workflow runs separately. A full-grid network for 256-to-32/64 conversion is not implemented.

Requests follow [region-generation-v3](../../docs/region-generation-v3.md). The product workbench uses guidance masks; eye-target annotation follows the separate [training-target protocol](../../docs/region-annotation-guide.md).

## Run

From the remote repository root, with uv available:

~~~bash
pnpm sdxl:setup
pnpm sdxl:prefetch
pnpm sdxl:test
pnpm build
~~~

Once a GPU is assigned, set CUDA_VISIBLE_DEVICES and run pnpm sdxl:start. pnpm demo:sdxl starts the experimental Demo with the service. The default sidecar address is 127.0.0.1:7117; SDXL_REGION_PORT overrides it. The Demo uses SDXL_REGION_ENDPOINT, and its experiment page is /apps/demo/region.html.

Pinned models and dependencies are recorded in the [model implementation](src/sdxl_region_sidecar/engine.py), pyproject.toml and uv.lock. The default is model CPU offload. SDXL_REGION_OFFLOAD=sequential selects the lower-memory path; measure its speed on your hardware.

## Workflow and interface

1. Import a complete grid no larger than 64×64, then choose editable cells, locked cells, a skin color and a prompt.
2. POST /v1/regions/prepare to confirm the context and palette, and receive contextSha256.
3. POST /v1/regions/generate with the same request and fingerprint to receive candidate or rejected.
4. Inspect the candidate, accept or reject it, undo if needed, then export the grid and replay.

Run prepare again whenever the input changes. The editable area is filled with the selected skin color in the conditioning image. Locked cells and cells outside that area stay unchanged. Structural checks reject uncovered or transparent edited cells and outputs with no cell changes. Detail-repair mode adds flatness and unchanged-region checks. Inspect the candidate to judge its eye shape and meaning.

/health reports service status and /v1/regions/example supplies a synthetic example. Errors include 422 for parameters or stale context, 409 for a busy service and 503 for model or resource problems. Inference runs serially in one process. A browser disconnect may leave GPU work running.

## Adapter and tests

Set SDXL_REGION_LORA on the server to choose a file. The companion manifest uses the weight path with its suffix replaced by .json, for example adapter.json; it records baseModel, baseRevision and sha256. A request uses the adapter only with adapter=configured; none disables it. The browser cannot supply arbitrary weight paths.

pnpm sdxl:smoke, sdxl:lora-smoke and sdxl:vae-smoke require an explicit device and a new output directory. The single-step LoRA smoke test is a synthetic diagnostic. Use training artifacts and independent evaluation to decide whether an adapter is ready for use.
