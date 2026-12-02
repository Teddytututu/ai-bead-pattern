# OpenCLIP image-pair scoring

[Simplified Chinese](README.zh-CN.md)

This service compares a source image and a candidate with pinned ViT-B-32, laion2b_s34b_b79k weights. [contracts.py](src/openclip_sidecar/contracts.py) records the model revision and provenance.

Images are fitted onto a 224×224 white canvas while preserving aspect ratio. The response includes semantic similarity, class-distribution retention and pet/bird class margins. confidence measures how concentrated the source-image class evidence is; it is not the candidate's probability of passing review. Raw vectors are cached inside the service only.

## Use

Run these commands from the repository root with uv available.

~~~bash
pnpm openclip:setup
pnpm openclip:test
pnpm openclip:start
~~~

The default address is 127.0.0.1:7102. Set OPENCLIP_PORT to change it and OPENCLIP_ENDPOINT in the Demo. OPENCLIP_DEVICE and OPENCLIP_PRECISION choose the device and precision. On a shared GPU host, also set CUDA_VISIBLE_DEVICES.

pnpm openclip:smoke accepts --reference, --candidate and --candidate-id to check inference on a real image pair. Use tools/auto-eval for quality evaluation on a fixed comparison set; installation and unit tests check different parts of the service.
