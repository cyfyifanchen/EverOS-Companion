# EverOS Companion · Rainy Corridor

[![Powered by EverOS](https://img.shields.io/badge/Powered%20by-EverOS-e8caa0?style=flat-square&labelColor=0d101c)](https://github.com/EverMind-AI/EverOS)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-9ad1b3?style=flat-square&labelColor=0d101c)](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en)
[![License: MIT](https://img.shields.io/badge/License-MIT-adc8ea?style=flat-square&labelColor=0d101c)](LICENSE)

**[Play in English](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en)** · **[Watch 32s of gameplay with English subtitles](https://cyfyifanchen.github.io/EverOS-Companion/docs/watch.html?lang=en)** · [Mobile screenshot](docs/mobile.webp) · [简体中文](README.md)

> “I drew the curtains when thunder rolled in — I remember storms make you uneasy.”

[![Watch the gameplay video with English subtitles](docs/preview-hero-en.webp)](https://cyfyifanchen.github.io/EverOS-Companion/docs/watch.html?lang=en)

**EverOS Companion** is an open-source otome game demo about how a character's memories can shape a scene. It includes an optional [EverOS](https://github.com/EverMind-AI/EverOS) integration. Select the image to watch the recording, or [play Chapter 08](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en).

## Would you close the curtains or leave the window open?

On the studio rooftop, Lin Wan mentioned that thunder makes her anxious. Chapters later, Shen Yan hears a rumble and draws the curtains. Play as Su Nian and he leaves the window open a crack. She loves to sketch to the sound of rain.

| [Lin Wan · A memory of thunder](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en) | [Su Nian · A window left open](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en&player=sunian) |
| --- | --- |
| [![The Day 01 memory of the rooftop and umbrella](docs/rooftop.webp)](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en) | [![Shen Yan remembers Su Nian likes to sketch in the rain](docs/preview-su-nian-en.webp)](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en&player=sunian) |

**Try it yourself**

1. Open [Lin Wan’s scene](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en). Turn on **Rain**, then select **Voice** to hear Shen Yan. Switch to [Su Nian’s scene](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en&player=sunian) and listen for what changes, right down to the drink.
2. The [Chinese opening](https://cyfyifanchen.github.io/EverOS-Companion/) includes an interactive flashback. Select the sparkle beside the line to revisit the rooftop. **回到今晚** takes you back to the present.
3. Choose **还在路上** (on my way), then **我到家啦** (home now). Watch the room warm up and play a memory game with Mochi. Press `H` to hide the interface.

[Download gameplay · MP4](https://cyfyifanchen.github.io/EverOS-Companion/docs/nightfall.mp4) · [English subtitles · WebVTT](docs/nightfall.en.vtt)

## Follow a line back to a memory

[![Chapter dialogue and the memories behind it](docs/preview-memory-en.webp)](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en&open=memory,story)

Open [Story and Memory](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en&open=memory,story). Switch players, leads or acts, and match the highlighted words to the entries in the drawer.

| Story detail | What to look for |
| --- | --- |
| The iced Americano becomes a warm oat latte | The old preference stays in the history, while the new one guides today's choice. |
| Shen Yan offers his black umbrella *again* | A small word connects the offer to the day Lin Wan borrowed it on the rooftop. |
| A voice note before the final interview | Act 03 pairs an upcoming event with a detail from a shared experience. |
| A different lead or player | The example scopes memories by `app_id`, a character's `project_id` and a player's `user_id`. |

### Rain Date and local weather

In the Chinese Shen Yan × Lin Wan scene, open [雨约 (Rain Date)](https://cyfyifanchen.github.io/EverOS-Companion/?open=rain) and select a city. The visible, idle main scene checks the weather every 15 minutes. Rain and thunderstorms can trigger a text check-in. Repeat greetings have a six-hour cooldown unless rain turns into a thunderstorm.

In a weather-triggered story, agree on a safe-arrival signal, a window code or a cuddle with Mochi. Shen Yan brings up the latest promise next time. **The opening replies and 试演雷雨夜 (storm rehearsal) let you explore without replacing a saved promise.**

- [Open-Meteo](https://open-meteo.com/) receives the city search term or selected city coordinates. Turning off check-ins removes the city and keeps the collection. There are no notifications once the page closes.
- **GitHub Pages** uses scripted scenes, prerecorded voices and sample memories. Rain Date preferences and promises stay in this browser. Sample latency and isolation values in the drawer are illustrative.
- **Local EverOS mode** writes and searches newly submitted text against a running EverOS v2 service. The client still uses scripts and local rules for the story.

## Four leads and their pets

[![Shen Yan, Gu Huai, Julian, Liam and their pets](docs/preview-cast-en.webp)](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en)

Select a portrait to switch leads. Tap a pet or the paw icon for a reaction. The demo includes 40 voice clips across two players, four acts and voice notes.

| Lead | Pet | Project | Voice |
| --- | --- | --- | --- |
| [Shen Yan · Architect](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en&char=shenyan) | Mochi · Golden kitten | `char_shenyan` | Mandarin · Ryan |
| [Gu Huai · Neurosurgeon](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en&char=guhuai) | Yuki · Lop rabbit | `char_guhuai` | Mandarin · Aiden |
| [Julian Vance · Cellist](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en&char=julian) | Barnaby · Corgi | `char_julian` | British English · VoiceDesign |
| [Liam Brooks · Film composer](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en&char=liam) | Puff · Pomeranian | `char_liam` | American English · Ryan |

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

Submit a line in **Story**. The local proxy calls `/api/v2/memory/add`, `/api/v2/memory/flush` and `/api/v2/memory/search`. On success, the memory drawer shows the measured search time next to `everos live`.

## Tests

```bash
node --test tests/otome.test.cjs
```

## Implementation and credits

- [EverOS](https://github.com/EverMind-AI/EverOS) provides the optional memory service. Explore the [story data](web/otome-data.js), [Rain Date logic](web/rain-date.js) and [local proxy](scripts/run_otome_companion.py).
- The frontend uses HTML, CSS, JavaScript, Canvas and Web Audio, with [Lucide icons](web/assets/lucide-LICENSE.txt), [Noto Serif SC](web/fonts/noto-serif-sc-OFL.txt) and [Cormorant Garamond](web/fonts/cormorant-garamond-OFL.txt).
- Voice production uses [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS), [mlx-audio](https://github.com/Blaizzy/mlx-audio) and [Apple MLX](https://github.com/ml-explore/mlx).
- Animation tools and references include [LivePortrait](https://github.com/KwaiVGI/LivePortrait), [FasterLivePortrait](https://github.com/warmshao/FasterLivePortrait), [FasterLivePortrait-MLX](https://github.com/ivanfioravanti/fasterliveportrait-mlx), [OpenCV](https://github.com/opencv/opencv), [FFmpeg](https://ffmpeg.org/) and [Pillow](https://python-pillow.org/). Visual inspiration comes from *Love and Deepspace*, *Light and Night* and *Reverse: 1999*.

## License

This repository's source code is released under the **[MIT License](LICENSE)**. Upstream open-source projects and model weights used or referenced (including EverOS, Qwen3-TTS, mlx-audio, LivePortrait, and FasterLivePortrait-MLX) remain subject to their respective licenses.
