# 人类画法与语义规划：纯 CPU 最小例子

本例把**教程原则 → 主生成器**和**模型输出契约 → 语义证据 → 主生成器**接在同一个 32×32 合成输入上。运行真实的 `HttpVisionProvider`、`CompositeImageAnalyzer` 和 `createPatternAlgorithm`；fetch 完全替换为预制响应，真实模型调用和网络请求均为 **0**。

在仓库依赖已安装、`pnpm build` 完成后，从仓库根目录运行：

```bash
node examples/human-planning/run.mjs
```

可用 `--output /path/to/results` 指定输出目录。默认写入 `output/human-planning/`，保存输入 PNG、`synthetic-wire.json`、请求契约、融合后的 `analysis.json`、两份图纸 JSON/CSV/SVG/PNG 预览和 `summary.json`。不需要模型权重、Python 或 GPU。

## 两条可核链

| 来源原则 | 工程落点和实际调用条件 | 本例观测 |
| --- | --- | --- |
| [skeddles 的描边教程](https://lospec.com/articles/pixel-art-outlines/)，Where To Outline：外轮廓帮助主体与背景分离，内部线用于需要区分的位置 | `planning/contour-planner.ts`；MVP 主链使用输入中明确提供的主体蒙版生成外边，使用语义区域生成内边，`structure.contours` 控制开关 | 同一输入与分析只切换外/内描边，材料分配改变 98 格；两个结果都是 323 豆、1 个主体组件、1 个孔洞 |
| [ilkkke 的 16×16 教程](https://photonstorm.com/art/tutorials-art/16x16-pixel-art-tutorial)，Base Colours → Shadows：先安排底色，再组织阴影 | MVP 主链有已落格的 ear/torso 等详细语义且未走细线保护旁路时，进入 `buildValuePlan`，随后 `buildPalettePlan({ preserveCellColors: true })` | 形成 9 个明度角色并按格分配 Perler 材料。本例使用 preserve，明度规划阶段不改源 L，不声称自动重绘光照或硬保证所有材料明度间距 |

对应源文件：`packages/pattern-core/src/pipeline.ts`、`planning/value-planner.ts`、`planning/palette-planner.ts`、`planning/contour-planner.ts`。教程给出画法原则；分位数、色差预算和数值阈值是本项目的工程实现，不是教程中的参数处方。

## 合成模型证据怎样进入主链

脚本用当前 `grounded-sam2-local` manifest 固定响应身份，走 PNG/FormData、COCO RLE 解码、网关校验及语义融合。假响应提供 subject、ear、torso、eye。公开生成入口移除显式 eye 区域/关键点，保留耳朵和躯干的结构指导。脚本同时断言：删除眼证据后图纸和 generationId 相同；只保留的耳朵/躯干进入结构计划；最终占用用独立四邻接遍历核为 1 组件/1 孔洞。

本例的通用 importanceMap 为零。生成入口仍会保留一般重要性图，因此上述眼证据结论不能扩大为“眼位置的任何模型信息都无影响”。关闭描边时为 4 色，开启为 7 色；98 是最终材料格差异，包含配色集合受开关影响的结果，不等于描边像素数。

这些固定值用于检查当前实现的可重复行为。它们不证明真实 SAM 识别准确率、教程方法的审美收益、每种材料颜色各自的连通性或实物校色效果。
