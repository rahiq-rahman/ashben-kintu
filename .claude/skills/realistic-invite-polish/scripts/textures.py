#!/usr/bin/env python3
"""Inject procedural texture data URIs into a CSS source file.

usage: textures.py IN.src.css OUT.css [--gold #c9a34e] [--tint .3,.62,.5]

Placeholders replaced (write them inside url("...")):
  {{GRAIN_DARK}} {{GRAIN_LIGHT}} {{CLOUD}} {{WOOD}}
  {{GIRIH}} {{GIRIH_SOFT}} {{GIRIH_BOLD}} {{DAMASK}}
"""
import argparse, re, sys, urllib.parse

W = "xmlns='http://www.w3.org/2000/svg'"


def uri(svg):
    return "data:image/svg+xml," + urllib.parse.quote(" ".join(svg.split()), safe=" =:/,'.-()")


def noise(rgb, a):
    # fine grain; rgb 0 = dark specks (paper), 1 = light specks (velvet)
    return (f"<svg {W} width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' "
            f"numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 {rgb} 0 0 0 0 {rgb} 0 0 0 0 {rgb} 0 0 0 {a} 0'/>"
            f"</filter><rect width='100%' height='100%' filter='url(#n)'/></svg>")


def cloud(r, g, b):
    # large soft patches, like velvet sheen or clouded marble
    return (f"<svg {W} width='800' height='800' preserveAspectRatio='none'><filter id='c'><feTurbulence type='fractalNoise' "
            f"baseFrequency='.003 .006' numOctaves='4' seed='4'/><feColorMatrix values='0 0 0 0 {r} 0 0 0 0 {g} 0 0 0 0 {b} .55 0 0 0 -.3'/>"
            f"</filter><rect width='100%' height='100%' filter='url(#c)'/></svg>")


WOOD = (f"<svg {W} width='220' height='220'><filter id='w'><feTurbulence type='fractalNoise' baseFrequency='.55 .012' numOctaves='3' "
        f"seed='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 -.48'/></filter>"
        f"<rect width='100%' height='100%' filter='url(#w)'/></svg>")

# 8-point khatam star + lines to tile edges/corners -> classic girih lattice when tiled
STAR = "M32 17L36.39 21.39H42.61V27.61L47 32 42.61 36.39V42.61H36.39L32 47 27.61 42.61H21.39V36.39L17 32 21.39 27.61V21.39H27.61Z"
LINES = "M32 17V0M47 32H64M32 47V64M17 32H0M42.61 21.39L64 0M42.61 42.61L64 64M21.39 42.61L0 64M21.39 21.39L0 0"


def girih(color, op, sw):
    return (f"<svg {W} width='64' height='64' viewBox='0 0 64 64'><g fill='none' stroke='{color}' stroke-opacity='{op}' "
            f"stroke-width='{sw}'><path d='{STAR}'/><path d='{LINES}'/></g></svg>")


def damask(color, op):
    # diamond trellis with a small four-petal flower at each crossing — reads as printed stationery
    return (f"<svg {W} width='60' height='60' viewBox='0 0 60 60'><g fill='none' stroke='{color}' stroke-opacity='{op}' stroke-width='1'>"
            f"<path d='M30 0L60 30 30 60 0 30Z'/>"
            f"<path d='M30 24c3 2 3 10 0 12-3-2-3-10 0-12zM24 30c2-3 10-3 12 0-2 3-10 3-12 0z'/></g>"
            f"<circle cx='30' cy='30' r='1.4' fill='{color}' fill-opacity='{op}'/></svg>")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src"); ap.add_argument("out")
    ap.add_argument("--gold", default="#c9a34e", help="stroke colour for lattice patterns")
    ap.add_argument("--tint", default=".3,.62,.5", help="cloud colour as r,g,b in 0..1 (emerald default)")
    ap.add_argument("--paper-grain", type=float, default=.09)
    ap.add_argument("--velvet-grain", type=float, default=.12)
    a = ap.parse_args()
    r, g, b = (float(x) for x in a.tint.split(","))
    subs = {
        "GRAIN_DARK": noise(0, a.paper_grain), "GRAIN_LIGHT": noise(1, a.velvet_grain), "CLOUD": cloud(r, g, b), "WOOD": WOOD,
        "GIRIH": girih(a.gold, .11, 1), "GIRIH_SOFT": girih(a.gold, .16, 1), "GIRIH_BOLD": girih(a.gold, .5, 1.6),
        "DAMASK": damask(a.gold, .14),
    }
    css = open(a.src, encoding="utf8").read()
    for k, v in subs.items():
        css = css.replace("{{" + k + "}}", uri(v))
    left = re.findall(r"\{\{[A-Z_]+\}\}", css)
    if left:
        sys.exit(f"unknown placeholders: {sorted(set(left))}")
    open(a.out, "w", encoding="utf8").write(css)
    print(f"wrote {a.out} ({len(css)} bytes)")


if __name__ == "__main__":
    main()
