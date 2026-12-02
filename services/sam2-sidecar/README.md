# Grounded-SAM-2 subject and part analysis

[Simplified Chinese](README.zh-CN.md)

This service uses pinned GroundingDINO Tiny + SAM 2.1 Small for automatic subject and part detection, plus prompted instance segmentation. [contracts.py](src/sam2_sidecar/contracts.py) records model identity, revision and provenance. pyproject.toml and uv.lock define the environment.

## Output

The automatic route returns instance classes, detection scores, SAM scores, source-sized RLE masks and semantic regions. When part analysis is requested, it looks for eyes, nose, mouth, ears and body parts within the subject region, then measures their positions and local orientations.

Missing part detections produce warnings; automatic analysis fails if no subject is detected. The service does not mirror an eye, invent a geometric mask or draw missing features. Confidence is uncalibrated, and local orientation is not a three-dimensional head-pose estimate.

The interactive route accepts rough outlines, boxes and positive or negative points. It returns candidate masks and the reason for the selection. The gateway manages timeouts; each model backend serializes its own inference calls.

## Start and connect

Run these commands from the repository root with uv available.

~~~bash
pnpm sam2:setup
pnpm sam2:prefetch
pnpm sam2:test
CUDA_VISIBLE_DEVICES=<assigned-gpu-id> pnpm sam2:start
~~~

Replace `<assigned-gpu-id>` with the device assigned to you before running the startup command. SAM2_DEVICE=cpu selects CPU execution. The default address is 127.0.0.1:7103; SAM2_PORT overrides it. Both the Demo and product API use SAM2_ENDPOINT.

After pnpm build, pnpm demo:net can start the Demo and subject service together when needed. /health/grounded reports the combined model status.

## Cache and checks

setup/prefetch fetch the pinned weights before use. Inference reads the cache by default; SAM2_ALLOW_RUNTIME_DOWNLOAD=1 permits downloading missing weights during a request. The usual cache is .tools/huggingface/pinned.

pnpm sam2:smoke and pnpm sam2:grounded-smoke run real models and need an assigned device. They check the inference path. Segmentation quality across portraits, animals and cartoons requires a separate image evaluation.
