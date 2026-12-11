#!/usr/bin/env python3
"""Inject procedural texture data URIs into a CSS source file.

usage: textures.py IN.src.css OUT.css [--gold #c9a34e] [--tint .3,.62,.5]

Placeholders replaced (write them inside url("...")):
  {{GRAIN_DARK}} {{GRAIN_LIGHT}} {{CLOUD}} {{WOOD}}
  {{GIRIH}} {{GIRIH_SOFT}} {{GIRIH_BOLD}} {{DAMASK}}
  {{VELVET}} crushed-velvet sheen/shade overlay (neutral; put it over a coloured base, size cover)
  {{DAMASK_WALL}} embossed ogee damask wallpaper (100x150 tile; ~120px wide looks right)
  {{DAMASK_OGEE}} faint ogee damask watermark, {{DAMASK_OGEE_BOLD}} stronger (endpapers, dark grounds)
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


def velvet():
    # crushed velvet: a crumpled height map lit from the upper left; emits only white sheen and black
    # shade with alpha, so it works over any base colour (palettes recolour the base, not this)
    return (f"<svg {W} width='600' height='600'><filter id='v' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'>"
            f"<feTurbulence type='fractalNoise' baseFrequency='.010 .02' numOctaves='4' seed='8' stitchTiles='stitch'/>"
            f"<feGaussianBlur stdDeviation='1.2'/><feColorMatrix type='luminanceToAlpha' result='h'/>"
            f"<feSpecularLighting in='h' surfaceScale='10' specularConstant='1' specularExponent='6' lighting-color='#fff' result='s'>"
            f"<feDistantLight azimuth='235' elevation='42'/></feSpecularLighting>"
            f"<feColorMatrix in='s' values='0 0 0 0 1 0 0 0 0 .95 0 0 0 0 .93 0 0 0 .6 -.3' result='sh'/>"
            f"<feDiffuseLighting in='h' surfaceScale='10' diffuseConstant='1' lighting-color='#fff' result='d'>"
            f"<feDistantLight azimuth='235' elevation='42'/></feDiffuseLighting>"
            f"<feColorMatrix in='d' values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.6 0 0 0 1.06' result='dk'/>"
            f"<feMerge><feMergeNode in='dk'/><feMergeNode in='sh'/></feMerge></filter>"
            f"<rect width='100%' height='100%' filter='url(#v)'/></svg>")


# ogee (onion) trellis damask, 100x150 tile: a fleur in every cell, a rosette in the half-drop cells
OGEE = "M50 0C50 30 98 44 98 75C98 106 50 120 50 150M50 0C50 30 2 44 2 75C2 106 50 120 50 150"
OGEE_IN = "M50 9C50 34 90 48 90 75C90 102 50 116 50 141M50 9C50 34 10 48 10 75C10 102 50 116 50 141"
FLEUR = ("M50 46C57 55 58 67 50 79C42 67 43 55 50 46ZM50 81C54 86 54 91 50 96C46 91 46 86 50 81Z"
         "M51 84C58 83 65 87 67 95C60 95 54 91 51 84ZM49 84C42 83 35 87 33 95C40 95 46 91 49 84Z"
         "M52 70C57 62 66 58 73 62C68 63 62 67 58 74ZM48 70C43 62 34 58 27 62C32 63 38 67 42 74Z"
         "M50 104C52.5 107 52.5 110 50 113C47.5 110 47.5 107 50 104Z")
CURLS = "M58 77C64 70 74 71 74 79C74 85 66 86 65 81M42 77C36 70 26 71 26 79C26 85 34 86 35 81"
NODES = "M50 8C53 12 53 16 50 20C47 16 47 12 50 8ZM50 142C53 138 53 134 50 130C47 134 47 138 50 142ZM8 75C12 72 16 72 20 75C16 78 12 78 8 75ZM92 75C88 72 84 72 80 75C84 78 88 78 92 75Z"


def rosette(x, y):
    petals = "".join(f"<path transform='translate({x} {y}) rotate({k * 45})' d='M0 -3.5C2.6 -6 2.6 -9.5 0 -12C-2.6 -9.5 -2.6 -6 0 -3.5Z'/>" for k in range(8))
    return petals + f"<circle cx='{x}' cy='{y}' r='2.6'/>"


def ogee_motif(color, op, dx=0, dy=0, sw=1.4):
    ros = "".join(rosette(x, y) for x in (0, 100) for y in (0, 150))
    return (f"<g transform='translate({dx} {dy})' fill='{color}' fill-opacity='{op}' stroke='{color}' stroke-opacity='{op}'>"
            f"<path d='{OGEE}' fill='none' stroke-width='{sw * 1.3}'/><path d='{OGEE_IN}' fill='none' stroke-width='{sw * .6}'/>"
            f"<path d='{FLEUR}' stroke='none'/><path d='{CURLS}' fill='none' stroke-width='{sw}' stroke-linecap='round'/>"
            f"<path d='{NODES}' stroke='none'/><g stroke='none'>{ros}</g></g>")


def damask_wall(color, light_op, dark_op):
    # embossed (flocked) wallpaper: a white highlight copy nudged up-left under the tinted motif
    return (f"<svg {W} width='100' height='150' viewBox='0 0 100 150'>{ogee_motif('#fff', light_op, -.7, -.7)}"
            f"{ogee_motif(color, dark_op)}</svg>")


def damask_ogee(color, op):
    return f"<svg {W} width='100' height='150' viewBox='0 0 100 150'>{ogee_motif(color, op)}</svg>"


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
        "VELVET": velvet(), "DAMASK_WALL": damask_wall("#9a7432", .6, .24), "DAMASK_OGEE": damask_ogee(a.gold, .11),
        "DAMASK_OGEE_BOLD": damask_ogee(a.gold, .3),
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
