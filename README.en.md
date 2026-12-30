# EverOS Companion · Fullscreen Living Companion & Relationship Memory

[![Powered by EverOS](https://img.shields.io/badge/Powered%20by-EverOS-e8caa0?style=flat-square&labelColor=0d101c)](https://github.com/EverMind-AI/EverOS)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-9ad1b3?style=flat-square&labelColor=0d101c)](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en)
[![License: MIT](https://img.shields.io/badge/License-MIT-adc8ea?style=flat-square&labelColor=0d101c)](LICENSE)

> **[🌐 Live Interactive Demo (Fullscreen · 4 Voiced Leads & Animated Pets)](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en)** · [简体中文说明](README.md)

[![EverOS Companion Fullscreen Preview](docs/preview-hero-en.webp)](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en)

**EverOS Companion** is a production reference showcase powered by **[EverOS](https://github.com/EverMind-AI/EverOS) Relationship Memory** for companion otome games and long-term AI companionship.

It opens straight into a **minimalist fullscreen living canvas** — dialogue sheets, preference walls, and vault inspectors stay cleanly hidden by default so four voiced male leads, their animated companion pets, and midnight rain fill the viewport edge-to-edge. One click on top-right **`Story`** or **`Memory`** slides out frosted-glass drawers revealing live **[EverOS](https://github.com/EverMind-AI/EverOS)** multi-character isolation, OME preference deprecation (`deprecated_by`), proactive future-event triggers, and ~260ms divergent chapter recall.

---

## ☂ Rain Date · Shen Yan and Lin Wan

[Open the Chinese Rain Date story](https://cyfyifanchen.github.io/EverOS-Companion/?open=rain). Choose **试演雷雨夜** to try a thunderstorm without choosing a city or changing saved promises. Or search for a city and select it to enable in-page text check-ins during rain and thunderstorms. Play Mochi’s memory game, cuddle the kitten, or agree on a safe-arrival signal. Shen Yan remembers the latest promise next time.

The Chinese Shen Yan × Lin Wan scene checks the weather every 15 minutes while visible and idle. Repeat prompts have a six-hour cooldown, with an exception for rain turning into a thunderstorm. No background push notifications are sent. [Open-Meteo](https://open-meteo.com/) receives the city query and selected city coordinates. The city preference, collection, and promises are saved locally in the browser, separate from EverOS cloud memory. **关闭天气关怀** removes the city and keeps the collection.

---

## Four Male Leads × Four Animated Companion Pets

[![Four Male Leads and Animated Companion Pets](docs/preview-cast-en.webp)](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en)

Crafted in the 2.5D Living CG tradition (zero uncanny 2D lip-warping), each full-bleed loop fuses **surgical eye-only neural blinking** (`0.0 px` displacement mathematically locked on human lips, chin, glasses, hands, and watch) with **Live2D-style multi-layer pet animation** asynchronously timed against the lead:

| Character & Isolated Vault (`project_id`) | Dedicated Voice Casting (40 MP3 Clips) | Companion Pet | Dual-Alive Motion Details |
| --- | --- | --- | --- |
| **Shen Yan** · Architect (`char_shenyan`) | Warm Mandarin Baritone · `Qwen3-TTS CustomVoice (ryan)` | **Mochi · Golden Shorthair Kitten** | Lead blink + Mochi curved happy blink, alternating ear twitches, curious micro head-tilt, cozy breathing |
| **Gu Huai** · Neurosurgeon (`char_guhuai`) | Clean Mandarin Voice · `Qwen3-TTS CustomVoice (aiden)` | **Yuki · Snow Holland Lop Bunny** | Lead blink behind glasses + Yuki rapid pink-nose twitches, floppy lop-ear sway, gentle blink, scarf breathing |
| **Julian Vance** · London Cellist (`char_julian`) | Velvety British RP · `Qwen3-TTS VoiceDesign` | **Barnaby · London Corgi Puppy** | Lead blink + Barnaby lively upright ear perks, cheerful micro head-tilt, happy blink, tartan bow-tie breathing |
| **Liam Brooks** · NYC Film Composer (`char_liam`) | Tender American Voice · `Qwen3-TTS CustomVoice (ryan EN)` | **Puff · Cream Teacup Pomeranian** | Lead blink + Puff tiny round ear wiggles, fluffy cotton-ball head-tilt, warm blink, chest breathing |

> Tip: Click directly on any companion pet (or the paw icon on the floating dock) for gentle sparkles and cozy reactions; click **`▶ Voice`** for Web Audio API playback with live spectrum bars and voice-reactive rim glow.

---

## Powered by EverOS · One-Click Relationship Memory Vault

[![EverOS Relationship Memory Vault & Story Drawer](docs/preview-memory-en.webp)](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en&char=guhuai&open=memory,story)

Open **`Memory`** and **`Story`** from the top-right corner (press `Esc` anytime to return to pure fullscreen) to inspect the full **[EverOS](https://github.com/EverMind-AI/EverOS)** stack:

1. **Divergent Chapter Feedback (~260ms Hybrid Recall)**: In Chapter 08 (*Rainy Corridor*), switching between Player A (`Lin Wan`) and Player B (`Su Nian`) dynamically transforms dialogue, props, and emotional cues.
2. **Strict 4-Lead Isolation (`0 leaks`)**: Scoped by `app_id + project_id(char_*) + user_id(player_*)` so secrets shared with one lead never leak into the other three vaults.
3. **Preference Evolution (`OME Reflection · deprecated_by`)**: Automatically deprecates stale habits (iced Americano → warm oat latte, strong breakfast tea → decaf Earl Grey, cold brew → sea-salt spiced cocoa) and contrasts side-by-side against plain vector RAG OOC blunders.
4. **Proactive Future-Event Touchpoints (`T-45m`)**: Extracts upcoming events and emotional anchors so the game scheduler triggers authentic voiced check-in notifications.
5. **Three-Layer Decoupled Architecture**: Keeps deterministic game state (chapters, affection points, inventory) untouched in your existing DB while plugging **EverOS** cleanly between game state and narrative LLM generation — with real EverOS v2 `/memory/add` → `/flush` → `/search` traces and a live local proxy.

---

## Built With & Inspired By

This project is powered by **EverOS** and built with / inspired by the following open-source projects and technologies:

### Relationship Memory Engine
- **[EverOS](https://github.com/EverMind-AI/EverOS)** — Long-term Relationship Memory layer providing multi-tenant `app_id / project_id / user_id` isolation, OME Reflection (`deprecated_by`), hybrid search, and future-event proactive triggers.

### Text-to-Speech (TTS)
- **[Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS)** (`Qwen3-TTS-12Hz-1.7B-CustomVoice` & `Qwen3-TTS-12Hz-1.7B-VoiceDesign`) — Expressive 1-to-1 character voice synthesis across Mandarin, London British RP, and American English.
- **[mlx-audio](https://github.com/Blaizzy/mlx-audio)** & **[Apple MLX](https://github.com/ml-explore/mlx)** — Fast on-device Apple Silicon 8-bit quantized TTS inference (`mlx-community`).

### Dual-Alive Living CG Pipeline (Leads + Pets)
- **[LivePortrait](https://github.com/KwaiVGI/LivePortrait)** (KwaiVGI) — Neural portrait expression retargeting powering natural eyelid closures (`retarget_eye`).
- **[FasterLivePortrait](https://github.com/warmshao/FasterLivePortrait)** & **[FasterLivePortrait-MLX](https://github.com/ivanfioravanti/fasterliveportrait-mlx)** — Native Apple Silicon MLX inference pipeline used to render zero-lip-wobble eye-only blinks.
- **[OpenCV](https://github.com/opencv/opencv)** — GrabCut foreground matting, Telea background clean-plate inpainting, and subpixel `INTER_CUBIC` mesh warping for Live2D-style animated companion pets with strict `0.0 px` locks on human hands and lips.
- **[FFmpeg](https://ffmpeg.org/)** (`libx264` CRF 19) & **[Pillow](https://python-pillow.org/)** — Seamless ~200 KB looping MP4 encodes and 1440×810 WebP optimization.

### Frontend Stage & Design Inspiration
- **Web Audio API (`AudioContext` + `AnalyserNode`)** — Decoded buffer caching, live audio spectrum visualization, and voice-reactive rim lighting.
- **HTML5 Canvas 2D + CSS 2.5D Optical Parallax** — Zero-build, zero-dependency Vanilla HTML / CSS / JS rendering rain streaks, ambient bokeh, and rigid optical breathing.
- **Inspired By** — 2.5D living CG craftsmanship in companion otome titles (*Love and Deepspace*, *Light and Night*, *Reverse: 1999*) and the open-source AI memory, voice, and portrait animation ecosystem.

---

## Quickstart

- **Live Online Demo**: Open **[https://cyfyifanchen.github.io/EverOS-Companion/?lang=en](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en)** directly in any browser.
- **Run Locally (Offline or Live Against EverOS v2)**:

```bash
git clone https://github.com/cyfyifanchen/EverOS-Companion.git
cd EverOS-Companion

# Offline interactive showcase
python3 scripts/run_otome_companion.py --static --port 8789
# Open http://localhost:8789/?lang=en

# Or connect live to a local EverOS v2 server
everos server start
python3 scripts/run_otome_companion.py --serve --everos http://127.0.0.1:8000 --port 8789
```

## Tests

```bash
node --test tests/otome.test.cjs
```

## License

This repository's source code is released under the **[MIT License](LICENSE)**. Upstream open-source projects and model weights used or referenced (including EverOS, Qwen3-TTS, mlx-audio, LivePortrait, and FasterLivePortrait-MLX) remain subject to their respective licenses.
