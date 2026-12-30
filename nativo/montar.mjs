// Copia para www/ só o que o app nativo leva dentro dele. O código da mesa mora na raiz do repositório e é o mesmo da web.
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..'), out = join(here, 'www');
rmSync(out, { recursive: true, force: true }); mkdirSync(out);
for (const f of readdirSync(root)) if (f.endsWith('.js') && f !== 'sw.js') cpSync(join(root, f), join(out, f));
for (const f of ['style.css', 'fonts', 'sons']) cpSync(join(root, f), join(out, f), { recursive: true });

// Sem manifesto nem ícone de tela de início: isso é da versão instalada pelo navegador
const page = readFileSync(join(root, 'index.html'), 'utf8').split('\n').filter(l => !/rel="(manifest|apple-touch-icon)"|apple-mobile-web-app/.test(l)).join('\n');
writeFileSync(join(out, 'index.html'), page);

const asked = [...page.matchAll(/(?:src|href)="([^"#]+)"/g)].map(m => m[1]), remote = asked.filter(u => /^https?:/.test(u));
if (remote.length) throw new Error('A página carrega arquivos de fora do app: ' + remote.join(', '));
for (const u of asked) readFileSync(join(out, u)); // falha se faltar algum
console.log(`www/ pronta: ${asked.length} arquivos na página`);
