/*
 * Aufgabensammlung „Kosinussatz mit Sternen“ (Jahrgang 9/10)
 *
 * Jede Aufgabe hat ein Niveau (1 = ★ Basis, 2 = ★★ Standard, 3 = ★★★ Expert),
 * jede Teilaufgabe zusätzlich ein eigenes Niveau.
 *
 * Parallelaufgaben: Jede Aufgabe hat mehrere Zahlensätze (varianten). Der erste Durchgang
 * nutzt Zahlensatz A, „Mit neuen Zahlen neu rechnen“ den nächsten (B, C, dann wieder A).
 * bau(v) erzeugt aus einem Zahlensatz Texte, Sollwerte, Lösungswege, Hilfen und Skizzen.
 * pruefungen: Bedingungen, die jeder Zahlensatz erfüllen muss (z. B. „β ist stumpf“),
 * damit Texte und Antwortmöglichkeiten stimmen. tools/pruefe-aufgaben.js prüft sie.
 *
 * Teilaufgaben:
 * satz: Welches Wissen die Teilaufgabe hauptsächlich prüft (siehe WIEDERHOLUNG unten).
 * typ: "zahl" (Standard), "auswahl" (Antwortmöglichkeiten, ein Versuch) oder
 *      "begruendung" (freie Antwort, Vergleich mit einer Musterlösung und Selbsteinschätzung).
 * wert: exakter Sollwert (aus den Angaben berechnet, nicht gerundet).
 * weg: Lösungsweg. Die App zeigt ihn vor der eigenen Antwort nur auf Wunsch („Zeige mir den
 *      Lösungsweg“); die Teilaufgabe zählt dann als nicht gelöst.
 * fehler: typische Fehlerwerte, die die App erkennt und benennt (siehe pruefen.js).
 * skizze: Planfigur (siehe skizzen.js), Teilaufgaben können eine eigene haben.
 *
 * Zusätze einer Aufgabe:
 * schaetzen: Schätzfrage vor dem Rechnen (ohne Wertung).
 * profi: Profi-Modus, nur die Endfrage ohne Zwischenschritte (teil = id der Endfrage).
 * entdecken: interaktive Darstellung (z. B. Schieberegler für den Winkel).
 */
