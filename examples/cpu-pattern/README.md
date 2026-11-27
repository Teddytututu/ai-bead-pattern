# CPU 图纸最小示例

**从两张仓库实图出发，生成可以逐格复算的材料图纸。** 本目录使用已构建的 Pattern Core、材料目录与根依赖 sharp；不启动网页、API 或模型。命令工作目录均为仓库根目录，工具链为 Node 24 和 pnpm 11.19.0。

## 安装、生成、读回

~~~bash
npm exec --yes --package=pnpm@11.19.0 -- pnpm install --frozen-lockfile
npm exec --yes --package=pnpm@11.19.0 -- pnpm build:cpu
node examples/cpu-pattern/generate.mjs --output output/cpu-pattern
node examples/cpu-pattern/check.mjs output/cpu-pattern/pattern.json output/cpu-pattern/materials.csv
~~~

已有指定 pnpm 时可使用 `pnpm example:cpu`，它先构建两个 CPU 包再运行默认青蛙样例。解码先应用 EXIF 方向，再转 sRGB/RGBA 并按比例缩到最长边不超过 512；不放大原图。示例明确选择 preserve/0 并关闭内外轮廓，让透明度和材料映射的行为容易复算；轮廓规则单独见 [人类规划示例](../human-planning/README.md)。示例注入固定时钟 0，让文档的 `generatedAt` 可重复；它不是运行日期。

| 默认输入 | 网格 | 颗数 | 材料种类 | 空格 |
| --- | --- | ---: | ---: | ---: |
| `tests/fixtures/images/frog.jpg` | 32×32 | 1,024 | 12 | 0 |
| `tests/fixtures/images/kitten.jfif` | 32×32 | 672 | 11 | 352 |

第二张图运行：

~~~bash
node examples/cpu-pattern/generate.mjs --input tests/fixtures/images/kitten.jfif --output output/cpu-kitten
node examples/cpu-pattern/check.mjs output/cpu-kitten/pattern.json output/cpu-kitten/materials.csv
~~~

`expected.json` 保存上述输入的 SHA-256、色卡版本、生成身份和逐色数量。它给复跑提供固定参照，不把这两张图的结果外推为所有图片的质量。

## 输出文件的用途

**成功标志以退出码 0 和本次写入的 `checks.json` 为准。**

| 文件 | 内容 |
| --- | --- |
| `request.json` | 输入文件身份、解码尺寸、色卡身份、选项与本次库存 |
| `pattern.json` | `bead-pattern-document-v1`；行优先材料网格、颜色、逐色数量与 metadata |
| `preview.png` | 由 JSON 同源网格逐格填 RGB；空格 alpha=0；最近邻放大 16 倍 |
| `pattern.svg` | 每格打印实际色号，选择对比度更高的黑/白字，附材料数量图例 |
| `materials.csv` | UTF-8 BOM、CRLF、完整引用与公式前缀转义，列为品牌/色卡/版本/色号/HEX/数量 |
| `checks.json` | 独立重数 grid，比较 candidate 统计、文档、CSV 和声明库存；读回 PNG 的每个 RGBA 像素以及 SVG 的网格位置、填色、色号与至少 4.5:1 的名义文字对比度 |
| `diagnostics.json` | 本次无合格候选或运行错误；相应退出码 2 或 1 |

该命令管理上表七个固定文件名。已解析合法命令的每次运行先清除旧成品；后续输入错误、生成失败或导出失败也不会留下旧 `checks.json`。目录内其它名称的文件保留。每次成功最后写 `checks.json`，恢复成功时清除上次诊断。请为每张希望保留的成品选择不同输出目录。

## 透明度与库存

**空板和白珠是两种数据，库存按实际有豆格计算。**

| 选项 | 语义 |
| --- | --- |
| `--alpha mask`（默认） | 图片确有透明像素时，alpha 作为来源可追溯的主体蒙版；透明外部为空板；alpha 全低于 0.5 时拒绝生成 |
| `--alpha composite` | 不建立主体蒙版，核心把 alpha 合成到背景色后采样；画幅内的透明区域会成为材料格 |
| `--inventory JSON` | JSON 对象按 `colorId` 给非负整数数量；缺省某色表示不限量；0 不可选；正库存不足使候选不合格 |
| `--grid N` | 1–96 的整数，输出 N×N；原图按比例放入，留白为空板 |
| `--max-colors N` | 本示例限制 1–48；实际用色可以少于预算 |
| `--palette ID` | 默认 `perler-123`，也可选 `mard-291` 或 `generic-24` |

青蛙默认需要 `80-19001` 共 458 颗。随目录的 `stock-short.json` 只给 457 颗：

~~~bash
node examples/cpu-pattern/generate.mjs --inventory examples/cpu-pattern/stock-short.json --output output/cpu-stock-short
~~~

期望退出 **2**：诊断 `inventory-exceeded`、所需 458 / 可用 457 / 缺 1，只留请求与诊断。当前实现报告候选短缺，不会为了满足库存自动把白格改成其它颜色。

## 检查器与回归

**检查器检查收到的成品字节，不依赖生成器宣称的总数。** 它检查网格索引、格数、逐色数量、色号、HEX/RGB、metadata 总数和 CSV 行；可给第四个参数检查声明库存。

~~~bash
node examples/cpu-pattern/check.mjs output/cpu-pattern/pattern.json output/cpu-pattern/materials.csv examples/cpu-pattern/stock-short.json
node --test examples/cpu-pattern/test.mjs
~~~

第一条因库存缺 1 退出 **1**，第二条运行透明主体、失败重跑清理与合法/损坏成品三组回归。检查器不推断库存、识别美感或给实物颜色校准结论。
