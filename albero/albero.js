{
const {p:P,c:C,dav,mt,lc,gesu,patr,tribu}=DATI,$=i=>document.getElementById(i);
const h=(t,a={},...f)=>{const e=document.createElement(t);for(const k in a)k.startsWith('on')?e.addEventListener(k.slice(2),a[k]):a[k]!=null&&a[k]!==false&&e.setAttribute(k,a[k]===true?'':a[k]);e.append(...f.flat().filter(x=>x!=null&&x!==''));return e};
const num=n=>n.toLocaleString('it-IT',{useGrouping:'always'});
/* genitore a cui il nome è appeso nel disegno: il padre se risale ad Adamo, poi la madre, poi la stirpe */
const memo=new Map,risale=i=>{if(i===0)return true;if(memo.has(i))return memo.get(i);memo.set(i,false);const x=P[i],r=['f','m','t'].some(k=>x[k]&&risale(x[k][0]));memo.set(i,r);return r};
const su=P.map((x,i)=>{for(const k of['f','m','t'])if(x[k]&&risale(x[k][0])&&risale(i))return[x[k][0],k];for(const k of['f','m','t'])if(x[k])return[x[k][0],k];return null});
const figli=P.map(()=>[]),stirpe=P.map(()=>[]);su.forEach((s,i)=>s&&(s[1]==='t'?stirpe:figli)[s[0]].push(i));
const peso=P.map(()=>-1),conta=i=>peso[i]>=0?peso[i]:(peso[i]=[...figli[i],...stirpe[i]].reduce((a,b)=>a+1+conta(b),0));P.forEach((_,i)=>conta(i));
const prof=i=>{let n=0;while(su[i]){n++;i=su[i][0]}return n};
const via=i=>{const l=[i];while(su[l[0]])l.unshift(su[l[0]][0]);return l};
const sposi=P.map(()=>[]);C.forEach(([a,b,t,v])=>{sposi[a].push([b,t,v]);sposi[b].push([a,t,v])});
const dentro=P.map((_,i)=>i).filter(risale),linea=new Set([...dav,...mt,gesu]),filo=new Set([...dav,...mt,...lc,gesu]);
const unione=i=>risale(i)?null:sposi[i].map(s=>s[0]).find(risale),uniti=P.map((_,i)=>i).filter(i=>unione(i)!=null);
const nome=(i,cls='nome')=>h('button',{class:cls,onclick:e=>{e.stopPropagation();scheda(i)}},P[i].n);
const chi=i=>{const x=P[i],g=x.f||x.m;return g?`${x.s?'figlia':'figlio'} di ${P[g[0]].n}`:x.t?`della stirpe di ${P[x.t[0]].n}`:x.r?`${x.r}`:''};
$('conto').textContent=`${num(P.length)} persone. ${num(dentro.length)} risalgono ad Adamo, di padre in figlio o per stirpe dichiarata; altre ${uniti.length} entrano nell'albero come spose, sposi o madri.`;

/* ---- scheda ---- */
const voce=(i,v,extra)=>h('li',{},nome(i),h('small',{},[extra,v].filter(Boolean).map(s=>' · '+s).join('')));
const blocco=(t,l)=>l.length?[h('h3',{},t),h('ul',{},l)]:[];
const uniq=l=>[...new Set(l)];
function scheda(i){
 const x=P[i],b=$('s-corpo'),v=via(i),fi=uniq(P.map((y,j)=>(y.f&&y.f[0]===i)||(y.m&&y.m[0]===i)?j:-1).filter(j=>j>=0));
 const frat=uniq(P.map((y,j)=>j!==i&&((x.f&&y.f&&y.f[0]===x.f[0])||(x.m&&y.m&&y.m[0]===x.m[0]))?j:-1).filter(j=>j>=0));
 const gen=[];if(x.f)gen.push(voce(x.f[0],x.f[1],'padre'));if(x.m)gen.push(voce(x.m[0],x.m[1],'madre'));if(x.t)gen.push(voce(x.t[0],x.t[1],'capostipite; il padre non è nominato'));
 if(i===P.findIndex((_,k)=>k===mt.at(-1)))gen.push(voce(lc.at(-1),'Lc 3,23','padre secondo Luca'));
 const lega=new Set(v.map(j=>su[j]?.[1]));
 b.replaceChildren(h('h2',{id:'s-nome'},P[i].n),...[
  x.r?h('p',{},h('small',{},(x.d?'Libri deuterocanonici. ':'')+`Prima citazione: ${x.r}`)):null,
  x.b?h('p',{},x.b):null,
  x.e?h('p',{class:'eta'},(x.e.k==='m'?'Visse ':x.e.k==='c'?'Morì a ':'')+x.e.t):null,x.e?h('p',{},[...x.e.x.map(s=>h('span',{},s,h('br'))),h('small',{},x.e.v)]):null,
  x.o?h('p',{class:'nota'},x.o):null,
  ...blocco(gen.length===1&&su[i]?.[1]==='t'?'Origine':'Genitori',gen),...blocco('Sposi e unioni',sposi[i].map(([j,t,vv])=>voce(j,vv,t==='c'?'concubinato':t==='g'?'genitori dello stesso figlio':''))),
  ...blocco(`Figli (${fi.length})`,fi.map(j=>voce(j,(P[j].f&&P[j].f[0]===i?P[j].f:P[j].m)[1]))),
  ...blocco('Fratelli e sorelle',frat.map(j=>voce(j))),...blocco('Altri parenti',(x.a||[]).map(([j,vv,t])=>voce(j,vv,t==='p'?'parente':'fratello o sorella nel testo'))),
  ...(stirpe[i].length?blocco(`Della sua stirpe, padre non nominato (${stirpe[i].length})`,stirpe[i].map(j=>voce(j,P[j].t[1]))):[]),
  ...(risale(i)&&i?[h('h3',{},lega.has('t')?'Da Adamo, attraverso la stirpe':`Da Adamo, generazione ${prof(i)+1}`),h('p',{class:'via'},v.flatMap((j,k)=>[k?(su[j][1]==='t'?' ⇢ ':' → '):'',nome(j)]))]:i?[h('p',{class:'nota'},unione(i)!=null?`Entra nell'albero per l'unione con ${P[unione(i)].n}.`:'La Bibbia non dice una parentela che porti fino ad Adamo.')]:[])].filter(Boolean));
 const d=$('scheda');if(!d.open)d.showModal();d.scrollTop=0}
for(const d of document.querySelectorAll('dialog')){d.querySelector('.chiudi').addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d&&d.id==='scheda')d.close()})}

