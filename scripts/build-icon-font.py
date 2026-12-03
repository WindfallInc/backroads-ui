# /// script
# requires-python = ">=3.10"
# dependencies = [
#   "fonttools[woff]==4.69.1",
#   "skia-pathops==0.9.2",
# ]
# ///
"""Build the Montana Icons fonts and LESS code points from the icon manifest."""

import json
from pathlib import Path
from xml.etree import ElementTree

import pathops
from fontTools.fontBuilder import FontBuilder
from fontTools.misc.timeTools import timestampSinceEpoch
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.svgLib.path import parse_path


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "src/icons/montana-icons.json"
FONTS = ROOT / "src/assets/fonts"
LESS = ROOT / "src/less/plugins/montana-icon-codepoints.less"
UPM = 1200
ASCENT = 1000
DESCENT = 200
VERSION = "1.001"
LINE_CAPS = {"butt": pathops.LineCap.BUTT_CAP, "round": pathops.LineCap.ROUND_CAP}
LINE_JOINS = {"miter": pathops.LineJoin.MITER_JOIN, "round": pathops.LineJoin.ROUND_JOIN}


def svg_paths(svg):
    """Yield the artwork from a 24px SVG."""
    root = ElementTree.fromstring(svg)
    if root.get("viewBox") != "0 0 24 24" or root.get("fill") != "none":
        raise ValueError("Expected an unfilled 24px SVG")
    namespace = "{http://www.w3.org/2000/svg}"
    full_viewport_clips = set()
    for clip in root.findall(f".//{namespace}clipPath"):
        rect = clip.find(f"{namespace}rect")
        if len(clip) != 1 or rect is None or rect.attrib != {
            "width": "24", "height": "24", "fill": "white"
        }:
            raise ValueError("Expected a rectangular clip covering the full icon")
        full_viewport_clips.add(f"url(#{clip.get('id')})")

    def visit(container):
        for child in container:
            tag = child.tag.removeprefix(namespace)
            if tag == "defs":
                if any(n.tag != f"{namespace}clipPath" for n in child):
                    raise ValueError("Unsupported SVG definitions")
            elif tag == "g" and (
                not child.attrib or
                (set(child.attrib) == {"clip-path"} and child.get("clip-path") in full_viewport_clips)
            ):
                yield from visit(child)
            elif tag == "path" and child.get("stroke") not in {None, "none"} and {
                "d", "stroke", "stroke-width"
            } <= set(child.attrib) <= {"d", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"}:
                yield child
            elif tag == "path" and "fill" in child.attrib and child.get("fill") != "none" and set(
                child.attrib
            ) <= {"d", "fill", "fill-rule", "clip-rule"}:
                yield child
            else:
                raise ValueError(f"Unsupported SVG source element: {tag} {child.attrib}")

    yield from visit(root)


def make_glyph(svg):
    outline = pathops.Path()
    for source in svg_paths(svg):
        path = pathops.Path()
        parse_path(source.attrib["d"], path.getPen())
        if "stroke" in source.attrib:
            cap = source.get("stroke-linecap", "butt")
            join = source.get("stroke-linejoin", "miter")
            if cap not in LINE_CAPS or join not in LINE_JOINS:
                raise ValueError(f"Unsupported stroke cap or join: {cap}, {join}")
            path.stroke(
                float(source.attrib["stroke-width"]),
                LINE_CAPS[cap],
                LINE_JOINS[join],
                4,
            )
        elif source.get("fill-rule") == "evenodd":
            path.fillType = pathops.FillType.EVEN_ODD
            path = pathops.simplify(path)
        path.convertConicsToQuads(0.01)
        outline.addPath(path)
    if not len(outline):
        raise ValueError("Icon produced an empty outline")

    outline = pathops.simplify(outline)
    left, top, right, bottom = outline.bounds
    if left < 0 or top < 0 or right > 24 or bottom > 24:
        raise ValueError(f"Icon exceeds its 24px box: {outline.bounds}")
    outline.convertConicsToQuads(0.01)

    pen = TTGlyphPen(None)
    units = UPM / 24
    outline.draw(TransformPen(Cu2QuPen(pen, max_err=0.75), (units, 0, 0, -units, 0, ASCENT)))
    glyph = pen.glyph()
    glyph.recalcBounds(None)
    return glyph


def build():
    data = json.loads(SOURCE.read_text(encoding="utf-8"))
    family = data["family"]
    icons = [icon for group in data["groups"] for icon in group["icons"]]
    glyphs = {".notdef": TTGlyphPen(None).glyph(), "space": TTGlyphPen(None).glyph()}
    metrics = {".notdef": (UPM, 0), "space": (UPM // 2, 0)}
    cmap = {0x20: "space"}
    codes = []
    for icon in icons:
        name = icon["name"]
        code = int(icon["codepoint"], 16)
        if name in glyphs or code in cmap or not 0xE000 <= code <= 0xF8FF:
            raise ValueError(f"Invalid or duplicate code point for {name}")
        try:
            glyph = make_glyph(icon["svg"])
        except ValueError as error:
            raise ValueError(f"{name}: {error}") from error
        glyphs[name] = glyph
        metrics[name] = (UPM, glyph.xMin)
        cmap[code] = name
        codes.append(f'  {name}: "\\{code:x}";')

    font = FontBuilder(UPM, isTTF=True)
    font.font["head"].fontRevision = float(VERSION)
    font.setupGlyphOrder(list(glyphs))
    font.setupCharacterMap(cmap)
    font.setupGlyf(glyphs)
    font.setupHorizontalMetrics(metrics)
    font.setupHorizontalHeader(ascent=ASCENT, descent=-DESCENT, lineGap=0)
    font.setupNameTable({
        "familyName": family,
        "styleName": "Regular",
        "uniqueFontIdentifier": f"{family} Regular {VERSION}",
        "fullName": family,
        "psName": "MontanaIcons-Regular",
        "version": f"Version {VERSION}",
    })
    font.setupOS2(
        sTypoAscender=ASCENT,
        sTypoDescender=-DESCENT,
        sTypoLineGap=0,
        usWinAscent=ASCENT,
        usWinDescent=DESCENT,
    )
    font.setupPost()
    font.font.recalcTimestamp = False
    font.font["head"].created = font.font["head"].modified = timestampSinceEpoch(0)

    FONTS.mkdir(parents=True, exist_ok=True)
    font.save(FONTS / "montana-icons.ttf")
    font.font.flavor = "woff2"
    font.save(FONTS / "montana-icons.woff2")
    LESS.write_text(
        "// Generated by scripts/build-icon-font.py from src/icons/montana-icons.json.\n"
        "@montana-icons: {\n" + "\n".join(codes) + "\n};\n",
        encoding="utf-8",
    )
    print(f"Built {family} with {len(icons)} glyphs")


if __name__ == "__main__":
    build()
