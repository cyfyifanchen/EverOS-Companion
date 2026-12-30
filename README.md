# EverOS Companion · 雨夜长廊

[![Powered by EverOS](https://img.shields.io/badge/Powered%20by-EverOS-e8caa0?style=flat-square&labelColor=0d101c)](https://github.com/EverMind-AI/EverOS)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-9ad1b3?style=flat-square&labelColor=0d101c)](https://cyfyifanchen.github.io/EverOS-Companion/)
[![License: MIT](https://img.shields.io/badge/License-MIT-adc8ea?style=flat-square&labelColor=0d101c)](LICENSE)

**[在线试玩](https://cyfyifanchen.github.io/EverOS-Companion/)**　·　**[观看 32 秒实机视频 · 中文原声](https://cyfyifanchen.github.io/EverOS-Companion/docs/watch.html)**　·　[手机截图](docs/mobile.webp)　·　[English](README.en.md)

> “我记得，你一打雷就容易心慌。到家了吗？”

[![播放《雨夜长廊》实机视频，沈砚抱着团子，等你回家](docs/preview-hero-zh.webp)](https://cyfyifanchen.github.io/EverOS-Companion/docs/watch.html)

**EverOS Companion** 是一个开源乙女游戏示例，演示怎样把 [EverOS](https://github.com/EverMind-AI/EverOS) 的关系记忆用在剧情里。点上图可以看实机录屏，也可以直接[从这句问候开始玩](https://cyfyifanchen.github.io/EverOS-Companion/)。

## 同一场雨，沈砚为什么做了两件相反的事？

第一天在画室天台，林晚只提过一次，打雷会让她心慌。到了第八章，沈砚听见闷雷就拉严了窗帘。换成喜欢听雨画画的苏念，他却特意把窗户留了道缝。

| [林晚 · 画室天台的回忆](https://cyfyifanchen.github.io/EverOS-Companion/) | [苏念 · 窗边的画板](https://cyfyifanchen.github.io/EverOS-Companion/?player=sunian) |
| --- | --- |
| [![林晚回想起在画室天台借伞的那一天](docs/rooftop.webp)](https://cyfyifanchen.github.io/EverOS-Companion/) | [![沈砚记得苏念喜欢在雨声里画速写](docs/preview-su-nian-zh.webp)](https://cyfyifanchen.github.io/EverOS-Companion/?player=sunian) |

**试试这条路线**

1. 打开[林晚的雨夜](https://cyfyifanchen.github.io/EverOS-Companion/)，点台词旁的星光，回看第一次借伞的场景。点「回到今晚」。
2. 打开「听雨」，再点「听他说」。沈砚开口时雨声渐弱，字幕跟着原声出现。
3. 先选「还在路上」，再选「我到家啦」。窗边的冷光逐渐变暖，团子等着你来对暗号。按 `H` 可以收起界面。
4. 切换到[苏念的雨夜](https://cyfyifanchen.github.io/EverOS-Companion/?player=sunian)，再听一遍。留意窗户、饮料和他提到的下一件事。

[下载实机视频 · MP4](https://cyfyifanchen.github.io/EverOS-Companion/docs/nightfall.mp4)　·　[英文字幕](docs/nightfall.en.vtt)

## 想看记忆怎样进入剧情？

[![点开对话与记忆，查看沈砚的台词和对应的偏好、经历与日程](docs/preview-memory-zh.webp)](https://cyfyifanchen.github.io/EverOS-Companion/?open=memory,story)

打开[对话与记忆](https://cyfyifanchen.github.io/EverOS-Companion/?open=memory,story)，切换玩家、角色或幕次。对话中高亮的词对应右侧的记忆条目。

| 情节 | 要观察的记忆 |
| --- | --- |
| 冰美式换成热燕麦拿铁 | 玩家改了习惯。保留旧记录，同时让新偏好决定今天递来的饮料。 |
| 黑伞在第八章再次出现 | 玩家在天台借过这把伞。沈砚说“再借一次”，让之前发生的事有了下文。 |
| 终面前的语音来信 | 第三幕演示如何把日程与一次共同经历写进一句鼓励。 |
| 切换男主或玩家 | 示例按 `app_id`、角色的 `project_id` 和玩家的 `user_id` 区分记忆。 |

### 雨约与真实天气

在中文的沈砚与林晚场景中，打开[雨约](https://cyfyifanchen.github.io/EverOS-Companion/?open=rain)，搜索并选定一座城市。主场景可见且空闲时，每 15 分钟检查一次天气。下雨或雷暴会触发页面内的文字问候，同类问候间隔 6 小时，降雨升级为雷暴时可提前触发。

在天气触发的剧情里，可以约定「平安信号」「窗边暗号」或「团子的拥抱」。下一次下雨时，沈砚会提起最近的约定。**首屏快捷回复和「试演雷雨夜」都可以直接体验，不会改写已保存的约定。**

- 天气与城市搜索来自 [Open-Meteo](https://open-meteo.com/)。只有搜索或选城后，页面才会向该服务发送城市名或城市坐标。关闭天气关怀会移除城市，保留收藏。关闭网页后不会收到后台推送。
- **GitHub Pages** 使用预设剧情、角色语音和示例记忆。城市设置与雨约保存在当前浏览器。「记忆」面板里的模拟耗时和隔离示例不代表实测性能。
- **本地 EverOS 模式** 支持向正在运行的 EverOS v2 服务写入和检索玩家新输入的内容。前端仍使用脚本和本地规则呈现剧情，配音为预合成音频。

## 四位男主与萌宠

[![沈砚和团子、顾淮和雪团、Julian 和 Barnaby、Liam 和泡芙](docs/preview-cast-zh.webp)](https://cyfyifanchen.github.io/EverOS-Companion/)

点击右侧头像切换角色，点击萌宠或爪印互动。四位角色共有 40 段独立配音，涵盖两位玩家、四幕对话和语音来信。

| 角色 | 萌宠 | 角色空间 | 配音 |
| --- | --- | --- | --- |
| [沈砚 · 建筑设计师](https://cyfyifanchen.github.io/EverOS-Companion/?char=shenyan) | 团子 · 金渐层 | `char_shenyan` | 中文 · Ryan |
| [顾淮 · 神经外科医生](https://cyfyifanchen.github.io/EverOS-Companion/?char=guhuai) | 雪团 · 垂耳兔 | `char_guhuai` | 中文 · Aiden |
| [Julian Vance · 大提琴家](https://cyfyifanchen.github.io/EverOS-Companion/?char=julian) | Barnaby · 柯基 | `char_julian` | 英式英语 · VoiceDesign |
| [Liam Brooks · 电影配乐师](https://cyfyifanchen.github.io/EverOS-Companion/?char=liam) | 泡芙 · 博美 | `char_liam` | 美式英语 · Ryan |

## 快速开始

- **在线体验**：直接打开 **[https://cyfyifanchen.github.io/EverOS-Companion/](https://cyfyifanchen.github.io/EverOS-Companion/)**（中文）或 **[?lang=en](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en)**（英文）。
- **本地静态运行（天气查询需要联网）**：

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

在「对话」里提交一句新内容。本地代理依次调用 `/api/v2/memory/add`、`/api/v2/memory/flush` 和 `/api/v2/memory/search`。成功后，「记忆」面板显示带有 `everos live` 标记的本次检索耗时。

## 运行测试

```bash
node --test tests/otome.test.cjs
```

## 技术与致谢

- [EverOS](https://github.com/EverMind-AI/EverOS) 提供可选的记忆服务。[剧情与记忆数据](web/otome-data.js)、[雨约逻辑](web/rain-date.js)和[本地代理](scripts/run_otome_companion.py)可分别查看。
- 前端使用原生 HTML、CSS、JavaScript、Canvas 与 Web Audio。图标来自 [Lucide](web/assets/lucide-LICENSE.txt)，字体为 [Noto Serif SC](web/fonts/noto-serif-sc-OFL.txt) 和 [Cormorant Garamond](web/fonts/cormorant-garamond-OFL.txt)。
- 配音制作使用 [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS)、[mlx-audio](https://github.com/Blaizzy/mlx-audio) 和 [Apple MLX](https://github.com/ml-explore/mlx)。
- 动态立绘与素材制作使用或参考 [LivePortrait](https://github.com/KwaiVGI/LivePortrait)、[FasterLivePortrait](https://github.com/warmshao/FasterLivePortrait)、[FasterLivePortrait-MLX](https://github.com/ivanfioravanti/fasterliveportrait-mlx)、[OpenCV](https://github.com/opencv/opencv)、[FFmpeg](https://ffmpeg.org/) 和 [Pillow](https://python-pillow.org/)。视觉灵感来自《恋与深空》《光与夜之恋》和《重返未来：1999》。

## 开源协议（License）

本项目代码采用 **[MIT License](LICENSE)** 开源。所使用的第三方开源模型与库（包括 EverOS、Qwen3-TTS、mlx-audio、LivePortrait、FasterLivePortrait-MLX 等）分别遵循各自上游仓库的开源许可协议。
