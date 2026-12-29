"use strict";

// Subtle atmospheric midnight rain-streaked glass + bespoke city bokeh overlay per character.
// Respects prefers-reduced-motion cleanly and stays feather-light at 60fps.
(function (root) {
  const PALETTES = {
    warm: { a: "230, 200, 160", b: "164, 188, 224", streak: "238, 222, 198" },
    cool: { a: "168, 194, 226", b: "220, 232, 248", streak: "196, 218, 245" },
    british: { a: "223, 193, 146", b: "144, 186, 178", streak: "224, 214, 194" },
    amber: { a: "235, 178, 134", b: "214, 152, 168", streak: "242, 212, 186" },
  };

  function initRainCanvas(canvas) {
    if (!canvas) return { setAccent() {}, stop() {} };
    const ctx = canvas.getContext("2d");
    if (!ctx) return { setAccent() {}, stop() {} };

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let accent = "warm";
    let w = 0, h = 0, dpr = 1, raf = 0;

    const drops = Array.from({ length: 42 }, (_, i) => ({
      x: (i * 0.0731 + 0.04) % 1,
      y: (i * 0.193 + 0.1) % 1,
      len: 18 + (i % 5) * 9,
      speed: 0.14 + (i % 7) * 0.035,
      alpha: 0.06 + (i % 4) * 0.035,
    }));

    const bokeh = Array.from({ length: 12 }, (_, i) => ({
      x: (i * 0.117 + 0.06) % 1,
      y: 0.08 + ((i * 0.17) % 0.56),
      r: 18 + (i % 4) * 14,
      phase: i * 0.9,
      primary: i % 3 !== 0,
    }));

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, Math.round(rect.width * dpr));
      h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    }

    function draw(now) {
      if (!w || !h) resize();
      ctx.clearRect(0, 0, w, h);
      const t = now * 0.001;
      const pal = PALETTES[accent] || PALETTES.warm;

      // Soft nocturnal rain bokeh orbs
      for (const b of bokeh) {
        const pulse = 0.72 + 0.28 * Math.sin(t * 0.65 + b.phase);
        const cx = b.x * w;
        const cy = b.y * h;
        const rad = b.r * dpr;
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        const rgb = b.primary ? pal.a : pal.b;
        grad.addColorStop(0, `rgba(${rgb}, ${(0.075 * pulse).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // Delicate angled midnight rain streaks
      ctx.lineCap = "round";
      ctx.lineWidth = 1 * dpr;
      for (const d of drops) {
        if (!reduced.matches) {
          d.y += d.speed * 0.012;
          d.x -= d.speed * 0.0018;
          if (d.y > 1.08) {
            d.y = -0.08;
            d.x = (d.x + 0.37) % 1;
          }
          if (d.x < -0.05) d.x += 1.08;
        }
        const x1 = d.x * w;
        const y1 = d.y * h;
        const len = d.len * dpr;
        ctx.strokeStyle = `rgba(${pal.streak}, ${d.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1 - len * 0.14, y1 + len);
        ctx.stroke();
      }

      if (!reduced.matches) {
        raf = requestAnimationFrame(draw);
      }
    }

    const ro = new ResizeObserver(() => {
      resize();
      if (reduced.matches) draw(performance.now());
    });
    ro.observe(canvas);
    resize();
    draw(performance.now());

    return {
      setAccent(next) {
        accent = PALETTES[next] ? next : "warm";
        if (reduced.matches) draw(performance.now());
      },
      stop() {
        cancelAnimationFrame(raf);
        ro.disconnect();
      },
    };
  }

  root.initRainCanvas = initRainCanvas;
})(window);
