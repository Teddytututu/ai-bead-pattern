# WeChat mini-program example

[Simplified Chinese](README.zh-CN.md)

The client lets users select an image, upload it, create a job, preview candidates, inspect materials and download PNG/CSV/JSON files. Pattern API generates the patterns on the server. The phone does not load SDXL or a grid network.

## Connect the client

1. Start [Pattern API](../../services/pattern-api/README.md) on the remote host.
2. Set apiBaseUrl in config.ts. The development address 127.0.0.1 refers to the device using it; a phone cannot use that address to reach your computer.
3. Run pnpm wechat:build from the remote repository root to build the SDK and page JavaScript. Sync the build outputs through the remote-development workflow, then import this directory into WeChat Developer Tools.
4. For real login, clear devUserId and configure your AppID and HTTPS API. Keep AppSecret on the server.
5. Configure the request/uploadFile/downloadFile domains. Check login, background recovery, downloads and photo permissions on Android/iOS.

The page loads MARD, Perler and generic palettes from the API. It supports grid size, color budget, lightness strength and inner/outer contours. Facial-template parameters have been removed.

## SDK

[wechat-client](../../packages/wechat-client/) accepts an injectable wx adapter and provides ESM/CommonJS builds.

~~~ts
const client = new WechatPatternClient({ baseUrl: 'https://your-api-domain', wx })
await client.login()
const image = await client.uploadImage(tempFilePath)
const job = await client.createPatternJob({ imageId: image.imageId }, requestKey)
const waiting = client.waitForPatternJob(job.jobId, { onUpdate: showStatus })
const terminal = await waiting.promise
if (terminal.state === 'succeeded') {
  const result = await client.getResult(job.jobId)
}
~~~

The [SDK example](README.zh-CN.md#sdk-example) shows login, upload, job creation, polling and result retrieval. The baseUrl string in that example is a placeholder for your HTTPS API domain; keep the API credentials on the server.

Reuse requestKey when retrying the same request. Stop polling while the app is in the background, then resume with jobId in the foreground. Stopping polling leaves the server job running; call the SDK's cancelJob to request cancellation.

Show the processing and retention notice before upload. Users can save a PNG to their photo album or choose to share CSV/JSON files. Check those actions in the real WeChat environment after compilation and HTTP tests.
