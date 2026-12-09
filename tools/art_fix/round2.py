"""Second round: generic landscape layers, hides/furs, blanks/preforms, cores; fall back to anc_items; extra modern glyphs."""
import math
import anc_items as ai
from anc_items import G, NOUN, D, _n, anc_comp
import core_items as ci
from core_items import split_name, MAT, TOOLPART, ANIMALS, piece_comp, i_lump
from comp import Comp, H
from lib import *  # noqa
from props_core import claw, horn, tooth

# ---- extra glyphs for modern / misc nouns
G["chip"] = D(("p", "M24 24 L76 24 L76 76 L24 76 Z", 0, 1.9), ("p", "M34 34 L66 34 L66 66 L34 66 Z", 3, 1.4), ("p", "M32 14 L32 24 M44 14 L44 24 M56 14 L56 24 M68 14 L68 24 M32 76 L32 86 M44 76 L44 86 M56 76 L56 86 M68 76 L68 86 M14 32 L24 32 M14 44 L24 44 M14 56 L24 56 M14 68 L24 68 M76 32 L86 32 M76 44 L86 44 M76 56 L86 56 M76 68 L86 68", 0, 1.4), ("p", "M42 50 L58 50 M50 42 L50 58", 8, 1.0, .55))
G["wafer"] = D(("c", 50, 50, 32, 0, 1.9), ("p", "M32 50 L68 50 M50 32 L50 68 M36 36 L64 64 M64 36 L36 64", 3, 1.0, .7), ("p", "M40 82 L60 82", 0, 1.8), ("c", 50, 50, 22, 8, 1.0, .5))
G["switch"] = D(("p", "M12 34 L88 34 L88 66 L12 66 Z", 0, 1.9), ("p", "M22 44 L30 44 L30 56 L22 56 Z M38 44 L46 44 L46 56 L38 56 Z M54 44 L62 44 L62 56 L54 56 Z M70 44 L78 44 L78 56 L70 56 Z", 3, 1.4), ("p", "M26 66 L26 74 M42 66 L42 74 M58 66 L58 74 M74 66 L74 74", 8, 1.2, .6))
G["cable"] = D(("p", "M10 40 C30 40 34 70 54 70 C74 70 78 40 92 40", 0, 3.4), ("p", "M10 40 C30 40 34 70 54 70 C74 70 78 40 92 40", 3, 1.0, .6), ("p", "M8 34 L8 46 M94 34 L94 46", 0, 2.0))
G["coil"] = D(("p", "M20 30 C20 18 36 18 36 30 C36 42 20 42 20 30 M36 30 C36 18 52 18 52 30 C52 42 36 42 36 30 M52 30 C52 18 68 18 68 30 C68 42 52 42 52 30", 0, 1.7), ("p", "M20 30 L20 62 M68 30 L68 62", 3, 1.4), ("p", "M12 66 L88 66", 0, 1.8))
G["magnet"] = D(("p", "M24 20 L24 60 C24 86 76 86 76 60 L76 20 L60 20 L60 60 C60 70 40 70 40 60 L40 20 Z", 0, 1.9), ("p", "M24 32 L40 32 M60 32 L76 32", 3, 1.4), ("p", "M32 12 L30 8 M68 12 L70 8", 8, 1.0, .5))
G["watch"] = D(("c", 50, 50, 24, 0, 1.9), ("p", "M50 50 L50 36 M50 50 L60 54", 3, 1.6), ("p", "M40 26 L40 10 L60 10 L60 26 M40 74 L40 90 L60 90 L60 74", 0, 1.7), ("c", 50, 50, 18, 8, 1.0, .5))
G["speaker"] = D(("p", "M24 18 L76 18 L76 82 L24 82 Z", 0, 1.9), ("c", 50, 56, 18, 3, 1.5), ("c", 50, 56, 7, 0, 1.7), ("c", 50, 30, 5, 3, 1.4))
G["antenna"] = D(("p", "M50 88 L50 20", 0, 2.0), ("p", "M38 34 C34 24 40 16 50 14 M62 34 C66 24 60 16 50 14", 3, 1.4), ("p", "M28 44 C20 28 30 12 50 10 M72 44 C80 28 70 12 50 10", 8, 1.0, .6), ("p", "M36 88 L64 88", 0, 1.8))
G["filter"] = D(("p", "M24 14 L76 14 L76 86 L24 86 Z", 0, 1.9), ("p", "M24 34 L76 34 M24 54 L76 54 M24 72 L76 72", 3, 1.3), ("p", "M32 24 l2 2 M50 24 l2 2 M64 44 l2 2 M40 44 l2 2 M50 64 l2 2", 8, 1.2, .6))
G["telephone"] = D(("p", "M18 52 C18 30 82 30 82 52 L74 52 L74 44 C60 38 40 38 26 44 L26 52 Z", 0, 1.9), ("p", "M26 60 L74 60 L82 84 L18 84 Z", 0, 1.8), ("c", 50, 72, 8, 3, 1.4))
G["thermometer"] = D(("p", "M42 14 L42 62 C28 66 28 90 50 90 C72 90 72 66 58 62 L58 14 Z", 0, 1.9), ("p", "M50 34 L50 72", 3, 1.8), ("p", "M58 24 L64 24 M58 36 L64 36 M58 48 L64 48", 8, 1.0, .55))
G["flask"] = D(("p", "M40 12 L40 40 L16 82 C14 88 18 90 24 90 L76 90 C82 90 86 88 84 82 L60 40 L60 12", 0, 1.9), ("p", "M36 12 L64 12", 0, 1.9), ("p", "M26 72 L74 72", 3, 1.3, .7), ("c", 44, 80, 2.4, 8, 1.0, .6))
G["pipette"] = D(("p", "M46 10 L54 10 L54 60 L50 90 L46 60 Z", 0, 1.9), ("p", "M40 10 L60 10", 0, 2.4), ("p", "M50 20 L50 54", 3, 1.2, .6), ("p", "M58 30 L62 30 M58 42 L62 42", 8, 1.0, .55))
G["window"] = D(("p", "M20 14 L80 14 L80 86 L20 86 Z", 0, 1.9), ("p", "M50 14 L50 86 M20 50 L80 50", 3, 1.6), ("p", "M28 22 L36 30 M60 58 L68 66", 8, 1.0, .5))
G["tile"] = D(("p", "M14 14 L86 14 L86 86 L14 86 Z", 0, 1.9), ("p", "M14 50 L50 14 L86 50 L50 86 Z", 3, 1.5), ("c", 50, 50, 10, 3, 1.4), ("p", "M14 14 L28 28 M86 14 L72 28 M14 86 L28 72 M86 86 L72 72", 8, 1.0, .5))
G["bead"] = D(("e", 50, 50, 30, 24, 0, 1.9), ("c", 50, 50, 8, 0, 1.7), ("p", "M26 42 C34 30 66 30 74 42 M26 58 C34 70 66 70 74 58", 3, 1.3), ("c", 34, 50, 2.4, 8, 1.0, .6))
G["film"] = D(("c", 50, 50, 30, 0, 1.9), ("c", 50, 50, 8, 0, 1.7), ("c", 50, 30, 4, 3, 1.3), ("c", 70, 58, 4, 3, 1.3), ("c", 30, 58, 4, 3, 1.3), ("p", "M80 74 L94 74 L94 86 L60 86", 3, 1.4))
G["print"] = D(("p", "M14 28 L86 28 L86 74 L14 74 Z", 0, 1.9), ("p", "M22 38 L50 38 L50 64 L22 64 Z", 3, 1.4), ("p", "M58 38 L78 38 M58 48 L78 48 M58 58 L72 58", 3, 1.3), ("p", "M14 82 L86 82", 8, 1.0, .5))
G["shell-pack"] = G["goods"]
G["code2"] = D(("p", "M12 24 L88 24 L88 76 L12 76 Z", 0, 1.9), ("p", "M22 36 L32 44 L22 52 M38 56 L54 56", 3, 1.6), ("p", "M60 36 L78 36 M60 46 L72 46", 8, 1.0, .55))
G["mast"] = D(("p", "M50 8 L50 84", 0, 2.4), ("p", "M30 26 L70 26 M34 46 L66 46", 3, 1.8), ("p", "M50 8 L22 70 M50 8 L78 70 M50 26 L30 84 M50 26 L70 84", 3, 1.1, .7), ("p", "M10 88 L90 88", 8, 1.0, .5))
G["rig"] = G["mast"]
G["engine"] = D(("p", "M20 38 L58 38 L58 74 L20 74 Z", 0, 1.9), ("p", "M58 48 L84 48 L84 64 L58 64", 0, 1.8), ("c", 70, 56, 4, 3, 1.4), ("p", "M32 38 L32 22 L46 22 L46 38", 0, 1.7), ("p", "M36 22 Q40 10 44 22", 8, 1.0, .55))
G["turbine"] = D(("c", 50, 50, 8, 0, 1.8), ("p", "M50 42 C46 24 54 14 62 18 C58 24 56 34 54 44 M58 50 C76 46 86 54 82 62 C76 58 66 56 56 54 M50 58 C54 76 46 86 38 82 C42 76 44 66 46 56 M42 50 C24 54 14 46 18 38 C24 42 34 44 44 46", 0, 1.6), ("c", 50, 50, 34, 3, 1.0, .5))
G["knit"] = D(("p", "M20 20 L80 20 L80 80 L20 80 Z", 0, 1.8), ("p", "M30 30 L38 44 L46 30 L54 44 L62 30 L70 44 M30 50 L38 64 L46 50 L54 64 L62 50 L70 64", 3, 1.4), ("p", "M20 74 L80 74", 8, 1.0, .5))
G["braid"] = D(("p", "M50 10 C36 22 64 34 50 46 C36 58 64 70 50 90", 0, 2.0), ("p", "M50 10 C64 22 36 34 50 46 C64 58 36 70 50 90", 0, 2.0), ("p", "M42 22 L58 30 M42 46 L58 54 M42 70 L58 78", 8, 1.0, .5))
G["cord"] = G["braid"]
G["lash"] = D(("p", "M20 76 L76 20 M32 80 L82 30", 0, 3.0), ("p", "M40 54 L58 72 M46 48 L62 64 M52 42 L66 56 M34 60 L52 78", 3, 1.6), ("p", "M22 20 L40 38", 8, 1.0, .5))
G["bundle"] = D(("p", "M24 84 L26 24 M38 84 L40 20 M52 84 L52 18 M66 84 L64 20 M78 84 L74 24", 0, 2.0), ("p", "M20 44 L80 44 M20 62 L80 62", 3, 2.2))
G["jointbeam"] = D(("p", "M10 40 L56 40 L56 56 L10 56 Z", 0, 1.9), ("p", "M44 56 L44 70 L90 70 L90 54 L74 54 L74 40", 0, 1.9), ("c", 50, 48, 2.4, 3, 1.4), ("p", "M60 60 L72 60", 8, 1.0, .5))
G["joint"] = G["jointbeam"]
G["boomerang"] = D(("p", "M14 30 C40 22 64 40 70 80 L82 78 C76 30 44 10 14 18 Z", 0, 1.9), ("p", "M30 28 C50 30 62 46 68 70", 3, 1.2, .6))
G["cairn"] = D(("p", "M20 86 L80 86 L74 66 L26 66 Z", 0, 1.9), ("p", "M30 66 L36 46 L64 46 L70 66", 0, 1.9), ("p", "M40 46 L46 28 L58 28 L62 46", 0, 1.9), ("p", "M32 76 L68 76", 8, 1.0, .5))
G["dolmen"] = D(("p", "M14 86 L18 46 L34 46 L34 86 M66 86 L66 46 L82 46 L86 86", 0, 1.9), ("p", "M8 46 L92 46 L88 34 L12 34 Z", 0, 1.9), ("p", "M42 34 L58 34", 8, 1.0, .5))
G["circle"] = D(("p", "M50 20 L50 36 M72 28 L66 42 M82 50 L66 50 M72 72 L66 58 M50 82 L50 66 M28 72 L34 58 M18 50 L34 50 M28 28 L34 42", 0, 3.6), ("c", 50, 50, 30, 8, 1.0, .5))
G["codex"] = D(("p", "M22 20 L50 26 L78 20 L78 78 L50 84 L22 78 Z", 0, 1.9), ("p", "M50 26 L50 84", 3, 1.4), ("p", "M30 38 L44 40 M30 50 L44 52 M56 40 L70 38 M56 52 L70 50", 3, 1.2))
G["diptych"] = D(("p", "M12 24 L48 24 L48 76 L12 76 Z M52 24 L88 24 L88 76 L52 76 Z", 0, 1.8), ("p", "M20 34 L40 34 M20 44 L40 44 M60 34 L80 34 M60 44 L80 44", 3, 1.2), ("p", "M48 40 L52 40 M48 60 L52 60", 3, 1.5))
G["panel"] = D(("p", "M20 14 L80 14 L80 86 L20 86 Z", 0, 1.9), ("p", "M28 22 L72 22 L72 78 L28 78 Z", 3, 1.3), ("c", 50, 40, 8, 3, 1.4), ("p", "M38 66 C44 56 56 56 62 66", 3, 1.3))
G["thatch"] = D(("p", "M14 70 L50 20 L86 70 Z", 0, 1.9), ("p", "M26 58 L34 70 M40 40 L52 70 M60 40 L68 70 M72 56 L76 70", 3, 1.3), ("p", "M10 78 L90 78", 8, 1.0, .5))
G["stringfood"] = G["fruit"]
G["vegetable"] = D(("p", "M50 84 C30 84 26 50 38 38 C46 30 54 30 62 38 C74 50 70 84 50 84 Z", 0, 1.9), ("p", "M50 34 C46 22 40 18 34 18 M50 34 C54 22 60 18 66 18", 3, 1.5), ("p", "M40 54 L46 70 M58 54 L54 70", 8, 1.0, .55))
G["pack"] = D(("p", "M18 34 L82 34 L82 76 L18 76 Z", 0, 1.9), ("p", "M18 34 L28 24 L72 24 L82 34", 3, 1.4), ("p", "M26 50 L74 50 M26 62 L74 62", 3, 1.1, .7))
G["spoon"] = D(("e", 50, 28, 16, 20, 0, 1.9), ("p", "M50 48 L50 90", 0, 2.6), ("p", "M40 24 C44 18 56 18 60 24", 3, 1.2, .6))
G["oar"] = D(("p", "M20 88 L66 22", 0, 2.4), ("p", "M60 28 C70 12 88 12 86 26 C84 40 70 40 60 28 Z", 0, 1.9), ("p", "M66 24 L80 22", 3, 1.1, .6))
G["spear"] = D(("p", "M14 88 L76 26", 0, 2.4), ("p", "M72 30 L80 8 L92 22 Z", 0, 1.9), ("p", "M60 42 L66 48", 3, 1.4), ("p", "M80 8 L82 20", 8, 1.0, .5))
G["handaxe"] = D(("p", "M50 10 C74 26 76 62 50 90 C24 62 26 26 50 10 Z", 0, 1.9), ("p", "M50 24 C62 36 62 58 50 76", 3, 1.2, .7), ("p", "M36 34 C34 50 40 62 46 72", 8, 1.0, .5))
G["gyro"] = D(("c", 50, 50, 32, 0, 1.9), ("c", 50, 50, 14, 3, 1.5), ("p", "M50 18 L50 82 M18 50 L82 50", 3, 1.1, .6), ("p", "M50 50 L62 38", 0, 1.8))
G["tyre"] = D(("c", 50, 50, 34, 0, 1.9), ("c", 50, 50, 22, 3, 1.4), ("c", 50, 50, 6, 0, 1.7), ("p", "M50 28 L50 44 M50 56 L50 72 M28 50 L44 50 M56 50 L72 50", 3, 1.3), ("p", "M20 38 L26 40 M74 60 L80 62", 8, 1.0, .5))
G["ram"] = D(("p", "M26 86 L26 40 C26 20 74 20 74 40 L74 86 Z", 0, 1.9), ("p", "M26 60 L74 60", 3, 1.3), ("p", "M10 74 L26 74 M74 50 L92 50", 0, 2.4), ("p", "M40 40 C44 32 56 32 60 40", 8, 1.0, .55))
G["tubewater"] = G["pipe"]
G["stew"] = G["pot"]
G["slowcooker"] = G["pot"]
G["trivet"] = D(("p", "M20 40 L80 40", 0, 2.2), ("p", "M26 40 L20 82 M50 40 L50 86 M74 40 L80 82", 0, 1.9), ("p", "M30 62 L70 62", 3, 1.3))
G["strip"] = D(("p", "M12 40 L88 40 L88 60 L12 60 Z", 0, 1.9), ("p", "M12 48 L88 48 M12 54 L88 54", 3, 1.1, .7), ("p", "M24 40 L28 60 M48 40 L52 60 M72 40 L76 60", 8, 1.0, .5))
_n("chip", "transistor", "die", "processor", "package", "mosfet", "cmos", "logic", "module", "memory", "cell", "microphone", "capsule", "array", "storage", "platter", "chronograph", "synthesizer")
_n("wafer", "wafer", "silicon")
_n("switch", "switch", "ethernet", "exchange", "relay")
_n("cable", "cable", "pair")
_n("coil", "coil", "winding", "inductor", "solenoid", "stator", "rotor", "alternator", "transformer")
_n("magnet", "magnet", "magnetic")
_n("watch", "watch", "mainspring", "spring")
_n("speaker", "speaker", "loudspeaker", "monitor")
_n("antenna", "antenna")
_n("filter", "filter")
_n("telephone", "telephone", "dial")
_n("thermometer", "thermometer")
_n("flask", "flask", "bottle", "reaction")
_n("pipette", "micropipette", "pipette")
_n("window", "window", "glazed", "came")
_n("tile", "tile", "mosaic", "tile")
_n("bead", "bead", "millefiori")
_n("film", "film", "spool", "negative")
_n("print", "printing", "letterpress", "press", "form", "plate")
_n("mast", "mast", "rig", "rigging", "lateen", "spreader")
_n("engine", "engine")
_n("turbine", "turbine", "runner")
_n("knit", "knit", "knitted")
_n("braid", "braid", "braided", "plaited", "cord")
_n("lash", "lash", "lashing")
_n("bundle", "bundle")
_n("joint", "joint", "joined", "scarf", "butt")
_n("boomerang", "boomerang")
_n("cairn", "cairn")
_n("dolmen", "dolmen")
_n("circle", "circle")
_n("codex", "codex", "manuscript", "book", "volume", "page")
_n("diptych", "diptych")
_n("panel", "panel", "tempera")
_n("thatch", "thatched")
_n("vegetable", "vegetable", "vegetables", "ferment")
_n("pack", "pack", "leather")
_n("spoon", "spoon")
_n("oar", "oar")
_n("spear", "spear")
_n("handaxe", "handaxe", "axe")
_n("gyro", "gyrocompass")
_n("tyre", "tyre")
_n("ram", "ram")
_n("trivet", "trivet", "stand")
_n("strip", "strip")
_n("chip", "routine", "shell", "editor", "network", "data", "computer", "command", "display", "bitmap", "character")
NOUN["gyrocompass"] = "gyro"; NOUN["handaxe"] = "handaxe"

