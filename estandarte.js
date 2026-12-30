/* As cores e o estandarte de cada jogador: duas cores meio a meio e um símbolo por cima. A cor principal é a da mesa. */
// Cinco fortes e cinco claras. A ordem é a que melhor separa os lugares de uma mesa nova
const PALETTE = ['#FEC93C', '#4F99F9', '#5CC879', '#FA5F3B', '#F9F0D3', '#C58EF8', '#5FF7DC', '#F25BAA', '#FFA8A8', '#8FC6F2'];
const COLOR_NAMES = [tr`Ouro`, tr`Lápis`, tr`Esmeralda`, tr`Rubi`, tr`Pergaminho`, tr`Ametista`, tr`Menta`, tr`Framboesa`, tr`Rosa`, tr`Céu`];
// Cada cor tem mais dois tons. Na bandeira, a reserva entra no tom profundo: qualquer par combina, porque o contraste vem da luz e não da cor. Na mesa, sempre o tom vivo
const DEEP = ['#633C00', '#1C2F8C', '#024A1B', '#641204', '#453E37', '#4A2E77', '#035049', '#790846', '#6A333E', '#01466D'];
const deep = c => DEEP[PALETTE.indexOf(c)] || c;
const STRONG = [3, 7, 5, 1, 2], LIGHT = [0, 8, 4, 9, 6];
// Paletas de versões anteriores: cada cor guardada vira a equivalente de hoje
const PAST = [['#FFC23D', '#B7A6FF', '#35D6B5', '#FF6B6B', '#6FB6FF', '#FF9ED2', '#B8E04A', '#FF9345', '#F1EDF9', '#A9B4C8'], ['#EFA91E', '#5990FE', '#2E9E8E', '#E2603C', '#EDEFD6', '#D2A2D2', '#BBDD64', '#A2A774', '#FFAA9A', '#8D94C0'], ['#FBC23A', '#4384F2', '#5CB77F', '#E94F2E', '#F5EFD2', '#B07AEC', '#70F0D3', '#DF4F9C', '#EBABA6', '#82C3EE']];
const tone = c => { for (const old of PAST) { const k = old.indexOf(c); if (k >= 0) return PALETTE[k]; } return c; };

/* Os símbolos são desenhos próprios, de fantasia genérica: nada de mana, coleção ou guilda.
   Quase todos de frente, simétricos sobre a costura, e sem nada fino perto dela: cada metade precisa se sustentar sozinha. Peso e centro de cada um foram medidos e igualados (o translate e o scale).
   Os recortes são vazados (máscara), para cada lado mostrar a sua cor. Grade de 48. Corpo cheio; recorte 2,6; linha fina 3,4. */
