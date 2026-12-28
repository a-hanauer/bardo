/* As cores e o estandarte de cada jogador: duas cores meio a meio e um símbolo por cima. A cor principal é a da mesa. */
// Cinco fortes e cinco claras. A ordem é a que melhor separa os lugares de uma mesa nova
const PALETTE = ['#FBC23A', '#4384F2', '#5CB77F', '#E94F2E', '#F5EFD2', '#B07AEC', '#70F0D3', '#DF4F9C', '#EBABA6', '#82C3EE'];
const COLOR_NAMES = ['Ouro', 'Lápis', 'Esmeralda', 'Rubi', 'Pergaminho', 'Ametista', 'Menta', 'Framboesa', 'Rosa', 'Céu'];
// Cada cor tem mais dois tons. Na bandeira, a reserva entra no tom profundo: qualquer par combina, porque o contraste vem da luz e não da cor. Na mesa, sempre o tom vivo
const DEEP = ['#7E5901', '#244092', '#055428', '#7C140A', '#595546', '#5B3187', '#056C65', '#851B55', '#8D4E51', '#1C6287'];
const PALE = ['#F9DEA8', '#D1E2FF', '#BAF1CC', '#FFD7CD', '#E6E2CF', '#E9D9FF', '#ACF2E0', '#FED4E6', '#FED6D3', '#C4E7FF'];
const deep = c => DEEP[PALETTE.indexOf(c)] || c, soft = c => PALE[PALETTE.indexOf(c)] || '#fff';
const STRONG = [3, 7, 5, 1, 2], LIGHT = [0, 8, 4, 9, 6];
// Paletas de versões anteriores: cada cor guardada vira a equivalente de hoje
const PAST = [['#FFC23D', '#B7A6FF', '#35D6B5', '#FF6B6B', '#6FB6FF', '#FF9ED2', '#B8E04A', '#FF9345', '#F1EDF9', '#A9B4C8'], ['#EFA91E', '#5990FE', '#2E9E8E', '#E2603C', '#EDEFD6', '#D2A2D2', '#BBDD64', '#A2A774', '#FFAA9A', '#8D94C0']];
const tone = c => { for (const old of PAST) { const k = old.indexOf(c); if (k >= 0) return PALETTE[k]; } return c; };

/* Os símbolos são desenhos próprios, de fantasia genérica: nada de mana, coleção ou guilda.
   Quase todos de frente, simétricos sobre a costura. Peso e centro de cada um foram medidos e igualados (o translate e o scale).
   Os recortes são vazados (máscara), para cada lado mostrar a sua cor. Grade de 48. Corpo cheio; recorte 2,6; linha fina 3,4. */