# ---- generic landscape contexts
def L(*specs): return D(*specs)
LAND2 = {
    "forest": L(("p", "M30 84 L30 58 M30 58 L16 58 L30 30 L44 58 Z", 0, 1.8), ("p", "M70 84 L70 50 M70 50 L54 50 L70 20 L86 50 Z", 0, 1.8), ("p", "M50 84 L50 66 M50 66 L42 66 L50 50 L58 66 Z", 3, 1.5), ("p", "M10 84 L90 84", 3, 1.0, .5)),
    "mountain": L(("p", "M6 82 L34 30 L50 54 L68 22 L94 82 Z", 0, 1.9), ("p", "M26 44 L34 52 L42 44 M60 34 L68 42 L76 34", 3, 1.3), ("p", "M10 74 L90 74", 8, 1.0, .5)),
    "quarry": L(("p", "M8 40 L36 40 L36 56 L60 56 L60 72 L92 72", 0, 1.9), ("p", "M8 86 L92 86", 0, 1.9), ("p", "M36 40 L36 56 M60 56 L60 72", 3, 1.3), ("p", "M70 36 L82 24 L92 36 L82 48 Z", 0, 1.6)),
    "burial": L(("p", "M12 76 C20 40 80 40 88 76 Z", 0, 1.9), ("p", "M50 44 L50 30 M42 36 L58 36", 3, 1.6), ("p", "M12 76 L88 76", 0, 1.9), ("p", "M30 66 L40 66 M60 62 L70 62", 8, 1.0, .5)),
    "cache": L(("p", "M20 84 L20 56 C20 40 80 40 80 56 L80 84", 0, 1.9), ("p", "M32 84 L32 64 C32 56 68 56 68 64 L68 84", 3, 1.5), ("c", 50, 72, 4, 3, 1.3), ("p", "M10 84 L90 84", 0, 1.9)),
    "campfire": L(("p", "M24 84 L76 70 M24 70 L76 84", 0, 2.6), ("p", "M40 70 C32 56 46 50 44 36 C58 44 62 56 56 70 Z", 3, 1.6), ("p", "M14 54 L22 58 M86 54 L78 58 M50 24 L50 18", 8, 1.2, .55)),
    "hearth": L(("p", "M14 84 L86 84", 0, 1.9), ("p", "M22 84 C22 62 78 62 78 84", 0, 1.9), ("p", "M40 70 C34 58 46 54 44 44 C56 50 58 60 54 70 Z", 3, 1.6), ("p", "M36 52 L30 46 M64 52 L70 46", 8, 1.0, .55)),
    "shelter": L(("p", "M10 84 L50 22 L90 84", 0, 1.9), ("p", "M36 84 L50 56 L64 84", 3, 1.6), ("p", "M10 84 L90 84", 0, 1.9), ("p", "M24 62 L36 62 M64 62 L76 62", 8, 1.0, .5)),
    "workshop": L(("p", "M14 50 L50 24 L86 50", 0, 1.9), ("p", "M20 48 L20 84 L80 84 L80 48", 0, 1.9), ("p", "M30 66 L50 66 M50 66 L50 80", 3, 1.5), ("p", "M58 60 L74 60 L74 74 L58 74 Z", 3, 1.4)),
    "river": ci.LAND["river"], "valley": ci.LAND["valley"], "plain": ci.LAND["plain"], "cave": ci.LAND["cave"], "beach": ci.LAND["beach"],
    "mountain2": None,
}
OVK = ("area", "context", "layer", "feature")


