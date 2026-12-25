// Moving illustrations for the services. Each scene draws on top of its photo in the
// photo's own pixels (1254 x 960), so everything sits exactly on the screens and paper in it.
// A scene only runs while it is on screen. With reduced motion it shows one finished frame.
{
  const NS = "http://www.w3.org/2000/svg";
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = v => 1 - (1 - clamp(v)) ** 3;
  const step = (t, from, to) => ease((t - from) / (to - from));
  const lerp = (a, b, k) => a + (b - a) * k;
  const add = (parent, name, attrs = {}) => {
    const el = document.createElementNS(NS, name);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    parent.append(el);
    return el;
  };
  const set = (el, attrs) => { for (const k in attrs) el.setAttribute(k, attrs[k]); };
  const pts = list => list.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
  // Turns a position on a flat screen (0 to 1) into its place in the photo.
  const surface = (tl, tr, br, bl) => (u, v) => [0, 1].map(i =>
    lerp(lerp(tl[i], tr[i], u), lerp(bl[i], br[i], u), v));

  // Numbers and bars under each picture. They climb with k, from 0 to 1.
  const readout = stage => {
    const numbers = [...stage.querySelectorAll("[data-to]")];
    const bars = [...stage.querySelectorAll(".bar i")];
    return (k, parts) => {
      for (const n of numbers) n.textContent = Math.round(lerp(+(n.dataset.from ?? 0), +n.dataset.to, k)).toLocaleString("en");
      bars.forEach((b, i) => { b.style.transform = `scaleX(${clamp(parts ? parts[i] : k).toFixed(3)})`; });
    };
  };

  const scenes = {
    business(svg, stage) {
      const hub = [830, 905];
      const routes = [[935, 799, 850, 830, 96], [1030, 827, 905, 835, 150], [1088, 888, 960, 790, 122], [1187, 908, 1010, 770, 84], [553, 897, 690, 872, 40]];
      const rings = [0, 1, 2].map(() => add(svg, "ellipse", { cx: hub[0], cy: hub[1], fill: "none", stroke: "#8fd6ff", "stroke-width": 2 }));
      const parts = routes.map(([x, y, cx, cy]) => ({
        line: add(svg, "path", { d: `M${hub} Q${cx} ${cy} ${x} ${y}`, pathLength: 1, class: "beam", "stroke-width": 2.5 }),
        column: add(svg, "path", { fill: "url(#column)" }),
        cap: add(svg, "ellipse", { rx: 13, ry: 5, fill: "#d9f1ff" }),
        dot: add(svg, "circle", { r: 5, fill: "#fff", class: "lit" }),
      }));
      const chart = stage.querySelector(".chart path"), tip = stage.querySelector(".chart circle"), show = readout(stage);
      return { length: 13, rest: 9, draw(t) {
        const k = step(t, .4, 9);
        rings.forEach((r, i) => { const p = (t / 3 + i / 3) % 1; set(r, { rx: 14 + p * 80, ry: 5 + p * 28, opacity: (1 - p) * .8 }); });
        routes.forEach(([x, y, cx, cy, high], i) => {
          const p = parts[i], go = step(t, .3 + i * .35, 2 + i * .35);
          p.line.setAttribute("stroke-dasharray", `${go} 1`);
          const h = high * step(t, 1.2 + i * .5, 8 + i * .4) * (1 + .02 * Math.sin(t * 2 + i));
          p.column.setAttribute("d", `M${x - 13} ${y}V${y - h}H${x + 13}V${y}A13 5 0 0 1 ${x - 13} ${y}`);
          set(p.cap, { cx: x, cy: y - h, opacity: h > 2 ? .95 : 0 });
          const m = (t * .45 + i * .2) % 1, n = 1 - m;
          set(p.dot, { cx: n * n * hub[0] + 2 * n * m * cx + m * m * x, cy: n * n * hub[1] + 2 * n * m * cy + m * m * y, opacity: go === 1 ? Math.sin(m * Math.PI) : 0 });
        });
        const line = []; const last = Math.max(1, Math.round(60 * k));
        for (let i = 0; i <= last; i++) { const u = i / 60; line.push([4 + u * 212, 52 - 42 * u ** 1.5 - 5 * Math.sin(u * 14) * (1 - u)]); }
        chart.setAttribute("d", "M" + pts(line).replaceAll(" ", "L")); set(tip, { cx: line.at(-1)[0], cy: line.at(-1)[1] });
        show(k);
      } };
    },

    marketing(svg, stage) {
      const c = [627, 400];
      const orbits = [170, 262, 354].map(r => add(svg, "ellipse", { cx: c[0], cy: c[1], rx: r * 1.5, ry: r, fill: "none", stroke: "#9fb4ff", "stroke-opacity": .16 }));
      const waves = [0, 1, 2].map(() => add(svg, "ellipse", { cx: c[0], cy: c[1], fill: "none", stroke: "url(#beam)", "stroke-width": 3 }));
      const people = [];
      [9, 15, 21].forEach((n, o) => { for (let i = 0; i < n; i++) people.push({
        o, a: i / n * 6.283 + o * .7 + Math.sin(i * 7) * .12, r: [170, 262, 354][o], at: 1 + o * 2.3 + (i * 7 % n) / n * 2.6,
        link: add(svg, "line", { x1: c[0], y1: c[1], stroke: "url(#beam)", "stroke-width": 1 }),
        dot: add(svg, "circle", { fill: ["#6fd0ff", "#8f7bff", "#ec9bff"][o] }) }); });
      add(svg, "image", { href: "assets/symbol-glow.webp", x: c[0] - 218, y: c[1] - 168, width: 436, height: 336 });
      add(svg, "image", { href: "assets/symbol.webp", x: c[0] - 122, y: c[1] - 72, width: 244, height: 144 });
      const show = readout(stage);
      return { length: 14, rest: 10, draw(t) {
        waves.forEach((w, i) => { const p = (t / 4.2 + i / 3) % 1; set(w, { rx: 1.5 * (90 + p * 330), ry: 90 + p * 330, opacity: (1 - p) * .7 }); });
        for (const p of people) {
          const a = p.a + t * [.06, -.045, .035][p.o], x = c[0] + Math.cos(a) * p.r * 1.5, y = c[1] + Math.sin(a) * p.r, k = step(t, p.at, p.at + .8);
          set(p.dot, { cx: x, cy: y, r: 4 + 5 * k, opacity: .28 + .72 * k });
          set(p.link, { x2: lerp(c[0], x, k), y2: lerp(c[1], y, k) + .01, opacity: .28 * k });
        }
        show(step(t, .8, 9.5));
      } };
    },

    branding(svg, stage) {
      const shape = "M735 876C790 862 805 790 835 735C855 700 885 692 918 692C985 692 1040 790 1122 798C1095 803 1060 812 1021 817C985 800 960 755 926 755C880 757 885 845 838 854Z";
      const fill = add(svg, "path", { d: shape, fill: "url(#paint)" });
      const lines = [
        ["M640 894L1240 775", 0], ["M815 673L908 955", .3], ["M1052 635L1130 850", .5],
        ["M776 838A36 36 0 1 0 704 838A36 36 0 1 0 776 838", .7], ["M1158 770A118 118 0 1 0 950 830", .9],
        ["M735 876C790 862 805 790 835 735C855 700 885 692 918 692C985 692 1040 790 1122 798", 2],
        ["M735 876C790 850 815 750 898 748C960 746 985 800 1021 817L1122 798", 2.9], ["M735 876L838 854C885 845 880 757 926 755", 3.6],
      ].map(([d, at], i) => ({ at, main: i > 4, el: add(svg, "path", { d, pathLength: 1, fill: "none", stroke: i > 4 ? "#3b32f0" : "#2f7be8", "stroke-width": i > 4 ? 5 : 2, "stroke-linecap": "round" }) }));
      const pen = add(svg, "circle", { r: 9, fill: "#fff", class: "lit" });
      const track = lines[5].el, total = track.getTotalLength();
      const clip = add(add(svg, "clipPath", { id: "foil" }), "path", { d: "M210 428C300 360 340 250 385 175C420 100 470 87 510 87C620 90 700 215 860 215C800 240 760 253 715 250C650 240 600 165 530 164C490 200 480 330 400 370C330 385 260 405 210 428Z" });
      const shine = add(add(svg, "g", { "clip-path": "url(#foil)" }), "rect", { y: -100, width: 190, height: 700, fill: "url(#shine)" });
      const show = readout(stage);
      return { length: 12, rest: 9, draw(t) {
        const out = 1 - step(t, 11, 11.9);
        for (const l of lines) {
          const k = step(t, l.at, l.at + (l.main ? 1.8 : 1.2));
          set(l.el, { "stroke-dasharray": `${k} 1`, opacity: k ? out * (l.main ? 1 : .75) : 0 });
        }
        const p = track.getPointAtLength(total * step(t, 2, 3.8));
        set(pen, { cx: p.x, cy: p.y, opacity: t > 2 && t < 3.9 ? 1 : 0 });
        fill.setAttribute("opacity", step(t, 5, 7) * .88 * out);
        shine.setAttribute("transform", `translate(${lerp(-100, 1050, (t % 6) / 3.4)} 0) skewX(-20)`);
        show(0, [step(t, .2, 4.8), step(t, 4.8, 7), step(t, 7, 9)]);
      } };
    },

    media(svg, stage) {
      const flare = add(svg, "ellipse", { cx: 232, cy: 553, rx: 330, ry: 7, fill: "url(#flare)", class: "lit" });
      const soft = add(svg, "ellipse", { cx: 290, cy: 130, rx: 420, ry: 190, fill: "url(#softlight)", class: "lit" });
      const dot = add(svg, "circle", { cx: 751, cy: 352, r: 5.5, fill: "#ff3346" });
      const code = add(svg, "text", { x: 890, y: 361, "font-size": 15.5, fill: "#fff", "text-anchor": "middle", transform: "rotate(1.4 890 361)", class: "digits" });
      const focus = add(svg, "path", { fill: "none", "stroke-width": 3, "stroke-linecap": "round" });
      const wave = stage.querySelector(".wave"), head = stage.querySelector(".head"), time = stage.querySelector(".time");
      const bars = Array.from({ length: 56 }, (_, i) => { const b = document.createElement("i"); b.style.height = 18 + 78 * Math.abs(Math.sin(i * .53) * Math.sin(i * .17 + 1) + .22 * Math.sin(i * 2.1)) + "%"; wave.append(b); return b; });
      const two = n => String(Math.floor(n)).padStart(2, "0");
      return { length: 12, rest: 9, draw(t) {
        const s = 86 + t, tc = `00:${two(s / 60)}:${two(s % 60)}:${two(s % 1 * 24)}`;
        code.textContent = time.textContent = tc;
        dot.setAttribute("opacity", .55 + .45 * Math.cos(t * 3.14));
        soft.setAttribute("opacity", .45 + .3 * Math.sin(t * .9));
        set(flare, { opacity: .55 + .4 * Math.sin(t * 1.3), rx: 300 + 60 * Math.sin(t * 1.3) });
        // The focus frame hunts for the car, then locks.
        const f = t % 6, k = step(f, .3, 2.2), hunt = (1 - k) * 34 + (f < 2.6 ? 5 * Math.sin(f * 9) * (1 - k) : 0);
        const l = 762 - hunt * .9, r = 1000 + hunt * .4, a = 208 - hunt * .8, b = 306 + hunt * .5, q = 20;
        set(focus, { d: `M${l} ${a + q}V${a}H${l + q}M${r - q} ${a + 5}H${r}V${a + q + 5}M${r + 2} ${b - q}V${b}H${r - q}M${l + q} ${b}H${l + 3}V${b - q}`, stroke: k > .97 ? "#5fe0ff" : "#fff", opacity: f > 5.4 ? (6 - f) / .6 : Math.min(1, f * 4) });
        const p = t / 12; head.style.left = p * 100 + "%";
        bars.forEach((b, i) => b.classList.toggle("on", i / 56 < p));
      } };
    },

    website(svg, stage) {
      const defs = add(svg, "defs");
      const screen = surface([190, 163], [977, 68], [923, 701], [136, 696]);
      const phone = surface([981, 343], [1191, 331], [1153, 874], [946, 864]);
      const box = (m, x, y, w, h) => pts([m(x, y), m(x + w, y), m(x + w, y + h), m(x, y + h)]);
      const make = (id, m, base, blocks) => {
        const cut = add(add(defs, "clipPath", { id }), "polygon");
        const g = add(svg, "g", { "clip-path": `url(#${id})` });
        add(g, "polygon", { points: pts(base), fill: "#0a1130" });
        for (let i = 1; i < 12; i++) add(g, "polyline", { points: pts([m(i / 12, 0), m(i / 12, 1)]), stroke: "#6f8cff", "stroke-opacity": .1, fill: "none" });
        const items = blocks.map(b => add(g, "polygon", { points: box(m, ...b), fill: b[4] ?? "#6f8cff", "fill-opacity": .16, stroke: "#8fb0ff", "stroke-width": 2 }));
        return { cut, items, edge: add(svg, "line", { stroke: "#bfeaff", "stroke-width": 4, class: "lit", "stroke-linecap": "round" }) };
      };
      const desk = make("deskcut", screen, [screen(0, 0), screen(1, 0), screen(1, 1), screen(0, 1)],
        [[.07, .07, .2, .07], [.55, .09, .09, .03], [.67, .09, .07, .03], [.78, .09, .08, .03], [.9, .09, .06, .03], [.08, .26, .24, .06], [.08, .35, .29, .06], [.08, .45, .3, .025], [.46, .22, .5, .44], [.1, .77, .26, .15], [.39, .77, .26, .15], [.68, .77, .26, .15]]);
      const round = [[.13, 0], [.87, 0], [.96, .02], [1, .06], [1, .965], [.97, .99], [.92, 1], [.08, 1], [.03, .99], [0, .965], [0, .06], [.04, .02]].map(p => phone(...p));
      const hand = make("handcut", phone, round, [[.12, .1, .5, .05], [.8, .1, .1, .03], [.12, .19, .76, .2], [.12, .43, .6, .035], [.12, .48, .66, .035], [.12, .65, .76, .1], [.12, .81, .76, .11]]);
      const show = readout(stage);
      return { length: 11, rest: 8, draw(t) {
        desk.items.forEach((el, i) => el.setAttribute("opacity", step(t, .2 + i * .14, .7 + i * .14)));
        hand.items.forEach((el, i) => el.setAttribute("opacity", step(t, .8 + i * .16, 1.3 + i * .16)));
        // A line of light turns the plan into the finished page, and later back again.
        const wipe = (from, back) => { const go = clamp((t - from) / 2.4), re = clamp((t - back) / .9); return go * go * (3 - 2 * go) * (1 - re * re * (3 - 2 * re)); };
        const a = wipe(2.6, 10), b = wipe(4, 10);
        desk.cut.setAttribute("points", box(screen, a, -.01, 1.01 - a, 1.02));
        const e0 = screen(a, 0), e1 = screen(a, 1); set(desk.edge, { x1: e0[0], y1: e0[1], x2: e1[0], y2: e1[1], opacity: a > .005 && a < .995 ? 1 : 0 });
        hand.cut.setAttribute("points", box(phone, 0, b, 1, 1.001 - b));
        const h0 = phone(.02, b), h1 = phone(.98, b); set(hand.edge, { x1: h0[0], y1: h0[1], x2: h1[0], y2: h1[1], opacity: b > .005 && b < .995 ? 1 : 0 });
        const off = 1 - step(t, 10, 10.9);
        show(0, [step(t, .2, 2.6) * off, step(t, 2.6, 5) * off, step(t, 5, 7) * off]);
      } };
    },

    event(svg, stage) {
      const defs = add(svg, "defs");
      add(add(defs, "clipPath", { id: "wall" }), "polygon", { points: "645,253 1254,231 1254,400 1066,400 1066,362 1026,362 1026,400 976,400 976,328 914,328 914,400 645,400" });
      add(add(defs, "clipPath", { id: "air" }), "polygon", { points: "560,0 1254,0 1254,240 560,262" });
      const wall = add(svg, "g", { "clip-path": "url(#wall)", class: "lit" }), air = add(svg, "g", { "clip-path": "url(#air)", class: "lit" });
      const strands = Array.from({ length: 12 }, (_, i) => add(wall, "path", { fill: "none", stroke: i < 6 ? "#3fb4ff" : "#b56bff", "stroke-width": 1.8, opacity: .25 + .09 * (i % 6) }));
      const beams = [[715, 235, 1], [745, 233], [803, 232], [853, 230, 1], [902, 228], [987, 224], [1050, 219, 1], [1079, 218], [1148, 214, 1]].map(([x, y, v], i) => {
        const g = add(defs, "radialGradient", { id: "b" + i, gradientUnits: "userSpaceOnUse", cx: x, cy: y, r: 270 });
        add(g, "stop", { offset: 0, "stop-color": v ? "#d9a6ff" : "#b8ecff", "stop-opacity": .85 });
        add(g, "stop", { offset: .35, "stop-color": v ? "#8a3dff" : "#2f7dff", "stop-opacity": .42 });
        add(g, "stop", { offset: 1, "stop-color": v ? "#8a3dff" : "#2f7dff", "stop-opacity": 0 });
        return { x, y, i, el: add(air, "polygon", { fill: `url(#b${i})` }) };
      });
      const levels = Array.from({ length: 13 }, (_, i) => add(svg, "rect", { x: 1156 + i * 7.6, width: 5, fill: "#7fe3ff", opacity: .9 }));
      const show = readout(stage);
      return { length: 12, rest: 8, draw(t) {
        for (const b of beams) {
          const a = -1.571 + .62 * Math.sin(t * .7 + b.i * .75), w = .055;
          b.el.setAttribute("points", pts([[b.x, b.y], [b.x + Math.cos(a - w) * 280, b.y + Math.sin(a - w) * 280], [b.x + Math.cos(a + w) * 280, b.y + Math.sin(a + w) * 280]]));
        }
        strands.forEach((s, i) => {
          const n = i % 6, low = i > 5, line = [];
          for (let x = 640; x <= 1260; x += 20) { const u = (x - 640) / 620; line.push([x, (low ? 345 : 315) + Math.sin(u * 7 - t * .8 + n * .13 + (low ? 2 : 0)) * (44 - n * 5) * (.5 + .5 * Math.sin(u * 3 + t * .3)) + n * 4]); }
          s.setAttribute("d", "M" + pts(line).replaceAll(" ", "L"));
        });
        levels.forEach((r, i) => { const h = 8 + 34 * Math.abs(Math.sin(t * 2.3 + i * 1.7) * Math.sin(t * 1.1 + i * .6)), y = 706 + i * .9; set(r, { y: y - h, height: h }); });
        show(step(t, .3, 8), [step(t, .2, 3), step(t, 3, 5.5), step(t, 5.5, 8.5)]);
      } };
    },

    ads(svg, stage) {
      const plot = surface([907, 262], [1212, 228], [1207, 396], [905, 411]);
      const series = [["#1f9bff", "url(#areaBlue)", .34, .56], ["#b274ff", "url(#areaViolet)", .1, .42]].map(([color, area, base, rise]) => ({
        base, rise, area: add(svg, "path", { fill: area }), line: add(svg, "path", { fill: "none", stroke: color, "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" }),
        ring: add(svg, "circle", { fill: "none", stroke: color, "stroke-width": 2 }), dot: add(svg, "circle", { r: 6, fill: "#fff", stroke: color, "stroke-width": 4 }) }));
      add(svg, "text", { x: 911, y: 471, "font-size": 18, fill: "#fff", transform: "rotate(-2.4 911 471)" }).textContent = "Conversions";
      const bars = [[904, 24], [940, 38], [981, 50], [1026, 62], [1072, 76], [1120, 92], [1173, 110]].map(([x, h], i) => ({ x, h, w: 25 + i * 1.5, y: 577 - i, el: add(svg, "path", { fill: i < 3 ? "url(#barBlue)" : "url(#barViolet)" }) }));
      const tracks = [[977, 644, 221, .88], [974, 708, 220, .74]].map(([x, y, w, to]) => ({ x, w, to, el: add(svg, "line", { x1: x, y1: y, y2: y + .5, stroke: "url(#track)", "stroke-width": 13, "stroke-linecap": "round" }) }));
      const show = readout(stage);
      return { length: 13, rest: 9, draw(t) {
        const k = step(t, .4, 9), reach = clamp(.04 + step(t, .2, 4.5));
        series.forEach((s, n) => {
          const line = [], last = Math.round(48 * reach);
          for (let i = 0; i <= Math.max(1, last); i++) { const u = i / 48; line.push(plot(u, 1 - (s.base * (.4 + .6 * k) + s.rise * k * u ** 1.3 + .05 * Math.sin(u * 13 - t * 1.1 + n * 2) * (1 - u * .5)))); }
          const d = "M" + pts(line).replaceAll(" ", "L"), end = line.at(-1), foot = plot(Math.max(1, last) / 48, 1);
          s.line.setAttribute("d", d); s.area.setAttribute("d", `${d}L${foot}L${plot(0, 1)}Z`);
          const p = (t * .7 + n * .4) % 1;
          set(s.dot, { cx: end[0], cy: end[1] }); set(s.ring, { cx: end[0], cy: end[1], r: 7 + p * 20, opacity: 1 - p });
        });
        bars.forEach((b, i) => { const h = b.h * step(t, .4 + i * .35, 4 + i * .8) * (1 + .025 * Math.sin(t * 2.2 + i)); b.el.setAttribute("d", `M${b.x} ${b.y}l1.5 ${-h}h${b.w}l-1.5 ${h}z`); });
        for (const r of tracks) r.el.setAttribute("x2", r.x + r.w * r.to * k + .1);
        show(k);
      } };
    },
  };

  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const active = new Set();
  let frame = 0, before = 0;
  const run = now => {
    const dt = Math.min(.1, (now - before) / 1000); before = now;
    for (const s of active) { s.t = (s.t + dt) % s.scene.length; paint(s); }
    frame = active.size && !still.matches ? requestAnimationFrame(run) : 0;
  };
  const wake = () => { if (!frame && active.size && !still.matches) { before = performance.now(); frame = requestAnimationFrame(run); } };
  const paint = s => {
    s.scene.draw(s.t);
    // Soften the moment a scene starts again.
    s.svg.style.opacity = s.scene === s.loops ? 1 : clamp(Math.min(s.t / .5, (s.scene.length - s.t) / .5));
  };
  const watcher = new IntersectionObserver(entries => {
    for (const e of entries) e.isIntersecting ? active.add(e.target.state) : active.delete(e.target.state);
    wake();
  }, { threshold: .15 });
  for (const stage of document.querySelectorAll(".stage[data-scene]")) {
    const svg = stage.querySelector(".over"), scene = scenes[stage.dataset.scene](svg, stage);
    const s = stage.state = { svg, scene, t: 0 };
    // The website and event scenes return to their start by themselves.
    if (["website", "event"].includes(stage.dataset.scene)) s.loops = scene;
    if (still.matches) { s.t = scene.rest; paint(s); } else { paint(s); }
    watcher.observe(stage);
  }
  still.addEventListener("change", () => { if (still.matches) for (const s of active) { s.t = s.scene.rest; paint(s); } else wake(); });
}
