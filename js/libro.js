(() => {
"use strict";
const $ = s => document.querySelector(s), T = window.TAVOLE, P = window.PARTI, C = window.CAPITOLI, TESTI = window.TESTI;
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
const el = (tag, cls, ...dentro) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...dentro); return e; };
const memoria = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }, via: k => { try { localStorage.removeItem(k); } catch {} } };

/* ---------- dedica personale: arriva nella parte del link dopo il #, che non lascia il dispositivo ---------- */
function leggiDedica() {
  const m = location.hash.match(/^#per=([\w-]+)$/);
  if (m) {
    try {
      const b = atob(m[1].replace(/-/g, "+").replace(/_/g, "/"));
      const [a, testo, firma, altra, traduzione] = JSON.parse(new TextDecoder().decode(Uint8Array.from(b, c => c.charCodeAt(0))));
      memoria.set("dore-dedica", JSON.stringify({ a, testo, firma, altra, traduzione }));
      memoria.via("dore-dove");
      history.replaceState(null, "", location.pathname);
      return { a, testo, firma, altra, traduzione };
    } catch { /* link rovinato: resta la dedica pubblica */ }
  }
  try { return JSON.parse(memoria.get("dore-dedica")) || window.DEDICA; } catch { return window.DEDICA; }
}
const D = leggiDedica();

/* ---------- pagine ---------- */
const pagine = [];
const aggiungi = (cls, dentro, nome, rigida) => {
  const i = pagine.length, p = el("div", `pagina ${i % 2 ? "sx" : "dx"} ${cls}`);
  if (rigida) p.dataset.density = "hard";
  p.append(dentro); pagine.push({ el: p, nome }); return i;
};
const foglio = html => { const f = el("div", "foglio"); f.innerHTML = html; return f; };
const romano = n => { let r = ""; for (const [v, s] of [[100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]) while (n >= v) { r += s; n -= v; } return r; };
// Le pagine dispari stanno a sinistra: ogni racconto deve cominciare lì, con la tavola a fronte.
const NA = T.filter(t => t.parte < C[1].da).length, PRIMA = [9, 75];
const paginaDi = k => k < NA ? PRIMA[0] + 2 * k : PRIMA[1] + 2 * (k - NA);

const cop = el("div", "cornice");
cop.innerHTML = `<img src="img/copertina-luce.webp" alt=""><h1>La Bibbia<br>di Doré</h1><p>Centoundici tavole dall’Antico e dal Nuovo Testamento</p>`;
aggiungi("rigida copertina", cop, "Copertina", true);
aggiungi("risguardo", el("div"), "Copertina");
aggiungi("centro fronte", foglio(`<p class="sopra">Gustave Doré</p><h2>La Bibbia<br>di Doré</h2><p class="sub">Centoundici tavole dall’Antico e dal Nuovo Testamento, con i versetti nelle lingue originali</p><p class="anno">Incisioni della Sainte Bible<br>Tours, Alfred Mame, 1866</p>`), "Frontespizio");

// segni: per ogni lettera una lista di tratti [tipo, dato]. Tipo 0 linea, 1 forma chiusa (dato = path);
// 2 goccia piena, 3 goccia vuota (dato = posizione orizzontale). righe: parole [testo, glossa, "sil.la.be"].
function dedicaDisegnata({ segni, righe, firma }) {
  const NS = "http://www.w3.org/2000/svg", passo = 28;
  const tratto = (g, cls, d, x, y) => { const p = document.createElementNS(NS, "path"); p.setAttribute("class", cls); p.setAttribute("d", d); p.setAttribute("transform", `translate(${x} ${y})`); g.append(p); };
  const parola = ([testo, glossa, sillabe]) => {
    const celle = sillabe.split("."), alt = passo * celle.length + 4, svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", `-13 0 26 ${alt}`); svg.setAttribute("aria-hidden", "true"); svg.style.height = `${(alt * .08).toFixed(2)}cqw`;
    tratto(svg, "", `M0 1V${alt - 1}`, 0, 0);
    celle.forEach((c, i) => { for (const l of c) for (const [tipo, dato] of segni[l] || [])
      tipo < 2 ? tratto(svg, tipo ? "chiuso" : "", dato, 0, passo * i + 11)
        : tratto(svg, tipo == 2 ? "piena" : "vuota", "M0-4.4C1-2 2.7-.6 2.7 1A2.7 2.7 0 0 1-2.7 1C-2.7-.6-1-2 0-4.4Z", dato, passo * i + 24.5); });
    return el("span", "", svg, el("span", "suono", testo), el("small", "", glossa));
  };
  const s = el("div", "altra disegnata", ...righe.map(r => el("p", "", ...r.map(parola))));
  if (firma) s.append(el("div", "autore", firma));
  return s;
}
const ded = el("div", "foglio");
ded.append(el("p", "a", D.a || ""));
if (D.testo) ded.append(el("p", "parole" + (D.testo.length > 330 ? " lunghe" : ""), D.testo));
if (D.firma) {
  const [prima, ...altre] = D.firma.split("\n");
  ded.append(el("p", "firma", prima));
  if (altre.length) ded.append(el("p", "firma seconda", altre.join("\n")));
}
// Seconda dedica, in un'altra lingua. Può essere un testo con la traduzione, oppure
// { segni, righe, firma }: parole con la glossa sotto e una scrittura disegnata, descritta nel link stesso.
if (D.altra?.righe) ded.append(dedicaDisegnata(D.altra));
else if (D.altra) {
  const s = el("div", "altra");
  s.append(el("p", "", D.altra));
  if (D.traduzione) s.append(el("p", "traduzione", D.traduzione));
  ded.append(s);
}
aggiungi("centro dedica", ded, "Dedica");

aggiungi("prosa", foglio(`<h2>Prima di sfogliare</h2>
<p>Nel 1866 Gustave Doré ha trentaquattro anni e dà alle stampe la sua Bibbia: più di duecento tavole, che entreranno nelle case di mezza Europa. Per generazioni di lettori l’Eden, il diluvio e la fossa dei leoni hanno avuto il volto che aveva dato loro lui.</p>
<p>Doré disegnava sui blocchi di legno; altri li incidevano, riga dopo riga. I loro nomi sono negli angoli delle tavole, e qui li trovi accanto al suo.</p>
<p>Il libro ha due capitoli, l’Antico e il Nuovo Testamento. Ogni racconto ha due pagine: a sinistra la storia e il suo versetto, in italiano e nella lingua in cui fu scritto; a destra l’immagine. Prenditi tempo, e ingrandisci le tavole: molte cose si vedono solo da vicino. In alto puoi passare dal bianco e nero ai colori.</p>
<p>Le ultime otto tavole dell’Antico Testamento vengono dai libri che la Bibbia cattolica e quella ortodossa conservano e quella ebraica no: Tobia, Giuditta, i Maccabei, le pagine greche di Ester e Daniele. Sono tra le meno conosciute, e tra le più belle.</p>`), "Prima di sfogliare");

/* ---------- capitoli: apertura, indice, una pagina sulla lingua, poi i racconti ---------- */
const APERTURE = [];
const apertura = (c, ordinale, sotto) => APERTURE.push(aggiungi("centro apertura", foglio(`<p class="ordine">Capitolo ${ordinale}</p><h2>${C[c].nome}</h2><p class="sub">${sotto}</p>`), C[c].nome));

/* le voci di un capitolo, distribuite su un certo numero di pagine; un titolo di parte non resta mai in fondo da solo */
function sommario(c, quante) {
  const righe = [];
  for (let q = C[c].da; q < C[c].da + C[c].parti; q++) {
    righe.push({ e: el("h3", "", P[q]), peso: 1.7 });
    T.forEach((t, k) => {
      if (t.parte !== q) return;
      const b = el("button", "", el("span", "", t.titolo), el("span", "", romano(k + 1)));
      b.type = "button"; b.dataset.vai = paginaDi(k); righe.push({ e: b, peso: 1 });
    });
  }
  let resto = righe.reduce((s, r) => s + r.peso, 0);
  for (let p = quante; p > 0; p--) {
    const f = el("div", "foglio"), quota = resto / p;
    if (p === quante) f.append(el("h2", "", "Indice"));
    for (let s = 0; righe.length && (p === 1 || s + righe[0].peso / 2 <= quota); ) {
      if (righe[0].peso > 1 && s + 3 > quota && p > 1) break;
      const r = righe.shift(); f.append(r.e); s += r.peso; resto -= r.peso;
    }
    aggiungi("sommario", f, `Indice, ${C[c].nome}`);
  }
}

const LINGUE = { he: ["Ebraico", "he"], arc: ["Aramaico", "arc"], lxx: ["Greco dei Settanta", "grc"], teo: ["Greco di Teodozione", "grc"], el: ["Greco", "grc"] };
const interlineare = (parole, lingua) => {
  const d = el("div", "inter"), semita = lingua === "he" || lingua === "arc";
  d.lang = LINGUE[lingua][1]; if (semita) d.dir = "rtl";
  for (const [p, g] of parole) { const s = el("small", "", g); s.lang = "it"; s.dir = "ltr"; d.append(el("span", "", el("b", "", p), s)); }
  return d;
};

function racconto(t, k) {
  const f = el("div", "foglio"), v = el("blockquote", "", t.verso, " ", el("cite", "", t.cita)), o = TESTI[t.n];
  const rif = o.rif === t.cita ? "" : `, ${o.rif}`;
  f.append(el("p", "capo", el("span", "", P[t.parte]), el("span", "", romano(k + 1))), el("h2", "", t.titolo), el("p", "passo", t.passo), v,
    interlineare(o.parole, o.lingua), el("p", "fonte", `${LINGUE[o.lingua][0]}${rif}.${o.nota ? " " + o.nota : ""}`), el("p", "testo", t.testo));
  pagine[aggiungi("racconto", f, `${romano(k + 1)}. ${t.titolo}`)].k = k;
  const g = el("div", "foglio"), im = el("img"), lente = el("button", "", "Ingrandisci");
  im.alt = `${t.titolo}, incisione di Gustave Doré`; im.dataset.n = t.n; im.draggable = false;
  const [l, h] = window.MISURE[t.n]; im.width = l; im.height = h;
  lente.type = "button"; lente.dataset.lente = k;
  g.append(im, el("div", "sotto", el("span", "", "Doré" + (t.incisore ? `, inciso da ${t.incisore}` : "")), lente), el("p", "guarda", t.guarda));
  pagine[aggiungi("tavola", g, `${romano(k + 1)}. ${t.titolo}`)].k = k;
}

apertura(0, "primo", "Trenta tavole, dalla creazione della luce ai Maccabei");
sommario(0, 2);
const ebraico = foglio(`<h2>Il testo ebraico</h2>
<p>Sotto ogni versetto trovi le parole nella lingua in cui furono scritte, e sotto ciascuna il suo significato in italiano.</p>
<p>L’ebraico si legge <strong>da destra a sinistra</strong>: comincia dalla prima parola a destra. Un puntino segna una particella che da noi non esiste, e che annuncia l’oggetto.</p>
<p class="dopo">Il nome di Dio, quattro lettere che per rispetto non si pronunciano, è reso qui con «il Signore». Alcune pagine di Daniele sono in aramaico.</p>
<p>I libri deuterocanonici la Chiesa li ha ricevuti in greco, e in greco li trovi, nella versione dei Settanta.</p>
<p>Martini traduceva dal latino della Volgata. Dove il testo antico dice altro, una nota lo segnala.</p>`);
ebraico.querySelector(".dopo").before(interlineare(TESTI["001"].parole.slice(0, 4), "he"));
aggiungi("prosa lingua", ebraico, "Il testo ebraico");
T.forEach((t, k) => { if (k < NA) racconto(t, k); });

apertura(1, "secondo", "Ottantuno tavole, dall’Annunciazione alla Gerusalemme nuova");
sommario(1, 4);
const greco = foglio(`<h2>Il testo greco</h2>
<p>Gesù parlava aramaico, ma i Vangeli furono scritti in greco: non quello dei filosofi, quello dei porti e dei mercati, che tutti capivano da Roma ad Alessandria.</p>
<p>Si legge da sinistra a destra, come l’italiano. L’ordine delle parole è un altro, e la traduzione lo segue: per questo suona strana, e per questo è fedele.</p>
<p class="dopo">Tra parentesi ci sono gli articoli che il greco mette e noi no, per esempio davanti ai nomi propri: «il Gesù».</p>
<p>Poche parole dicono molto. <em>Euanghélion</em> è la buona notizia, <em>metánoia</em> il cambiare mente, <em>ánghelos</em> chi porta un messaggio.</p>
<p>Anche qui l’italiano è quello di Martini, dalla Volgata; le note avvertono dove il greco dice altro.</p>`);
greco.querySelector(".dopo").before(interlineare(TESTI["185"].parole, "el"));
aggiungi("prosa lingua", greco, "Il testo greco");
T.forEach((t, k) => { if (k >= NA) racconto(t, k); });

const ALBERO = aggiungi("prosa albero", foglio(window.ALBERO_PRONTO
  ? `<h2>Da Adamo in poi</h2><p>Dietro ogni racconto c’è una famiglia. L’albero genealogico segue le generazioni da Adamo in avanti, con le età che la Bibbia riporta, sulla traccia dei rotoli medievali che le disegnavano per insegnarle.</p><a class="vai" href="albero/">Apri l’albero genealogico</a>`
  : `<h2>Da Adamo in poi</h2><p>Dietro ogni racconto c’è una famiglia. Qui troverà posto l’albero genealogico, con le generazioni da Adamo in avanti e le età che la Bibbia riporta.</p>`), "Albero genealogico");

aggiungi("prosa note", foglio(`<h2>Nota</h2>
<p>Gustave Doré nacque a Strasburgo nel 1832 e morì a Parigi nel 1883. Illustrò Dante, Cervantes, Milton, La Fontaine, le fiabe di Perrault.</p>
<p class="minuto">Le incisioni sono di pubblico dominio. Vengono dalle scansioni raccolte da Felix Just, S.J. (catholic-resources.org) e distribuite da Nainoia Inc (AionianBible.org). Sono state raddrizzate, ritagliate e virate sul colore di questa carta; il disegno non è stato toccato.</p>
<p class="minuto">La versione a colori è di oggi: velature aggiunte sotto il tratto, come nelle stampe acquerellate a mano.</p>
<p class="minuto">I versetti in italiano vengono dalla Bibbia cattolica di Antonio Martini, arcivescovo di Firenze, che nel Settecento la tradusse dalla Volgata. È il testo che accompagnava queste tavole nell’edizione italiana dei Fratelli Treves (Milano, 1869-70). Sono estratti, con la numerazione della Volgata; i passi accanto ai titoli seguono la Bibbia CEI.</p>
<p class="minuto">I testi antichi: per l’ebraico e l’aramaico il codice di Leningrado (Open Scriptures Hebrew Bible); per i Settanta l’edizione di H. B. Swete (First1KGreek, CC BY-SA 4.0); per il Nuovo Testamento l’edizione greca di E. Nestle, 1904. La traduzione parola per parola e i racconti sono stati scritti per questo libro.</p>
<p class="minuto">Caratteri EB Garamond, Cormorant Garamond e David Libre.</p>`), "Nota");
aggiungi("rigida", el("div", "cornice"), "Fine", true);

/* ---------- libro ---------- */
const ALTO = 1.54, libro = $("#libro"), posto = $("#posto"), N = pagine.length;
pagine.forEach(p => libro.append(p.el));
const flip = new St.PageFlip(libro, { width: 1000, height: 1000 * ALTO, size: "stretch", minWidth: 9999, maxWidth: 10000, minHeight: 1, maxHeight: 15400,
  showCover: true, usePortrait: true, mobileScrollSupport: false, maxShadowOpacity: .45, flippingTime: calmo ? 1 : 850, swipeDistance: 24, showPageCorners: !calmo, disableFlipByClick: true });

let singola = null;
/* Due ritocchi a StPageFlip, che a pagina singola: non torna indietro se lo sfoglio con un clic è spento,
   e lascia cadere il foglio se il dito non esce dallo schermo. */
for (const m of ["flipPrev", "flipNext"]) {
  const suo = flip[m].bind(flip);
  flip[m] = angolo => { const i = flip.getSettings(); i.disableFlipByClick = false; try { suo(angolo); } finally { i.disableFlipByClick = true; } };
}
function misura() {
  const s = $("#scena"), W = s.clientWidth - 12, H = s.clientHeight - 8;
  singola = W < H * 1.02;
  flip.getSettings().usePortrait = singola;
  const pag = Math.min(singola ? W : W / 2, H / ALTO);
  posto.style.width = Math.floor(singola ? pag : pag * 2) + "px";
}
misura();
let meta = 0;
const daHash = () => { const m = location.hash.match(/^#tavola-(\d+)$/); return m && T[m[1] - 1] ? paginaDi(m[1] - 1) : null; };
const inizio = daHash() ?? Math.min(N - 1, +memoria.get("dore-dove") || 0);
flip.loadFromHTML(pagine.map(p => p.el));
const mano = flip.getFlipController(), lascia = mano.stopMove.bind(mano);
mano.stopMove = () => {
  const c = mano.calc, r = mano.getBoundsRect();
  if (singola && c && c.getDirection() === 0 && c.getPosition().x < r.pageWidth * .6)
    mano.animateFlippingTo(c.getPosition(), { x: -r.pageWidth, y: c.getCorner() === "bottom" ? r.height : 0 }, true);
  else lascia();
};
if (inizio) flip.turnToPage(inizio);

// Il tratteggio è fittissimo: si carica la misura più vicina ai punti reali dello schermo, per non creare effetti ottici
const punti = posto.clientWidth / (singola ? 1 : 2) * .86 * devicePixelRatio;
const lato = [460, 640, 860, 1150].find(l => l >= punti * .88) || 1150;
let colori = false; // il libro si apre sempre con le incisioni originali
const tavola = (n, c = colori) => `img/${c ? "colori" : "tavole"}/${lato}/${n}.webp`;
const corsa = $("#corsa"); corsa.max = N - 1;
// Le tavole a colori si scaricano solo quando servono. Finché non arrivano, o senza rete, resta l'originale.
const mostra = im => {
  const via = tavola(im.dataset.n);
  if (im.dataset.via === via) return;
  im.dataset.via = via;
  if (!colori) { im.src = via; return; }
  const nuova = new Image(); nuova.src = via;
  nuova.decode().then(() => { if (im.dataset.via === via) im.src = via; }, () => {
    if (im.dataset.via !== via) return;
    delete im.dataset.via; if (!im.getAttribute("src")) im.src = tavola(im.dataset.n, false);
  });
};
const carica = i => { for (let k = i - 3; k <= i + 5; k++) { const im = pagine[k]?.el.querySelector("img[data-n]"); if (im) mostra(im); } };
function stato() {
  const i = flip.getCurrentPageIndex();
  meta = i; carica(i);
  $("#dove").textContent = pagine[i].nome === "Copertina" && i ? "Frontespizio" : pagine[i].nome;
  corsa.value = i;
  $("#b-prima").disabled = i === 0;
  $("#b-dopo").disabled = i >= N - 1;
  // libro chiuso: la copertina sta al centro invece che a destra (o a sinistra, sul retro)
  posto.style.transform = singola ? "" : i === 0 ? "translateX(-25%)" : i >= N - 1 ? "translateX(25%)" : "";
  memoria.set("dore-dove", i);
  const k = pagine[i].k, h = k >= 0 ? `#tavola-${k + 1}` : " ";
  history.replaceState(null, "", h === " " ? location.pathname : h);
}
flip.on("flip", stato);
flip.on("changeState", e => { if (e.data === "read") stato(); else if (e.data === "flipping" || e.data === "user_fold") posto.style.transform = ""; });
stato();

const vai = i => { i = Math.max(0, Math.min(N - 1, i)); carica(i); flip.turnToPage(i); stato(); };
const dopo = () => { carica(flip.getCurrentPageIndex() + 2); flip.flipNext(); }, prima = () => flip.flipPrev();
$("#b-dopo").onclick = dopo; $("#b-prima").onclick = prima;
corsa.addEventListener("input", () => { carica(+corsa.value); $("#dove").textContent = pagine[corsa.value].nome; });
corsa.addEventListener("change", () => vai(+corsa.value));
addEventListener("keydown", e => {
  if (document.querySelector("dialog[open]") || e.target === corsa || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); dopo(); }
  else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); prima(); }
  else if (e.key === "Home") vai(0);
  else if (e.key === "End") vai(N - 1);
});
addEventListener("hashchange", () => { const i = daHash(); if (i !== null) vai(i); else if (/^#per=/.test(location.hash)) location.reload(); });
let attesa;
new ResizeObserver(() => { clearTimeout(attesa); attesa = setTimeout(() => { misura(); flip.update(); stato(); }, 80); }).observe($("#scena"));

/* un tocco sulla copertina chiusa la apre; altrove si sfoglia dagli angoli, trascinando o con le frecce */
pagine[0].el.addEventListener("click", dopo);

/* ---------- indice ---------- */
const indice = $("#indice"), voci = $("#voci");
const voce = (nome, nota, i) => { const b = el("button", "", el("span", "", nome), el("small", "", nota)); b.type = "button"; b.dataset.vai = i; return b; };
voci.append(voce("Dedica", "", 3), voce("Prima di sfogliare", "", 4));
C.forEach((c, i) => {
  const titolo = voce(c.nome, "", APERTURE[i]); titolo.className = "capitolo"; voci.append(titolo);
  P.slice(c.da, c.da + c.parti).forEach((n, q) => { voci.append(el("h3", "", n)); T.forEach((t, k) => { if (t.parte === c.da + q) voci.append(voce(t.titolo, t.passo, paginaDi(k))); }); });
});
voci.append(el("h3", "", "In fondo al libro"), voce("Albero genealogico", "", ALBERO), voce("Nota", "", ALBERO + 1));
$("#b-indice").onclick = () => indice.showModal();
document.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (e.target === indice) indice.close();
  if (!b) return;
  if (b.dataset.vai) { indice.close(); vai(+b.dataset.vai); }
  else if (b.dataset.lente) apri(+b.dataset.lente);
  else if ("chiudi" in b.dataset) b.closest("dialog").close();
});

/* ---------- lente ---------- */
const lente = $("#lente"), vetro = $("#vetro"), img = $("#grande");
let quale = "", z = 1, x = 0, y = 0, minimo = 1, L = 1, A = 1; const dita = new Map();
const posa = () => {
  const w = vetro.clientWidth, h = vetro.clientHeight, fw = L * z, fh = A * z;
  x = fw <= w ? (w - fw) / 2 : Math.min(0, Math.max(w - fw, x));
  y = fh <= h ? (h - fh) / 2 : Math.min(0, Math.max(h - fh, y));
  img.style.transform = `translate(${x}px,${y}px) scale(${z})`;
  // da lontano basta la tavola della pagina; la piena risoluzione arriva quando serve
  const via = z * devicePixelRatio > .55 ? `img/${colori ? "colori/" : ""}grandi/${quale}.webp` : tavola(quale);
  if (img.getAttribute("src") !== via) img.src = via;
};
const zoom = (f, cx, cy) => { const n = Math.min(Math.max(z * f, minimo), Math.max(2, minimo * 6)); x = cx - (cx - x) * n / z; y = cy - (cy - y) * n / z; z = n; posa(); };
const adatta = () => { minimo = Math.min(vetro.clientWidth / L, vetro.clientHeight / A); z = minimo; posa(); };
// sotto la tavola ingrandita sta quella della pagina, finché la piena risoluzione non è arrivata
const sotto = () => { img.style.background = `url(${tavola(quale)}) 0 0/100% 100%, url(${tavola(quale, false)}) 0 0/100% 100%`; };
function apri(k) {
  const t = T[k]; [L, A] = window.MISURE[t.n];
  img.style.width = L + "px"; img.style.height = A + "px";
  img.alt = `${t.titolo}, incisione di Gustave Doré`;
  quale = t.n; sotto();
  lente.showModal(); adatta();
}
lente.addEventListener("close", () => { img.removeAttribute("src"); dita.clear(); });
addEventListener("resize", () => { if (lente.open) adatta(); });
$("#piu").onclick = () => zoom(1.6, vetro.clientWidth / 2, vetro.clientHeight / 2);
$("#meno").onclick = () => zoom(1 / 1.6, vetro.clientWidth / 2, vetro.clientHeight / 2);
vetro.addEventListener("wheel", e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), e.clientX, e.clientY); }, { passive: false });
vetro.addEventListener("dblclick", e => z > minimo * 1.05 ? adatta() : zoom(3, e.clientX, e.clientY));
vetro.addEventListener("pointerdown", e => { vetro.setPointerCapture(e.pointerId); dita.set(e.pointerId, [e.clientX, e.clientY]); });
vetro.addEventListener("pointermove", e => {
  const v = dita.get(e.pointerId); if (!v) return;
  const n = [e.clientX, e.clientY];
  if (dita.size === 1) { x += n[0] - v[0]; y += n[1] - v[1]; posa(); }
  else {
    const o = [...dita].find(([id]) => id !== e.pointerId)[1], d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    x += (n[0] - v[0]) / 2; y += (n[1] - v[1]) / 2;
    zoom(d(n, o) / (d(v, o) || 1), (n[0] + o[0]) / 2, (n[1] + o[1]) / 2);
  }
  dita.set(e.pointerId, n);
});
for (const n of ["pointerup", "pointercancel"]) vetro.addEventListener(n, e => dita.delete(e.pointerId));

