"use strict";

// EverOS Companion · Living Relationship Memory Engine for Companion Otome Games
// 4 Distinct Characters = 4 Dedicated Faces, Voices & Adorable Companion Pets:
//   1. 沈砚 (Shen Yan)     — Mandarin · Warm Healing Baritone (Qwen3-TTS ryan) + Golden Kitten "团子 / Mochi"
//   2. 顾淮 (Gu Huai)      — Mandarin · Warm Composed Surgeon (Qwen3-TTS aiden) + Snow Lop Bunny "雪团 / Yuki"
//   3. Julian Vance (UK)  — British English · Velvety London RP Baritone + Corgi Puppy "Barnaby"
//   4. Liam Brooks (US)   — American English · Tender Midnight Composer (Qwen3-TTS ryan) + Cream Pomeranian "泡芙 / Puff"
// Each character owns a strictly isolated EverOS vault (project_id = char_*),
// diverging across parallel players (user_id = player_*), deprecating stale habits
// via OME Reflection (deprecated_by), and firing proactive future-event voice notes.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.OtomeBrain = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const APP_ID = "otome_rainy_corridor";

  const ACTS = [
    {
      id: 0,
      code: "DAY 01",
      tab: { zh: "01 日常写入", en: "01 Memory Write" },
      kicker: { zh: "ACT 01 · EPISODIC & PREFERENCE CAPTURE", en: "ACT 01 · EPISODIC & PREFERENCE CAPTURE" },
      headline: { zh: "随口提过的小事，自动沉淀为关系记忆", en: "Casual remarks become structured relationship memory" },
      timeLabel: { zh: "Day 01 · 21:40 · 日常聊天", en: "Day 01 · 21:40 · Evening Chat" },
      apiStep: "add",
    },
    {
      id: 1,
      code: "DAY 06",
      tab: { zh: "02 偏好更新", en: "02 Memory Update" },
      kicker: { zh: "ACT 02 · OME REFLECTION & DEPRECATED_BY", en: "ACT 02 · OME REFLECTION & DEPRECATED_BY" },
      headline: { zh: "旧习惯自动淘汰，不再翻车递错饮品", en: "Stale habits deprecate cleanly — zero OOC blunders" },
      timeLabel: { zh: "Day 06 · 19:15 · 反思更新", en: "Day 06 · 19:15 · Reflection Update" },
      apiStep: "flush",
    },
    {
      id: 2,
      code: "DAY 10",
      tab: { zh: "03 主动触达", en: "03 Proactive Touch" },
      kicker: { zh: "ACT 03 · FUTURE EVENT EXTRACTION & TRIGGER", en: "ACT 03 · FUTURE EVENT EXTRACTION & TRIGGER" },
      headline: { zh: "不用你开口，他在重要时刻主动找你", en: "Proactive check-in before your biggest moment" },
      timeLabel: { zh: "Day 10 · 周四 08:15 · 主动触达", en: "Day 10 · Thu 08:15 · Proactive Push" },
      apiStep: "search",
    },
    {
      id: 3,
      code: "CH.08",
      tab: { zh: "04 千人千面", en: "04 Chapter 08" },
      kicker: { zh: "ACT 04 · 270MS HYBRID RECALL IN CHAPTER 08", en: "ACT 04 · 270MS HYBRID RECALL IN CHAPTER 08" },
      headline: { zh: "同一个雨夜章节，演成专属于你的剧情", en: "One rainy chapter, bespoke to every single player" },
      timeLabel: { zh: "Ch.08 · 雨夜长廊 · 22:18", en: "Ch.08 · Rainy Corridor · 22:18" },
      apiStep: "search",
    },
  ];

  // Version query string busts stale browser/CDN image, audio & video caches on updates
  const ASSET_VER = "v10";

  const CHARACTERS = {
    shenyan: {
      id: "shenyan",
      projectId: "char_shenyan",
      nativeLang: "zh",
      accentTag: { zh: "中文", en: "CN" },
      pillLabel: { zh: "沈砚 · 中文", en: "Shen Yan · CN" },
      shortName: { zh: "沈砚", en: "Shen Yan" },
      voiceBadge: { zh: "沈砚 · 温柔治愈男声 (中文)", en: "Shen Yan · Warm Mandarin Voice" },
      name: { zh: "沈砚", en: "Shen Yan" },
      role: { zh: "建筑设计师", en: "Architect" },
      bond: { zh: "亲密阶段 Lv.6", en: "Bond Lv.6" },
      accent: "warm",
      focusPos: "50% 22%",
      portrait: `web/assets/shenyan.webp?v=${ASSET_VER}`,
      pet: {
        name: { zh: "团子", en: "Mochi" },
        breed: { zh: "金渐层小奶猫", en: "Golden Kitten" },
        hotspot: { x: 54, y: 58 },
        reactions: {
          zh: [
            "团子呼噜呼噜，用毛茸茸的小脑袋蹭了蹭你的指尖",
            "团子歪着圆脸抖了抖焦糖丝绒蝴蝶结，眼睛亮晶晶的",
            "团子伸出软乎乎的小爪垫，轻轻搭在沈砚的大衣翻领上",
          ],
          en: [
            "Mochi purrs softly and nudges your fingertips",
            "Mochi tilts its fluffy head, caramel bow bobbing gently",
            "Mochi rests a tiny plush paw on Shen Yan's wool lapel",
          ],
        },
      },
      latencyMs: 268,
      isolatedFrom: {
        otherId: "guhuai",
        otherName: { zh: "顾淮", en: "Gu Huai" },
        sealedSummary: {
          zh: "其余 3 位角色空间（顾淮 / Julian / Liam）的 9 条独立记忆已物理隔离，沈砚不可见",
          en: "9 memories inside Gu Huai, Julian & Liam's vaults are physically isolated from Shen Yan",
        },
      },
    },
    guhuai: {
      id: "guhuai",
      projectId: "char_guhuai",
      nativeLang: "zh",
      accentTag: { zh: "中文", en: "CN" },
      pillLabel: { zh: "顾淮 · 中文", en: "Gu Huai · CN" },
      shortName: { zh: "顾淮", en: "Gu Huai" },
      voiceBadge: { zh: "顾淮 · 清润磁性男声 (中文)", en: "Gu Huai · Warm Mandarin Voice" },
      name: { zh: "顾淮", en: "Gu Huai" },
      role: { zh: "神经外科医生", en: "Neurosurgeon" },
      bond: { zh: "信任阶段 Lv.4", en: "Bond Lv.4" },
      accent: "cool",
      focusPos: "58% 20%",
      portrait: `web/assets/guhuai.webp?v=${ASSET_VER}`,
      pet: {
        name: { zh: "雪团", en: "Yuki" },
        breed: { zh: "垂耳小雪兔", en: "Snow Lop Bunny" },
        hotspot: { x: 61, y: 57 },
        reactions: {
          zh: [
            "雪团在羊绒围巾里轻轻耸了耸粉红小鼻子",
            "雪团垂着毛茸茸的长耳朵，安安静静窝在顾淮怀里",
            "雪团探出软乎乎的小爪爪，小心翼翼碰了碰你的袖口",
          ],
          en: [
            "Yuki twitches its tiny pink nose inside the cashmere scarf",
            "Yuki curls quietly in Gu Huai's arms with soft floppy ears",
            "Yuki peeks a fluffy white paw out of the scarf toward you",
          ],
        },
      },
      latencyMs: 254,
      isolatedFrom: {
        otherId: "julian",
        otherName: { zh: "Julian (英式)", en: "Julian (UK)" },
        sealedSummary: {
          zh: "沈砚的 3 条私密记忆（怕打雷 / 终面 / 天台借伞）与 Julian / Liam 记忆严格隔离，顾淮完全不可见",
          en: "Shen Yan's 3 private memories (thunder / interview / rooftop) plus Julian & Liam's vaults are sealed from Gu Huai",
        },
      },
    },
    julian: {
      id: "julian",
      projectId: "char_julian",
      nativeLang: "en",
      accentTag: { zh: "英式 UK", en: "British UK" },
      pillLabel: { zh: "Julian · 英式", en: "Julian · UK" },
      shortName: { zh: "Julian", en: "Julian" },
      voiceBadge: { zh: "Julian · 磁性伦敦英音 (British RP)", en: "Julian · Velvety London RP Baritone" },
      name: { zh: "Julian Vance", en: "Julian Vance" },
      role: { zh: "伦敦大提琴家 · 策展人", en: "London Cellist & Curator" },
      bond: { zh: "共鸣阶段 Lv.5", en: "Bond Lv.5" },
      accent: "british",
      focusPos: "50% 22%",
      portrait: `web/assets/julian.webp?v=${ASSET_VER}`,
      pet: {
        name: { zh: "Barnaby", en: "Barnaby" },
        breed: { zh: "伦敦小柯基", en: "London Corgi" },
        hotspot: { x: 56, y: 65 },
        reactions: {
          zh: [
            "Barnaby 戴着酒红格纹领结，笑眯眯竖起大耳朵看着你",
            "Barnaby 轻轻摇着短尾巴，把绒毛小爪搭在 Julian 腕表旁",
            "Barnaby 听见大提琴余音，开心得耳朵一抖一抖的",
          ],
          en: [
            "Barnaby perks up his velvety ears in his tartan bow tie",
            "Barnaby gives a happy little wag beside Julian's wrist",
            "Barnaby tilts his head fondly at the warm cello resonance",
          ],
        },
      },
      latencyMs: 261,
      isolatedFrom: {
        otherId: "liam",
        otherName: { zh: "Liam (美式)", en: "Liam (US)" },
        sealedSummary: {
          zh: "沈砚、顾淮与 Liam 的 9 条记忆均物理隔离，Julian 仅召回伦敦音乐厅与你们的共同记忆",
          en: "Memories from Shen Yan, Gu Huai & Liam are strictly isolated — Julian only recalls your shared London memories",
        },
      },
    },
    liam: {
      id: "liam",
      projectId: "char_liam",
      nativeLang: "en",
      accentTag: { zh: "美式 US", en: "American US" },
      pillLabel: { zh: "Liam · 美式", en: "Liam · US" },
      shortName: { zh: "Liam", en: "Liam" },
      voiceBadge: { zh: "Liam · 治愈气声美音 (American)", en: "Liam · Warm American Voice" },
      name: { zh: "Liam Brooks", en: "Liam Brooks" },
      role: { zh: "纽约电影配乐师", en: "NYC Film Composer" },
      bond: { zh: "心动阶段 Lv.6", en: "Bond Lv.6" },
      accent: "amber",
      focusPos: "50% 22%",
      portrait: `web/assets/liam.webp?v=${ASSET_VER}`,
      pet: {
        name: { zh: "泡芙", en: "Puff" },
        breed: { zh: "奶油茶杯博美", en: "Cream Pomeranian" },
        hotspot: { x: 56, y: 68 },
        reactions: {
          zh: [
            "泡芙像一团暖呼呼的奶油棉花糖，圆眼睛亮晶晶地看着你",
            "泡芙把毛茸茸的小爪爪搭在 Liam 袖口，冲你软萌微笑",
            "泡芙闻到桌边热饮的香气，开心得毛绒绒晃了晃小脑袋",
          ],
          en: [
            "Puff looks like a warm cream cloud, eyes sparkling brightly",
            "Puff rests its tiny paws on Liam's cuff with a sunny smile",
            "Puff gives a tiny fluffy bounce beside the steaming mug",
          ],
        },
      },
      latencyMs: 259,
      isolatedFrom: {
        otherId: "shenyan",
        otherName: { zh: "沈砚 (中文)", en: "Shen Yan (CN)" },
        sealedSummary: {
          zh: "沈砚、顾淮与 Julian 的私密记忆严格隔离，Liam 仅共享纽约阁楼与黑胶录音室的记忆",
          en: "Memories from Shen Yan, Gu Huai & Julian are strictly isolated — Liam only shares your NYC loft memories",
        },
      },
    },
  };

  const PLAYERS = {
    linwan: {
      id: "linwan",
      userId: "player_linwan",
      name: { zh: "林晚", en: "Lin Wan" },
      label: { zh: "玩家 A · 林晚", en: "Player A · Lin Wan" },
    },
    sunian: {
      id: "sunian",
      userId: "player_sunian",
      name: { zh: "苏念", en: "Su Nian" },
      label: { zh: "玩家 B · 苏念", en: "Player B · Su Nian" },
    },
  };

  // Every character maps 1-to-1 to its dedicated audio folder:
  // web/audio/chars/{charId}_{playerId}_act{0..3}.mp3 & {charId}_{playerId}_push.mp3
  function getVoiceClipUrl(charId, playerId, actId, kind = "dialogue") {
    const c = CHARACTERS[charId] ? charId : "shenyan";
    const p = PLAYERS[playerId] ? playerId : "linwan";
    const suffix = kind === "push" ? "push" : `act${actId}`;
    return `web/audio/chars/${c}_${p}_${suffix}.mp3?v=${ASSET_VER}`;
  }

  // Living CG idle breathing & natural blinking loops (zero uncanny mouth warping)
  const LIVE_IDLE_VIDEOS = new Set(["shenyan", "guhuai", "julian", "liam"]);

  function getIdleVideoUrl(charId) {
    const c = CHARACTERS[charId] ? charId : "shenyan";
    return `web/video/${c}_idle.mp4?v=${ASSET_VER}`;
  }

  function hasIdleVideo(charId) {
    return LIVE_IDLE_VIDEOS.has(charId);
  }

  const BASE_MEMORIES = {
    "shenyan:linwan": [
      {
        id: "mem_drink_old",
        layer: "profile",
        minAct: 0,
        deprecatedFromAct: 1,
        deprecatedBy: "mem_drink_new",
        key: { zh: "饮品偏好（旧）", en: "Drink Pref (Old)" },
        text: { zh: "平时加班习惯喝冰美式，提神快", en: "Usually drinks iced Americano during overtime" },
        stamp: "Day 01",
        score: 0.71,
      },
      {
        id: "mem_drink_new",
        layer: "profile",
        minAct: 1,
        key: { zh: "饮品偏好 · 最新", en: "Drink Pref · Active" },
        text: { zh: "换季胃寒不再碰冰饮，改喝微甜热燕麦拿铁", en: "Sensitive stomach in autumn — switched to warm oat latte" },
        stamp: "Day 06 · OME",
        score: 0.97,
        replaces: "mem_drink_old",
      },
      {
        id: "mem_thunder",
        layer: "episodic",
        minAct: 0,
        key: { zh: "情绪锚点 · 雷雨夜", en: "Emotion Anchor · Storm" },
        text: { zh: "一打雷就会失眠心慌，上周在画室天台借过沈砚的黑伞", en: "Thunderstorms trigger anxiety; borrowed Shen Yan's black umbrella on the rooftop" },
        stamp: "Day 01",
        score: 0.95,
      },
      {
        id: "mem_interview",
        layer: "proactive",
        minAct: 0,
        triggerAct: 2,
        key: { zh: "未来事件 · 周四 09:00", en: "Future Event · Thu 09:00" },
        text: { zh: "周四早九点有主美终面，很紧张，怕临场发挥不好", en: "Final art-director interview Thursday 09:00; feeling anxious" },
        triggerMeta: { zh: "调度触发：周四 08:15 (T-45m)", en: "Trigger: Thu 08:15 (T-45m)" },
        stamp: "Day 04",
        score: 0.96,
      },
    ],
    "shenyan:sunian": [
      {
        id: "mem_su_drink_old",
        layer: "profile",
        minAct: 0,
        deprecatedFromAct: 1,
        deprecatedBy: "mem_su_drink_new",
        key: { zh: "饮品偏好（旧）", en: "Drink Pref (Old)" },
        text: { zh: "早期提过偶尔喝全糖焦糖玛奇朵", en: "Earlier mentioned sweet caramel macchiato" },
        stamp: "Day 01",
        score: 0.68,
      },
      {
        id: "mem_su_drink_new",
        layer: "profile",
        minAct: 1,
        key: { zh: "饮品偏好 · 最新", en: "Drink Pref · Active" },
        text: { zh: "最近在控糖，熬夜画画只喝浅烘少冰美式", en: "Cutting sugar now — prefers light-roast iced Americano when sketching" },
        stamp: "Day 06 · OME",
        score: 0.96,
        replaces: "mem_su_drink_old",
      },
      {
        id: "mem_su_rain",
        layer: "episodic",
        minAct: 0,
        key: { zh: "共同经历 · 听雨写生", en: "Shared Episode · Rain Sketch" },
        text: { zh: "最喜欢暴雨天靠在落地窗边听白噪音画速写，和沈砚约过一起看展", en: "Loves sketching beside rain-streaked glass; promised to visit an exhibition together" },
        stamp: "Day 02",
        score: 0.95,
      },
      {
        id: "mem_su_gallery",
        layer: "proactive",
        minAct: 0,
        triggerAct: 2,
        key: { zh: "未来事件 · 周四 19:00", en: "Future Event · Thu 19:00" },
        text: { zh: "周四晚七点个人小画展布展，担心灯光色温不够暖", en: "Solo mini-exhibition setup Thursday 19:00; worried about lighting warmth" },
        triggerMeta: { zh: "调度触发：周四 17:30 (T-90m)", en: "Trigger: Thu 17:30 (T-90m)" },
        stamp: "Day 05",
        score: 0.94,
      },
    ],
    "guhuai:linwan": [
      {
        id: "mem_gh_drink_old",
        layer: "profile",
        minAct: 0,
        deprecatedFromAct: 1,
        deprecatedBy: "mem_gh_drink_new",
        key: { zh: "饮品习惯（旧）", en: "Drink Note (Old)" },
        text: { zh: "以前熬夜赶稿会连喝两杯冰咖啡", en: "Used to drink two iced coffees during late shifts" },
        stamp: "Day 02",
        score: 0.66,
      },
      {
        id: "mem_gh_drink_new",
        layer: "profile",
        minAct: 1,
        key: { zh: "医嘱更新 · 最新", en: "Health Pref · Active" },
        text: { zh: "听顾淮叮嘱戒了冰饮，晚上只喝温热燕麦饮或姜茶", en: "Followed Gu Huai's advice — warm oat milk or ginger tea at night" },
        stamp: "Day 06 · OME",
        score: 0.96,
        replaces: "mem_gh_drink_old",
      },
      {
        id: "mem_gh_er",
        layer: "episodic",
        minAct: 0,
        key: { zh: "共同经历 · 医院连廊", en: "Shared Episode · Skybridge" },
        text: { zh: "深夜胃痛挂急诊偶遇值班的顾淮，他随手递过一条羊绒围巾", en: "Ran into Gu Huai on night shift during a stomach ache; he lent his cashmere scarf" },
        stamp: "Day 03",
        score: 0.95,
      },
      {
        id: "mem_gh_followup",
        layer: "proactive",
        minAct: 0,
        triggerAct: 2,
        key: { zh: "未来事件 · 周四复查提醒", en: "Future Event · Thu Check-in" },
        text: { zh: "周四结束胃药疗程，顾淮约好提醒按时吃早饭", en: "Finishing stomach medication Thursday; Gu Huai set a breakfast check-in" },
        triggerMeta: { zh: "调度触发：周四 08:20", en: "Trigger: Thu 08:20" },
        stamp: "Day 07",
        score: 0.93,
      },
    ],
    "guhuai:sunian": [
      {
        id: "mem_ghs_old",
        layer: "profile",
        minAct: 0,
        deprecatedFromAct: 1,
        deprecatedBy: "mem_ghs_new",
        key: { zh: "作息习惯（旧）", en: "Sleep Note (Old)" },
        text: { zh: "曾经常凌晨三点才睡导致偏头痛", en: "Used to stay up until 3 a.m., triggering migraines" },
        stamp: "Day 02",
        score: 0.69,
      },
      {
        id: "mem_ghs_new",
        layer: "profile",
        minAct: 1,
        key: { zh: "作息更新 · 最新", en: "Routine · Active" },
        text: { zh: "近期调整到零点前睡，晚间习惯喝无因花果茶防偏头痛", en: "Shifted bedtime before midnight; drinks decaf herbal tea at night" },
        stamp: "Day 06 · OME",
        score: 0.95,
        replaces: "mem_ghs_old",
      },
      {
        id: "mem_ghs_wrist",
        layer: "episodic",
        minAct: 0,
        key: { zh: "共同经历 · 手腕护具", en: "Shared Episode · Wrist Tape" },
        text: { zh: "画展前连续画稿手腕劳损，顾淮教过你夜间热敷放松手法", en: "Strained wrist before exhibition; Gu Huai taught a warm-compress routine" },
        stamp: "Day 04",
        score: 0.94,
      },
      {
        id: "mem_ghs_check",
        layer: "proactive",
        minAct: 0,
        triggerAct: 2,
        key: { zh: "未来事件 · 周四晚护腕提醒", en: "Future Event · Thu Wrist Note" },
        text: { zh: "周四布展要搬运画框，提醒别用右手过度发力", en: "Hanging frames Thursday evening — remind not to overload right wrist" },
        triggerMeta: { zh: "调度触发：周四 17:45", en: "Trigger: Thu 17:45" },
        stamp: "Day 07",
        score: 0.92,
      },
    ],
    "julian:linwan": [
      {
        id: "mem_jul_tea_old",
        layer: "profile",
        minAct: 0,
        deprecatedFromAct: 1,
        deprecatedBy: "mem_jul_tea_new",
        key: { zh: "茶饮偏好（旧）", en: "Tea Pref (Old)" },
        text: { zh: "刚到伦敦时习惯加双份糖喝浓英式早餐茶", en: "Used to take strong English Breakfast tea with two sugars" },
        stamp: "Day 01",
        score: 0.69,
      },
      {
        id: "mem_jul_tea_new",
        layer: "profile",
        minAct: 1,
        key: { zh: "茶饮偏好 · 最新", en: "Tea Pref · Active" },
        text: { zh: "晚上喝浓茶会心悸，改喝低因佛手柑伯爵茶配温牛奶", en: "Strong tea keeps her awake — prefers decaf Earl Grey with warm milk at night" },
        stamp: "Day 06 · OME",
        score: 0.97,
        replaces: "mem_jul_tea_old",
      },
      {
        id: "mem_jul_cello",
        layer: "episodic",
        minAct: 0,
        key: { zh: "共同经历 · 巴赫组曲", en: "Shared Episode · Bach Suite" },
        text: { zh: "压力大时听 Julian 拉巴赫第一无伴奏大提琴组曲就能平静下来", en: "Listening to Julian play Bach's Cello Suite No. 1 calms her anxious nights" },
        stamp: "Day 02",
        score: 0.96,
      },
      {
        id: "mem_jul_recital",
        layer: "proactive",
        minAct: 0,
        triggerAct: 2,
        key: { zh: "未来事件 · 周四伦敦述职", en: "Future Event · Thu Pitch" },
        text: { zh: "周四上午要向伦敦策展委员会做英文提案，有点紧张", en: "Presenting an English proposal to the London curatorial board Thursday morning" },
        triggerMeta: { zh: "调度触发：周四 08:15 (GMT)", en: "Trigger: Thu 08:15 (GMT)" },
        stamp: "Day 04",
        score: 0.95,
      },
    ],
    "julian:sunian": [
      {
        id: "mem_juls_old",
        layer: "profile",
        minAct: 0,
        deprecatedFromAct: 1,
        deprecatedBy: "mem_juls_new",
        key: { zh: "茶饮偏好（旧）", en: "Tea Pref (Old)" },
        text: { zh: "以前喜欢酸涩冷萃果茶", en: "Previously preferred chilled sour fruit infusions" },
        stamp: "Day 01",
        score: 0.67,
      },
      {
        id: "mem_juls_new",
        layer: "profile",
        minAct: 1,
        key: { zh: "茶饮偏好 · 最新", en: "Tea Pref · Active" },
        text: { zh: "伦敦雨季手凉，现在只喝带肉桂香的热红茶", en: "London rain chills her hands — now loves hot spiced Darjeeling" },
        stamp: "Day 06 · OME",
        score: 0.95,
        replaces: "mem_juls_old",
      },
      {
        id: "mem_juls_gallery",
        layer: "episodic",
        minAct: 0,
        key: { zh: "共同经历 · 泰特雨夜", en: "Shared Episode · Tate Rain" },
        text: { zh: "在泰特现代美术馆外避雨时一起即兴画过水彩明信片", en: "Painted rainy watercolour postcards together outside Tate Modern" },
        stamp: "Day 03",
        score: 0.95,
      },
      {
        id: "mem_juls_opening",
        layer: "proactive",
        minAct: 0,
        triggerAct: 2,
        key: { zh: "未来事件 · 周四私人预展", en: "Future Event · Thu Preview" },
        text: { zh: "周四晚伦敦画廊私人预展开幕，想让 Julian 帮挑开场弦乐曲目", en: "Private gallery preview Thursday evening — asked Julian to pick the opening cello piece" },
        triggerMeta: { zh: "调度触发：周四 17:30 (GMT)", en: "Trigger: Thu 17:30 (GMT)" },
        stamp: "Day 05",
        score: 0.94,
      },
    ],
    "liam:linwan": [
      {
        id: "mem_liam_old",
        layer: "profile",
        minAct: 0,
        deprecatedFromAct: 1,
        deprecatedBy: "mem_liam_new",
        key: { zh: "夜宵饮品（旧）", en: "Late Drink (Old)" },
        text: { zh: "以前熬夜剪片子只喝冷萃冰咖啡", en: "Used to survive late-night edits on cold brew coffee" },
        stamp: "Day 01",
        score: 0.70,
      },
      {
        id: "mem_liam_new",
        layer: "profile",
        minAct: 1,
        key: { zh: "夜宵饮品 · 最新", en: "Late Drink · Active" },
        text: { zh: "现在十点后戒咖啡因，最爱肉桂热可可配海盐", en: "No caffeine after 10 p.m. — loves warm sea-salt spiced cocoa now" },
        stamp: "Day 06 · OME",
        score: 0.97,
        replaces: "mem_liam_old",
      },
      {
        id: "mem_liam_vinyl",
        layer: "episodic",
        minAct: 0,
        key: { zh: "情绪锚点 · 午夜黑胶", en: "Emotion Anchor · Vinyl" },
        text: { zh: "睡不着时总听 Liam 阁楼里那张 Bill Evans 雨夜钢琴黑胶", en: "Can't sleep on stormy nights without Liam's Bill Evans rainy-night vinyl" },
        stamp: "Day 02",
        score: 0.96,
      },
      {
        id: "mem_liam_demo",
        layer: "proactive",
        minAct: 0,
        triggerAct: 2,
        key: { zh: "未来事件 · 周四纽约试映", en: "Future Event · Thu Screening" },
        text: { zh: "周四早九点短片终审试映，怕自己紧张到忘词", en: "Final short-film screening Thursday 9 a.m. in NYC — nervous about the Q&A" },
        triggerMeta: { zh: "调度触发：周四 08:15 (EST)", en: "Trigger: Thu 08:15 (EST)" },
        stamp: "Day 04",
        score: 0.96,
      },
    ],
    "liam:sunian": [
      {
        id: "mem_liams_old",
        layer: "profile",
        minAct: 0,
        deprecatedFromAct: 1,
        deprecatedBy: "mem_liams_new",
        key: { zh: "饮品偏好（旧）", en: "Drink Pref (Old)" },
        text: { zh: "早期来录音室常点冰香草拿铁", en: "Used to grab iced vanilla lattes at the studio" },
        stamp: "Day 01",
        score: 0.68,
      },
      {
        id: "mem_liams_new",
        layer: "profile",
        minAct: 1,
        key: { zh: "饮品偏好 · 最新", en: "Drink Pref · Active" },
        text: { zh: "最近喜欢微苦热摩卡，听雨写分镜时手里要捧着热的", en: "Switched to warm dark mocha while storyboarding on rainy nights" },
        stamp: "Day 06 · OME",
        score: 0.95,
        replaces: "mem_liams_old",
      },
      {
        id: "mem_liams_loft",
        layer: "episodic",
        minAct: 0,
        key: { zh: "共同经历 · 曼哈顿天际线", en: "Shared Episode · Loft Score" },
        text: { zh: "在曼哈顿阁楼听 Liam 即兴弹配乐，一起画完十二张雨景分镜", en: "Sketched twelve rainy storyboards in his Manhattan loft while he scored live" },
        stamp: "Day 03",
        score: 0.95,
      },
      {
        id: "mem_liams_pitch",
        layer: "proactive",
        minAct: 0,
        triggerAct: 2,
        key: { zh: "未来事件 · 周四晚制片见面", en: "Future Event · Thu Studio Pitch" },
        text: { zh: "周四晚七点给独立片方展示分镜册，需要一段温暖结尾配乐", en: "Pitching her storyboard book Thursday 7 p.m. — wants a warm closing track" },
        triggerMeta: { zh: "调度触发：周四 17:30 (EST)", en: "Trigger: Thu 17:30 (EST)" },
        stamp: "Day 05",
        score: 0.94,
      },
    ],
  };

  // Every character speaks in their NATIVE language (shenyan/guhuai -> zh; julian/liam -> en)
  // AND includes a clean translation subtitle (`sub`) for the opposite UI language!
  const SCRIPTS = {
    "shenyan:linwan": {
      0: {
        sceneNote: { zh: "日常闲聊中，EverOS 静默抽取偏好、情绪锚点与未来事件。", en: "During casual chat, EverOS quietly captures preferences, emotion anchors, and future events." },
        segments: [
          "“窗外起风了，今天别太晚回。对了，你刚刚说 ",
          { text: "一打雷就容易睡不好", memId: "mem_thunder" },
          "，又提到 ",
          { text: "周四早九点有终面", memId: "mem_interview" },
          "——我都记下了。今晚先别喝 ",
          { text: "冰美式", memId: "mem_drink_old" },
          " 熬夜了，好吗？”",
        ],
        sub: { en: "“Wind's picking up. You said storms keep you awake and Thursday's final interview is at 9 a.m. — I've remembered both. Skip the iced Americano tonight, okay?”" },
        propBadge: { zh: "写入 3 条原子记忆 · 尚未冲突", en: "3 atomic memories stored" },
      },
      1: {
        sceneNote: { zh: "玩家告知换季胃寒不喝冰饮，OME Reflection 自动以 deprecated_by 淘汰旧规则。", en: "Player notes autumn stomach sensitivity; OME Reflection deprecates the old iced-coffee preference." },
        segments: [
          "“胃寒就别逞强了。以后我书房里不再备 ",
          { text: "冰美式", memId: "mem_drink_old", deprecated: true },
          "，全换成你现在喜欢的 ",
          { text: "微甜热燕麦拿铁", memId: "mem_drink_new" },
          "。记住这件事，比记住设计图纸重要得多。”",
        ],
        sub: { en: "“Don't push through a cold stomach. No more iced Americano in my studio — only warm oat latte from now on.”" },
        propBadge: { zh: "OME Reflection · 旧偏好已 deprecated_by", en: "OME Reflection · Old pref deprecated" },
      },
      2: {
        sceneNote: { zh: "周四 08:15（终面前 45 分钟），业务调度命中 EverOS 未来事件队列并触发主动关怀。", en: "Thursday 08:15 (T-45m): scheduler fires EverOS future-event memory into an authentic proactive voice note." },
        proactivePush: {
          time: { zh: "周四 08:15 · 主动来信", en: "Thu 08:15 · Proactive Note" },
          title: { zh: "沈砚 · 终面前 45 分钟", en: "Shen Yan · 45m before interview" },
          body: "“刚路过你公司楼下，顺手点了杯热燕麦拿铁放前台。九点的终面别紧张，你上次在天台讲作品集的时候眼睛都在发光。”",
          sub: { en: "“Left a warm oat latte at reception downstairs. Take a breath before 9 a.m. — your eyes lit up when you walked me through your portfolio.”" },
        },
        segments: [
          "“还有四十五分钟就到 ",
          { text: "九点终面", memId: "mem_interview" },
          " 了。我让前台替你温着一杯 ",
          { text: "热燕麦拿铁", memId: "mem_drink_new" },
          "——进门前喝两口暖暖胃，别怕，我在楼下咖啡馆等你出来。”",
        ],
        sub: { en: "“Forty-five minutes until your 9 a.m. interview. There's a warm oat latte at reception — I'll wait at the café downstairs.”" },
        propBadge: { zh: "主动触达已触发 · 命中终面 + 热饮记忆", en: "Proactive push fired · Event + active pref" },
      },
      3: {
        sceneNote: { zh: "第 8 章《雨夜长廊》实机触发：268ms Hybrid 检索玩家林晚专属记忆，动态改写对白与道具。", en: "Chapter 08 Rainy Corridor: 268ms hybrid recall personalizes dialogue and props for Lin Wan." },
        segments: [
          "“听见闷雷我就把窗帘拉严了——记得你 ",
          { text: "一打雷就容易心慌", memId: "mem_thunder" },
          "。给，刚温好的 ",
          { text: "微甜热燕麦拿铁", memId: "mem_drink_new" },
          "，没加冰。对了，今天 ",
          { text: "终面", memId: "mem_interview" },
          " 结束后，要不要再借一次我的黑伞，我送你回去？”",
        ],
        sub: { en: "“I drew the curtains when thunder rolled in — I remember storms make you uneasy. Warm oat latte, no ice. Shall I walk you home under my umbrella?”" },
        propBadge: { zh: "道具：热燕麦拿铁 + 黑伞 · 0 OOC", en: "Props: Warm Oat Latte + Black Umbrella · 0 OOC" },
      },
    },
    "shenyan:sunian": {
      0: {
        sceneNote: { zh: "同一位男主面对玩家 B（苏念），沉淀完全不同的雨夜心境与日程。", en: "Same male lead with Player B (Su Nian) stores a completely different set of habits and plans." },
        segments: [
          "“下雨天别人都急着躲雨，只有你喜欢 ",
          { text: "靠在落地窗边听雨写生", memId: "mem_su_rain" },
          "。对了，你提过 ",
          { text: "周四晚七点画展布展", memId: "mem_su_gallery" },
          "，到时候我带色温计过去帮你调射灯。”",
        ],
        sub: { en: "“Everyone else runs from the rain, while you love sketching by rain-streaked glass. I'll bring my color meter for Thursday's 7 p.m. gallery setup.”" },
        propBadge: { zh: "玩家 B 独立记忆空间 · 0 串线", en: "Player B isolated vault · 0 leaks" },
      },
      1: {
        sceneNote: { zh: "玩家 B 开始控糖，OME Reflection 自动淘汰焦糖玛奇朵，切换为浅烘少冰美式。", en: "Player B cuts sugar; OME Reflection deprecates caramel macchiato in favor of iced Americano." },
        segments: [
          "“在控糖呀？那我把甜的 ",
          { text: "焦糖玛奇朵", memId: "mem_su_drink_old", deprecated: true },
          " 从备忘里划掉了。以后画稿熬夜，给你留 ",
          { text: "浅烘少冰美式", memId: "mem_su_drink_new" },
          "，提神还不腻。”",
        ],
        sub: { en: "“Cutting sugar? Crossing caramel macchiato off my list. Late studio nights get light-roast iced Americano from now on.”" },
        propBadge: { zh: "OME Reflection · 控糖偏好已更新", en: "OME Reflection · Sugar-free pref active" },
      },
      2: {
        sceneNote: { zh: "周四 17:30（布展前 90 分钟），针对玩家 B 的画展节点主动触达。", en: "Thursday 17:30 (T-90m): proactive voice note tuned to Player B's gallery setup." },
        proactivePush: {
          time: { zh: "周四 17:30 · 主动来信", en: "Thu 17:30 · Proactive Note" },
          title: { zh: "沈砚 · 画展布展前 90 分钟", en: "Shen Yan · 90m before gallery setup" },
          body: "“3000K 暖光滤镜和色温计都装包里了，还带了你控糖期喝的少冰美式。七点前我在展厅门口等你。”",
          sub: { en: "“Packed the 3000K warm filters, color meter, and a light-roast iced Americano. Waiting outside the gallery before 7 p.m.”" },
        },
        segments: [
          "“距离 ",
          { text: "七点画展布展", memId: "mem_su_gallery" },
          " 还有个半小时。我带了暖色滤镜，还顺路买了 ",
          { text: "浅烘少冰美式", memId: "mem_su_drink_new" },
          "——别担心灯光太冷，我陪你把每一幅画调到最舒服的亮度。”",
        ],
        sub: { en: "“Ninety minutes before 7 p.m. gallery setup. Brought warm filters and your light-roast iced Americano.”" },
        propBadge: { zh: "主动触达 · 玩家 B 专属画展提醒", en: "Proactive push · Player B gallery trigger" },
      },
      3: {
        sceneNote: { zh: "同为第 8 章《雨夜长廊》，切换玩家 B 后完全变成“开窗听雨写生 + 少冰美式 + 画展布光”支线！", en: "Same Chapter 08 transforms completely for Player B: window sketching, iced Americano, and gallery lighting." },
        segments: [
          "“特意把落地窗留了道缝——知道你最喜欢 ",
          { text: "雨夜听着白噪音画速写", memId: "mem_su_rain" },
          "。画板边放了杯 ",
          { text: "浅烘少冰美式", memId: "mem_su_drink_new" },
          "，不加糖。画完这一页，我们再复盘一遍 ",
          { text: "周四画展", memId: "mem_su_gallery" },
          " 的暖光方案？”",
        ],
        sub: { en: "“Left the tall window cracked — I know you love sketching to midnight rain. Light-roast iced Americano by your easel, zero sugar.”" },
        propBadge: { zh: "道具：少冰美式 + 速写板 · 千人千面", en: "Props: Iced Americano + Sketchpad · Divergent" },
      },
    },
    "guhuai:linwan": {
      0: {
        sceneNote: { zh: "切换男主顾淮（project_id=char_guhuai）：仅写入顾淮视角内的互动，绝不知晓沈砚线秘密。", en: "Switched to Gu Huai (project_id=char_guhuai): strictly isolated from Shen Yan's secrets." },
        segments: [
          "“刚下手术台就在连廊碰见你。上次 ",
          { text: "深夜急诊", memId: "mem_gh_er" },
          " 胃痛还没长记性？别再拿 ",
          { text: "两杯冰咖啡", memId: "mem_gh_drink_old" },
          " 硬扛夜班。明天记得把药按时吃完。”",
        ],
        sub: { en: "“Just out of the OR and ran into you here. Didn't that ER visit teach you anything? Stop running on two iced coffees.”" },
        propBadge: { zh: "角色隔离：不涉及雷雨 / 终面秘密", en: "Isolated: zero leak of Shen Yan secrets" },
      },
      1: {
        sceneNote: { zh: "玩家遵医嘱戒冰饮，顾淮空间独立完成偏好更新，同样淘汰旧习惯。", en: "Gu Huai's isolated vault deprecates the old iced coffee habit independently." },
        segments: [
          "“总算把 ",
          { text: "冰咖啡", memId: "mem_gh_drink_old", deprecated: true },
          " 戒了？很好。值班室常备了 ",
          { text: "温热燕麦饮和姜茶", memId: "mem_gh_drink_new" },
          "，下次路过连廊自己来拿，别客气。”",
        ],
        sub: { en: "“Finally gave up iced coffee? Good. I keep warm oat milk and ginger tea in the on-call lounge for you.”" },
        propBadge: { zh: "OME Reflection · 顾淮独立库已更新", en: "OME Reflection · Gu Huai vault updated" },
      },
      2: {
        sceneNote: { zh: "周四 08:20：顾淮只触发他自己约定的胃药疗程提醒，对沈砚线的“终面”一无所知！", en: "Thursday 08:20: Gu Huai triggers only his own medication check-in — unaware of Shen Yan's interview thread." },
        proactivePush: {
          time: { zh: "周四 08:20 · 主动来信", en: "Thu 08:20 · Proactive Note" },
          title: { zh: "顾淮 · 疗程结束提醒", en: "Gu Huai · Medication Check-in" },
          body: "“今天是胃药最后一天，出门前吃点热早饭。如果上午还有点凉，记得别空腹喝冷的。”",
          sub: { en: "“Last day of your stomach meds. Eat something warm before heading out — no cold drinks on an empty stomach.”" },
        },
        segments: [
          "“今天 ",
          { text: "胃药疗程收尾", memId: "mem_gh_followup" },
          "，记得先吃热的再出门。我刚查完房，顺手给你留了杯 ",
          { text: "温热燕麦饮", memId: "mem_gh_drink_new" },
          "。”",
        ],
        sub: { en: "“Today wraps up your stomach meds. Eat warm before leaving — I saved a warm oat drink after rounds.”" },
        propBadge: { zh: "0 串台验证 · 仅召回顾淮线提醒", en: "0-Leak verified · Gu Huai scope only" },
      },
      3: {
        sceneNote: { zh: "第 8 章《雨夜长廊》顾淮线：完全基于医院连廊羊绒围巾与医嘱记忆展开，绝不提及“怕打雷/终面”。", en: "Chapter 08 with Gu Huai stays strictly grounded in the ER skybridge scarf & health notes — zero cross-talk." },
        segments: [
          "“连廊风大，把上次那条 ",
          { text: "羊绒围巾", memId: "mem_gh_er" },
          " 披好。保温杯里是 ",
          { text: "温热姜茶", memId: "mem_gh_drink_new" },
          "——趁热喝两口，明天 ",
          { text: "复查收尾", memId: "mem_gh_followup" },
          " 别让我再在急诊室抓到你。”",
        ],
        sub: { en: "“Drafty on the skybridge — wrap that cashmere scarf tighter. Warm ginger tea in the thermos. Finish tomorrow's check-in cleanly.”" },
        propBadge: { zh: "严格隔离 · 沈砚 3 条秘密 0 泄露", en: "Strict Isolation · 3 Shen Yan secrets sealed" },
      },
    },
    "guhuai:sunian": {
      0: {
        sceneNote: { zh: "顾淮 × 玩家 B（苏念）：独立记录画稿手腕劳损与晚间偏头痛作息。", en: "Gu Huai x Player B (Su Nian): tracks wrist strain and migraine sleep notes independently." },
        segments: [
          "“又赶画稿到半夜？上次 ",
          { text: "手腕劳损", memId: "mem_ghs_wrist" },
          " 刚缓过来，别再像之前那样 ",
          { text: "熬到凌晨三点", memId: "mem_ghs_old" },
          " 诱发偏头痛。”",
        ],
        sub: { en: "“Sketching past midnight again? Your strained wrist barely recovered — don't slip back into 3 a.m. migraines.”" },
        propBadge: { zh: "顾淮 × 玩家 B 独立空间", en: "Gu Huai x Player B isolated vault" },
      },
      1: {
        sceneNote: { zh: "玩家 B 调整作息并改喝无因花果茶，旧的熬夜画像被标记过时。", en: "Player B improves sleep hygiene; old 3 a.m. routine marked deprecated." },
        segments: [
          "“终于不再 ",
          { text: "凌晨三点才睡", memId: "mem_ghs_old", deprecated: true },
          " 了。今晚值班室泡了 ",
          { text: "无因花果茶", memId: "mem_ghs_new" },
          "，睡前喝不会影响睡眠。”",
        ],
        sub: { en: "“Glad the 3 a.m. schedule is behind you. Brewed decaf herbal tea — safe before midnight.”" },
        propBadge: { zh: "OME Reflection · 作息画像已更新", en: "OME Reflection · Sleep profile updated" },
      },
      2: {
        sceneNote: { zh: "周四 17:45：顾淮针对画框搬运发来手腕保护提醒。", en: "Thursday 17:45: Gu Huai proactively reminds Player B to protect her right wrist." },
        proactivePush: {
          time: { zh: "周四 17:45 · 主动来信", en: "Thu 17:45 · Proactive Note" },
          title: { zh: "顾淮 · 手腕保护提醒", en: "Gu Huai · Wrist Care Reminder" },
          body: "“今晚布展搬重画框记得叫人搭手，右手护具戴稳。回去按我教的手法热敷十分钟。”",
          sub: { en: "“Get help lifting heavy frames tonight and keep your wrist brace on. Warm compress for ten minutes afterward.”" },
        },
        segments: [
          "“别一个人逞强扛画框——",
          { text: "右手护腕", memId: "mem_ghs_check" },
          " 戴好了吗？结束早点回去泡杯 ",
          { text: "无因花果茶", memId: "mem_ghs_new" },
          " 休息。”",
        ],
        sub: { en: "“Don't lift heavy frames solo — is your wrist brace on? Head home early for decaf herbal tea.”" },
        propBadge: { zh: "主动触达 · 护腕医学关怀", en: "Proactive push · Wrist care check-in" },
      },
      3: {
        sceneNote: { zh: "第 8 章《雨夜长廊》顾淮 × 苏念：结合手腕热敷与花果茶，精准区分于玩家 A 且零串台。", en: "Chapter 08 Gu Huai x Su Nian: recalls wrist compress & herbal tea with zero cross-character leaks." },
        segments: [
          "“手伸过来我看看——雨天降温，上次 ",
          { text: "劳损的手腕", memId: "mem_ghs_wrist" },
          " 最怕受凉。给，热的 ",
          { text: "无因花果茶", memId: "mem_ghs_new" },
          "，暖完手我教你把 ",
          { text: "护腕", memId: "mem_ghs_check" },
          " 重新贴好。”",
        ],
        sub: { en: "“Give me your hand — cold rain aggravates a strained wrist. Hold this warm decaf tea, then I'll retape your brace.”" },
        propBadge: { zh: "千人千面 + 零串台双重验证", en: "Divergent + 0-Leak verified" },
      },
    },
    "julian:linwan": {
      0: {
        sceneNote: { zh: "英式角色 Julian（伦敦大提琴家）：以原生伦敦英音沉淀专属于他的关系记忆。", en: "Julian Vance (London cellist) captures memories in his own British English voice & isolated vault." },
        segments: [
          "“Rain across Kensington again. You mentioned ",
          { text: "Bach's Cello Suite", memId: "mem_jul_cello" },
          " helps quiet your mind, and you have ",
          { text: "Thursday's board pitch", memId: "mem_jul_recital" },
          " coming up. Shall I pour ",
          { text: "English Breakfast with two sugars", memId: "mem_jul_tea_old" },
          " while you rehearse?”",
        ],
        sub: { zh: "“肯辛顿又落雨了。你提过听巴赫大提琴组曲能让你静下来，周四还有策展委员会提案。彩排时我先给你泡杯双糖英式早餐茶？”" },
        propBadge: { zh: "英式独立记忆库 · char_julian", en: "British RP Vault · char_julian" },
      },
      1: {
        sceneNote: { zh: "OME Reflection 淘汰浓红茶旧偏好，切换为晚间低因伯爵茶配温牛奶。", en: "OME Reflection deprecates strong breakfast tea in favor of evening decaf Earl Grey with warm milk." },
        segments: [
          "“Not another cup of ",
          { text: "strong breakfast tea", memId: "mem_jul_tea_old", deprecated: true },
          " after dusk, then. I've switched the conservatory kettle to ",
          { text: "decaf Earl Grey with warm milk", memId: "mem_jul_tea_new" },
          " — far gentler on a restless evening.”",
        ],
        sub: { zh: "“那入夜后就不再泡浓早餐茶了。我把温室茶壶换成了低因佛手柑伯爵茶配温牛奶——对焦躁的夜晚温柔得多。”" },
        propBadge: { zh: "OME Reflection · 英式茶饮偏好更新", en: "OME Reflection · Tea pref updated" },
      },
      2: {
        sceneNote: { zh: "周四 08:15（伦敦清晨）：Julian 在策展提案前主动发来英式温柔语音关怀。", en: "Thursday 08:15 GMT: Julian sends a gentle British proactive voice note before her board pitch." },
        proactivePush: {
          time: { zh: "周四 08:15 GMT · 英音来信", en: "Thu 08:15 GMT · Voice Note" },
          title: { zh: "Julian · 提案前 45 分钟", en: "Julian · 45m before your pitch" },
          body: "“Good morning, love. Forty-five minutes until the curatorial board. Breathe as if you're resting on the first bar of Bach — you already know every word by heart.”",
          sub: { zh: "“早安，亲爱的。距离策展委员会提案还有四十五分钟。像停在巴赫第一小节那样深呼吸——你早就胸有成竹了。”" },
        },
        segments: [
          "“Before you walk into ",
          { text: "Thursday's board pitch", memId: "mem_jul_recital" },
          ", take a slow breath. There's ",
          { text: "decaf Earl Grey with warm milk", memId: "mem_jul_tea_new" },
          " waiting in the green room whenever you're done.”",
        ],
        sub: { zh: "“走进周四提案会前先慢慢吸一口气。散场后，休息室里温着你的低因伯爵奶茶等你。”" },
        propBadge: { zh: "英音主动触达 · T-45m 精准唤醒", en: "British Proactive Push · T-45m Fired" },
      },
      3: {
        sceneNote: { zh: "第 8 章《雨夜长廊》Julian 线：伦敦雨窗、伯爵奶茶与巴赫大提琴，零泄露其他男主记忆。", en: "Chapter 08 with Julian: London rain, decaf Earl Grey, and Bach cello — zero cross-character leaks." },
        segments: [
          "“Listen to the rain against the glass — I set aside ",
          { text: "decaf Earl Grey with warm milk", memId: "mem_jul_tea_new" },
          ", just as you prefer now. Now that ",
          { text: "your board pitch", memId: "mem_jul_recital" },
          " is behind you, sit by the window while I play ",
          { text: "Bach's First Suite", memId: "mem_jul_cello" },
          " for you.”",
        ],
        sub: { zh: "“听雨点打在玻璃上——我泡了你现在喜欢的低因伯爵奶茶。周四提案已经结束，坐到窗边来，我为你拉一曲巴赫第一组曲。”" },
        propBadge: { zh: "道具：低因伯爵奶茶 + 大提琴 · 英式治愈", en: "Props: Decaf Earl Grey + Cello · British RP" },
      },
    },
    "julian:sunian": {
      0: {
        sceneNote: { zh: "Julian × 玩家 B（苏念）：记住泰特美术馆水彩明信片与伦敦私人预展。", en: "Julian x Player B (Su Nian): recalls rainy Tate Modern postcards and Thursday's gallery preview." },
        segments: [
          "“Every storm reminds me of ",
          { text: "painting postcards outside Tate Modern", memId: "mem_juls_gallery" },
          ". For ",
          { text: "Thursday's private preview", memId: "mem_juls_opening" },
          ", I've already shortlisted three cello preludes for you.”",
        ],
        sub: { zh: "“每场雨都让我想起我们在泰特美术馆外画水彩明信片的那天。周四私人预展的开场大提琴前奏，我已经挑好三首备选了。”" },
        propBadge: { zh: "玩家 B 伦敦独立空间 · 0 串台", en: "Player B London vault · 0 leaks" },
      },
      1: {
        sceneNote: { zh: "淘汰冷萃果茶旧习惯，更新为伦敦雨季肉桂热红茶。", en: "Deprecates chilled fruit tea in favor of hot spiced Darjeeling for rainy London nights." },
        segments: [
          "“No more ",
          { text: "chilled fruit infusions", memId: "mem_juls_old", deprecated: true },
          " in this damp chill. Warm your fingers round ",
          { text: "hot spiced Darjeeling", memId: "mem_juls_new" },
          " — it suits your hands far better.”",
        ],
        sub: { zh: "“这么潮冷的天气别再喝冷萃果茶了。捧着这杯肉桂热红茶暖暖手指，更适合现在的你。”" },
        propBadge: { zh: "OME Reflection · 伦敦热茶更新", en: "OME Reflection · Spiced tea active" },
      },
      2: {
        sceneNote: { zh: "周四 17:30 GMT：Julian 为玩家 B 的伦敦画廊预展主动发来英音关怀。", en: "Thursday 17:30 GMT: Julian sends a proactive British voice note before her private gallery preview." },
        proactivePush: {
          time: { zh: "周四 17:30 GMT · 英音来信", en: "Thu 17:30 GMT · Voice Note" },
          title: { zh: "Julian · 预展开幕前 90 分钟", en: "Julian · 90m before preview" },
          body: "“The cello is tuned and I've brought a flask of hot spiced Darjeeling for your chilly hands. Tonight's preview is going to be extraordinary.”",
          sub: { zh: "“大提琴已经调好音，我还带了一壶肉桂热红茶替你暖手。今晚的预展一定会非常惊艳。”" },
        },
        segments: [
          "“Ninety minutes before ",
          { text: "your private preview", memId: "mem_juls_opening" },
          ". I've warmed ",
          { text: "spiced Darjeeling", memId: "mem_juls_new" },
          " and packed the score — your brushwork deserves the finest room in London.”",
        ],
        sub: { zh: "“离私人预展还有九十分钟。肉桂热红茶和曲谱都备好了——你的画作配得上伦敦最好的展厅。”" },
        propBadge: { zh: "英音主动触达 · 玩家 B 预展触发", en: "British Push · Player B preview" },
      },
      3: {
        sceneNote: { zh: "第 8 章《雨夜长廊》Julian × 苏念：泰特水彩回忆 + 肉桂红茶 + 预展弦乐，千人千面！", en: "Chapter 08 Julian x Su Nian: Tate watercolour memory + spiced Darjeeling + gallery preview." },
        segments: [
          "“Still smells like wet stone — just like ",
          { text: "our afternoon outside Tate Modern", memId: "mem_juls_gallery" },
          ". Here, ",
          { text: "hot spiced Darjeeling", memId: "mem_juls_new" },
          " for your hands. Let's pick the final piece for ",
          { text: "Thursday's opening", memId: "mem_juls_opening" },
          " together.”",
        ],
        sub: { zh: "“空气里还是湿润的石板味——就像我们在泰特美术馆外躲雨那次。来，拿好肉桂热红茶，我们一起定下周四开幕的终曲。”" },
        propBadge: { zh: "道具：肉桂热红茶 + 水彩明信片 · 千人千面", en: "Props: Spiced Darjeeling + Postcards" },
      },
    },
    "liam:linwan": {
      0: {
        sceneNote: { zh: "美式角色 Liam（纽约电影配乐师）：以温暖治愈气声美音沉淀纽约阁楼记忆。", en: "Liam Brooks (NYC film composer) remembers your late nights in his warm healing American voice." },
        segments: [
          "“Man, this Manhattan rain hits different at midnight. You told me ",
          { text: "that Bill Evans vinyl", memId: "mem_liam_vinyl" },
          " helps you sleep, and your ",
          { text: "Thursday 9 a.m. screening", memId: "mem_liam_demo" },
          " is right around the corner. Easy on the ",
          { text: "cold brew", memId: "mem_liam_old" },
          " tonight, alright?”",
        ],
        sub: { zh: "“曼哈顿午夜的雨总让人心静。你说听 Bill Evans 黑胶能助眠，周四早九点还有短片终审试映。今晚少喝点冷萃冰咖啡，好吗？”" },
        propBadge: { zh: "美式独立记忆库 · char_liam", en: "American Vault · char_liam" },
      },
      1: {
        sceneNote: { zh: "OME Reflection 淘汰十点后冷萃冰咖啡，替换为暖海盐肉桂热可可。", en: "OME Reflection deprecates late-night cold brew in favor of warm sea-salt spiced cocoa." },
        segments: [
          "“Hey, no more ",
          { text: "cold brew", memId: "mem_liam_old", deprecated: true },
          " after ten — deal's a deal. I made ",
          { text: "warm sea-salt spiced cocoa", memId: "mem_liam_new" },
          " instead. Way better for a rainy studio night.”",
        ],
        sub: { zh: "“说好十点后不碰冷萃咖啡的。我煮了暖海盐肉桂热可可——雨夜待在录音室里，这才是最治愈的。”" },
        propBadge: { zh: "OME Reflection · 戒咖啡因偏好更新", en: "OME Reflection · Cocoa pref active" },
      },
      2: {
        sceneNote: { zh: "周四 08:15 EST：Liam 在纽约短片终审试映前 45 分钟发来气声温柔美音语音！", en: "Thursday 08:15 EST: Liam sends a tender, breathy American proactive voice note 45m before screening." },
        proactivePush: {
          time: { zh: "周四 08:15 EST · 美音来信", en: "Thu 08:15 EST · Voice Note" },
          title: { zh: "Liam · 试映前 45 分钟", en: "Liam · 45m before screening" },
          body: "“Hey, you've got forty-five minutes till the screening. Take a slow breath — I saw how much heart you poured into every cut. Warm cocoa's on me right after.”",
          sub: { zh: "“嘿，离试映还有四十五分钟。深吸一口气——我亲眼见过你在每个剪辑点里倾注了多少心血。结束后我请你喝热可可。”" },
        },
        segments: [
          "“Forty-five minutes till ",
          { text: "your 9 a.m. screening", memId: "mem_liam_demo" },
          ". Don't overthink the Q&A — just talk from the heart. I've got ",
          { text: "warm spiced cocoa", memId: "mem_liam_new" },
          " waiting back at the loft when you wrap.”",
        ],
        sub: { zh: "“离九点试映还有四十五分钟。别担心问答环节，顺着心意说就好。结束后阁楼里有热可可等你回来。”" },
        propBadge: { zh: "美音主动触达 · T-45m 精准唤醒", en: "American Push · T-45m Fired" },
      },
      3: {
        sceneNote: { zh: "第 8 章《雨夜长廊》Liam 线：曼哈顿雨窗、海盐热可可与 Bill Evans 黑胶，温暖治愈且零串台。", en: "Chapter 08 with Liam: Manhattan rain, warm sea-salt cocoa, and Bill Evans vinyl — zero leaks." },
        segments: [
          "“Put ",
          { text: "that Bill Evans vinyl", memId: "mem_liam_vinyl" },
          " on as soon as the rain started. Here — ",
          { text: "warm sea-salt spiced cocoa", memId: "mem_liam_new" },
          ", zero caffeine. Now that ",
          { text: "your screening", memId: "mem_liam_demo" },
          " is done, stay here by the window with me for a while?”",
        ],
        sub: { zh: "“一下雨我就放上了你爱的 Bill Evans 黑胶。来，海盐肉桂热可可，无咖啡因。试映都忙完了，靠在窗边再陪我待一会儿好吗？”" },
        propBadge: { zh: "道具：海盐热可可 + 黑胶 · 美式治愈", en: "Props: Spiced Cocoa + Vinyl · Warm US" },
      },
    },
    "liam:sunian": {
      0: {
        sceneNote: { zh: "Liam × 玩家 B（苏念）：记住阁楼即兴配乐画分镜与周四晚片方提案。", en: "Liam x Player B (Su Nian): recalls Manhattan loft storyboarding and Thursday's studio pitch." },
        segments: [
          "“Still can't believe we knocked out ",
          { text: "twelve rainy storyboards", memId: "mem_liams_loft" },
          " while I improvised on the piano. For ",
          { text: "Thursday's studio pitch", memId: "mem_liams_pitch" },
          ", I'm already sketching that warm closing melody.”",
        ],
        sub: { zh: "“现在想起来还是很奇妙，我即兴弹琴、你一口气画完十二张雨景分镜。周四给片方的温暖结尾配乐，我已经在写草稿了。”" },
        propBadge: { zh: "玩家 B 纽约独立空间 · 0 串台", en: "Player B NYC vault · 0 leaks" },
      },
      1: {
        sceneNote: { zh: "OME Reflection 淘汰冰香草拿铁，切换为微苦热摩卡。", en: "Deprecates iced vanilla latte in favor of warm dark mocha for rainy storyboarding." },
        segments: [
          "“Ditching the ",
          { text: "iced vanilla latte", memId: "mem_liams_old", deprecated: true },
          " tonight. Made you a ",
          { text: "warm dark mocha", memId: "mem_liams_new" },
          " instead — keeps your hands warm while you draw.”",
        ],
        sub: { zh: "“今晚不喝冰香草拿铁了。给你换成了微苦热摩卡——画分镜时捧在手里刚好暖手。”" },
        propBadge: { zh: "OME Reflection · 热摩卡偏好更新", en: "OME Reflection · Warm mocha active" },
      },
      2: {
        sceneNote: { zh: "周四 17:30 EST：Liam 为玩家 B 的分镜提案发来专属暖心美音语音。", en: "Thursday 17:30 EST: Liam sends a tailored warm American voice note before her storyboard pitch." },
        proactivePush: {
          time: { zh: "周四 17:30 EST · 美音来信", en: "Thu 17:30 EST · Voice Note" },
          title: { zh: "Liam · 制片提案前 90 分钟", en: "Liam · 90m before studio pitch" },
          body: "“Just bounced the final warm piano ending for your storyboard reel — dropped it in your inbox. Grab a dark mocha and knock them out tonight.”",
          sub: { zh: "“刚把分镜册的温暖钢琴尾声混完发到你邮箱了。带杯热摩卡，今晚惊艳全场吧。”" },
        },
        segments: [
          "“Just exported the closing track for ",
          { text: "your 7 p.m. studio pitch", memId: "mem_liams_pitch" },
          ". Swing by the loft for a ",
          { text: "warm dark mocha", memId: "mem_liams_new" },
          " first — your frames look unreal against this score.”",
        ],
        sub: { zh: "“七点片方提案的结尾配乐刚导出好。先绕回阁楼拿杯微苦热摩卡——你的分镜配这段旋律太绝了。”" },
        propBadge: { zh: "美音主动触达 · 玩家 B 分镜触发", en: "American Push · Player B pitch" },
      },
      3: {
        sceneNote: { zh: "第 8 章《雨夜长廊》Liam × 苏念：热摩卡 + 十二张雨景分镜 + 片方配乐，千人千面！", en: "Chapter 08 Liam x Su Nian: warm dark mocha + rainy storyboards + studio closing score." },
        segments: [
          "“Rain against the loft glass always takes me back to ",
          { text: "those twelve storyboards", memId: "mem_liams_loft" },
          ". Grab your ",
          { text: "warm dark mocha", memId: "mem_liams_new" },
          " — let's listen to the ",
          { text: "closing track", memId: "mem_liams_pitch" },
          " one more time before tomorrow.”",
        ],
        sub: { zh: "“雨打在阁楼玻璃上，总让我回到我们一起画十二张分镜的那晚。拿着你的微苦热摩卡，我们把结尾配乐再听一遍吧。”" },
        propBadge: { zh: "道具：热摩卡 + 分镜册 · 千人千面", en: "Props: Warm Mocha + Storyboards" },
      },
    },
  };

  function getScopedMemories(charId, playerId, actId, customList = []) {
    const key = `${charId}:${playerId}`;
    const base = BASE_MEMORIES[key] || [];
    const visible = base
      .filter((m) => actId >= m.minAct)
      .map((m) => ({
        ...m,
        isDeprecated: typeof m.deprecatedFromAct === "number" && actId >= m.deprecatedFromAct,
        isTriggered: m.layer === "proactive" && typeof m.triggerAct === "number" && actId >= m.triggerAct,
      }));
    const extras = customList
      .filter((m) => m.charId === charId && m.playerId === playerId)
      .map((m) => ({ ...m, isDeprecated: false, isLive: true }));
    return [...visible, ...extras];
  }

  function extractLiveMemory(text, charId, playerId, lang = "zh") {
    const raw = String(text || "").trim();
    if (!raw) return null;
    const isFuture = /(明天|后天|下周|周五|周六|周日|周一|周二|周三|周四|下个月|出差|考试|面试|生日|演唱会|航班|tomorrow|next week|friday|monday|tuesday|flight|exam|birthday|trip)/i.test(raw);
    const isPref = /(不爱吃|过敏|改喝|喜欢|讨厌|不喝|忌口|偏好|allergic|hate|love|prefer|switched to|no longer)/i.test(raw);
    const layer = isFuture ? "proactive" : isPref ? "profile" : "episodic";
    const id = "mem_live_" + Date.now().toString(36) + "_" + Math.floor(Math.random() * 999);
    const key = layer === "proactive"
      ? { zh: "实时未来事件 · LIVE", en: "Live Future Event" }
      : layer === "profile"
        ? { zh: "实时偏好画像 · LIVE", en: "Live Preference" }
        : { zh: "实时共同经历 · LIVE", en: "Live Episode" };
    return {
      id,
      charId,
      playerId,
      layer,
      minAct: 0,
      key,
      text: { zh: raw, en: raw },
      triggerMeta: layer === "proactive"
        ? { zh: "已加入主动触达队列 · 自动定时唤醒", en: "Queued in Proactive Scheduler" }
        : undefined,
      stamp: "LIVE · NOW",
      score: 0.99,
      isLive: true,
      isTriggered: false,
      lang,
    };
  }

  function buildSceneView(charId, playerId, actId, customList = []) {
    const character = CHARACTERS[charId] || CHARACTERS.shenyan;
    const player = PLAYERS[playerId] || PLAYERS.linwan;
    const act = ACTS[actId] || ACTS[3];
    const key = `${character.id}:${player.id}`;
    const script = SCRIPTS[key][act.id];
    const memories = getScopedMemories(character.id, player.id, act.id, customList);
    const liveExtras = memories.filter((m) => m.isLive);

    const segments = [...script.segments];
    if (liveExtras.length > 0) {
      const latest = liveExtras[liveExtras.length - 1];
      const snippet = latest.text.zh.length > 28 ? latest.text.zh.slice(0, 28) + "…" : latest.text.zh;
      if (character.nativeLang === "zh") {
        segments.push(" ……对了，你刚跟我说的「", { text: snippet, memId: latest.id }, "」，我已经认真记在心里了。");
      } else if (character.id === "julian") {
        segments.push(" …And what you just told me — “", { text: snippet, memId: latest.id }, "” — I'll keep that close.");
      } else {
        segments.push(" …Oh, and “", { text: snippet, memId: latest.id }, "” — got it locked in, won't forget.");
      }
    }

    return {
      character,
      player,
      act,
      script: { ...script, segments },
      memories,
      activeMemories: memories.filter((m) => !m.isDeprecated),
      deprecatedMemories: memories.filter((m) => m.isDeprecated),
      latencyMs: character.latencyMs,
    };
  }

  function buildRagComparison(charId, playerId) {
    const char = CHARACTERS[charId] || CHARACTERS.shenyan;
    const isLin = playerId === "linwan";
    const everosQuotes = {
      shenyan: isLin
        ? { zh: "“听见闷雷我就把窗帘拉严了。给，微甜热燕麦拿铁，没加冰。终面结束了，再借一次我的黑伞吧？”", en: "“Drew the curtains when thunder rolled in. Warm oat latte, no ice. Let me walk you home under my umbrella.”" }
        : { zh: "“落地窗留了道缝给你听雨写生。画板边是浅烘少冰美式，不加糖。画完我们再复盘周四画展的暖光？”", en: "“Left the window cracked for rainy sketching. Light-roast iced Americano, zero sugar.”" },
      guhuai: { zh: "“连廊风大，把上次那条羊绒围巾披好。保温杯里是温热姜茶，明天复查收尾别让我再在急诊室抓到你。”", en: "“Wrap that cashmere scarf tighter. Warm ginger tea in the thermos — finish tomorrow's check-in cleanly.”" },
      julian: { zh: "“Listen to the rain — I poured decaf Earl Grey with warm milk, just as you prefer now. Sit by the window while I play Bach.”", en: "“Listen to the rain — I poured decaf Earl Grey with warm milk, just as you prefer now. Sit by the window while I play Bach.”" },
      liam: { zh: "“Put that Bill Evans vinyl on as soon as the rain started. Warm sea-salt spiced cocoa, zero caffeine — stay by the window with me?”", en: "“Put that Bill Evans vinyl on as soon as the rain started. Warm sea-salt spiced cocoa, zero caffeine — stay by the window with me?”" },
    };

    return {
      question: {
        zh: `第 8 章雨夜重逢（${char.name.zh}线）：需在 300ms 内召回当前玩家的最新偏好与共同经历，且严禁泄露其余 3 位男主的记忆`,
        en: `Chapter 08 Rainy Reunion (${char.name.en}): recall active player preferences & shared episodes in <300ms with zero leak from the other 3 leads`,
      },
      naive: {
        badge: { zh: "无记忆 / 纯长上下文", en: "Stateless / Short Window" },
        verdict: { zh: "千篇一律模板台词 · 零情感延续", en: "Generic template · Zero continuity" },
        quote: {
          zh: "“外面下雨了，注意别着凉。工作再忙也要记得休息。”（所有玩家、所有男主看到完全一样的套话）",
          en: "“It's raining outside, stay warm and remember to rest.” (Identical canned text for every player)",
        },
        issues: {
          zh: ["忘记玩家专属恐惧、喜好与共同经历", "忘记周四关键节点，无法触发有温度的主动触达"],
          en: ["Forgets personal anchors and shared episodes", "Misses Thursday milestones — zero proactive care"],
        },
      },
      rag: {
        badge: { zh: "普通向量库 RAG", en: "Plain Vector RAG" },
        verdict: { zh: "旧偏好翻车 + 四男主记忆串台 (OOC)", en: "Stale preference clash + 4-lead leak (OOC)" },
        quote: {
          zh: "“给你买了最爱的冰美式！听说你昨晚在急诊室遇到顾淮，还在伦敦听了 Julian 拉大提琴？”（把过时冰饮和别家男主的记忆全串进来了！）",
          en: "“Grabbed your iced Americano! Heard you saw Gu Huai at the ER and listened to Julian's cello in London?” (Stale drink + 3-character leak!)",
        },
        issues: {
          zh: ["Top-K 向量召回同时拉出 Day 01 旧偏好与 Day 06 新偏好导致 OOC", "缺乏按角色 project_id 隔离，四位男主共用库直接串戏"],
          en: ["Top-K vector search pulls stale Day 01 & active Day 06 preferences together", "No per-character project_id boundary — 4 leads leak each other's secrets"],
        },
      },
      everos: {
        badge: { zh: "EverOS Relationship Memory", en: "EverOS Relationship Memory" },
        verdict: { zh: `${char.latencyMs}ms 精准召回 · 0 串台 · 自动淘汰旧习惯`, en: `${char.latencyMs}ms scoped recall · 0 leaks · Stale prefs filtered` },
        quote: everosQuotes[char.id] || everosQuotes.shenyan,
        wins: {
          zh: [
            "OME Reflection 自动标记 deprecated_by，彻底屏蔽旧偏好",
            "app_id + project_id(4 位男主独立库) + user_id(玩家) 物理隔离，0 串台",
            "未来事件抽取 + 情绪标签，驱动专属声线 T-45m 主动语音触达",
          ],
          en: [
            "OME Reflection filters stale preferences automatically via deprecated_by",
            "Strict app_id + project_id(4 leads) + user_id(player) isolation — 0 leaks",
            "Future-event & emotion extraction drives T-45m voiced proactive check-ins",
          ],
        },
      },
    };
  }

  function buildEverosPayloads(charId, playerId, actId, customList = [], lang = "zh") {
    const view = buildSceneView(charId, playerId, actId, customList);
    const { character, player, act, activeMemories, deprecatedMemories } = view;
    const latestActive = activeMemories[activeMemories.length - 1] || view.memories[0];
    const query = lang === "en"
      ? `Chapter 08 rainy corridor: recall ${player.name.en}'s active drink preference, emotional anchors, and schedule with ${character.name.en}`
      : `第 8 章雨夜长廊：召回${player.name.zh}的最新饮品偏好、情绪锚点与近期重要日程（仅限${character.name.zh}角色线）`;

    return {
      add: {
        endpoint: "POST /api/v2/memory/add",
        status_code: 200,
        request: {
          session_id: `${character.projectId}_${player.userId}_act${act.id + 1}`,
          app_id: APP_ID,
          project_id: character.projectId,
          messages: [
            {
              sender_id: player.userId,
              sender_name: player.name[lang],
              role: "user",
              content: latestActive ? latestActive.text[lang] : "",
            },
          ],
        },
        response: { status: "ok", data: { status: "accumulated", count: 1 } },
      },
      flush: {
        endpoint: "POST /api/v2/memory/flush",
        status_code: 200,
        request: {
          session_id: `${character.projectId}_${player.userId}_act${act.id + 1}`,
          app_id: APP_ID,
          project_id: character.projectId,
        },
        response: {
          status: "ok",
          data: {
            status: "extracted",
            ome_reflection: deprecatedMemories.length
              ? {
                  deprecated_ids: deprecatedMemories.map((m) => m.id),
                  superseded_by: deprecatedMemories[0].deprecatedBy,
                }
              : { deprecated_ids: [], status: "clean" },
          },
        },
      },
      search: {
        endpoint: "POST /api/v2/memory/search",
        status_code: 200,
        latency_ms: view.latencyMs,
        request: {
          app_id: APP_ID,
          project_id: character.projectId,
          user_id: player.userId,
          query,
          method: "hybrid",
          top_k: 4,
          include_profile: true,
        },
        response: {
          status: "ok",
          data: {
            filtered_deprecated: deprecatedMemories.length,
            cross_character_leaks: 0,
            episodes: activeMemories.map((m) => ({
              id: m.id,
              user_id: player.userId,
              project_id: character.projectId,
              layer: m.layer,
              subject: m.key[lang],
              summary: m.text[lang],
              score: m.score,
            })),
          },
        },
      },
    };
  }

  return {
    APP_ID,
    ACTS,
    CHARACTERS,
    PLAYERS,
    ASSET_VER,
    LIVE_IDLE_VIDEOS,
    getVoiceClipUrl,
    getIdleVideoUrl,
    hasIdleVideo,
    getScopedMemories,
    extractLiveMemory,
    buildSceneView,
    buildRagComparison,
    buildEverosPayloads,
  };
});
