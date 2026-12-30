"use strict";

// Rain on the window. Foreground beads slide in short runs, leaving thin wet
// tracks behind. The softer airborne rain beyond the glass moves independently.
(function (root) {
  const tints = {
    warm: "#ffdcaa",
    cool: "#bcdfff",
    british: "#ffdda7",
    amber: "#ffc394",
  };

  // Small pre-painted lenses: dark upper rim, bright reflected skyline below
  // and a pinpoint of specular light. Reused at different depths and scales.
  function lens(color) {
    const tile = document.createElement("canvas");
    tile.width = tile.height = 48;
    const g = tile.getContext("2d");
    g.translate(24, 24);
    const body = g.createLinearGradient(0, -19, 0, 20);
    body.addColorStop(0, "#06111ddd");
    body.addColorStop(0.36, "#09142288");
    body.addColorStop(0.56, "#11253833");
    body.addColorStop(0.85, color + "e8");
    body.addColorStop(1, "#e4f6ff88");
    g.fillStyle = body;
    g.beginPath();
    g.arc(0, 0, 20, 0, 2 * Math.PI);
    g.fill();
    g.strokeStyle = "#07172980";
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = "#fffff8";
    g.beginPath();
    g.ellipse(-8, -10, 6, 3, -0.52, 0, 2 * Math.PI);
    g.fill();
    return tile;
  }

  root.initRainCanvas = function (canvas) {
    const ctx = canvas?.getContext("2d");
    if (!ctx) return { setAccent() {}, setSpeakingLevel() {}, stop() {} };
    const reduced = root.matchMedia("(prefers-reduced-motion: reduce)");
    const blue = lens("#d5eeff");
    let accent = "warm",
      gold = lens(tints.warm),
      voice = 0;
    let width, height, band, scale, sky, beads, runs, rain;
    let raf,
      last = 0,
      time = 0,
      stopped = false;
    const random = (min, max) => min + Math.random() * (max - min);
    const between = (x) => Math.max(0, Math.min(1, x));

    // Narrow the strips as the portrait crops in on a phone. Leave extra
    // space near the face on the left and the companion animal on the right.
    function edgeX() {
      const x = random(0, band);
      return Math.random() < 0.58 ? width - x : x;
    }
    function edgeWeight(x, y) {
      const side = x < width / 2;
      const dist = side ? x : width - x;
      const crop = between((1.1 - width / height) / 0.64);
      const guard = between(1.8 - Math.abs(y / height - (side ? 0.24 : 0.56)) * 5);
      return between((1 - dist / band - crop * guard * 0.74) * 3.6);
    }

    function bead() {
      return {
        x: edgeX(),
        y: random(0, height),
        r: (0.66 + Math.random() ** 3 * 2.24) * scale,
        alpha: random(0.22, 0.67),
        warm: Math.random() < 0.28,
        age: 1,
      };
    }
    function run(initial) {
      const drop = bead();
      drop.r = random(1.65, 3.45) * scale;
      drop.y = initial ? drop.y : random(-12, height * 0.66);
      drop.age = initial ? 1 : 0;
      drop.speed = random(30, 99) * scale;
      drop.phase = random(0, 6.28);
      drop.trail = [];
      return drop;
    }
    function layout() {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(root.devicePixelRatio || 1, 2, 2000 / Math.max(1, rect.width));
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.lineCap = "round";
      band = width * (0.19 + 0.12 * between((width / height - 0.5) / 1.2));
      scale = Math.max(0.78, Math.min(1.3, height / 860));
      const area = Math.min(1.6, (band * height) / 350000);
      beads = Array.from({ length: 52 + 268 * area }, bead);
      runs = Array.from({ length: 3 + 8 * area }, () => run(true));
      rain = Array.from({ length: 14 + 52 * area }, () => ({
        x: edgeX(),
        y: random(0, height),
        speed: random(185, 560),
        alpha: random(0.045, 0.21),
      }));
      sky = ctx.createLinearGradient(width - band, 0, width, 0);
      sky.addColorStop(0, "rgba(135,195,255,0)");
      sky.addColorStop(1, "rgb(135,195,255)");
      paint(0);
    }

    function drawDrop(d, stretch) {
      const opacity = edgeWeight(d.x, d.y) * d.age * d.alpha;
      if (!opacity) return;
      const ry = d.r * stretch;
      ctx.globalAlpha = opacity * (1 + voice * 0.16);
      ctx.drawImage(d.warm ? gold : blue, d.x - d.r, d.y - ry, 2 * d.r, 2 * ry);
    }

    function paint(dt) {
      time += dt;
      ctx.clearRect(0, 0, width, height);
      // A distant change of light through clouds, kept well below a flash.
      ctx.globalAlpha = 0.028 + 0.068 * Math.pow((1 + Math.sin(0.54 * time)) / 2, 14);
      ctx.fillStyle = sky;
      ctx.fillRect(width - band, 0, band, height);
      ctx.strokeStyle = "#d7eaff";
      ctx.lineWidth = 0.84 * scale;
      for (const d of rain) {
        d.y += d.speed * dt;
        d.x -= d.speed * dt * 0.078;
        if (d.y > height || d.x < 0) {
          d.y = -36;
          d.x = edgeX();
        }
        const len = d.speed * 0.056;
        ctx.globalAlpha = d.alpha * edgeWeight(d.x, d.y);
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 0.078 * len, d.y + len);
        ctx.stroke();
      }
      for (const b of beads) {
        b.age = Math.min(1, b.age + dt * 0.42);
        drawDrop(b, 1.14);
      }

      for (const d of runs) {
        const speed = d.speed * (0.04 + Math.pow(0.5 + 0.5 * Math.sin(2.14 * time + d.phase), 2) * 1.9);
        const oldY = d.y;
        d.age = Math.min(1, d.age + dt * 0.94);
        d.y += speed * dt;
        d.x += Math.sin(d.y * 0.082 + d.phase) * speed * dt * 0.09;
        if (d.y > height + 70) {
          Object.assign(d, run(false));
          continue;
        }
        for (const b of beads) {
          if (b.y < oldY || b.y > d.y || Math.abs(b.x - d.x) > d.r + b.r) continue;
          d.r = Math.min(4.3 * scale, Math.cbrt(d.r ** 3 + b.r ** 3));
          Object.assign(b, bead(), { age: 0 });
        }
        const points = d.trail;
        if (!points.length || d.y - points[points.length - 1].y >= 2) {
          points.push({ x: d.x, y: d.y, t: time });
        }
        while (points.length && time - points[0].t > 1.18) points.shift();
        ctx.lineWidth = d.r * 0.5;
        for (let i = 1; i < points.length; i++) {
          const a = points[i - 1],
            b = points[i];
          ctx.globalAlpha = edgeWeight(a.x, a.y) * (0.14 - (time - a.t) * 0.115) * d.age;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        drawDrop(d, 1.18 + speed / 270);
      }
      ctx.globalAlpha = 1;
    }

    function tick(now) {
      if (now - last >= 32) {
        paint(last ? Math.min(0.075, (now - last) / 1000) : 0);
        last = now;
      }
      raf = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(raf);
      last = 0;
      if (!stopped && !reduced.matches && !document.hidden) raf = requestAnimationFrame(tick);
    }
    const observer = new ResizeObserver(layout);
    observer.observe(canvas);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    layout();
    sync();
    return {
      setAccent(next) {
        const key = tints[next] ? next : "warm";
        if (accent === key || stopped) return;
        accent = key;
        gold = lens(tints[accent]);
        if (reduced.matches) paint(0);
      },
      setSpeakingLevel(level) {
        voice = between(Number(level) || 0);
      },
      stop() {
        stopped = true;
        cancelAnimationFrame(raf);
        observer.disconnect();
        reduced.removeEventListener("change", sync);
        document.removeEventListener("visibilitychange", sync);
      },
    };
  };
})(window);