/* ---- ricerca ---- */
const piatto=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),indice=P.map(x=>piatto(x.n));
$('q').addEventListener('input',()=>{const q=piatto($('q').value.trim()),r=$('ris');if(q.length<2){r.hidden=true;return}
 const l=indice.map((n,i)=>[n===q?0:n.startsWith(q)?1:n.split(/[^a-z]+/).some(w=>w.startsWith(q))?2:n.includes(q)?3:9,i]).filter(a=>a[0]<9).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 r.replaceChildren(...(l.length?l.slice(0,40).map(([,i])=>h('button',{onclick:()=>{r.hidden=true;scheda(i)}},P[i].n,h('small',{},' · '+chi(i)))):[h('p',{},'Nessun nome trovato. Prova con le prime lettere.')]),l.length>40?h('p',{},`Altri ${l.length-40}: scrivi qualche lettera in più.`):'');r.hidden=false});
document.addEventListener('click',e=>{if(!e.target.closest('.cerca'))$('ris').hidden=true});
$('q').addEventListener('keydown',e=>{if(e.key==='Escape')$('ris').hidden=true;if(e.key==='Enter'){e.preventDefault();$('ris').querySelector('button')?.click()}});

/* ---- rami ---- */
function lista(l,st){return h('ul',{},l.map(ramo),st&&st.length?[gruppo(st)]:[])}
function apri(li,fa){const b=h('button',{class:'piu','aria-expanded':'false','aria-label':'Apri il ramo',onclick:()=>{const on=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',!on);b.textContent=on?'+':'−';b.setAttribute('aria-label',on?'Apri il ramo':'Chiudi il ramo');if(on)li.lastChild.remove();else li.append(fa())}},'+');return b}
function ramo(i){const li=h('li'),n=conta(i),x=P[i];li.append(h('div',{class:'r'},n?apri(li,()=>lista(figli[i],stirpe[i])):h('span',{class:'no'}),h('span',{},nome(i),h('small',{},(x.e?` ${x.e.k==='e'?'':x.e.t}`:'')+(n?` · ${num(n)} ${n===1?'discendente':'discendenti'}`:'')))));return li}
function gruppo(l){const li=h('li',{class:'stirpe'});li.append(h('div',{class:'r'},apri(li,()=>lista(l)),h('span',{},'Della stessa stirpe ',h('small',{},`· ${l.length}, padre non nominato`))));return li}
const tondo=(i,c='')=>nome(i,'tondo'+(P[i].n.length>13?' lungo':'')+c);
function dati(i){const x=P[i],m=sposi[i].filter(s=>P[s[0]].s);return h('div',{class:'dati'},x.e?h('p',{},h('b',{},x.e.t)):null,m.length?h('p',{},m.length>1?'Spose: ':'Sposa: ',m.slice(0,4).flatMap((s,k)=>[k?', ':'',nome(s[0])]),m.length>4?` e altre ${m.length-4}`:''):null,x.b?h('p',{},h('small',{},x.b)):null)}
function rami(i){const l=figli[i].filter(j=>!filo.has(j)),d=h('div',{class:'rami'});if(l.length||stirpe[i].length)d.append(lista(l,stirpe[i]));return d}
const nodo=(i,k)=>h('div',{class:'nodo'+(k===0?' primo':'')},dati(i),tondo(i),rami(i));
const epoca=(t,s)=>h('div',{class:'epoca'},h('h3',{},t),h('p',{},s));
const EP={0:['Prima età','da Adamo al diluvio'],10:['Seconda età','dal diluvio ad Abramo'],19:['Terza età','da Abramo a Davide']};
const L=$('linea');dav.forEach((i,k)=>{if(EP[k])L.append(epoca(...EP[k]));L.append(nodo(i,k))});
L.append(epoca('Quarta e quinta età','da Davide all\'esilio, e dall\'esilio a Cristo: due vie, secondo Matteo e secondo Luca'));
const lato=(i,re)=>h('div',{class:'nodo'},tondo(i,re?' re':''),h('div',{class:'lato'},dati(i),rami(i)));
const biv=h('div',{class:'bivio','data-v':'mt'},h('div',{class:'mt'},h('h3',{},'Secondo Matteo, per Salomone'),mt.map((i,k)=>lato(i,k<18))),h('div',{class:'lc'},h('h3',{},'Secondo Luca, per Natan'),lc.map(i=>lato(i))));
const sel=h('div',{class:'schede-v scelta',role:'group','aria-label':'Vangelo'},[['mt','Matteo'],['lc','Luca']].map(([v,t])=>h('button',{'aria-pressed':String(v==='mt'),onclick:e=>{biv.dataset.v=v;sel.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===e.currentTarget)))}},`Secondo ${t}`)));
const mar=P[gesu].m[0];L.append(sel,biv,h('div',{class:'fine'},tondo(mt.at(-1)),tondo(mar),h('div',{},tondo(gesu,' gesu')),h('p',{},'Matteo conta le generazioni da Abramo; Luca le risale fino ad Adamo, «figlio di Dio».')));

/* ---- età dei patriarchi ---- */
function vite(t){let nasce=0;const r=[];const nn=patr.map(a=>a);let prec=null;
 for(const a of nn){const g=a[1+2*t],tot=a[2+2*t];if(tot==null)continue;r.push([a[0],nasce,tot]);if(P[a[0]].n==='Noè'){r.dil=nasce+600;nasce+=502}else nasce+=g}
 return r}
function disegna(t){const v=vite(t),g=$('grafico'),fine=Math.ceil(Math.max(...v.map(a=>a[1]+a[2]))/100)*100,pc=x=>100*x/fine+'%';
 g.replaceChildren(h('div',{class:'asse'},Array.from({length:Math.floor(fine/500)+1},(_,k)=>h('i',{style:`left:${pc(k*500)}`},h('span',{},num(k*500)))),h('i',{class:'diluvio',style:`left:${pc(v.dil)}`},h('span',{},'Diluvio'))),
 ...v.map(([i,a,b])=>{const c=b/fine<.13;return h('div',{class:'vita'},nome(i),h('div',{class:'pista'},h('div',{class:'barra'+(c?' corta':'')+(c&&(a+b)/fine>.82?' sx':''),style:`left:${pc(a)};width:${pc(b)}`,title:`${P[i].n}: anni ${num(a)}–${num(a+b)}`},h('span',{},num(b)))))}));
 const m=v.find(a=>P[a[0]].n==='Matusalemme'),d=m[1]+m[2]-v.dil;
 $('nota-eta').textContent=`Il diluvio cade nell'anno ${num(v.dil)}. Matusalemme muore ${d===0?'proprio in quell\'anno':d>0?`${d} anni dopo, una difficoltà già nota agli antichi: altri manoscritti greci correggono il numero`:`${-d} anni prima`}. `+(t===1?'I Settanta aggiungono Cainam tra Arpacsad e Selach. ':'')+'Il calcolo prende alla lettera i settant\'anni di Terach alla nascita di Abramo (Gen 11,26).';
 document.querySelectorAll('.scelta [data-t]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.t===t)))}
document.querySelectorAll('.scelta [data-t]').forEach(b=>b.addEventListener('click',()=>disegna(+b.dataset.t)));disegna(0);
const pat=new Set(patr.map(a=>a[0]));
$('altre-eta').append(...[['m','Età alla morte'],['c','Re: età all\'inizio e anni di regno sommati'],['e','Età in un momento della vita']].flatMap(([k,t])=>[h('h4',{},t),...P.map((x,i)=>i).filter(i=>P[i].e?.k===k&&!pat.has(i)).sort((a,b)=>P[b].e.y-P[a].e.y).map(i=>h('div',{class:'et'},h('p',{},nome(i),' · ',P[i].e.t),h('p',{},h('small',{},[...P[i].e.x,P[i].e.v].join(' · ')))))]));

/* ---- fuori dall'albero ---- */
const radici=P.map((_,i)=>i).filter(i=>!risale(i)&&!su[i]&&unione(i)==null),fam=radici.filter(i=>conta(i)).sort((a,b)=>conta(b)-conta(a)),soli=radici.filter(i=>!conta(i));
$('intro-altri').textContent=`Di ${num(P.length-dentro.length-uniti.length)} persone la Bibbia non dice come discendano da Adamo. Alcune hanno una piccola famiglia, molte compaiono con il solo nome.`;
const ORD='Gen Es Lv Nm Dt Gs Gdc Rt 1Sam 2Sam 1Re 2Re 1Cr 2Cr Esd Ne Tb Gdt Est 1Mac 2Mac Gb Sal Pr Qo Ct Sap Sir Is Ger Lam Bar Ez Dn Os Gl Am Abd Gio Mi Na Ab Sof Ag Zc Ml Mt Mc Lc Gv At Rm 1Cor 2Cor Gal Ef Fil Col 1Ts 2Ts 1Tm 2Tm Tt Fm Eb Gc 1Pt 2Pt 1Gv 2Gv 3Gv Gd Ap'.split(' ');
const GR=[['Dalla Genesi al Deuteronomio',0,4],['Da Giosuè a Rut',5,7],['Samuele, Re e Cronache',8,13],['Esdra, Neemia, Tobia, Giuditta, Ester',14,18],['Maccabei',19,20],['Sapienza e Profeti',21,45],['Vangeli',46,49],['Atti, Lettere e Apocalisse',50,99]];
const lib=i=>ORD.indexOf((P[i].r||'').split(' ')[0]);
$('sciolti').append(h('details',{},h('summary',{},`Entrati nell'albero per un'unione (${uniti.length})`),h('div',{class:'nomi'},[...uniti].sort((x,y)=>P[x].n.localeCompare(P[y].n,'it')).map(i=>nome(i)))),h('details',{},h('summary',{},`Famiglie senza aggancio ad Adamo (${fam.length})`),h('div',{class:'rami'},h('ul',{class:'fam'},fam.map(ramo)))),...GR.map(([t,a,b])=>{const l=soli.filter(i=>lib(i)>=a&&lib(i)<=b).sort((x,y)=>P[x].n.localeCompare(P[y].n,'it'));return l.length?h('details',{},h('summary',{},`${t} (${l.length})`),h('div',{class:'nomi'},l.map(i=>nome(i)))):''}));

/* ---- rosone ---- */
const raggio=d=>d<22?d*10:d<42?220+(d-22)*24:700+(d-42)*7;
const nodi=[];{let ang=0;const ordine=i=>{const l=[...figli[i],...stirpe[i]].sort((a,b)=>conta(a)-conta(b)),m=l.findIndex(j=>linea.has(j));if(m>=0){const x=l.splice(m,1)[0],o=[];l.forEach((y,k)=>k%2?o.push(y):o.unshift(y));o.splice(Math.ceil(o.length/2),0,x);return o}return l};
 const posa=(i,d)=>{const l=ordine(i);let a;if(!l.length){a=ang;ang+=1}else{const s=l.map(j=>posa(j,d+1));a=linea.has(i)&&l.some(j=>linea.has(j))?s[l.findIndex(j=>linea.has(j))]:(s[0]+s.at(-1))/2}nodi[i]={a,d};return a};
 posa(0,0);const g0=nodi[gesu].a;dentro.forEach(i=>{const n=nodi[i];n.t=(n.a-g0)/ang*2*Math.PI-Math.PI/2;n.r=raggio(n.d);n.x=n.r*Math.cos(n.t);n.y=n.r*Math.sin(n.t)})}
const RM=Math.max(...dentro.map(i=>nodi[i].r));
const col=['#d9b98a','#b98a5a','#c9a36d','#a9774a'],trib=P.map(()=>0);tribu.forEach((t,k)=>{const f=i=>{trib[i]=k+1;[...figli[i],...stirpe[i]].forEach(f)};f(t)});
function rosa(cv,S){const w=cv.clientWidth,H=cv.clientHeight,dp=Math.min(devicePixelRatio||1,2);if(!w)return;if(cv.width!==Math.round(w*dp)||cv.height!==Math.round(H*dp)){cv.width=Math.round(w*dp);cv.height=Math.round(H*dp)}
 const c=cv.getContext('2d'),k=S.k,ox=S.x,oy=S.y;c.setTransform(dp,0,0,dp,0,0);c.clearRect(0,0,w,H);c.setTransform(dp*k,0,0,dp*k,dp*ox,dp*oy);
 c.lineWidth=.5/k;c.strokeStyle='#5a4a37';for(let d=1;d<=77;d+=4){const r=raggio(d);c.beginPath();c.arc(0,0,r,0,7);c.stroke()}
 const segm=(i)=>{const n=nodi[i],q=nodi[su[i][0]],rm=(n.r+q.r)/2;c.moveTo(q.x,q.y);c.bezierCurveTo(rm*Math.cos(q.t),rm*Math.sin(q.t),rm*Math.cos(n.t),rm*Math.sin(n.t),n.x,n.y)};
 for(let g=0;g<4;g++){c.beginPath();dentro.forEach(i=>{if(i&&!linea.has(i)&&trib[i]%4===g)segm(i)});c.strokeStyle=col[g];c.globalAlpha=.62;c.lineWidth=Math.max(.35,.7/k);c.stroke()}
 c.globalAlpha=1;c.beginPath();dentro.forEach(i=>{if(i&&linea.has(i))segm(i)});c.strokeStyle='#d8473a';c.lineWidth=Math.max(1.2,2.4/k);c.stroke();
 const pr=Math.max(.9,1.3/k);dentro.forEach(i=>{const n=nodi[i];c.beginPath();c.arc(n.x,n.y,linea.has(i)?pr*1.9:pr,0,7);c.fillStyle=linea.has(i)?'#ff8a75':col[trib[i]%4];c.fill()});
 /* nomi: solo dove c'è posto a questa scala */
 c.setTransform(dp,0,0,dp,0,0);c.textBaseline='middle';const righe=[],pieni=new Set,cel=15,occ=(x,y,W,a)=>{const n=Math.ceil(W/cel)+1,l=[];for(let s=0;s<n;s++)l.push(Math.round((x+Math.cos(a)*s*cel)/cel)+','+Math.round((y+Math.sin(a)*s*cel)/cel));if(l.some(z=>pieni.has(z)))return false;l.forEach(z=>pieni.add(z));return true};
 if(S.nomi)[...dentro].sort((a,b)=>(linea.has(b)-linea.has(a))||(P[b].b?1:0)-(P[a].b?1:0)||(P[b].c||0)-(P[a].c||0)||a-b).forEach(i=>{const n=nodi[i],x=n.x*k+ox,y=n.y*k+oy;if(x<-80||y<-30||x>w+80||y>H+30)return;const on=linea.has(i),fs=on?16:14;c.font=`${on?600:400} ${fs}px "EB Garamond",Georgia,serif`;const W=c.measureText(P[i].n).width+8;let a=on?0:n.t;const gira=!on&&Math.cos(a)<0;if(on){if(righe.some(z=>Math.abs(z-y)<17))return;righe.push(y)}if(!occ(x+8*Math.cos(a),y+8*Math.sin(a),W,a))return;
  c.save();c.translate(x,y);c.rotate(gira?a+Math.PI:a);c.textAlign=gira?'right':'left';c.lineWidth=3.5;c.strokeStyle='#1d1915';c.fillStyle=on?'#ffb3a3':'#f4eddc';c.strokeText(P[i].n,gira?-8:8,0);c.fillText(P[i].n,gira?-8:8,0);c.restore()});
 else{c.font='600 17px "EB Garamond",Georgia,serif';[[0,'Adamo'],[gesu,'Gesù'],[dav.at(-1),'Davide'],[dav[19],'Abramo']].forEach(([i,t])=>{const n=nodi[i],x=n.x*k+ox+9,y=n.y*k+oy;c.lineWidth=5;c.strokeStyle='#1d1915';c.strokeText(t,x,y);c.fillStyle='#fbf7ec';c.fillText(t,x,y)})}}
const intero=cv=>{const w=cv.clientWidth,H=cv.clientHeight,k=Math.min(w,H)/2/(RM+22);return{k,x:w/2,y:H/2,nomi:false}};
const piccola=()=>rosa($('rosa'),intero($('rosa')));const oss=new ResizeObserver(piccola);oss.observe($('rosa'));document.fonts?.ready.then(piccola);
const G=$('rosa2');let S={k:1,x:0,y:0,nomi:true},att=0;const ridi=()=>{if(!att)att=requestAnimationFrame(()=>{att=0;rosa(G,S)})};
const pieno=()=>{S={...intero(G),nomi:true};ridi()},zoom=(f,x=G.clientWidth/2,y=G.clientHeight/2)=>{const k=Math.min(40,Math.max(.12,S.k*f));f=k/S.k;S.x=x-(x-S.x)*f;S.y=y-(y-S.y)*f;S.k=k;ridi()};
const apriR=()=>{$('grande').showModal();pieno()};$('apri-rosone').addEventListener('click',apriR);$('rosa').addEventListener('click',apriR);
$('zp').addEventListener('click',()=>zoom(1.7));$('zm').addEventListener('click',()=>zoom(1/1.7));$('z0').addEventListener('click',pieno);
G.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0016),e.offsetX,e.offsetY)},{passive:false});
const dita=new Map;let mosso=0;G.addEventListener('pointerdown',e=>{G.setPointerCapture(e.pointerId);if(!dita.size)mosso=0;dita.set(e.pointerId,[e.offsetX,e.offsetY])});
G.addEventListener('pointermove',e=>{const q=dita.get(e.pointerId);if(!q)return;const n=[e.offsetX,e.offsetY];if(dita.size===1){S.x+=n[0]-q[0];S.y+=n[1]-q[1];ridi()}else{const o=[...dita].find(([k])=>k!==e.pointerId)[1],d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);zoom(d(n,o)/Math.max(1,d(q,o)),(n[0]+o[0])/2,(n[1]+o[1])/2);mosso=99}mosso+=Math.hypot(n[0]-q[0],n[1]-q[1]);dita.set(e.pointerId,n)});
const su_=e=>{const solo=dita.size===1;dita.delete(e.pointerId);if(e.type==='pointerup'&&solo&&mosso<7){let m=22,t=-1;dentro.forEach(i=>{const n=nodi[i],d=Math.hypot(n.x*S.k+S.x-e.offsetX,n.y*S.k+S.y-e.offsetY);if(d<m){m=d;t=i}});if(t>=0)scheda(t)}};G.addEventListener('pointerup',su_);G.addEventListener('pointercancel',su_);
const oss2=new ResizeObserver(()=>{if($('grande').open)ridi()});oss2.observe(G);
}
