"""Disegna copertina, icone e anteprima per i social dalla tavola della Creazione della luce."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

R = Path(__file__).resolve().parent.parent
ROSSO, ORO = (74, 22, 19), (205, 166, 90)
luce = Image.open(R / "img/grandi/001.webp").convert("RGB")
ritaglio = luce.crop((150, 60, 2100, 2010))
ritaglio.resize((900, 900), Image.LANCZOS).save(R / "img/copertina.webp", quality=66)


def icona(lato, margine):
    im = Image.new("RGB", (512, 512), ROSSO)
    q = 512 - 2 * margine
    im.paste(luce.crop((560, 250, 1760, 1450)).resize((q, q), Image.LANCZOS), (margine, margine))
    ImageDraw.Draw(im).rectangle((margine - 9, margine - 9, 511 - margine + 9, 511 - margine + 9), outline=ORO, width=9)
    return im.resize((lato, lato), Image.LANCZOS)


for nome, lato, margine in (("192", 192, 52), ("512", 512, 52), ("180", 180, 52), ("maschera-512", 512, 112)):
    icona(lato, margine).save(R / f"img/icona-{nome}.png")

og = Image.new("RGB", (1200, 630), ROSSO)
og.paste(ImageOps.fit(luce, (520, 630), Image.LANCZOS, centering=(0.4, 0.1)), (680, 0))
d = ImageDraw.Draw(og)
d.line((680, 0, 680, 630), fill=ORO, width=6)
import sys
car = sys.argv[1]  # un file .ttf di Cormorant Garamond
d.multiline_text((64, 150), "La Bibbia\ndi Doré", font=ImageFont.truetype(car, 132), fill=(227, 194, 124), spacing=2)
d.multiline_text((68, 446), "Centoundici tavole\nda sfogliare", font=ImageFont.truetype(car, 44), fill=(220, 192, 138), spacing=6)
og.save(R / "img/anteprima.jpg", quality=86)
