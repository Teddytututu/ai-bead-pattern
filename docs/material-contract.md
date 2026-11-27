# 最终材料契约与导出

**图纸正确性以最终占用格、实际材料身份和候选有效性共同判断。** 库存检查放在候选生成的末尾，CSV/SVG/JSON 则继续使用已有的 `createPatternDocument`。它们解决的是不同层面的错误：生成资格、材料身份、文件内部一致性。

## 最小反例

| 输入 | 原行为 | 当前行为 |
| --- | --- | --- |
| 4×4 全红，红库存 1、白库存 15，无详细语义 | `success`，16 红；材料表虽数对了，库存约束未落实 | 保留同一格图作为 `best-effort`，缺红 15，不推荐 |
| 3×3，红 8 / 蓝 1，库存恰为 8 / 1；孤立小块清理打开 | 按格规划先分 8 红 1 蓝，清理后变成 9 红，却仍成功 | 最终再数得到 9 红，报告缺 1 |
| 两个材料 ID 使用相同打印 code | 两种颜色在图纸与清单上使用同一色号 | 生成和导出均拒绝歧义 code |
| RGB 为红、HEX 为蓝 | 读 RGB 的预览和读 HEX 的 SVG 可能显示不同颜色 | 生成和导出均拒绝 HEX/RGB 不一致 |
| 一格图的旧 `metadata.totalBeads=999` | 顶层数为 1，metadata 仍为 999 | 导出副本两个总数字段均为 1，源对象保持不变 |

对应回归在 `packages/pattern-core/test/material-contract.test.ts` 和 `test/export.test.ts`。透明边缘、输出失败清理与 CSV 读回回归见 `examples/cpu-pattern/test.mjs`。

## 契约字段

**颜色数量和材料数量各有统计单位，空板不消耗任何材料。**

| 字段 | 约定 |
| --- | --- |
| `PixelImage` | `width * height * 4` 个 RGBA 字节，左上原点、行优先 |
| `BeadPattern.cells` | 只列有豆格；整数 `x/y`；每坐标一次；`colorId` 引用 palette |
| `PatternDocument.grid` | 长度 `width * height`；索引指向 `colors`，`-1` 是空板；SVG 的显示坐标从 1 开始 |
| `colors[].id/code` | id 唯一；打印 code 非空且不含 TAB/CR/LF，按折叠普通空格后的可见文本判重；省略时回落为 id |
| `colors[].rgb/hex` | RGB 为 0–255 整数三元组；HEX 表示同一屏幕 sRGB 值。已有 measured Lab 可以独立用于材料匹配 |
| `totalBeads/materials` | 总数等于非空格数；每色数量从格子重数；不把白珠、透明材质珠和空板合并 |
| `paletteId/paletteVersion` | 内置目录版本由内容哈希生成，不含本次库存/替代色约束；自定义显式 version 由调用者维护，改目录内容时需更新 |
| `generationId` | 纳入源图、完整 palette、选项、算法版本与实际参加主链的 analysis；库存改变可改变该身份 |
| `inventoryShortfalls` | 超量时列出 `colorId/required/available/missing`；无不足时字段省略 |

目录色卡已有更完整的来源、材质和数量验证；本次核心验证补上直接传自定义 palette 或已有图纸导出时的外观身份检查。

## 最终库存检查

**检查已有候选是否可按声明库存制作，不暗中重配色。** 核心先校验库存键属于完整输入色卡、值为非负整数；未列出的颜色不限量，0 库存颜色从自动选择中排除。候选完成结构、配色、精修和 tile 接缝后，由 `materialCounts` 统计最终颜色，再判断库存。

不合格候选不进入 `recommended`，可保留在 `bestEffort`、`alternatives` 或拒绝记录中用于比较和解释。每张候选都有自己的 `valid`；整批 `success` 只说明存在一个合格推荐。网页下载要检查当前选中候选，而非沿用整批状态。

只有生成器入口自动执行这个检查。独立 `adaptPattern` 可改动已有图纸，单独导出只接受 `BeadPattern`；调用方需要在改图后再核对最终材料。HTTP 创建任务目前没有库存字段，核心调用方及 CPU CLI 可直接使用库存。

## 文件读回与兼容

**保留现有文档 schema，只收紧不一致输入并统一总数。**

| 改动 | 兼容影响 |
| --- | --- |
| 新增候选诊断 | `inventoryShortfalls` 是可选字段；已有无库存调用的格图保持原语义 |
| 超库存结果 | 从错误的有效推荐改为不合格候选，调用方需按 `status/valid` 处理 |
| 自定义色卡 | 过去可传的重复打印 code、非字节 RGB、HEX/RGB 冲突现在直接失败；三份内置目录符合新约束 |
| SVG 色号 | 根据 sRGB 线性相对亮度选择高对比度黑/白字；材料格、色号文本与位置保持不变 |
| 导出 metadata | 修正 `metadata.totalBeads`，其它 metadata 与源图纸对象不变 |
| 算法身份 | 版本更新为 `0.12.1-material-checks`，生成身份随之更新；已有服务的版本变更处理继续生效 |

CPU 示例的 `check.mjs` 使用独立遍历核对成品 JSON，再逐字段核对 CSV。它会拒绝数量、网格索引和色号损坏；它不认证品牌目录真伪，也不推断未提供的库存。生成器和检查器承担不同职责，避免把“各文件彼此一致”误写成“图纸一定符合所有制作要求”。

SVG 写后检查还会拒绝名义文字/底色对比度低于 4.5:1 的色号。相对亮度与比值采用 [W3C G18](https://www.w3.org/WAI/WCAG22/Techniques/general/G18.html)；它核对的是文件颜色，实体打印尺度与字体渲染另行检查。
