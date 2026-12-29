// Confere a tradução: os textos marcados com tr`...` no código contra os de ingles.js, e as quadras da balada nos dois idiomas.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), read = f => readFileSync(join(root, f), 'utf8'), used = new Map();
// Lê um texto entre crases a partir de `at`. Devolve a chave e onde ele acaba, e segue pelos que estiverem dentro
function template(s, at, file) {
  let key = '', n = 0;
  for (let i = at; i < s.length; i++) {
    if (s[i] === '\\') { key += s[i + 1] === 'n' ? '\n' : s[i + 1]; i++; }
    else if (s[i] === '`') return { key, end: i };
    else if (s[i] === '$' && s[i + 1] === '{') { i = code(s, i + 2, file); key += `{${n++}}`; }
    else key += s[i];
  }
  throw new Error(`Texto sem fim em ${file}`);
}
// Percorre o código até a chave que fecha
function code(s, at, file) {
  for (let i = at, deep = 0; i < s.length; i++) {
    if (s[i] === '\'' || s[i] === '"') { const q = s[i]; while (s[++i] !== q) if (s[i] === '\\') i++; }
    else if (s[i] === '`') { const t = template(s, i + 1, file); if (/(^|[^\w.])tr$/.test(s.slice(Math.max(0, i - 3), i))) used.set(t.key, file); i = t.end; }
    else if (s[i] === '/' && s[i + 1] === '*') i = s.indexOf('*/', i) + 1;
    else if (s[i] === '/' && s[i + 1] === '/') i = (s.indexOf('\n', i) + 1 || s.length) - 1;
    else if (s[i] === '/' && /[(,=:[!&|?{};]\s*$/.test(s.slice(Math.max(0, i - 4), i))) { let set = false; while (s[++i] !== '/' || set) { if (s[i] === '\\') i++; else if (s[i] === '[') set = true; else if (s[i] === ']') set = false; } }
    else if (s[i] === '{') deep++;
    else if (s[i] === '}' && !deep--) return i;
  }
  return s.length;
}
for (const f of readdirSync(root)) if (f.endsWith('.js') && !['sw.js', 'ingles.js', 'ballad.js'].includes(f)) code(read(f), 0, f);
for (const [, t] of read('index.html').matchAll(/aria-label="([^"]+)"/g)) used.set(t, 'index.html');

const EN = new Function(read('ingles.js') + '; return EN;')(), holes = t => (t.match(/\{\d\}/g) || []).sort().join(), wrong = [];
for (const [k, f] of used) if (!(k in EN)) wrong.push(`falta (${f}): ${k}`); else if (holes(k) !== holes(EN[k])) wrong.push(`{n} diferente: ${k}`);
for (const k in EN) if (!used.has(k)) wrong.push(`sobra: ${k}`);

// As quadras: a mesma quantidade em cada assunto, e só com as letras que a versão em português guarda na partida
const verses = new Function('LANG', 'tr', read('balada.js') + ';' + read('ballad.js') + '; return [Balada.PT, BALLAD];')('pt', String.raw), letters = t => [...new Set((t.match(/\{\w\}/g) || []))];
for (const kind in verses[0]) verses[0][kind].forEach(([, pt], k) => {
  const en = (verses[1][kind] || [])[k]; if (!en) return wrong.push(`falta a quadra ${kind}.${k}`);
  if (en[1].split('\n').length !== 4) wrong.push(`quadra sem quatro versos: ${kind}.${k}`);
  letters(en[1]).filter(x => !letters(pt).includes(x)).forEach(x => wrong.push(`a quadra ${kind}.${k} usa ${x}, que o português não guarda`));
});
for (const kind in verses[1]) if (verses[1][kind].length !== (verses[0][kind] || []).length) wrong.push(`quantidade diferente em ${kind}`);
console.log(wrong.length ? wrong.join('\n') : `Tudo traduzido: ${used.size} textos e ${Object.values(verses[1]).flat().length} quadras`);
process.exitCode = wrong.length ? 1 : 0;
