/* Dados do Bardo, desenhados em canvas, sem bibliotecas. O resultado é sorteado antes; a animação só chega até ele. */
const Dados = (() => {
  const INK = '#14121A', TAU = Math.PI * 2;
  const COLOR = { 4: '#E94F2E', 6: '#4384F2', 8: '#5CB77F', 10: '#B07AEC', 12: '#70F0D3', 20: '#FBC23A', 100: '#EBABA6', 2: '#FBC23A' };
  const CROWN = 'M1.500 5.500l5.600 4.700L12 2.500l4.900 7.700 5.600-4.700L20 19.500H4z';
  // A mesma lira do botão central. Cada traço é pintado sozinho: juntos, os cruzamentos se anulam e furam o desenho
  const LYRE = ['M32.750 34h4.500V76h-4.500z', 'M42.750 34h4.500V79h-4.500z', 'M52.750 34h4.500V79h-4.500z', 'M62.750 34h4.500V76h-4.500z',
    'M50 87C27 87 11 74 11 54C11 40 20 35 21 24L27 24C28 37 24 43 24 55C24 68 35 77 50 77Z', 'M50 87C73 87 89 74 89 54C89 40 80 35 79 24L73 24C72 37 76 43 76 55C76 68 65 77 50 77Z',
    'M21 26C20 15 25 8 32 8C38 8 42 12 42 17C42 22 38 25 34 25C30 25 27 22 27 19C27 21 27 23 27 26Z', 'M79 26C80 15 75 8 68 8C62 8 58 12 58 17C58 22 62 25 66 25C70 25 73 22 73 19C73 21 73 23 73 26Z',
    'M10 31.500C10 30 11 29.500 13 29.500H87C89 29.500 90 30 90 31.500V34C90 35.500 89 36 87 36H13C11 36 10 35.500 10 34Z', 'M45 85h10c.5 6 5 8.500 15 9v4H30v-4c10-.5 14.500-3 15-9z'];

  /* ---- vetores e giros ---- */
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
  const mul = (m, v) => m.map(r => dot(r, v)), mm = (a, b) => a.map(r => [0, 1, 2].map(j => r[0] * b[0][j] + r[1] * b[1][j] + r[2] * b[2][j]));
  const turn = (axis, t) => { const [x, y, z] = unit(axis), c = Math.cos(t), s = Math.sin(t), k = 1 - c; return [[c + x * x * k, x * y * k - z * s, x * z * k + y * s], [y * x * k + z * s, c + y * y * k, y * z * k - x * s], [z * x * k - y * s, z * y * k + x * s, c + z * z * k]]; };

  /* ---- sólidos: a partir dos vértices, acha as faces ---- */
  const phi = (1 + Math.sqrt(5)) / 2, signs = [-1, 1], solids = {};
  const VERTS = {
    4: () => [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]],
    6: () => signs.flatMap(x => signs.flatMap(y => signs.map(z => [x, y, z]))),
    8: () => [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]],
    10: () => { const H = 1.05, h = H * (1 - Math.cos(Math.PI / 5)) / (1 + Math.cos(Math.PI / 5)); return [[0, 0, H], [0, 0, -H], ...Array.from({ length: 10 }, (_, k) => [Math.cos(k * Math.PI / 5), Math.sin(k * Math.PI / 5), k % 2 ? -h : h])]; },
    12: () => [...VERTS[6](), ...signs.flatMap(a => signs.flatMap(b => [[0, a / phi, b * phi], [a / phi, b * phi, 0], [a * phi, 0, b / phi]]))],
    20: () => signs.flatMap(a => signs.flatMap(b => [[0, a, b * phi], [a, b * phi, 0], [a * phi, 0, b]]))
  };
  function solid(kind) {
    if (solids[kind]) return solids[kind];
    let v, faces = [];
    if (kind === 2) { // moeda: um prisma fino de 72 lados
      const n = 72, ring = z => Array.from({ length: n }, (_, k) => [Math.cos(k / n * TAU), Math.sin(k / n * TAU), z]);
      v = [...ring(.09), ...ring(-.09)];
      const all = Array.from({ length: n }, (_, k) => k);
      faces = [{ n: [0, 0, 1], v: all, up: [0, 1, 0], label: 1 }, { n: [0, 0, -1], v: all.map(k => 2 * n - 1 - k), up: [0, 1, 0], label: 2 },
        ...all.map(k => ({ n: unit(add(v[k], v[(k + 1) % n]).map((q, i) => i === 2 ? 0 : q)), v: [k, k + n, (k + 1) % n + n, (k + 1) % n] }))];
    } else {
      v = VERTS[kind](); const far = Math.max(...v.map(p => Math.hypot(...p))); v = v.map(p => p.map(q => q / far));
      for (let a = 0; a < v.length; a++) for (let b = a + 1; b < v.length; b++) for (let c = b + 1; c < v.length; c++) {
        let n = cross(sub(v[b], v[a]), sub(v[c], v[a])); if (Math.hypot(...n) < 1e-6) continue;
        n = unit(n); let d = dot(n, v[a]); if (d < 0) { n = n.map(q => -q); d = -d; }
        if (v.some(p => dot(n, p) > d + 1e-6) || faces.some(f => dot(f.n, n) > .9999)) continue;
        const on = v.map((_, i) => i).filter(i => dot(n, v[i]) > d - 1e-6), mid = on.reduce((s, i) => add(s, v[i], 1 / on.length), [0, 0, 0]);
        const x = unit(sub(v[on[0]], mid)), y = cross(n, x), ang = i => Math.atan2(dot(sub(v[i], mid), y), dot(sub(v[i], mid), x));
        const top = kind === 10 ? on.find(i => i < 2) : on[0], half = kind === 6 ? add(v[on.sort((p, q) => ang(p) - ang(q))[0]], v[on[1]]).map(q => q / 2) : v[top];
        faces.push({ n, v: on.sort((p, q) => ang(p) - ang(q)), up: unit(sub(half, mid)) });
      }
      let low = 1; // faces opostas somam o total mais um
      faces.forEach(f => { if (f.label) return; const o = kind === 4 ? null : faces.find(g => dot(g.n, f.n) < -.9999); f.label = low; if (o && o !== f) o.label = faces.length + 1 - low; low++; });
    }
    faces.forEach(f => { f.mid = f.v.reduce((s, i) => add(s, v[i], 1 / f.v.length), [0, 0, 0]); f.r = Math.min(...f.v.map((i, k) => { const p = v[i], q = v[f.v[(k + 1) % f.v.length]], e = sub(q, p), m = sub(f.mid, p), t = dot(m, e) / dot(e, e); return Math.hypot(...sub(m, e.map(z => z * t))); })); });
    return (solids[kind] = { v, faces });
  }
  const SIZE = { 2: .92, 4: 1.12, 6: 1.08, 8: 1, 10: 1, 12: .96, 20: 1 }, BIG = { 2: 1, 4: .62, 6: .98, 8: .92, 10: .74, 12: 1, 20: 1 };
  const TILT = { 2: 0, 4: .16, 6: .42, 8: .2, 10: .2, 12: .2, 20: .16 };

  const mix = (hex, to, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), a = p(hex), b = p(to); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k))})`; };
  const ease = t => 1 - Math.pow(1 - t, 3), clamp = t => Math.max(0, Math.min(1, t)), LIGHT = unit([-.45, .75, .55]);

  /* Desenha um dado. close: 0 com volume, 1 fechado num símbolo chato com o número grande */
  function draw(g, die, x, y, R, M, close) {
    const { v, faces } = solid(die.kind), s = R * SIZE[die.kind], cam = 5;
    const P = p => { const k = s * cam / (cam - p[2]); return [x + p[0] * k, y - p[1] * k]; }, W = v.map(p => mul(M, p)), S = W.map(P);
    const seen = faces.map(f => [f, mul(M, f.n), mul(M, f.mid)]).filter(([, n, m]) => dot(n, sub([0, 0, cam], m)) > 0), trace = f => { g.beginPath(); f.v.forEach((i, k) => g[k ? 'lineTo' : 'moveTo'](...S[i])); g.closePath(); };
    g.lineJoin = 'round';
    if (close) { g.strokeStyle = die.color; g.lineWidth = R * .2 * close; seen.forEach(([f]) => { trace(f); g.stroke(); }); } // cantos redondos, como o resto do app
    seen.forEach(([f, n]) => {
      const tone = [0, .13, .27, .42][Math.min(3, Math.floor(Math.max(0, 1 - dot(n, LIGHT)) * 2.6))] * (1 - close), fill = mix(die.color, INK, tone);
      trace(f); g.fillStyle = fill; g.fill(); g.lineWidth = Math.max(1.5, R * .022);
      g.strokeStyle = die.kind === 2 ? fill : mix(die.color, INK, .75 - .62 * close); g.stroke();
    });
    seen.forEach(([f, n, m]) => { // números por último, para nenhuma face cobrir o resultado
      const mine = f.label === die.face; if (!f.label || (!mine && close >= 1)) return;
      const u = mul(M, f.up), r = cross(u, n), c = P(add(m, n, .001)), ex = P(add(m, r, .1)), ey = P(add(m, u, -.1)), K = close * (mine ? 1 : 0);
      const small = f.r * s * (die.kind === 10 ? .95 : 1.05), size = small + (BIG[die.kind] * R - small) * K, z = size / (s * .1), cx = c[0] + (x - c[0]) * K * (die.kind === 4 ? 0 : 1), cy = c[1] + (y - c[1]) * K * (die.kind === 4 ? 0 : 1);
      g.save(); g.globalAlpha = mine ? 1 : 1 - close; g.transform((ex[0] - c[0]) * z / size, (ex[1] - c[1]) * z / size, (ey[0] - c[0]) * z / size, (ey[1] - c[1]) * z / size, cx, cy);
      g.fillStyle = INK;
      if (die.kind === 2) {
        const e = s, lyre = f.label === 1, k = e * (lyre ? 1.14 / 90 : 1.2 / 21); // os dois desenhos com o mesmo peso, centrados
        g.beginPath(); g.arc(0, 0, e * .86, 0, TAU); g.lineWidth = e * .035; g.strokeStyle = INK; g.stroke();
        g.scale(k, k); g.translate(...(lyre ? [-50, -53] : [-12, -11])); (lyre ? LYRE : [CROWN]).forEach(p => g.fill(new Path2D(p)));
      }
      else { g.font = `900 ${size}px Numeros,Titulo,serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(die.text ? die.text(f.label) : f.label, 0, size * .35); }
      g.restore();
    });
  }
  // Gira o sólido até a face sorteada olhar para quem joga, com o número em pé
  function home(die) { const f = solid(die.kind).faces.find(q => q.label === die.face), t = TILT[die.kind]; return { flat: [cross(f.up, f.n), f.up, f.n], tilt: q => mm(turn([1, 0, 0], t * q), turn([0, 1, 0], -t * .7 * q)) }; }
  function diceFor(sides, value) {
    if (sides !== 100) return [{ kind: sides, face: value, color: COLOR[sides] }];
    const d = value % 10, t = (value - d) / 10 % 10; // dezena e unidade, como na mesa; 00 e 0 é 100
    return [{ kind: 10, face: t || 10, color: COLOR[100], text: n => (n % 10) + '0' }, { kind: 10, face: d || 10, color: COLOR[10], text: n => n % 10 }];
  }

  /* ---- a rolagem: cai de cima, quica três vezes, cada vez mais baixo, e se fecha no resultado ---- */
  const T = 1250, CLOSE = 320;
  const busy = new WeakMap(), last = new WeakMap(); // cada canvas rola por conta própria
  function play(canvas, sides, value, { still = false, now = null, done, color, side = 0, base = 0, unrolled = false, foot = 0 } = {}) {
    cancelAnimationFrame(busy.get(canvas));
    const list = diceFor(sides, value).map(d => color ? { ...d, color } : d), many = list.length > 1, heard = [], hit = (id, f) => { if (!still && now === null && !heard.includes(id)) { heard.push(id); f(); } };
    const way = Math.random() < .5 ? 1 : -1, spin = unit([Math.random() + .4, way * (Math.random() + .6), Math.random() - .5]);
    const frame = t => {
      // Medidas de layout: a tela pode estar girada e ampliada para quem está sentado de lado
      const W = canvas.clientWidth, H = canvas.clientHeight, dpr = Math.min(4, (devicePixelRatio || 1) * Math.max(1, canvas.getBoundingClientRect().width * canvas.getBoundingClientRect().height / (W * H || 1)) ** .5), w = Math.round(W * dpr), h = Math.round(H * dpr), g = canvas.getContext('2d');
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      const R = Math.min(W * (many ? .21 : .33), (H - foot) * (color ? .45 : .41)), k = clamp(t / T), close = ease(clamp((t - T) / CLOSE));
      list.forEach((die, i) => {
        const to = home(die); if (unrolled) to.flat = mm(turn([1, .45, .2], .62), to.flat); let x = W / 2 + (many ? (i - .5) * R * 2.2 : 0), y = (H - foot) / 2, M = mm(to.tilt(1 - close), to.flat), zoom = 1;
        if (k < 1) {
          const marks = [0, .42, .7, .87, 1], b = marks.findIndex(q => k < q) - 1, u = (k - marks[b]) / (marks[b + 1] - marks[b]), up = [1.1, .42, .16, .05][b] * (b ? 4 * u * (1 - u) : 1 - u * u);
          zoom = 1 + up * .5; x += way * (1 - ease(k)) * W * .95; y -= up * H * .14 - (1 - ease(k)) * H * .1;
          M = mm(turn(spin, Math.pow(1 - k, 1.7) * (die.kind === 2 ? 19 : 15)), M);
          if (b) hit(i + 'b' + b, () => Som.pluck([0, 0, 3, 5][b] + base, 0, [0, .8, .5, .3][b], side));
        }
        draw(g, die, x, y, R * zoom, M, close);
      });
      if (t >= T) hit('fim', () => [6, 6 + Som.fifth(), 12].forEach((n, i) => Som.pluck(n + base, i * .05, .6, side)));
      return t >= T + CLOSE;
    };
    const rest = () => frame(unrolled ? T : 1e5); // por rolar: em volume, com as faces à vista; rolado: fechado no resultado last.set(canvas, rest);
    if (now !== null) return frame(now);
    if (still || matchMedia('(prefers-reduced-motion:reduce)').matches) { rest(); busy.set(canvas, 0); if (done) done(); return; }
    const t0 = performance.now(); let told = false;
    const loop = n => {
      if (!canvas.isConnected) return;
      const t = Math.max(0, n - t0), over = frame(t);
      if (!told && t >= T) { told = true; if (done) done(); }
      busy.set(canvas, over ? 0 : requestAnimationFrame(loop));
    };
    busy.set(canvas, requestAnimationFrame(loop));
  }
  return { play, redraw: canvas => { if (!busy.get(canvas) && last.has(canvas)) last.get(canvas)(); }, COLOR };
})();
