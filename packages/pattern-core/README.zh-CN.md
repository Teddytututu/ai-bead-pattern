# Pattern Core

[English](README.md)

这是 TypeScript 图纸生成核心：输入已解码的 RGBA、实体色卡、生成选项及可选 ImageAnalysis，返回候选网格、材料统计、评分和诊断。文件读取、模型调用、登录和上传由调用方处理。

## 当前职责

- 32／48／64／96 等画布规划、主体占位与源图映射。
- A0/A1 采样对照，以及 MVP 结构、轮廓、明暗、配色和精修路线。
- 保护主体轮廓、身体关键点、非五官部件边界、细线和锁定格。
- 区分空板与白珠，处理材料数量及可自动匹配颜色。
- 返回 recommended、bestEffort 或无有效候选，导出 SVG／材料 CSV 等核心格式。
- adapt 对已有图纸的固定格与材料变化进行适配。

算法版本为 0.12.1-material-checks。生成入口移除眼、鼻、嘴等五官关键点和部件蒙版的引导：五官按输入像素统一采样、配色和清理，不预留五官颜色或格子，也不按五官完整性否决候选。主体蒙版、身体与耳朵等轮廓结构继续参与规划。通用 importanceMap 仍参与统一采样。来源分析由调用方保留，生成时过滤副本。

规则五官模板、模板搜索与补色已删除；输入合同已移除 featureOverrides，输出不再包含 featurePlacements。实验分析／规划接口继续接受关键点证据，用于独立研究与诊断。

## 调用

<a id="generation-example"></a>

~~~ts
import { createPatternAlgorithm } from '@ai-bead-pattern/pattern-core'

const result = await createPatternAlgorithm().generate({
  image,       // width、height、RGBA data
  palette,     // MaterialPalette
  analysis,    // 可省略的主体、部件和关键点证据
  options: {
    canvas: { mode: 'fixed', size: { width: 64, height: 64 } },
    styles: ['faithful'],
    maxColors: 24,
    maxCandidates: 1,
    structure: { valueMode: 'preserve', valueStrength: 0 },
  },
})
const candidate = result.recommended ?? result.bestEffort
~~~

生成器完成全部清理和接缝改色后，按最终占用格核对 `palette.inventory`；超量候选带 `inventory-exceeded` 与逐色 `inventoryShortfalls`，不进入有效推荐。省略库存项表示不限量；独立 adapt 和导出入口不自动带入生成库存。颜色打印代码唯一，HEX 必须与整数 RGB 一致。

可运行的文件解码与一致性检查见 [CPU 示例](../../examples/cpu-pattern/README.md)，人类规则与语义证据见 [规划示例](../../examples/human-planning/README.md)。

调用方负责解析图片和明确处理 best-effort。完整类型以 [types.ts](src/types.ts)及[index.ts](src/index.ts)为准，实验规划接口位于 [experimental.ts](src/experimental.ts)。

## 开发与边界

在仓库根目录运行 pnpm --filter @ai-bead-pattern/pattern-core test 或 typecheck。修改后核对受影响的行为及类型。

核心提供 256 卡通图到低分辨率网格的基线与后处理；网格神经网络仍在计划中。下一步的配对输入、目标与评测见 [训练路线](../../docs/training.md)。
