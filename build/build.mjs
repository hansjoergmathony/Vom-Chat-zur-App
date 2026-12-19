// Erzeugt beispiele/ und begleitprojekt/ aus data/beispiele.json.
// Aufruf im Hauptordner der Webseite:  node build/build.mjs
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(join(root, 'data', 'beispiele.json'), 'utf8'));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const STUFE = { 1: 'Einsteiger', 2: 'Mittel', 3: 'Profi' };

function kopf(up, aktuell) {
  const prompts = aktuell === 'prompts' ? ' aria-current="page"' : '';
  const apps = aktuell === 'apps' ? ' aria-current="page"' : '';
  const begleit = aktuell === 'begleit' ? ' aria-current="page"' : '';
  return `<a class="skip" href="#inhalt">Zum Inhalt</a>
<header class="kopf">
  <div class="kopf-innen">
    <a class="marke" href="${up}index.html">
      <span class="marke-titel">Vom Chat zur App</span>
      <span class="marke-unter">Claude Artefakte in der Praxis</span>
    </a>
    <nav class="nav" aria-label="Hauptnavigation">
      <a href="${up}index.html"${prompts}>Prompts</a>
      <a href="${up}beispiele/"${apps}>Beispiel-Apps</a>
      <a href="${up}beispiele/#begleitprojekt"${begleit}>Begleitprojekt</a>
    </nav>
  </div>
</header>`;
}

function page({ title, canonical, up, body, withCopy, aktuell, beschreibung }) {
  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(beschreibung)}">
<link rel="canonical" href="${esc(canonical)}">
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${up}styles.css?v=20261219b">
</head>
<body>
${kopf(up, aktuell)}
<main class="wrap" id="inhalt">
${body}
</main>
<footer class="fuss">
  <div class="fuss-innen">
    <p>Dieses Angebot ist nicht von Anthropic autorisiert, gesponsert oder geprüft.</p>
    <p><a href="${up}impressum.html">Impressum</a> · <a href="${up}datenschutz.html">Datenschutz</a></p>
  </div>
</footer>
${withCopy ? `<script src="${up}site.js"></script>` : ''}
</body>
</html>
`;
}

// Zerlegt einen Prompt nach den vier Bausteinen (nur für die Anzeige, kopiert wird der Originaltext).
function bausteine(p) {
  const m = p.match(/^(.*?)\s*Ziel:\s*(.*?)\s*Inhalte:\s*(.*?)\s*Oberfläche:\s*(.*?)\s*Grenzen:\s*(.*)$/s);
  if (!m) return '';
  const rows = [['Auftrag', m[1]], ['Ziel', m[2]], ['Inhalte', m[3]], ['Oberfläche', m[4]], ['Grenzen', m[5]]];
  return `<details class="bausteine kasten"><summary>Aufbau nach den vier Bausteinen</summary><dl>${rows.map(([k, v]) => `<dt><strong>${k}</strong></dt><dd>${esc(v)}</dd>`).join('')}</dl></details>`;
}

function detail(it, bereich) {
  const demoPfad = join(root, 'apps', it.slug, 'index.html');
  const hatDemo = existsSync(demoPfad);
  const url = `${data.basisUrl}/${bereich}/${it.slug}/`;
  const nr = it.nr;
  const demo = hatDemo
    ? `<section class="abschnitt">
