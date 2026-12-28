/* As cores e o estandarte de cada jogador: duas cores meio a meio e um símbolo por cima. A cor principal é a da mesa. */
// Cinco fortes e cinco claras: uma forte com uma clara sempre combina. A ordem é a que melhor separa os lugares de uma mesa nova
const PALETTE = ['#FBC23A', '#4384F2', '#5CB77F', '#E94F2E', '#F5EFD2', '#B07AEC', '#70F0D3', '#DF4F9C', '#EBABA6', '#82C3EE'];
const COLOR_NAMES = ['Ouro', 'Lápis', 'Esmeralda', 'Rubi', 'Pergaminho', 'Ametista', 'Menta', 'Framboesa', 'Rosa', 'Céu'];
const STRONG = [3, 7, 5, 1, 2], LIGHT = [0, 8, 4, 9, 6];
// Paletas de versões anteriores: cada cor guardada vira a equivalente de hoje
const PAST = [['#FFC23D', '#B7A6FF', '#35D6B5', '#FF6B6B', '#6FB6FF', '#FF9ED2', '#B8E04A', '#FF9345', '#F1EDF9', '#A9B4C8'], ['#EFA91E', '#5990FE', '#2E9E8E', '#E2603C', '#EDEFD6', '#D2A2D2', '#BBDD64', '#A2A774', '#FFAA9A', '#8D94C0']];
const tone = c => { for (const old of PAST) { const k = old.indexOf(c); if (k >= 0) return PALETTE[k]; } return c; };

/* Os símbolos são desenhos próprios, de fantasia genérica: nada de mana, coleção ou guilda.
   Os recortes são vazados (máscara), para cada lado mostrar a sua cor. Grade de 48. Corpo cheio; recorte 2,6; linha fina 3,4. */
