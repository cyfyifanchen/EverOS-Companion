"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const B = require("../web/otome-data.js");

test("divergent Chapter 08 recall separates Player A and Player B under the same male lead", () => {
  const lin = B.buildSceneView("shenyan", "linwan", 3);
  const su = B.buildSceneView("shenyan", "sunian", 3);
  const linText = lin.script.segments.map((s) => (typeof s === "string" ? s : s.text)).join("");
  const suText = su.script.segments.map((s) => (typeof s === "string" ? s : s.text)).join("");

  assert.match(linText, /热燕麦拿铁/);
  assert.match(linText, /打雷/);
  assert.match(suText, /浅烘少冰美式/);
  assert.match(suText, /画速写/);
  assert.notEqual(linText, suText);
});

test("strict 4-character isolation keeps every lead's vault sealed under project_id", () => {
  assert.deepEqual(Object.keys(B.CHARACTERS), ["shenyan", "guhuai", "julian", "liam"]);
  const gu = B.buildSceneView("guhuai", "linwan", 3);
  const julian = B.buildSceneView("julian", "linwan", 3);
  const liam = B.buildSceneView("liam", "linwan", 3);

  assert.ok(!gu.memories.some((m) => m.id === "mem_thunder"));
  assert.ok(!julian.memories.some((m) => m.id === "mem_thunder" || m.id === "mem_liam_vinyl"));
  assert.ok(!liam.memories.some((m) => m.id === "mem_jul_cello" || m.id === "mem_gh_er"));

  for (const id of ["shenyan", "guhuai", "julian", "liam"]) {
    const payload = B.buildEverosPayloads(id, "linwan", 3);
    assert.equal(payload.search.request.app_id, "otome_rainy_corridor");
    assert.equal(payload.search.request.project_id, `char_${id}`);
    assert.equal(payload.search.request.user_id, "player_linwan");
    assert.equal(payload.search.response.data.cross_character_leaks, 0);
  }
});

test("OME Reflection deprecates stale preferences cleanly across all 4 leads from Act 02 onward", () => {
  for (const charId of ["shenyan", "guhuai", "julian", "liam"]) {
    const act1 = B.buildSceneView(charId, "linwan", 0);
    assert.equal(act1.deprecatedMemories.length, 0);

    const act2 = B.buildSceneView(charId, "linwan", 1);
    assert.equal(act2.deprecatedMemories.length, 1);

    const searchPayload = B.buildEverosPayloads(charId, "linwan", 3).search;
    assert.equal(searchPayload.response.data.filtered_deprecated, 1);
    assert.ok(searchPayload.response.data.episodes.every((ep) => !ep.isDeprecated));
  }
});

test("Act 03 triggers native-language proactive notifications with opposite-language subtitles", () => {
  const shen = B.buildSceneView("shenyan", "linwan", 2);
  const julian = B.buildSceneView("julian", "linwan", 2);
  const liam = B.buildSceneView("liam", "linwan", 2);

  assert.match(shen.script.proactivePush.body, /终面/);
  assert.ok(shen.script.proactivePush.sub.en.length > 20);
  assert.match(julian.script.proactivePush.body, /curatorial board/i);
  assert.ok(julian.script.proactivePush.sub.zh.length > 10);
  assert.match(liam.script.proactivePush.body, /screening/i);
  assert.ok(liam.script.proactivePush.sub.zh.length > 10);
});

test("live player utterance extracts scoped memory and rewrites Chapter 08 without cross-character leak", () => {
  const prefMem = B.extractLiveMemory("我对芒果过敏，以后点甜品别放芒果", "liam", "linwan", "zh");
  assert.equal(prefMem.layer, "profile");
  const eventMem = B.extractLiveMemory("下周二飞去东京出差三天", "liam", "linwan", "zh");
  assert.equal(eventMem.layer, "proactive");

  const rewritten = B.buildSceneView("liam", "linwan", 3, [prefMem]);
  const fullText = rewritten.script.segments.map((s) => (typeof s === "string" ? s : s.text)).join("");
  assert.match(fullText, /芒果过敏/);

  const julianView = B.buildSceneView("julian", "linwan", 3, [prefMem]);
  const julianText = julianView.script.segments.map((s) => (typeof s === "string" ? s : s.text)).join("");
  assert.doesNotMatch(julianText, /芒果过敏/);
});

test("RAG comparison highlights OOC and leak failures vs EverOS across all 4 leads", () => {
  const cmp = B.buildRagComparison("julian", "linwan");
  assert.match(cmp.rag.quote.zh, /Julian/);
  assert.match(cmp.everos.quote.en, /Earl Grey/);
  assert.ok(cmp.everos.wins.en.length === 3);
});

test("1-to-1 face-to-voice casting maps all 4 leads cleanly to 40 MP3 clips and 4 WebP portraits", () => {
  const root = path.resolve(__dirname, "..");
  const stripQuery = (u) => String(u).split("?")[0];
  let checked = 0;

  for (const [charId, char] of Object.entries(B.CHARACTERS)) {
    const imgStat = fs.statSync(path.join(root, stripQuery(char.portrait)));
    assert.ok(imgStat.size > 15000, `${char.portrait} should be a valid WebP portrait`);

    for (const playerId of ["linwan", "sunian"]) {
      for (let actId = 0; actId < 4; actId++) {
        const rel = B.getVoiceClipUrl(charId, playerId, actId, "dialogue");
        assert.match(rel, /\?v=/, "voice clip URLs should include a cache-busting version query");
        const stat = fs.statSync(path.join(root, stripQuery(rel)));
        assert.ok(stat.size > 4000, `${rel} should be non-empty MP3`);
        checked += 1;
      }
      const pushRel = B.getVoiceClipUrl(charId, playerId, 2, "push");
      assert.match(pushRel, /\?v=/);
      const pushStat = fs.statSync(path.join(root, stripQuery(pushRel)));
      assert.ok(pushStat.size > 4000, `${pushRel} should be non-empty MP3`);
      checked += 1;
    }
  }
  assert.equal(checked, 40);
});

