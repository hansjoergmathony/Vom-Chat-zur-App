(function () {
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('button[data-p]');
    if (!b) return;
    var el = document.getElementById(b.dataset.p);
    if (!el) return;
    var old = b.textContent;
    function done(m) {
      b.textContent = m;
      setTimeout(function () { b.textContent = old; }, 1800);
    }
    function sel() {
      var r = document.createRange();
      r.selectNodeContents(el);
      var s = getSelection();
      s.removeAllRanges();
      s.addRange(r);
      done('Markiert – jetzt Strg+C bzw. Cmd+C');
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(el.textContent).then(function () { done('Kopiert'); }, sel);
    } else sel();
  });

  var suche = document.getElementById('suche');
  if (!suche) return;
  var leer = document.getElementById('suche-leer');
  var kapitelNav = document.querySelector('.kapitel-nav');

  suche.addEventListener('input', function () {
    var q = suche.value.trim().toLowerCase();
    var sichtbar = 0;
    document.querySelectorAll('.kapitel').forEach(function (kap) {
      var n = 0;
      kap.querySelectorAll('.prompt-karte').forEach(function (karte) {
        var treffer = !q || karte.textContent.toLowerCase().indexOf(q) !== -1;
        karte.hidden = !treffer;
        if (treffer) n += 1;
      });
      kap.hidden = Boolean(q) && n === 0;
      sichtbar += n;
    });
    if (leer) leer.hidden = !q || sichtbar > 0;
    if (kapitelNav) kapitelNav.hidden = Boolean(q);
  });
})();
