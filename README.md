# La Bibbia di Doré

Centoundici incisioni di Gustave Doré in un libro da sfogliare su telefono e computer, in due capitoli: l'Antico Testamento (trenta tavole, deuterocanonici compresi) e il Nuovo (ottantuno). Ogni racconto ha due pagine: a sinistra la storia e il suo versetto, in italiano e nella lingua originale con la traduzione parola per parola; a destra la tavola, che si può ingrandire fino al singolo tratto.

**Apri il libro:** https://progectrl.github.io/bibbia-dore/

Si sfoglia trascinando gli angoli, con le frecce o dall'indice. Dopo la prima apertura funziona anche senza rete. Con «Installa» diventa un'app su telefono e PC. Il tasto in alto passa dalle incisioni originali (B/N) alla versione a colori; le tavole a colori si scaricano solo quando si guardano.

## La dedica

- `dati/dedica.js` contiene la dedica che vedono tutti. Il sito è pubblico: niente nomi o parole private.
- `dedica.html` crea un link con una dedica personale. Il testo sta nella parte del link dopo `#`, che il browser non invia al sito, e quindi non passa né dal sito né da GitHub. Lo legge chiunque abbia il link.

## L'albero genealogico

La cartella `albero/` contiene l'albero da Adamo in avanti, con le età riportate dalla Bibbia. È una pagina autonoma, collegata dal fondo del libro; con `false` in `dati/albero.js` il collegamento sparisce.

## Modificare il libro

- Testi, versetti e ordine delle tavole: `dati/tavole.js`. I racconti dell'Antico Testamento vengono prima di quelli del Nuovo.
- Testi ebraici, aramaici e greci, con le glosse e le note: `dati/testi.js`.
- Tavole: `python strumenti/prepara-tavole.py CARTELLA_DELLE_SCANSIONI` (servono `numpy` e `pillow`) ritaglia le scansioni e scrive tutte le misure; con uno o più numeri in coda prepara solo quelle tavole. Se si sostituisce una tavola va cambiata la versione `V` in `sw.js`.
- Prova in locale: `python -m http.server` nella cartella del progetto.

## Fonti e licenze

- **Incisioni:** Gustave Doré, *La Sainte Bible*, Tours, Alfred Mame, 1866. Pubblico dominio. Scansioni raccolte da Felix Just, S.J. (https://catholic-resources.org/Art/Dore.htm) e distribuite da [Nainoia Inc](https://github.com/Nainoia-Inc/AionianBible_GustaveDore_LaGrandeBibledeTours) con licenza [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.it). Derived from AionianBible.org by Nainoia Inc. Modifiche: raddrizzate, ritagliate, virate sul colore della carta, ridimensionate.
- **Versione a colori** (`img/colori/`): velature aggiunte per questo libro sotto il tratto delle incisioni, con colori scelti tavola per tavola. È un'interpretazione moderna, non opera di Doré. Le sagome sono state ricavate con [MobileSAM](https://github.com/ChaoningZhang/MobileSAM), Apache 2.0.
- **Nomi degli incisori:** letti dalle firme sulle tavole. Quella del Giudizio di Salomone non è stata decifrata con certezza.
- **Versetti:** Bibbia di Antonio Martini, traduzione cattolica dalla Volgata (1769-1781), pubblico dominio. Estratti dal testo digitale presente in [DeFide](https://github.com/tristinbaker/DeFide) e confrontati con quello di [LaParola](https://github.com/LPN6/LaParola). Numerazione della Volgata; i passi accanto ai titoli seguono la Bibbia CEI.
- **Ebraico e aramaico:** codice di Leningrado, dal [Westminster Leningrad Codex](https://github.com/openscriptures/morphhb) di Open Scriptures Hebrew Bible, pubblico dominio (il corredo morfologico, qui non usato, è CC BY 4.0). Tolti gli accenti di cantillazione; dove il testo si legge diversamente da come è scritto si dà la lettura.
- **Greco dei deuterocanonici:** H. B. Swete, *The Old Testament in Greek*, testo digitale di [First1KGreek](https://github.com/OpenGreekAndLatin/First1KGreek) nella versione [lxx-swete](https://github.com/nathans/lxx-swete), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.it). Per Susanna, la versione di Teodozione. Corretti due errori di digitalizzazione (Tobia 12,15 `εἷς`; Ester 5,1e `πραΰτητα`). Gli estratti greci in `dati/testi.js` restano sotto la stessa licenza.
- **Greco del Nuovo Testamento:** Eberhard Nestle, 1904, pubblico dominio, dal testo digitale [Nestle1904](https://github.com/biblicalhumanities/Nestle1904).
- **Traduzione parola per parola, note e racconti:** scritti per questo libro.
- **Dati dell'albero:** BibleData, CC BY 4.0. Fonti e modifiche sono indicate in fondo alla pagina dell'albero.
- **Caratteri:** EB Garamond, Cormorant Garamond e David Libre, SIL Open Font License 1.1 (`fonts/`).
- **Sfoglio:** [StPageFlip](https://github.com/Nodlik/StPageFlip) 2.0.7, licenza MIT (`vendor/`).
