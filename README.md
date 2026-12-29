# EverOS Companion · 陪伴类乙女游戏活体关系记忆引擎

> **[🌐 在线试玩（开箱即听 · 支持 4 位男主原生配音）](https://cyfyifanchen.github.io/EverOS-Companion/)** · [English README](README.en.md)

[![EverOS Companion Live Preview](docs/preview-shenyan.webp)](https://cyfyifanchen.github.io/EverOS-Companion/)

面向陪伴类乙女游戏与长期情感陪伴 AI 的 **[EverOS](https://github.com/EverMind-AI/EverOS) Relationship Memory** 落地参考案例。用零依赖前端舞台 + 可直连本地真实 EverOS v2 服务端的后端代理，完整演示游戏团队最关心的 6 个生产级记忆能力：

1. **四位男主「动态呼吸立绘 + 声波氛围 + 一角一声」（`LivePortrait-MLX` 无感呼吸眨眼循环 + 40 条预合成 MP3）**：采用《光与夜之恋》《重返未来：1999》同款厚涂动态立绘方案（绝不做违和 2D 掰嘴），每位男主在雨夜中持续自然呼吸、眨眼、随鼠标呈现 2.5D 视差并有杯口热气；点击「听他说」时伴随轻柔拉近景深、暖色轮廓光随声波呼吸：
   - **沈砚（建筑设计师 · `char_shenyan`）**：中文治愈低音（`Qwen3-TTS CustomVoice ryan`）
   - **顾淮（神经外科医生 · `char_guhuai`）**：中文清润磁性男声（`Qwen3-TTS CustomVoice aiden`）
   - **Julian Vance（伦敦大提琴家 · `char_julian`）**：伦敦磁性绅士英音（`Qwen3-TTS VoiceDesign British RP`）
   - **Liam Brooks（纽约电影配乐师 · `char_liam`）**：纽约气声治愈美音（`Qwen3-TTS CustomVoice ryan EN`）
2. **同章千人千面**：同一段第 8 章《雨夜长廊》，切换「玩家 A · 林晚」与「玩家 B · 苏念」，男主基于 `~260ms` Hybrid 召回给出完全不同的饮品道具、情绪安抚与对话细节。
3. **四男主物理隔离（`0 leaks`）**：按 `app_id + project_id(男主) + user_id(玩家)` 严格分库，在任意男主线坦白的秘密对其他三位完全不可见。
4. **偏好演化防翻车（`deprecated_by`）**：OME Reflection 自动淘汰过时习惯（如冰美式 → 热燕麦拿铁、浓早餐茶 → 低因伯爵奶茶、冷萃 → 海盐热可可），彻底消除普通向量库 RAG 召回旧记忆导致的 OOC 翻车。
5. **未来事件主动触达**：从日常聊天抽取未来日程与情绪锚点，在 `T-45m` 由游戏调度系统唤醒男主发出带共同记忆的主动语音来信。
6. **三层解耦生产接入架构**：不改动原有游戏状态数据库（章节/好感度/背包），仅把 EverOS 作为独立长期关系记忆底座接入剧情生成层。

## 在线体验 vs 本地直连真实 EverOS

- **在线体验版**：直接打开 **[https://cyfyifanchen.github.io/EverOS-Companion/](https://cyfyifanchen.github.io/EverOS-Companion/)**（中文界面）或 **[?lang=en](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en)**（英文界面），内置 4 位男主 40 条语音与完整 4 幕交互。
- **本地离线运行**：

```bash
git clone https://github.com/cyfyifanchen/EverOS-Companion.git
cd EverOS-Companion
python3 scripts/run_otome_companion.py --static --port 8789
# 打开 http://localhost:8789/
```

- **本地连接真实 EverOS v2 服务（实时写入 / 反思 / Hybrid 检索）**：

```bash
everos server start   # 默认监听 http://127.0.0.1:8000
python3 scripts/run_otome_companion.py --serve --everos http://127.0.0.1:8000 --port 8789
```

在页面底部输入框对任意男主说一句新的话，代理会自动调用真实 EverOS `POST /api/v2/memory/add` → `/flush` → `/search`（`method: "hybrid"`）并展示真实检索耗时。

## 运行测试

```bash
node --test tests/otome.test.cjs
```
