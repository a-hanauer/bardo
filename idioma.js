/* O idioma do app. O texto em português fica no próprio código, marcado com tr`...`; ingles.js tem a versão de cada um.
   A chave é o texto em português com {0}, {1}... no lugar do que muda, e a tradução pode trocar a ordem.
   Texto novo na tela: marcar com tr e pôr em ingles.js. `node nativo/idioma.mjs` diz o que falta ou sobra. Sem tradução, aparece o português. */
const LANG_KEY = 'bardo.lang'; // 'pt', 'en' ou nada, que é seguir o aparelho
const langChoice = () => { try { const v = localStorage.getItem(LANG_KEY); return v === 'pt' || v === 'en' ? v : ''; } catch (e) { return ''; } };
// Quem usa o aparelho em português vê português; em qualquer outro idioma, inglês
const LANG = langChoice() || (/^pt/i.test(navigator.language || 'pt') ? 'pt' : 'en');
const LOCALE = LANG === 'pt' ? 'pt-BR' : /^en/i.test(navigator.language) ? navigator.language : 'en-US', COMMA = LANG === 'pt' ? ',' : '.';
/* O nome do app mora aqui. Nos textos ele segue escrito Bardo, e tr troca pelo que estiver nesta linha, nos dois idiomas.
   Warscore é o nome provisório do app nativo; o site continua Bardo. Fora do JS, o nome nativo está em nativo/capacitor.config.json
   e nos dois Info.plist (App e Partida); o do site, em index.html e manifest.webmanifest. */
const APP = Nativo.on ? 'Warscore' : 'Bardo', named = t => t.replaceAll('Bardo', APP);
function tr(parts, ...values) {
  const text = LANG === 'en' && EN[parts.reduce((s, p, i) => s + '{' + (i - 1) + '}' + p)];
  return text !== undefined && text !== false ? named(text).replace(/\{(\d)\}/g, (_, i) => values[i]) : parts.map(named).reduce((s, p, i) => s + values[i - 1] + p);
}
// A escolha vale na hora: o app abre de novo, e a partida continua de onde estava
function setLang(v) { try { if (v) localStorage.setItem(LANG_KEY, v); else localStorage.removeItem(LANG_KEY); } catch (e) { return; } location.reload(); }

const nth = n => LANG === 'pt' ? n + 'º' : n + (['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || 'th');
// Lugar sem nome: "Jogador 3" não é uma pessoa, em nenhum dos idiomas, e as partidas salvas mostram o do aparelho
const NOBODY = /^(jogador|player) \d$/i, called = n => NOBODY.test(n) ? tr`Jogador ` + n.slice(-1) : n;

document.title = APP;
document.documentElement.lang = LANG === 'pt' ? 'pt-BR' : 'en';
if (LANG === 'en') { // o que já vem escrito no index.html
  document.querySelectorAll('[aria-label]').forEach(el => el.setAttribute('aria-label', tr([el.getAttribute('aria-label')])));
  document.querySelector('#redo').lastChild.textContent = tr`Refazer`;
}
