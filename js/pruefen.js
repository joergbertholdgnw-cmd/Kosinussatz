// Erkennt Zahleneingaben in deutscher und englischer Schreibweise, vergleicht sie mit dem Sollwert
// und erkennt typische Fehler.
(function () {
  const TOLERANZ = 0.01; // ±1 % wegen gerundeter Zwischenergebnisse

  // Gibt alle plausiblen Lesarten einer Eingabe zurück, z. B. „2.574“ als 2574 und als 2,574.
  function zahlenAusEingabe(eingabe) {
    let s = String(eingabe).trim().replace(/[−–]/g, "-").replace(/\s+/g, "").replace(/['’]/g, "");
    s = s.replace(/[a-zA-Z²³°%]+$/g, "").replace(/(e)(?=-?\d)/i, "e");
    if (!s) return [];
    const lesarten = new Set();
    const versuche = (t) => { const z = Number(t); if (t !== "" && Number.isFinite(z)) lesarten.add(z); };
    if (s.includes(",") && s.includes(".")) {
      // Das letzte Zeichen von beiden ist das Dezimaltrennzeichen
      if (s.lastIndexOf(",") > s.lastIndexOf(".")) versuche(s.replace(/\./g, "").replace(",", "."));
      else versuche(s.replace(/,/g, ""));
    } else if (s.includes(",")) {
      if ((s.match(/,/g) || []).length > 1) versuche(s.replace(/,/g, ""));
      else versuche(s.replace(",", "."));
    } else if ((s.match(/\./g) || []).length > 1) {
      versuche(s.replace(/\./g, ""));
    } else {
      versuche(s);
      if (/^-?\d{1,3}\.\d{3}$/.test(s)) versuche(s.replace(".", "")); // Tausenderpunkt
    }
    return [...lesarten];
  }

  function istRichtig(eingabe, sollwert) {
    const grenze = Math.max(Math.abs(sollwert) * TOLERANZ, 0.005);
    return zahlenAusEingabe(eingabe).some((z) => Math.abs(z - sollwert) <= grenze);
  }

  // Typische Fehler: kurz = Stichwort für den Adminbereich, text = Rückmeldung an die Lernenden
  const FEHLERARTEN = {
    rad: { kurz: "Modus RAD", text: "Dein Ergebnis passt zu einem Taschenrechner im Modus RAD. Stelle ihn auf DEG (Grad) und rechne noch einmal." },
    klammer: { kurz: "Klammerfehler", text: "Es sieht aus, als hättest du (… + … − 2 · … · …) · cos gerechnet. Nur das Produkt 2ab · cos γ wird abgezogen, die Quadrate gehören nicht mit in die Klammer." },
    plus: { kurz: "Rechenzeichen", text: "Es sieht aus, als hättest du 2ab · cos γ addiert. Im Kosinussatz wird dieser Term abgezogen." },
    stumpfMinus: { kurz: "cos negativ übersehen", text: "Der Winkel ist stumpf, also ist cos negativ. „Minus mal minus“: Der Term 2ab · cos γ macht das Ergebnis hier größer. Prüfe das Vorzeichen." },
    wurzelFehlt: { kurz: "Wurzel vergessen", text: "Das ist das Quadrat der gesuchten Länge. Ziehe noch die Wurzel." },
    wurzelZuViel: { kurz: "Wurzel zu früh", text: "Hier ist das Quadrat gefragt. Du hast schon die Wurzel gezogen." },
    vorzeichen: { kurz: "Vorzeichen", text: "Der Betrag stimmt, aber das Vorzeichen nicht. Prüfe deine Umformung und das Vorzeichen von cos." },
    ergaenzung: { kurz: "180° − Winkel", text: "Das ist 180° minus dem gesuchten Winkel. Ist der Winkel spitz oder stumpf? cos⁻¹ liefert ihn direkt richtig, sin⁻¹ nur den spitzen." },
    gegenueber: { kurz: "Seite/Winkel vertauscht", text: "Seite und Winkel passen nicht zusammen. Im Zähler wird das Quadrat der Seite abgezogen, die dem gesuchten Winkel gegenüberliegt." },
    anderer: { kurz: "Wert aus anderer Teilaufgabe", text: "Das ist das Ergebnis einer anderen Teilaufgabe. Prüfe, welche Größe hier gefragt ist." },
    gerundet: { kurz: "knapp daneben", text: "Knapp daneben. Hast du zu früh gerundet? Rechne mit ungerundeten Zwischenergebnissen weiter." }
  };
  const LAENGEN = ["cm", "m", "km"];

  // Sucht den vermutlichen Fehler hinter einer falschen Eingabe. Liefert { code, kurz, text } oder null.
  function diagnose(eingabe, teil, aufgabe) {
    const zahlen = zahlenAusEingabe(eingabe);
    if (!zahlen.length || teil.typ === "auswahl" || teil.typ === "begruendung" || istRichtig(eingabe, teil.wert)) return null;
    const trifft = (w) => Number.isFinite(w) && Math.abs(w - teil.wert) > Math.abs(teil.wert) * TOLERANZ && istRichtig(eingabe, w);
    const art = (code, extra) => Object.assign({ code }, FEHLERARTEN[code], extra);
    for (const f of teil.fehler || []) if (trifft(f.wert)) return f.code === "spezial" ? { code: "spezial", kurz: f.kurz, text: f.text } : art(f.code);
    const e = teil.einheit || "";
    if (e.endsWith("²") && teil.wert > 0 && trifft(Math.sqrt(teil.wert))) return art("wurzelZuViel");
    if (LAENGEN.includes(e) && teil.wert > 1.5 && trifft(teil.wert ** 2)) return art("wurzelFehlt");
    for (const t of (aufgabe && aufgabe.teile) || []) {
      if (t === teil || t.typ === "auswahl" || t.typ === "begruendung" || !trifft(t.wert)) continue;
      return art("anderer", { kurz: `Wert aus ${t.id})`, text: `Das ist das Ergebnis von Teilaufgabe ${t.id}). Hier ist etwas anderes gefragt. Prüfe, welche Größe gesucht ist.` });
    }
    if (Math.abs(teil.wert) > 0.001 && trifft(-teil.wert)) return art("vorzeichen");
    if (e === "°" && trifft(180 - teil.wert)) return art("ergaenzung");
    if (e === "°" && trifft((teil.wert * Math.PI) / 180)) return art("rad");
    if (zahlen.some((z) => Math.abs(z - teil.wert) <= Math.max(Math.abs(teil.wert) * 0.05, 0.02))) return art("gerundet");
    return null;
  }

  const ziel = typeof window !== "undefined" ? window : globalThis;
  ziel.zahlenAusEingabe = zahlenAusEingabe;
  ziel.istRichtig = istRichtig;
  ziel.diagnose = diagnose;
  ziel.FEHLERARTEN = FEHLERARTEN;
  if (typeof module !== "undefined") module.exports = { zahlenAusEingabe, istRichtig, diagnose, FEHLERARTEN, TOLERANZ };
})();
