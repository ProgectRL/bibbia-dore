# La Bibbia di Doré

Trenta incisioni di Gustave Doré dall'Antico Testamento e dai libri deuterocanonici, in un libro da sfogliare su telefono e computer. Ogni racconto ha due pagine: a sinistra la storia, a destra la tavola, che si può ingrandire fino al singolo tratto.

**Apri il libro:** https://progectrl.github.io/bibbia-dore/

Si sfoglia trascinando gli angoli, con le frecce o dall'indice. Dopo la prima apertura funziona anche senza rete.

## La dedica

- `dati/dedica.js` contiene la dedica che vedono tutti. Il sito è pubblico: niente nomi o parole private.
- `dedica.html` crea un link con una dedica personale. Il testo sta nella parte del link dopo `#`, che il browser non invia al sito, e quindi non passa né dal sito né da GitHub. Lo legge chiunque abbia il link.

## L'albero genealogico

La cartella `albero/` contiene l'albero da Adamo in avanti, con le età riportate dalla Bibbia. È una pagina autonoma, collegata dal fondo del libro; con `false` in `dati/albero.js` il collegamento sparisce.

## Modificare il libro

- Testi, versetti e ordine delle tavole: `dati/tavole.js`.
- Tavole: `python strumenti/prepara-tavole.py CARTELLA_DELLE_SCANSIONI` (servono `numpy` e `pillow`) ritaglia le scansioni e scrive tutte le misure. Se si sostituisce una tavola va cambiata la versione `V` in `sw.js`.
- Prova in locale: `python -m http.server` nella cartella del progetto.

## Fonti e licenze

- **Incisioni:** Gustave Doré, *La Sainte Bible*, Tours, Alfred Mame, 1866. Pubblico dominio. Scansioni raccolte da Felix Just, S.J. (https://catholic-resources.org/Art/Dore.htm) e distribuite da [Nainoia Inc](https://github.com/Nainoia-Inc/AionianBible_GustaveDore_LaGrandeBibledeTours) con licenza [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.it). Derived from AionianBible.org by Nainoia Inc. Modifiche: raddrizzate, ritagliate, virate sul colore della carta, ridimensionate.
- **Nomi degli incisori:** letti dalle firme sulle tavole. Quella del Giudizio di Salomone non è stata decifrata con certezza.
- **Testi e versetti:** scritti e resi in italiano per questo libro, con la numerazione della Bibbia CEI. Non sono il testo CEI.
- **Dati dell'albero:** BibleData, CC BY 4.0. Fonti e modifiche sono indicate in fondo alla pagina dell'albero.
- **Caratteri:** EB Garamond e Cormorant Garamond, SIL Open Font License 1.1 (`fonts/`).
- **Sfoglio:** [StPageFlip](https://github.com/Nodlik/StPageFlip) 2.0.7, licenza MIT (`vendor/`).
