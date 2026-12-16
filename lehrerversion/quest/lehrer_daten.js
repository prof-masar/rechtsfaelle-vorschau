/* Lehrerversion der Recht Quest (Vorschau) – Datenzugriff.
   Liest nur die vorhandenen Falldaten (kurzfaelle.js, muster.js, fall1.js … fall14.js), die Gliederung (gliederung.js)
   und die Paragraphen-Wortlaute (paragraphen_daten.js). Es wird kein Inhalt verändert, ergänzt oder umformuliert. */
(function () {
  "use strict";
  var G = window.RQ_GLIEDERUNG || { bereiche: [] };
  var kurz = window.KURZFAELLE || [], muster = window.MUSTERFAELLE || [], lang = window.FAELLE || [];

  function fallZuCode(code) {
    var i, m = /^F(\d+)$/.exec(code);
    if (m) { for (i = 0; i < lang.length; i++) if (lang[i].id.indexOf("recht-fall" + m[1] + "-") === 0) return lang[i]; return null; }
    var list = /^M\d+$/.test(code) ? muster : kurz;
    for (i = 0; i < list.length; i++) if (list[i].kennung === code) return list[i];
    return null;
  }
  function istLang(f) { return lang.indexOf(f) >= 0; }

  var bereiche = [], nachCode = {};
  G.bereiche.forEach(function (b, bi) {
    var B = { nr: bi + 1, name: b.name, zeile: b.zeile, themen: [] };
    (b.themen || []).forEach(function (t) {
      var T = { nr: B.themen.length + 1, name: t.name, sub: t.sub, bereich: B, faelle: [] };
      (t.faelle || []).forEach(function (code) {
        var f = fallZuCode(code);
        if (!f || nachCode[code]) return;
        var F = { code: code, nr: T.faelle.length + 1, daten: f, thema: T, lang: istLang(f), muster: !!f.muster };
        T.faelle.push(F); nachCode[code] = F;
      });
      if (T.faelle.length) B.themen.push(T);
    });
    if (B.themen.length) bereiche.push(B);
  });

  /* Demo ohne Code: die ersten 4 Themen sind offen – genau wie in der Recht Quest (app.js). */
  var DEMO_THEMEN = 4, demoThemen = [];
  bereiche.forEach(function (B) { B.themen.forEach(function (T) { if (demoThemen.length < DEMO_THEMEN) demoThemen.push(T); }); });
  function demoAn() { var L = window.RQ_LIZENZ; return !!(L && L.demoAktiv && !L.frei()); }
  function themaZu(T) { return demoAn() && demoThemen.indexOf(T) < 0; }
  function bereichZu(B) { return demoAn() && !B.themen.some(function (T) { return demoThemen.indexOf(T) >= 0; }); }

  /* Paragraphen-Wortlaute zu einem Text bzw. zu einer Quellenangabe */
  var paraGes = null;
  function paraData() { return window.PARAGRAPHEN && window.PARAGRAPHEN.p ? window.PARAGRAPHEN : null; }
  function zitate(text) {
    var D = paraData();
    if (!D || !window.RQParagraphen) return [];
    if (!paraGes) { paraGes = {}; Object.keys(D.formen || {}).forEach(function (k) { paraGes[k] = { formen: D.formen[k] }; }); }
    try { return window.RQParagraphen.parse(String(text || ""), paraGes).filter(function (it) { return it.gesetz && D.p[window.RQParagraphen.key(it)]; }); }
    catch (e) { return []; }
  }
  function wortlaut(it) { var D = paraData(); return D ? D.p[window.RQParagraphen.key(it)] : null; }
  function gesetzName(it) { var D = paraData(); var g = D && (D.gesetze || {})[it.gesetz]; return (g && g.name) || it.gesetz; }
  function zitatText(text, it) { return String(text).slice(it.start, it.end).replace(/\s+/g, " ").trim(); }

  window.RQ_LEHRER = { bereiche: bereiche, nachCode: nachCode, demoThemen: demoThemen, demoAn: demoAn, themaZu: themaZu, bereichZu: bereichZu,
    zitate: zitate, wortlaut: wortlaut, gesetzName: gesetzName, zitatText: zitatText, paraData: paraData };
})();
