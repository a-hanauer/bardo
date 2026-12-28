/* O estandarte de cada jogador: duas cores meio a meio e um instrumento por cima.
   Os recortes do instrumento são vazados (máscara), para cada lado mostrar a sua cor. A cor principal é a da mesa.
   Grade de 48. Corpo cheio; recorte 2,6; linha fina 3,4; moldura 5,5. */
const INSTRUMENTS = (() => {
  const round = 'stroke-linecap="round" stroke-linejoin="round"', butt = 'stroke-linecap="butt" stroke-linejoin="round"';
  const F = 'fill="#fff" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"', H = 'fill="#000"';
  const L = `fill="none" stroke="#fff" stroke-width="3.4" ${round}`, LB = `fill="none" stroke="#fff" stroke-width="3.4" ${butt}`, B = `fill="none" stroke="#fff" stroke-width="5.5" ${round}`;
  const X = `fill="none" stroke="#000" stroke-width="2.6" ${round}`, XB = `fill="none" stroke="#000" stroke-width="2.6" ${butt}`;
  return {
  harpa: ['Harpa', `<path ${B} d="M10 42V9.500C15.500 5 20 14.500 27.500 13 32 12 34.500 7.500 41 8.500 41 25 29.500 37.500 10 42z"/><path ${LB} d="M19 11v28M28 13v20"/>`],
  alaude: ['Alaúde', `<g transform="rotate(42 24 24)"><path ${F} d="M24 46.500c-9.500 0-14-6-13.500-13C11 26.500 19.500 24 21.200 16h5.600c1.700 8 10.200 10.500 10.700 17.500.5 7-4 13-13.500 13z"/><path ${F} d="M21.200 18V2.500h11v3.600H26.800V18z"/><circle ${H} cx="24" cy="31" r="3.600"/><path ${X} d="M18.500 40h11"/></g>`],
  rabeca: ['Rabeca', `<g transform="rotate(42 24 24)"><path ${F} d="M19 17.500c6-1 10 2 9 7-.5 2.500-2 3.200-2 5s5 3.200 5 9c0 5.500-5 8-12 8s-12-2.500-12-8c0-5.800 5-7.200 5-9s-1.500-2.500-2-5c-1-5 3-8 9-7z"/><path ${B} d="M19 20V1.500"/><path ${L} d="M13.500 4.500h11"/><path ${X} d="M14.500 34v7M23.500 34v7"/><path ${L} d="M38 3v42"/></g>`],
  flauta: ['Flauta', `<g transform="rotate(-42 24 24)"><rect ${F} x="-2" y="18.500" width="52" height="11" rx="4"/><circle ${H} cx="7.500" cy="24" r="2.400"/><path ${X} d="M14.500 16v16"/><circle ${H} cx="22" cy="24" r="2.400"/><circle ${H} cx="29.500" cy="24" r="2.400"/><circle ${H} cx="37" cy="24" r="2.400"/></g>`],
  pa: ['Flauta de Pã', `<g ${F}><rect x="5.500" y="6" width="6.200" height="37" rx="1.500"/><rect x="15.800" y="6" width="6.200" height="30" rx="1.500"/><rect x="26.100" y="6" width="6.200" height="23" rx="1.500"/><rect x="36.400" y="6" width="6.200" height="16" rx="1.500"/></g><path ${XB} d="M2 13.500h44"/>`],
  trombeta: ['Trombeta', `<path ${F} d="M12 9.800h13c8 0 12-2 17.500-5.800v17C37 17.200 33 15.200 25 15.200H12z"/><rect ${F} x="3.500" y="7.500" width="4.200" height="10" rx="1"/><path ${F} d="M13 20h16v23l-8-5.500-8 5.500z"/><circle ${H} cx="21" cy="28" r="2.400"/>`],
  trompa: ['Trompa', `<path ${F} d="M25 8.500C25 23.500 18.500 33 6 35v6C27.500 43 42.500 29.500 43.500 8.500z"/><ellipse ${F} cx="34.200" cy="8.500" rx="9.500" ry="3.600"/><ellipse ${H} cx="34.200" cy="8.300" rx="5.600" ry="1.300"/><path ${X} d="M22.500 18.500l22 5.500M16 28.500l6 14"/><path ${L} d="M9.500 35.500C5 22.500 11 12.500 25 12.500"/>`],
  tambor: ['Tambor', `<path ${F} d="M6 22v14c0 4.500 8 7.500 18 7.500S42 40.500 42 36V22z"/><ellipse ${F} cx="24" cy="19" rx="18" ry="6.500"/><path ${X} d="M4 20.500c2 4.500 10 7 20 7s18-2.500 20-7"/><path ${X} d="M11.500 30.500l6.200 9.500L24 32l6.300 8 6.200-9.500"/><path ${L} d="M8 3.500l10 10M40 3.500l-10 10"/>`],
  pandeiro: ['Pandeiro', `<g transform="rotate(-24 24 24)"><path ${F} d="M4 18v11c0 7 9 12 20 12s20-5 20-12V18z"/><ellipse ${F} cx="24" cy="17.500" rx="20" ry="10.500"/><path ${X} d="M2 18.500C4 26 13 30.300 24 30.300S44 26 46 18.500"/><g ${H}><ellipse cx="10.500" cy="32.300" rx="3" ry="2.500" transform="rotate(32 10.500 32.300)"/><ellipse cx="24" cy="36" rx="3.200" ry="2.500"/><ellipse cx="37.500" cy="32.300" rx="3" ry="2.500" transform="rotate(-32 37.500 32.300)"/></g></g>`],
  triangulo: ['Triângulo', `<path ${B} d="M30 41H7L22.500 13 34 33.500"/><path ${L} d="M22.500 11V3.500M43.500 9L31.500 21"/>`]
  };
})();
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><clipPath id="cloth"><path d="M5 3H39V47.500a1.500 1.500 0 01-2.200 1.300L22 41.500 7.200 48.800A1.500 1.500 0 015 47.500z"/></clipPath>${Object.entries(INSTRUMENTS).map(([k, [, d]]) => `<mask id="ins-${k}" maskUnits="userSpaceOnUse" x="-8" y="-8" width="64" height="64">${d}</mask>`).join('')}</svg>`);

// Quem ainda não escolheu recebe segunda cor e instrumento a partir do próprio id: saem iguais em todos os celulares
function arms(p) {
  const h = [...p.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), rest = PALETTE.filter(c => c !== p.color);
  return { color: p.color, two: p.two && p.two !== p.color ? p.two : rest[h % rest.length], ins: INSTRUMENTS[p.ins] ? p.ins : Object.keys(INSTRUMENTS)[(h >>> 5) % 10] };
}
const instrument = k => `<svg class="instrument" viewBox="0 0 48 48" aria-hidden="true"><path d="M-8-8h64v64h-64z" fill="currentColor" mask="url(#ins-${k})"/></svg>`;
const banner = p => { const a = arms(p); return `<svg class="banner" style="--b1:${a.color};--b2:${a.two}" viewBox="0 0 44 50" aria-hidden="true"><g clip-path="url(#cloth)"><path class="left" d="M0 0h22v50H0z"/><path class="right" d="M22 0h22v50H22z"/></g><rect x="1.500" y="1" width="41" height="4" rx="2"/><g transform="translate(12 13.500) scale(.4167)"><path class="sign" d="M-8-8h64v64h-64z" mask="url(#ins-${a.ins})"/></g></svg>`; };

/* ---------- Escolher o estandarte ---------- */
function bannerPage(id, back) {
  const p = Grupo.real(id), a = arms(p), me = (Grupo.me() || {}).id === p.id;
  const twin = Grupo.roster().find(q => { const b = arms(q); return q.id !== p.id && b.color === a.color && b.two === a.two && b.ins === a.ins; });
  const colors = (now, attr, off) => `<div class="palette">${PALETTE.map((c, k) => `<button ${attr}="${k}" style="--c:${c}" aria-label="${COLOR_NAMES[k]}" aria-pressed="${c === now}" ${c === off ? 'disabled' : ''}></button>`).join('')}</div>`;
  screen({ title: me ? 'Meu estandarte' : `Estandarte de ${esc(p.name)}`, key: 'Estandarte', tint: p.color, upright: true, back, body: `<div class="hoist">${banner(p)}</div>${twin ? `<p role="status">Igual ao de ${esc(twin.name)}: troque uma cor ou o instrumento.</p>` : ''}
    <h2>Cor principal</h2>${colors(a.color, 'data-one')}<h2>Segunda cor</h2>${colors(a.two, 'data-two', a.color)}
    <h2>Instrumento</h2><div class="palette band">${Object.entries(INSTRUMENTS).map(([k, [n]]) => `<button data-ins="${k}" aria-label="${n}" aria-pressed="${k === a.ins}">${instrument(k)}</button>`).join('')}</div>
    <p>Na partida vale a cor principal. Se alguém da mesa já estiver com ela, entra a segunda.</p>` }, b => {
    const d = b.dataset, to = { ...a };
    if (d.one) { to.color = PALETTE[+d.one]; if (to.color === a.two) to.two = a.color; }
    if (d.two) to.two = PALETTE[+d.two];
    if (d.ins) to.ins = d.ins;
    Grupo.edit(p.id, to); bannerPage(id, back);
  });
}
