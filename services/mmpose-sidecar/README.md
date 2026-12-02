# RTMPose pet keypoints

[Simplified Chinese](README.zh-CN.md)

The service accepts one or more pet boxes and runs RTMPose-M AP-10K ONNX to return 17 keypoints per instance. Boxes usually come from Grounded-SAM-2, and instance identities are retained in the response.

The model input is N×3×256×256 and the SimCC output is N×17×512. See [contracts.py](src/mmpose_sidecar/contracts.py) for preprocessing, the weight SHA-256 and provenance. These are the tensor dimensions used by the implementation.

## Use

Run these commands from the repository root with uv available.

~~~bash
pnpm mmpose:setup
pnpm mmpose:test
pnpm mmpose:start
~~~

The default address is 127.0.0.1:7104; MMPOSE_PORT overrides it. The Demo uses MMPOSE_ENDPOINT. Set MMPOSE_MODEL_PATH to use an existing ONNX file. MMPOSE_DEVICE=cuda requests an available CUDA provider and requires an assigned GPU. Diagnostics record the provider actually used.

/health distinguishes missing, cached and loaded weights; pnpm mmpose:smoke runs real inference. Keypoints provide position evidence; they cannot replace segmentation masks or reviewed annotations. The main generator does not use them to apply facial templates.
