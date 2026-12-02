# AI Gateway

[Simplified Chinese](README.zh-CN.md)

AI Gateway presents model services through a common Provider interface. It validates requests, selects capabilities, handles timeouts and cancellation, normalizes results, merges evidence and records each provider's contribution. Endpoints are configured on the server; clients cannot submit arbitrary model URLs.

## Integrations

| Capability | Implementation |
| --- | --- |
| Subject cutout | rembg / BiRefNet HTTP adapter |
| Subject and part masks | GroundingDINO Tiny + SAM 2.1 Small |
| Interactive segmentation | SAM2 with boxes, points and rough outlines |
| Pet keypoints | Optional MMPose / RTMPose |
| Pixelization and style proposals | Optional Pixel proposal |
| Similarity and preference features | Optional OpenCLIP and DINOv2 |
| Portrait evidence | Keypoint and semantic adapters; the default entry point has no deployed MediaPipe inference |

See [model-catalog.ts](src/model-catalog.ts) for registered models and [index.ts](src/index.ts) for public exports. A catalog entry records a model's identity and capabilities; install and start its service separately.

## How it is used

The Demo calls the gateway through apps/demo/server/ai-api.mjs. The product API Worker enables subject analysis through its own configuration. Each HTTP model service manages its weights and environment.

Analysis records the source dimensions, model version, confidence and provenance. Confirmation through `userConfirmed` raises subject-mask trust and selection priority while preserving the original model confidence. Missing parts remain missing evidence; the gateway does not fill in facial features with rules.

The older geometry inference in pet-analysis.ts remains available for offline evaluation and compatibility calls. The production gateway does not treat it as model output. Visual scores provide ranking evidence and need separate quality evaluation.

Cancellation or timeout ends the client's wait. GPU work already running in a sidecar may continue.

## Checks

Run these checks from the repository root after the initial workspace build; typecheck reads Pattern Core's generated declarations.

~~~bash
pnpm --filter @ai-bead-pattern/ai-gateway typecheck
pnpm --filter @ai-bead-pattern/ai-gateway test
~~~

Provider contract tests and real-model smoke tests run separately. Each sidecar README documents its ports, model cache and device selection. See the [architecture guide](../../docs/architecture.md) for the full execution path.