const SYMBOLS = (() => {
  const round = 'stroke-linecap="round" stroke-linejoin="round"', F = 'fill="#fff" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"', H = 'fill="#000"';
  const L = (w = 3.4) => `fill="none" stroke="#fff" stroke-width="${w}" ${round}`, X = (w = 2.6) => `fill="none" stroke="#000" stroke-width="${w}" ${round}`;
  return {
  espada: ['Espada', `<g transform="translate(-0.39 -1.19) scale(1.018)"><path ${F} d="M24 0L18.500 7v22H24z"/><path ${F} d="M24 29H10.500C8 29 6.500 30.500 6.500 33v3h3.500c1-1.800 2-2.500 4-2.500h10z"/><path ${F} d="M24 33h-3v9h3z"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 0L18.500 7v22H24z"/><path ${F} d="M24 29H10.500C8 29 6.500 30.500 6.500 33v3h3.500c1-1.800 2-2.500 4-2.500h10z"/><path ${F} d="M24 33h-3v9h3z"/></g><circle ${F} cx="24" cy="44" r="3.4"/><path ${X(2.6)} d="M24 10v14"/></g>`],
  machado: ['Machado', `<g transform="translate(0.65 2.63) scale(0.975)"><path ${F} d="M19 10C14 10.500 9 8 6 3 .5 12 .5 23 6 32c3-5 8-7.500 13-7z"/><path ${X(2.6)} d="M9.500 11.500c-1.600 4-1.600 8.500 0 12.500"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M19 10C14 10.500 9 8 6 3 .5 12 .5 23 6 32c3-5 8-7.500 13-7z"/><path ${X(2.6)} d="M9.500 11.500c-1.600 4-1.600 8.500 0 12.500"/></g><path ${F} d="M21.800 3h4.400v43h-4.400z"/></g>`],
  flechas: ['Flechas', `<g transform="translate(-0.13 0.89) scale(1.003)"><path ${L(5)} d="M9.500 40L36 9.500"/><path ${F} d="M44.500 0L42 14.500 30 4z"/><path ${X(9.5)} d="M31 21L17 37"/><path ${L(5)} d="M38.500 40L12 9.500"/><path ${F} d="M3.500 0L6 14.500 18 4z"/><path ${F} d="M10 34.500L2 37.500 1.500 43.500 5 43 5.500 47 11 45.500 14 37.500z"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M10 34.500L2 37.500 1.500 43.500 5 43 5.500 47 11 45.500 14 37.500z"/></g></g>`],
  escudo: ['Escudo', `<g transform="translate(2.19 2.63) scale(0.911)"><path ${F} d="M24 2C18 5.500 12 7 5 7v15c0 11.500 7.500 19.500 19 24.500z"/><path ${X(2.6)} d="M11.500 23.500L24 13.500M12.500 33L24 24"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 2C18 5.500 12 7 5 7v15c0 11.500 7.500 19.500 19 24.500z"/><path ${X(2.6)} d="M11.500 23.500L24 13.500M12.500 33L24 24"/></g></g>`],
  elmo: ['Elmo', `<g transform="translate(2.1 2.2) scale(0.914)"><path ${F} d="M24 2C13 2 6.500 10 6.500 22v16L17 46h7z"/><path ${H} d="M11 21.500c4.500-2 9-.5 11 4l-.6 3.500c-5 .5-9-1.500-10.400-7.500z"/><path ${H} d="M24 33l-3 5v9.500h3z"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 2C13 2 6.500 10 6.500 22v16L17 46h7z"/><path ${H} d="M11 21.500c4.500-2 9-.5 11 4l-.6 3.500c-5 .5-9-1.500-10.400-7.500z"/><path ${H} d="M24 33l-3 5v9.500h3z"/></g></g>`],
  dragao: ['Dragão', `<g transform="translate(1.85 3.09) scale(0.925)"><path ${F} d="M24 12.500L20 10 15.500 0 14 11 4 4.500 8.500 16 1 19.500 9 24.500 11.500 32 17 36.500 18 43l6 4z"/><path ${H} d="M10.500 19.500l10 5.500-6.500 2z"/><path ${H} d="M19.800 36.500l2.400 1.500-.4 3z"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 12.500L20 10 15.500 0 14 11 4 4.500 8.500 16 1 19.500 9 24.500 11.500 32 17 36.500 18 43l6 4z"/><path ${H} d="M10.500 19.500l10 5.500-6.500 2z"/><path ${H} d="M19.800 36.500l2.400 1.500-.4 3z"/></g><path ${X(2.6)} d="M24 17v11"/></g>`],
  lobo: ['Lobo', `<g transform="translate(2.22 2.61) scale(0.909)"><path ${F} d="M24 13.500L17.500 11.500 7 1 6 17 1.500 28l7-.5L7 35l8-.5L19 43.500l5 3.500z"/><path ${H} d="M11 21.500L20.500 26 14.500 28z"/><path ${H} d="M24 36.500h-4.500L24 41z"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 13.500L17.500 11.500 7 1 6 17 1.500 28l7-.5L7 35l8-.5L19 43.500l5 3.500z"/><path ${H} d="M11 21.500L20.500 26 14.500 28z"/><path ${H} d="M24 36.500h-4.500L24 41z"/></g></g>`],
  serpente: ['Serpente', `<g transform="translate(-0.42 0.06) scale(0.952)"><path ${L(8.5)} d="M8 42.500h23c12 0 12-13.500 0-13.500H18C6 29 6 14.500 18 14.500h10"/><path ${F} d="M25 5.500c8-4 17-1.500 21 8-3.500 8.500-13 12-21 8z"/><circle ${H} cx="35.5" cy="11.5" r="2.5"/><path ${X(3.4)} d="M14 42.500v0M22 42.500v0M30 42.500v0"/></g>`],
  morcego: ['Morcego', `<g transform="translate(2.36 2.23) scale(0.904)"><path ${F} d="M24 17l-3-8.500-4.500 4.500-.5 5C12.500 12.500 7 10 -1 12c4 6 4 13.500 6 22 4.500-3 8.500-2.500 11 1.500 2.500-2.500 6-1 8 7z"/><path ${H} d="M18.500 21l4 2.800-3.200.8z"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 17l-3-8.500-4.500 4.500-.5 5C12.500 12.500 7 10 -1 12c4 6 4 13.500 6 22 4.500-3 8.500-2.500 11 1.500 2.500-2.500 6-1 8 7z"/><path ${H} d="M18.500 21l4 2.800-3.200.8z"/></g></g>`],
  aranha: ['Aranha', `<g transform="translate(1.36 -0.33) scale(0.946)"><path ${L(3.6)} d="M18 19.500L8.500 15 7 3.500M15.500 26L3 23.500M15.500 32L5.500 35 3 45M19 38l-5 4-.5 5.500"/><path ${F} d="M24 5.500c-3.500 0-5.500 2-5.500 5 0 2 1 3.500 2 4.500-5 2-7.500 7-7.500 13 0 8 4.500 13.500 11 13.500z"/><path ${H} d="M24 21.500l-4 7 4 7z"/><g transform="matrix(-1 0 0 1 48 0)"><path ${L(3.6)} d="M18 19.500L8.500 15 7 3.500M15.500 26L3 23.500M15.500 32L5.500 35 3 45M19 38l-5 4-.5 5.500"/><path ${F} d="M24 5.500c-3.500 0-5.500 2-5.500 5 0 2 1 3.500 2 4.500-5 2-7.500 7-7.500 13 0 8 4.500 13.500 11 13.500z"/><path ${H} d="M24 21.500l-4 7 4 7z"/></g></g>`],
  torre: ['Torre', `<g transform="translate(1.84 1.3) scale(0.925)"><path ${F} d="M24 9h-3V4h-5v5h-3.500V4h-6v13.500L11 22v17H6.500v7.500H24z"/><path ${H} d="M24 32c-3.500 0-5 2.500-5 5.500v10h5z"/><path ${X(3.2)} d="M24 18.500v5"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 9h-3V4h-5v5h-3.500V4h-6v13.500L11 22v17H6.500v7.500H24z"/><path ${H} d="M24 32c-3.500 0-5 2.500-5 5.500v10h5z"/><path ${X(3.2)} d="M24 18.500v5"/></g></g>`],
  kraken: ['Kraken', `<g transform="translate(2.45 2.81) scale(0.9)"><path ${F} d="M24 1C13.500 1 8 8.500 8 17c0 5.500 3 8 3.500 12.500H24z"/><path ${H} d="M12.500 17.500c4-1 7 .5 8.500 4-4.500 1.500-7.500.5-8.500-4z"/><path ${L(5)} d="M21.500 29c0 8-1.500 13-5.500 17"/><path ${L(4.4)} d="M14.500 29C13.500 37 9 39.500 5 37c-3.500-2.500-2-7 1.500-6.500"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 1C13.500 1 8 8.500 8 17c0 5.500 3 8 3.500 12.500H24z"/><path ${H} d="M12.500 17.500c4-1 7 .5 8.500 4-4.500 1.500-7.500.5-8.500-4z"/><path ${L(5)} d="M21.500 29c0 8-1.500 13-5.500 17"/><path ${L(4.4)} d="M14.500 29C13.500 37 9 39.500 5 37c-3.500-2.500-2-7 1.500-6.500"/></g></g>`],
  cogumelo: ['Cogumelo', `<g transform="translate(1.78 1.89) scale(0.928)"><path ${F} d="M24 3C11.500 3 2 12 2 23c0 3 2 4.500 5 4.500h17z"/><path ${F} d="M24 31.500h-6.500c.8 5-.5 8.500-3 12-1.200 2 0 3.500 2 3.500H24z"/><circle ${H} cx="12.5" cy="17.5" r="3"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 3C11.500 3 2 12 2 23c0 3 2 4.500 5 4.500h17z"/><path ${F} d="M24 31.500h-6.500c.8 5-.5 8.500-3 12-1.200 2 0 3.500 2 3.500H24z"/><circle ${H} cx="12.5" cy="17.5" r="3"/></g><circle ${H} cx="24" cy="10.5" r="3.4"/></g>`],
  lua: ['Lua', `<g transform="translate(0.79 -1.33) scale(0.969)"><path ${F} d="M6 9.500C-3 27 7 46.500 24 46.500v-9.500C14.500 37 7.500 27 10 11z"/><path ${F} d="M24 3.500l-3 9-8.500 4 8.500 4 3 9.500z"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M6 9.500C-3 27 7 46.500 24 46.500v-9.500C14.500 37 7.500 27 10 11z"/><path ${F} d="M24 3.500l-3 9-8.500 4 8.500 4 3 9.500z"/></g></g>`],
  chapeu: ['Chapéu', `<g transform="translate(1.55 -0.33) scale(0.924)"><path ${F} d="M32 .5C24 1.500 18.500 6 17 14l-5.500 18.500c7 4.500 18 4.500 25 0L31.500 17l5.500-7z"/><path ${F} d="M8.500 35.500C4 36.500 1 38.500 1 41c0 4 10 6 23 6s23-2 23-6c0-2.500-3-4.500-7.500-5.500-8.500 5.500-22.500 5.500-31 0z"/><path ${H} d="M24 15.500l1.900 4.600 4.600 1.900-4.600 1.900L24 28.500l-1.900-4.600-4.600-1.900 4.600-1.900z"/></g>`],
  olho: ['Olho', `<g transform="translate(1.3 1.99) scale(0.948)"><path ${F} d="M24 14C14 14 6 19 0 28c6 9 14 14 24 14z"/><path ${L(4)} d="M12.500 11.500L9 5"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 14C14 14 6 19 0 28c6 9 14 14 24 14z"/><path ${L(4)} d="M12.500 11.500L9 5"/></g><path ${L(4)} d="M24 8V1.500"/><circle ${H} cx="24" cy="28" r="9.5"/><path ${F} d="M24 21.500c-3.400 4-3.400 9 0 13z"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 21.500c-3.400 4-3.400 9 0 13z"/></g></g>`],
  pocao: ['Poção', `<g transform="translate(1.63 -0.13) scale(0.934)"><path ${F} d="M24 11h-5.500v6.500C10 20.500 5 26 5 33c0 9 7.500 14 19 14z"/><path ${F} d="M24 2h-7.500a1.500 1.500 0 00-1.500 1.500v3A1.500 1.500 0 0016.500 8H24z"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 11h-5.500v6.500C10 20.500 5 26 5 33c0 9 7.500 14 19 14z"/><path ${F} d="M24 2h-7.500a1.500 1.500 0 00-1.500 1.500v3A1.500 1.500 0 0016.500 8H24z"/></g><path ${X(2.6)} d="M11 31c4.500-3.500 8.500-3.500 13 0s8.500 3.500 13 0"/><circle ${H} cx="18.5" cy="39" r="2.3"/><circle ${H} cx="28.5" cy="38.5" r="2.3"/></g>`],
  grimorio: ['Grimório', `<g transform="translate(3.73 2.41) scale(0.846)"><path ${F} d="M24 12.500C18 7.500 9.500 6 0 7.500V41c9.500-1.500 18 0 24 5z"/><path ${X(2.6)} d="M6 16.500c4.500-.3 8.500.6 12 2.800M6 24.500c4.500-.3 8.500.6 12 2.800M6 32.500c4.500-.3 8.500.6 12 2.800"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 12.500C18 7.500 9.500 6 0 7.500V41c9.500-1.500 18 0 24 5z"/><path ${X(2.6)} d="M6 16.500c4.500-.3 8.500.6 12 2.800M6 24.500c4.500-.3 8.500.6 12 2.800M6 32.500c4.500-.3 8.500.6 12 2.800"/></g><path ${X(2.6)} d="M24 15v29"/></g>`],
  raio: ['Raio', `<g transform="translate(0.11 0.93) scale(0.986)"><path ${F} d="M31 -1L8 27h12.500L15.500 48 41 19H27.500z"/></g>`],
  cristal: ['Cristal', `<g transform="translate(1.96 0.12) scale(0.92)"><path ${F} d="M24 0l-9 11 2.500 35.500H24z"/><path ${X(2.6)} d="M16 12.500l8 4.500"/><path ${F} d="M9 19l-6.500 8L7 46.500h6.500L11.500 26z"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 0l-9 11 2.500 35.500H24z"/><path ${X(2.6)} d="M16 12.500l8 4.500"/><path ${F} d="M9 19l-6.500 8L7 46.500h6.500L11.500 26z"/></g><path ${X(2.6)} d="M24 17v28"/></g>`]
  };
})();
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><clipPath id="cloth"><path d="M5 0h30a4 4 0 014 4v41.400a1.600 1.600 0 01-2.400 1.400L20 38 3.400 46.800A1.600 1.600 0 011 45.400V4a4 4 0 014-4z"/></clipPath><clipPath id="half-l"><path d="M0 0h20v48H0z"/></clipPath><clipPath id="half-r"><path d="M20 0h20v48H20z"/></clipPath><clipPath id="pennant"><path d="M2 0h10a2 2 0 012 2v14.400a.8.8 0 01-1.200.7L7 14l-5.800 3.100A.8.8 0 010 16.400V2a2 2 0 012-2z"/></clipPath>${Object.entries(SYMBOLS).map(([k, [, d]]) => `<mask id="ins-${k}" maskUnits="userSpaceOnUse" x="-8" y="-8" width="64" height="64">${d}</mask>`).join('')}</svg>`);

const known = k => k === 'arco' ? 'flechas' : typeof k === 'string' && Object.hasOwn(SYMBOLS, k) ? k : ''; // o arco virou flechas
// Quem ainda não escolheu recebe reserva e símbolo a partir do próprio id: saem iguais em todos os celulares
function arms(p) {
  const h = [...p.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), mate = LIGHT.includes(PALETTE.indexOf(p.color)) ? STRONG : LIGHT, keys = Object.keys(SYMBOLS);
  return { color: p.color, two: p.two && p.two !== p.color ? p.two : PALETTE[mate[h % 5]], ins: known(p.ins) || keys[(h >>> 5) % keys.length] };
}
const symbol = k => `<svg class="symbol" viewBox="0 0 48 48" aria-hidden="true"><path d="M-8-8h64v64h-64z" fill="currentColor" mask="url(#ins-${k})"/></svg>`;
// A completa, com debrum na cor trocada: o lado de uma cor leva o fio da outra
const banner = p => { const a = arms(p); return `<svg class="banner" style="--b1:${a.color};--b2:${deep(a.two)};--s2:${soft(a.color)}" viewBox="0 0 40 48" aria-hidden="true"><g clip-path="url(#cloth)"><path class="left" d="M0 0h20v48H0z"/><path class="right" d="M20 0h20v48H20z"/></g><path class="hem one" d="M6 3.600H34A1.400 1.400 0 0135.400 5V41.600L20 33.600 4.600 41.600V5A1.400 1.400 0 016 3.600z" clip-path="url(#half-l)"/><path class="hem two" d="M6 3.600H34A1.400 1.400 0 0135.400 5V41.600L20 33.600 4.600 41.600V5A1.400 1.400 0 016 3.600z" clip-path="url(#half-r)"/><g clip-path="url(#half-l)"><path class="sign" transform="translate(8 10.200) scale(.5)" d="M-8-8h64v64h-64z" mask="url(#ins-${a.ins})"/></g><g clip-path="url(#half-r)"><path class="sign far" transform="translate(8 10.200) scale(.5)" d="M-8-8h64v64h-64z" mask="url(#ins-${a.ins})"/></g></svg>`; };
// A simples, para lugares pequenos: só o pano
const pennant = (c, d = c) => `<svg class="pennant" style="--b1:${c};--b2:${d}" viewBox="0 0 14 17.500" aria-hidden="true"><g clip-path="url(#pennant)"><path class="left" d="M0 0h7v18H0z"/><path class="right" d="M7 0h7v18H7z"/></g></svg>`;
const flag = p => { const a = arms(p); return pennant(a.color, deep(a.two)); };

/* ---------- Escolher o estandarte ---------- */
// Uma coluna de cores de cada lado, junto da metade que ela pinta. Dá para tocar numa barra ou deslizar o dedo pela coluna
function bannerPage(id, back) {
  const p = Grupo.real(id), me = (Grupo.me() || {}).id === p.id; let now = arms(p);
  const bars = (attr, name) => `<div class="tints" role="group" aria-label="${name}" data-side="${attr}">${[...STRONG, ...LIGHT].map(k => `<button data-${attr}="${k}" style="--c:${attr === 'two' ? DEEP[k] : PALETTE[k]}"><i></i></button>`).join('')}<small>${name}</small></div>`;
  const el = screen({ title: me ? 'Meu estandarte' : `Estandarte de ${esc(p.name)}`, key: 'Estandarte', upright: true, back, body: `<div class="hoist">${bars('color', 'Principal')}<div class="pole"><div></div><b role="status"></b></div>${bars('two', 'Reserva')}</div>
    <div class="palette band" role="group" aria-label="Símbolo">${Object.entries(SYMBOLS).map(([k, [n]]) => `<button data-ins="${k}" aria-label="${n}">${symbol(k)}</button>`).join('')}</div>
    <p>Na partida vale a cor principal. Se alguém da mesa já estiver com ela, entra a reserva, no tom vivo.</p>` }, b => {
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