test("living CG seamless breathing & blinking idle MP4 loops exist for all 4 leads", () => {
  const root = path.resolve(__dirname, "..");
  const stripQuery = (u) => String(u).split("?")[0];
  for (const charId of ["shenyan", "guhuai", "julian", "liam"]) {
    assert.ok(B.hasIdleVideo(charId), `${charId} idle video should be enabled`);
    const url = B.getIdleVideoUrl(charId);
    assert.match(url, /\?v=/);
    const idleStat = fs.statSync(path.join(root, stripQuery(url)));
    assert.ok(idleStat.size > 15000, `${charId}_idle.mp4 should be non-empty MP4`);
  }
});

test("every lead pairs with an adorable companion pet and fullscreen UI hides dialogue & memory drawers by default", () => {
  for (const [charId, char] of Object.entries(B.CHARACTERS)) {
    assert.ok(char.pet?.name?.zh && char.pet?.name?.en, `${charId} should have bilingual pet name`);
    assert.ok(char.pet?.breed?.zh && char.pet?.breed?.en, `${charId} should have bilingual pet breed`);
    assert.ok(char.pet?.reactions?.zh?.length >= 2, `${charId} should have zh pet reactions`);
    assert.ok(char.pet?.reactions?.en?.length >= 2, `${charId} should have en pet reactions`);
    assert.ok(typeof char.pet?.hotspot?.x === "number" && typeof char.pet?.hotspot?.y === "number");
  }
  const html = fs.readFileSync(path.resolve(__dirname, "..", "index.html"), "utf8");
  assert.match(html, /id="storySheet"[^>]*\bhidden\b/);
  assert.match(html, /id="memoryDrawer"[^>]*\bhidden\b/);
});

const rainDate = require("../web/rain-date.js");

test("Rain Date is scoped to the Chinese Shen Yan and Lin Wan story", () => {
  const state = { charId: "shenyan", playerId: "linwan", lang: "zh" };
  assert.equal(rainDate.available(state), true);
  for (const change of [{ charId: "guhuai" }, { playerId: "sunian" }, { lang: "en" }]) {
    assert.equal(rainDate.available({ ...state, ...change }), false);
  }
});

test("Rain Date distinguishes rain and thunder from clouds, snow, and missing data", () => {
  for (const code of [0, 3, 45, 71, 85]) assert.equal(rainDate.classify({ weather_code: code }), "dry");
  for (const code of [51, 61, 67, 82]) assert.equal(rainDate.classify({ weather_code: code }), "rain");
  for (const code of [95, 96, 99]) assert.equal(rainDate.classify({ weather_code: code, rain: 2 }), "storm");
  assert.equal(rainDate.classify({ weather_code: 3, showers: 0.1 }), "rain");
  assert.throws(() => rainDate.classify({ weather_code: null }));
});

test("Rain Date suppresses repeats for six hours but allows a storm escalation", () => {
  const now = Date.now();
  const recent = { last: now - 60000, storm: false };
  assert.equal(rainDate.shouldGreet("dry", {}, now), false);
  assert.equal(rainDate.shouldGreet("rain", {}, now), true);
  assert.equal(rainDate.shouldGreet("rain", recent, now), false);
  assert.equal(rainDate.shouldGreet("storm", recent, now), true);
  assert.equal(rainDate.shouldGreet("storm", { ...recent, storm: true }, now), false);
  assert.equal(rainDate.shouldGreet("rain", recent, recent.last + 6 * 3600000), true);
});

test("Chapter 08 ties opposite responses to the two players' own memories", () => {
  for (const [player, memoryId, action, other] of [
    ["linwan", "mem_thunder", "把窗帘拉严", "mem_su_rain"],
    ["sunian", "mem_su_rain", "落地窗留了道缝", "mem_thunder"],
  ]) {
    const { script, activeMemories } = B.buildSceneView("shenyan", player, 3);
    assert.ok(script.segments.some((segment) => segment.memId === memoryId));
    assert.ok(script.segments.some((segment) => typeof segment === "string" && segment.includes(action)));
    assert.ok(activeMemories.some((memory) => memory.id === memoryId));
    assert.ok(!activeMemories.some((memory) => memory.id === other));
  }
});

test("Nightfall's local icons, type, and linked README media ship with the static demo", () => {
  const root = path.resolve(__dirname, "..");
  const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
  const check = (file) => assert.ok(fs.statSync(path.join(root, file)).size > 0, file);
  const sprite = read("web/assets/lucide.svg");
  for (const [, icon] of read("index.html").matchAll(/<use href="web\/assets\/lucide\.svg#([^"]+)"/g)) {
    assert.ok(sprite.includes('id="' + icon + '"'), icon);
  }
  for (const [, font] of read("web/fonts/fonts.css").matchAll(/url\(["']?\.\/([^"')]+)/g)) {
    check("web/fonts/" + font);
  }
  for (const file of ["README.md", "README.en.md"]) {
    for (const [, url] of read(file).matchAll(/\]\(([^)]+)\)/g)) {
      const target = url.replace("https://cyfyifanchen.github.io/EverOS-Companion/", "").split("?")[0];
      if (target && !target.startsWith("https://")) check(target);
    }
  }
  for (const [, file] of read("docs/watch.html").matchAll(/(?:src|poster)="([^"]+)"/g)) check("docs/" + file);
  assert.match(read("docs/nightfall.en.vtt"), /^WEBVTT\s/);
});