const SYMBOLS = (() => {
  const round = 'stroke-linecap="round" stroke-linejoin="round"', F = 'fill="#fff" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"', H = 'fill="#000"';
  const L = (w = 3.4) => `fill="none" stroke="#fff" stroke-width="${w}" ${round}`, X = (w = 2.6) => `fill="none" stroke="#000" stroke-width="${w}" ${round}`;
  return {
  espada: [tr`Espada`, `<g transform="translate(1.08 0.52) scale(0.957)"><path ${F} d="M24 -1L16.500 8.500V28H24z"/><path ${F} d="M24 28H9c-3 0-4.500 2-4.500 4.500V37H8c1.200-2 2.500-3 5-3h11z"/><path ${F} d="M24 33h-5v7h5z"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 -1L16.500 8.500V28H24z"/><path ${F} d="M24 28H9c-3 0-4.500 2-4.500 4.500V37H8c1.200-2 2.500-3 5-3h11z"/><path ${F} d="M24 33h-5v7h5z"/></g><circle ${F} cx="24" cy="42.5" r="5.4"/></g>`],
  machado: [tr`Machado`, `<g transform="translate(2.61 4.37) scale(0.893)"><path ${F} d="M24 9C16 11 10 8.500 6 2 0 12 0 25 6 35c4-6.500 10-9 18-7z"/><path ${F} d="M24 1h-5v45h5z"/><path ${X(3)} d="M9.500 12.500c-1.500 4-1.500 8 0 12"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 9C16 11 10 8.500 6 2 0 12 0 25 6 35c4-6.500 10-9 18-7z"/><path ${F} d="M24 1h-5v45h5z"/><path ${X(3)} d="M9.500 12.500c-1.500 4-1.500 8 0 12"/></g></g>`],
  flechas: [tr`Flechas`, `<g transform="translate(2.29 2.53) scale(0.906)"><path ${L(6.5)} d="M8.500 40.500L37 10"/><path ${F} d="M46 0L43 17 29 4z"/><path ${F} d="M10 32.500L1.500 36 1 43l4 .5.500 4 7-.5L16 39z"/><g transform="matrix(-1 0 0 1 48 0)"><path ${L(6.5)} d="M8.500 40.500L37 10"/><path ${F} d="M46 0L43 17 29 4z"/><path ${F} d="M10 32.500L1.500 36 1 43l4 .5.500 4 7-.5L16 39z"/></g></g>`],
  escudo: [tr`Escudo`, `<g transform="translate(2.7 3.29) scale(0.889)"><path ${F} d="M24 1C18 5 12 6.500 4.500 6.500V22C4.500 34 12 42.500 24 47z"/><path ${X(5)} d="M9 29.500L24 17.500"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 1C18 5 12 6.500 4.500 6.500V22C4.500 34 12 42.500 24 47z"/><path ${X(5)} d="M9 29.500L24 17.500"/></g></g>`],
  elmo: [tr`Minotauro`, `<g transform="translate(3.78 4.7) scale(0.844)"><path ${F} d="M24 4C13.500 4 7.500 12 7.500 23v15.500L18 47h6z"/><path ${F} d="M10.500 16.500C3 16-1.500 10-.5 0 3.500 6 9 8.500 16 8z"/><path ${H} d="M11.500 24c4-1.800 8-.8 9.500 3l-.5 3.800c-4.500.4-8-1.800-9-6.800z"/><path ${X(3)} d="M15 38.500l5 3.500"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 4C13.500 4 7.500 12 7.500 23v15.500L18 47h6z"/><path ${F} d="M10.500 16.500C3 16-1.500 10-.5 0 3.500 6 9 8.500 16 8z"/><path ${H} d="M11.500 24c4-1.800 8-.8 9.500 3l-.5 3.800c-4.500.4-8-1.800-9-6.800z"/><path ${X(3)} d="M15 38.500l5 3.500"/></g></g>`],
  dragao: [tr`Dragão`, `<g transform="translate(2.49 3.5) scale(0.898)"><path ${F} d="M24 12L19 9.500 15 -.5 13.500 11 3.500 4.500 8 16 .5 19.500 8.500 25 11 33l6 4.500L18 44l6 4z"/><path ${H} d="M9.500 19.500l10.500 5.500-7 2.500z"/><path ${X(2.6)} d="M14.500 33.500l3.500 2.500"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 12L19 9.500 15 -.5 13.500 11 3.500 4.500 8 16 .5 19.500 8.500 25 11 33l6 4.500L18 44l6 4z"/><path ${H} d="M9.500 19.500l10.500 5.500-7 2.500z"/><path ${X(2.6)} d="M14.500 33.500l3.500 2.500"/></g></g>`],
  lobo: [tr`Lobo`, `<g transform="translate(2.81 3.05) scale(0.885)"><path ${F} d="M24 12.500L17.500 11 6.500 .5 5.500 17 1 28.500l7-.5L6.500 36l8-.5L18.500 44l5.500 4z"/><path ${H} d="M10 21l10 5-6.500 2.500z"/><path ${X(2.6)} d="M13 33l5 3"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 12.500L17.500 11 6.500 .5 5.500 17 1 28.500l7-.5L6.500 36l8-.5L18.500 44l5.500 4z"/><path ${H} d="M10 21l10 5-6.500 2.500z"/><path ${X(2.6)} d="M13 33l5 3"/></g></g>`],
  serpente: [tr`Serpente`, `<g transform="translate(0.29 1.09) scale(0.925)"><path ${L(9)} d="M8 42h23c12 0 12-13.500 0-13.500H18C6 28.500 6 14 18 14h10"/><path ${F} d="M25 4.500c8-4 17-1.500 21.500 8.500-4 9-13.500 12.500-21.500 8.500z"/><circle ${H} cx="36" cy="11.5" r="2.7"/></g>`],
  morcego: [tr`Morcego`, `<g transform="translate(3.1 2.9) scale(0.873)"><path ${F} d="M24 15l-4-7.500-5 4.500v5.500C12 12 6.500 9.500 -1.500 11.500 2.500 18 2.500 26 4.500 35c4.500-3 8.500-2.500 11 2 3-2 6-.5 8.500 6.500z"/><path ${H} d="M12.500 22l7.500 3.500-5.500 1.500z"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 15l-4-7.500-5 4.500v5.500C12 12 6.500 9.500 -1.500 11.500 2.500 18 2.500 26 4.500 35c4.500-3 8.500-2.500 11 2 3-2 6-.5 8.500 6.500z"/><path ${H} d="M12.500 22l7.500 3.500-5.500 1.500z"/></g></g>`],
  aranha: [tr`Aranha`, `<g transform="translate(3.06 1.37) scale(0.874)"><path ${L(3.8)} d="M16 18L7.500 14 6 2.500M14 26L2 23M14 32.500L4 36.500 2 46M18 39l-5.500 3.500L11.500 49"/><path ${F} d="M24 3.500c-4.500 0-7 2.500-7 6.500 0 2 .8 3.500 2 4.800C13.500 17 11 22 11 28.500 11 37.500 16.500 44 24 44z"/><circle ${H} cx="17.5" cy="28.5" r="2.6"/><g transform="matrix(-1 0 0 1 48 0)"><path ${L(3.8)} d="M16 18L7.500 14 6 2.500M14 26L2 23M14 32.500L4 36.500 2 46M18 39l-5.500 3.500L11.500 49"/><path ${F} d="M24 3.500c-4.500 0-7 2.500-7 6.500 0 2 .8 3.500 2 4.800C13.500 17 11 22 11 28.500 11 37.500 16.500 44 24 44z"/><circle ${H} cx="17.5" cy="28.5" r="2.6"/></g></g>`],
  torre: [tr`Torre`, `<g transform="translate(2.58 3.09) scale(0.894)"><path ${F} d="M24 2h-6v7h-4.500V2H6v13.500l4.500 5V38H6v9h18z"/><path ${H} d="M24 32c-4.500 0-7 2.800-7 7v9h7z"/><path ${X(3.4)} d="M16 21.500v5"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 2h-6v7h-4.500V2H6v13.500l4.500 5V38H6v9h18z"/><path ${H} d="M24 32c-4.500 0-7 2.800-7 7v9h7z"/><path ${X(3.4)} d="M16 21.500v5"/></g></g>`],
  kraken: ['Kraken', `<g transform="translate(3.65 3.7) scale(0.85)"><path ${F} d="M24 0C12.500 0 7 8 7 17c0 5.500 3.500 8 4 13h13z"/><path ${H} d="M11.500 16.500c4-1 7.500.5 8.500 4.500-4.500 1.500-7.500 0-8.500-4.500z"/><path ${L(6.5)} d="M20.500 29c0 8-1.500 13.500-6.500 17.500"/><path ${L(4.8)} d="M13 29C12 37 7.500 39.500 4 37 .5 34.500 2 30 5.500 30.500"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 0C12.500 0 7 8 7 17c0 5.500 3.500 8 4 13h13z"/><path ${H} d="M11.500 16.500c4-1 7.500.5 8.500 4.500-4.500 1.500-7.500 0-8.500-4.500z"/><path ${L(6.5)} d="M20.500 29c0 8-1.500 13.500-6.500 17.500"/><path ${L(4.8)} d="M13 29C12 37 7.500 39.500 4 37 .5 34.500 2 30 5.500 30.500"/></g></g>`],
  cogumelo: [tr`Cogumelo`, `<g transform="translate(2.76 2.55) scale(0.887)"><path ${F} d="M24 2C11 2 1.500 11.500 1.500 23c0 3 2 5 5.500 5h17z"/><path ${F} d="M24 32h-8c.8 5-.5 8-3 11.500C11.500 46 13 48 15.500 48H24z"/><circle ${H} cx="10.5" cy="20" r="3"/><circle ${H} cx="17.5" cy="11" r="3.3"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 2C11 2 1.500 11.500 1.500 23c0 3 2 5 5.500 5h17z"/><path ${F} d="M24 32h-8c.8 5-.5 8-3 11.500C11.500 46 13 48 15.500 48H24z"/><circle ${H} cx="10.5" cy="20" r="3"/><circle ${H} cx="17.5" cy="11" r="3.3"/></g></g>`],
  lua: [tr`Lua`, `<g transform="translate(2.38 0.92) scale(0.903)"><path ${F} d="M6 13C-4 30 7 48 24 48V37.500C14.500 37.500 8 29.500 11 15z"/><path ${F} d="M24 -1l-3.800 8.200L12 11l8.200 3.800L24 25z"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M6 13C-4 30 7 48 24 48V37.500C14.500 37.500 8 29.500 11 15z"/><path ${F} d="M24 -1l-3.800 8.200L12 11l8.200 3.800L24 25z"/></g></g>`],
  chapeu: [tr`Chapéu`, `<g transform="translate(2.14 0.75) scale(0.896)"><path ${F} d="M33 -.5C24 .5 18 5 16.500 13.500L11 32c7.500 4.500 18.500 4.500 26 0L32 17l6.500-7.500z"/><path ${F} d="M8 35.500C3.500 36.500 .5 38.500 .5 41c0 4.500 10.500 6.500 23.500 6.500S47.500 45.500 47.500 41c0-2.500-3-4.500-7.500-5.500-9 5.500-23 5.500-32 0z"/><path ${X(3.2)} d="M15.500 22.500c5 2.500 12 2.500 17.500 0"/></g>`],
  olho: [tr`Olho`, `<g transform="translate(2.18 2.9) scale(0.911)"><path ${F} d="M24 12.500C13.500 12.500 5.500 18 -.5 28c6 10 14 15.500 24.500 15.500z"/><path ${L(4.2)} d="M17.500 7.500L16 1M7.500 13L3.500 7.500"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 12.500C13.500 12.500 5.500 18 -.5 28c6 10 14 15.500 24.500 15.500z"/><path ${L(4.2)} d="M17.500 7.500L16 1M7.500 13L3.500 7.500"/></g><circle ${H} cx="24" cy="28" r="11"/><circle ${F} cx="24" cy="28" r="4.8"/></g>`],
  pocao: [tr`Poção`, `<g transform="translate(2.81 1.6) scale(0.884)"><path ${F} d="M24 10.500h-6.500v7C9 20.500 4 26 4 33.500 4 43 12 48 24 48z"/><path ${F} d="M24 0h-8.500A1.500 1.500 0 0014 1.500v4A1.500 1.500 0 0015.500 7H24z"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 10.500h-6.500v7C9 20.500 4 26 4 33.500 4 43 12 48 24 48z"/><path ${F} d="M24 0h-8.500A1.500 1.500 0 0014 1.500v4A1.500 1.500 0 0015.500 7H24z"/></g><path ${X(3.2)} d="M9.500 30.500c5-4 9.500-4 14.500 0s9.500 4 14.500 0"/><circle ${H} cx="15.5" cy="38.5" r="2.6"/><circle ${H} cx="31.5" cy="39.5" r="2.6"/></g>`],
  grimorio: [tr`Grimório`, `<g transform="translate(4.51 2.82) scale(0.814)"><path ${F} d="M24 13C18 7.500 9.500 6 -.5 7.500V41.500c10-1.500 18.500 0 24.500 5z"/><path ${X(3.2)} d="M5 18c4.500-.3 8.500.7 12 3M5 27c4.500-.3 8.500.7 12 3"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 13C18 7.500 9.500 6 -.5 7.500V41.500c10-1.500 18.500 0 24.500 5z"/><path ${X(3.2)} d="M5 18c4.500-.3 8.500.7 12 3M5 27c4.500-.3 8.500.7 12 3"/></g></g>`],
  raio: [tr`Raio`, `<g transform="translate(1.47 1.73) scale(0.931)"><path ${F} d="M34 -2L5 28h13.500L13 50 44 18H28z"/></g>`],
  cristal: [tr`Cristal`, `<g transform="translate(3.55 1.97) scale(0.854)"><path ${F} d="M24 -1L13 10.500l2.500 36.500H24z"/><path ${X(3)} d="M14 13l10 7"/><path ${F} d="M7.500 18.500L0 27.500 5 47h6.500L9.500 24z"/><g transform="matrix(-1 0 0 1 48 0)"><path ${F} d="M24 -1L13 10.500l2.500 36.500H24z"/><path ${X(3)} d="M14 13l10 7"/><path ${F} d="M7.500 18.500L0 27.500 5 47h6.500L9.500 24z"/></g></g>`]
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
// A completa: o símbolo troca de cor na costura, cada metade com a cor da outra
const banner = p => { const a = arms(p); return `<svg class="banner" style="--b1:${a.color};--b2:${deep(a.two)}" viewBox="0 0 40 48" aria-hidden="true"><g clip-path="url(#cloth)"><path class="left" d="M0 0h20v48H0z"/><path class="right" d="M20 0h20v48H20z"/></g><g clip-path="url(#half-l)"><path class="sign" transform="translate(7 9.500) scale(.5417)" d="M-8-8h64v64h-64z" mask="url(#ins-${a.ins})"/></g><g clip-path="url(#half-r)"><path class="sign far" transform="translate(7 9.500) scale(.5417)" d="M-8-8h64v64h-64z" mask="url(#ins-${a.ins})"/></g></svg>`; };
// A simples, para lugares pequenos: só o pano
const pennant = (c, d = c) => `<svg class="pennant" style="--b1:${c};--b2:${d}" viewBox="0 0 14 17.500" aria-hidden="true"><g clip-path="url(#pennant)"><path class="left" d="M0 0h7v18H0z"/><path class="right" d="M7 0h7v18H7z"/></g></svg>`;
const flag = p => { const a = arms(p); return pennant(a.color, deep(a.two)); };

/* ---------- Escolher o estandarte: o mesmo seletor no perfil, em "Quem é você?" e em "Novo jogador" ---------- */
// Uma coluna de cores de cada lado, junto da metade que ela pinta. Dá para tocar numa barra ou deslizar o dedo pela coluna
const heraldry = () => {
  const bars = (attr, name) => `<div class="tints" role="group" aria-label="${name}" data-side="${attr}">${[...STRONG, ...LIGHT].map(k => `<button data-${attr}="${k}" style="--c:${attr === 'two' ? DEEP[k] : PALETTE[k]}"><i></i></button>`).join('')}<small>${name}</small></div>`;
  return `<div class="hoist">${bars('color', tr`Principal`)}<div class="pole"><div></div><b role="status"></b></div>${bars('two', tr`Reserva`)}</div>
    <div class="palette band" role="group" aria-label="${tr`Símbolo`}">${Object.entries(SYMBOLS).map(([k, [n]]) => `<button data-ins="${k}" aria-label="${n}">${symbol(k)}</button>`).join('')}</div>`;
};
// Para quem ainda não existe: uma cor principal que ninguém do grupo usa, se houver, e o resto por sorteio
function newArms() {
  const used = Grupo.roster().map(p => p.color), any = list => list[Math.floor(Math.random() * list.length)], color = PALETTE.find(c => !used.includes(c)) || any(PALETTE);
  return { color, two: any(PALETTE.filter(c => c !== color)), ins: any(Object.keys(SYMBOLS)) };
}
// Dá vida ao seletor. `keep` recebe cada escolha feita; a volta tem `now`, a escolha atual, e `tap`, para o toque nos botões
function herald(el, start, id, keep = () => {}) {
  let now = { ...start };
  const draw = () => {
    const twin = Grupo.roster().find(q => { const o = arms(q); return q.id !== id && o.color === now.color && o.two === now.two && o.ins === now.ins; });
    $('.pole div', el).innerHTML = banner({ id: '', ...now }); $('.pole b', el).textContent = twin ? tr`Igual ao de ${twin.name}` : SYMBOLS[now.ins][0];
    el.querySelectorAll('.tints button').forEach(b => {
      const side = b.dataset.color ? 'color' : 'two', k = +b.dataset[side], used = side === 'two' && PALETTE[k] === now.color;
      b.setAttribute('aria-pressed', PALETTE[k] === now[side]); b.disabled = used; b.setAttribute('aria-label', COLOR_NAMES[k] + (used ? tr`, já é a principal` : ''));
    });
    el.querySelectorAll('[data-ins]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ins === now.ins));
  };
  const set = (side, k) => {
    const c = PALETTE[k]; if (c === now[side] || side === 'two' && c === now.color) return;
    now = { ...now, [side]: c, ...(side === 'color' && c === now.two ? { two: now.color } : {}) }; // a reserva virou principal: as duas trocam
  };
  el.querySelectorAll('.tints').forEach(col => {
    const all = [...col.querySelectorAll('button')], side = col.dataset.side; let held = false, first = null;
    const at = y => all.reduce((a, b) => { const r = b.getBoundingClientRect(), d = Math.abs(y - (r.top + r.height / 2)); return d < a[0] ? [d, b] : a; }, [1e9, null])[1];
    const move = e => { now = { ...first }; set(side, +at(e.clientY).dataset[side]); draw(); }; // cada passo parte de como estava, para deslizar não embaralhar a outra cor
    col.onpointerdown = e => { if (e.target.closest('small')) return; held = true; first = { ...now }; try { col.setPointerCapture(e.pointerId); } catch (z) { /* segue sem captura */ } move(e); };
    col.onpointermove = e => { if (held) move(e); };
    col.onpointerup = col.onpointercancel = () => { if (held) { held = false; keep(now); } };
  });
  draw();
  return { get now() { return now; }, tap(b) {
    const d = b.dataset; if (!d.color && !d.two && !d.ins) return false;
    if (d.color) set('color', +d.color); if (d.two) set('two', +d.two); if (d.ins) now = { ...now, ins: d.ins };
    draw(); keep(now); return true;
  } };
}
// Sem id, o estandarte é o do perfil, que vale em todos os grupos
function bannerPage(id, back) {
  const me = !id, p = me ? { id: '', ...Grupos.self } : Grupo.real(id);
  const el = screen({ title: me ? tr`Meu estandarte` : tr`Estandarte de ${esc(p.name)}`, key: 'Estandarte', upright: true, back, body: `${heraldry()}
    <p>${tr`Na partida vale a cor principal. Se alguém da mesa já estiver com ela, entra a reserva, no tom vivo.`}</p>` }, b => pick.tap(b));
  const pick = herald(el, arms(p), me ? (Grupo.me() || {}).id : p.id, now => { if (me) return Grupos.setSelf(now); const q = Grupo.people[p.id]; if (['color', 'two', 'ins'].some(k => q[k] !== now[k])) Grupo.edit(p.id, now); });
}