const SYMBOLS = (() => {
  const round = 'stroke-linecap="round" stroke-linejoin="round"', F = 'fill="#fff" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"', H = 'fill="#000"';
  const L = (w = 3.4) => `fill="none" stroke="#fff" stroke-width="${w}" ${round}`, X = (w = 2.6) => `fill="none" stroke="#000" stroke-width="${w}" ${round}`;
  return {
  espada: ['Espada', `<g transform="rotate(45 24 24)"><path ${F} d="M20 5L24 0l4 5v26h-8z"/><path ${X()} d="M24 8v15"/><path ${L(5.500)} d="M14 34h20"/><path ${L(5.500)} d="M24 35v9"/><circle ${F} cx="24" cy="46.500" r="2.600"/></g>`],
  machado: ['Machado', `<path ${L(5)} d="M24 4v41"/><path ${F} d="M20 10C14 10 9.500 7.500 6.500 3.500 1.500 12 1.500 23 6.500 31.500 9.500 27.500 14 25 20 25z"/><path ${F} d="M28 10c6 0 10.500-2.500 13.500-6.500 5 8.500 5 19.500 0 28C38.500 27.500 34 25 28 25z"/><path ${X()} d="M10 11c-1.500 4-1.500 9 0 13M38 11c1.500 4 1.500 9 0 13"/>`],
  arco: ['Arco', `<g transform="rotate(-45 24 24)"><path ${L(5.500)} d="M17 1.500C37 9 37 39 17 46.500"/><path ${L()} d="M17 1.500L10 24l7 22.500"/><path ${L()} d="M10 24h30"/><path ${F} d="M39 17.500L49 24l-10 6.500z"/></g>`],
  elmo: ['Elmo', `<path ${F} d="M24 3C12.500 3 8 11 8 21v16l16 8.500L40 37V21C40 11 35.500 3 24 3z"/><path ${X(3.600)} d="M13.500 21.500h21"/><path ${X()} d="M24 8v7M24 28v11"/><g ${H}><circle cx="16" cy="30" r="1.700"/><circle cx="16" cy="35.500" r="1.700"/><circle cx="32" cy="30" r="1.700"/><circle cx="32" cy="35.500" r="1.700"/></g>`],
  torre: ['Torre', `<path ${F} d="M8 4h7v5h5.500V4h7v5H33V4h7v13l-4 4v17h5v6H7v-6h5V21l-4-4z"/><path ${H} d="M19.500 45V35a4.500 4.500 0 019 0v10z"/><path ${X()} d="M24 20v5"/>`],
  dragao: ['Dragão', `<path ${F} d="M3 28.500L13.500 18C16 12.500 20.500 9.500 26 9L43 1.500 36.500 11.500 47 13 38 20C43.500 27.500 43.500 37 39.500 46H20c6-5 7-9.500 3.500-13L13 36C8 36.500 4 33.500 3 28.500z"/><path ${H} d="M18 19.500l7.500-1.500c-.5 3.500-4.500 5-7.500 1.500z"/><path ${X()} d="M6 30.500l10-2"/><path ${X()} d="M33 24c2.500 4.500 3 9 1.500 14"/>`],
  lobo: ['Lobo', `<path ${F} d="M6 2.500L17.500 12h13L42 2.500 43.500 23 35 33.500 28.500 45h-9L13 33.500 4.500 23z"/><path ${H} d="M11.500 21l8.500 4-6.500 3zM36.500 21L28 25l6.500 3z"/><path ${H} d="M19.500 36h9L24 41z"/>`],
  serpente: ['Serpente', `<path ${L(7.500)} d="M7 43.500h24c12.500 0 12.500-14 0-14H18c-12.500 0-12.500-15 0-15h9"/><path ${F} d="M26 6.500c7-3 15-1 18 7-3 7-11 10-18 7z"/><circle ${H} cx="35" cy="11.500" r="2.200"/><path ${L(2.600)} d="M43 14.500l5 3.500"/>`],
  morcego: ['Morcego', `<path ${F} d="M24 15l-2-6.500-4 4.500-1 3.500C12.500 11.500 7 9.500 1 11c3.500 5.500 3.500 12 5 19.500 4-2.500 7-2 9.500 1C18.500 29.500 21.500 32 24 40c2.500-8 5.500-10.500 8.500-8.500 2.500-3 5.500-3.500 9.500-1C43.500 23 43.500 16.500 47 11c-6-1.500-11.500.5-16 5.500L30 13l-4-4.500z"/><path ${H} d="M19.500 19.500l3.500 2.500-3 .8zM28.500 19.500L25 22l3 .8z"/>`],
  aranha: ['Aranha', `<ellipse ${F} cx="24" cy="30.500" rx="8.500" ry="11"/><circle ${F} cx="24" cy="14.500" r="5"/><path ${L()} d="M18 21L8.500 17 6 6.500M30 21l9.500-4L42 6.500M16 26.500L4.500 25M32 26.500L43.500 25M16 32L6 35.500 4 44M32 32l10 3.500L44 44"/><path ${H} d="M24 25l3.500 5.500L24 36l-3.500-5.500z"/>`],
  olho: ['Olho', `<path ${F} d="M2.500 26C11 11.500 37 11.500 45.500 26 37 40.500 11 40.500 2.500 26z"/><circle ${H} cx="24" cy="26" r="9"/><path ${F} d="M24 19c3.300 4.500 3.300 9.500 0 14-3.300-4.500-3.300-9.500 0-14z"/><path ${L()} d="M24 9V3M11.500 12L8.500 7M36.500 12l3-5"/>`],
  pocao: ['Poção', `<path ${F} d="M18.500 9v8C10.500 20 6 26 6 32.500 6 40.500 13 45.500 24 45.500s18-5 18-13C42 26 37.500 20 29.500 17V9z"/><path ${L(5.500)} d="M17 5h14"/><path ${X()} d="M12 30c4-3 8-3 12 0s8 3 12 0"/><circle ${H} cx="19" cy="38" r="2.200"/><circle ${H} cx="29" cy="37.500" r="2.200"/>`],
  grimorio: ['Grimório', `<path ${F} d="M10 3h29a2 2 0 012 2v38a2 2 0 01-2 2H11c-3 0-5-2-5-5V7c0-2.500 1.500-4 4-4z"/><path ${X()} d="M8 37.500h33"/><path ${X()} d="M14 3v31"/><path ${H} d="M28 9.500l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>`],
  raio: ['Raio', `<path ${F} d="M29 2L8 27.500h12.500L17 46l23-27H26.500z"/>`],
  cristal: ['Cristal', `<path ${F} d="M24 2l9.500 12L30 45H18l-3.500-31z"/><path ${F} d="M10 22l4.500 5 1.500 18H9L4 28zM38 22l-4.500 5L32 45h7l5-17z"/><path ${X()} d="M15.500 15L24 19l8.500-4M24 19v24"/>`]
  };
})();
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><clipPath id="cloth"><path d="M5 0h30a4 4 0 014 4v41.400a1.600 1.600 0 01-2.400 1.400L20 38 3.400 46.800A1.600 1.600 0 011 45.400V4a4 4 0 014-4z"/></clipPath><clipPath id="half-l"><path d="M0 0h20v48H0z"/></clipPath><clipPath id="half-r"><path d="M20 0h20v48H20z"/></clipPath><clipPath id="pennant"><path d="M2 0h10a2 2 0 012 2v14.400a.8.8 0 01-1.200.7L7 14l-5.800 3.100A.8.8 0 010 16.400V2a2 2 0 012-2z"/></clipPath>${Object.entries(SYMBOLS).map(([k, [, d]]) => `<mask id="ins-${k}" maskUnits="userSpaceOnUse" x="-8" y="-8" width="64" height="64">${d}</mask>`).join('')}</svg>`);

// Quem ainda não escolheu recebe reserva e símbolo a partir do próprio id: saem iguais em todos os celulares, sempre uma cor forte com uma clara
function arms(p) {
  const h = [...p.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), mate = LIGHT.includes(PALETTE.indexOf(p.color)) ? STRONG : LIGHT, keys = Object.keys(SYMBOLS);
  return { color: p.color, two: p.two && p.two !== p.color ? p.two : PALETTE[mate[h % 5]], ins: Object.hasOwn(SYMBOLS, p.ins || '') ? p.ins : keys[(h >>> 5) % keys.length] };
}
const symbol = k => `<svg class="symbol" viewBox="0 0 48 48" aria-hidden="true"><path d="M-8-8h64v64h-64z" fill="currentColor" mask="url(#ins-${k})"/></svg>`;
// A completa, com debrum na cor trocada: o lado de uma cor leva o fio da outra
const banner = p => { const a = arms(p); return `<svg class="banner" style="--b1:${a.color};--b2:${a.two}" viewBox="0 0 40 48" aria-hidden="true"><g clip-path="url(#cloth)"><path class="left" d="M0 0h20v48H0z"/><path class="right" d="M20 0h20v48H20z"/></g><path class="hem one" d="M6 3.600H34A1.400 1.400 0 0135.400 5V41.600L20 33.600 4.600 41.600V5A1.400 1.400 0 016 3.600z" clip-path="url(#half-l)"/><path class="hem two" d="M6 3.600H34A1.400 1.400 0 0135.400 5V41.600L20 33.600 4.600 41.600V5A1.400 1.400 0 016 3.600z" clip-path="url(#half-r)"/><g transform="translate(9 7) scale(.4583)"><path class="sign" d="M-8-8h64v64h-64z" mask="url(#ins-${a.ins})"/></g></svg>`; };
// A simples, para lugares pequenos: só o pano
const pennant = (c, d = c) => `<svg class="pennant" style="--b1:${c};--b2:${d}" viewBox="0 0 14 17.500" aria-hidden="true"><g clip-path="url(#pennant)"><path class="left" d="M0 0h7v18H0z"/><path class="right" d="M7 0h7v18H7z"/></g></svg>`;
const flag = p => { const a = arms(p); return pennant(a.color, a.two); };

/* ---------- Escolher o estandarte ---------- */
// Uma coluna de cores de cada lado, junto da metade que ela pinta. Dá para tocar numa barra ou deslizar o dedo pela coluna
function bannerPage(id, back) {
  const p = Grupo.real(id), me = (Grupo.me() || {}).id === p.id; let now = arms(p);
  const bars = (attr, name) => `<div class="tints" role="group" aria-label="${name}" data-side="${attr}">${[...STRONG, ...LIGHT].map(k => `<button data-${attr}="${k}" style="--c:${PALETTE[k]}"><i></i></button>`).join('')}<small>${name}</small></div>`;
  const el = screen({ title: me ? 'Meu estandarte' : `Estandarte de ${esc(p.name)}`, key: 'Estandarte', upright: true, back, body: `<div class="hoist">${bars('color', 'Principal')}<div class="pole"><div></div><b role="status"></b></div>${bars('two', 'Reserva')}</div>
    <div class="palette band" role="group" aria-label="Símbolo">${Object.entries(SYMBOLS).map(([k, [n]]) => `<button data-ins="${k}" aria-label="${n}">${symbol(k)}</button>`).join('')}</div>
    <p>Na partida vale a cor principal. Se alguém da mesa já estiver com ela, entra a reserva.</p>` }, b => {
    const d = b.dataset; if (d.color) pick('color', +d.color); if (d.two) pick('two', +d.two); if (d.ins) { now = { ...now, ins: d.ins }; draw(); keep(); }
  });
  const draw = () => {
    const twin = Grupo.roster().find(q => { const o = arms(q); return q.id !== p.id && o.color === now.color && o.two === now.two && o.ins === now.ins; });
    $('.pole div', el).innerHTML = banner({ id: p.id, ...now }); $('.pole b', el).textContent = twin ? `Igual ao de ${twin.name}` : SYMBOLS[now.ins][0];
    el.querySelectorAll('.tints button').forEach(b => {
      const side = b.dataset.color ? 'color' : 'two', k = +b.dataset[side], used = side === 'two' && PALETTE[k] === now.color;
      b.setAttribute('aria-pressed', PALETTE[k] === now[side]); b.disabled = used; b.setAttribute('aria-label', COLOR_NAMES[k] + (used ? ', já é a principal' : ''));
    });
    el.querySelectorAll('[data-ins]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ins === now.ins));
  };
  const keep = () => { const was = arms(Grupo.people[p.id]); if (['color', 'two', 'ins'].some(k => was[k] !== now[k]) || !Grupo.people[p.id].ins) Grupo.edit(p.id, now); };
  const set = (side, k) => {
    const c = PALETTE[k]; if (c === now[side] || side === 'two' && c === now.color) return;
    now = { ...now, [side]: c, ...(side === 'color' && c === now.two ? { two: now.color } : {}) }; draw(); // a reserva virou principal: as duas trocam
  };
  const pick = (side, k) => { set(side, k); keep(); };
  el.querySelectorAll('.tints').forEach(col => {
    const all = [...col.querySelectorAll('button')], side = col.dataset.side; let held = false, first = null;
    const at = e => { const y = e.clientY, x = e.clientX; return all.reduce((a, b) => { const r = b.getBoundingClientRect(), d = Math.hypot(Math.max(r.left - x, 0, x - r.right), y - (r.top + r.height / 2), 0); return d < a[0] ? [d, b] : a; }, [1e9, null])[1]; };
    const move = e => { const b = at(e); if (!b) return; now = { ...first }; set(side, +b.dataset[side]); draw(); }; // cada passo parte de como estava, para deslizar não embaralhar a outra cor
    col.onpointerdown = e => { if (e.target.closest('small')) return; held = true; first = { ...now }; try { col.setPointerCapture(e.pointerId); } catch (z) { /* segue sem captura */ } move(e); };
    col.onpointermove = e => { if (held) move(e); };
    col.onpointerup = col.onpointercancel = () => { if (held) { held = false; keep(); } };
  });
  draw();
}
