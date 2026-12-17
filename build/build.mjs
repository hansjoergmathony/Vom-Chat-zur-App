// Erzeugt beispiele/ und begleitprojekt/ aus data/beispiele.json.
// Aufruf im Hauptordner der Webseite:  node build/build.mjs
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(join(root, 'data', 'beispiele.json'), 'utf8'));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const STUFE = { 1: 'Einsteiger', 2: 'Mittel', 3: 'Profi' };

const CSS = `:root{color-scheme:light dark}
body{font:16px/1.5 system-ui,sans-serif;max-width:46rem;margin:0 auto;padding:1.5rem}
h1{line-height:1.2}h2{margin-top:2rem;border-bottom:2px solid;font-size:1.2rem}
pre{white-space:pre-wrap;background:rgba(127,127,127,.14);padding:.8rem;border-radius:6px;font-size:.9rem}
button,.btn{font:inherit;padding:.35rem .9rem;cursor:pointer}
table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid rgba(127,127,127,.4);padding:.4rem .5rem;text-align:left;vertical-align:top}
.meta{font-size:.9rem;opacity:.85}.box{border:2px solid;border-radius:6px;padding:.6rem .9rem;margin:1rem 0}
iframe{width:100%;height:32rem;border:1px solid rgba(127,127,127,.5);border-radius:6px}
footer{margin-top:3rem;font-size:.85rem;border-top:1px solid;padding-top:1rem}`;

const COPY_JS = `document.addEventListener('click',function(ev){var b=ev.target.closest('button[data-p]');if(!b)return;
var el=document.getElementById(b.dataset.p),old=b.textContent;
function done(m){b.textContent=m;setTimeout(function(){b.textContent=old},1800)}
function sel(){var r=document.createRange();r.selectNodeContents(el);var s=getSelection();s.removeAllRanges();s.addRange(r);done('Markiert – jetzt Strg+C bzw. Cmd+C')}
if(navigator.clipboard){navigator.clipboard.writeText(el.textContent).then(function(){done('Kopiert')},sel)}else sel()});`;

function page({ title, canonical, up, body, withCopy }) {
  return `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<link rel="canonical" href="${esc(canonical)}">
<style>${CSS}</style></head><body>
<p class="meta"><a href="${up}index.html">Alle Prompts zum Buch</a> · <a href="${up}beispiele/">Beispiel-Apps</a></p>
${body}
<footer><p>Dieses Angebot ist nicht von Anthropic autorisiert, gesponsert oder geprüft.</p>
<p><a href="${up}impressum.html">Impressum</a> · <a href="${up}datenschutz.html">Datenschutz</a></p></footer>
${withCopy ? `<script>\n${COPY_JS}\n</script>` : ''}</body></html>
`;
}

// Zerlegt einen Prompt nach den vier Bausteinen (nur für die Anzeige, kopiert wird der Originaltext).
function bausteine(p) {
  const m = p.match(/^(.*?)\s*Ziel:\s*(.*?)\s*Inhalte:\s*(.*?)\s*Oberfläche:\s*(.*?)\s*Grenzen:\s*(.*)$/s);
  if (!m) return '';
  const rows = [['Auftrag', m[1]], ['Ziel', m[2]], ['Inhalte', m[3]], ['Oberfläche', m[4]], ['Grenzen', m[5]]];
  return `<details><summary>Aufbau nach den vier Bausteinen</summary><dl>${rows.map(([k, v]) => `<dt><strong>${k}</strong></dt><dd>${esc(v)}</dd>`).join('')}</dl></details>`;
}

