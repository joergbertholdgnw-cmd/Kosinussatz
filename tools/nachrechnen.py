# Unabhängige Zweitrechnung aller Sollwerte mit sympy (exakte Ausdrücke, dann numerisch),
# für jeden Zahlensatz (Parallelaufgaben) jeder Aufgabe.
# Aufruf: python tools/nachrechnen.py  (liest Zahlensätze und Werte aus js/aufgaben.js über node)
import json
import subprocess
import sys
from pathlib import Path

from sympy import acos, asin, cos, deg, rad, sin, sqrt, Rational as R, nsimplify

wurzel = Path(__file__).resolve().parent.parent


def c(g):
    return cos(rad(g))


def s(g):
    return sin(rad(g))


def seite(x, y, w):
    return sqrt(x**2 + y**2 - 2 * x * y * c(w))


def winkel(x, y, gegen):
    return deg(acos((x**2 + y**2 - gegen**2) / (2 * x * y)))


def erwartet(nr, v):
    v = {k: (nsimplify(x) if not isinstance(x, list) else [nsimplify(y) for y in x]) for k, x in v.items()}
    if nr == 1:
        a2 = v["b"] ** 2 + v["c"] ** 2 - v["b"] * v["c"]
        return [None, a2, sqrt(a2)]
    if nr == 2:
        a, b, w = v["a"], v["b"], v["w"]
        return [None, seite(a, b, w) ** 2, seite(a, b, w), seite(a, b, 2 * w), None]
    if nr == 3:
        a, b = v["a"], v["b"]
        return [seite(a, b, 60), sqrt(a**2 + b**2), R(-1, 2), seite(a, b, 120), None, None]
    if nr == 4:
        a, b, cc = v["a"], v["b"], v["c"]
        ga, al = winkel(a, b, cc), winkel(b, cc, a)
        return [None, (a**2 + b**2 - cc**2) / (2 * a * b), ga, al, 180 - ga - al]
    if nr == 5:
        ab = seite(v["PA"], v["PB"], v["w"])
        return [None, ab, winkel(v["PA"], ab, v["PB"])]
    if nr == 6:
        a, cc, w = v["a"], v["c"], v["w"]
        b = seite(a, cc, w)
        al = winkel(b, cc, a)
        return [b, None, al, 180 - w - al, None]
    if nr == 7:
        a, b, cc = v["a"], v["b"], v["c"]
        be = winkel(a, cc, b)
        al = winkel(b, cc, a)  # unabhängig mit dem Kosinussatz statt dem Sinussatz der App
        return [None, (a**2 + cc**2 - b**2) / (2 * a * cc), be, None, al, 180 - be - al]
    if nr == 8:
        s1, s2 = v["v1"] * v["t"], v["v2"] * v["t"]
        return [s1, s2, seite(s1, s2, v["w"]), seite(2 * s1, 2 * s2, v["w"])]
    if nr == 9:
        a, b, cc = v["a"], v["b"], v["c"]
        L, p, q = v["lea"]
        return [cc**2 - a**2 - b**2, None, winkel(a, b, cc), sqrt(a**2 + b**2), (p**2 + q**2 - L**2) / (2 * p * q), None]
    if nr == 10:
        a, b, w = v["a"], v["b"], v["w"]
        f, e = seite(a, b, w), seite(a, b, 180 - w)
        return [180 - w, f, e, 2 * (a**2 + b**2), None, b * c(w), b * s(w), (b * s(w)) ** 2 + (a - b * c(w)) ** 2, None]
    if nr == 11:
        b, cc, w = v["b"], v["c"], v["w"]
        a = seite(b, cc, w)
        ga = winkel(a, b, cc)
        return [a, deg(asin(cc * s(w) / a)), ga, 180 - w - ga, None]
    if nr == 12:
        ab = seite(v["CA"], v["CB"], v["w"])
        return [ab, winkel(v["CA"], ab, v["CB"]), None, deg(asin(v["CA"] * s(v["w"]) / ab)), ab * v["vA"] / (v["vA"] + v["vB"])]
    if nr == 13:
        B, D = winkel(v["AB"], v["BC"], v["AC"]), winkel(v["CD"], v["DA"], v["AC"])
        F1, F2 = v["AB"] * v["BC"] * s(B) / 2, v["CD"] * v["DA"] * s(D) / 2
        return [B, F1, D, F1 + F2]
    if nr == 14:
        a, b, w = v["a"], v["b"], v["w"]
        p, q = -2 * b * c(w), b**2 - a**2
        d = sqrt((p / 2) ** 2 - q)
        return [p, q, -p / 2 + d, -p / 2 - d, None]
    if nr == 15:
        tor = R(732, 100)
        L = winkel(v["sl"], tor, v["sr"])
        return [winkel(v["sl"], v["sr"], tor), L, seite(v["sl"], tor / 2, L)]


js = ("const m=require('./js/aufgaben.js');console.log(JSON.stringify(m.BAU.map(b=>b.varianten.map((v,i)=>"
      "({v,werte:m.baue(b.id,i).teile.map(t=>(t.typ==='auswahl'||t.typ==='begruendung')?null:t.wert)})))))")
daten = json.loads(subprocess.run(["node", "-e", js], cwd=wurzel, capture_output=True, text=True, check=True).stdout)

fehler = pruef = 0
for nr, varianten in enumerate(daten, start=1):
    for i, d in enumerate(varianten):
        name = f"Aufgabe {nr}, Zahlensatz {'ABCDE'[i]}"
        soll, ist = erwartet(nr, d["v"]), d["werte"]
        if len(ist) != len(soll):
            print(f"{name}: {len(ist)} Teilaufgaben im Code, {len(soll)} in der Zweitrechnung")
            fehler += 1
            continue
        for k, (x, y) in enumerate(zip(ist, soll)):
            if (x is None) != (y is None):
                print(f"{name}{chr(97 + k)}: Auswahl/Zahl passt nicht")
                fehler += 1
            elif y is not None:
                pruef += 1
                if abs(x - float(y.evalf(15) if hasattr(y, "evalf") else y)) > 1e-9 * max(1, abs(x)):
                    print(f"{name}{chr(97 + k)}: Code {x} ≠ sympy {float(y)}")
                    fehler += 1
print(f"{fehler} Abweichung(en)." if fehler else f"Alle {pruef} Sollwerte aller Zahlensätze stimmen mit der sympy-Rechnung überein.")
sys.exit(1 if fehler else 0)
