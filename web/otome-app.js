"use strict";

(function () {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const B = window.OtomeBrain;

  function resolveInitialLang() {
    const p = new URLSearchParams(location.search);
    return p.get("lang") === "en" ? "en" : "zh";
  }

  function resolveInitialChar() {
    const p = new URLSearchParams(location.search);
    const c = (p.get("char") || "").toLowerCase();
    return B.CHARACTERS[c] ? c : "shenyan";
  }

  function resolveInitialOpen() {
    const raw = (new URLSearchParams(location.search).get("open") || "").toLowerCase();
    const parts = new Set(raw.split(",").filter(Boolean));
    return {
      story: parts.has("story"),
      memory: parts.has("memory"),
      rain: parts.has("rain"),
    };
  }

  const initialOpen = resolveInitialOpen();

  const state = {
    lang: resolveInitialLang(),
    charId: resolveInitialChar(),
    playerId: new URLSearchParams(location.search).get("player") === "sunian" ? "sunian" : "linwan",
    actId: 3,
    apiStep: "search",
    activeMemId: null,
    customMemories: [],
    liveMode: false,
    autoVoice: false,
    replayTimer: null,
    // Minimalist fullscreen defaults: dialogue & preference/memory panels start HIDDEN
    showStory: initialOpen.story,
    showMemory: initialOpen.memory,
    petClickIdx: 0,
  };

  const t = (zh, en) => (state.lang === "en" ? en : zh);
  const rain = window.initRainCanvas ? window.initRainCanvas($("#rainCanvas")) : null;

  // ---------------------------------------------------------------------------
  // Web Audio API Engine (primary) + HTML5 <audio> fallback
  // ---------------------------------------------------------------------------
  let audioCtx = null;
  let activeSource = null;
  let activeAnalyser = null;
  let fallbackAudio = null;
  let spectrumRaf = 0;
  let playingKind = null; // "dialogue" | "push" | null
  let audioToken = 0;
  let smoothedLevel = 0;
  let pointerX = 0;
  let pointerY = 0;
  let petWhisperTimer = null;
  const bufferCache = new Map();

  const audioDebug = (window.__otomeAudioDebug = {
    engine: "idle",
    state: "idle",
    url: null,
    duration: 0,
    peakLevel: 0,
    playCount: 0,
    error: null,
  });

  const idleVideo = $("#idleVideo");
  const portraitMedia = $("#portraitMedia");
  const portraitWrap = $("#portraitWrap");

  function applyPortraitTransform() {
    if (!portraitMedia) return;
    const isSpeaking = Boolean(playingKind);
    const scale = isSpeaking && !reducedMotion.matches ? 1.038 : 1.012;
    portraitMedia.style.transform =
      `scale(${scale}) translate3d(${(-pointerX * 5).toFixed(2)}px, ${(-pointerY * 3).toFixed(2)}px, 0)`;
  }

  function setSpeakingAura(level) {
    smoothedLevel = smoothedLevel * 0.8 + level * 0.2;
    if (portraitWrap) {
      portraitWrap.style.setProperty("--voice-level", smoothedLevel.toFixed(3));
    }
    rain?.setSpeakingLevel?.(smoothedLevel);
  }

  function syncIdleVideo(charId) {
    if (!idleVideo) return;
    if (!B.hasIdleVideo || !B.hasIdleVideo(charId)) {
      idleVideo.classList.remove("is-ready");
      idleVideo.pause();
      idleVideo.removeAttribute("src");
      return;
    }
    const nextUrl = B.getIdleVideoUrl(charId);
    if (idleVideo.dataset.src === nextUrl) {
      if (idleVideo.paused && idleVideo.readyState >= 2) {
        idleVideo.play().catch(() => {});
      }
      return;
    }
    idleVideo.classList.remove("is-ready");
    idleVideo.dataset.src = nextUrl;
    idleVideo.src = nextUrl;
    idleVideo.load();
    const show = () => {
      if (idleVideo.dataset.src !== nextUrl) return;
      idleVideo.play().then(() => {
        if (idleVideo.dataset.src === nextUrl) idleVideo.classList.add("is-ready");
      }).catch(() => {});
    };
    idleVideo.onloadeddata = show;
    idleVideo.onerror = () => {
      idleVideo.classList.remove("is-ready");
    };
  }

  function setVoiceStatus(msg, isErr = false) {
    const elStatus = $("#voiceStatus");
    if (!elStatus) return;
    if (!msg) {
      elStatus.hidden = true;
      elStatus.textContent = "";
      elStatus.classList.remove("is-err");
    } else {
      elStatus.hidden = false;
      elStatus.textContent = msg;
      elStatus.classList.toggle("is-err", isErr);
    }
  }

  function ensureAudioContext() {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    if (!audioCtx) audioCtx = new Ctor();
    if (audioCtx.state === "suspended") {
      try { audioCtx.resume(); } catch (_) {}
    }
    return audioCtx;
  }

  function resetWaveBars() {
    cancelAnimationFrame(spectrumRaf);
    spectrumRaf = 0;
    smoothedLevel = 0;
    if (portraitWrap) portraitWrap.style.setProperty("--voice-level", "0");
    rain?.setSpeakingLevel?.(0);
    $("#voiceBar")?.classList.remove("is-live-spectrum");
    $$("#voiceWave i").forEach((node) => {
      node.style.height = "";
      node.style.opacity = "";
    });
  }

  function startSpectrumLoop(analyser, token, updateBars = true) {
    const bars = $$("#voiceWave i");
    const voiceBar = $("#voiceBar");
    if (!analyser) return;
    const bins = new Uint8Array(analyser.frequencyBinCount);
    if (updateBars && bars.length) voiceBar?.classList.add("is-live-spectrum");

    function tick() {
      if (token !== audioToken || !activeAnalyser) return;
      analyser.getByteFrequencyData(bins);
      let framePeak = 0;
      let sum = 0;
      const count = Math.max(1, Math.floor(bins.length * 0.72));
      for (let i = 0; i < count; i++) sum += bins[i] || 0;
      const normEnergy = Math.min(1, sum / (count * 150));
      setSpeakingAura(normEnergy);

      if (updateBars && bars.length) {
        for (let i = 0; i < bars.length; i++) {
          const idx = Math.min(bins.length - 1, Math.floor((i / bars.length) * count));
          const val = bins[idx] || 0;
          if (val > framePeak) framePeak = val;
          const h = Math.max(4, Math.min(13, 4 + Math.round((val / 255) * 10)));
          bars[i].style.height = `${h}px`;
          bars[i].style.opacity = (0.55 + (val / 255) * 0.45).toFixed(2);
        }
      } else {
        framePeak = Math.round(normEnergy * 200);
      }
      if (framePeak > audioDebug.peakLevel) audioDebug.peakLevel = framePeak;
      spectrumRaf = requestAnimationFrame(tick);
    }
    spectrumRaf = requestAnimationFrame(tick);
  }

  function stopVoice() {
    audioToken += 1;
    resetWaveBars();
    if (activeSource) {
      activeSource.onended = null;
      try { activeSource.stop(0); } catch (_) {}
      try { activeSource.disconnect(); } catch (_) {}
      activeSource = null;
    }
    activeAnalyser = null;
    if (fallbackAudio) {
      fallbackAudio.onended = fallbackAudio.onerror = null;
      try { fallbackAudio.pause(); } catch (_) {}
      fallbackAudio.removeAttribute("src");
      fallbackAudio = null;
    }
    playingKind = null;
    setVoiceStatus("");
    syncVoiceButtons();
  }

  function syncVoiceButtons() {
    if (!playingKind) clearCaption();
    else adjustRain();
    const char = B.CHARACTERS[state.charId] || B.CHARACTERS.shenyan;
    const bar = $("#voiceBar");
    const playBtn = $("#voicePlayBtn");
    const playLabel = $("#voicePlayLabel");
    const castEl = $("#voiceCast");
    const autoBtn = $("#autoVoiceBtn");
    const pushBtn = $("#pushPlayBtn");
    const pushHint = $("#pushVoiceHint");

    const isDlg = playingKind === "dialogue";
    const isPush = playingKind === "push";
    bar?.classList.toggle("is-playing", isDlg);
    if (playBtn) {
      playBtn.setAttribute("aria-pressed", String(isDlg));
      playBtn.setAttribute("aria-label", isDlg ? t("停止", "Stop") : t("听他说", "Voice"));
    }
    if (playLabel) playLabel.textContent = isDlg ? t("停止", "Stop") : t("听他说", "Voice");
    if (castEl) castEl.textContent = char.voiceBadge[state.lang];
    if (autoBtn) {
      autoBtn.setAttribute("aria-pressed", String(state.autoVoice));
      autoBtn.textContent = state.autoVoice ? t("自动播音 · 开", "Auto · ON") : t("自动播音", "Auto-voice");
    }
    if (pushBtn) {
      pushBtn.setAttribute("aria-pressed", String(isPush));
      pushBtn.textContent = isPush ? t("■ 停止来信语音", "■ Stop voice note") : t("▶ 听这条主动来信", "▶ Play voice note");
    }
    if (pushHint) pushHint.textContent = char.accentTag[state.lang];

    portraitMedia?.classList.toggle("is-speaking", Boolean(playingKind));
    applyPortraitTransform();
  }

  async function loadAudioBuffer(ctx, url) {
    if (bufferCache.has(url)) return bufferCache.get(url);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const arr = await res.arrayBuffer();
    const decoded = await new Promise((resolve, reject) => {
      const p = ctx.decodeAudioData(arr.slice(0), resolve, reject);
      if (p && typeof p.then === "function") p.then(resolve, reject);
    });
    bufferCache.set(url, decoded);
    return decoded;
  }

  function playViaHtmlAudio(url, token) {
    audioDebug.engine = "html-audio";
    const audio = new Audio(url);
    audio.preload = "auto";
    audio.volume = 1.0;
    fallbackAudio = audio;
    const finish = () => {
      if (token !== audioToken) return;
      fallbackAudio = null;
      playingKind = null;
      audioDebug.state = "ended";
      syncVoiceButtons();
    };
    audio.onended = finish;
    audio.onerror = () => {
      if (token !== audioToken) return;
      audioDebug.error = "html-audio-error";
      audioDebug.state = "error";
      fallbackAudio = null;
      playingKind = null;
      setVoiceStatus(t("播放失败", "Failed"), true);
      syncVoiceButtons();
    };
    audio.onloadedmetadata = () => {
      if (token === audioToken) audioDebug.duration = audio.duration || 0;
    };
    audio.load();
    audio.play().then(() => {
      if (token !== audioToken) return;
      audioDebug.state = "playing";
      audioDebug.playCount += 1;
      setVoiceStatus("");
    }).catch((err) => {
      if (token !== audioToken) return;
      audioDebug.error = String(err && err.message ? err.message : err);
      audioDebug.state = "blocked";
      fallbackAudio = null;
      playingKind = null;
      setVoiceStatus(t("请再点一次", "Click again"), true);
      syncVoiceButtons();
    });
  }

  function playClip(kind = "dialogue") {
    const same = playingKind === kind;
    stopVoice();
    if (same) return;

    const token = ++audioToken;
    const url = B.getVoiceClipUrl(state.charId, state.playerId, state.actId, kind);
    playingKind = kind;
    audioDebug.url = url;
    audioDebug.error = null;
    audioDebug.peakLevel = 0;
    audioDebug.state = "loading";
    syncVoiceButtons();

    const ctx = ensureAudioContext();
    if (!ctx) {
      playViaHtmlAudio(url, token);
      return;
    }

    const slowTimer = setTimeout(() => {
      if (token === audioToken && audioDebug.state === "loading") {
        setVoiceStatus(t("加载中…", "Loading…"));
      }
    }, 160);

    (async () => {
      try {
        if (ctx.state === "suspended") await ctx.resume();
        const buffer = await loadAudioBuffer(ctx, url);
        if (token !== audioToken) return;
        clearTimeout(slowTimer);

        const src = ctx.createBufferSource();
        src.buffer = buffer;

        const gain = ctx.createGain();
        gain.gain.value = 1.0;

        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.72;

        src.connect(gain);
        gain.connect(analyser);
        analyser.connect(ctx.destination);

        activeSource = src;
        activeAnalyser = analyser;
        audioDebug.engine = "web-audio";
        audioDebug.state = ctx.state === "running" ? "running" : ctx.state;
        audioDebug.duration = Number(buffer.duration.toFixed(2));
        audioDebug.playCount += 1;
        setVoiceStatus("");

        src.onended = () => {
          if (token !== audioToken) return;
          activeSource = null;
          activeAnalyser = null;
          playingKind = null;
          audioDebug.state = "ended";
          resetWaveBars();
          syncVoiceButtons();
        };

        src.start(0);
        if (kind === "dialogue") startCaption(ctx, token);
        startSpectrumLoop(analyser, token, kind === "dialogue");
      } catch (err) {
        clearTimeout(slowTimer);
        if (token !== audioToken) return;
        audioDebug.error = String(err && err.message ? err.message : err);
        playViaHtmlAudio(url, token);
      }
    })();
  }

  // ---------------------------------------------------------------------------
  // Adorable Pet Whisper & Sparkle Micro-Interaction
  // ---------------------------------------------------------------------------
  function triggerPetReaction() {
    const char = B.CHARACTERS[state.charId];
    if (!char || !char.pet) return;
    const lines = char.pet.reactions[state.lang] || [];
    if (!lines.length) return;
    const line = lines[state.petClickIdx % lines.length];
    state.petClickIdx += 1;

    const whisper = $("#petWhisper");
    const sparkles = $("#petSparkles");
    if (whisper) {
      whisper.hidden = false;
      whisper.textContent = line;
      whisper.style.animation = "none";
      void whisper.offsetWidth;
      whisper.style.animation = "";
      clearTimeout(petWhisperTimer);
      petWhisperTimer = setTimeout(() => {
        whisper.hidden = true;
      }, 2800);
    }

    if (sparkles) {
      sparkles.replaceChildren();
      const offsets = [
        { dx: -26, dy: -46, delay: 0 },
        { dx: 4, dy: -62, delay: 90 },
        { dx: 28, dy: -44, delay: 170 },
        { dx: -10, dy: -52, delay: 230 },
      ];
      offsets.forEach(({ dx, dy, delay }) => {
        const dot = document.createElement("span");
        dot.className = "pet-spark";
        dot.style.setProperty("--dx", `${dx}px`);
        dot.style.setProperty("--dy", `${dy}px`);
        dot.style.animationDelay = `${delay}ms`;
        sparkles.append(dot);
      });
    }
  }

  function hidePetWhisper() {
    clearTimeout(petWhisperTimer);
    const whisper = $("#petWhisper");
    if (whisper) whisper.hidden = true;
  }

  // ---------------------------------------------------------------------------
  // Drawers / Panels Visibility (Minimalist Subtraction)
  // ---------------------------------------------------------------------------
  function syncPanels() {
    rainDate?.sync();
    if (state.showMemory || state.showStory) showPast(false);
    const storySheet = $("#storySheet");
    const memoryDrawer = $("#memoryDrawer");
    const storyBtn = $("#toggleStoryBtn");
    const memoryBtn = $("#toggleMemoryBtn");

    if (storySheet) storySheet.hidden = !state.showStory;
    if (memoryDrawer) memoryDrawer.hidden = !state.showMemory;
    document.body.classList.toggle("has-memory-open", state.showMemory);
    if (storyBtn) storyBtn.setAttribute("aria-expanded", String(state.showStory));
    if (memoryBtn) memoryBtn.setAttribute("aria-expanded", String(state.showMemory));
  }

  const PRESETS = {
    zh: [
      "我对芒果过敏，别放芒果",
      "下周二飞东京出差三天",
      "最近在收黑胶爵士唱片",
    ],
    en: [
      "Allergic to mango — no mango desserts",
      "Flying to Tokyo Tuesday for 3 days",
      "Collecting midnight jazz vinyl",
    ],
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function setHighlight(memId) {
    state.activeMemId = memId || null;
    $$("[data-mem-id]").forEach((node) => {
      node.classList.toggle("is-active", Boolean(memId) && node.dataset.memId === memId);
    });
  }

  function renderHeader() {
    document.documentElement.lang = state.lang === "en" ? "en" : "zh-CN";
    document.title = t(
      "EverOS Companion · 雨夜长廊",
      "EverOS Companion · Rainy Corridor"
    );
    $$("[data-zh]").forEach((node) => {
      node.textContent = state.lang === "en" ? node.dataset.en : node.dataset.zh;
    });
    $("#langToggle").textContent = state.lang === "en" ? "中文" : "EN";

    const tabs = $("#actTabs");
    if (tabs) {
      tabs.replaceChildren(
        ...B.ACTS.map((act) => {
          const btn = el("button", "act-btn", act.tab[state.lang]);
          btn.type = "button";
          btn.setAttribute("aria-pressed", String(act.id === state.actId));
          btn.onclick = () => {
            stopReplay();
            stopVoice();
            state.actId = act.id;
            state.apiStep = act.apiStep;
            render();
            if (state.autoVoice) playClip("dialogue");
          };
          return btn;
        })
      );
    }
  }

  function renderSwitchers() {
    const charWrap = $("#charSwitcher");
    charWrap.replaceChildren(
      ...Object.values(B.CHARACTERS).map((c) => {
        const btn = el("button", "char-pill");
        btn.type = "button";
        btn.style.backgroundImage = 'url("' + c.portrait + '")';
        btn.dataset.cast = c.id;
        btn.setAttribute("aria-label", c.name[state.lang]);
        btn.setAttribute("aria-pressed", String(c.id === state.charId));
        btn.title = `${c.name[state.lang]} & ${c.pet.name[state.lang]} (${c.pet.breed[state.lang]})`;
        btn.append(
          el("span", "char-pill-name", c.shortName ? c.shortName[state.lang] : c.name[state.lang]),
          el("span", "char-pill-pet", `· ${c.pet.name[state.lang]}`)
        );
        btn.onclick = () => {
          stopReplay();
          stopVoice();
          hidePetWhisper();
          state.charId = c.id;
          state.activeMemId = null;
          render(true);
          if (state.autoVoice) playClip("dialogue");
        };
        return btn;
      })
    );

    const playerWrap = $("#playerSwitcher");
    if (playerWrap) {
      playerWrap.replaceChildren(
        ...Object.values(B.PLAYERS).map((p) => {
          const btn = el("button", "seg-btn", p.name[state.lang]);
          btn.type = "button";
          btn.setAttribute("aria-pressed", String(p.id === state.playerId));
          btn.onclick = () => {
            stopReplay();
            stopVoice();
            state.playerId = p.id;
            state.activeMemId = null;
            render();
            if (state.autoVoice) playClip("dialogue");
          };
          return btn;
        })
      );
    }
  }

  function renderMemCard(m) {
    const card = el(
      "article",
      "mem-card" + (m.isDeprecated ? " is-deprecated" : "") + (m.isLive ? " is-live" : "")
    );
    card.dataset.memId = m.id;
    const top = el("div", "mem-top");
    top.append(
      el("span", "mem-key", m.key[state.lang]),
      el("span", "mem-meta mono", `${m.stamp} · ${m.score.toFixed(2)}`)
    );
    const body = el("p", "mem-body", m.text[state.lang]);
    card.append(top, body);

    if (m.isDeprecated) {
      card.append(el("span", "mem-tag mono", `deprecated_by: ${m.deprecatedBy}`));
    } else if (m.replaces) {
      card.append(el("span", "mem-tag mono", t(`已取代旧偏好 (${m.replaces})`, `supersedes ${m.replaces}`)));
    } else if (m.layer === "proactive" && m.triggerMeta) {
      const badgeText = m.isTriggered
        ? t(`✓ 已触发 · ${m.triggerMeta.zh}`, `✓ FIRED · ${m.triggerMeta.en}`)
        : t(`待唤醒 · ${m.triggerMeta.zh}`, `ARMED · ${m.triggerMeta.en}`);
      card.append(el("span", "mem-tag mono" + (m.isTriggered ? " is-fired" : ""), badgeText));
    }

    card.addEventListener("mouseenter", () => setHighlight(m.id));
    card.addEventListener("mouseleave", () => setHighlight(null));
    card.addEventListener("click", () => setHighlight(state.activeMemId === m.id ? null : m.id));
    return card;
  }

  function render(portraitChanged = false) {
    renderHeader();
    renderSwitchers();
    syncPanels();

    const view = B.buildSceneView(state.charId, state.playerId, state.actId, state.customMemories);
    const { character, player, act, script, memories } = view;

    nightRender(view);
    document.body.dataset.accent = character.accent;
    document.documentElement.style.setProperty("--focus-pos", character.focusPos || "50% 22%");
    if (character.pet?.hotspot) {
      document.documentElement.style.setProperty("--pet-x", `${character.pet.hotspot.x}%`);
      document.documentElement.style.setProperty("--pet-y", `${character.pet.hotspot.y}%`);
    }
    rain?.setAccent(character.accent);

    // Update pet button tooltip
    const patLabel = t(
      `摸摸${character.pet.name.zh}（${character.pet.breed.zh}）`,
      `Pet ${character.pet.name.en} (${character.pet.breed.en})`
    );
    const petPatBtn = $("#petPatBtn");
    const petHotspot = $("#petHotspot");
    if (petPatBtn) {
      petPatBtn.title = patLabel;
      petPatBtn.setAttribute("aria-label", patLabel);
    }
    if (petHotspot) {
      petHotspot.title = patLabel;
      petHotspot.setAttribute("aria-label", patLabel);
    }

    // Portrait smooth swap
    const img = $("#portraitImg");
    const targetSrc = character.portrait;
    if (img.getAttribute("src") !== targetSrc) {
      if (portraitChanged) {
        img.classList.add("is-fading");
        setTimeout(() => {
          img.src = targetSrc;
          img.alt = `${character.name[state.lang]} & ${character.pet.name[state.lang]}`;
          img.classList.remove("is-fading");
        }, 140);
      } else {
        img.src = targetSrc;
        img.alt = `${character.name[state.lang]} & ${character.pet.name[state.lang]}`;
      }
    }

    syncIdleVideo(character.id);

    // Proactive push (inside hidden Story sheet)
    const pushCard = $("#proactiveCard");
    if (pushCard) {
      if (script.proactivePush) {
        pushCard.hidden = false;
        $("#pushTitle").textContent = script.proactivePush.title[state.lang];
        $("#pushTime").textContent = script.proactivePush.time[state.lang];
        $("#pushBody").textContent = script.proactivePush.body;
        const pushSub = $("#pushSub");
        const subTxt = character.nativeLang !== state.lang && script.proactivePush.sub
          ? script.proactivePush.sub[state.lang]
          : "";
        pushSub.hidden = !subTxt;
        pushSub.textContent = subTxt || "";
      } else {
        pushCard.hidden = true;
      }
    }

    // Dialogue sheet content
    $("#dlgName").textContent = character.name[state.lang];
    $("#dlgRole").textContent = `${character.role[state.lang]} · ${character.pet.name[state.lang]}`;
    $("#dlgBond").textContent = character.bond[state.lang];
    $("#propBadge").textContent = script.propBadge[state.lang];
    $("#dlgTime").textContent = act.timeLabel[state.lang];
    syncVoiceButtons();

    const dlg = $("#dialogueText");
    dlg.replaceChildren();
    for (const seg of script.segments) {
      if (typeof seg === "string") {
        dlg.append(document.createTextNode(seg));
      } else {
        const span = el("span", "mem-hl" + (seg.deprecated ? " is-deprecated" : ""), seg.text);
        span.dataset.memId = seg.memId;
        span.addEventListener("mouseenter", () => setHighlight(seg.memId));
        span.addEventListener("mouseleave", () => setHighlight(null));
        span.addEventListener("click", () => setHighlight(state.activeMemId === seg.memId ? null : seg.memId));
        dlg.append(span);
      }
    }

    const dlgSub = $("#dialogueSub");
    const dlgSubText = character.nativeLang !== state.lang && script.sub
      ? script.sub[state.lang]
      : "";
    dlgSub.hidden = !dlgSubText;
    dlgSub.textContent = dlgSubText || "";

    $("#liveInput").placeholder = t(
      `对${character.name.zh}说一句新的话（如：我对芒果过敏，下周二飞东京出差）…`,
      `Tell ${character.name.en} something new (e.g., allergic to mango, flying to Tokyo Tuesday)…`
    );
    const presetRow = $("#presetRow");
    presetRow.replaceChildren(
      el("span", "preset-label", t("试试现场注入：", "Quick test:")),
      ...PRESETS[state.lang].map((txt) => {
        const chip = el("button", "preset-chip", txt);
        chip.type = "button";
        chip.onclick = () => injectLiveUtterance(txt);
        return chip;
      })
    );

    // Memory Drawer content
    $("#latencyBadge").textContent = `hybrid · ${view.latencyMs} ms`;
    $("#leakBadge").textContent = t("0 串台", "0 LEAKS");
    const scope = $("#scopeBar");
    scope.replaceChildren(
      document.createTextNode("app="),
      el("em", "", B.APP_ID),
      document.createTextNode("  ·  project="),
      el("em", "", character.projectId),
      document.createTextNode("  ·  user="),
      el("em", "", player.userId)
    );

    const byLayer = { profile: [], episodic: [], proactive: [] };
    memories.forEach((m) => (byLayer[m.layer] || byLayer.episodic).push(m));

    $("#profileList").replaceChildren(...byLayer.profile.map(renderMemCard));
    $("#episodicList").replaceChildren(...byLayer.episodic.map(renderMemCard));
    $("#proactiveList").replaceChildren(...byLayer.proactive.map(renderMemCard));

    const iso = character.isolatedFrom;
    $("#isolationText").textContent = iso.sealedSummary[state.lang];
    const isoBtn = $("#isolationSwitchBtn");
    isoBtn.textContent = t(`切去${iso.otherName.zh}验证 →`, `Verify ${iso.otherName.en} →`);
    isoBtn.onclick = () => {
      stopReplay();
      stopVoice();
      hidePetWhisper();
      state.charId = iso.otherId;
      render(true);
      if (state.autoVoice) playClip("dialogue");
    };

    if ($("#archDialog").open) renderApiTrace();
    if ($("#compareDialog").open) renderCompareModal();
  }

  async function injectLiveUtterance(text) {
    const clean = String(text || "").trim();
    if (!clean) return;
    stopVoice();
    const extracted = B.extractLiveMemory(clean, state.charId, state.playerId, state.lang);
    if (!extracted) return;
    state.customMemories.push(extracted);
    state.actId = 3;
    $("#liveInput").value = "";
    render();
    setHighlight(extracted.id);

    if (state.liveMode) {
      const char = B.CHARACTERS[state.charId];
      const player = B.PLAYERS[state.playerId];
      try {
        const res = await fetch("/api/remember", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            project_id: char.projectId,
            user_id: player.userId,
            sender_name: player.name[state.lang],
            content: clean,
            query: clean,
          }),
        });
        const data = await res.json();
        if (data.live && typeof data.latency_ms === "number") {
          $("#latencyBadge").textContent = `everos live · ${data.latency_ms} ms`;
        }
      } catch (_) {}
    }
  }

  function renderCompareModal() {
    const cmp = B.buildRagComparison(state.charId, state.playerId);
    $("#compareQuestion").textContent = cmp.question[state.lang];

    const cols = [
      { data: cmp.naive, cls: "is-bad", listKey: "issues" },
      { data: cmp.rag, cls: "is-bad", listKey: "issues" },
      { data: cmp.everos, cls: "is-good", listKey: "wins" },
    ];
    $("#compareGrid").replaceChildren(
      ...cols.map(({ data, cls, listKey }) => {
        const card = el("div", "cmp-card " + cls);
        const ul = el("ul", "cmp-list");
        data[listKey][state.lang].forEach((item) => ul.append(el("li", "", item)));
        card.append(
          el("span", "cmp-badge mono", data.badge[state.lang]),
          el("div", "cmp-verdict", data.verdict[state.lang]),
          el("blockquote", "cmp-quote", data.quote[state.lang]),
          ul
        );
        return card;
      })
    );
  }

  function renderApiTrace() {
    const payloads = B.buildEverosPayloads(
      state.charId,
      state.playerId,
      state.actId,
      state.customMemories,
      state.lang
    );
    $$("#apiTabs .api-tab").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.step === state.apiStep));
    });
    const call = payloads[state.apiStep] || payloads.search;
    $("#apiTrace").textContent =
      `${call.endpoint}${call.latency_ms ? `   (${call.latency_ms} ms)` : ""}\n\n` +
      JSON.stringify(call.request, null, 2) +
      `\n\nHTTP ${call.status_code}\n` +
      JSON.stringify(call.response, null, 2);
  }

  function stopReplay() {
    if (state.replayTimer) {
      clearInterval(state.replayTimer);
      state.replayTimer = null;
      $("#replayBtn").textContent = t("重播 4 幕", "Replay 01→04");
    }
  }

  function startReplay() {
    if (state.replayTimer) {
      stopReplay();
      return;
    }
    stopVoice();
    state.actId = 0;
    state.showStory = true;
    render();
    if (state.autoVoice) playClip("dialogue");
    $("#replayBtn").textContent = t("停止重播", "Stop replay");
    state.replayTimer = setInterval(() => {
      if (state.actId >= 3) {
        stopReplay();
        return;
      }
      state.actId += 1;
      render();
      if (state.autoVoice) playClip("dialogue");
    }, 3200);
  }

  // Event wiring
  $("#toggleStoryBtn").addEventListener("click", () => {
    state.showStory = !state.showStory;
    syncPanels();
  });
  $("#closeStoryBtn").addEventListener("click", () => {
    state.showStory = false;
    syncPanels();
  });
  $("#toggleMemoryBtn").addEventListener("click", () => {
    state.showMemory = !state.showMemory;
    syncPanels();
  });
  $("#closeMemoryBtn").addEventListener("click", () => {
    state.showMemory = false;
    syncPanels();
  });

  $("#petHotspot").addEventListener("click", triggerPetReaction);
  $("#petPatBtn").addEventListener("click", triggerPetReaction);

  $("#langToggle").addEventListener("click", () => {
    state.lang = state.lang === "en" ? "zh" : "en";
    const url = new URL(location.href);
    if (state.lang === "en") url.searchParams.set("lang", "en");
    else url.searchParams.delete("lang");
    history.replaceState(null, "", url);
    render();
  });

  $("#voicePlayBtn").addEventListener("click", () => playClip("dialogue"));
  $("#pushPlayBtn").addEventListener("click", () => playClip("push"));
  $("#autoVoiceBtn").addEventListener("click", () => {
    state.autoVoice = !state.autoVoice;
    syncVoiceButtons();
    if (state.autoVoice && !playingKind) playClip("dialogue");
  });

  $("#liveForm").addEventListener("submit", (e) => {
    e.preventDefault();
    injectLiveUtterance($("#liveInput").value);
  });

  const openCompare = () => {
    stopVoice();
    renderCompareModal();
    $("#compareDialog").showModal();
  };
  const openArch = () => {
    stopVoice();
    renderApiTrace();
    $("#archDialog").showModal();
  };
  $("#footCompare").addEventListener("click", openCompare);
  $("#footArch").addEventListener("click", openArch);
  $("#replayBtn").addEventListener("click", startReplay);

  $$("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const dlg = document.getElementById(btn.dataset.close);
      dlg?.close();
    });
  });

  $$("#apiTabs .api-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.apiStep = btn.dataset.step;
      renderApiTrace();
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (document.body.classList.contains("still")) {
      if (e.key === "Escape" || e.key.toLowerCase() === "h") $("#quiet").click();
      return;
    }
    if (e.key === "Escape" && !$("#past").hidden) { $("#backNow").click(); return; }
    if (!$("#rainDate").hidden) {
      if (e.key === "Escape") rainDate.close();
      return;
    }
    if (e.target.closest?.("button") && e.key === " ") return;
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if ($("#compareDialog").open || $("#archDialog").open) return;
    if (e.key === "Escape") {
      if (state.showStory || state.showMemory) {
        state.showStory = false;
        state.showMemory = false;
        syncPanels();
      }
      hidePetWhisper();
      return;
    }
    if (e.key.toLowerCase() === "h" && !state.showMemory) { $("#quiet").click(); return; }
    if (e.key >= "1" && e.key <= "4") {
      stopReplay();
      stopVoice();
      state.actId = Number(e.key) - 1;
      render();
      if (state.autoVoice) playClip("dialogue");
    } else if (e.key === " ") {
      e.preventDefault();
      playClip("dialogue");
    } else if (e.key === "r" || e.key === "R") {
      startReplay();
    }
  });

  window.addEventListener("pagehide", stopVoice);

  // Subtle 2.5D pointer parallax on the fullscreen living CG stage
  const cinemaEl = $(".cinema");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  if (cinemaEl && portraitMedia && !reducedMotion.matches) {
    cinemaEl.addEventListener("pointermove", (e) => {
      const r = cinemaEl.getBoundingClientRect();
      if (!r.width || !r.height) return;
      pointerX = ((e.clientX - r.left) / r.width - 0.5) * 2;
      pointerY = ((e.clientY - r.top) / r.height - 0.5) * 2;
      applyPortraitTransform();
    });
    cinemaEl.addEventListener("pointerleave", () => {
      pointerX = 0;
      pointerY = 0;
      applyPortraitTransform();
    });
  }

  if (location.hostname === "127.0.0.1" || location.hostname === "localhost") {
    fetch("/api/mode")
      .then((r) => (r.ok ? r.json() : null))
      .then((info) => {
        if (info && info.mode === "serve") state.liveMode = true;
      })
      .catch(() => {});
  }

  // Chapter opening, captions and soundscape
  let subtitleLoop;
  let rainGain = null;
  let rainEnabled = false;
  const root = document.body;
  const isRainOpening = () =>
    state.lang === "zh" && state.charId === "shenyan" && state.playerId === "linwan" && state.actId === 3;
  function showPast(visible) {
    $("#past").hidden = !visible;
    $("#spark").setAttribute("aria-expanded", String(visible));
    if (visible) $("#backNow").focus({ preventScroll: true });
  }

  function nightRender({ character, script, act }) {
    showPast(false);
    const thunder = script.segments.find((part) => part.memId === "mem_thunder");
    const hasRain = isRainOpening() && Boolean(thunder);
    const words = script.segments
      .map((part) => (typeof part === "string" ? part : part.text))
      .join("")
      .replace(/([\u3400-\u9fff]) +(?=[\u3400-\u9fff，。])/g, "$1")
      .replace(/[“”]/g, "")
      .trim();
    const en = state.lang === "en";
    $("#nightName").textContent = character.shortName[state.lang];
    $("#quote").lang = en ? "en" : "zh-CN";
    $("#chapter").textContent =
      state.actId === 3 ? t("雨夜长廊", "Rainy Corridor") : act.tab[state.lang].slice(3);
    $("#chapterTag").textContent = state.actId === 3 ? "CHAPTER  08" : "DAY  " + ["01", "06", "10"][state.actId];
    $("#stamp").textContent = act.timeLabel[state.lang].split(" · ").find((x) => /^\d\d:\d\d/.test(x)) || "";
    $("#quote").textContent = hasRain
      ? "我记得，你" + thunder.text + "。"
      : ((en ? script.sub?.en : script.sub?.zh) || words).replace(/[“”]/g, "").split(/(?<=[。？！.!?])/)[0];
    $("#ask").hidden = $("#spark").hidden = $("#replies").hidden = !hasRain;
    $("#toggleStoryBtn").setAttribute("aria-label", t("对话", "Story"));
    $("#toggleMemoryBtn").setAttribute("aria-label", t("记忆", "Memory"));
    $("#quiet").title = t("隐藏界面 · H", "Hide interface · H");
    $("#quiet").setAttribute("aria-label", t("隐藏界面", "Hide interface"));
    syncRainButton();
  }
  $("#spark").onclick = () => showPast(true);
  $("#backNow").onclick = () => {
    showPast(false);
    $("#spark").focus({ preventScroll: true });
  };
  $("#indoors").onclick = () => rainDate.answer(true);
  $("#outside").onclick = () => rainDate.answer(false);

  function clearCaption() {
    cancelAnimationFrame(subtitleLoop);
    root.classList.remove("voicing");
    $("#captions").hidden = true;
    adjustRain();
  }

  function startCaption(ctx, token) {
    if (!isRainOpening()) return;
    const cues = [
      [0, "听见闷雷，我就把窗帘拉严了。"],
      [2.4, "记得你一打雷就容易心慌。"],
      [5.1, "给，刚温好的微甜热燕麦拿铁。"],
      [8.24, "没加冰。"],
      [9.63, "对了，今天终面结束后，"],
      [11.7, "要不要再借一次我的黑伞？"],
      [13.98, "我送你回去。"],
    ];
    const start = ctx.currentTime;
    let shown = -1;
    const caption = $("#captions");
    caption.hidden = false;
    root.classList.add("voicing");
    adjustRain();
    function tick() {
      if (token !== audioToken || !playingKind) return;
      const time = ctx.currentTime - start;
      const index = cues.filter((pair) => time >= pair[0]).length - 1;
      if (index !== shown && index >= 0) {
        shown = index;
        caption.textContent = cues[index][1];
        if (!reducedMotion.matches)
          caption.animate(
            [
              { opacity: 0, transform: "translateY(4px)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            { duration: 360, easing: "ease-out" },
          );
      }
      subtitleLoop = requestAnimationFrame(tick);
    }
    tick();
  }

  // Gentle stereo rainfall. The noise bed and short scattering impulses are synthesized locally.
  function adjustRain() {
    if (!rainGain) return;
    const value = rainEnabled && !document.hidden ? (playingKind ? 0.055 : 0.16) : 0;
    rainGain.gain.setTargetAtTime(value, audioCtx.currentTime, 0.28);
  }
  function createRain(ctx) {
    rainGain = ctx.createGain();
    rainGain.gain.value = 0;
    rainGain.connect(ctx.destination);
    const sr = ctx.sampleRate;
    const bed = ctx.createBuffer(2, sr * 13, sr);
    for (let channel = 0; channel < 2; channel++) {
      const samples = bed.getChannelData(channel);
      let low = 0,
        high = 0,
        mid = 0;
      for (let i = 0; i < samples.length; i++) {
        const n = Math.random() * 2 - 1;
        low += 0.014 * (n - low);
        mid += 0.107 * (n - mid);
        high += 0.52 * (n - high);
        samples[i] =
          (low * 0.78 + mid * 0.32 + high * 0.14) * (0.94 + 0.06 * Math.sin(((i / sr) * 4 * Math.PI) / 13));
      }
      for (let k = 0; k < 3100; k++) {
        const offset = Math.floor(Math.random() * (samples.length - sr * 0.06));
        const gain = 0.017 + 0.21 * Math.random() ** 6,
          f = 350 + Math.random() * 2000;
        for (let j = 0; j < sr * 0.045; j++) {
          const t = j / sr;
          samples[offset + j] +=
            gain *
            Math.exp(-165 * t) *
            (Math.random() - 0.5 + 0.4 * Math.sin(2 * Math.PI * f * t * (1 + 10 * t)));
        }
      }
    }
    const source = ctx.createBufferSource();
    source.buffer = bed;
    source.loop = true;
    source.connect(rainGain);
    source.start();
  }
  function syncRainButton() {
    const label = rainEnabled ? t("停雨声", "Mute rain") : t("听雨", "Rain");
    $("#rainSound").title = label;
    $("#rainSound").setAttribute("aria-label", label);
    $(".rain-audio span").textContent = label;
  }
  $("#rainSound").onclick = () => {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    if (!rainGain) createRain(ctx);
    rainEnabled = !rainEnabled;
    $("#rainSound").setAttribute("aria-pressed", String(rainEnabled));
    syncRainButton();
    adjustRain();
  };
  document.addEventListener("visibilitychange", adjustRain);
  $("#quiet").onclick = () => {
    const on = root.classList.toggle("still");
    $("#quiet").setAttribute("aria-pressed", String(on));
    $("#quiet").title = on ? t("显示界面", "Show interface") : t("隐藏界面 · H", "Hide interface · H");
    $("#quiet").setAttribute("aria-label", $("#quiet").title);
    for (const sel of [".hud-top", "#nightText", "#hudDock", "#storySheet", "#memoryDrawer", "#petHotspot"])
      $(sel).inert = on;
  };
  $(".cinema").addEventListener("click", (e) => {
    if (root.classList.contains("still") && !e.target.closest("button")) $("#quiet").click();
  });

  const rainDate = window.RainDate?.mount(state, triggerPetReaction, () => {
    stopReplay();
    state.showStory = state.showMemory = false;
    syncPanels();
  }, () => showPast(false));
  render();
  if (initialOpen.rain && !initialOpen.story && !initialOpen.memory) rainDate?.open();
})();