<h2>Ausprobieren</h2>
<p class="meta">Referenzergebnis${it.getestet ? ', erzeugt am ' + esc(it.getestet.datum) + ' mit ' + esc(it.getestet.modell) : ''}. Dein Ergebnis wird abweichen.</p>
<div class="demo-rahmen"><iframe src="../../apps/${it.slug}/index.html" title="Demo: ${esc(it.name)}" loading="lazy" sandbox="allow-scripts allow-same-origin allow-forms"></iframe></div>
<p><a class="btn" href="../../apps/${it.slug}/index.html" target="_blank" rel="noopener">In neuem Tab öffnen</a></p>
<p class="meta">Dies ist ein Beispielergebnis. Wenn du den Auftrag selbst bei Claude eingibst, sieht deines etwas anders aus.</p>
<p class="meta">Der Code der Demo-Apps wurde mit Claude (Anthropic) erzeugt und vom Autor zusammengestellt und geprüft. Er steht unter der MIT-Lizenz.</p>
</section>`
    : `<section class="abschnitt"><h2>Ausprobieren</h2><p class="meta">Die Demo folgt.</p></section>`;
  const probe = it.probe.length
    ? `<section class="abschnitt"><h2>Probe</h2>${it.entwurf ? '<p class="meta">Entwurf, noch nicht mit dem Prompt getestet.</p>' : ''}<ul>${it.probe.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>` : '';
  const variante = it.variante.length
    ? `<section class="abschnitt"><h2>Variante</h2><ul>${it.variante.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>` : '';
  const hinweise = it.hinweise.length
    ? `<div class="kasten hinweis"><strong>Hinweise</strong><ul>${it.hinweise.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '';
  const test = it.getestet
    ? `<p class="meta">Getestet am ${esc(it.getestet.datum)} mit ${esc(it.getestet.modell)}.</p>` : '';
  const body = `<p class="meta"><a href="${bereich === 'beispiele' ? '../' : '../../beispiele/'}">Alle Beispiel-Apps</a></p>
<h1>${bereich === 'beispiele' ? 'Beispiel-App ' + nr + ': ' : 'Baustein ' + nr + ': '}${esc(it.name)}</h1>
<p class="kennzeichen"><span>${esc(it.gruppe)}</span><span>Stufe: ${STUFE[it.schwierigkeit]}</span><span>Technik: ${esc(it.technik)}</span></p>
<section class="abschnitt"><h2>Ziel</h2><p>${esc(it.ziel)}</p></section>
${demo}
<section class="abschnitt">
<h2>Prompt</h2>
<article class="prompt-karte">
<pre id="prompt">${esc(it.prompt)}</pre>
<div class="karte-aktionen"><button type="button" data-p="prompt">Prompt kopieren</button></div>
</article>
${bausteine(it.prompt)}
</section>
${probe}${variante}${hinweise}${test}
<p class="meta">Stand der Seite: ${esc(data.stand)}</p>`;
  return page({
    title: `${it.name} – Vom Chat zur App`,
    canonical: url,
    up: '../../',
    body,
    withCopy: true,
    aktuell: bereich === 'begleitprojekt' ? 'begleit' : 'apps',
    beschreibung: `${it.name}: ${it.ziel}`
  });
}

function karte(it, href) {
  const hatDemo = existsSync(join(root, 'apps', it.slug, 'index.html'));
  return `<a class="app-karte" href="${href}">
<span class="app-nr">${esc(String(it.nr))}</span>
<strong>${esc(it.name)}</strong>
<span class="meta">${esc(it.ziel)}</span>
<span class="meta">${STUFE[it.schwierigkeit]} · ${esc(it.technik)}${hatDemo ? ' · Demo vorhanden' : ''}</span>
</a>`;
}

function uebersicht() {
  const gruppen = [...new Set(data.beispiele.map(i => i.gruppe))];
  const bloecke = gruppen.map(g => `<section class="abschnitt">
<h2>${esc(g)}</h2>
<div class="app-raster">
${data.beispiele.filter(i => i.gruppe === g).map(i => karte(i, `${i.slug}/`)).join('\n')}
</div>
</section>`).join('\n');
  const begleit = `<section class="abschnitt" id="begleitprojekt">
<h2>Begleitprojekt Übungsbegleiter</h2>
<div class="app-raster">
${data.begleitprojekt.map(i => karte(i, `../begleitprojekt/${i.slug}/`)).join('\n')}
</div>
</section>`;
  const body = `<p class="kicker">Kapitel 10</p>
<h1>Zwölf starke Beispiel-Apps zum Nachbauen</h1>
<p class="lead">Zu jeder Beispiel-App findest du den Prompt zum Kopieren, eine Probe und, soweit vorhanden, eine Demo zum Ausprobieren.</p>
${bloecke}
${begleit}
<p class="meta">Stand: ${esc(data.stand)}</p>`;
  return page({
    title: 'Beispiel-Apps – Vom Chat zur App',
    canonical: `${data.basisUrl}/beispiele/`,
    up: '../',
    body,
    withCopy: false,
    aktuell: 'apps',
    beschreibung: 'Zwölf Beispiel-Apps aus dem Buch Vom Chat zur App, mit Prompts, Proben und Demos.'
  });
}

function schreibe(pfad, inhalt) {
  mkdirSync(dirname(join(root, pfad)), { recursive: true });
  writeFileSync(join(root, pfad), inhalt);
}

schreibe('beispiele/index.html', uebersicht());
for (const it of data.beispiele) schreibe(`beispiele/${it.slug}/index.html`, detail(it, 'beispiele'));
for (const it of data.begleitprojekt) schreibe(`begleitprojekt/${it.slug}/index.html`, detail(it, 'begleitprojekt'));
console.log(`OK: ${data.beispiele.length + data.begleitprojekt.length} Detailseiten und die Übersicht erzeugt.`);
