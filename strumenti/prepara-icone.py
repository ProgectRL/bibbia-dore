"""Disegna copertina, icone e anteprima per i social dalla tavola della Creazione della luce, a colori vivaci.

Uso:  python strumenti/prepara-icone.py CARATTERE.ttf      (un file di Cormorant Garamond)
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

R = Path(__file__).resolve().parent.parent
ROSSO, ORO = (163, 36, 31), (242, 200, 104)

# Velature della copertina, dal fondo in su: colore, contorno in percentuale della tavola, sfumatura.
VELATURE = [
    ("#4f8fd0", [(0, 0), (100, 0), (100, 100), (0, 100)], 1),
    ("#3f7fc8", [(60, 0), (100, 0), (100, 30), (75, 22)], 90),
    ("#8a78c4", [(56, 34), (72, 22), (100, 18), (100, 50), (40, 50), (30, 44)], 50),
    ("#5a72c0", [(20, 50), (100, 48), (100, 66), (45, 66)], 60),
    ("#ffc94f", [(0, 10), (30, 8), (52, 12), (64, 26), (56, 36), (48, 43), (30, 46), (0, 56)], 70),
    ("#ff9a5a", [(0, 46), (28, 44), (36, 52), (30, 58), (0, 60)], 60),
    ("#fff0a8", [(28, 18), (50, 16), (64, 26), (55, 37), (36, 40)], 55),
    ("#ff9f86", [(0, 55), (14, 54), (40, 64), (70, 64), (60, 69), (40, 75), (20, 71), (0, 71)], 50),
    ("#2fa6a4", [(38, 77), (100, 74), (100, 100), (70, 100), (62, 90), (55, 85)], 22),
    ("#7f9a4a", [(0, 69.5), (14, 70), (28, 74), (44, 80), (57, 86), (70, 100), (0, 100)], 10),
]


def vivace():
    tavola = Image.open(R / "img/grandi/001.webp").convert("L")
    w, h = tavola.size
    colore = Image.new("RGB", (w // 4, h // 4))
    for tinta, punti, sfuma in VELATURE:
        velo = Image.new("L", colore.size)
        ImageDraw.Draw(velo).polygon([(x * w / 400, y * h / 400) for x, y in punti], fill=255)
        colore.paste(tinta, (0, 0), velo.filter(ImageFilter.GaussianBlur(sfuma / 2)))
    c = np.asarray(colore.resize((w, h), Image.BICUBIC), np.float32) / 255
    t = np.clip((np.asarray(tavola, np.float32)[..., None] / 255 - .13) / .8, 0, 1)
    # l'inchiostro prende il colore della velatura, così le ombre non diventano nere
    ombra = c * .36
    return Image.fromarray((np.clip(ombra + (c - ombra) * t ** .72, 0, 1) * 255).astype(np.uint8))


luce = vivace()
luce.crop((150, 60, 2100, 2010)).resize((900, 900), Image.LANCZOS).save(R / "img/copertina-luce.webp", quality=72)


def icona(lato, margine):
    im = Image.new("RGB", (512, 512), ROSSO)
    q = 512 - 2 * margine
    im.paste(luce.crop((560, 250, 1760, 1450)).resize((q, q), Image.LANCZOS), (margine, margine))
    ImageDraw.Draw(im).rectangle((margine - 9, margine - 9, 511 - margine + 9, 511 - margine + 9), outline=ORO, width=9)
    return im.resize((lato, lato), Image.LANCZOS)


for nome, lato, margine in (("192", 192, 52), ("512", 512, 52), ("180", 180, 52), ("maschera-512", 512, 112)):
    icona(lato, margine).save(R / f"img/icona-luce-{nome}.png")

og = Image.new("RGB", (1200, 630), ROSSO)
og.paste(ImageOps.fit(luce, (520, 630), Image.LANCZOS, centering=(0.4, 0.1)), (680, 0))
d = ImageDraw.Draw(og)
d.line((680, 0, 680, 630), fill=ORO, width=6)
car = sys.argv[1]
d.multiline_text((64, 150), "La Bibbia\ndi Doré", font=ImageFont.truetype(car, 132), fill=(255, 217, 130), spacing=2)
d.multiline_text((68, 446), "Centoundici tavole\nda sfogliare", font=ImageFont.truetype(car, 44), fill=(255, 232, 184), spacing=6)
og.save(R / "img/anteprima-luce.jpg", quality=86)