(function () {
  const wurzel = Math.sqrt;
  const rad = (g) => (g * Math.PI) / 180;
  const grad = (b) => (b * 180) / Math.PI;
  const sin = (g) => Math.sin(rad(g));
  const cos = (g) => Math.cos(rad(g));
  const acos = (x) => grad(Math.acos(x));
  const asin = (x) => grad(Math.asin(x));
  // Zahl für Lösungswege: Komma, schmales Leerzeichen als Tausendertrennung, echtes Minuszeichen
  const z = (x, n = 2) => x.toLocaleString("de-DE", { minimumFractionDigits: n, maximumFractionDigits: n }).replace(/\./g, " ").replace("-", "−");
  // Gegebene Zahl ohne überflüssige Nullen (7,32 statt 7,32 00; 36 statt 36,00)
  const g = (x) => x.toLocaleString("de-DE", { maximumFractionDigits: 4 }).replace(/\./g, " ").replace("-", "−");

  // Seite aus SWS und Winkel aus SSS
  const seite = (x, y, w) => wurzel(x * x + y * y - 2 * x * y * cos(w));
  const winkel = (x, y, gegen) => acos((x * x + y * y - gegen * gegen) / (2 * x * y));

  // Typische Fehler bei SWS: RAD-Modus, Klammerfehler, falsches Rechenzeichen bzw. negatives cos übersehen
  function swsFehler(x, y, w, quadrat) {
    const q = (v) => (quadrat ? v : v >= 0 ? wurzel(v) : NaN);
    return [
      { code: "rad", wert: q(x * x + y * y - 2 * x * y * Math.cos(w)) },          // Gradzahl im Bogenmaß gerechnet
      { code: "klammer", wert: q((x * x + y * y - 2 * x * y) * cos(w)) },        // (x² + y² − 2xy) · cos w
      { code: w > 90 ? "stumpfMinus" : "plus", wert: q(x * x + y * y + 2 * x * y * cos(w)) }
    ].filter((f) => Number.isFinite(f.wert));
  }
  const halbVergessen = (wert) => ({ code: "spezial", wert, kurz: "½ vergessen", text: "Hast du den Faktor ½ in der Flächenformel vergessen?" });

  // Schätzfrage vor einer SWS-Rechnung mit spitzem Winkel
  const schaetzeSWS = (gesucht, wurzelText, wert, einheit, w) => ({
    frage: `Schätze zuerst, ohne zu rechnen: Ist ${gesucht} länger oder kürzer als ${wurzelText} ≈ ${z(wert, 1)} ${einheit}?`,
    optionen: [`kürzer, denn der Winkel ist mit ${w}° spitz`, "genau gleich lang, so lautet der Satz des Pythagoras", "länger, denn bei spitzen Winkeln wird etwas addiert"],
    richtig: 0,
    erklaerung: `Für spitze Winkel ist cos positiv. Der Kosinussatz zieht dann etwas ab, also ist ${gesucht} kürzer als ${wurzelText}. Prüfe dein Ergebnis gleich daran.`
  });

  const BAU = [
    // ───────────── ★ Basis ─────────────
    {
      id: 1, niveau: 1, titel: "Die dritte Seite", themen: ["SWS"],
      varianten: [{ b: 5, c: 7 }, { b: 4, c: 9 }, { b: 6, c: 8 }],
      bau: ({ b, c }) => {
        const a2 = b * b + c * c - b * c;
        return {
          einleitung: `Im Dreieck ABC sind b = ${b} cm, c = ${c} cm und der Winkel α = 60° gegeben. Der Winkel α liegt zwischen den beiden Seiten b und c, er wird von ihnen <b>eingeschlossen</b>.`,
          skizze: { seiten: [wurzel(a2), b, c], text: { a: "a = ?", b: `b = ${b} cm`, c: `c = ${c} cm` }, winkel: { A: "60°" }, hervor: ["a"] },
          teile: [
            { id: "a", niveau: 1, satz: "aufbau", typ: "auswahl",
              text: "Welche Seite kannst du mit dem Kosinussatz aus b, c und α direkt berechnen?",
              optionen: ["die Seite a, denn sie liegt dem Winkel α gegenüber", "keine, zuerst braucht man β aus dem Sinussatz", "die Seite a, aber nur wenn der Winkel α spitz ist"],
              richtig: 0,
              hilfen: ["Der Kosinussatz verbindet zwei Seiten, den Winkel zwischen ihnen und die dritte Seite.", "Schau in die Skizze: Welche Seite berührt den Punkt A nicht?"],
              weg: "Der Winkel α wird von b und c eingeschlossen. Die Seite, die ihm gegenüberliegt, ist a.<br>Deshalb gilt a² = b² + c² − 2bc · cos α, und a ist die gesuchte Seite." },
            { id: "b", niveau: 1, satz: "seite", einheit: "cm²",
              text: "Berechne zuerst a² mit dem Kosinussatz a² = b² + c² − 2bc · cos α.",
              wert: a2, fehler: swsFehler(b, c, 60, true),
              hilfen: [`Setze ein: a² = ${b}² + ${c}² − 2 · ${b} · ${c} · cos 60°.`, `cos 60° = 0,5. Rechne zuerst 2 · ${b} · ${c} · 0,5 und ziehe das Ergebnis von ${b}² + ${c}² ab.`],
              weg: `a² = ${b}² + ${c}² − 2 · ${b} · ${c} · cos 60°<br>= ${b * b} + ${c * c} − ${2 * b * c} · 0,5<br>= ${b * b + c * c} − ${b * c} = ${a2} (cm²)` },
            { id: "c", niveau: 1, satz: "seite", einheit: "cm",
              text: "Berechne jetzt die Seite a.",
              wert: wurzel(a2), fehler: swsFehler(b, c, 60),
              hilfen: ["Der Kosinussatz liefert a², nicht a.", "Ziehe die Wurzel aus deinem Ergebnis von Teilaufgabe b."],
              weg: `a = √${a2} ≈ ${z(wurzel(a2))} cm<br>Probe: a ist kleiner als b + c = ${b + c} cm. ✔` }
          ],
          pruefungen: []
        };
      }
    },
    {
      id: 2, niveau: 1, titel: "Welche Formel passt?", themen: ["SWS", "Formel"],
      varianten: [{ a: 4, b: 6, w: 40 }, { a: 5, b: 7, w: 35 }, { a: 3, b: 8, w: 50 }],
      bau: ({ a, b, w }) => {
        const c2 = seite(a, b, w) ** 2, c = wurzel(c2), d = seite(a, b, 2 * w), s = a * a + b * b;
        return {
          einleitung: `Im Dreieck ABC sind a = ${a} cm, b = ${b} cm und der eingeschlossene Winkel γ = ${w}° bekannt. Gesucht ist die Seite c.`,
          skizze: { seiten: [a, b, c], text: { a: `a = ${a} cm`, b: `b = ${b} cm`, c: "c = ?" }, winkel: { C: `${w}°` }, hervor: ["c"] },
          schaetzen: schaetzeSWS("c", "√(a² + b²)", wurzel(s), "cm", w),
          teile: [
            { id: "a", niveau: 1, satz: "aufbau", typ: "auswahl",
              text: "Welche Gleichung beschreibt die gesuchte Seite c richtig?",
              optionen: ["c² = a² + b² − 2ab · cos γ", "c² = a² + b² − 2ab · cos α", "c = a + b − 2ab · cos γ", "c² = a² + c² − 2ac · cos γ"],
              richtig: 0,
              hilfen: ["Links steht das Quadrat der gesuchten Seite. Rechts stehen die Quadrate der beiden anderen Seiten.", "Der Winkel im Kosinussatz liegt immer der Seite links gegenüber, hier also γ."],
              weg: "Gesucht ist c, gegeben sind die beiden anderen Seiten a und b und der Winkel γ zwischen ihnen.<br>Also: c² = a² + b² − 2ab · cos γ.<br>Die anderen Gleichungen enthalten den falschen Winkel, keine Quadrate oder die gesuchte Seite auf beiden Seiten." },
            { id: "b", niveau: 1, satz: "seite", einheit: "cm²",
              text: "Berechne c².",
              wert: c2, fehler: swsFehler(a, b, w, true),
              hilfen: [`Setze ein: c² = ${a}² + ${b}² − 2 · ${a} · ${b} · cos ${w}°.`, `Achte im Taschenrechner auf die Reihenfolge: Erst 2 · ${a} · ${b} · cos ${w}° berechnen, dann von ${a}² + ${b}² abziehen. Modus DEG!`],
              weg: `c² = ${a}² + ${b}² − 2 · ${a} · ${b} · cos ${w}°<br>= ${s} − ${2 * a * b} · ${z(cos(w), 4)}<br>≈ ${s} − ${z(2 * a * b * cos(w))} ≈ ${z(c2)} (cm²)` },
            { id: "c", niveau: 1, satz: "seite", einheit: "cm",
              text: "Berechne die Seite c.",
              wert: c, fehler: swsFehler(a, b, w),
              hilfen: ["Wurzel ziehen nicht vergessen.", "Rechne mit dem ungerundeten Wert aus b weiter."],
              weg: `c = √${z(c2)} ≈ ${z(c)} cm` },
            { id: "d", niveau: 2, satz: "seite", einheit: "cm",
              text: `Der Winkel wird verdoppelt: γ = ${2 * w}°. Berechne c für diesen Fall.`,
              wert: d, fehler: swsFehler(a, b, 2 * w),
              hilfen: ["Rechne genauso wie in b und c, nur mit dem neuen Winkel.", `c² = ${a}² + ${b}² − 2 · ${a} · ${b} · cos ${2 * w}°, danach die Wurzel ziehen.`],
              weg: `c² = ${s} − ${2 * a * b} · cos ${2 * w}° ≈ ${s} − ${z(2 * a * b * cos(2 * w))} ≈ ${z(d * d)}<br>c ≈ ${z(d)} cm` },
            { id: "e", niveau: 2, satz: "aufbau", typ: "auswahl",
              text: "Vergleiche die Ergebnisse aus c und d. Wähle die zutreffende Aussage.",
              optionen: ["c wird länger, aber nicht doppelt so lang", "c wird genau doppelt so lang wie vorher", "c wird mehr als doppelt so lang wie vorher"],
              richtig: 0,
              hilfen: ["Verdopple dein Ergebnis aus c und vergleiche mit d.", "Im Kosinussatz steht cos γ, nicht γ selbst. Der Kosinus wächst nicht gleichmäßig mit dem Winkel."],
              weg: `Bei ${w}° ist c ≈ ${z(c)} cm, das Doppelte wären ${z(2 * c)} cm. Bei ${2 * w}° ist c ≈ ${z(d)} cm.<br>c wird also länger, aber nicht doppelt so lang: Seite und Winkel sind nicht proportional.` }
          ],
          pruefungen: [[d > c && d < 2 * c, "c wird länger, aber nicht doppelt so lang"], [w < 90, "γ ist spitz (Schätzfrage)"]]
        };
      }
    },
    {
      id: 3, niveau: 1, titel: "Der Winkel öffnet sich", themen: ["SWS", "stumpfer Winkel"],
      varianten: [{ a: 3, b: 5 }, { a: 5, b: 8 }, { a: 4, b: 6 }],
      bau: ({ a, b }) => {
        const s = a * a + b * b, ab = a * b;
        return {
          einleitung: `Zwei Stäbe mit den Längen a = ${a} cm und b = ${b} cm sind im Punkt C mit einem Gelenk verbunden. Öffnet man das Gelenk weiter, wird der Winkel γ größer. Wie verändert sich der Abstand c der beiden Stabenden?`,
          skizze: { seiten: [a, b, wurzel(s + ab)], text: { a: `a = ${a} cm`, b: `b = ${b} cm`, c: "c = ?" }, winkel: { C: "γ" }, hervor: ["c"] },
          entdecken: { art: "gelenk", a, b },
          teile: [
            { id: "a", niveau: 1, satz: "seite", einheit: "cm",
              text: "Berechne c für γ = 60°.",
              wert: seite(a, b, 60), fehler: swsFehler(a, b, 60),
              hilfen: ["c² = a² + b² − 2ab · cos γ", "cos 60° = 0,5"],
              weg: `c² = ${a * a} + ${b * b} − 2 · ${a} · ${b} · 0,5 = ${s} − ${ab} = ${s - ab}<br>c = √${s - ab} ≈ ${z(wurzel(s - ab))} cm` },
            { id: "b", niveau: 1, satz: "pythagoras", einheit: "cm",
              text: "Berechne c für γ = 90°.",
              wert: wurzel(s),
              hilfen: ["cos 90° = 0. Was bleibt dann vom Kosinussatz übrig?", "Bei γ = 90° ist das Dreieck rechtwinklig: c² = a² + b²."],
              weg: `cos 90° = 0, der hintere Term fällt weg: c² = ${a * a} + ${b * b} = ${s} (Satz des Pythagoras!)<br>c = √${s} ≈ ${z(wurzel(s))} cm` },
            { id: "c", niveau: 1, satz: "stumpf", einheit: "",
              text: "Für γ = 120° brauchst du den Kosinus eines stumpfen Winkels. Bestimme cos 120° mit dem Taschenrechner.",
              wert: cos(120), fehler: [{ code: "rad", wert: Math.cos(120) }],
              hilfen: ["Taschenrechner auf DEG stellen und cos 120 eingeben.", "Der Kosinus eines stumpfen Winkels ist negativ. Das ist richtig so!"],
              weg: "cos 120° = −0,5<br>Am Einheitskreis ist der Kosinus die x-Koordinate. Für Winkel zwischen 90° und 180° liegt der Punkt links von der y-Achse, deshalb ist der Wert negativ." },
            { id: "d", niveau: 1, satz: "stumpf", einheit: "cm",
              text: "Berechne c für γ = 120°.",
              wert: seite(a, b, 120), fehler: swsFehler(a, b, 120),
              hilfen: ["Setze cos 120° in den Kosinussatz ein. Achte auf das Vorzeichen!", "Minus mal minus ergibt plus: Der Term 2ab · cos γ wird hier addiert."],
              weg: `c² = ${a * a} + ${b * b} − 2 · ${a} · ${b} · (−0,5) = ${s} + ${ab} = ${s + ab}<br>c = √${s + ab} ≈ ${z(wurzel(s + ab))} cm` },
            { id: "e", niveau: 2, satz: "stumpf", typ: "auswahl",
              text: "Bei 120° ist c länger als bei 90°. Wähle die zutreffende Begründung.",
              optionen: ["cos γ ist für stumpfe Winkel negativ, deshalb wird insgesamt etwas addiert.", "Die Seite c wächst proportional zum Winkel, und 120° ist mehr als 90°.", "Für stumpfe Winkel lautet die Formel c² = a² + b² + 2ab · cos γ."],
              richtig: 0,
              hilfen: ["Vergleiche deine Rechnungen in a, b und d: Was passiert jeweils mit dem Term 2ab · cos γ?", "Bei 60° wird etwas abgezogen, bei 90° nichts. Und bei 120°?"],
              weg: "γ = 60°: cos γ > 0, es wird etwas abgezogen, c ist kleiner als beim rechten Winkel.<br>γ = 90°: cos γ = 0, es bleibt der Satz des Pythagoras.<br>γ = 120°: cos γ < 0, „minus mal minus“ – es wird addiert, c wird größer." },
            { id: "f", niveau: 2, satz: "pythagoras", typ: "begruendung",
              text: "Erkläre in zwei bis drei Sätzen: Warum wird der Kosinussatz für γ = 90° zum Satz des Pythagoras? Und warum ist c bei einem stumpfen Winkel γ länger als √(a² + b²)?",
              kriterien: ["cos 90° = 0, deshalb fällt der Term 2ab · cos γ weg.", "Übrig bleibt c² = a² + b², der Satz des Pythagoras.", "Für stumpfe Winkel ist cos γ negativ.", "Minus mal minus: Es wird etwas addiert, also ist c² größer als a² + b²."],
              hilfen: ["Setze cos 90° = 0 in den Kosinussatz ein. Was bleibt übrig?", "Welches Vorzeichen hat cos γ für Winkel zwischen 90° und 180°? Was passiert, wenn man eine negative Zahl abzieht?"],
              weg: "Für γ = 90° ist cos γ = 0. Der Term 2ab · cos γ fällt weg, und es bleibt c² = a² + b²: der Satz des Pythagoras. Er ist also ein Sonderfall des Kosinussatzes.<br>Für stumpfe Winkel ist cos γ negativ. Dann wird von a² + b² eine negative Zahl abgezogen, es wird also etwas addiert. Deshalb ist c² größer als a² + b² und c länger als √(a² + b²)." }
          ],
          pruefungen: [[a < b, "a ist die kürzere Seite"]]
        };
      }
    },
    {
      id: 4, niveau: 1, titel: "Winkel aus drei Seiten", themen: ["SSS"],
      varianten: [{ a: 5, b: 6, c: 7 }, { a: 5, b: 7, c: 8 }, { a: 6, b: 7, c: 8 }],
      bau: ({ a, b, c }) => {
        const zg = a * a + b * b - c * c, ng = 2 * a * b, cg = zg / ng, gam = acos(cg), alp = winkel(b, c, a);
        return {
          einleitung: `Von einem Dreieck kennt man nur die drei Seiten: a = ${a} cm, b = ${b} cm und c = ${c} cm. Mit dem nach cos γ umgestellten Kosinussatz kannst du jetzt die Winkel berechnen.`,
          skizze: { seiten: [a, b, c], text: { a: `a = ${a} cm`, b: `b = ${b} cm`, c: `c = ${c} cm` }, winkel: { A: "α", B: "β", C: "γ = ?" }, winkelHervor: ["C"] },
          teile: [
            { id: "a", niveau: 1, satz: "aufbau", typ: "auswahl",
              text: "Mit welcher Gleichung berechnest du cos γ?",
              optionen: ["cos γ = (a² + b² − c²) / (2ab)", "cos γ = (a² + c² − b²) / (2ac)", "cos γ = (c² − a² − b²) / (2ab)"],
              richtig: 0,
              hilfen: ["Starte mit c² = a² + b² − 2ab · cos γ und stelle nach cos γ um.", "Im Zähler stehen die Quadrate der beiden Seiten, die γ einschließen, minus das Quadrat der gegenüberliegenden Seite."],
              weg: "c² = a² + b² − 2ab · cos γ   | + 2ab · cos γ − c²<br>2ab · cos γ = a² + b² − c²   | : (2ab)<br>cos γ = (a² + b² − c²) / (2ab)" },
            { id: "b", niveau: 1, satz: "winkel", einheit: "",
              text: "Berechne den Wert von cos γ. Runde auf vier Nachkommastellen.",
              wert: cg, fehler: [{ code: "gegenueber", wert: (a * a + c * c - b * b) / (2 * a * c) }, { code: "gegenueber", wert: (b * b + c * c - a * a) / (2 * b * c) }],
              hilfen: [`Setze ein: cos γ = (${a}² + ${b}² − ${c}²) / (2 · ${a} · ${b}).`, "Setze den Zähler und den Nenner jeweils in Klammern, wenn du alles auf einmal eintippst."],
              weg: `cos γ = (${a * a} + ${b * b} − ${c * c}) / ${ng} = ${zg} / ${ng} = ${g(cg)}` },
            { id: "c", niveau: 1, satz: "winkel", einheit: "°",
              text: "Berechne den Winkel γ.",
              wert: gam,
              hilfen: ["Du kennst cos γ und suchst γ. Welche Taste macht den Kosinus „rückgängig“?", "γ = cos⁻¹(Ergebnis aus b), Taschenrechner im Modus DEG."],
              weg: `γ = cos⁻¹(${g(cg)}) ≈ ${z(gam)}°` },
            { id: "d", niveau: 2, satz: "winkel", einheit: "°",
              text: "Berechne den Winkel α auf dieselbe Weise.",
              wert: alp,
              hilfen: ["Vertausche zyklisch: Jetzt schließen b und c den Winkel α ein, a liegt gegenüber.", "cos α = (b² + c² − a²) / (2bc)"],
              weg: `cos α = (${b * b} + ${c * c} − ${a * a}) / (2 · ${b} · ${c}) = ${b * b + c * c - a * a} / ${2 * b * c} ≈ ${z((b * b + c * c - a * a) / (2 * b * c), 4)}<br>α ≈ ${z(alp)}°` },
            { id: "e", niveau: 1, satz: "winkelsumme", einheit: "°",
              text: "Bestimme den dritten Winkel β.",
              wert: 180 - gam - alp,
              hilfen: ["Für den letzten Winkel brauchst du keinen Kosinussatz mehr.", "Die Innenwinkel eines Dreiecks ergeben zusammen 180°."],
              weg: `β = 180° − ${z(gam)}° − ${z(alp)}° ≈ ${z(180 - gam - alp)}°<br>Probe: Der größte Winkel γ liegt der längsten Seite c gegenüber. ✔` }
          ],
          pruefungen: [[a < b && b < c && c < a + b, "a < b < c und Dreiecksungleichung"], [cg > 0, "γ ist spitz"]]
        };
      }
    },
    {
      id: 5, niveau: 1, titel: "Der Teich im Park", themen: ["Anwendung", "SWS"],
      varianten: [{ PA: 120, PB: 150, w: 65 }, { PA: 90, PB: 140, w: 72 }, { PA: 110, PB: 160, w: 58 }],
      bau: ({ PA, PB, w }) => {
        const AB = seite(PA, PB, w), A = winkel(PA, AB, PB);
        return {
          einleitung: `Die Länge eines Teiches soll bestimmt werden. Man kann nicht direkt von A nach B messen. Deshalb misst man von einem Punkt P am Ufer aus: PA = ${PA} m, PB = ${PB} m, und der Winkel ∠APB beträgt ${w}°.`,
          skizze: { art: "teich", PA, PB, w },
          schaetzen: schaetzeSWS("AB", "√(PA² + PB²)", wurzel(PA * PA + PB * PB), "m", w),
          teile: [
            { id: "a", niveau: 1, satz: "satzwahl", typ: "auswahl",
              text: "Welcher Fall liegt im Dreieck APB vor?",
              optionen: ["SWS: zwei Seiten und der eingeschlossene Winkel", "SSS: alle drei Seiten des Dreiecks", "WSW: eine Seite und die zwei anliegenden Winkel", "SsW: zwei Seiten und ein anliegender Winkel"],
              richtig: 0,
              hilfen: ["Wo liegt der gemessene Winkel? Zwischen welchen Strecken?", "Der Winkel bei P liegt genau zwischen PA und PB."],
              weg: "Gegeben sind PA, PB und der Winkel bei P. Er liegt zwischen den beiden Seiten. Das ist der Fall SWS, also hilft der Kosinussatz." },
            { id: "b", niveau: 1, satz: "seite", einheit: "m",
              text: "Berechne die Länge des Teiches AB.",
              wert: AB, fehler: swsFehler(PA, PB, w),
              hilfen: ["Die gesuchte Strecke AB liegt dem Winkel bei P gegenüber.", `AB² = PA² + PB² − 2 · PA · PB · cos ${w}°`],
              weg: `AB² = ${PA}² + ${PB}² − 2 · ${PA} · ${PB} · cos ${w}°<br>= ${z(PA * PA, 0)} + ${z(PB * PB, 0)} − ${z(2 * PA * PB, 0)} · ${z(cos(w), 4)}<br>≈ ${z(AB * AB, 0)}<br>AB ≈ ${z(AB)} m` },
            { id: "c", niveau: 2, satz: "winkel", einheit: "°",
              text: "Wer am Punkt A steht und zum Punkt B schaut, muss wissen, in welchem Winkel zur Strecke AP er peilen muss. Berechne den Winkel bei A im Dreieck APB.",
              wert: A,
              hilfen: ["Jetzt kennst du alle drei Seiten. Welche Seite liegt dem Winkel bei A gegenüber?", "cos A = (PA² + AB² − PB²) / (2 · PA · AB)"],
              weg: `cos A = (${PA}² + ${z(AB)}² − ${PB}²) / (2 · ${PA} · ${z(AB)}) ≈ ${z(cos(A), 4)}<br>Winkel bei A ≈ ${z(A)}°` }
          ],
          pruefungen: [[w < 90, "Winkel bei P ist spitz (Schätzfrage)"]]
        };
      }
    },

    // ───────────── ★★ Standard ─────────────
    {
      id: 6, niveau: 2, titel: "Ein Dreieck komplett berechnen", themen: ["SWS", "Lösungsschema"],
      varianten: [{ a: 7, c: 5, w: 48 }, { a: 8, c: 6, w: 52 }, { a: 9, c: 5, w: 40 }],
      bau: ({ a, c, w }) => {
        const b = seite(a, c, w), ca = (b * b + c * c - a * a) / (2 * b * c), al = acos(ca), ga = 180 - w - al;
        const jonas = wurzel((a - c) ** 2 * cos(w));
        return {
          einleitung: `Gegeben ist ein Dreieck mit a = ${a} cm, c = ${c} cm und β = ${w}°. Berechne alle fehlenden Stücke nach dem Lösungsschema: dritte Seite, zweiter Winkel, dritter Winkel.`,
          skizze: { seiten: [a, b, c], text: { a: `a = ${a} cm`, b: "b = ?", c: `c = ${c} cm` }, winkel: { B: `${w}°` }, hervor: ["b"] },
          teile: [
            { id: "a", niveau: 1, satz: "seite", einheit: "cm",
              text: "Berechne die Seite b.",
              wert: b, fehler: swsFehler(a, c, w),
              hilfen: ["β wird von a und c eingeschlossen. Gesucht ist die Seite gegenüber von β.", "b² = a² + c² − 2ac · cos β"],
              weg: `b² = ${a}² + ${c}² − 2 · ${a} · ${c} · cos ${w}°<br>= ${a * a + c * c} − ${2 * a * c} · ${z(cos(w), 4)} ≈ ${z(b * b)}<br>b ≈ ${z(b)} cm` },
            { id: "b", niveau: 2, satz: "satzwahl", typ: "auswahl",
              text: "Welches Vorgehen ist für den nächsten Schritt am sichersten?",
              optionen: ["α mit dem Kosinussatz: α liegt der längsten Seite gegenüber und könnte stumpf sein", "α mit dem Sinussatz: Mit b und β ist ein vollständiges Paar bekannt, das genügt", "α mit dem Sinussatz: sin⁻¹ liefert auch stumpfe Winkel, wenn DEG eingestellt ist"],
              richtig: 0,
              hilfen: ["Welche Seite ist jetzt die längste: a, b oder c?", "Nur der Winkel gegenüber der längsten Seite kann stumpf sein. Die Taste sin⁻¹ liefert aber nur Winkel bis 90°."],
              weg: `Die längste Seite ist a = ${a} cm (b ≈ ${z(b)} cm, c = ${c} cm). Nur α kann stumpf sein.<br>Der Kosinussatz liefert auch stumpfe Winkel eindeutig, deshalb berechnet man α am sichersten damit.` },
            { id: "c", niveau: 2, satz: "winkel", einheit: "°",
              text: "Berechne den Winkel α.",
              wert: al,
              hilfen: ["cos α = (b² + c² − a²) / (2bc)", "Rechne mit dem ungerundeten Wert von b aus Teilaufgabe a."],
              weg: `cos α = (b² + ${c}² − ${a}²) / (2 · b · ${c}) ≈ (${z(b * b)} + ${c * c} − ${a * a}) / (${2 * c} · ${z(b, 4)}) ≈ ${z(ca, 4)}<br>α ≈ ${z(al)}° (${al > 90 ? `stumpf! Mit dem Sinussatz hätte der Taschenrechner nur ${z(180 - al)}° angezeigt.` : "spitz"})` },
            { id: "d", niveau: 1, satz: "winkelsumme", einheit: "°",
              text: "Berechne den Winkel γ.",
              wert: ga,
              hilfen: ["Zwei Winkel kennst du schon.", "Winkelsumme: α + β + γ = 180°"],
              weg: `γ = 180° − ${w}° − ${z(al)}° ≈ ${z(ga)}°<br>Probe: Der kürzesten Seite c = ${c} cm liegt der kleinste Winkel γ gegenüber, der längsten Seite a der größte Winkel α. ✔` },
            { id: "e", niveau: 2, satz: "seite", typ: "auswahl",
              text: `Jonas hat für b ungefähr ${z(jonas)} cm herausbekommen. Er hat (${a}² + ${c}² − 2 · ${a} · ${c}) · cos ${w}° gerechnet und daraus die Wurzel gezogen. Wähle die zutreffende Beschreibung seines Fehlers.`,
              optionen: [`Er hat die Klammer falsch gesetzt: Nur 2 · ${a} · ${c} · cos ${w}° wird abgezogen.`, `Er hat die Wurzel zu früh gezogen: erst √(${a}² + ${c}²), dann den Rest abziehen.`, "Er hat richtig gerechnet, nur der Taschenrechner stand auf RAD statt DEG."],
              richtig: 0,
              hilfen: ["Vergleiche Jonas' Eingabe genau mit dem Kosinussatz b² = a² + c² − 2ac · cos β.", "Im Kosinussatz ist 2ac · cos β ein Produkt, das als Ganzes abgezogen wird."],
              weg: `Jonas: (${a * a} + ${c * c} − ${2 * a * c}) · cos ${w}° = ${(a - c) ** 2} · ${z(cos(w), 4)} ≈ ${z((a - c) ** 2 * cos(w))}, Wurzel ≈ ${z(jonas)}. Das ist zu klein.<br>Richtig: b² = ${a * a} + ${c * c} − (${2 * a * c} · cos ${w}°). Das Produkt 2 · ${a} · ${c} · cos ${w}° wird als Ganzes abgezogen, deshalb gehören ${a}² + ${c}² nicht mit in die Klammer.` }
          ],
          pruefungen: [[a > b && b > c, "a ist die längste, c die kürzeste Seite"], [ga < w && ga < al && al > w, "γ kleinster, α größter Winkel"]]
        };
      }
    },
    {
      id: 7, niveau: 2, titel: "Der stumpfe Winkel versteckt sich", themen: ["SSS", "stumpfer Winkel"],
      varianten: [{ a: 4, b: 9, c: 7 }, { a: 5, b: 10, c: 7 }, { a: 6, b: 11, c: 8 }],
      bau: ({ a, b, c }) => {
        const s = a * a + c * c, n = 2 * a * c, cb = (s - b * b) / n, be = acos(cb), al = asin((a * sin(be)) / b);
        return {
          einleitung: `Ein Dreieck hat die Seiten a = ${a} cm, b = ${b} cm und c = ${c} cm. Berechne alle drei Winkel.`,
          skizze: { seiten: [a, b, c], text: { a: `a = ${a} cm`, b: `b = ${b} cm`, c: `c = ${c} cm` }, winkel: { A: "α", B: "β", C: "γ" } },
          teile: [
            { id: "a", niveau: 2, satz: "satzwahl", typ: "auswahl",
              text: "Du willst nur einen Winkel mit dem Kosinussatz berechnen und danach mit dem Sinussatz weiterrechnen. Mit welchem Winkel fängst du an?",
              optionen: ["mit β, denn β liegt der längsten Seite gegenüber und kann stumpf sein", "mit α, denn α liegt der kürzesten Seite gegenüber und ist leicht zu rechnen", "egal, denn der Sinussatz liefert danach jeden Winkel eindeutig"],
              richtig: 0,
              hilfen: ["Welcher Winkel könnte stumpf sein?", "Der größte Winkel liegt der längsten Seite gegenüber. Bestimmt man ihn zuerst, sind die beiden anderen sicher spitz."],
              weg: `Die längste Seite ist b = ${b} cm. Ihr gegenüber liegt der größte Winkel β. Nur er kann stumpf sein, deshalb beginnt man mit ihm. Danach sind α und γ sicher spitz, und der Sinussatz ist ungefährlich.` },
            { id: "b", niveau: 2, satz: "winkel", einheit: "",
              text: "Berechne cos β. Runde auf vier Nachkommastellen.",
              wert: cb, fehler: [{ code: "gegenueber", wert: (a * a + b * b - c * c) / (2 * a * b) }, { code: "gegenueber", wert: (b * b + c * c - a * a) / (2 * b * c) }],
              hilfen: ["β wird von a und c eingeschlossen.", "cos β = (a² + c² − b²) / (2ac)"],
              weg: `cos β = (${a * a} + ${c * c} − ${b * b}) / (2 · ${a} · ${c}) = ${s - b * b} / ${n} ≈ ${z(cb, 4)}<br>Der Wert ist negativ: β ist stumpf.` },
            { id: "c", niveau: 2, satz: "stumpf", einheit: "°",
              text: "Berechne β.",
              wert: be,
              hilfen: ["β = cos⁻¹(Ergebnis aus b)", "Ein negativer Kosinus gehört zu einem Winkel zwischen 90° und 180°. Der Taschenrechner liefert ihn direkt."],
              weg: `β = cos⁻¹(${z(cb, 4)}) ≈ ${z(be)}°` },
            { id: "d", niveau: 2, satz: "stumpf", typ: "auswahl",
              text: `Mia hat so gerechnet: ${b * b} = ${a * a} + ${c * c} − ${n} · cos β ⇒ ${b * b} − ${s} = ${n} · cos β ⇒ cos β ≈ ${z(-cb)} ⇒ β ≈ ${z(acos(-cb), 1)}°. Wähle die zutreffende Beschreibung ihres Fehlers.`,
              optionen: [`Vorzeichenfehler: Aus ${b * b} = ${s} − ${n} · cos β folgt ${b * b - s} = −${n} · cos β, also cos β < 0.`, `Reihenfolge: Sie hätte zuerst durch ${n} teilen und erst dann ${s} abziehen müssen.`, "Kein Fehler: Mit dem Kosinussatz berechnete Winkel sind nie größer als 90°."],
              richtig: 0,
              hilfen: [`Prüfe den zweiten Umformungsschritt: Was passiert mit dem Minuszeichen vor ${n} · cos β?`, `Schon vorher erkennbar: ${b}² = ${b * b} ist größer als ${a}² + ${c}² = ${s}. Was bedeutet das für β?`],
              weg: `Aus ${b * b} = ${s} − ${n} · cos β folgt ${b * b} − ${s} = −${n} · cos β, also cos β = −${b * b - s}/${n} ≈ ${z(cb)}. Mia hat das Minuszeichen verloren.<br>Schon vor dem Rechnen erkennbar: ${b * b} > ${s}, also ist β stumpf und cos β muss negativ sein.` },
            { id: "e", niveau: 2, satz: "sinussatz", einheit: "°",
              text: "Berechne α mit dem Sinussatz.",
              wert: al,
              hilfen: ["Du kennst jetzt ein vollständiges Paar: die Seite b und ihren Gegenwinkel β. Welche Seite liegt α gegenüber?", "sin α = a · sin β / b"],
              weg: `sin α = ${a} · sin ${z(be)}° / ${b} ≈ ${z((a * sin(be)) / b, 4)}<br>α ≈ ${z(al)}°<br>α liegt nicht der längsten Seite gegenüber und ist deshalb sicher spitz. sin⁻¹ liefert also den richtigen Winkel.` },
            { id: "f", niveau: 1, satz: "winkelsumme", einheit: "°",
              text: "Bestimme γ.",
              wert: 180 - be - al,
              hilfen: ["Den letzten Winkel bekommst du ohne Kosinussatz.", "γ = 180° − α − β"],
              weg: `γ = 180° − ${z(be)}° − ${z(al)}° ≈ ${z(180 - be - al)}°` }
          ],
          pruefungen: [[b > a && b > c && b < a + c, "b ist die längste Seite, Dreieck existiert"], [cb < 0, "β ist stumpf"], [Math.abs(al - winkel(b, c, a)) < 1e-9, "Sinussatz und Kosinussatz liefern dasselbe α"]]
        };
      }
    },
    {
      id: 8, niveau: 2, titel: "Zwei Schiffe verlassen den Hafen", themen: ["Anwendung", "SWS"],
      varianten: [{ v1: 24, v2: 18, w: 72, t: 1.5 }, { v1: 30, v2: 20, w: 64, t: 2 }, { v1: 22, v2: 16, w: 80, t: 1.5 }],
      bau: ({ v1, v2, w, t }) => {
        const s1 = v1 * t, s2 = v2 * t, d = seite(s2, s1, w), T = g(t), T2 = g(2 * t);
        const std = (x) => (x === 1 ? "Stunde" : "Stunden");
        return {
          einleitung: `Zwei Schiffe verlassen gleichzeitig denselben Hafen H auf geradem Kurs. Ihre Kurse schließen einen Winkel von ${w}° ein. Die Fähre fährt mit ${v1} km/h, das Segelboot mit ${v2} km/h.`,
          skizze: { art: "schiffe", s1, s2, w },
          teile: [
            { id: "a", niveau: 1, satz: "sachrechnen", einheit: "km",
              text: `Berechne die Strecke, die die Fähre nach ${T} ${std(t)} zurückgelegt hat.`,
              wert: s1,
              hilfen: ["Weg = Geschwindigkeit · Zeit", `${v1} km/h · ${T} h`],
              weg: `s = ${v1} km/h · ${T} h = ${g(s1)} km` },
            { id: "b", niveau: 1, satz: "sachrechnen", einheit: "km",
              text: `Berechne die Strecke, die das Segelboot nach ${T} ${std(t)} zurückgelegt hat.`,
              wert: s2,
              hilfen: ["Wie in a, nur mit der anderen Geschwindigkeit.", `${v2} km/h · ${T} h`],
              weg: `s = ${v2} km/h · ${T} h = ${g(s2)} km` },
            { id: "c", niveau: 2, satz: "seite", einheit: "km",
              text: `Berechne die Entfernung der beiden Schiffe nach ${T} ${std(t)}.`,
              wert: d, fehler: swsFehler(s2, s1, w),
              hilfen: ["Zeichne das Dreieck aus Hafen und den beiden Schiffen. Welcher Fall liegt vor?", `Der Winkel von ${w}° liegt zwischen den beiden Strecken aus a und b. Die Entfernung liegt ihm gegenüber.`],
              weg: `d² = ${g(s2)}² + ${g(s1)}² − 2 · ${g(s2)} · ${g(s1)} · cos ${w}°<br>= ${z(s1 * s1 + s2 * s2, 0)} − ${z(2 * s1 * s2, 0)} · ${z(cos(w), 4)} ≈ ${z(d * d)}<br>d ≈ ${z(d)} km` },
            { id: "d", niveau: 2, satz: "seite", einheit: "km",
              text: `Berechne die Entfernung nach ${T2} Stunden. Überlege zuerst, ob du überhaupt neu rechnen musst.`,
              wert: 2 * d, fehler: swsFehler(2 * s2, 2 * s1, w),
              hilfen: ["Nach doppelter Zeit sind beide Strecken doppelt so lang, der Winkel bleibt gleich.", "Das neue Dreieck ist eine Vergrößerung des alten mit dem Faktor 2."],
              weg: `Nach ${T2} h: ${g(2 * s1)} km und ${g(2 * s2)} km, Winkel weiterhin ${w}°. Das Dreieck ist mit dem Faktor 2 vergrößert, also auch die Entfernung:<br>d ≈ 2 · ${z(d)} ≈ ${z(2 * d)} km<br>(Probe mit dem Kosinussatz: d² = ${g(2 * s2)}² + ${g(2 * s1)}² − 2 · ${g(2 * s2)} · ${g(2 * s1)} · cos ${w}° liefert denselben Wert.)` }
          ],
          pruefungen: []
        };
      }
    },
    {
      id: 9, niveau: 2, titel: "Spitz, recht, stumpf – oder gar kein Dreieck?", themen: ["SSS", "Dreiecksart", "Dreiecksungleichung"],
      varianten: [{ a: 6, b: 8, c: 11, lea: [8, 3, 4] }, { a: 5, b: 12, c: 14, lea: [9, 4, 4] }, { a: 9, b: 12, c: 16, lea: [10, 3, 6] }],
      bau: ({ a, b, c, lea: [L, p, q] }) => {
        const dif = c * c - a * a - b * b, gr = wurzel(a * a + b * b), unten = wurzel(b * b - a * a), gam = winkel(a, b, c), cl = (p * p + q * q - L * L) / (2 * p * q);
        return {
          einleitung: `Ein Dreieck hat die Seiten ${a} cm, ${b} cm und ${c} cm. Du sollst herausfinden, ob es spitz-, recht- oder stumpfwinklig ist, und zwar zunächst ohne einen Winkel auszurechnen.`,
          skizze: { seiten: [a, b, c], text: { a: `${a} cm`, b: `${b} cm`, c: `${c} cm` }, winkel: { C: "γ" } },
          teile: [
            { id: "a", niveau: 1, satz: "rechnen", einheit: "cm²",
              text: "Berechne die Differenz: Quadrat der längsten Seite minus die Summe der Quadrate der beiden kürzeren Seiten.",
              wert: dif,
              hilfen: [`Die längste Seite ist ${c} cm, die beiden kürzeren sind ${a} cm und ${b} cm.`, `Rechne ${c}² − (${a}² + ${b}²).`],
              weg: `${c}² − (${a}² + ${b}²) = ${c * c} − ${a * a + b * b} = ${dif} (cm²)` },
            { id: "b", niveau: 2, satz: "stumpf", typ: "auswahl",
              text: "Entscheide mithilfe von a, welche Art von Dreieck vorliegt.",
              optionen: [`stumpfwinklig, denn ${c}² ist größer als ${a}² + ${b}²`, `spitzwinklig, denn ${c} ist kleiner als ${a} + ${b}`, `rechtwinklig, denn ${c}² ist fast so groß wie ${a}² + ${b}²`],
              richtig: 0,
              hilfen: ["Im Kosinussatz c² = a² + b² − 2ab · cos γ entscheidet cos γ, ob c² größer oder kleiner als a² + b² ist.", "Ist c² größer als a² + b², dann muss 2ab · cos γ negativ sein. Wann ist der Kosinus negativ?"],
              weg: `${c * c} > ${a * a + b * b}, also c² > a² + b².<br>Dann muss −2ab · cos γ positiv sein, also cos γ < 0. Ein negativer Kosinus gehört zu einem stumpfen Winkel: Das Dreieck ist stumpfwinklig.` },
            { id: "c", niveau: 2, satz: "winkel", einheit: "°",
              text: `Bestätige dein Ergebnis: Berechne den Winkel γ gegenüber der ${c}-cm-Seite.`,
              wert: gam,
              hilfen: ["Stelle den Kosinussatz nach cos γ um. Welche Seite steht im Zähler mit Minus?", `Den Zähler kennst du schon aus a (Vorzeichen beachten), im Nenner steht 2 · ${a} · ${b}.`],
              weg: `cos γ = (${a}² + ${b}² − ${c}²) / (2 · ${a} · ${b}) = −${dif} / ${2 * a * b} ≈ ${z(-dif / (2 * a * b), 4)}<br>γ ≈ ${z(gam)}° (stumpf ✔)` },
            { id: "d", niveau: 3, satz: "pythagoras", einheit: "cm",
              text: `Die Seiten ${a} cm und ${b} cm bleiben. Berechne, wie lang die dritte Seite höchstens sein darf, damit das Dreieck nicht stumpfwinklig ist.`,
              wert: gr,
              hilfen: ["Der Grenzfall zwischen spitz und stumpf ist der rechte Winkel.", "Was wird aus dem Kosinussatz, wenn γ = 90° ist?"],
              weg: `Grenzfall γ = 90°: c² = ${a}² + ${b}² = ${a * a + b * b}, also c = ${g(gr)} cm.<br>Ist die dritte Seite höchstens ${g(gr)} cm lang, ist der Winkel ihr gegenüber nicht stumpf.<br>Achtung, es gibt auch eine untere Grenze: Ist die dritte Seite kürzer als √(${b}² − ${a}²) = √${b * b - a * a} ≈ ${z(unten)} cm, wird der Winkel gegenüber der ${b}-cm-Seite stumpf. Nicht stumpfwinklig ist das Dreieck also für ${z(unten)} cm ≤ x ≤ ${g(gr)} cm.` },
            { id: "e", niveau: 2, satz: "winkel", einheit: "",
              text: `Lea will ein Dreieck mit den Seiten ${L} cm, ${p} cm und ${q} cm berechnen. Berechne den Kosinus des Winkels gegenüber der ${L}-cm-Seite. Runde auf vier Nachkommastellen.`,
              wert: cl,
              hilfen: [`Der Winkel gegenüber ${L} cm wird von den Seiten ${p} cm und ${q} cm eingeschlossen.`, `cos = (${p}² + ${q}² − ${L}²) / (2 · ${p} · ${q}). Erschrick nicht über das Ergebnis!`],
              weg: `cos = (${p * p} + ${q * q} − ${L * L}) / ${2 * p * q} = ${p * p + q * q - L * L} / ${2 * p * q} ≈ ${z(cl, 4)}` },
            { id: "f", niveau: 2, satz: "winkel", typ: "auswahl",
              text: `Der Taschenrechner meldet bei cos⁻¹(${z(cl, 4)}) einen Fehler. Wähle die zutreffende Erklärung.`,
              optionen: [`Es gibt kein solches Dreieck, denn ${p} cm + ${q} cm ist kürzer als ${L} cm.`, "Der Winkel ist größer als 180°, das Dreieck ist also überstumpf.", "Der Winkel ist stumpf, man muss ihn mit dem Sinussatz bestimmen."],
              richtig: 0,
              hilfen: ["Der Kosinus liegt immer zwischen −1 und 1. Was bedeutet ein Wert außerhalb?", `Versuche, das Dreieck mit Zirkel und Lineal zu zeichnen: Reichen ${p} cm und ${q} cm, um die Enden der ${L}-cm-Strecke zu verbinden?`],
              weg: `Ein Kosinuswert kleiner als −1 ist unmöglich. Geometrisch: ${p} cm + ${q} cm = ${p + q} cm < ${L} cm, die beiden kurzen Seiten treffen sich nicht. Die Dreiecksungleichung ist verletzt: Jede Seite muss kürzer sein als die Summe der beiden anderen.` }
          ],
          pruefungen: [[c * c > a * a + b * b && c < a + b && a < b && b < c, "stumpfes Dreieck mit a < b < c"], [p + q < L && cl < -1, "Leas Dreieck existiert nicht"]]
        };
      }
    },
    {
      id: 10, niveau: 2, titel: "Diagonalen im Parallelogramm", themen: ["Parallelogramm", "SWS", "Herleitung"],
      varianten: [{ a: 8, b: 5, w: 55 }, { a: 7, b: 4, w: 62 }, { a: 9, b: 6, w: 48 }],
      bau: ({ a, b, w }) => {
        const f = seite(a, b, w), e = seite(a, b, 180 - w), AF = b * cos(w), h = b * sin(w), FB = a - AF;
        return {
          einleitung: `Ein Parallelogramm ABCD hat die Seiten AB = ${a} cm und AD = ${b} cm. Der Winkel bei A beträgt ${w}°. Gesucht sind die beiden Diagonalen f = BD und e = AC. Zum Schluss leitest du den Kosinussatz selbst her.`,
          skizze: { art: "parallelogramm", a, b, w },
          teile: [
            { id: "a", niveau: 1, satz: "winkelsumme", einheit: "°",
              text: "Bestimme den Innenwinkel des Parallelogramms bei B.",
              wert: 180 - w,
              hilfen: ["Im Parallelogramm ergeben zwei benachbarte Winkel zusammen 180°.", "Winkel bei B = 180° − Winkel bei A"],
              weg: `Benachbarte Winkel im Parallelogramm ergänzen sich zu 180°: 180° − ${w}° = ${180 - w}°.` },
            { id: "b", niveau: 2, satz: "seite", einheit: "cm",
              text: "Berechne die kurze Diagonale f = BD.",
              wert: f, fehler: swsFehler(a, b, w),
              hilfen: ["Betrachte das Dreieck ABD. Welcher Winkel liegt zwischen AB und AD?", `f² = ${a}² + ${b}² − 2 · ${a} · ${b} · cos ${w}°`],
              weg: `Dreieck ABD: f² = ${a}² + ${b}² − 2 · ${a} · ${b} · cos ${w}°<br>= ${a * a + b * b} − ${2 * a * b} · ${z(cos(w), 4)} ≈ ${z(f * f)}<br>f ≈ ${z(f)} cm`,
              skizze: { art: "parallelogramm", a, b, w, hervor: "f" } },
            { id: "c", niveau: 2, satz: "stumpf", einheit: "cm",
              text: "Berechne die lange Diagonale e = AC.",
              wert: e,
              fehler: [{ code: "spezial", wert: f, kurz: `${w}° statt ${180 - w}°`, text: `Du hast mit ${w}° gerechnet. Im Dreieck ABC liegt bei B aber der Winkel ${180 - w}° aus Teilaufgabe a.` }].concat(swsFehler(a, b, 180 - w)),
              hilfen: ["Betrachte das Dreieck ABC. Die Seite BC ist so lang wie AD.", "Im Dreieck ABC liegt der Winkel aus Teilaufgabe a zwischen AB und BC."],
              weg: `Dreieck ABC mit BC = ${b} cm und dem Winkel ${180 - w}° bei B:<br>e² = ${a}² + ${b}² − 2 · ${a} · ${b} · cos ${180 - w}°<br>= ${a * a + b * b} − ${2 * a * b} · (${z(cos(180 - w), 4)}) ≈ ${z(e * e)}<br>e ≈ ${z(e)} cm`,
              skizze: { art: "parallelogramm", a, b, w, hervor: "e" } },
            { id: "d", niveau: 2, satz: "rechnen", einheit: "cm²",
              text: "Berechne e² + f².",
              wert: e * e + f * f,
              hilfen: ["Nimm die ungerundeten Werte aus b und c.", "Quadriere e und f und addiere. Oder schau dir die Zeilen e² = … und f² = … aus b und c an."],
              weg: `e² + f² ≈ ${z(e * e)} + ${z(f * f)} = ${2 * (a * a + b * b)}` },
            { id: "e", niveau: 3, satz: "stumpf", typ: "auswahl",
              text: `Es fällt auf: e² + f² = ${2 * (a * a + b * b)} = 2 · (${a}² + ${b}²). Wähle die zutreffende Aussage.`,
              optionen: ["In jedem Parallelogramm, weil cos(180° − α) = −cos α ist und sich die Terme aufheben.", `Nur hier, weil ${w}° und ${180 - w}° zusammen genau 180° ergeben; sonst klappt das nicht.`, "In jedem Viereck, weil die Diagonalen es immer in vier Teildreiecke zerlegen."],
              richtig: 0,
              hilfen: ["Die beiden Winkel im Parallelogramm sind α und 180° − α. Wie hängen ihre Kosinuswerte zusammen?", "Schreibe allgemein e² = a² + b² − 2ab · cos(180° − α) und f² = a² + b² − 2ab · cos α und addiere."],
              weg: "f² = a² + b² − 2ab · cos α und e² = a² + b² − 2ab · cos(180° − α) = a² + b² + 2ab · cos α.<br>Beim Addieren heben sich die Kosinus-Terme auf: e² + f² = 2 · (a² + b²). Das gilt für jedes Parallelogramm (Parallelogrammgleichung)." },
            { id: "f", niveau: 2, satz: "pythagoras", einheit: "cm",
              text: `Jetzt leitest du den Kosinussatz selbst her. Fälle im Dreieck ABD das Lot von D auf die Seite AB, der Fußpunkt heißt F. Berechne AF.`,
              wert: AF, fehler: [{ code: "spezial", wert: h, kurz: "sin statt cos", text: "Das ist die Höhe DF. AF ist im rechtwinkligen Dreieck AFD die Ankathete des Winkels bei A, also gehört der Kosinus dazu." }],
              hilfen: [`Im rechtwinkligen Dreieck AFD ist AD die Hypotenuse und AF die Ankathete des Winkels ${w}°.`, `AF = AD · cos ${w}°`],
              weg: `AF = ${b} · cos ${w}° ≈ ${z(AF)} cm`,
              skizze: { art: "herleitung", a, b, w } },
            { id: "g", niveau: 2, satz: "pythagoras", einheit: "cm",
              text: "Berechne die Höhe h = DF.",
              wert: h, fehler: [{ code: "spezial", wert: AF, kurz: "cos statt sin", text: "Das ist AF. Die Höhe DF ist die Gegenkathete des Winkels bei A, also gehört der Sinus dazu." }],
              hilfen: ["DF ist im Dreieck AFD die Gegenkathete des Winkels bei A.", `h = AD · sin ${w}°`],
              weg: `h = ${b} · sin ${w}° ≈ ${z(h)} cm` },
            { id: "h", niveau: 3, satz: "pythagoras", einheit: "cm²",
              text: "Berechne f² mit dem Satz des Pythagoras im rechtwinkligen Dreieck FBD.",
              wert: f * f, fehler: [{ code: "spezial", wert: h * h + a * a, kurz: "AB statt FB", text: "Die Kathete im Dreieck FBD ist nicht AB, sondern FB = AB − AF." }],
              hilfen: ["Die Katheten sind h und FB = AB − AF.", `f² = h² + (${a} − AF)². Rechne mit ungerundeten Werten.`],
              weg: `FB = ${a} − ${z(AF)} ≈ ${z(FB)} cm<br>f² = ${z(h)}² + ${z(FB)}² ≈ ${z(f * f)} (cm²)<br>Das ist genau f² aus Teilaufgabe b!` },
            { id: "i", niveau: 3, satz: "aufbau", typ: "auswahl",
              text: "Warum kommt immer dasselbe heraus wie beim Kosinussatz? Wähle die zutreffende allgemeine Rechnung (AB = a, AD = b, Winkel α bei A).",
              optionen: ["f² = (b · sin α)² + (a − b · cos α)² = a² + b² · (sin²α + cos²α) − 2ab · cos α, und sin²α + cos²α = 1", "f² = (b · sin α)² + (a − b · cos α)² = a² + b² · sin²α − b² · cos²α, und das ist immer a² + b²", "f² = (b · cos α)² + (a − b · sin α)², weil zur Höhe im Dreieck immer der Kosinus gehört"],
              richtig: 0,
              hilfen: ["Multipliziere (a − b · cos α)² mit der binomischen Formel aus.", "Klammere b² aus b² · sin²α + b² · cos²α aus. Was ist sin²α + cos²α? Denk an den Einheitskreis."],
              weg: "h = b · sin α, AF = b · cos α, FB = a − b · cos α.<br>f² = b² · sin²α + a² − 2ab · cos α + b² · cos²α = a² + b² · (sin²α + cos²α) − 2ab · cos α.<br>Am Einheitskreis gilt sin²α + cos²α = 1 (Pythagoras im Einheitskreis). Also f² = a² + b² − 2ab · cos α: Das ist der Kosinussatz." }
          ],
          pruefungen: [[a > b && w < 90 && AF < a, "Lotfußpunkt F liegt auf AB"], [Math.abs(h * h + FB * FB - f * f) < 1e-9, "Herleitung liefert f²"]]
        };
      }
    },

    // ───────────── ★★★ Expert ─────────────
    {
      id: 11, niveau: 3, titel: "Die Taschenrechner-Falle", themen: ["Fehlersuche", "Sinussatz"],
      varianten: [{ b: 4, c: 7, w: 40 }, { b: 3, c: 6, w: 45 }, { b: 4, c: 8, w: 38 }],
      bau: ({ b, c, w }) => {
        const a = seite(b, c, w), sg = (c * sin(w)) / a, falsch = asin(sg), cg = (a * a + b * b - c * c) / (2 * a * b), ga = acos(cg);
        return {
          einleitung: `Im Dreieck ABC sind b = ${b} cm, c = ${c} cm und α = ${w}° gegeben. Tom berechnet zuerst a mit dem Kosinussatz und danach den Winkel γ mit dem Sinussatz. Sein Ergebnis für γ passt aber nicht zum Dreieck.`,
          skizze: { seiten: [a, b, c], text: { a: "a = ?", b: `b = ${b} cm`, c: `c = ${c} cm` }, winkel: { A: `${w}°`, C: "γ" }, hervor: ["a"] },
          teile: [
            { id: "a", niveau: 2, satz: "seite", einheit: "cm",
              text: "Berechne die Seite a.",
              wert: a, fehler: swsFehler(b, c, w),
              hilfen: ["α wird von b und c eingeschlossen.", "a² = b² + c² − 2bc · cos α"],
              weg: `a² = ${b * b} + ${c * c} − 2 · ${b} · ${c} · cos ${w}° = ${b * b + c * c} − ${2 * b * c} · ${z(cos(w), 4)} ≈ ${z(a * a)}<br>a ≈ ${z(a)} cm` },
            { id: "b", niveau: 2, satz: "sinussatz", einheit: "°",
              text: "Rechne Toms Weg nach: sin γ = c · sin α / a. Welchen Winkel zeigt der Taschenrechner für γ an?",
              wert: falsch, fehler: [{ code: "spezial", wert: ga, kurz: "richtiges γ statt Toms", text: "Das ist schon der richtige Winkel γ. Gefragt ist hier aber, was Toms Taschenrechner bei sin⁻¹ anzeigt." }],
              hilfen: [`Setze c = ${c} cm, α = ${w}° und dein ungerundetes a ein.`, "Mit sin⁻¹ bekommst du einen Winkel. Das ist Toms Ergebnis."],
              weg: `sin γ = ${c} · sin ${w}° / ${z(a)} ≈ ${z(sg, 4)}<br>Taschenrechner: γ ≈ ${z(falsch)}°` },
            { id: "c", niveau: 3, satz: "stumpf", einheit: "°",
              text: "Berechne γ richtig mit dem Kosinussatz.",
              wert: ga, fehler: [{ code: "spezial", wert: falsch, kurz: "Toms Fehler (sin⁻¹)", text: "Das ist Toms Ergebnis aus b. sin⁻¹ zeigt nur den spitzen Winkel. Rechne mit dem Kosinussatz: cos γ ist hier negativ." }],
              hilfen: ["γ liegt der Seite c gegenüber und wird von a und b eingeschlossen.", "cos γ = (a² + b² − c²) / (2ab). Achte auf das Vorzeichen des Ergebnisses."],
              weg: `cos γ = (${z(a * a)} + ${b * b} − ${c * c}) / (2 · ${z(a)} · ${b}) ≈ ${z(cg, 4)}<br>γ ≈ ${z(ga)}°<br>Toms Fehler: Zu sin γ ≈ ${z(sg, 3)} gehören zwei Winkel, ${z(falsch)}° und 180° − ${z(falsch)}° ≈ ${z(180 - falsch)}°. Der Taschenrechner zeigt nur den spitzen. Weil c die längste Seite ist und c² > a² + b² gilt, ist γ stumpf.` },
            { id: "d", niveau: 2, satz: "winkelsumme", einheit: "°",
              text: "Berechne den Winkel β.",
              wert: 180 - w - ga,
              hilfen: ["Nimm den richtigen Wert für γ.", "β = 180° − α − γ"],
              weg: `β = 180° − ${w}° − ${z(ga)}° ≈ ${z(180 - w - ga)}°<br>Mit Toms falschem γ wäre β ≈ ${z(180 - w - falsch)}° größer als α = ${w}°, obwohl b = ${b} cm kürzer ist als a ≈ ${z(a)} cm. Der größere Winkel muss aber der längeren Seite gegenüberliegen – ein Widerspruch.` },
            { id: "e", niveau: 3, satz: "satzwahl", typ: "auswahl",
              text: "Wähle die Faustregel, die Tom vor dem Fehler bewahrt hätte.",
              optionen: ["Den Winkel gegenüber der längsten Seite immer mit dem Kosinussatz berechnen", "Nach dem Kosinussatz immer mit dem Sinussatz weiterrechnen, das geht schneller", "Beim Sinussatz immer den kleineren der beiden möglichen Winkel nehmen"],
              richtig: 0,
              hilfen: ["Die Taste sin⁻¹ liefert nur Winkel bis 90°. Welcher Winkel im Dreieck kann stumpf sein?", "cos⁻¹ liefert Winkel zwischen 0° und 180° eindeutig."],
              weg: "Nur der Winkel gegenüber der längsten Seite kann stumpf sein. Berechnet man ihn mit dem Kosinussatz, ist das Ergebnis eindeutig. Die übrigen Winkel sind dann sicher spitz, für sie darf man auch den Sinussatz nehmen." }
          ],
          pruefungen: [[c > a && c > b && cg < 0, "c ist die längste Seite und γ stumpf"], [b < a && 180 - w - falsch > w, "Toms β widerspricht der Seitenlänge"]]
        };
      }
    },
    {
      id: 12, niveau: 3, titel: "Der Tunnel durch den Berg", themen: ["Anwendung", "SWS", "SSS"],
      varianten: [{ CA: 850, CB: 1240, w: 58, vA: 6, vB: 8 }, { CA: 720, CB: 1100, w: 63, vA: 5, vB: 7 }, { CA: 930, CB: 1310, w: 52, vA: 6, vB: 9 }],
      bau: ({ CA, CB, w, vA, vB }) => {
        const AB = seite(CA, CB, w), A = winkel(CA, AB, CB), B = 180 - w - A, treff = (AB * vA) / (vA + vB), tage = AB / (vA + vB);
        return {
          einleitung: `Durch einen Berg soll ein gerader Tunnel von A nach B gebaut werden. Von einem Vermessungspunkt C aus, von dem man beide Tunneleingänge sieht, misst man CA = ${CA} m, CB = ${CB} m und den Winkel ∠ACB = ${w}°.`,
          skizze: { art: "tunnel", CA, CB, w },
          schaetzen: schaetzeSWS("der Tunnel AB", "√(CA² + CB²)", wurzel(CA * CA + CB * CB), "m", w),
          profi: {
            teil: "e",
            text: `Profi-Modus: Beide Trupps beginnen am selben Tag. Der Trupp in A schafft ${vA} m pro Tag, der Trupp in B wegen weicheren Gesteins ${vB} m pro Tag. Berechne direkt, wie weit vom Eingang A entfernt sich die Trupps treffen.`,
            hilfen: ["Du brauchst zuerst die Tunnellänge AB. Welcher Fall liegt im Dreieck ABC vor?", `Tunnellänge mit dem Kosinussatz, davon bohrt der Trupp aus A den Anteil ${vA}/${vA + vB}.`]
          },
          teile: [
            { id: "a", niveau: 2, satz: "seite", einheit: "m",
              text: "Berechne die Länge des Tunnels.",
              wert: AB, fehler: swsFehler(CA, CB, w),
              hilfen: ["Der Tunnel AB liegt dem gemessenen Winkel bei C gegenüber.", `AB² = CA² + CB² − 2 · CA · CB · cos ${w}°`],
              weg: `AB² = ${CA}² + ${CB}² − 2 · ${CA} · ${CB} · cos ${w}°<br>= ${z(CA * CA + CB * CB, 0)} − ${z(2 * CA * CB, 0)} · ${z(cos(w), 4)} ≈ ${z(AB * AB, 0)}<br>AB ≈ ${z(AB)} m` },
            { id: "b", niveau: 3, satz: "winkel", einheit: "°",
              text: "Damit sich die beiden Bautrupps treffen, muss bei A in die richtige Richtung gebohrt werden. Berechne den Winkel ∠CAB zwischen der Richtung zum Vermessungspunkt C und der Tunnelrichtung.",
              wert: A,
              hilfen: ["Welche Seite liegt dem Winkel bei A gegenüber?", "cos(∠CAB) = (CA² + AB² − CB²) / (2 · CA · AB). Prüfe zuerst: Kann der Winkel stumpf sein?"],
              weg: `Gegenüber von A liegt CB = ${CB} m, die längste Seite.<br>cos(∠CAB) = (${CA}² + ${z(AB)}² − ${CB}²) / (2 · ${CA} · ${z(AB)}) ≈ ${z(cos(A), 4)}<br>∠CAB ≈ ${z(A)}°` },
            { id: "c", niveau: 3, satz: "satzwahl", typ: "auswahl",
              text: `Für den Winkel ∠CBA schlägt Ali den Sinussatz vor: sin(∠CBA) = ${CA} · sin ${w}° / AB. Entscheide, ob das sicher ist.`,
              optionen: [`Ja: AB und ${w}° sind ein vollständiges Paar, und ∠CBA liegt nicht der längsten Seite gegenüber.`, "Ja: Der Sinussatz ist immer sicher, sobald ein vollständiges Paar aus Seite und Winkel bekannt ist.", "Nein: Wer mit dem Kosinussatz begonnen hat, muss im selben Dreieck beim Kosinussatz bleiben."],
              richtig: 0,
              hilfen: ["Leitfrage: Kennst du jetzt eine Seite und ihren Gegenwinkel?", "Gefährlich ist sin⁻¹ nur für einen stumpfen Winkel. Welcher Winkel könnte hier stumpf sein?"],
              weg: `AB liegt dem Winkel ${w}° gegenüber: ein vollständiges Paar, also ist der Sinussatz anwendbar.<br>∠CBA liegt CA = ${CA} m gegenüber, nicht der längsten Seite CB. Er ist deshalb sicher spitz, und sin⁻¹ liefert den richtigen Wert.` },
            { id: "d", niveau: 2, satz: "sinussatz", einheit: "°",
              text: "Berechne den Winkel ∠CBA.",
              wert: B,
              hilfen: ["Du kannst Alis Weg nehmen oder die Winkelsumme nutzen.", "Kontrolliere: Beide Wege müssen dasselbe Ergebnis liefern."],
              weg: `Sinussatz: sin(∠CBA) = ${CA} · sin ${w}° / ${z(AB)} ≈ ${z((CA * sin(w)) / AB, 4)} ⇒ ∠CBA ≈ ${z(B)}°<br>Kontrolle mit der Winkelsumme: 180° − ${w}° − ${z(A)}° ≈ ${z(B)}° ✔` },
            { id: "e", niveau: 3, satz: "sachrechnen", einheit: "m",
              text: `Beide Trupps beginnen am selben Tag. Der Trupp in A schafft ${vA} m pro Tag, der Trupp in B wegen weicheren Gesteins ${vB} m pro Tag. Berechne, wie weit vom Eingang A entfernt sich die Trupps treffen.`,
              wert: treff,
              fehler: [{ code: "spezial", wert: (AB * vB) / (vA + vB), kurz: "Strecke von B aus", text: "Das ist die Strecke, die der Trupp aus B bohrt. Gefragt ist die Entfernung vom Eingang A." },
                { code: "spezial", wert: AB / 2, kurz: "Tunnelmitte", text: "Das ist die Mitte des Tunnels. Die Trupps sind aber unterschiedlich schnell." }],
              hilfen: [`Zusammen schaffen die Trupps ${vA + vB} m pro Tag. Wie viele Tage dauert es bis zum Treffen?`, `Der Trupp aus A bohrt ${vA} von je ${vA + vB} Metern, also den Anteil ${vA}/${vA + vB} des Tunnels.`],
              weg: `Zusammen ${vA + vB} m pro Tag: ${z(AB)} m : ${vA + vB} m ≈ ${z(tage)} Tage.<br>Trupp A: ${vA} m · ${z(tage)} ≈ ${z(treff)} m vom Eingang A entfernt.` }
          ],
          pruefungen: [[CB > AB && CB > CA, "CB ist die längste Seite"], [A < 90 && B < 90, "Winkel bei A und B spitz"], [w < 90, "Winkel bei C spitz (Schätzfrage)"]]
        };
      }
    },
    {
      id: 13, niveau: 3, titel: "Das Grundstück", themen: ["Viereck", "Flächeninhalt", "SSS"],
      varianten: [{ AB: 40, BC: 25, CD: 30, DA: 35, AC: 45 }, { AB: 36, BC: 28, CD: 32, DA: 30, AC: 44 }, { AB: 50, BC: 30, CD: 35, DA: 40, AC: 55 }],
      bau: ({ AB, BC, CD, DA, AC }) => {
        const zB = AB * AB + BC * BC - AC * AC, nB = 2 * AB * BC, zD = CD * CD + DA * DA - AC * AC, nD = 2 * CD * DA;
        const B = acos(zB / nB), D = acos(zD / nD), F1 = 0.5 * AB * BC * sin(B), F2 = 0.5 * CD * DA * sin(D);
        return {
          einleitung: `Ein viereckiges Grundstück ABCD wurde vermessen: AB = ${AB} m, BC = ${BC} m, CD = ${CD} m, DA = ${DA} m. Zusätzlich hat man die Diagonale AC = ${AC} m gemessen. Sie teilt das Grundstück in zwei Dreiecke.<br>Für den Flächeninhalt eines Dreiecks aus zwei Seiten und dem eingeschlossenen Winkel gilt: <b>A = ½ · a · b · sin γ</b>.`,
          skizze: { art: "grundstueck", AB, BC, CD, DA, AC },
          profi: {
            teil: "d",
            text: "Profi-Modus: Berechne direkt den Flächeninhalt des ganzen Grundstücks.",
            hilfen: ["Die Diagonale AC teilt das Grundstück in zwei Dreiecke. Von beiden kennst du alle drei Seiten.", "Für jedes Dreieck: einen Winkel mit dem Kosinussatz, dann A = ½ · a · b · sin γ. Zum Schluss addieren."]
          },
          teile: [
            { id: "a", niveau: 2, satz: "winkel", einheit: "°",
              text: "Berechne den Innenwinkel bei B im Dreieck ABC.",
              wert: B,
              hilfen: ["Im Dreieck ABC kennst du alle drei Seiten. Welche liegt dem Winkel bei B gegenüber?", "cos B = (AB² + BC² − AC²) / (2 · AB · BC)"],
              weg: `cos B = (${AB}² + ${BC}² − ${AC}²) / (2 · ${AB} · ${BC}) = (${AB * AB} + ${BC * BC} − ${AC * AC}) / ${nB} = ${zB} / ${nB} ≈ ${z(zB / nB, 4)}<br>Winkel bei B ≈ ${z(B)}°` },
            { id: "b", niveau: 2, satz: "flaeche", einheit: "m²",
              text: "Berechne den Flächeninhalt des Dreiecks ABC.",
              wert: F1,
              fehler: [{ code: "spezial", wert: 0.5 * AB * BC * cos(B), kurz: "cos statt sin", text: "In der Flächenformel steht der Sinus: A = ½ · a · b · sin γ." }, halbVergessen(2 * F1)],
              hilfen: ["Für die Fläche brauchst du zwei Seiten und den Winkel, den sie einschließen.", "A = ½ · AB · BC · sin B"],
              weg: `A₁ = ½ · ${AB} · ${BC} · sin ${z(B)}° ≈ ${g((AB * BC) / 2)} · ${z(sin(B), 4)} ≈ ${z(F1)} m²` },
            { id: "c", niveau: 2, satz: "winkel", einheit: "°",
              text: "Berechne den Innenwinkel bei D im Dreieck ACD.",
              wert: D,
              hilfen: ["Dem Winkel bei D liegt die Diagonale AC gegenüber.", "cos D = (CD² + DA² − AC²) / (2 · CD · DA)"],
              weg: `cos D = (${CD * CD} + ${DA * DA} − ${AC * AC}) / (2 · ${CD} · ${DA}) = ${zD} / ${nD} ≈ ${z(zD / nD, 4)}<br>Winkel bei D ≈ ${z(D)}°` },
            { id: "d", niveau: 3, satz: "flaeche", einheit: "m²",
              text: "Berechne den Flächeninhalt des ganzen Grundstücks.",
              wert: F1 + F2,
              fehler: [halbVergessen(2 * (F1 + F2)), { code: "spezial", wert: F2, kurz: "nur Dreieck ACD", text: "Das ist nur die Fläche des Dreiecks ACD. Addiere noch die Fläche des Dreiecks ABC aus b." }],
              hilfen: ["Berechne zuerst die Fläche des Dreiecks ACD wie in b.", "A₂ = ½ · CD · DA · sin D, dann A₁ + A₂."],
              weg: `A₂ = ½ · ${CD} · ${DA} · sin ${z(D)}° ≈ ${z(F2)} m²<br>A = A₁ + A₂ ≈ ${z(F1)} + ${z(F2)} ≈ ${z(F1 + F2)} m²` }
          ],
          pruefungen: [[AB + BC > AC && CD + DA > AC && Math.abs(AB - BC) < AC && Math.abs(CD - DA) < AC, "beide Dreiecke existieren"]]
        };
      }
    },
    {
      id: 14, niveau: 3, titel: "Zwei Dreiecke auf einmal", themen: ["SsW", "quadratische Gleichung"],
      varianten: [{ a: 6, b: 8, w: 35 }, { a: 5, b: 7, w: 40 }, { a: 7, b: 10, w: 38 }],
      bau: ({ a, b, w }) => {
        const p = -2 * b * cos(w), q = b * b - a * a, D = (p / 2) ** 2 - q, c1 = -p / 2 + wurzel(D), c2 = -p / 2 - wurzel(D);
        return {
          einleitung: `Gegeben sind a = ${a} cm, b = ${b} cm und α = ${w}°. Der Winkel α liegt nicht zwischen a und b (Fall SsW). Trotzdem kannst du den Kosinussatz a² = b² + c² − 2bc · cos α ansetzen. Er wird zu einer quadratischen Gleichung für die unbekannte Seite c.`,
          skizze: { art: "ssw", a, b, w },
          teile: [
            { id: "a", niveau: 3, satz: "quadratisch", einheit: "",
              text: "Setze die Werte ein und bringe die Gleichung auf die Normalform c² + p · c + q = 0. Gib p an (auf zwei Nachkommastellen gerundet).",
              wert: p,
              hilfen: [`${a * a} = ${b * b} + c² − 2 · ${b} · c · cos ${w}°. Bringe alles auf eine Seite, sodass links c² steht.`, "p ist der ganze Faktor vor c, mit seinem Vorzeichen."],
              weg: `${a * a} = ${b * b} + c² − ${2 * b} · cos ${w}° · c   | − ${a * a}<br>0 = c² − ${2 * b} · cos ${w}° · c + ${q}<br>p = −${2 * b} · cos ${w}° ≈ ${z(p, 4)}` },
            { id: "b", niveau: 2, satz: "quadratisch", einheit: "",
              text: "Gib q an.",
              wert: q, fehler: [{ code: "spezial", wert: b * b + a * a, kurz: "a² addiert", text: `Bringst du a² = ${a * a} auf die rechte Seite, wird es abgezogen: q = ${b * b} − ${a * a}.` }],
              hilfen: ["q ist die Zahl ohne c, nachdem alles auf einer Seite steht.", "Welche Zahlen bleiben übrig, wenn du a² auf die rechte Seite bringst?"],
              weg: `q = ${b * b} − ${a * a} = ${q}` },
            { id: "c", niveau: 3, satz: "quadratisch", einheit: "cm",
              text: "Löse die Gleichung mit der p-q-Formel. Gib die größere Lösung c₁ an.",
              wert: c1,
              hilfen: ["p-q-Formel: c = −p/2 ± √((p/2)² − q).", "Rechne −p/2 und (p/2)² − q mit ungerundeten Werten."],
              weg: `−p/2 ≈ ${z(-p / 2, 4)}, (p/2)² − q ≈ ${z(D, 4)}<br>c₁ = ${z(-p / 2, 4)} + √${z(D, 4)} ≈ ${z(c1)} cm` },
            { id: "d", niveau: 3, satz: "quadratisch", einheit: "cm",
              text: "Gib die kleinere Lösung c₂ an.",
              wert: c2,
              hilfen: ["Jetzt das Minuszeichen vor der Wurzel in der p-q-Formel.", "c₂ = −p/2 − √((p/2)² − q)"],
              weg: `c₂ = ${z(-p / 2, 4)} − √${z(D, 4)} ≈ ${z(c2)} cm` },
            { id: "e", niveau: 3, satz: "quadratisch", typ: "auswahl",
              text: "Gib an, wie viele Dreiecke es mit diesen Angaben gibt.",
              optionen: ["zwei, denn beide Lösungen sind positiv", "eines, denn eine Seite kann nur eine Länge haben", "keines, denn bei SsW hilft der Kosinussatz nicht"],
              richtig: 0,
              hilfen: ["Eine Seitenlänge muss positiv sein. Sind beide Lösungen positiv?", "Am Sinussatz hast du gesehen: Bei SsW kann es zwei Dreiecke geben, wenn die Seite gegenüber dem gegebenen Winkel die kürzere ist."],
              weg: `Beide Lösungen sind positiv (${z(c1)} cm und ${z(c2)} cm). Es gibt also zwei verschiedene Dreiecke.<br>Allgemein gilt: Ist die Diskriminante negativ, gibt es kein Dreieck; ist sie null, genau eines. Ist sie positiv, zählen nur die positiven Lösungen. Weil q = b² − a² ist, sind bei a < b beide Lösungen positiv (zwei Dreiecke, wie hier); bei a ≥ b ist q ≤ 0, eine Lösung ist nicht positiv, und es gibt nur ein Dreieck. Das passt zur Mehrdeutigkeit beim Sinussatz.` }
          ],
          pruefungen: [[a < b && D > 0 && c2 > 0, "zwei positive Lösungen"]]
        };
      }
    },
    {
      id: 15, niveau: 3, titel: "Der Schusswinkel", themen: ["Anwendung", "SSS", "SWS"],
      varianten: [{ sl: 16, sr: 19 }, { sl: 14, sr: 18 }, { sl: 18, sr: 20 }],
      bau: ({ sl, sr }) => {
        const tor = 7.32, S = winkel(sl, sr, tor), cL = (sl * sl + tor * tor - sr * sr) / (2 * sl * tor), L = acos(cL), M = seite(sl, tor / 2, L);
        return {
          einleitung: `Eine Fußballspielerin steht im Punkt S. Ihr Abstand zum linken Torpfosten L beträgt ${sl} m, zum rechten Torpfosten R ${sr} m. Das Tor ist 7,32 m breit. Unter welchem Winkel sieht sie das Tor?`,
          skizze: { art: "fussball", sl, sr },
          profi: {
            teil: "c",
            text: "Profi-Modus: Berechne direkt die Entfernung der Spielerin von der Tormitte M.",
            hilfen: ["Die Tormitte M liegt 3,66 m von L entfernt. Im Dreieck SLM fehlt dir noch der Winkel bei L.", "Winkel bei L im Dreieck SLR mit dem Kosinussatz, dann SM mit dem Kosinussatz im Dreieck SLM."]
          },
          teile: [
            { id: "a", niveau: 2, satz: "winkel", einheit: "°",
              text: "Berechne den Schusswinkel ∠LSR.",
              wert: S,
              hilfen: ["Im Dreieck LSR kennst du alle drei Seiten. Die Torbreite liegt dem Schusswinkel gegenüber.", `cos(∠LSR) = (${sl}² + ${sr}² − 7,32²) / (2 · ${sl} · ${sr})`],
              weg: `cos(∠LSR) = (${sl * sl} + ${sr * sr} − 7,32²) / (2 · ${sl} · ${sr}) ≈ ${z(cos(S), 4)}<br>∠LSR ≈ ${z(S)}°` },
            { id: "b", niveau: 3, satz: "stumpf", einheit: "°",
              text: "Berechne den Winkel ∠SLR am linken Pfosten zwischen Torlinie und der Linie zur Spielerin.",
              wert: L,
              hilfen: [`Dem Winkel bei L liegt die Strecke SR = ${sr} m gegenüber.`, `cos(∠SLR) = (${sl}² + 7,32² − ${sr}²) / (2 · ${sl} · 7,32). Achte auf das Vorzeichen!`],
              weg: `cos(∠SLR) = (${sl * sl} + 7,32² − ${sr * sr}) / (2 · ${sl} · 7,32) ≈ ${z(cL, 4)}<br>∠SLR ≈ ${z(L)}° (stumpf: Die Spielerin steht seitlich versetzt, ihr Lotfußpunkt auf der Torlinie liegt links außerhalb des Tores)` },
            { id: "c", niveau: 3, satz: "seite", einheit: "m",
              text: "Berechne die Entfernung der Spielerin von der Tormitte M.",
              wert: M,
              fehler: [{ code: "spezial", wert: sr, kurz: "ganze Torbreite", text: `Mit der ganzen Torbreite 7,32 m kommst du beim rechten Pfosten an (SR = ${sr} m). Die Tormitte M liegt nur 3,66 m von L entfernt.` }].concat(swsFehler(sl, tor / 2, L)),
              hilfen: ["Betrachte das Dreieck SLM. LM ist die halbe Torbreite, den Winkel bei L kennst du aus b.", `SM² = ${sl}² + 3,66² − 2 · ${sl} · 3,66 · cos(∠SLR)`],
              weg: `LM = 7,32 m : 2 = 3,66 m<br>SM² = ${sl}² + 3,66² − 2 · ${sl} · 3,66 · cos ${z(L)}° ≈ ${z(M * M)}<br>SM ≈ ${z(M)} m`,
              skizze: { art: "fussball", sl, sr, mitte: true } }
          ],
          pruefungen: [[cL < 0, "Winkel bei L stumpf"], [sl < sr && sl + tor > sr, "Dreieck existiert, S näher an L"]]
        };
      }
    }
  ];

  const BUCHSTABE = ["A", "B", "C", "D", "E"];
  const anzahlVarianten = (id) => BAU[id - 1].varianten.length;
  // Zahlensatz zum Durchgang: 1. Durchgang A, 2. B, 3. C, 4. wieder A …
  const varianteFuer = (id, durchgang) => (Math.max(1, Number(durchgang) || 1) - 1) % anzahlVarianten(id);

  function baue(id, variante) {
    const b = BAU[id - 1], nr = variante % b.varianten.length;
    const a = Object.assign({ id: b.id, niveau: b.niveau, titel: b.titel, themen: b.themen, variante: nr, zahlensatz: BUCHSTABE[nr] }, b.bau(b.varianten[nr]));
    return a;
  }
  const aufgabeFuer = (id, durchgang) => baue(id, varianteFuer(id, durchgang));
  const AUFGABEN = BAU.map((b) => baue(b.id, 0));

  // Wiederholungskarten. Die Karten mit istSatz lösen nach zwei verfehlten Teilaufgaben einen Hinweis aus.
  const WIEDERHOLUNG = {
    aufbau: {
      name: "Aufbau des Kosinussatzes", istSatz: true,
      merke: "a² = b² + c² − 2bc · cos α<br>b² = a² + c² − 2ac · cos β<br>c² = a² + b² − 2ab · cos γ<br>Links steht das Quadrat einer Seite, rechts die Quadrate der beiden anderen. Der Winkel ist der, den diese beiden einschließen. Er liegt der Seite links gegenüber.",
      tipps: ["Seite und Winkel mit demselben Buchstaben liegen sich gegenüber: a und α, b und β, c und γ.", "Du musst dir nur eine Gleichung merken. Die anderen entstehen durch zyklisches Vertauschen a → b → c → a.", "Die Quadrate nicht vergessen: c = a + b − … ist falsch."],
      buch: "Schreibe die drei Formen des Kosinussatzes auf eine Karteikarte und markiere in einer Planfigur farbig, welche Seite zu welchem Winkel gehört."
    },
    seite: {
      name: "Kosinussatz: dritte Seite (SWS)", istSatz: true,
      merke: "Gegeben: zwei Seiten und der eingeschlossene Winkel. Die dritte Seite liegt diesem Winkel gegenüber: c² = a² + b² − 2ab · cos γ.",
      tipps: ["Wurzel ziehen nicht vergessen: Der Kosinussatz liefert zuerst c².", "Taschenrechner: 2 · a · b · cos γ ist ein Produkt, das als Ganzes abgezogen wird. (a² + b² − 2ab) · cos γ ist falsch.", "Probe: Die dritte Seite muss kürzer sein als die Summe der beiden anderen.", "Modus DEG!"],
      buch: "Wiederhole das Lösungsschema SWS aus der Stationsarbeit (Station 4) und rechne ein Beispiel ohne Hilfe."
    },
    winkel: {
      name: "Kosinussatz: Winkel (SSS)", istSatz: true,
      merke: "Umgestellt nach dem Kosinus: cos γ = (a² + b² − c²) / (2ab). Im Zähler stehen die Quadrate der beiden Seiten, die den Winkel einschließen, minus das Quadrat der gegenüberliegenden Seite. Dann γ = cos⁻¹(…).",
      tipps: ["Beginne mit dem größten Winkel. Er liegt der längsten Seite gegenüber.", "Zähler und Nenner im Taschenrechner jeweils in Klammern setzen.", "Kommt ein Wert kleiner als −1 oder größer als 1 heraus, gibt es kein solches Dreieck (Dreiecksungleichung verletzt)."],
      buch: "Wiederhole Station 5 der Stationsarbeit (Rechnen mit SSS)."
    },
    stumpf: {
      name: "Kosinus stumpfer Winkel", istSatz: true,
      merke: "Für spitze Winkel ist cos positiv, für 90° ist cos = 0, für stumpfe Winkel ist cos negativ. Es gilt cos(180° − φ) = −cos φ. Zu jedem Kosinuswert gibt es zwischen 0° und 180° genau einen Winkel.",
      tipps: ["Minus mal minus ergibt plus: Bei stumpfem γ wird 2ab · |cos γ| addiert.", "Ist c² > a² + b², dann ist γ stumpf. Ist c² = a² + b², dann ist γ = 90°.", "Ein negatives Ergebnis für cos γ ist kein Rechenfehler!"],
      buch: "Wiederhole Station 3 der Stationsarbeit (Kosinus am Einheitskreis)."
    },
    satzwahl: {
      name: "Welcher Satz passt?", istSatz: true,
      merke: "Leitfrage: Kenne ich ein vollständiges Paar aus Seite und Gegenwinkel? Ja → Sinussatz. Nein (SWS oder SSS) → Kosinussatz.",
      tipps: ["SWS: Kosinussatz für die dritte Seite.", "SSS: Kosinussatz für den größten Winkel.", "Den Winkel gegenüber der längsten Seite nie mit dem Sinussatz berechnen: Der Taschenrechner zeigt nur den spitzen Winkel."],
      buch: "Wiederhole die Entscheidungshilfe aus Station 6 der Stationsarbeit."
    },
    sinussatz: {
      name: "Sinussatz", istSatz: true,
      merke: "a / sin α = b / sin β = c / sin γ. Achtung: sin⁻¹ liefert nur Winkel bis 90°. Zu einem Sinuswert gehören zwei Winkel: φ und 180° − φ.",
      tipps: ["Prüfe nach dem Sinussatz, ob der Winkel auch stumpf sein könnte.", "Der Sinussatz ist sicher für Winkel, die nicht der längsten Seite gegenüberliegen."],
      buch: "Wiederhole die Taschenrechnerfalle aus der Stationsarbeit zum Sinussatz."
    },
    pythagoras: {
      name: "Satz des Pythagoras", istSatz: true,
      merke: "Im rechtwinkligen Dreieck gilt c² = a² + b² (c ist die Hypotenuse). Das ist der Kosinussatz für γ = 90°, denn cos 90° = 0.",
      tipps: ["Die Hypotenuse liegt dem rechten Winkel gegenüber und ist die längste Seite."],
      buch: "Leite aus dem Kosinussatz den Satz des Pythagoras her, indem du γ = 90° einsetzt."
    },
    flaeche: {
      name: "Flächeninhalt mit dem Sinus", istSatz: true,
      merke: "A = ½ · a · b · sin γ. Man braucht zwei Seiten und den Winkel, den sie einschließen.",
      tipps: ["Die Höhe auf a ist h = b · sin γ. Daraus folgt die Formel A = ½ · a · h.", "Bei SSS zuerst einen Winkel mit dem Kosinussatz berechnen."],
      buch: "Begründe die Flächenformel mit einer Skizze der Höhe (Stationsarbeit, Aufgabe 7.3)."
    },
    quadratisch: {
      name: "SsW mit dem Kosinussatz", istSatz: true,
      merke: "Bei SsW wird der Kosinussatz zu einer quadratischen Gleichung für die unbekannte Seite. Die Anzahl der positiven Lösungen ist die Anzahl der Dreiecke.",
      tipps: ["Alles auf eine Seite bringen, sodass die Gleichung c² + p · c + q = 0 lautet. p ist der ganze Faktor vor c, mit Vorzeichen (hier meist negativ).", "p-q-Formel: c = −p/2 ± √((p/2)² − q).", "Nur positive Lösungen sind Seitenlängen."],
      buch: "Wiederhole die p-q-Formel und Aufgabe 7.2 der Stationsarbeit."
    },
    winkelsumme: { name: "Winkelsumme", istSatz: false,
      merke: "α + β + γ = 180°. Im Parallelogramm ergänzen sich benachbarte Winkel zu 180°.", tipps: [], buch: "" },
    rechnen: { name: "Rechnen mit Quadraten", istSatz: false,
      merke: "Erst quadrieren, dann addieren oder subtrahieren. Mit ungerundeten Werten weiterrechnen.", tipps: [], buch: "" },
    sachrechnen: { name: "Sachrechnen", istSatz: false,
      merke: "Weg = Geschwindigkeit · Zeit. Auf passende Einheiten achten.", tipps: [], buch: "" }
  };

  const NIVEAUS = { 1: "Basis", 2: "Standard", 3: "Expert" };

  const ziel = typeof window !== "undefined" ? window : globalThis;
  ziel.AUFGABEN = AUFGABEN;
  ziel.aufgabeFuer = aufgabeFuer;
  ziel.WIEDERHOLUNG = WIEDERHOLUNG;
  ziel.NIVEAUS = NIVEAUS;
  if (typeof module !== "undefined") module.exports = { AUFGABEN, BAU, baue, aufgabeFuer, varianteFuer, WIEDERHOLUNG, NIVEAUS };
})();
