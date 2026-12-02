# Pixel-art proposal experiment

[Simplified Chinese](README.zh-CN.md)

This service uses a pinned PixelArt Sprite checkpoint and SD 1.5 LCM-LoRA to produce learned-pixelization and generative-proposal img2img candidates. It is an optional Demo route, separate from the SDXL teacher and the planned second-stage grid model.

Inputs are fitted into the inference canvas with their aspect ratio preserved. The resized result still passes through Pattern Core for grid sampling, material mapping and quality checks. Working-image dimensions and final bead-grid dimensions are separate settings; generated proposals can also change the subject's meaning.

## Use

Run these commands from the repository root with uv available.

~~~bash
pnpm pixel-proposal:setup
pnpm pixel-proposal:test
pnpm build
pnpm demo:ai
~~~

The default sidecar address is 127.0.0.1:7101; PIXEL_PROPOSAL_PORT overrides it. Configure PIXEL_PROPOSAL_ENDPOINT in the Demo. The first real generation may download pinned-revision weights and use a GPU, so select the device before starting.

FastAPI accepts requests. A separate worker generates each seed. The parent validates the returned output and removes the temporary files. Service code and uv.lock define the model configuration. Compare proposals experimentally and review identity, pose and material validity before using them.
