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

  const state = {
    lang: resolveInitialLang(),
    charId: resolveInitialChar(),
    playerId: "linwan",
    actId: 3, // Open directly on Act 04 (Chapter 08) for immediate "aha!" impact
    apiStep: "search",
    activeMemId: null,
    customMemories: [],
    liveMode: false,
    autoVoice: false,
    replayTimer: null,
  };

  const t = (zh, en) => (state.lang === "en" ? en : zh);
  const rain = window.initRainCanvas ? window.initRainCanvas($("#rainCanvas")) : null;

  // ---------------------------------------------------------------------------
  // Bulletproof Web Audio API Engine (primary) + HTML5 <audio> fallback
  // - Fetches full MP3 via fetch() + decodes via decodeAudioData() so Safari,
  //   Chrome, and macOS WKWebView never stall on partial HTTP range streaming.
  // - Calls AudioContext.resume() synchronously inside click gestures.
  // - Caches decoded AudioBuffers in memory for 0ms instant replay.
  // - Drives real-time 12-bar waveform via AnalyserNode & reports telemetry on
  //   window.__otomeAudioDebug.
  // ---------------------------------------------------------------------------
  let audioCtx = null;
  let activeSource = null;
  let activeAnalyser = null;
  let fallbackAudio = null;
  let spectrumRaf = 0;
  let playingKind = null; // "dialogue" | "push" | null
  let audioToken = 0;
  let audioStartTime = 0;
  let activeTalkUrl = null;
  const bufferCache = new Map();

  const audioDebug = (window.__otomeAudioDebug = {
    engine: "idle",
    state: "idle",
    url: null,
    videoUrl: null,
    lipSyncActive: false,
    duration: 0,
    peakLevel: 0,
    playCount: 0,
    error: null,
  });

  // Living portrait video elements (seamless idle loop + neural lip-sync talk video)
  const idleVideo = $("#idleVideo");
  const talkVideo = $("#talkVideo");
  const portraitMedia = $("#portraitMedia");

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

  function preloadTalkVideo(charId, playerId, actId, kind = "dialogue") {
    if (!talkVideo || playingKind) return;
    if (!B.hasTalkVideo || !B.hasTalkVideo(charId, playerId, actId, kind)) return;
    const url = B.getTalkVideoUrl(charId, playerId, actId, kind);
    if (talkVideo.dataset.src === url) return;
    talkVideo.dataset.src = url;
    talkVideo.src = url;
    talkVideo.preload = "auto";
    talkVideo.load();
  }

  function startTalkVideo(url, token) {
    if (!talkVideo || !url) return;
    activeTalkUrl = url;
    audioDebug.videoUrl = url;
    if (talkVideo.dataset.src !== url) {
      talkVideo.dataset.src = url;
      talkVideo.src = url;
      talkVideo.load();
    }
    const begin = () => {
      if (token !== audioToken || activeTalkUrl !== url) return;
      try {
        talkVideo.currentTime = audioCtx ? Math.max(0, audioCtx.currentTime - audioStartTime) : 0;
      } catch (_) {}
      talkVideo.play().then(() => {
        if (token !== audioToken || activeTalkUrl !== url) return;
        talkVideo.classList.add("is-ready");
        audioDebug.lipSyncActive = true;
        syncLiveBadge();
      }).catch(() => {});
    };
    talkVideo.oncanplay = begin;
    talkVideo.onerror = () => {
      talkVideo.classList.remove("is-ready");
      audioDebug.lipSyncActive = false;
      syncLiveBadge();
    };
    if (talkVideo.readyState >= 2) begin();
  }

  function stopTalkVideo() {
    activeTalkUrl = null;
    audioDebug.lipSyncActive = false;
    if (talkVideo) {
      talkVideo.oncanplay = null;
      talkVideo.classList.remove("is-ready");
      try { talkVideo.pause(); } catch (_) {}
    }
    syncLiveBadge();
  }

  function syncLiveBadge() {
    const badge = $("#livePortraitBadge");
    if (!badge) return;
    const hasTalk = B.hasTalkVideo && B.hasTalkVideo(state.charId, state.playerId, state.actId, "dialogue");
    const hasIdle = B.hasIdleVideo && B.hasIdleVideo(state.charId);
    if (audioDebug.lipSyncActive) {
      badge.hidden = false;
      badge.classList.add("is-speaking");
      badge.textContent = t("实时口型同步", "LIP-SYNC LIVE");
    } else if (hasTalk) {
      badge.hidden = false;
      badge.classList.remove("is-speaking");
      badge.textContent = t("动态口型", "LIVE LIP-SYNC");
    } else if (hasIdle) {
      badge.hidden = false;
      badge.classList.remove("is-speaking");
      badge.textContent = t("动态立绘", "LIVE PORTRAIT");
    } else {
      badge.hidden = true;
    }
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
    if (!audioCtx) {
      audioCtx = new Ctor();
    }
    if (audioCtx.state === "suspended") {
      try {
        audioCtx.resume();
      } catch (_) {}
    }
    return audioCtx;
  }

  function resetWaveBars() {
    cancelAnimationFrame(spectrumRaf);
    spectrumRaf = 0;
    const bar = $("#voiceBar");
    bar?.classList.remove("is-live-spectrum");
    $$("#voiceWave i").forEach((node) => {
      node.style.height = "";
      node.style.opacity = "";
    });
  }

  function startSpectrumLoop(analyser, token) {
    const bars = $$("#voiceWave i");
    const voiceBar = $("#voiceBar");
    if (!analyser || !bars.length) return;
    const bins = new Uint8Array(analyser.frequencyBinCount);
    voiceBar?.classList.add("is-live-spectrum");

    function tick() {
      if (token !== audioToken || !activeAnalyser) return;
      analyser.getByteFrequencyData(bins);
      let framePeak = 0;
      for (let i = 0; i < bars.length; i++) {
        const idx = Math.min(bins.length - 1, Math.floor((i / bars.length) * (bins.length * 0.72)));
        const val = bins[idx] || 0;
        if (val > framePeak) framePeak = val;
        const h = Math.max(4, Math.min(16, 4 + Math.round((val / 255) * 14)));
        bars[i].style.height = `${h}px`;
        bars[i].style.opacity = (0.55 + (val / 255) * 0.45).toFixed(2);
      }
      if (framePeak > audioDebug.peakLevel) audioDebug.peakLevel = framePeak;
      // Keep muted talking-head video tightly locked to the Web Audio clock
      if (activeTalkUrl && talkVideo && !talkVideo.paused && audioCtx && talkVideo.duration) {
        const expected = Math.max(0, audioCtx.currentTime - audioStartTime);
        if (expected < talkVideo.duration && Math.abs(talkVideo.currentTime - expected) > 0.14) {
          try { talkVideo.currentTime = expected; } catch (_) {}
        }
      }
      spectrumRaf = requestAnimationFrame(tick);
    }
    spectrumRaf = requestAnimationFrame(tick);
  }

  function stopVoice() {
    audioToken += 1;
    resetWaveBars();
    stopTalkVideo();
    if (activeSource) {
      activeSource.onended = null;
      try {
        activeSource.stop(0);
      } catch (_) {}
      try {
        activeSource.disconnect();
      } catch (_) {}
      activeSource = null;
    }
    activeAnalyser = null;
    if (fallbackAudio) {
      fallbackAudio.onended = fallbackAudio.onerror = null;
      try {
        fallbackAudio.pause();
      } catch (_) {}
      fallbackAudio.removeAttribute("src");
      fallbackAudio = null;
    }
    playingKind = null;
    setVoiceStatus("");
    syncVoiceButtons();
  }

  function syncVoiceButtons() {
    const char = B.CHARACTERS[state.charId] || B.CHARACTERS.shenyan;
    const bar = $("#voiceBar");
    const playBtn = $("#voicePlayBtn");
    const playIcon = $("#voicePlayIcon");
    const playLabel = $("#voicePlayLabel");
    const castEl = $("#voiceCast");
    const autoBtn = $("#autoVoiceBtn");
    const pushBtn = $("#pushPlayBtn");
    const pushHint = $("#pushVoiceHint");

    const isDlg = playingKind === "dialogue";
    const isPush = playingKind === "push";
    bar?.classList.toggle("is-playing", isDlg);
    if (playBtn) playBtn.setAttribute("aria-pressed", String(isDlg));
    if (playIcon) playIcon.textContent = isDlg ? "■" : "▶";
    if (playLabel) playLabel.textContent = isDlg ? t("停止语音", "Stop") : t("听他说", "Play voice");
    if (castEl) castEl.textContent = char.voiceBadge[state.lang];
    if (autoBtn) {
      autoBtn.setAttribute("aria-pressed", String(state.autoVoice));
      autoBtn.textContent = state.autoVoice ? t("自动播音 · 开", "Auto-voice · ON") : t("自动播音", "Auto-voice");
    }
    if (pushBtn) {
      pushBtn.setAttribute("aria-pressed", String(isPush));
      pushBtn.textContent = isPush ? t("■ 停止来信语音", "■ Stop voice note") : t("▶ 听这条主动来信", "▶ Play voice note");
    }
    if (pushHint) {
      pushHint.textContent = char.accentTag[state.lang];
    }
    syncLiveBadge();
  }

  async function loadAudioBuffer(ctx, url) {
    if (bufferCache.has(url)) return bufferCache.get(url);
    const res = await fetch(url, { cache: "force-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const arr = await res.arrayBuffer();
    // Support both Promise and legacy callback form of decodeAudioData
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
      setVoiceStatus(t("语音播放失败", "Playback failed"), true);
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
      setVoiceStatus(t("浏览器拦截了播放，请再点一次", "Click again to allow audio"), true);
      syncVoiceButtons();
    });
  }

  function playClip(kind = "dialogue") {
    const same = playingKind === kind;
    stopVoice();
    if (same) return;

    const token = ++audioToken;
    const url = B.getVoiceClipUrl(state.charId, state.playerId, state.actId, kind);
    const talkUrl = B.hasTalkVideo && B.hasTalkVideo(state.charId, state.playerId, state.actId, kind)
      ? B.getTalkVideoUrl(state.charId, state.playerId, state.actId, kind)
      : null;
    playingKind = kind;
    audioDebug.url = url;
    audioDebug.videoUrl = talkUrl;
    audioDebug.error = null;
    audioDebug.peakLevel = 0;
    audioDebug.state = "loading";
    syncVoiceButtons();

    // Must unlock/resume AudioContext synchronously inside user click handler
    const ctx = ensureAudioContext();
    if (!ctx) {
      playViaHtmlAudio(url, token);
      return;
    }

    const slowTimer = setTimeout(() => {
      if (token === audioToken && audioDebug.state === "loading") {
        setVoiceStatus(t("语音加载中…", "Loading…"));
      }
    }, 140);

    (async () => {
      try {
        if (ctx.state === "suspended") {
          await ctx.resume();
        }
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
          stopTalkVideo();
          syncVoiceButtons();
        };

        audioStartTime = ctx.currentTime;
        src.start(0);
        if (talkUrl) startTalkVideo(talkUrl, token);
        if (kind === "dialogue") {
          startSpectrumLoop(analyser, token);
        }
      } catch (err) {
        clearTimeout(slowTimer);
        if (token !== audioToken) return;
        audioDebug.error = String(err && err.message ? err.message : err);
        playViaHtmlAudio(url, token);
      }
    })();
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
      "EverOS Companion · 乙女游戏活体关系记忆引擎",
      "EverOS Companion · Living Relationship Memory for Otome Games"
    );
    $$("[data-zh]").forEach((node) => {
      node.textContent = state.lang === "en" ? node.dataset.en : node.dataset.zh;
    });
    $("#langToggle").textContent = state.lang === "en" ? "中文" : "EN";

    const tabs = $("#actTabs");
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

  function renderSwitchers() {
    const charWrap = $("#charSwitcher");
    charWrap.replaceChildren(
      ...Object.values(B.CHARACTERS).map((c) => {
        const btn = el("button", "seg-btn", c.pillLabel[state.lang]);
        btn.type = "button";
        btn.setAttribute("aria-pressed", String(c.id === state.charId));
        btn.title = `${c.name[state.lang]} · ${c.role[state.lang]}`;
        btn.onclick = () => {
          stopReplay();
          stopVoice();
          state.charId = c.id;
          state.activeMemId = null;
          render(true);
          if (state.autoVoice) playClip("dialogue");
        };
        return btn;
      })
    );

    const playerWrap = $("#playerSwitcher");
    playerWrap.replaceChildren(
      ...Object.values(B.PLAYERS).map((p) => {
        const btn = el("button", "seg-btn", p.label[state.lang]);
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

    const view = B.buildSceneView(state.charId, state.playerId, state.actId, state.customMemories);
    const { character, player, act, script, memories } = view;

    document.body.dataset.accent = character.accent;
    rain?.setAccent(character.accent);

    // Portrait smooth swap
    const img = $("#portraitImg");
    const targetSrc = character.portrait;
    if (img.getAttribute("src") !== targetSrc) {
      if (portraitChanged) {
        img.classList.add("is-fading");
        setTimeout(() => {
          img.src = targetSrc;
          img.alt = character.name[state.lang];
          img.classList.remove("is-fading");
        }, 140);
      } else {
        img.src = targetSrc;
        img.alt = character.name[state.lang];
      }
    }

    // Living portrait idle video + preload current scene's lip-sync video
    syncIdleVideo(character.id);
    preloadTalkVideo(character.id, player.id, act.id, "dialogue");

    // Chapter heading & proactive notification
    $("#actKicker").textContent = act.kicker[state.lang];
    $("#actHeadline").textContent = act.headline[state.lang];
    $("#sceneNote").textContent = script.sceneNote[state.lang];

    const pushCard = $("#proactiveCard");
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

    // Dialogue console with native spoken language + optional subtitle in opposite UI lang
    $("#dlgName").textContent = character.name[state.lang];
    $("#dlgRole").textContent = character.role[state.lang];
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

    // Quick preset chips & input placeholder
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

    // Right X-Ray Vault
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

    // Isolation Guard Card
    const iso = character.isolatedFrom;
    $("#isolationText").textContent = iso.sealedSummary[state.lang];
    const isoBtn = $("#isolationSwitchBtn");
    isoBtn.textContent = t(`切去${iso.otherName.zh}验证 →`, `Verify ${iso.otherName.en} →`);
    isoBtn.onclick = () => {
      stopReplay();
      stopVoice();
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
  $("#openCompare").addEventListener("click", openCompare);
  $("#footCompare").addEventListener("click", openCompare);
  $("#openArch").addEventListener("click", openArch);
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
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if ($("#compareDialog").open || $("#archDialog").open) return;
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

  // Subtle 2.5D pointer parallax on the living portrait stage
  const cinemaEl = $(".cinema");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  if (cinemaEl && portraitMedia && !reducedMotion.matches) {
    cinemaEl.addEventListener("pointermove", (e) => {
      const r = cinemaEl.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      portraitMedia.style.transform = `scale(1.026) translate3d(${(-nx * 5).toFixed(2)}px, ${(-ny * 3).toFixed(2)}px, 0)`;
    });
    cinemaEl.addEventListener("pointerleave", () => {
      portraitMedia.style.transform = "scale(1.022) translate3d(0px, 0px, 0)";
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

  render();
})();
