# EverOS Companion · 全屏极简陪伴与活体关系记忆引擎

[![Powered by EverOS](https://img.shields.io/badge/Powered%20by-EverOS-e8caa0?style=flat-square&labelColor=0d101c)](https://github.com/EverMind-AI/EverOS)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-9ad1b3?style=flat-square&labelColor=0d101c)](https://cyfyifanchen.github.io/EverOS-Companion/)
[![License: MIT](https://img.shields.io/badge/License-MIT-adc8ea?style=flat-square&labelColor=0d101c)](LICENSE)

> **[🌐 立即在线体验（全屏极简 · 4 位男主与萌宠双活立绘 · 开箱即听）](https://cyfyifanchen.github.io/EverOS-Companion/)** · [English README](README.en.md)

[![EverOS Companion Fullscreen Preview](docs/preview-hero-zh.webp)](https://cyfyifanchen.github.io/EverOS-Companion/)

**EverOS Companion** 是面向陪伴类乙女游戏与长期情感陪伴 AI 的 **[EverOS](https://github.com/EverMind-AI/EverOS) Relationship Memory（活体关系记忆）** 开源落地参考案例。

默认打开即是**极简全屏沉浸舞台**——对话卡片、记忆面板与偏好列表全部做减法收起，把整块屏幕留给四位男主、怀中各自灵动鲜活的萌宠，以及窗外雨夜光影；点击右上角 **`对话`** 或 **`记忆`**，即可一键滑出毛玻璃透视台，实时验证 **[EverOS](https://github.com/EverMind-AI/EverOS)** 的多角色物理隔离、OME 偏好淘汰（`deprecated_by`）、未来事件主动触达与 `~260ms` 千人千面召回。

---

## ☂ 雨约 · 沈砚与林晚

[打开雨约](https://cyfyifanchen.github.io/EverOS-Companion/?open=rain)，或在中文首页选择「沈砚」，点击右上角「☂ 雨约」。

- **晴天也能试演**。点「试演雷雨夜」，告诉沈砚你到家了，和团子对暗号。试演无需选城市，不会改写约定。
- **让天气触发剧情**。搜索并选定城市后，遇到降雨或雷暴，沈砚会在页面里发来文字问候。你可以收藏「窗边暗号」「团子的拥抱」「平安信号」。下次下雨，他会提起最近的约定。
- **随时关闭**。页面停留在沈砚和林晚的中文主场景时，每 15 分钟检查一次天气。同类问候间隔 6 小时，降雨升级为雷暴时可提前触发。关掉网页后不会推送消息。

城市搜索和天气数据来自 [Open-Meteo](https://open-meteo.com/)。搜索词和选定城市的坐标会发送给该服务。选城设置、约定和收藏保存在当前浏览器，不写入 EverOS 云端记忆。「关闭天气关怀」会移除城市，保留收藏和约定。

---

## 四位男主 × 四只活体萌宠（一角一声 · 双层动态 CG）

[![Four Male Leads and Animated Companion Pets](docs/preview-cast-zh.webp)](https://cyfyifanchen.github.io/EverOS-Companion/)

采用《光与夜之恋》《重返未来：1999》同款 2.5D 动态 CG 思路，彻底杜绝违和 2D 掰嘴——通过 **LivePortrait 纯眼部羽化眨眼**（嘴唇、下巴、手部与腕表像素偏移严格锁定为 `0.0 px`）叠加 **Live2D 风格分层萌宠动画**，实现「男主与萌宠错峰呼吸眨眼」的双活体验：

| 男主与隔离空间 (`project_id`) | 专属原生声线（40 条预合成 MP3） | 专属萌宠 | 活体动态细节 |
| --- | --- | --- | --- |
| **沈砚** · 建筑设计师 (`char_shenyan`) | 中文治愈低音 · `Qwen3-TTS CustomVoice (ryan)` | **团子 · 金渐层小奶猫** | 男主自然眨眼 + 团子弯眼笑眨眼、双耳交替轻抖、好奇微歪头、蝴蝶结轻呼吸 |
| **顾淮** · 神经外科医生 (`char_guhuai`) | 中文清润磁性男声 · `Qwen3-TTS CustomVoice (aiden)` | **雪团 · 垂耳小雪兔** | 男主隔镜自然眨眼 + 雪团粉红小鼻头快速连抽、长垂耳轻摆、温柔闭眼、围巾呼吸 |
| **Julian Vance** · 伦敦大提琴家 (`char_julian`) | 伦敦磁性绅士英音 · `Qwen3-TTS VoiceDesign (British RP)` | **Barnaby · 伦敦小柯基** | 男主自然眨眼 + Barnaby 大竖耳活泼抖动、开心微歪头、弯眼笑眨眼、格纹领结呼吸 |
| **Liam Brooks** · 纽约电影配乐师 (`char_liam`) | 纽约治愈美音 · `Qwen3-TTS CustomVoice (ryan EN)` | **泡芙 · 奶油茶杯博美** | 男主自然眨眼 + 泡芙小圆耳轻颤、棉花糖圆脸微歪头、柔暖眨眼、毛球胸口呼吸 |

> 提示：直接点击画面中的萌宠，或点击底部胶囊右侧的小爪印图标，可触发轻柔的星光与萌宠互动小反应；点击 **`▶ 听他说`** 即刻通过 Web Audio API 实时驱动声波与暖色轮廓光。

---

## Powered by EverOS · 一键展开关系记忆透视台

[![EverOS Relationship Memory Vault & Story Drawer](docs/preview-memory-zh.webp)](https://cyfyifanchen.github.io/EverOS-Companion/?char=guhuai&open=memory,story)

点击右上角 **`记忆`** 与 **`对话`** 即可唤出完整的 **[EverOS](https://github.com/EverMind-AI/EverOS)** 关系记忆验证面板（按 `Esc` 立即恢复纯净全屏）：

1. **同章千人千面（`~260ms` Hybrid Recall）**：同一段第 8 章《雨夜长廊》，在抽屉内切换「玩家 A · 林晚」与「玩家 B · 苏念」，男主召回不同记忆、递出不同饮品道具并改写台词。
2. **四男主物理隔离（`0 leaks`）**：通过 `app_id + project_id(char_*) + user_id(player_*)` 严格分库隔离，跟沈砚坦白的秘密对顾淮、Julian、Liam 完全不可见。
3. **偏好演化防 OOC（`OME Reflection · deprecated_by`）**：旧习惯（如冰美式 → 热燕麦拿铁、浓早餐茶 → 低因伯爵奶茶、冷萃 → 海盐热可可）自动标记淘汰，对比普通向量库 RAG 绝不再翻车递错饮品。
4. **未来事件主动触达（`T-45m`）**：自动抽取未来日程与情绪锚点，由调度系统在关键时刻唤醒男主发来带共同记忆的主动语音来信。
5. **三层解耦生产接入**：不改造原游戏状态数据库（章节 / 好感度 / 背包），仅将 **EverOS** 接入游戏状态库与剧情 LLM 生成层之间，内置真实 EverOS v2 `/memory/add` → `/flush` → `/search` 请求面板与可运行的本地代理。

---

## 技术栈与开源致谢（Built With & Inspired By）

本项目基于并深受以下优秀开源项目与技术生态启发，特此致谢：

### 核心记忆引擎
- **[EverOS](https://github.com/EverMind-AI/EverOS)** — 长期关系记忆引擎（Multi-tenant `app_id / project_id / user_id` 隔离、OME Reflection `deprecated_by` 偏好演化、Hybrid 混合检索与未来事件抽取）。

### 语音合成（TTS）
- **[Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS)**（`Qwen3-TTS-12Hz-1.7B-CustomVoice` & `Qwen3-TTS-12Hz-1.7B-VoiceDesign`）— 用于合成四位男主极具情感与磁性的中、英（British RP）、美式英语原生角色语音。
- **[mlx-audio](https://github.com/Blaizzy/mlx-audio)** & **[Apple MLX](https://github.com/ml-explore/mlx)** — 在 Apple Silicon 上通过 8-bit 量化权重（`mlx-community`）进行本地高速 TTS 推理。

### 双层活体动态立绘（男主 + 萌宠）
- **[LivePortrait](https://github.com/KwaiVGI/LivePortrait)**（KwaiVGI）— 神经人像表情重定向架构，为男主自然逼真的眼睑闭合（`retarget_eye`）提供底层能力。
- **[FasterLivePortrait](https://github.com/warmshao/FasterLivePortrait)** & **[FasterLivePortrait-MLX](https://github.com/ivanfioravanti/fasterliveportrait-mlx)** — Apple Silicon MLX 原生推理管线，驱动高质量零口型抖动的纯眼部眨眼渲染。
- **[OpenCV](https://github.com/opencv/opencv)** — 基于 GrabCut 前景抠图、Telea 背景补全与亚像素 `INTER_CUBIC` 网格变形，构建类似 Live2D 的多图层萌宠动画（独立眨眼、耳朵轻抖、微歪头、小兔抽鼻与呼吸，并严格锁定人物手部与唇部 `0.0 px` 位移）。
- **[FFmpeg](https://ffmpeg.org/)**（`libx264` CRF 19）& **[Pillow](https://python-pillow.org/)** — 压缩输出单条 ~200 KB 的无缝循环 MP4 与 1440×810 高清 WebP 资产。

### 前端交互与灵感来源
- **Web Audio API（`AudioContext` + `AnalyserNode`）** — 零卡顿解码缓存播放、实时频谱条与声音驱动的暖色光晕。
- **HTML5 Canvas 2D + CSS 2.5D 光学视差** — 零构建、零框架依赖的纯原生前端（HTML / CSS / Vanilla JS），渲染午夜雨丝、虚化光斑与整帧柔和呼吸。
- **Inspired By** — 深受《恋与深空》《光与夜之恋》《重返未来：1999》等陪伴类游戏 2.5D 动态 CG 工艺，以及开源 AI 记忆与语音社区的启发。

---

## 快速开始

- **在线体验**：直接打开 **[https://cyfyifanchen.github.io/EverOS-Companion/](https://cyfyifanchen.github.io/EverOS-Companion/)**（中文）或 **[?lang=en](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en)**（英文）。
- **本地离线运行**：

```bash
git clone https://github.com/cyfyifanchen/EverOS-Companion.git
cd EverOS-Companion
python3 scripts/run_otome_companion.py --static --port 8789
# 打开 http://localhost:8789/
```

- **本地直连真实 EverOS v2 服务（实时写入 / 反思 / Hybrid 检索）**：

```bash
everos server start   # 默认监听 http://127.0.0.1:8000
python3 scripts/run_otome_companion.py --serve --everos http://127.0.0.1:8000 --port 8789
```

打开右上角 **`对话`**，在输入框对任意男主说一句新的话，后端代理将自动调用真实 **EverOS** `POST /api/v2/memory/add` → `/flush` → `/search`（`method: "hybrid"`）并实时回显检索耗时。

## 运行测试

```bash
node --test tests/otome.test.cjs
```

## 开源协议（License）

本项目代码采用 **[MIT License](LICENSE)** 开源。所使用的第三方开源模型与库（包括 EverOS、Qwen3-TTS、mlx-audio、LivePortrait、FasterLivePortrait-MLX 等）分别遵循各自上游仓库的开源许可协议。
