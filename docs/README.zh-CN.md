# 文档目录

[English](README.md)

先按要做的事选择入口。各页说明当前实现，并标出尚未实现的工作。环境版本以锁文件、启动代码和配置为准；数据数量以清单及审核库为准。

| 主题 | 入口 |
| --- | --- |
| 系统组成与生成流程 | [架构](architecture.md) |
| 高清图、卡通图与最终网格的任务划分 | [训练路线](training.md) |
| SSH、安装、端口转发、备份 | [远程开发](remote-development.md) |
| 上传、数据保留及服务部署 | [数据处理](privacy.md) |
| HTTP 任务与导出 | [Pattern API](../services/pattern-api/README.md) |
| 手机客户端 | [微信小程序](../apps/wechat-miniapp/README.md) |
| 原图 → 卡通图审核 | [教师审核操作](../apps/teacher-review/README.md) |
| 1,162 张合格 Qwen 卡通教师图 | [下载与使用说明](qwen-teachers-1162.md) |
| 教师服务、冻结、训练及备份 | [Teacher Loop](../tools/teacher-loop/README.md) |
| 完整格图上的眼睛目标标注 | [训练标注](region-annotation-guide.md) |
| 工作台局部修复契约 | [区域生成 v3](region-generation-v3.md) |
| 实体材料数据 | [色卡目录](../assets/palettes/README.md)、[Perler 来源](perler-123.md) |
| 蒙版交互评测 | [Mask Gate](mask-failure-gate.md) |
| 人像分析评测 | [Vision Gate](vision-gate.md) |
| 参考图纸和历史审核包工具 | [数据集工具](../tools/bead-dataset/README.md)、[读格审核工具](../tools/template-learning/README.md) |

各模型服务的 README 说明用途、配置和测试。新增能力时更新对应页面；流程替换后保留一个当前入口。运行日志、实验报告和冻结数据说明随各自产物保存。