def land2_comp(land, ov, num):
    c = Comp(); g = Art(); g.ground(88); c.art(g)
    c.put(LAND2[land], 50, 52, 1.0, flip=bool(num % 2))
    c.put(ci.OV[ov], 50, 50, 1.0, v=num, flip=bool(num % 2))
    return c


# ---- hides / furs
def hide_fn(a, v=0, fur=False, **k):
    a.path("M30 20 L42 28 L58 28 L70 20 L84 34 L74 46 L78 70 L66 84 L52 76 L38 84 L26 70 L30 46 L16 34 Z", 0, 1.9)
    a.path("M42 28 L50 40 L58 28", 3, 1.2, .6)
    if fur:
        for (x, y) in [(36, 50), (46, 56), (58, 52), (66, 62), (40, 68), (54, 70)]:
            a.path(f"M{x} {y} l-2 5 M{x+3} {y} l-2 5", 8, 1.2, .7)
    else:
        a.path("M34 40 L66 44 M30 56 L70 58 M38 68 L62 70", 8, 1.0, .5)
HIDE_FN = {False: lambda a, **k: hide_fn(a, fur=False), True: lambda a, **k: hide_fn(a, fur=True)}


def animal_badge(animal):
    P = ANIMALS.get(animal)
    sd = H(animal) % 3
    def f(a, **k):
        if P is None: return i_lump(a, 2)
        if sd == 0: claw(a, L=P["L"], curve=P["curve"], ridges=P["ridges"], thick=8)
        elif sd == 1: tooth(a, P["tooth"], P["cusps"], 2)
        else: horn(a, *(P["horn"][:2])) if P["horn"][2] == 0 else horn(a, 1, 3)
    return f


