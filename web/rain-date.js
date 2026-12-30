"use strict";

// Rain Date is a browser-local story for Shen Yan and Lin Wan, separate from the EverOS API demo.
(function () {
  const KEY = "rainDate.shenyan.linwan.v1";
  const INTERVAL = 15 * 60 * 1000;
  const COOLDOWN = 6 * 60 * 60 * 1000;
  const PROMISES = ["窗边暗号", "团子的拥抱", "平安信号"];

  function available(state) {
    return state.lang === "zh" && state.charId === "shenyan" && state.playerId === "linwan";
  }

  // WMO codes from https://open-meteo.com/en/docs. Snow alone is not rain.
  function classify(current) {
    const code = current?.weather_code;
    if (!Number.isInteger(code)) throw new Error("Missing weather code");
    if ([95, 96, 99].includes(code)) return "storm";
    if (current.rain > 0 || current.showers > 0 ||
        [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "rain";
    return "dry";
  }

  function shouldGreet(kind, data, now) {
    return kind !== "dry" && (!data.last || now - data.last >= COOLDOWN ||
      (kind === "storm" && !data.storm));
  }

  function validCity(city) {
    return typeof city?.name === "string" && Number.isFinite(city.latitude) &&
      Number.isFinite(city.longitude) && Math.abs(city.latitude) <= 90 && Math.abs(city.longitude) <= 180;
  }

  function mount(state, pat, closeOtherPanels, hidePast) {
    const button = document.getElementById("toggleRainBtn");
    const box = document.getElementById("rainDate");
    const line = document.getElementById("rainLine");
    const choices = document.getElementById("rainChoices");
    const search = document.getElementById("rainSearch");
    const input = search.querySelector("input");
    const warning = document.getElementById("rainStorageWarning");
    let trial = false;
    let inStory = false;
    let pending;
    let data = read();

    function read() {
      try {
        const saved = JSON.parse(localStorage.getItem(KEY)) || {};
        return {
          city: validCity(saved.city) ? saved.city : null,
          album: PROMISES.filter((name) => saved.album?.includes(name)),
          promise: PROMISES.includes(saved.promise) ? saved.promise : null,
          last: Number.isFinite(saved.last) ? saved.last : 0,
          storm: saved.storm === true,
        };
      } catch {
        warning.hidden = false;
        return { album: [] };
      }
    }

    function save() {
      try {
        localStorage.setItem(KEY, JSON.stringify(data));
      } catch {
        warning.hidden = false;
      }
    }

    function cancel() {
      pending?.abort();
      pending = null;
    }

    function setLight(mood) {
      document.body.dataset.rainMood = mood;
    }

    function close() {
      setLight("");
      cancel();
      if (box.contains(document.activeElement)) button.focus({ preventScroll: true });
      box.hidden = true;
      button.setAttribute("aria-expanded", "false");
    }

    function scene(text, title = trial ? "沈砚 · 雷雨试演" : "沈砚 · 雨约") {
      cancel();
      box.hidden = false;
      box.classList.toggle("in-story", inStory);
      if (inStory) title = title.replace(/^沈砚 · /,"");
      hidePast();
      box.scrollTop = 0;
      button.setAttribute("aria-expanded", "true");
      document.getElementById("rainTitle").textContent = title;
      line.textContent = text;
      choices.replaceChildren();
      search.hidden = true;
    }

    function choice(label, action) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.onclick = action;
      choices.append(b);
    }

    function finish(name, text) {
      if (!trial) {
        data.promise = name;
        if (!data.album.includes(name)) data.album.push(name);
        save();
      }
      scene(text + (trial ? "\n雨约试演 · 未写入收藏" : "\n已收藏 · " + name));
      choice("好，晚安", close);
      choice("看雨约", () => menu());
    }

    function cuddle() {
      setLight("home");
      pat();
      finish("团子的拥抱", "它把爪子搭在你手上了。下次下雨，我还抱它来陪你。");
    }

    function game() {
      setLight("home");
      const signs = ["窗", "灯", "爪"];
      const sequence = Array.from({ length: 4 }, () => signs[Math.floor(Math.random() * signs.length)]);
      scene("团子在窗边踩了一串暗号。记住顺序，等它藏起来再敲给我听。\n\n" + sequence.join("　"));
      choice("记住了", () => {
        let index = 0;
        scene("轮到你了。");
        for (const sign of signs) {
          choice(sign, () => {
            if (sequence[index] !== sign) {
              scene("差一点。团子竖起耳朵，等着你再试一次呢。");
              choice("再试一次", game);
              choice("抱抱团子就好", cuddle);
            } else if (++index === sequence.length) {
              pat();
              finish("窗边暗号", "答对了。下次再下雨，我就让团子来找你对暗号。");
            } else {
              line.textContent = sequence.slice(0, index).join("　") + "　…";
            }
          });
        }
      });
    }

    function home() {
      setLight("home");
      scene("那我就放心了。你听，团子在挠窗呢。");
      choice("和团子对暗号", game);
      choice("让我抱抱它", cuddle);
    }

    function start(kind, isTrial) {
      inStory = true;
      trial = isTrial;
      const memory = data.promise;
      const storm = kind === "storm";
      const greeting = storm ? "我记得你一打雷就容易心慌。" : "你那边下雨了。";
      const recall = memory ? "上次的「" + memory + "」，我还记着。" : "";
      scene(greeting + recall + "你到家了吗？",
        trial ? "沈砚 · 雷雨试演" : "沈砚 · " + data.city.name + (storm ? " · 雷暴" : " · 下雨"));
      if (memory === "窗边暗号") choice("在家，来对暗号", game);
      if (memory === "团子的拥抱") choice("在家，团子呢？", cuddle);
      if (memory === "平安信号") choice("到啦", () => finish(memory, "收到我们的平安信号。今晚我也能放心了。"));
      choice("到家了", home);
      choice("还在路上", away);
      choice("今晚想静一静", close);
    }
    function away() {
      setLight("road");
      scene("那先收起手机，慢慢走。到家了，跟我说一声。");
      choice("我到家啦", home);
      choice("下次也等我报平安", () => finish("平安信号", "好，以后雨天，我们就用一句「到啦」报平安。"));
    }

    function menu(status = "") {
      setLight("");
      inStory = false;
      trial = false;
      const summary = data.city ? "已开启 · " + data.city.name : "哪座城市下雨时，想收到我的问候？";
      const album = "雨夜收藏 " + data.album.length + "/3　" + data.album.join(" · ");
      scene([summary, status, album].filter(Boolean).join("\n"), "沈砚 × 林晚");
      choice("试演雷雨夜", () => start("storm", true));
      if (data.city) {
        choice("查当前天气", () => check(true));
        choice("关闭天气关怀", () => {
          data = { album: data.album, promise: data.promise };
          save();
          menu("已移除城市，保留雨夜收藏。");
        });
      }
      search.hidden = false;
    }

    // Only one request owns the current panel. Discard late responses after any scene change.
    async function request(url, onResult, onError) {
      cancel();
      const controller = new AbortController();
      pending = controller;
      const timer = setTimeout(() => controller.abort(), 10000);
      try {
        const response = await fetch(url, { signal: controller.signal, cache: "no-store", referrerPolicy: "no-referrer" });
        if (!response.ok) throw new Error("Weather service unavailable");
        const result = await response.json();
        if (pending === controller) onResult(result);
      } catch {
        if (pending === controller) onError();
      } finally {
        clearTimeout(timer);
        if (pending === controller) pending = null;
      }
    }

    function idle() {
      return available(state) && !document.hidden && box.hidden && !state.showStory &&
        !state.showMemory && !state.replayTimer && document.getElementById("past").hidden && !document.body.matches(".still,.voicing") && !document.querySelector("dialog[open]");
    }

    function check(manual = false) {
      if (!data.city || !available(state) || (!manual && (pending || !idle()))) return;
      if (manual) menu("正在查天气…");
      const { latitude, longitude } = data.city;
      const params = new URLSearchParams({ latitude, longitude, current: "weather_code,rain,showers" });
      request("https://api.open-meteo.com/v1/forecast?" + params, ({ current }) => {
        if (!manual && !idle()) return;
        const kind = classify(current);
        if (kind === "dry") {
          if (manual) menu("现在没有下雨。");
          return;
        }
        const now = Date.now();
        if (!manual && !shouldGreet(kind, data, now)) return;
        data.last = now;
        data.storm = kind === "storm";
        save();
        start(kind, false);
      }, () => {
        if (manual) menu("暂时查不到天气，请稍后重试。");
      });
    }

    search.onsubmit = (event) => {
      event.preventDefault();
      const name = input.value.trim();
      if (!name) return;
      scene("正在搜索城市…");
      const params = new URLSearchParams({ name, language: "zh", count: 4 });
      request("https://geocoding-api.open-meteo.com/v1/search?" + params, ({ results }) => {
        const cities = results?.filter(validCity);
        if (!cities?.length) return menu("未找到城市，请换个名称。");
        scene("选择城市并开启天气关怀。页面可见时每 15 分钟检查一次。");
        for (const { name, admin1, country, latitude, longitude } of cities) {
          choice([...new Set([name, admin1, country].filter(Boolean))].join(" · "), () => {
            data.city = { name, latitude, longitude };
            data.last = 0;
            save();
            input.value = "";
            check(true);
          });
        }
        choice("返回", () => menu());
      }, () => menu("搜索失败，请稍后再试。"));
    };

    function open() {
      if (!available(state)) return;
      closeOtherPanels();
      menu();
    }

    function sync() {
      const wasHidden = button.hidden;
      button.hidden = !available(state);
      if (button.hidden || state.showStory || state.showMemory) close();
      else if (wasHidden) check();
    }

    button.onclick = () => box.hidden || inStory ? open() : close();
    box.querySelector(".rain-close").onclick = close;
    window.addEventListener("storage", (event) => {
      if (event.key !== KEY && event.key !== null) return;
      close();
      data = read();
    });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) check();
    });
    setInterval(() => check(), INTERVAL);
    // The evergreen opening is playable without sending a city or overwriting a real promise.
    function answer(atHome) {
      if (!available(state)) return;
      inStory = true;
      trial = true;
      if (atHome) home();
      else away();
    }
    return { sync, close, open, answer };
  }

  if (typeof module === "object" && module.exports) module.exports = { classify, shouldGreet, available };
  else window.RainDate = { mount };
})();
