# Pattern API v1

[Simplified Chinese](README.zh-CN.md)

An asynchronous bead-pattern service built with Node HTTP, a Worker and SQLite. Deterministic generation runs without a GPU; neural-analysis adds optional subject-analysis models. This service has its own entry point, separate from the browser Demo's model proxy. It requires Node.js 24.13.0 or later.

## Start

From the remote repository root:

~~~bash
source scripts/dev/remote-env.sh
cp services/pattern-api/.env.example services/pattern-api/.env
pnpm api:dev
~~~

Copy the example only if you do not already have a personal .env. The default port is 7105 and the data directory is services/pattern-api/data. For production, disable PATTERN_DEV_AUTH, set NODE_ENV=production, WECHAT_APP_ID and WECHAT_APP_SECRET, and use HTTPS with a persistent data volume.

The [OpenAPI spec](openapi.json) and [shared contracts](../../packages/pattern-api-contracts/src/index.ts) define the requests. Responses use data/requestId or error/requestId envelopes.

## Request flow

1. Use /v1/auth/dev for development identity. A real client calls /v1/auth/wechat after wx.login.
2. Read /v1/capabilities and choose a palette and version from /v1/palettes.
3. POST /v1/images with the image in the multipart file field and a Bearer token.
4. POST /v1/pattern-jobs with a unique Idempotency-Key. Reuse the key when retrying the same operation.
5. Poll /v1/pattern-jobs/{jobId}; read its /result after success.
6. Choose a candidate and request /exports/{candidateId}?format=png|csv|json.

~~~json
{
  "imageId": "<uploaded-imageId>",
  "paletteId": "mard-291",
  "route": "deterministic",
  "options": {
    "canvas": { "mode": "fixed", "size": { "width": 64, "height": 64 } },
    "styles": ["faithful"],
    "maxColors": 24,
    "maxCandidates": 3,
    "structure": {
      "valueMode": "preserve",
      "valueStrength": 0,
      "contours": { "external": true, "internal": false }
    }
  }
}
~~~

The [request example](README.zh-CN.md#request-example) uses a fixed 64-by-64 canvas, a budget of 24 colors and up to 3 candidates. Its imageId placeholder means the identifier returned by the upload step; replace it with that identifier before sending the request.

Fixed grids support 32/48/64/96. Each image can use at most 48 colors and 3 candidates. Omitting a palette version freezes the current version; an unknown version is rejected. An optional inventory object supplies counts by color ID; omitted colors have unrestricted stock.

## Results and options

- task state describes execution; generationStatus describes pattern quality.
- Review a best-effort candidate and set acceptBestEffort=true to export it. If generation returns no candidate, there is no pattern to export.
- Grid index -1 is an empty cell. Other indices reference colors; material counts include occupied cells only.
- valueMode accepts preserve/adaptive/stylized, and valueStrength ranges from 0–1. Zero strength leaves lightness unchanged before material quantization, which can still introduce color error.
- contours.external and contours.internal control the outer and inner contours. You can set an allowed colorId. MARD's H7 fill exclusion and dark-outline policy do not apply to Perler.
- Facial-template correction has been removed: featureOverrides is rejected and featurePlacements is not returned.

## Models and mobile clients

Set SAM2_ENDPOINT for Grounded-SAM-2. With only REMBG_ENDPOINT, analysis supplies a subject cutout. Strict mode fails when analysis fails; best-effort fallback reports a warning and the route actually used.

Remote analysis requires REMOTE_ANALYSIS_LABEL and client consent through consentToRemoteAnalysis. Clients cannot choose a model URL. See the [mini-program guide](../../apps/wechat-miniapp/README.md) for mobile integration.

## Storage and limits

Uploads accept JPEG/PNG/WebP, up to 5 MiB and 20 million pixels. Animated images are rejected. Images are resized to a longest edge of at most 1024 without enlarging smaller images, while retaining transparency. The default retention period is 24 hours; images referenced by active jobs are protected from cleanup.

The default setup uses one instance, one compute Worker and 20 queue slots. Each user can have up to 3 active jobs, 100 unexpired jobs and 10 images. A disconnected client can resume with jobId. Explicit cancellation stops the job. After a service restart, running jobs are marked SERVICE_RESTARTED; queued jobs from an older algorithm cannot finish under a new version identity.

See [server.ts](src/server.ts) for the exact quotas, timeouts and errors. Scheduling the same database from multiple instances is not supported. Real WeChat login, domain configuration and device permissions require deployment checks.

Run pnpm test:api and pnpm typecheck for validation. After an interface change, run node scripts/maintenance/generate-pattern-openapi.mjs to update the specification.