def hide_comp(animal, kind, num, mat=None):
    c = Comp(); g = Art(); g.ground(88); c.art(g)
    c.put(HIDE_FN[kind == "fur"], 50, 54, .86, flip=bool(num % 2))
    c.put(animal_badge(animal), 80, 22, .3, dz=3)
    return c


# ---- blanks / preforms / cores
def blank_comp(tool, kind, num):
    c = Comp(); g = Art(); g.ground(88); c.art(g)
    fn = TOOLPART.get(tool)
    if fn is None:
        return None
    c.put(fn, 50, 52, .9, flip=bool(num % 2))
    a = Art()
    a.path("M16 28 L24 34 M20 22 L26 30" if kind == "preform" else "M16 30 L26 30 M16 38 L22 38", 3, 1.3, .7)
    a.path("M78 74 l6 4 M74 80 l8 2", 8, 1.0, .55)
    c.art(a)
    return c


def core_comp2(mat, num):
    fn, sd = MAT.get(mat, (i_lump, H(mat) % 20))
    c = Comp(); g = Art(); g.ground(88); c.art(g)
    c.put(fn, 50, 52, 1.08, seed=sd + num, flip=bool(num % 2))
    a = Art(); a.path("M30 44 L44 50 M56 40 L68 52 M36 62 L50 66", 3, 1.3, .7); a.path("M72 70 l6 6 M20 70 l-4 6", 8, 1.0, .5)
    c.art(a)
    return c


