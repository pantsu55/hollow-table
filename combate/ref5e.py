#!/usr/bin/env python3
"""Consulta rápida das magias como estão no 5etools (referência do plano).

Uso:  python3 combate/ref5e.py "Scorching Ray" "Melf's Acid Arrow"
      python3 combate/ref5e.py --circulo 2        (lista os nomes do 2º círculo)

Os dados vêm do espelho público do 5etools servido pelo jsDelivr (o 5e.tools
em si fica atrás de verificação anti-robô). Baixa uma vez e guarda em
/tmp/ref5e_cache; as consultas seguintes são locais. A saída é compacta
de propósito (uma magia ≈ 10 linhas), para gastar pouco ao conferir.
Não grava nada no repositório.
"""
import json, os, re, sys, urllib.request

BASE = "https://cdn.jsdelivr.net/gh/5etools-mirror-3/5etools-src@main/data/spells/spells-%s.json"
FONTES = ["phb", "xge", "tce"]
CACHE = "/tmp/ref5e_cache"
ESC = {"A": "ação", "R": "reação", "B": "ação bônus"}


def carrega():
    os.makedirs(CACHE, exist_ok=True)
    magias = []
    for f in FONTES:
        p = os.path.join(CACHE, f + ".json")
        if not os.path.exists(p):
            with urllib.request.urlopen(BASE % f, timeout=60) as r:
                dados = r.read()
            open(p, "wb").write(dados)
        magias += json.load(open(p, encoding="utf-8"))["spell"]
    return magias


def limpa(t):
    # {@damage 3d8} -> 3d8 ; {@condition blinded|PHB|cego} -> cego/blinded
    def tag(m):
        partes = m.group(2).split("|")
        if m.group(1) == "quickref":   # {@quickref difficult terrain||3}: o 3 é a página, não o texto
            return partes[4] if len(partes) > 4 and partes[4] else partes[0]
        return partes[2] if len(partes) > 2 and partes[2] else partes[0]
    return re.sub(r"\{@(\w+) ([^}]*)\}", tag, t)


def achata(entradas):
    saida = []
    for e in entradas or []:
        if isinstance(e, str):
            saida.append(limpa(e))
        elif isinstance(e, dict):
            if e.get("type") == "list":
                for i in e.get("items", []):
                    saida += achata([i])
            elif e.get("type") == "table":
                saida.append("[tabela %s]" % limpa(e.get("caption", "")))
                for linha in e.get("rows", []):
                    saida.append("  " + " | ".join(limpa(str(c)) if not isinstance(c, dict) else str(c.get("roll", c)) for c in linha))
            else:
                if e.get("name"):
                    saida.append(e["name"] + ":")
                saida += achata(e.get("entries") or ([e["entry"]] if e.get("entry") else []))
    return saida


def tempo(t):
    return ", ".join("%s %s" % (x["number"], ESC.get(x["unit"], x["unit"])) + (" (%s)" % limpa(x["condition"]) if x.get("condition") else "") for x in t)


def alcance(r):
    d = r.get("distance", {})
    tipo = r.get("type")
    if tipo == "point" and d.get("type") in ("touch", "self", "sight", "unlimited"):
        return d["type"]
    base = "%s %s" % (d.get("amount", ""), d.get("type", "")) if d else ""
    return ("%s de %s" % (tipo, base) if tipo not in ("point", None) else base).strip()


def duracao(ds):
    out = []
    for d in ds:
        if d["type"] == "timed":
            s = "%s %s" % (d["duration"]["amount"], d["duration"]["type"])
            if d.get("concentration"):
                s += " (concentração)"
            out.append(s)
        else:
            out.append(d["type"] + (" até dissipar" if d.get("ends") else ""))
    return ", ".join(out)


def mostra(m):
    c = m["components"]
    comp = "".join(k.upper() for k in "vsm" if c.get(k))
    if isinstance(c.get("m"), (str, dict)):
        mat = c["m"] if isinstance(c["m"], str) else c["m"].get("text", "")
        comp += " (%s)" % limpa(mat)
    print("== %s [%s p.%s] círculo %s, escola %s" % (m["name"], m["source"], m.get("page", "?"), m["level"], m["school"]))
    print("   tempo: %s | alcance: %s | comp.: %s | duração: %s" % (tempo(m["time"]), alcance(m["range"]), comp, duracao(m["duration"])))
    extra = []
    for k, nome in (("savingThrow", "salvaguarda"), ("damageInflict", "dano"), ("conditionInflict", "condição"), ("spellAttack", "ataque")):
        if m.get(k):
            extra.append("%s=%s" % (nome, "/".join(m[k])))
    if extra:
        print("   meta: " + "; ".join(extra))
    for l in achata(m["entries"]):
        print("   " + l)
    for l in achata(m.get("entriesHigherLevel")):
        print("   [círculos maiores] " + l)


def main(args):
    magias = carrega()
    if args and args[0] == "--circulo":
        n = int(args[1])
        print("\n".join(sorted("%s (%s)" % (m["name"], m["source"]) for m in magias if m["level"] == n)))
        return
    for nome in args:
        achou = [m for m in magias if m["name"].lower() == nome.lower()]
        if not achou:
            achou = [m for m in magias if nome.lower() in m["name"].lower()]
        if not achou:
            print("== %s: não encontrada em PHB/XGE/TCE" % nome)
        for m in achou:
            mostra(m)


if __name__ == "__main__":
    main(sys.argv[1:])
