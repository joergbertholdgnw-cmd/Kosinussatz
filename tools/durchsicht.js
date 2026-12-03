// Erzeugt die Aufgabenübersicht mit Lösungen für die Durchsicht durch die Lehrkraft (Markdown).
// Aufruf: node tools/durchsicht.js [niveau]
const { AUFGABEN, BAU, baue, WIEDERHOLUNG } = require("../js/aufgaben.js");
const nur = Number(process.argv[2]) || 0;
const zahl = (x) => x.toLocaleString("de-DE", { maximumFractionDigits: 2 });
// Zeilenumbrüche der Lösungswege bleiben als <br> erhalten (GitHub zeigt sie an), übrige Auszeichnungen entfallen
const text = (s) => s.replace(/<sub>(.*?)<\/sub>/g, "_$1").replace(/<(?!br>)[^>]+>/g, "");
let md = "# Kosinussatz mit Sternen – Aufgaben mit Lösungen\n\nErzeugt mit `node tools/durchsicht.js`. Die Reihenfolge der Antwortmöglichkeiten wird in der App gemischt.\n" +
  "Jede Aufgabe hat mehrere Zahlensätze (Parallelaufgaben): Im 1. Durchgang rechnen alle Zahlensatz A, beim Neu-Rechnen kommt B, dann C. Ausführlich steht hier Zahlensatz A, für B und C folgen die Lösungen.\n\n";
for (const a of AUFGABEN.filter((x) => !nur || x.niveau === nur)) {
  md += `### ${a.id}. ${a.titel} ${"★".repeat(a.niveau)}\n\n${text(a.einleitung)}\n\n`;
  if (a.schaetzen) md += `*Schätzfrage vorab (ohne Wertung):* ${text(a.schaetzen.frage)} → ${text(a.schaetzen.optionen[a.schaetzen.richtig])}\n\n`;
  if (a.entdecken) md += `*Zum Ausprobieren:* Schieberegler für den Winkel γ mit mitwachsender Skizze (ohne Zahlenwerte).\n\n`;
  if (a.profi) md += `*Profi-Modus:* nur Teilaufgabe ${a.profi.teil}) mit dem Text „${text(a.profi.text)}“. Richtig gelöst zählt die ganze Aufgabe.\n\n`;
  for (const t of a.teile) {
    md += `**${t.id}) ${"★".repeat(t.niveau)}** ${text(t.text)}\n\n`;
    if (t.typ === "auswahl") {
      md += t.optionen.map((o, i) => `- ${i === t.richtig ? "**[richtig]** " : ""}${text(o)}\n`).join("");
      md += `- Thema: ${WIEDERHOLUNG[t.satz].name}\n`;
    } else if (t.typ === "begruendung") {
      md += `- Freie Antwort, Selbsteinschätzung anhand der Kriterien: ${t.kriterien.map(text).join(" / ")}\n- Musterlösung: ${text(t.weg)}\n`;
    } else md += `- Lösung: **${zahl(t.wert)} ${t.einheit}** (${WIEDERHOLUNG[t.satz].name})\n`;
    if (t.typ !== "begruendung") md += `- Lösungsweg: ${text(t.weg)}\n`;
    md += `- Hilfe 1: ${text(t.hilfen[0])}\n- Hilfe 2: ${text(t.hilfen[1])}\n\n`;
  }
  for (let v = 1; v < BAU[a.id - 1].varianten.length; v++) {
    const p = baue(a.id, v);
    md += `*Zahlensatz ${p.zahlensatz}:* ${text(p.einleitung)}<br>Lösungen: ` +
      p.teile.map((t) => `${t.id}) ${t.typ === "auswahl" ? text(t.optionen[t.richtig]) : t.typ === "begruendung" ? "Begründung" : `${zahl(t.wert)} ${t.einheit}`.trim()}`).join(" · ") + "\n\n";
  }
}
process.stdout.write(md);