def r2_comp(id_, name, v=0):
    t, num = split_name(name)
    num = num + v * 7
    if len(t) >= 2 and t[0] in LAND2 and t[1] in OVK:
        return land2_comp(t[0], t[1], num)
    if len(t) >= 2 and t[-1] in ("hide", "fur"):
        return hide_comp(t[-2] if len(t) >= 2 else "x", t[-1], num)
    if len(t) >= 2 and t[-1] in ("blank", "preform"):
        c = blank_comp(" ".join(t[:-1]), t[-1], num)
        if c: return c
    if len(t) == 2 and t[1] == "core":
        return core_comp2(t[0], num)
    if len(t) >= 2 and t[-1] in ("chunk", "piece", "shard", "fragment", "nodule") and t[0] not in MAT:
        MAT[t[0]] = (i_lump, H(t[0]) % 20)
    if len(t) >= 2 and t[-1] in ("chunk", "piece", "shard", "fragment", "nodule") and t[0] in MAT:
        return piece_comp(t[0], t[-1], num)
    return anc_comp(id_, name, v)

G["net"] = D(("p", "M14 20 L86 20 L86 80 L14 80 Z", 0, 1.8), ("p", "M14 35 L86 35 M14 50 L86 50 M14 65 L86 65 M29 20 L29 80 M44 20 L44 80 M59 20 L59 80 M74 20 L74 80", 3, 1.2), ("c", 29, 35, 2, 0, 1.4), ("c", 59, 50, 2, 0, 1.4), ("c", 44, 65, 2, 0, 1.4))
G["bonetally"] = D(("p", "M14 56 L86 44", 0, 7), ("p", "M14 56 L86 44", 3, 1.0, .0001) if False else ("p", "M10 50 L16 62 M84 38 L90 50", 0, 1.8), ("p", "M26 50 L28 60 M36 49 L38 59 M46 47 L48 57 M56 45 L58 55 M66 44 L68 54 M76 42 L78 52", 3, 1.4))
G["gem"] = D(("p", "M26 34 L40 18 L60 18 L74 34 L50 84 Z", 0, 1.9), ("p", "M26 34 L74 34 M40 18 L50 34 L60 18 M50 34 L50 84", 3, 1.2, .7))
_n("chest", "case")
_n("knife", "microlith", "blades")
_n("tablet", "recipe")
_n("cloth", "foil")
_n("paver", "floor")
_n("net", "net")
_n("yarn", "fibre", "fiber")
_n("fruit", "grape", "eggs", "shellfish")
_n("bonetally", "ishango", "bone")
_n("gem", "lapis", "malachite", "lazuli")
_n("spear", "arrowhead")
_n("bin", "cache")
_n("sundial", "sundial") if False else None
_n("gnomon", "sundial")
_old = r2_comp


def r2_comp(id_, name, v=0):  # noqa: F811
    t, _ = split_name(name)
    if len(t) >= 2 and t[0] in ci.PROC_KEYS:
        ci.VAR = v
        c = ci.core_comp(id_, name)
        if c is not None: return c
    return _old(id_, name, v)