/* ---------- bianco e nero o colori ---------- */
const tinte = document.querySelectorAll(".tinta");
tinte.forEach(b => b.addEventListener("click", () => {
  colori = !colori;
  tinte.forEach(t => t.setAttribute("aria-checked", colori));
  carica(flip.getCurrentPageIndex());
  if (lente.open) { img.removeAttribute("src"); sotto(); posa(); }
}));

/* ---------- schermo intero, uso senza rete ---------- */
const bs = $("#b-schermo");
if (!document.documentElement.requestFullscreen) bs.hidden = true;
bs.onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
document.addEventListener("fullscreenchange", () => { const n = document.fullscreenElement ? "Esci da schermo intero" : "Schermo intero"; bs.firstElementChild.textContent = n; bs.setAttribute("aria-label", n); });
/* ---------- installazione ---------- */
const tasto = $("#installa"), agente = navigator.userAgent;
const app = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
let invito = null;
const gia = si => { if (si) memoria.set("dore-app", "1"); else memoria.via("dore-app"); tasto.hidden = app || si; };
gia(!!memoria.get("dore-app"));
addEventListener("beforeinstallprompt", e => { e.preventDefault(); invito = e; gia(false); });
addEventListener("appinstalled", () => { invito = null; gia(true); });
// Dove il browser non offre l'installazione con un tasto si mostrano i passaggi a mano.
const passaggi = () => {
  if (/iPhone|iPad|iPod/.test(agente) || (/Mac/.test(agente) && navigator.maxTouchPoints > 1)) return ["Tocca Condividi, il quadrato con la freccia in su. Se non lo vedi, apri prima il menu del browser.", "Scorri e scegli «Aggiungi alla schermata Home».", "Tocca «Aggiungi»."];
  if (/Android/.test(agente)) return ["Apri il menu del browser, i tre puntini.", "Scegli «Installa app» o «Aggiungi a schermata Home».", "Conferma. Se la voce non c’è, apri questa pagina con Chrome."];
  if (/Edg\//.test(agente)) return ["Apri il menu di Edge, i tre puntini in alto a destra.", "Scegli «App», poi «Installa questo sito come app».", "Conferma con «Installa»."];
  if (/Chrome\//.test(agente)) return ["Cerca l’icona di installazione a destra nella barra dell’indirizzo.", "Se non c’è, apri il menu con i tre puntini, poi «Trasmetti, salva e condividi» e «Installa pagina come app».", "Conferma con «Installa»."];
  if (/Safari\//.test(agente) && /Mac/.test(agente)) return ["Apri il menu «File» di Safari.", "Scegli «Aggiungi al Dock».", "Conferma con «Aggiungi»."];
  return ["Questo browser potrebbe non installare le pagine come app.", "Apri il libro con Chrome o con Edge e premi di nuovo «Installa»."];
};
tasto.onclick = async () => {
  if (invito) { const i = invito; invito = null; await i.prompt(); if ((await i.userChoice).outcome === "accepted") gia(true); return; }
  $("#passi-installa").replaceChildren(...passaggi().map(p => el("li", "", p)));
  $("#come").showModal();
};
$("#come").addEventListener("click", e => { if (e.target.id === "come") e.target.close(); });

/* Su iPhone l'app installata non vede la memoria di Safari, ma può vedere l'archivio delle pagine salvate:
   la dedica si lascia anche lì, e l'app la riprende alla prima apertura. Resta sul dispositivo. */
if (window.caches) (async () => {
  const c = await caches.open("dore-dedica"), mia = memoria.get("dore-dedica");
  if (mia) return c.put("dedica-locale", new Response(mia));
  const r = app && await c.match("dedica-locale");
  if (r) { memoria.set("dore-dedica", await r.text()); if (memoria.get("dore-dedica")) location.reload(); }
})().catch(() => {});

if ("serviceWorker" in navigator && isSecureContext) addEventListener("load", async () => {
  await navigator.serviceWorker.register("sw.js");
  const sw = (await navigator.serviceWorker.ready).active;
  if (!navigator.connection?.saveData && navigator.connection?.type !== "cellular") setTimeout(() => sw.postMessage(T.map(t => tavola(t.n))), 4000);
});
})();