function detail(it, bereich) {
  const demoPfad = join(root, 'apps', it.slug, 'index.html');
  const hatDemo = existsSync(demoPfad);
  const url = `${data.basisUrl}/${bereich}/${it.slug}/`;
  const nr = it.nr;
  const demo = hatDemo
    ? `<h2>Ausprobieren</h2>
<p class="meta">Referenzergebnis${it.getestet ? ', erzeugt am ' + esc(it.getestet.datum) + ' mit ' + esc(it.getestet.modell) : ''}. Dein Ergebnis wird abweichen.</p>
<iframe src="../../apps/${it.slug}/index.html" title="Demo: ${esc(it.name)}" loading="lazy" sandbox="allow-scripts allow-same-origin"></iframe>
<p><a class="btn" href="../../apps/${it.slug}/index.html" target="_blank" rel="noopener">In neuem Tab öffnen</a></p>
<p class="meta">Der Code der Demo-Apps wurde mit Claude (Anthropic) erzeugt und vom Autor zusammengestellt und geprüft. Er steht unter der MIT-Lizenz.</p>`
    : `<h2>Ausprobieren</h2><p class="meta">Die Demo folgt.</p>`;
  const probe = it.probe.length
    ? `<h2>Probe</h2>${it.entwurf ? '<p class="meta">Entwurf, noch nicht mit dem Prompt getestet.</p>' : ''}<ul>${it.probe.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  const variante = it.variante.length
    ? `<h2>Variante</h2><ul>${it.variante.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  const hinweise = it.hinweise.length
    ? `<div class="box"><strong>Hinweise</strong><ul>${it.hinweise.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '';
  const test = it.getestet
    ? `<p class="meta">Getestet am ${esc(it.getestet.datum)} mit ${esc(it.getestet.modell)}.</p>` : '';
  const body = `<h1>${bereich === 'beispiele' ? 'Beispiel-App ' + nr + ': ' : 'Baustein ' + nr + ': '}${esc(it.name)}</h1>
<p class="meta">${esc(it.gruppe)} · Stufe: ${STUFE[it.schwierigkeit]} · Technik: ${esc(it.technik)}</p>
<h2>Ziel</h2><p>${esc(it.ziel)}</p>
${demo}
<h2>Prompt</h2>
<pre id="prompt">${esc(it.prompt)}</pre><button type="button" data-p="prompt">Prompt kopieren</button>
${bausteine(it.prompt)}
${probe}${variante}${hinweise}${test}
<p class="meta">Stand der Seite: ${esc(data.stand)}</p>`;
  return page({ title: `${it.name} – Vom Chat zur App`, canonical: url, up: '../../', body, withCopy: true });
}

function zeile(it, bereich) {
  return `<tr><td>${it.nr}</td><td><a href="${bereich === 'beispiele' ? '' : '../begleitprojekt/'}${it.slug}/">${esc(it.name)}</a></td><td>${STUFE[it.schwierigkeit]}</td><td>${esc(it.technik)}</td></tr>`;
}

function uebersicht() {
  const gruppen = [...new Set(data.beispiele.map(i => i.gruppe))];
  const tabellen = gruppen.map(g => `<h2>${esc(g)}</h2>
<table><thead><tr><th>Nr.</th><th>Name</th><th>Stufe</th><th>Technik</th></tr></thead><tbody>
${data.beispiele.filter(i => i.gruppe === g).map(i => zeile(i, 'beispiele')).join('\n')}
</tbody></table>`).join('\n');
  const begleit = `<h2>Begleitprojekt Übungsbegleiter</h2>
<table><thead><tr><th>Baustein</th><th>Name</th><th>Stufe</th><th>Technik</th></tr></thead><tbody>
${data.begleitprojekt.map(i => zeile(i, 'begleitprojekt').replace('href="../begleitprojekt/', 'href="../begleitprojekt/')).join('\n')}
</tbody></table>`;
  const body = `<h1>Zwölf starke Beispiel-Apps zum Nachbauen</h1>
<p>Zu jeder Beispiel-App aus Kapitel 10 findest du hier den Prompt zum Kopieren, eine Probe und, soweit vorhanden, eine Demo zum Ausprobieren.</p>
${tabellen}
${begleit}
<p class="meta">Stand: ${esc(data.stand)}</p>`;
  return page({ title: 'Beispiel-Apps – Vom Chat zur App', canonical: `${data.basisUrl}/beispiele/`, up: '../', body, withCopy: false });
}

function schreibe(pfad, inhalt) {
  mkdirSync(dirname(join(root, pfad)), { recursive: true });
  writeFileSync(join(root, pfad), inhalt);
}

schreibe('beispiele/index.html', uebersicht());
for (const it of data.beispiele) schreibe(`beispiele/${it.slug}/index.html`, detail(it, 'beispiele'));
for (const it of data.begleitprojekt) schreibe(`begleitprojekt/${it.slug}/index.html`, detail(it, 'begleitprojekt'));
console.log(`OK: ${data.beispiele.length + data.begleitprojekt.length} Detailseiten und die Übersicht erzeugt.`);
