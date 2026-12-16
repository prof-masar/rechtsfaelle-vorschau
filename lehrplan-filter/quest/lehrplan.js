/* Lehrerversion der Recht Quest – Filter „Lehrplan“.
   Die Lehrkraft wählt einmal Schulform und Jahrgang. Die Wahl bleibt nur in diesem Browser (localStorage), kein Server, keine Schülerdaten.
   Passende Themen und Fälle werden markiert und nach oben sortiert; alle anderen bleiben erreichbar. Ohne Wahl gilt „Alle“. */
(function () {
  "use strict";
  var DATEN = window.RQ_LEHRPLAN_DATEN || { faelle: {}, uebergreifend: [] };
  var KEY = "rq_lehrplan_wahl";
  function jg(text, sem) { return { t: text, sem: sem }; }
  var PLAENE = [
    { id: "A9", gruppe: "HLW", name: "HLW Sozialmanagement (A9)", jg: [jg("V. Jahrgang (9. und 10. Semester)", [9, 10]), jg("V. Jahrgang, nur 9. Semester", [9]), jg("V. Jahrgang, nur 10. Semester", [10])] },
    { id: "A5", gruppe: "HLW", name: "HLW (A5/A5a/A11)", jg: [jg("V. Jahrgang (9. und 10. Semester)", [9, 10]), jg("V. Jahrgang, nur 9. Semester", [9]), jg("V. Jahrgang, nur 10. Semester", [10])] },
    { id: "A3", gruppe: "Fachschule", name: "FS wirtschaftliche Berufe (A3/A4)", jg: [jg("3. Klasse (5. und 6. Semester)", [5, 6]), jg("3. Klasse, nur 5. Semester", [5]), jg("3. Klasse, nur 6. Semester", [6])] },
    { id: "B1", gruppe: "Tourismus", name: "Tourismus: Hotel- und Tourismusfachschule (B1/B2)", jg: [jg("3. Klasse (5. und 6. Semester)", [5, 6]), jg("3. Klasse, nur 5. Semester", [5]), jg("3. Klasse, nur 6. Semester", [6])] },
    { id: "B3", gruppe: "Tourismus", name: "Tourismus: Höhere Lehranstalt (B3)", jg: [jg("IV. und V. Jahrgang (7. bis 10. Semester)", [7, 8, 9, 10]), jg("IV. Jahrgang (7. und 8. Semester)", [7, 8]), jg("V. Jahrgang (9. und 10. Semester)", [9, 10]), jg("nur 7. Semester", [7]), jg("nur 8. Semester", [8]), jg("nur 9. Semester", [9]), jg("nur 10. Semester", [10])] },
    { id: "B4", gruppe: "Tourismus", name: "Tourismus: Aufbaulehrgang (B4/B4a)", jg: [jg("III. Jahrgang (5. und 6. Semester)", [5, 6]), jg("III. Jahrgang, nur 5. Semester", [5]), jg("III. Jahrgang, nur 6. Semester", [6])] },
    { id: "B5", gruppe: "Tourismus", name: "Tourismus: Kolleg (B5)", jg: [jg("2. bis 4. Semester", [2, 3, 4]), jg("nur 2. Semester", [2]), jg("nur 3. Semester", [3]), jg("nur 4. Semester", [4])] }
  ];
  function plan(id) { for (var i = 0; i < PLAENE.length; i++) if (PLAENE[i].id === id) return PLAENE[i]; return null; }

  function wahl() {
    var w = null;
    try { w = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { w = null; }
    if (!w || !plan(w.s)) return null;
    var P = plan(w.s), j = Number(w.j) || 0;
    if (j < 0 || j >= P.jg.length) j = 0;
    return { plan: P, j: j, sem: P.jg[j].sem };
  }
  function setzen(s, j) {
    try { if (!s) localStorage.removeItem(KEY); else localStorage.setItem(KEY, JSON.stringify({ s: s, j: j || 0 })); } catch (e) { }
  }
  function aktiv() { return !!wahl(); }
  /* Stichworte des gewählten Lehrplans für einen Fall; leere Liste = passt nicht. */
  function treffer(code, W) {
    W = W || wahl(); if (!W) return [];
    var liste = DATEN.faelle[code] || [], out = [];
    liste.forEach(function (k) { if (k[0] === W.plan.id && W.sem.indexOf(k[1]) >= 0) out.push({ sem: k[1], wort: k[2] }); });
    return out;
  }
  function passt(code, W) { return treffer(code, W).length > 0; }
  function uebergreifend(code) { return (DATEN.uebergreifend || []).indexOf(code) >= 0; }
  function beschreibung(W) { W = W || wahl(); return W ? W.plan.name + ", " + W.plan.jg[W.j].t : "Alle"; }
  /* Zahl passender Fälle in einer Liste von Fällen (Objekte mit .code). */
  function zaehlen(faelle, W) { var n = 0; faelle.forEach(function (F) { if (passt(F.code, W)) n++; }); return n; }

  function knoten(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

  /* Auswahlfeld für die Themenseite. nachher() zeichnet die Seite neu. */
  function steuerung(nachher) {
    var W = wahl();
    var box = knoten("section", "lv-lp-box" + (W ? " aktiv" : "")); box.id = "lehrplan";
    box.appendChild(knoten("h2", null, "Lehrplan"));
    box.appendChild(knoten("p", "lv-lp-hilfe", "Schulform und Jahrgang einmal wählen. Passende Themen stehen dann oben und sind markiert. Alle anderen Themen bleiben offen. Die Wahl bleibt nur in diesem Browser gespeichert."));
    var reihe = knoten("div", "lv-lp-reihe");
    var l1 = knoten("label", "lv-lp-feld"); l1.appendChild(knoten("span", null, "Schulform"));
    var s1 = knoten("select"); s1.id = "lv-lp-schulform";
    var o0 = knoten("option", null, "Alle (kein Lehrplan gewählt)"); o0.value = ""; s1.appendChild(o0);
    var gruppen = {};
    PLAENE.forEach(function (P) {
      if (!gruppen[P.gruppe]) { gruppen[P.gruppe] = knoten("optgroup"); gruppen[P.gruppe].label = P.gruppe; s1.appendChild(gruppen[P.gruppe]); }
      var o = knoten("option", null, P.name); o.value = P.id; gruppen[P.gruppe].appendChild(o);
    });
    s1.value = W ? W.plan.id : "";
    l1.appendChild(s1); reihe.appendChild(l1);
    var s2 = null;
    if (W) {
      var l2 = knoten("label", "lv-lp-feld"); l2.appendChild(knoten("span", null, "Jahrgang"));
      s2 = knoten("select"); s2.id = "lv-lp-jahrgang";
      W.plan.jg.forEach(function (J, i) { var o = knoten("option", null, J.t); o.value = String(i); s2.appendChild(o); });
      s2.value = String(W.j);
      l2.appendChild(s2); reihe.appendChild(l2);
    }
    box.appendChild(reihe);
    function neu(fokus) { nachher(); var f = document.getElementById(fokus); if (f) f.focus(); }
    s1.addEventListener("change", function () { setzen(s1.value, 0); neu("lv-lp-schulform"); });
    if (s2) s2.addEventListener("change", function () { setzen(W.plan.id, Number(s2.value)); neu("lv-lp-jahrgang"); });
    if (W) {
      var b = knoten("button", "lv-btn hell lv-lp-alle", "Alle Themen wie gewohnt zeigen"); b.type = "button";
      b.addEventListener("click", function () { setzen(null); neu("lv-lp-schulform"); });
      box.appendChild(b);
    }
    return box;
  }

  /* Kleine Markierung für einen Fall (Beamer-Kopf, Sprungliste). */
  function marke(code, W) {
    W = W || wahl(); if (!W) return null;
    if (uebergreifend(code)) return knoten("span", "lv-lp-marke ueber", "Lehrplanübergreifend");
    if (passt(code, W)) return knoten("span", "lv-lp-marke", "Passt zum Lehrplan");
    return null;
  }
  /* Ausführlicher Hinweis in der Lösungsansicht. */
  function hinweis(code, W) {
    W = W || wahl(); if (!W) return null;
    if (uebergreifend(code)) return knoten("p", "lv-lp-hinweis ueber", "Lehrplanübergreifend: Vertiefung, in keinem Recht-Lehrplan ausdrücklich genannt.");
    var t = treffer(code, W);
    if (!t.length) return knoten("p", "lv-lp-hinweis weiter", "Nicht im gewählten Lehrplan");
    var p = knoten("p", "lv-lp-hinweis");
    p.appendChild(knoten("b", null, "Passt zum Lehrplan: "));
    var teile = [], gesehen = {};
    t.forEach(function (x) { var s = x.sem + ". Semester: „" + x.wort + "“"; if (!gesehen[s]) { gesehen[s] = 1; teile.push(s); } });
    p.appendChild(document.createTextNode(teile.join("; ")));
    return p;
  }

  window.RQ_LP = { PLAENE: PLAENE, wahl: wahl, setzen: setzen, aktiv: aktiv, treffer: treffer, passt: passt, uebergreifend: uebergreifend,
    beschreibung: beschreibung, zaehlen: zaehlen, steuerung: steuerung, marke: marke, hinweis: hinweis };
})();
