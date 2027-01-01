#!/usr/bin/env python3
"""Consulta rápida das magias e das criaturas como estão no 5etools (referência do plano).

Uso:  python3 combate/ref5e.py "Scorching Ray" "Melf's Acid Arrow"
      python3 combate/ref5e.py --circulo 2        (lista os nomes do 2º círculo)
      python3 combate/ref5e.py --criatura "Undead Spirit" "Dretch"   (bloco da criatura: as invocadas do Tasha estão aqui)

Os dados vêm do espelho público do 5etools servido pelo jsDelivr (o 5e.tools
em si fica atrás de verificação anti-robô). Baixa uma vez e guarda em
/tmp/ref5e_cache; as consultas seguintes são locais. A saída é compacta
de propósito (uma magia ≈ 10 linhas), para gastar pouco ao conferir.
Não grava nada no repositório.
"""
import json, os, re, sys, urllib.request

RAIZ = "https://cdn.jsdelivr.net/gh/5etools-mirror-3/5etools-src@main/data/"
BASE = RAIZ + "spells/spells-%s.json"
FONTES = ["phb", "xge", "tce"]
BESTIARIOS = ["tce", "mm"]
CACHE = "/tmp/ref5e_cache"
ESC = {"A": "ação", "R": "reação", "B": "ação bônus"}
ATAQUE = {"mw": "ataque corpo a corpo com arma:", "rw": "ataque à distância com arma:", "mw,rw": "ataque corpo a corpo ou à distância com arma:", "ms": "ataque corpo a corpo de magia:", "rs": "ataque à distância de magia:"}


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


def carrega_criaturas():
    os.makedirs(CACHE, exist_ok=True)
    L = []
    for f in BESTIARIOS:
        p = os.path.join(CACHE, "bestiary-%s.json" % f)
        if not os.path.exists(p):
            with urllib.request.urlopen(RAIZ + "bestiary/bestiary-%s.json" % f, timeout=60) as r:
                dados = r.read()
            open(p, "wb").write(dados)
        L += json.load(open(p, encoding="utf-8"))["monster"]
    return L


def limpa(t):
    # {@damage 3d8} -> 3d8 ; {@condition blinded|PHB|cego} -> cego/blinded
    def tag(m):
        partes = m.group(2).split("|")
        if m.group(1) == "quickref":   # {@quickref difficult terrain||3}: o 3 é a página, não o texto
            return partes[4] if len(partes) > 4 and partes[4] else partes[0]
        if m.group(1) == "atk":
            return ATAQUE.get(partes[0], partes[0])
        if m.group(1) in ("hit", "dc"):
            return ("CD " if m.group(1) == "dc" else "+") + partes[0]
        return partes[2] if len(partes) > 2 and partes[2] else partes[0]
    t = t.replace("{@h}", "Acerto: ").replace("{@hitYourSpellAttack}", "seu ataque mágico").replace("summonSpellLevel", "o círculo da magia")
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


def lista(v):
    """imunidades, resistências e condições: textos, ou {"immune": [...], "note": "..."}"""
    out = []
    for x in v or []:
        if isinstance(x, str):
            out.append(limpa(x))
        else:
            dentro = next((x[k] for k in ("immune", "resist", "vulnerable", "conditionImmune") if k in x), [])
            out.append((lista(dentro) + " " + limpa(x.get("note", x.get("special", "")))).strip())
    return ", ".join(out)


def mostra_criatura(c):
    ca = [x if isinstance(x, int) else x.get("special") or "%s%s" % (x.get("ac", ""), " (%s)" % limpa(", ".join(x["from"])) if x.get("from") else "") for x in c.get("ac", [])]
    pv, tipo, nd = c.get("hp", {}), c.get("type", ""), c.get("cr", "—")
    vel = ["%s %s" % (k, limpa("%s %s" % (v["number"], v.get("condition", ""))) if isinstance(v, dict) else v) for k, v in c.get("speed", {}).items() if not isinstance(v, bool)]
    print("== %s [%s p.%s] %s, %s, ND %s" % (c["name"], c["source"], c.get("page", "?"), "/".join(c.get("size", [])), tipo if isinstance(tipo, str) else tipo.get("type"), nd if isinstance(nd, str) else nd.get("cr")))
    print("   CA %s | PV %s | deslocamento: %s" % (", ".join(map(str, ca)), pv.get("special") or "%s (%s)" % (pv.get("average"), pv.get("formula")), ", ".join(vel)))
    print("   " + "  ".join("%s %s" % (k.upper(), c.get(k)) for k in ("str", "dex", "con", "int", "wis", "cha")))
    for k, nome in (("resist", "resistências"), ("immune", "imunidades"), ("vulnerable", "vulnerabilidades"), ("conditionImmune", "imune às condições"), ("senses", "sentidos")):
        if c.get(k):
            print("   %s: %s" % (nome, lista(c[k])))
    for k, nome in (("save", "salvaguardas"), ("skill", "perícias")):
        if c.get(k):
            print("   %s: %s" % (nome, ", ".join("%s %s" % kv for kv in c[k].items())))
    for k, nome in (("trait", ""), ("action", "[ação] "), ("bonus", "[ação bônus] "), ("reaction", "[reação] ")):
        for e in c.get(k, []):
            print("   %s%s: %s" % (nome, limpa(e["name"]), " ".join(achata(e.get("entries")))))


def main(args):
    if args and args[0] == "--criatura":
        todas = carrega_criaturas()
        for nome in args[1:]:
            achou = [c for c in todas if c["name"].lower() == nome.lower()] or [c for c in todas if nome.lower() in c["name"].lower()]
            if not achou:
                print("== %s: não encontrada no Livro dos Monstros nem no Tasha" % nome)
            for c in achou[:6]:
                if "_copy" in c:
                    print("== %s [%s]: cópia de %s" % (c["name"], c["source"], c["_copy"].get("name")))
                else:
                    mostra_criatura(c)
        return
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
