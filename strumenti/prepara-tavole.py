"""Prepara le tavole del libro a partire dalle scansioni originali.

Le scansioni (pagina intera, con didascalia inglese stampata sotto) vengono raddrizzate,
ritagliate sulla sola incisione, virate sul colore della carta del libro e salvate in più misure:
  img/tavole/LATO/NNN.webp   per la pagina, in quattro larghezze
  img/grandi/NNN.webp        a piena risoluzione, per l'ingrandimento

Uso:  python strumenti/prepara-tavole.py CARTELLA_DELLE_SCANSIONI [NNN ...]
Con uno o più numeri prepara soltanto quelle tavole.
Scansioni: https://github.com/Nainoia-Inc/AionianBible_GustaveDore_LaGrandeBibledeTours
"""
import re
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image

RADICE = Path(__file__).resolve().parent.parent
LATI = (460, 640, 860, 1150)
INCHIOSTRO, CARTA = (28, 22, 16), (248, 241, 226)
# Tavole in cui il bordo della carta non si riconosce da solo: riga a cui finisce l'incisione.
FONDO = {"028": 2925, "157": 2933}

# Pixel in più da togliere (alto, basso, sinistra, destra) dove la stampa non è perfettamente in squadra.
RIFILO = {
    "001": (0, 0, 7, 9), "003": (0, 0, 3, 5), "005": (0, 0, 7, 6), "007": (0, 0, 4, 11), "008": (0, 0, 0, 10),
    "010": (0, 12, 0, 0), "012": (0, 0, 7, 30), "016": (0, 0, 0, 5), "021": (9, 5, 21, 11), "024": (0, 0, 0, 11),
    "028": (9, 11, 0, 0), "031": (0, 3, 9, 4), "037": (21, 4, 0, 0), "041": (0, 3, 6, 0), "048": (0, 0, 7, 0),
    "071": (0, 0, 7, 9), "075": (0, 0, 5, 9), "102": (9, 7, 9, 0), "118": (0, 0, 10, 4), "125": (0, 0, 0, 12),
    "144": (6, 0, 0, 0), "154": (11, 5, 8, 12), "223": (26, 4, 34, 30), "240": (14, 0, 14, 10),
}


def fondo(a, x0, x1):
    """Prima riga di carta bianca sotto l'incisione."""
    chiaro = (a[:, x0:x1] > 205).mean(1)
    for y in range(int(len(a) * 0.6), len(a) - 12):
        if chiaro[y:y + 10].min() > 0.93:
            return y
    return len(a)


def primo(profilo, indici, soglia=0.12, finestra=12):
    """Primo indice da cui l'inchiostro è presente con continuità."""
    indici = list(indici)
    for j in range(len(indici) - finestra):
        if np.mean([profilo[q] > soglia for q in indici[j:j + finestra]]) > 0.8:
            return indici[j]
    return indici[0]


def ritaglia(im, n):
    a = np.asarray(im)
    alto, largo = a.shape
    sx, dx = (fondo(a, int(largo * p), int(largo * q)) for p, q in ((0.06, 0.2), (0.8, 0.94)))
    angolo = float(np.degrees(np.arctan2(dx - sx, largo * 0.74)))
    if abs(angolo) <= 1.5:
        im = im.rotate(angolo, Image.BICUBIC, fillcolor=255)
        a = np.asarray(im)
    b = FONDO.get(n) or fondo(a, int(largo * 0.1), int(largo * 0.9))
    colonne = (a[int(alto * 0.1):int(b * 0.9)] < 150).mean(0)
    righe = (a[:b, int(largo * 0.1):int(largo * 0.9)] < 150).mean(1)
    s = primo(colonne, range(0, largo // 6))
    d = primo(colonne, range(largo - 1, largo - largo // 6, -1))
    t = primo(righe, range(0, alto // 8))
    f = primo(righe, range(b - 1, b - alto // 10, -1))
    im = im.crop((s + 11, t + 9, d - 11, f - 4))
    im = rifila(im)
    su, giu, sx, dx = RIFILO.get(n, (6, 0, 8, 8) if n > "160" else (0, 0, 0, 0))
    return im.crop((sx, su, im.width - dx, im.height - giu))


def rifila(im):
    """Toglie i filetti chiari o scuri rimasti lungo i bordi (cornice stampata, ombra del dorso)."""
    a = np.asarray(im).astype(np.int16)
    def bordo(b):
        # il bordo è pulito quando ogni riga somiglia alla zona subito più interna
        rif = b[40:80]
        for k in range(28, -1, -1):
            if abs(b[k:k + 3].mean() - rif.mean()) > 34:
                return k + 3
        return 0
    m = [bordo(a), bordo(a[::-1]), bordo(a.T), bordo(a.T[::-1])]
    l, h = im.size
    return im.crop((m[2], m[0], l - m[3], h - m[1]))


def vira(im):
    # carta e inchiostro della scansione portati a fondo scala
    lut = np.clip((np.arange(256) - 34) / (238 - 34), 0, 1)
    tab = np.stack([i + (c - i) * lut for i, c in zip(INCHIOSTRO, CARTA)], 1).round().astype(np.uint8)
    return Image.fromarray(tab[np.asarray(im)])


def numero(percorso):
    return re.search(r"-(\d{3})-", percorso.name)[1]


def prepara(percorso):
    n = numero(percorso)
    im = ritaglia(Image.open(percorso).convert("L"), n)
    grande = vira(im)
    grande.save(RADICE / f"img/grandi/{n}.webp", quality=52, method=4)
    for lato in LATI:
        piccola = vira(im.resize((lato, round(im.height * lato / im.width)), Image.LANCZOS))
        piccola.save(RADICE / f"img/tavole/{lato}/{n}.webp", quality=55 if lato > 900 else 70, method=4)
    return n, grande.size


if __name__ == "__main__":
    testo = (RADICE / "dati/tavole.js").read_text(encoding="utf-8")
    scelte = set(re.findall(r'\{ n: "(\d+)"', testo))
    for d in ("grandi", *(f"tavole/{lato}" for lato in LATI)):
        (RADICE / "img" / d).mkdir(parents=True, exist_ok=True)
    file = [p for p in sorted(Path(sys.argv[1]).glob("*T-*.jpg")) if re.search(r"-\d{3}-", p.name) and numero(p) in scelte]
    assert len(file) == len(scelte), "mancano delle scansioni"
    if sys.argv[2:]:
        file = [p for p in file if numero(p) in sys.argv[2:]]
    misure = {}
    if (RADICE / "dati/misure.js").exists():
        fatte = re.findall(r'"(\d+)": \[(\d+), (\d+)\]', (RADICE / "dati/misure.js").read_text(encoding="utf-8"))
        misure = {n: (l, h) for n, l, h in fatte if n in scelte}
    with ProcessPoolExecutor() as ex:
        misure.update(ex.map(prepara, file))
    righe = ",\n".join(f'  "{n}": [{l}, {h}]' for n, (l, h) in sorted(misure.items()))
    (RADICE / "dati/misure.js").write_text(
        "// Larghezza e altezza delle tavole a piena risoluzione. Scritto da strumenti/prepara-tavole.py.\n"
        f"window.MISURE = {{\n{righe}\n}};\n", encoding="utf-8")
    print(len(file), "tavole pronte")
