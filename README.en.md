# EverOS Companion · Living Relationship Memory for Otome Games

> **[🌐 Live Interactive Demo (4 Voiced Male Leads)](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en)** · [简体中文说明](README.md)

[![EverOS Companion Live Preview](docs/preview-shenyan.webp)](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en)

A production reference showcase demonstrating **[EverOS](https://github.com/EverMind-AI/EverOS) Relationship Memory** for companion otome games. Built as a zero-dependency interactive cinema stage plus a live Python proxy to EverOS v2, it demonstrates six production capabilities game studios need:

1. **Living CG Portraits + Voice-Reactive Aura + 1-to-1 Voice Casting (`LivePortrait-MLX` Idle Loops + 40 MP3 Clips)**: Follows the refined 2.5D otome CG standard — seamless continuous breathing, natural blinking, 2.5D pointer parallax, rising cup steam, and gentle cinematic lean-in + warm rim glow synced to Web Audio energy (zero uncanny mouth-warping):
   - **Shen Yan (Architect · `char_shenyan`)**: Warm healing Mandarin baritone (`Qwen3-TTS CustomVoice ryan`)
   - **Gu Huai (Neurosurgeon · `char_guhuai`)**: Clean, tender Mandarin voice (`Qwen3-TTS CustomVoice aiden`)
   - **Julian Vance (London Cellist · `char_julian`)**: Velvety London British RP baritone (`Qwen3-TTS VoiceDesign`)
   - **Liam Brooks (NYC Film Composer · `char_liam`)**: Tender American voice (`Qwen3-TTS CustomVoice ryan EN`)
2. **Divergent Chapter Feedback**: In Chapter 08 (*Rainy Corridor*), switching between Player A (`Lin Wan`) and Player B (`Su Nian`) dynamically transforms dialogue, props, and emotional cues via ~260ms hybrid recall.
3. **Strict 4-Lead Isolation (`0 leaks`)**: Scoped by `app_id + project_id(character) + user_id(player)` so secrets shared with one lead never leak into the other three vaults.
4. **Preference Evolution (`deprecated_by`)**: OME Reflection automatically deprecates stale habits (iced Americano → warm oat latte, strong breakfast tea → decaf Earl Grey, cold brew → sea-salt spiced cocoa), preventing plain-RAG OOC blunders.
5. **Proactive Future-Event Touchpoints**: Extracts future schedules and emotional anchors so the game scheduler triggers authentic `T-45m` voiced check-in notes.
6. **Three-Layer Decoupled Architecture**: Keeps deterministic game state (chapters, affection points, inventory) in your existing DB while plugging EverOS cleanly between game state and narrative LLM generation.

## Quickstart

- **Live Online Demo**: Open **[https://cyfyifanchen.github.io/EverOS-Companion/?lang=en](https://cyfyifanchen.github.io/EverOS-Companion/?lang=en)** directly in any browser.
- **Run Locally (Offline or Connected to a Live EverOS v2 Server)**:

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
