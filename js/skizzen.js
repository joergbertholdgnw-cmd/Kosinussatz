// Planfiguren zu den Aufgaben. Die Dreiecke werden aus den gegebenen Längen maßstäblich konstruiert,
// beschriftet sind nur die gegebenen Stücke und die gesuchte Größe (nie das Ergebnis).
(function () {
  const B = 320, H = 230, RAND_X = 48, RAND_Y = 30;
  const rad = (g) => (g * Math.PI) / 180;
  const T = (x, y, text, extra = "") => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" ${extra}>${text}</text>`;

  // Punkt aus zwei Abständen: C liegt im Abstand b von A und a von B, oberhalb von AB
  function dritterPunkt(A, Bp, b, a, unten) {
    const dx = Bp[0] - A[0], dy = Bp[1] - A[1], c = Math.hypot(dx, dy);
    const x = (b * b + c * c - a * a) / (2 * c), h = Math.sqrt(Math.max(0, b * b - x * x)) * (unten ? -1 : 1);
    return [A[0] + (dx * x - dy * h) / c, A[1] + (dy * x + dx * h) / c];
  }

  /*
   * Allgemeine Figur in Modellkoordinaten (y nach oben), wird in die Zeichenfläche eingepasst.
   * o.punkte: { Name: [x, y] }
   * o.flaechen: [[Namen…, klasse]]           gefüllte Vielecke
   * o.strecken: [[P, Q, text, klasse, seite]] seite = 1 / −1 legt die Beschriftungsseite fest
   * o.winkel:   [[Scheitel, P, Q, text, hervor]]
   * o.namen:    Punktnamen, die beschriftet werden (Standard: alle)
   * o.extra:    (p) => SVG, p(Name) bzw. p([x, y]) liefert Bildschirmkoordinaten
   */
  function figur(o) {
    const P = o.punkte, liste = Object.values(P).concat(o.zusatzRahmen || []);
    const xs = liste.map((q) => q[0]), ys = liste.map((q) => q[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const hoehe = o.hoehe || H;
    const m = Math.min((B - 2 * RAND_X) / (maxX - minX || 1), (hoehe - 2 * RAND_Y) / (maxY - minY || 1));
    const ox = (B - (maxX - minX) * m) / 2, oy = (hoehe - (maxY - minY) * m) / 2;
    const p = (q) => { const k = typeof q === "string" ? P[q] : q; return [ox + (k[0] - minX) * m, hoehe - oy - (k[1] - minY) * m]; };
    const namen = Object.keys(P).filter((n) => !o.namen || o.namen.includes(n));
    const sx = namen.reduce((s, n) => s + p(n)[0], 0) / namen.length, sy = namen.reduce((s, n) => s + p(n)[1], 0) / namen.length;

    let g = o.extraUnten ? o.extraUnten(p) : "";
    for (const f of o.flaechen || []) {
      const klasse = f[f.length - 1], ecken = f.slice(0, -1);
      g += `<path d="M${ecken.map((n) => p(n).map((v) => v.toFixed(1)).join(" ")).join(" L")} Z" class="${klasse}"/>`;
    }
    for (const [s, t, , klasse] of o.strecken || []) {
      const [x1, y1] = p(s), [x2, y2] = p(t);
      g += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="${klasse || ""}"/>`;
    }
    for (const [v, a, b, text, hervor] of o.winkel || []) {
      const [vx, vy] = p(v), [ax, ay] = p(a), [bx, by] = p(b);
      const wa = Math.atan2(ay - vy, ax - vx), wb = Math.atan2(by - vy, bx - vx);
      let d = wb - wa; while (d <= -Math.PI) d += 2 * Math.PI; while (d > Math.PI) d -= 2 * Math.PI;
      const r = hervor ? 24 : 20;
      const x1 = vx + r * Math.cos(wa), y1 = vy + r * Math.sin(wa), x2 = vx + r * Math.cos(wa + d), y2 = vy + r * Math.sin(wa + d);
      g += `<path d="M${vx.toFixed(1)} ${vy.toFixed(1)} L${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${x2.toFixed(1)} ${y2.toFixed(1)} Z" class="winkelbogen ${hervor ? "hervor" : ""}"/>`;
      if (text) {
        const wm = wa + d / 2, rt = r + 14 + Math.min(18, text.length * 2.2);
        g += T(vx + rt * Math.cos(wm), vy + rt * Math.sin(wm) + 5, text, `text-anchor="middle" class="winkel${hervor ? " hervor" : ""}"`);
      }
    }
    for (const [s, t, text, klasse, seite, anteil = 0.5] of o.strecken || []) {
      if (!text) continue;
      const [x1, y1] = p(s), [x2, y2] = p(t), mx = x1 + (x2 - x1) * anteil, my = y1 + (y2 - y1) * anteil, l = Math.hypot(x2 - x1, y2 - y1) || 1;
      let nx = -(y2 - y1) / l, ny = (x2 - x1) / l;
      if (seite ? seite < 0 : nx * (mx - sx) + ny * (my - sy) < 0) { nx = -nx; ny = -ny; }
      // Abstand so, dass das Textfeld (Breite ≈ 7 px je Zeichen, Höhe 14 px) die Seite nicht berührt
      const abstand = 6 + Math.abs(nx) * text.length * 3.6 + Math.abs(ny) * 8;
      const gesucht = text.includes("?");
      g += T(mx + nx * abstand, my + ny * abstand + 5, text, `text-anchor="middle"${gesucht || /akzent/.test(klasse || "") ? ' class="gesucht"' : ""}`);
    }
    for (const n of namen) {
      const [x, y] = p(n), dx = x - sx, dy = y - sy, l = Math.hypot(dx, dy) || 1;
      g += T(x + (dx / l) * 14, y + (dy / l) * 14 + 5, n, 'text-anchor="middle" class="name"');
    }
    if (o.extra) g += o.extra(p);
    return `<svg viewBox="0 0 ${B} ${hoehe}" class="skizze-svg" role="img" aria-label="${o.label || "Planfigur"}">${g}</svg>`;
  }

  // Dreieck ABC aus den Seitenlängen a, b, c (a liegt A gegenüber usw.)
  function planfigur(o) {
    const [a, b, c] = o.seiten, n = o.namen || ["A", "B", "C"];
    const punkte = { [n[0]]: [0, 0], [n[1]]: [c, 0] };
    punkte[n[2]] = dritterPunkt([0, 0], [c, 0], b, a);
    const t = o.text || {}, hv = o.hervor || [], wh = o.winkelHervor || [];
    const seiteKlasse = (s) => (hv.includes(s) ? "akzent" : "");
    const w = o.winkel || {};
    const winkelListe = [[n[0], n[1], n[2], "A"], [n[1], n[2], n[0], "B"], [n[2], n[0], n[1], "C"]]
      .filter(([, , , k]) => w[k] !== undefined || wh.includes(k)).map(([v, p1, p2, k]) => [v, p1, p2, w[k] || "", wh.includes(k)]);
    // Beschreibung für Screenreader aus den Beschriftungen, z. B. „Dreieck ABC; Seite a: a = ?; Winkel bei A: 60°“
    const teile = [["a", n[1] + n[2]], ["b", n[2] + n[0]], ["c", n[0] + n[1]]].filter(([k]) => t[k]).map(([k, s]) => `Seite ${s}: ${t[k]}`)
      .concat(winkelListe.filter((x) => x[3]).map((x) => `Winkel bei ${x[0]}: ${x[3]}`));
    return figur({
      punkte, label: o.label || `Planfigur Dreieck ${n.join("")}; ${teile.join("; ")}`.replace(/\?/g, "gesucht"),
      flaechen: [[n[0], n[1], n[2], "flaeche-hell"]],
      strecken: [[n[1], n[2], t.a, seiteKlasse("a")], [n[2], n[0], t.b, seiteKlasse("b")], [n[0], n[1], t.c, seiteKlasse("c")]],
      winkel: winkelListe,
      extra: o.extra, extraUnten: o.extraUnten, zusatzRahmen: o.zusatzRahmen, hoehe: o.hoehe
    });
  }

  // ───────────── Sachskizzen (aus den Zahlen des jeweiligen Zahlensatzes) ─────────────
  const seiteSWS = (x, y, w) => Math.sqrt(x * x + y * y - 2 * x * y * Math.cos(rad(w)));

  function teich({ PA, PB, w }) {
    return planfigur({
      seiten: [PB, PA, seiteSWS(PA, PB, w)], namen: ["A", "B", "P"], label: `Skizze Teich: von P aus gemessen PA = ${PA} m, PB = ${PB} m, Winkel bei P ${w}°; gesucht die Teichlänge AB`,
      text: { a: `${PB} m`, b: `${PA} m`, c: "?" }, winkel: { C: `${w}°` }, hervor: ["c"],
      extraUnten: (p) => {
        const [ax, ay] = p("A"), [bx, by] = p("B"), mx = (ax + bx) / 2, my = (ay + by) / 2;
        const wi = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI, l = Math.hypot(bx - ax, by - ay);
        return `<ellipse cx="${mx.toFixed(1)}" cy="${(my + 6).toFixed(1)}" rx="${(l / 2 + 4).toFixed(1)}" ry="20" transform="rotate(${wi.toFixed(1)} ${mx.toFixed(1)} ${(my + 6).toFixed(1)})" class="flaeche-wasser"/>`;
      }
    });
  }

  function schiffe({ s1, s2, w }) {
    return planfigur({
      seiten: [s2, s1, seiteSWS(s1, s2, w)], namen: ["F", "S", "H"], label: `Skizze: Kurse von Fähre F und Segelboot S ab Hafen H schließen ${w}° ein; gesucht der Abstand FS`,
      text: { a: "Segelboot", b: "Fähre", c: "Abstand ?" }, winkel: { C: `${w}°` }, hervor: ["c"] });
  }

  function parallelogramm({ a, b, w, hervor }) {
    const D = [b * Math.cos(rad(w)), b * Math.sin(rad(w))];
    const punkte = { A: [0, 0], B: [a, 0], C: [a + D[0], D[1]], D };
    const flaeche = hervor === "f" ? [["A", "B", "D", "flaeche-hell"]] : hervor === "e" ? [["A", "B", "C", "flaeche-hell"]] : [["A", "B", "C", "D", "flaeche-hell"]];
    return figur({
      punkte, flaechen: flaeche, label: `Parallelogramm ABCD mit AB = ${a} cm, AD = ${b} cm, Winkel bei A ${w}°; Diagonalen e = AC und f = BD${hervor ? `, gesucht ${hervor}` : ""}`,
      strecken: [["A", "B", `${a} cm`], ["B", "C", hervor === "e" ? `${b} cm` : ""], ["C", "D", ""], ["D", "A", `${b} cm`],
        ["B", "D", "f", hervor === "f" ? "akzent" : "gestrichelt", 1, 0.25], ["A", "C", "e", hervor === "e" ? "akzent" : "gestrichelt", -1, hervor === "e" ? 0.86 : 0.72]],
      winkel: [["A", "B", "D", `${w}°`]].concat(hervor === "e" ? [["B", "C", "A", "aus a", true]] : [])
    });
  }

  // Herleitung: Dreieck ABD mit dem Lot von D auf AB (Fußpunkt F)
  function herleitung({ a, b, w }) {
    const D = [b * Math.cos(rad(w)), b * Math.sin(rad(w))], F = [D[0], 0];
    return figur({
      punkte: { A: [0, 0], B: [a, 0], D, F }, label: `Dreieck ABD mit AB = ${a} cm, AD = ${b} cm, Winkel bei A ${w}°; Lot von D auf AB mit Fußpunkt F, Höhe h = DF; f = BD`,
      flaechen: [["A", "B", "D", "flaeche-hell"]],
      strecken: [["A", "F", "AF", "akzent", 1], ["F", "B", "FB", "", 1], ["A", "D", `${b} cm`], ["B", "D", "f", "akzent"], ["D", "F", "h", "akzent gestrichelt", -1]],
      winkel: [["A", "B", "D", `${w}°`]],
      extra: (p) => {
        const [fx, fy] = p("F"), k = 9;
        return `<path d="M${(fx + k).toFixed(1)} ${fy.toFixed(1)} L${(fx + k).toFixed(1)} ${(fy - k).toFixed(1)} L${fx.toFixed(1)} ${(fy - k).toFixed(1)}" class="duenn"/>`;
      }
    });
  }

  function tunnel({ CA, CB, w }) {
    return planfigur({
      seiten: [CB, CA, seiteSWS(CA, CB, w)], namen: ["A", "B", "C"], label: `Skizze Tunnel: CA = ${CA} m, CB = ${CB} m, Winkel bei C ${w}°; gesucht die Tunnellänge AB durch den Berg`,
      text: { a: `${CB} m`, b: `${CA} m`, c: "Tunnel ?" }, winkel: { C: `${w}°` }, hervor: ["c"],
      extraUnten: (p) => {
        const [ax, ay] = p("A"), [bx, by] = p("B");
        const mx = (ax + bx) / 2;
        return `<path d="M${(ax - 12).toFixed(1)} ${ay.toFixed(1)} Q ${mx.toFixed(1)} ${(ay - 90).toFixed(1)} ${(bx + 12).toFixed(1)} ${by.toFixed(1)} Z" class="flaeche-gruen"/>` +
          T(mx, ay - 22, "Berg", 'text-anchor="middle" class="klein"');
      }
    });
  }

  function grundstueck({ AB, BC, CD, DA, AC }) {
    const A = [0, 0], Bp = [AB, 0], C = dritterPunkt(A, Bp, AC, BC), D = dritterPunkt(A, C, DA, CD);
    return figur({
      punkte: { A, B: Bp, C, D }, flaechen: [["A", "B", "C", "D", "flaeche-gruen"]], label: `Grundstück ABCD: AB = ${AB} m, BC = ${BC} m, CD = ${CD} m, DA = ${DA} m, Diagonale AC = ${AC} m; gesucht die Winkel bei B und D`,
      strecken: [["A", "B", `${AB} m`], ["B", "C", `${BC} m`], ["C", "D", `${CD} m`], ["D", "A", `${DA} m`], ["A", "C", `${AC} m`, "gestrichelt", -1]],
      winkel: [["B", "C", "A", "?", true], ["D", "A", "C", "?", true]]
    });
  }

  function ssw({ a, b, w }) {
    const C = [b * Math.cos(rad(w)), b * Math.sin(rad(w))];
    const p2 = b * Math.cos(rad(w)), wq = Math.sqrt(p2 * p2 - (b * b - a * a));
    const punkte = { A: [0, 0], C, "B₂": [p2 - wq, 0], "B₁": [p2 + wq, 0] };
    return figur({
      label: `Planfigur SsW: AC = b = ${b} cm, Winkel bei A ${w}°, Kreisbogen um C mit Radius a = ${a} cm schneidet die Gerade in B₁ und B₂; gesucht c₁ = AB₁ und c₂ = AB₂`,
      punkte, zusatzRahmen: [[C[0], -0.2 * b]],
      flaechen: [["A", "B₁", "C", "flaeche-hell"]],
      strecken: [["A", "C", `b = ${b} cm`], ["C", "B₁", `a = ${a} cm`], ["C", "B₂", "", "gestrichelt"],
        ["A", "B₁", "c₁ = ?", "akzent", 1, 0.72], ["A", "B₂", "c₂", "akzent", 1, 0.4]],
      winkel: [["A", "B₁", "C", `${w}°`]],
      // Kreisbogen um C mit Radius a durch B₂ und B₁, an beiden Enden etwas verlängert
      extra: (p) => {
        const [cx, cy] = p("C"), [b1x, b1y] = p("B₁"), [b2x, b2y] = p("B₂"), r = Math.hypot(b1x - cx, b1y - cy);
        const w1 = Math.atan2(b1y - cy, b1x - cx) - 0.3, w2 = Math.atan2(b2y - cy, b2x - cx) + 0.12;
        const punkt = (x) => `${(cx + r * Math.cos(x)).toFixed(1)} ${(cy + r * Math.sin(x)).toFixed(1)}`;
        return `<path d="M${punkt(w1)} A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${punkt(w2)}" class="duenn gestrichelt"/>`;
      }
    });
  }

  function fussball({ sl, sr, mitte }) {
    const L = [0, 0], R = [7.32, 0], S = dritterPunkt(L, R, sl, sr, true), M = [3.66, 0];
    const punkte = mitte ? { L, R, S, M } : { L, R, S };
    return figur({
      label: mitte ? `Skizze Fußballtor: Spielerin S, Pfosten L und R, Tormitte M; SL = ${sl} m, LM = 3,66 m, Winkel bei L aus b; gesucht SM` : `Skizze Fußballtor: Spielerin S, Torpfosten L und R, SL = ${sl} m, SR = ${sr} m, Torbreite 7,32 m; gesucht der Schusswinkel bei S`,
      punkte, zusatzRahmen: [[-2, 2], [9.3, 2]],
      flaechen: [["L", "R", "S", "flaeche-gruen"]],
      strecken: [["L", "R", mitte ? "" : "7,32 m", "dick"], ["S", "L", `${sl} m`], ["S", "R", `${sr} m`]].concat(mitte ? [["S", "M", "?", "akzent"]] : []),
      winkel: mitte ? [["L", "R", "S", "aus b"]] : [["S", "L", "R", "?", true]],
      extra: (p) => {
        const [lx, ly] = p([-2, 0]), [rx] = p([9.3, 0]);
        return `<line x1="${lx.toFixed(1)}" y1="${ly.toFixed(1)}" x2="${rx.toFixed(1)}" y2="${ly.toFixed(1)}" class="duenn gestrichelt"/>` +
          T(rx + 4, ly + 4, "Torlinie", 'class="klein"');
      }
    });
  }

  // Gelenk für den Schieberegler in Aufgabe 3: fester Maßstab, damit man das Wachsen von c sieht
  function gelenk({ a, b, gamma }) {
    const c = seiteSWS(a, b, gamma);
    return planfigur({
      seiten: [a, b, c], text: { a: `a = ${a} cm`, b: `b = ${b} cm`, c: "c" }, winkel: { C: "" }, hervor: ["c"],
      zusatzRahmen: [[0, 0], [a + b, 0], [0, Math.min(a, b) * 0.9]],
      label: `Gelenk mit a = ${a} cm und b = ${b} cm, Winkel γ = ${Math.round(gamma)}°`
    });
  }

  const SKIZZEN = { teich, schiffe, parallelogramm, herleitung, tunnel, grundstueck, ssw, fussball, gelenk };

  // Skizze zu einer Aufgabe oder Teilaufgabe: Sachskizze ({ art, … }) oder Angaben für eine Planfigur
  function skizze(angabe) {
    if (!angabe) return "";
    return angabe.art ? SKIZZEN[angabe.art](angabe) : planfigur(angabe);
  }

  window.SKIZZEN = SKIZZEN;
  window.skizze = skizze;
})();
