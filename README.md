<h1 align="center">AI Bead Pattern · 图像转拼豆图纸</h1>

<p align="center">
  上传一张照片，在浏览器里生成可以照着拼的拼豆图纸：按实体色卡配色、统计每种色号用多少颗、导出 PNG / CSV / JSON。
</p>

<p align="center">
  <a href="https://teddytututu.github.io/ai-bead-pattern/"><b>在线试用</b></a> ·
  <a href="#快速开始">快速开始</a> ·
  <a href="docs/architecture.md">架构</a> ·
  <a href="docs/development.md">开发说明</a> ·
  <a href="README.en.md">English</a>
</p>

<p align="center">
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-blue.svg"></a>
  <a href="https://github.com/Teddytututu/ai-bead-pattern/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/Teddytututu/ai-bead-pattern/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.9-3178c6.svg">
  <img alt="Node.js 24+" src="https://img.shields.io/badge/node-%3E%3D24-339933.svg">
</p>

<p align="center">
  <img src="docs/images/photo-to-pattern.png" alt="四组示例：左边是原照片，右边是工作台生成的 48 × 48 拼豆图纸" width="100%">
</p>

<sub>上图是工作台的真实输出（48 格、最多 20 色、MARD 291 色卡、圆珠显示）。猫咪是项目自带示例，并使用自带的主体蒙版；其余照片来自 Wikimedia Commons，作者与许可见 <a href="apps/demo/assets/repository-samples/credits.html">示例图库署名</a>。</sub>

## 功能

- **浏览器里直接生成**：生成算法是 TypeScript 写的确定性流程（网格采样 → 实体色配色 → 轮廓保护 → 精修 → 质量检查），整个过程在浏览器里运行，不需要 GPU。
- **按实体色卡配色**：内置 MARD 291、Perler 123（其中 118 色参与自动匹配）和通用 24 色卡，用 CIEDE2000 色差匹配，可设置最多用几种颜色。
- **多个候选一起比**：一次给出不同网格（32 / 48 / 64）和风格（还原、简洁、高对比……）的候选，点一下切换，右侧显示总豆数、色号清单和算法诊断。
- **备料与导出**：色号清单按用量或色号排序；可以填入手头库存，缺料的颜色会标出来；导出 PNG 图纸、CSV 用量表或 JSON 网格。
- **20 张示例图**：猫、狗、兔子、鹦鹉、豚鼠，点一下就能试；生成过程中也可以随时换图。

<p align="center">
  <img src="docs/images/workbench.png" alt="拼豆工作台：左侧选图和参数，中间是图纸，下方是候选，右侧是色号清单" width="100%">
</p>

## 快速开始

需要 Node.js 24+ 和 pnpm。

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm demo:quick
```

打开终端里显示的地址（默认 `http://127.0.0.1:4173/apps/demo/`），点左侧任意示例图，或者点“换图”上传自己的照片。

不想装环境的话，直接打开 [在线试用](https://teddytututu.github.io/ai-bead-pattern/)。在线版是同一个工作台的静态版本，只运行浏览器里的确定性路线；主体分割等模型服务需要按 [开发说明](docs/development.md) 在本地启动。

## 项目里还有什么

| 部分 | 位置 | 说明 |
| --- | --- | --- |
| 生成算法 | [`packages/pattern-core`](packages/pattern-core) | 采样、配色、轮廓、精修、质量检查、导出 |
| 实体色卡 | [`packages/material-palettes`](packages/material-palettes)、[`assets/palettes`](assets/palettes) | MARD / Perler / 通用色卡数据与来源 |
| HTTP API | [`services/pattern-api`](services/pattern-api/README.md) | 异步任务接口，附 OpenAPI 描述 |
| 微信小程序示例 | [`apps/wechat-miniapp`](apps/wechat-miniapp/README.md) | 调用上面的 API；真机上线需要自己的域名和微信配置 |
| 可选模型服务 | [`services/`](services) | GroundingDINO + SAM 2.1 主体分析等，独立启动 |
| 算法对照页 | [`apps/demo/portfolio.html`](apps/demo/portfolio.html) | 六张合成测试图上对比基础采样和完整算法 |

## 测试

```sh
pnpm test        # 单元测试
pnpm typecheck
pnpm test:e2e    # 浏览器端到端测试（需要 Playwright Chromium）
```

远端开发、训练数据、教师图审核和各模型服务的说明见 [开发说明](docs/development.md) 和 [文档目录](docs/README.md)。

## 许可

代码使用 [MIT](LICENSE)。示例照片保留各自的 CC 许可，见 [示例图库署名](apps/demo/assets/repository-samples/credits.html)。
