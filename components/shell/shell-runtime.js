/* a54 2Raw-style shell runtime: dock, drawers, reader, stock player, live mode.
   Runs once in the browser on top of the markup in markup.ts. Plain JS on purpose (ported from the test build). */
/* eslint-disable */
export function initShell(A){

const $=id=>document.getElementById(id);
const de=document.documentElement;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LOGO_W=new Image();LOGO_W.src='/a54-logo-white.png';
const FONT=getComputedStyle(document.body).fontFamily||'sans-serif';
const F=A.fmt;
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let toastT;function toast(t,s){const el=$('toast');el.innerHTML='<b>'+esc(t)+'</b>'+(s?'<span>'+esc(s)+'</span>':'');el.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('on'),2600)}

/* ---------- Africa outline (shared with the map tool) ---------- */
const MAIN=[[-5.9,35.8],[-2,35.1],[1,36.5],[3,36.8],[8.6,36.9],[10.3,37.3],[11.1,36.8],[10.6,35.8],[10.1,33.9],[11.5,33.1],[13.2,32.9],[15.3,32.3],[18,30.8],[19.6,30.5],[20.1,32.1],[21.7,32.9],[23.1,32.6],[25.1,31.6],[29.9,31.2],[32.3,31.3],[34.2,31.3],[34.9,29.5],[34.3,27.9],[32.6,29.9],[33.6,27.2],[35.5,24],[37.2,21],[37.4,18.9],[38.5,18],[39.7,15.6],[41.7,13.4],[43.3,12.5],[43.2,11.6],[44.5,10.4],[47,11.1],[49,11.3],[51.2,11.8],[51.1,10.4],[50.8,8.5],[49.8,6.5],[47.9,4.5],[46,2.2],[43.5,0],[41.6,-1.7],[40.1,-3.3],[39.7,-4.1],[39.2,-6.8],[39.6,-10],[40.5,-11],[40.6,-14.5],[39.1,-17],[36.2,-18.8],[34.8,-19.8],[35.5,-22.1],[35.5,-24],[32.6,-25.9],[32.9,-26.8],[32.4,-28.7],[31,-29.9],[28,-32.9],[25.6,-34],[22.1,-34.1],[20,-34.8],[18.4,-34.3],[18.1,-32.9],[16.5,-28.6],[15.2,-27],[14.5,-22.9],[13.2,-20],[11.8,-17.3],[12.2,-14],[13.5,-11],[13.2,-8.8],[12.3,-6.1],[11.8,-4.8],[9.6,-2.3],[9.3,.4],[9.7,4],[8.5,4.5],[6.1,4.3],[4.3,6.4],[1.2,6.1],[-1,5.1],[-2.2,4.8],[-4,5.2],[-7.5,4.4],[-9.3,5.4],[-11.4,6.9],[-13.2,8.4],[-14.7,10.6],[-16.7,12.3],[-17.5,14.7],[-16.5,16.2],[-16,18.5],[-17.1,21],[-15.9,23.7],[-14.5,26],[-13.2,27.7],[-11.5,28.3],[-9.8,30.4],[-9.6,32.5],[-7.6,33.6],[-6.8,34],[-5.9,35.8]];
const MADA=[[49.3,-12],[50.4,-15.5],[49.6,-17.5],[47.5,-24.9],[45.2,-25.5],[43.7,-23.5],[44.4,-20],[44.2,-16.5],[46.4,-15.8],[48.3,-13.6]];
const SITES={JSE:[28.05,-26.2],NGX:[3.4,6.45],NSE:[36.8,-1.29],GSE:[-.2,5.6],BRVM:[-4,5.35],EGX:[31.24,30.04],CSE:[-7.6,33.57],ZSE:[31.05,-17.83],VFEX:[25.84,-17.93],BSE:[25.9,-24.65],LuSE:[28.3,-15.4],DSE:[39.28,-6.8],USE:[32.58,.35],SEM:[57.5,-20.16],RSE:[30.06,-1.95]};
const px=lo=>(lo+20)*10,py=la=>(38-la)*10;
const pth=pts=>'M'+pts.map(([a,b])=>px(a).toFixed(1)+','+py(b).toFixed(1)).join('L')+'Z';

/* ---------- generated art (no photos) ---------- */
const HUES={Banking:'#3b82f6',Telecoms:'#a855f7',Mining:'#d4a017',Agriculture:'#22a55e',Energy:'#f97316','Consumer Goods':'#ec4899','Market Wrap':'var(--A)',Commodities:'#d4a017','Policy & Macro':'#3b82f6','Cross-Border Guide':'#14b8a6','Company News':'#a855f7',Features:'#ec4899','Investor Series':'#d4a017'};
let artN=0;
function art(o){
  const id='g'+(++artN),hue=o.hue||'var(--A)',W=400,H=o.h||500,s=o.series||[];
  let chart='';
  if(s.length>1){const mn=Math.min(...s),mx=Math.max(...s),r=mx-mn||1,top=H*.42,bot=H*.86;
    const p=s.map((v,i)=>[(i/(s.length-1))*W,bot-(v-mn)/r*(bot-top)]);
    const line=p.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ');
    chart='<polygon points="0,'+H+' '+line+' '+W+','+H+'" fill="url(#'+id+'a)"/><polyline points="'+line+'" fill="none" stroke="'+(o.lc||'#fff')+'" stroke-opacity=".9" stroke-width="3" stroke-linejoin="round"/><circle cx="'+p[p.length-1][0]+'" cy="'+p[p.length-1][1]+'" r="6" fill="#fff"/>';}
  const grid=Array.from({length:6},(_,i)=>'<line x1="0" x2="'+W+'" y1="'+(H*(i+1)/7)+'" y2="'+(H*(i+1)/7)+'" stroke="#fff" stroke-opacity=".06"/>').join('');
  const big=o.big?'<text x="22" y="'+(o.bigY||H*.3)+'" style="font-family:var(--font-sans),sans-serif" font-weight="800" font-size="'+(o.bigS||96)+'" fill="#fff" fill-opacity=".16" letter-spacing="-3">'+esc(o.big)+'</text>':'';
  const map=o.map?'<g transform="translate('+(W*.18)+','+(H*.06)+') scale('+(W*.64/860)+')" opacity=".5"><path d="'+pth(MAIN)+'" fill="#fff" fill-opacity=".08" stroke="#fff" stroke-opacity=".5" stroke-width="5"/><path d="'+pth(MADA)+'" fill="#fff" fill-opacity=".08" stroke="#fff" stroke-opacity=".5" stroke-width="5"/>'+Object.values(SITES).map(([a,b])=>'<circle cx="'+px(a)+'" cy="'+py(b)+'" r="16" fill="#fff"/>').join('')+'</g>':'';
  const emo=o.emoji?'<text x="'+(W-24)+'" y="'+(o.emoY||70)+'" text-anchor="end" font-size="'+(o.emoS||46)+'">'+esc(o.emoji)+'</text>':'';
  return '<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:'+hue+'"/><stop offset="1" style="stop-color:#0b0806"/></linearGradient><radialGradient id="'+id+'r" cx=".85" cy=".1" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><linearGradient id="'+id+'a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect width="'+W+'" height="'+H+'" fill="url(#'+id+')"/><rect width="'+W+'" height="'+H+'" fill="url(#'+id+'r)"/>'+grid+map+big+chart+emo+'</svg>';
}

/* ---------- state ---------- */
let D={ex:[],stocks:[],com:[],fx:[],fxT:{},arts:[]};
const exBy=()=>new Map(D.ex.map(e=>[e.code,e]));
const stockKey=s=>s.exchangeCode+':'+s.ticker;
const findStock=k=>D.stocks.find(s=>stockKey(s)===k||s.ticker===k);
const flagOf=slug=>A.COUNTRY_BY_SLUG.get(slug)?.flag||'';
const usd=(v,c)=>v/((D.fxT[c]||{perUsd:1}).perUsd||1);
const pct=v=>F.fmtPct(v);
const tone=v=>v>0?'up':v<0?'dn':'';
/* green (rising) values get a radiating beacon on their arrow */
function beaconize(){
  document.querySelectorAll('#a54shell .up:not([data-bcn]),#a54shell .bdg.isup:not([data-bcn])').forEach(el=>{
    el.dataset.bcn='1';
    if(el.classList.contains('bdg')){el.classList.add('bcnbox');return}
    if(!/^(SPAN|SMALL|EM|B|I)$/.test(el.tagName)||el.children.length||el.querySelector('.bcn'))return;
    const t=el.textContent.replace(/^\s*▲\s*/,'');
    el.textContent=t;const i=document.createElement('i');i.className='bcn';i.setAttribute('aria-hidden','true');i.textContent='▲';el.prepend(i);
  });
}
{let q=0;new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;beaconize()})}).observe(document.getElementById('a54shell')||document.body,{childList:true,subtree:true,characterData:true})}
const series=(key,last,chg,n=30)=>A.walkSeries(key,last,chg,n,.014);

async function loadData(){
  const [m,arts]=await Promise.all([A.loadMarket(),A.listArticles({status:'PUBLISHED'})]);
  const ex=m.exchanges,stocks=m.stocks,com=m.commodities,fx=m.fx;
  D={ex,stocks,com,fx,fxT:A.toFxTable(fx),arts};
}

/* ---------- theme ---------- */
const ACC=[['copper','#F07A34'],['emerald','#1EBE82'],['gold','#DEA828'],['ocean','#348CFA'],['rose','#EC5478'],['violet','#8C64FA'],['kente','linear-gradient(135deg,#D43C28 50%,#F6BE28 50%)']];
function theme(){return store.get('a54-theme',{mode:'dark',accent:'copper',base:'espresso'})}
function applyTheme(t){setTimeout(()=>{try{paintNight()}catch(e){}},0);de.dataset.accent=t.accent||'copper';de.dataset.base=t.base||'espresso';de.classList.toggle('light',t.mode==='light');store.set('a54-theme',t);paintTheme();try{window.dispatchEvent(new CustomEvent('a54-theme',{detail:t}))}catch(e){}
  /* re-render art so gradients pick up the new accent in Safari */ }
function paintTheme(){const t=theme();$('tpAcc').innerHTML=ACC.map(([id,c])=>'<button data-a="'+id+'" aria-label="'+id+'" aria-pressed="'+(t.accent===id)+'" style="background:'+c+'"></button>').join('');
  $('tpMode').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String((t.mode||'dark')===b.dataset.m)));
  $('tpBase').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String((t.base||'espresso')===b.dataset.b)));}
$('tpAcc').onclick=e=>{const b=e.target.closest('button');if(b)applyTheme({...theme(),accent:b.dataset.a})};
$('tpMode').onclick=e=>{const b=e.target.closest('button');if(b)applyTheme({...theme(),mode:b.dataset.m})};
$('tpBase').onclick=e=>{const b=e.target.closest('button');if(b)applyTheme({...theme(),base:b.dataset.b,mode:'dark'})};
const openPal=()=>{paintTheme();$('tpop').hidden=!$('tpop').hidden};
$('dkPal').onclick=openPal;$('youPal').onclick=openPal;$('tpX').onclick=()=>$('tpop').hidden=true;

/* ---------- intro ---------- */
function intro(){
  const m=$('introMap');
  m.innerHTML='<path class="land" d="'+pth(MAIN)+'"/><path class="land2" d="'+pth(MADA)+'"/>'+Object.entries(SITES).map(([c,[a,b]],i)=>'<circle class="pr" cx="'+px(a)+'" cy="'+py(b)+'" r="6" style="animation-delay:'+(1.8+i*.12)+'s"/><circle class="pt" cx="'+px(a)+'" cy="'+py(b)+'" r="7" style="animation-delay:'+(1.2+i*.08)+'s"/>').join('');
  let t0=performance.now();const dur=3600;
  const step=now=>{const p=Math.min(1,(now-t0)/dur);$('introProg').style.width=(p*100)+'%';if(p<1)requestAnimationFrame(step);else $('intro').classList.add('ready')};
  requestAnimationFrame(step);
  if(de.classList.contains('nointro')){$('intro').hidden=true;route();maybeTour(1400);return}
  const go=()=>{try{sessionStorage.setItem('a54-intro','1')}catch(e){}$('intro').classList.add('gone');setTimeout(()=>$('intro').hidden=true,900);route();maybeTour(1000)};
  $('enterBtn').onclick=go;
  document.addEventListener('keydown',function k(e){if(e.key==='Enter'&&!$('intro').hidden&&!$('intro').classList.contains('gone')){go();document.removeEventListener('keydown',k)}});
}

/* ---------- home ---------- */
let slides=[],si=0,slideT;
function buildSlides(){
  const g=[...D.stocks].sort((a,b)=>b.change24h-a.change24h)[0];
  const c=[...D.com].sort((a,b)=>Math.abs(b.change24h)-Math.abs(a.change24h))[0];
  const cap=D.ex.reduce((s,e)=>s+e.marketCapUsdBn,0),wy=D.ex.reduce((s,e)=>s+e.ytdUsd*e.marketCapUsdBn,0)/cap;
  computeIndex();
  slides=[
    ...(IDX?[{idx:true,k:'a54 Index',t:'a54 Index',p:'',hue:'var(--A)',art:{series:IDX.hist},btn:['See the top 5','index']}]:[]),
    {k:'Market pulse',t:'African markets are '+(wy>=0?'up ':'down ')+F.fmtNumber(Math.abs(wy),1)+'% this year in dollars',p:D.ex.filter(e=>e.change24h>0).length+' of '+D.ex.length+' exchanges higher today · combined cap $'+(cap/1000).toFixed(2)+'tn',hue:'var(--A)',art:{series:series('a54-composite',1000*(1+wy/100),wy*1.1,60),map:true},btn:['Open exchange map','tool:map']},
    ...D.arts.slice(0,3).map(a=>({k:a.category,t:a.headline,p:a.dek,hue:HUES[a.category],img:a.coverImage,feat:a.featured,art:{series:series(a.id,100,8),emoji:a.countryTags.slice(0,3).map(flagOf).join(' ')},btn:['Read story','story:'+a.slug]})),
    {k:'Top gainer',t:g.name+' '+(g.change24h>=0?'jumps ':'slips ')+F.fmtNumber(Math.abs(g.change24h))+'%',p:g.exchangeCode+' · '+g.sector+' · '+g.currency+' '+F.fmtPrice(g.price),hue:HUES[g.sector],art:{series:series(g.ticker,g.price,g.ytd),big:g.ticker},btn:['View stock','stock:'+stockKey(g)]},
    {k:'Commodities',t:c.name+' '+(c.change24h>=0?'rises ':'falls ')+F.fmtNumber(Math.abs(c.change24h))+'% to '+F.fmtPrice(c.price),p:c.note,hue:'#d4a017',art:{series:c.history,big:c.symbol},btn:['Commodity board','tool:commodities']},
  ];
}
const imgTag=(src,h)=>'<img src="'+esc(src)+'" alt="" style="display:block;width:100%;height:100%;min-height:'+h+'px;object-fit:cover">';
function renderHome(){
  buildSlides();
  const fi=slides.findIndex(x=>x.feat);if(fi>0)slides.splice(slides[0]&&slides[0].idx?1:0,0,...slides.splice(fi,1));
  $('dkSlides').innerHTML=slides.map((s,i)=>(s.idx?'<div class="dks idx'+(i===si?' on':'')+'"><div class="bg">'+art({hue:s.hue,h:560,series:IDX.hist})+'</div><div class="poster ixp"><div class="ixph"><span>a54 Index · 30 days</span><b class="'+(IDX.m30>=0?'cu':'cd')+'">'+idxArrow(IDX.m30)+' '+F.fmtNumber(Math.abs(IDX.m30),2)+'%</b></div>'+idxSpark(460,170,'ixsp')+'<ul class="ixcons">'+idxCons()+'</ul></div></div>':'<div class="dks'+(i===si?' on':'')+'"><div class="bg">'+(s.img?imgTag(s.img,560):art({hue:s.hue,h:560,...s.art,big:s.art.big}))+'</div><div class="poster">'+(s.img?imgTag(s.img,300):art({hue:s.hue,h:300,series:s.art.series,big:s.art.big,bigS:70,bigY:90,emoji:s.art.emoji}))+'</div></div>')).join('');
  $('dkPips').innerHTML=slides.map((s,i)=>'<button type="button" aria-label="Slide '+(i+1)+'" aria-current="'+(i===si)+'"></button>').join('');
  showSlide(si);
  $('dkNews').innerHTML=D.arts.slice(0,4).map(a=>'<button class="dkcard" data-go="story:'+esc(a.slug)+'"><span class="im">'+art({hue:HUES[a.category],h:250,series:series(a.id,100,6),emoji:a.countryTags.slice(0,3).map(flagOf).join(' '),emoS:34,emoY:50})+'<span class="tagc">'+esc(a.category)+'</span></span><b>'+esc(a.headline)+'</b><small>'+a.readingMinutes+' min read</small></button>').join('');
  $('dkEx').innerHTML=[...D.ex].sort((a,b)=>b.marketCapUsdBn-a.marketCapUsdBn).slice(0,6).map(e=>'<button class="dkcard" data-go="ex:'+e.code+'"><span class="im">'+art({hue:exHue(e.code),h:400,series:series(e.code,e.indexValue,e.ytdLocal),big:e.code,bigS:84,bigY:120,emoji:flagOf(e.countrySlug)})+'<span class="chg '+tone(e.change24h)+'">'+pct(e.change24h)+'</span><span class="pl"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span></span><b>'+esc(e.indexName)+'</b><small>'+esc(e.name)+'</small></button>').join('');
  const mv=[...D.stocks].sort((a,b)=>Math.abs(b.change24h)-Math.abs(a.change24h)).slice(0,5);
  $('dkMov').innerHTML=mv.map(s=>'<button class="dkcard" data-go="stock:'+stockKey(s)+'"><span class="im">'+art({hue:HUES[s.sector],h:711,series:series(s.ticker,s.price,s.ytd),big:s.ticker,bigS:80,bigY:150})+'<span class="tagc">'+esc(s.exchangeCode)+'</span><span class="chg '+tone(s.change24h)+'">'+pct(s.change24h)+'</span><span class="pl"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span></span><b>'+esc(s.name)+'</b><small>'+esc(s.currency)+' '+F.fmtPrice(s.price)+'</small></button>').join('');
  renderPhoneHome();
}
function showSlide(i){
  si=(i+slides.length)%slides.length;const s=slides[si];
  [...$('dkSlides').children].forEach((el,j)=>el.classList.toggle('on',j===si));
  [...$('dkPips').children].forEach((el,j)=>el.setAttribute('aria-current',String(j===si)));
  $('dkHtx').classList.toggle('ix',!!s.idx);
  if(s.idx&&IDX){$('dkHtx').innerHTML='<span class="k">a54 Index · Top 5 African stocks</span><div class="ixbig"><b class="ixlvl" data-to="'+IDX.level.toFixed(2)+'">'+idxNum(IDX.level)+'</b><span class="ixchg '+(IDX.day>=0?'cu':'cd')+'">'+idxArrow(IDX.day)+' '+F.fmtNumber(Math.abs(IDX.points),2)+' pts<br>'+(IDX.day>=0?'+':'−')+F.fmtNumber(Math.abs(IDX.day),2)+'% today</span></div><div class="ixstats">'+idxStats()+'</div><div class="dkbtns"><button class="dkbtn main" data-go="index"><svg viewBox="0 0 24 24"><path d="M3 17l5-6 4 3 4-7 5 5"/></svg>See the top 5 on one chart</button><button class="dkbtn" data-go="markets">All markets</button></div><p class="ixnote">Largest 5 companies by market value across the '+D.ex.length+' exchanges a54 follows · weighted by size · 1,000 points on 1 January</p>';idxCount($('dkHtx'))}else
  $('dkHtx').innerHTML='<span class="k">'+esc(s.k)+'</span><h1>'+esc(s.t)+'</h1><p>'+esc(s.p)+'</p><div class="dkbtns"><button class="dkbtn main" data-go="'+esc(s.btn[1])+'"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>'+esc(s.btn[0])+'</button><button class="dkbtn" data-go="news">All news</button></div>';
  $('dkHtx').style.animation='none';void $('dkHtx').offsetWidth;$('dkHtx').style.animation='';
  clearTimeout(slideT);if(!$('dkHero').classList.contains('paused'))slideT=setTimeout(()=>showSlide(si+1),7000);
}
$('dkPrev').onclick=()=>showSlide(si-1);$('dkNext').onclick=()=>showSlide(si+1);
$('dkPips').onclick=e=>{const b=e.target.closest('button');if(b)showSlide([...$('dkPips').children].indexOf(b))};
$('dkHero').onmouseenter=()=>{$('dkHero').classList.add('paused');clearTimeout(slideT)};
$('dkHero').onmouseleave=()=>{$('dkHero').classList.remove('paused');showSlide(si)};
/* phone home: fading headline slideshow + stock and news tickers */
let phi=0,phT,hlList=[];
function hlShow(i){
  if(!hlList.length)return;phi=(i+hlList.length)%hlList.length;
  [...$('hlSlides').children].forEach((el,j)=>{el.classList.toggle('on',j===phi);el.setAttribute('aria-hidden',String(j!==phi));el.tabIndex=j===phi?0:-1});
  [...$('hlDots').children].forEach((el,j)=>el.setAttribute('aria-current',String(j===phi)));
  $('count').textContent=String(phi+1).padStart(2,'0')+' / '+String(hlList.length).padStart(2,'0');
  const cur=$('hlSlides').children[phi];if(cur&&cur.classList.contains('idx'))idxCount(cur);
  clearInterval(phT);phT=setInterval(()=>hlShow(phi+1),6500);
}
function renderPhoneHome(){
  computeIndex();
  hlList=(IDX?[{idx:true}]:[]).concat(D.arts.slice(0,6));
  $('hlSlides').innerHTML=hlList.map(a=>a.idx?'<article class="hls idx" data-go="index" role="button" aria-label="a54 Index, '+esc(idxNum(IDX.level))+' points, '+esc(pct(IDX.day))+' today"><div class="hlbg">'+idxSpark(480,360,'ixbgsp')+'</div><div class="hltx"><span class="hlk">a54 Index · Top 5 African stocks</span><b class="ixlvl" data-to="'+IDX.level.toFixed(2)+'">'+idxNum(IDX.level)+'</b><span class="ixchg '+(IDX.day>=0?'cu':'cd')+'">'+idxArrow(IDX.day)+' '+F.fmtNumber(Math.abs(IDX.points),2)+' pts · '+(IDX.day>=0?'+':'−')+F.fmtNumber(Math.abs(IDX.day),2)+'% today</span><div class="ixstats">'+idxStats(true)+'</div><ul class="ixcons">'+idxCons()+'</ul><span class="hlgo">See the top 5 on one chart <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></div></article>':'<article class="hls" data-go="story:'+esc(a.slug)+'" role="button" aria-label="'+esc(a.headline)+'"><div class="hlbg">'+newsArt(a,520)+'</div><div class="hltx"><span class="hlk">'+esc(a.category)+(a.featured?' · Featured':'')+'</span><h2>'+esc(a.headline)+'</h2><p>'+esc(a.dek)+'</p><span class="hlgo">Read story <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></div></article>').join('')||'<p class="empty">No stories yet.</p>';
  $('hlDots').innerHTML=hlList.map((a,i)=>'<button type="button" aria-label="Headline '+(i+1)+'"></button>').join('');
  hlShow(Math.min(phi,hlList.length-1));
  renderTickers();
  renderTick();
}
function renderTick(){$('tick').innerHTML=[...D.ex].sort((a,b)=>b.marketCapUsdBn-a.marketCapUsdBn).slice(0,6).map(e=>'<span>'+e.code+' <em class="'+tone(e.change24h)+'" style="font-style:normal">'+pct(e.change24h)+'</em></span>').join('')}
$('hlDots').onclick=e=>{const b=e.target.closest('button');if(b)hlShow([...$('hlDots').children].indexOf(b))};
{let x0=null;$('hlSlides').addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});$('hlSlides').addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>40){hlShow(phi+(dx<0?1:-1))}},{passive:true})}
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList?.contains('hls'))go(e.target.dataset.go)});
/* marquee tickers: content doubled so the loop is seamless; speed in px per second */
function marquee(id,html,speed){const el=$(id);el.innerHTML='<div class="tkrrun">'+html+'</div><div class="tkrrun" aria-hidden="true">'+html+'</div>';
  requestAnimationFrame(()=>{const w=el.firstElementChild.scrollWidth||1000;el.style.setProperty('--dur',Math.max(20,w/speed)+'s')})}
function renderTickers(){
  const st=[...D.stocks].sort((a,b)=>(b.marketCapUsdM||0)-(a.marketCapUsdM||0)).slice(0,40);
  marquee('tkTopIn',st.map(s=>'<button type="button" class="tki" data-go="stock:'+esc(stockKey(s))+'"><b>'+esc(s.ticker)+'</b><span>'+F.fmtPrice(s.price)+'</span><em class="'+tone(s.change24h)+'">'+(s.change24h>0?'▲':s.change24h<0?'▼':'•')+' '+pct(s.change24h)+'</em></button>').join(''),40);
  const ar=D.arts.slice(0,12);
  marquee('tkBotIn',ar.map(a=>'<button type="button" class="tki tkn" data-go="story:'+esc(a.slug)+'"><em>'+esc(a.category)+'</em><span>'+esc(a.headline)+'</span></button>').join('')||'<span class="tki">a54 newsroom · stories coming soon</span>',55);
}
const exHue=c=>['#e0782f','#22a55e','#3b82f6','#d4a017','#a855f7','#ec4899','#14b8a6','#ef4444','#f97316','#6366f1','#84cc16','#06b6d4','#e11d48','#0ea5e9','#eab308'][Object.keys(SITES).indexOf(c)%15];

/* ---------- live mode (logo button) ---------- */
let live=false,livePaused=false,liveT,liveI=0;
function setLive(on){
  live=on;livePaused=false;de.classList.toggle('playing',on);
  ['logoBtn','dockLogo','fabLogo'].forEach(id=>$(id)&&$(id).setAttribute('aria-pressed',String(on)));
  document.querySelectorAll('.lvIco,#pIcon').forEach(s=>s.innerHTML=on?'<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>':'<path d="M8 5v14l11-7z"/>');
  $('dkLiveT').textContent=on?'Live prices on':'Go live';$('dkPlayT').textContent=on?'Live':'Go live';
  $('mini').classList.toggle('on',on);clearInterval(liveT);
  if(on){liveTick();liveT=setInterval(liveTick,3000);toast('Live prices on','Index levels and stock prices update every few seconds')}
  else $('dkLiveS').textContent='Stream market prices';
}
async function liveTick(){
  if(livePaused)return;
  const jit=v=>v*(1+(Math.random()-.5)*.0012);
  D.ex=D.ex.map(e=>{const nv=jit(e.indexValue),prev=e.indexValue/(1+e.change24h/100);return {...e,indexValue:nv,change24h:(nv/prev-1)*100}});
  D.stocks=D.stocks.map(s=>{const nv=jit(s.price),prev=s.price/(1+s.change24h/100);return {...s,price:nv,change24h:(nv/prev-1)*100}});
  const e=D.ex[liveI++%D.ex.length];
  $('miniIc').textContent=e.code;$('miniT').innerHTML=esc(e.indexName)+' '+F.fmtNumber(e.indexValue)+'<span class="eq"><i></i><i></i><i></i></span>';
  $('miniS').innerHTML='<span class="'+tone(e.change24h)+'">'+pct(e.change24h)+'</span> today · '+esc(e.name)+' · '+e.status;
  $('dkLiveS').textContent=e.code+' '+pct(e.change24h);
  renderTick();
  if(de.classList.contains('podsopen')&&curEx)renderPgCar(curEx,true);
}
['logoBtn','dockLogo','fabLogo','dkLive','dkPlay'].forEach(id=>{if($(id))$(id).onclick=()=>setLive(!live)});
$('miniPlay').onclick=()=>{livePaused=!livePaused;$('miniIcon').innerHTML=livePaused?'<path d="M8 5v14l11-7z"/>':'<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>';$('miniPlay').setAttribute('aria-label',livePaused?'Resume live prices':'Pause live prices')};
$('miniX').onclick=()=>setLive(false);
$('miniOpen').onclick=()=>go('markets');

/* ---------- navigation ---------- */
const VIEWS={home:'',news:'newsopen',markets:'podsopen',library:'libopen',you:'open',admin:'adminopen',fx:'fxopen',brokers:'brkopen'};
function closeAll(){Object.values(VIEWS).forEach(c=>c&&de.classList.remove(c));['news','lib','drawer','adm','fxd','brk'].forEach(id=>{$(id).setAttribute('aria-hidden','true')});$('pods').setAttribute('aria-hidden','true');$('pods').inert=true}
function setView(v){
  closeAll();if(VIEWS[v])de.classList.add(VIEWS[v]);
  if(v==='news')$('news').setAttribute('aria-hidden','false');
  if(v==='library'){$('lib').setAttribute('aria-hidden','false');loadVideos()}
  if(v==='you'){$('drawer').setAttribute('aria-hidden','false');renderYou()}
  if(v==='admin'){$('adm').setAttribute('aria-hidden','false');renderAdmin()}
  if(v==='fx'){$('fxd').setAttribute('aria-hidden','false');renderFx()}
  if(v==='brokers'){$('brk').setAttribute('aria-hidden','false');renderBrk(true)}
  if(v==='markets'){$('pods').setAttribute('aria-hidden','false');$('pods').inert=false;showPgHome()}
  document.querySelectorAll('.tab[data-v]').forEach(t=>t.setAttribute('aria-current',t.dataset.v===v?'page':'false'));
  view=v;
}
let view='home';
function setHash(h){try{history.replaceState(history.state,'',h?'#'+h:location.pathname+location.search)}catch(e){}}
function go(target){
  if(!target)return;
  const [k,...r]=target.split(':');const v=r.join(':');
  if(k==='brokers'){brkEx=v||'all';brkType='all';$('brkQ').value=''}
  if(k in VIEWS){closeOverlays();if(k==='home'&&location.pathname!=='/'){closeAll();A.navigate('/');return}if(k!=='home'&&view==='page'){/* drawer over the current page */}setView(k);setHash(k==='home'?'':k);if(k==='news')refreshArts();return}
  if(k==='index')return openIndex();
  if(k==='story')return openStory(v);
  if(k==='stock')return openStock(v);
  if(k==='ex'){closeOverlays();setView('markets');setHash('markets');return openEx(v)}
  if(k==='tool')return openTool(v);
  if(k==='country')return openTool('country',v);
}
document.addEventListener('click',e=>{const el=e.target.closest('[data-go]');if(el&&!el.closest('#pageFrame')){e.preventDefault();go(el.dataset.go)}
  const a=e.target.closest('a[href^="#"]');if(a&&!a.closest('#pageFrame')){e.preventDefault();const h=a.getAttribute('href').slice(1);go(h.startsWith('tool-')?'tool:'+h.slice(5):h)}});
document.querySelectorAll('.tab[data-v]').forEach(t=>t.onclick=()=>go(t.dataset.v));
$('scrim').onclick=()=>{if(view==='page'||location.pathname!=='/'){closeAll();document.querySelectorAll('.tab[data-v]').forEach(t=>t.setAttribute('aria-current','false'));view='page';setHash('');}else go('home')};
$('closeN').onclick=$('closeL').onclick=$('closeD').onclick=$('closeA').onclick=$('closeF').onclick=$('closeB').onclick=()=>$('scrim').onclick();
$('dkAcct').onclick=()=>go('you');
/* ---------- glassy sidebar ---------- */
const wideNav=()=>matchMedia('(min-width:1024px)').matches&&de.classList.contains('dk');
function setNav(on,remember){de.classList.toggle('navx',on);$('dkPin').setAttribute('aria-expanded',String(on));$('dkPin').setAttribute('aria-label',on?'Collapse menu':'Expand menu');$('dkPinT').textContent=on?'Collapse menu':'Expand menu';if(remember&&wideNav())store.set('a54-navx',on);hideTip()}
$('dkPin').onclick=()=>setNav(!de.classList.contains('navx'),true);
$('gScrim').onclick=()=>setNav(false,true);
if(wideNav()&&store.get('a54-navx',false))setNav(true);
/* phones: close the expanded menu after choosing something */
$('gsb').addEventListener('click',e=>{if(!wideNav()&&e.target.closest('.tab[data-v],[data-go],#dkAcct,#dkPal'))setTimeout(()=>setNav(false),60)});
/* tools group */
$('gToolsBtn').onclick=()=>{if(!de.classList.contains('navx')){setNav(true,true);$('gTools').classList.add('open');$('gToolsBtn').setAttribute('aria-expanded','true');return}const o=$('gTools').classList.toggle('open');$('gToolsBtn').setAttribute('aria-expanded',String(o))};
/* search */
function navSearch(q){go('library');setTimeout(()=>{const i=$('pq');if(!i)return;i.value=q;i.dispatchEvent(new Event('input',{bubbles:true}));if(!q)i.focus()},280)}
$('gsBtn').onclick=e=>{e.preventDefault();if(!de.classList.contains('navx')){setNav(true,true);setTimeout(()=>$('gsQ').focus(),200)}else navSearch($('gsQ').value.trim())};
$('gsQ').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();navSearch($('gsQ').value.trim());if(!wideNav())setNav(false)}});
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setNav(true,true);setTimeout(()=>$('gsQ').focus(),150)}});
/* night mode */
function paintNight(){$('gNight').setAttribute('aria-checked',String(theme().mode!=='light'))}
$('gNight').onclick=()=>{const t=theme();applyTheme({...t,mode:t.mode==='light'?'dark':'light'});paintNight()};
paintNight();
/* tooltips while collapsed */
const gTip=document.createElement('div');gTip.className='gtip';gTip.setAttribute('aria-hidden','true');document.body.appendChild(gTip);
function hideTip(){gTip.classList.remove('on')}
$('gsb').addEventListener('pointerover',e=>{const el=e.target.closest('[data-tip]');if(!el||de.classList.contains('navx')||e.pointerType!=='mouse'){hideTip();return}
  const r=el.getBoundingClientRect();gTip.textContent=el.dataset.tip;const left=wideNav();
  gTip.style.top=(r.top+r.height/2)+'px';if(left){gTip.style.left=(r.right+14)+'px';gTip.style.right=''}else{gTip.style.right=(innerWidth-r.left+14)+'px';gTip.style.left=''}gTip.classList.add('on')});
$('gsb').addEventListener('pointerleave',hideTip);
function closeOverlays(){['reader','player'].forEach(id=>{$(id).classList.remove('on');$(id).setAttribute('aria-hidden','true')});stopVoice();stopReplay()}
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('tpop').hidden){$('tpop').hidden=true;return}if($('cmpm').classList.contains('on')){closeCompare();return}if($('fxp').classList.contains('on')){closeFxPick();return}if($('shm').classList.contains('on')){closeShare();return}
  if($('reader').classList.contains('on')||$('player').classList.contains('on')){closeOverlays();setHash(view==='home'?'':view);return}if(view!=='home')go('home')});
function route(){const h=location.hash.slice(1);
  if(h.startsWith('story-'))return openStory(h.slice(6));
  if(h.startsWith('tool-'))return openTool(h.slice(5));
  if(h.startsWith('country-'))return openTool('country',h.slice(8));
  if(h in VIEWS)return setView(h);setView('home')}

/* ---------- markets (exchange icons → stock carousel) ---------- */
let curEx=null;
function renderPgGrid(){
  const open=D.ex.filter(e=>e.status==='Open').length;
  $('pgSub0').textContent=D.ex.length+' African exchanges · '+open+' open now · tap one for its stocks';
  $('pgGrid').innerHTML=D.ex.map((e,i)=>{const h=exHue(e.code);return '<button class="pga" role="listitem" data-ex="'+e.code+'" style="--i:'+i+'"><span class="pgi" style="--c1:'+h+';--c2:#1a1310"><b>'+esc(e.code)+'</b><span class="bdg'+(e.change24h>0?' isup':'')+'" style="background:'+(e.change24h>=0?'rgb(var(--up))':'rgb(var(--down))')+'">'+(e.change24h>=0?'▲':'▼')+'</span></span><span class="l">'+flagOf(e.countrySlug)+' '+esc(e.indexName)+'<small class="'+tone(e.change24h)+'">'+pct(e.change24h)+'</small></span></button>'}).join('');
}
$('pgGrid').onclick=e=>{const b=e.target.closest('[data-ex]');if(b)openEx(b.dataset.ex)};
function showPgHome(){$('pgHome').hidden=false;$('pgCarV').hidden=true;curEx=null;renderPgGrid()}
function openEx(code){curEx=code;$('pgHome').hidden=true;$('pgCarV').hidden=false;renderPgCar(code)}
$('pgBack').onclick=showPgHome;
function renderPgCar(code,keep){
  const e=exBy().get(code);if(!e)return;const h=exHue(code);
  $('pgIco').style.cssText='--c1:'+h+';--c2:#1a1310';$('pgIco').innerHTML='<b>'+esc(code)+'</b>';
  $('pgName').textContent=flagOf(e.countrySlug)+' '+e.name;
  $('pgSub').innerHTML=esc(e.indexName)+' '+F.fmtNumber(e.indexValue)+' · <span class="'+tone(e.change24h)+'">'+pct(e.change24h)+'</span> · '+e.status+' · '+e.open+'–'+e.close;
  const list=D.stocks.filter(s=>s.exchangeCode===code).sort((a,b)=>b.marketCapUsdM-a.marketCapUsdM);
  const car=$('pgCar'),sc=car.scrollLeft;
  car.innerHTML=list.length?list.map(s=>'<button class="pgc" data-st="'+stockKey(s)+'">'+art({hue:HUES[s.sector],h:711,series:series(s.ticker,s.price,s.ytd),big:s.ticker,bigS:86,bigY:170})+'<span class="tk">'+esc(s.sector)+'</span><span class="du '+tone(s.change24h)+'">'+pct(s.change24h)+'</span><span class="pp"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span><span class="tx"><b>'+esc(s.name)+'</b><span>'+esc(s.ticker)+' · '+esc(s.currency)+' '+F.fmtPrice(s.price)+' · YTD '+pct(s.ytd)+'</span></span></button>').join(''):'<p class="empty" style="margin:auto">No tracked stocks on this exchange yet.</p>';
  $('pgDots').innerHTML=list.map((_,i)=>'<i'+(i===0?' class="on"':'')+'></i>').join('');
  if(keep)car.scrollLeft=sc;else car.scrollLeft=0;markCur();
}
function markCur(){const car=$('pgCar'),cards=[...car.querySelectorAll('.pgc')];if(!cards.length)return;const mid=car.scrollLeft+car.clientWidth/2;let bi=0,bd=1e9;cards.forEach((c,i)=>{const d=Math.abs(c.offsetLeft+c.offsetWidth/2-mid);if(d<bd){bd=d;bi=i}});cards.forEach((c,i)=>c.classList.toggle('cur',i===bi));[...$('pgDots').children].forEach((d,i)=>d.classList.toggle('on',i===bi))}
$('pgCar').addEventListener('scroll',()=>requestAnimationFrame(markCur),{passive:true});
$('pgCar').onclick=e=>{const c=e.target.closest('.pgc');if(!c)return;if(!c.classList.contains('cur')){c.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});return}openStock(c.dataset.st)};
$('pgCar').addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();$('pgCar').scrollBy({left:(e.key==='ArrowRight'?1:-1)*300,behavior:'smooth'})}});

/* ---------- stock player ---------- */
let curStock=null,hist=[],repT;
function openStock(k){
  const s=findStock(k);if(!s)return;curStock=stockKey(s);
  hist=series(s.ticker,s.price,Math.max(-60,Math.min(120,s.ytd/3)));
  $('plArt').innerHTML=art({hue:HUES[s.sector],h:800,series:[],big:s.ticker,bigS:120,bigY:200});
  $('plTop').textContent='Now viewing · '+s.exchangeCode;$('plCat').textContent=s.sector;$('plT').textContent=s.name;
  const e=exBy().get(s.exchangeCode);
  $('plMeta').textContent=s.ticker+' · '+(e?flagOf(e.countrySlug)+' '+e.name:'')+' · Mkt cap $'+F.fmtCompact(s.marketCapUsdM*1e6)+' · Yield '+F.fmtNumber(s.dividendYield,1)+'%'+(s.peRatio?' · P/E '+F.fmtNumber(s.peRatio,1):'');
  $('seek').value=29;scrub();
  $('plFav').classList.toggle('on',watchlist().includes(s.ticker));
  $('player').classList.add('on');$('player').setAttribute('aria-hidden','false');
  stopReplay();$('seek').value=0;
  requestAnimationFrame(()=>{plDraw();plSet(0);plAnim(0,29,1900,f=>{$('seek').value=Math.round(f);scrub(true)})});
}
function scrub(anim){const s=findStock(curStock);if(!s)return;const i=+$('seek').value,v=hist[i],first=hist[0];if(anim!==true&&PL.pts.length)plAnim(PL.f,i,280);
  $('seek').style.setProperty('--p',(i/29*100)+'%');
  const d=new Date();d.setDate(d.getDate()-(29-i));
  $('tNow').textContent=i===29?'30 days ago → today':d.toLocaleDateString('en-GB',{day:'2-digit',month:'short'});
  $('tEnd').textContent=i===29?'Today':(29-i)+' days ago';
  const ch=i===29?s.change24h:(v/first-1)*100;
  $('plPx').innerHTML=esc(s.currency)+' '+F.fmtPrice(i===29?s.price:v)+'<small class="'+tone(ch)+'">'+pct(ch)+(i===29?' today':' vs 30d ago')+'</small>'}
$('seek').oninput=scrub;
$('back1').onclick=()=>{$('seek').value=Math.max(0,+$('seek').value-1);scrub()};
$('fwd1').onclick=()=>{$('seek').value=Math.min(29,+$('seek').value+1);scrub()};
function stopReplay(){clearInterval(repT);repT=null;cancelAnimationFrame(PL.raf);$('plIcon').innerHTML='<path d="M8 5v14l11-7z"/>'}
$('plPlay').onclick=()=>{if(repT){stopReplay();return}$('seek').value=0;scrub(true);$('plIcon').innerHTML='<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>';repT=1;plAnim(0,29,4200,f=>{$('seek').value=Math.round(f);scrub(true)},()=>{repT=null;$('plIcon').innerHTML='<path d="M8 5v14l11-7z"/>'})};
$('plClose').onclick=()=>{stopReplay();$('player').classList.remove('on');$('player').setAttribute('aria-hidden','true')};
$('plFav').onclick=()=>{const s=findStock(curStock);const on=toggleWatch(s.ticker);$('plFav').classList.toggle('on',on);toast(on?'Added to watchlist':'Removed from watchlist',s.name)};
$('plAdd').onclick=()=>{const s=findStock(curStock);const y=you();const h=y.holdings.find(x=>x.k===stockKey(s));if(h)h.q+=100;else y.holdings.push({k:stockKey(s),q:100});saveYou(y);toast('Added 100 shares to your portfolio',s.name+' · open You to edit')};

/* ---------- animated stock chart (player) ---------- */
const PL={pts:[],cum:[],total:0,f:29,raf:0};
const RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function plDraw(){
  const box=$('plChart');if(!hist.length||!box)return;
  const W=Math.max(220,box.clientWidth),H=Math.max(120,box.clientHeight),padL=18,padR=18,padT=40,padB=50;
  const mn=Math.min(...hist),mx=Math.max(...hist),r=mx-mn||1;
  const X=i=>padL+i/(hist.length-1)*(W-padL-padR),Y=v=>padT+(1-(v-mn)/r)*(H-padT-padB);
  const pts=hist.map((v,i)=>[X(i),Y(v)]);PL.pts=pts;
  PL.cum=[0];for(let i=1;i<pts.length;i++)PL.cum.push(PL.cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));PL.total=PL.cum[PL.cum.length-1];
  const up=hist[hist.length-1]>=hist[0],col=up?'#34d399':'#f87171';
  const d='M'+pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join('L');
  const hiI=hist.indexOf(mx),loI=hist.indexOf(mn),s=findStock(curStock);
  const grid=[0,1,2,3].map(k=>{const y=padT+k/3*(H-padT-padB);return '<line x1="'+padL+'" x2="'+(W-padR)+'" y1="'+y+'" y2="'+y+'" class="pg"/>'}).join('');
  const mk=(i,cls,lab)=>{const [x,y]=pts[i];const ty=cls==='hi'?y-14:y+20;const anc=x<60?'start':x>W-60?'end':'middle';return '<g class="pmk '+cls+'" data-i="'+i+'"><circle cx="'+x+'" cy="'+y+'" r="5"/><text x="'+x+'" y="'+ty+'" text-anchor="'+anc+'">'+lab+' '+esc(F.fmtPrice(hist[i]))+'</text></g>'};
  const days=[[0,'30d ago'],[Math.round((hist.length-1)/2),'15d'],[hist.length-1,'Today']];
  box.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'"><defs><linearGradient id="plFillG" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="'+col+'" stop-opacity=".38"/><stop offset="1" stop-color="'+col+'" stop-opacity="0"/></linearGradient><clipPath id="plClip"><rect id="plClipR" x="0" y="0" width="0" height="'+H+'"/></clipPath><filter id="plGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter></defs>'+grid+
    '<line class="pbase" x1="'+padL+'" x2="'+(W-padR)+'" y1="'+pts[0][1]+'" y2="'+pts[0][1]+'"/>'+
    '<path d="'+d+'L'+pts[pts.length-1][0]+','+(H-padB)+'L'+pts[0][0]+','+(H-padB)+'Z" fill="url(#plFillG)" clip-path="url(#plClip)"/>'+
    '<path d="'+d+'" class="pglow" stroke="'+col+'" filter="url(#plGlow)" id="plGlowL" stroke-dasharray="'+PL.total+'" stroke-dashoffset="'+PL.total+'"/>'+
    '<path d="'+d+'" class="pline" stroke="'+col+'" id="plLine" stroke-dasharray="'+PL.total+'" stroke-dashoffset="'+PL.total+'"/>'+
    mk(hiI,'hi','High')+mk(loI,'lo','Low')+
    '<line class="phair" id="plHair" x1="0" x2="0" y1="'+padT+'" y2="'+(H-padB)+'"/>'+
    '<g id="plHead"><circle r="14" fill="'+col+'" opacity=".25" class="pring"/><circle r="6.5" fill="#fff" stroke="'+col+'" stroke-width="3"/></g>'+
    '<g id="plTag" class="ptag"><rect rx="9" height="26" y="-44" fill="'+col+'"/><text y="-26" text-anchor="middle"></text></g>'+
    days.map(([i,t])=>'<text class="pday" x="'+pts[i][0]+'" y="'+(H-8)+'" text-anchor="'+(i===0?'start':i===hist.length-1?'end':'middle')+'">'+t+'</text>').join('')+'</svg>';
}
function plSet(f){
  if(!PL.pts.length)return;f=Math.max(0,Math.min(PL.pts.length-1,f));PL.f=f;
  const i=Math.min(Math.floor(f),PL.pts.length-2),t=f-i,a=PL.pts[i],b=PL.pts[i+1];
  const x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,L=PL.cum[i]+(PL.cum[i+1]-PL.cum[i])*t;
  const off=Math.max(0,PL.total-L);$('plLine').setAttribute('stroke-dashoffset',off);$('plGlowL').setAttribute('stroke-dashoffset',off);
  $('plClipR').setAttribute('width',x);$('plHead').setAttribute('transform','translate('+x+','+y+')');
  $('plHair').setAttribute('x1',x);$('plHair').setAttribute('x2',x);
  const s=findStock(curStock),v=hist[i]+(hist[i+1]-hist[i])*t,tg=$('plTag'),tx=tg.querySelector('text');
  tx.textContent=(s?s.currency+' ':'')+F.fmtPrice(v);const w=tx.getComputedTextLength()+18;
  const W=+$('plChart').querySelector('svg').getAttribute('width'),cx=Math.max(w/2+4,Math.min(W-w/2-4,x));
  tg.setAttribute('transform','translate('+cx+','+Math.max(48,y)+')');tg.querySelector('rect').setAttribute('x',-w/2);tg.querySelector('rect').setAttribute('width',w);
  $('plChart').querySelectorAll('.pmk').forEach(m=>m.classList.toggle('on',f>=+m.dataset.i-.01));
}
function plAnim(from,to,ms,onStep,done){
  cancelAnimationFrame(PL.raf);if(RM())ms=0;const t0=performance.now();
  const step=now=>{const k=ms?Math.min(1,(now-t0)/ms):1,e=1-Math.pow(1-k,3),f=from+(to-from)*e;plSet(f);onStep&&onStep(f);if(k<1)PL.raf=requestAnimationFrame(step);else done&&done()};
  PL.raf=requestAnimationFrame(step);
}
addEventListener('resize',()=>{if($('player').classList.contains('on')){const f=PL.f;plDraw();plSet(f)}});

/* ---------- compare up to 5 stocks ---------- */
const CMP_COL=['#ff7a1a','#34d399','#60a5fa','#f472b6','#facc15'],CMP_KEY='a54-compare',CMP_MAX=5;
let cmpSel=[],cmpData=[],cmpGeo=null;
const ctone=v=>v>0?'cu':v<0?'cd':'';
const cmpHist=s=>{const h=series(s.ticker,s.price,Math.max(-60,Math.min(120,s.ytd/3)));return h.map(v=>(v/h[0]-1)*100)};
function cmpDefault(){const w=watchlist().map(t=>D.stocks.find(s=>s.ticker===t)).filter(Boolean).map(stockKey);const top=[...D.stocks].sort((a,b)=>b.marketCapUsdM-a.marketCapUsdM).map(stockKey);return [...new Set([...w,...top])].slice(0,CMP_MAX)}
function openCompare(first,list){
  $('cmpT').textContent='Compare stocks';
  cmpSel=(list||store.get(CMP_KEY,null)||cmpDefault()).filter(k=>findStock(k));
  if(first)cmpSel=[first,...cmpSel.filter(k=>k!==first)].slice(0,CMP_MAX);
  $('cmpQ').value='';$('cmpm').classList.add('on');$('cmpm').setAttribute('aria-hidden','false');
  requestAnimationFrame(()=>{cmpChips();cmpResults();cmpRender(true)});setTimeout(()=>$('cmpX').focus({preventScroll:true}),250);
}
function closeCompare(){$('cmpm').classList.remove('on');$('cmpm').setAttribute('aria-hidden','true');$('cmpTip').hidden=true}
function cmpSave(){store.set(CMP_KEY,cmpSel)}
function cmpChips(){
  $('cmpChips').innerHTML=cmpSel.map((k,i)=>{const s=findStock(k),h=cmpHist(s),ch=h[h.length-1];return '<span class="cmpchip" style="--c:'+CMP_COL[i]+'"><i></i><b>'+esc(s.ticker)+'</b><small>'+esc(s.exchangeCode)+'</small><em class="'+ctone(ch)+'">'+pct(ch)+'</em><button type="button" data-rm="'+k+'" aria-label="Remove '+esc(s.name)+'">×</button></span>'}).join('')+
    (cmpSel.length<CMP_MAX?'<button type="button" class="cmpplus" id="cmpPlus">+ Add stock <small>'+cmpSel.length+' of '+CMP_MAX+'</small></button>':'');
  $('cmpSub').textContent=cmpSel.length?'% change over the last 30 days · '+cmpSel.length+' of '+CMP_MAX+' stocks':'Add up to 5 stocks to compare';
}
function cmpTicks(mn,mx){const r=mx-mn||1;const st=[.5,1,2,2.5,5,10,20,25,50,100].find(x=>r/x<=5)||200;const a=[];for(let v=Math.floor(mn/st)*st;v<=mx+1e-9;v+=st)a.push(+v.toFixed(2));return a}
function cmpRender(animate){
  const box=$('cmpChart');$('cmpTip').hidden=true;
  cmpData=cmpSel.map((k,i)=>{const s=findStock(k);return {s,h:cmpHist(s),c:CMP_COL[i]}});
  if(!cmpData.length){box.innerHTML='<p class="cmpempty">Pick stocks below to see them on one chart.</p>';cmpGeo=null;return}
  const W=Math.max(260,box.clientWidth),H=Math.max(180,box.clientHeight),padL=46,padR=Math.min(W*.38,26+Math.max(...cmpData.map(d=>d.s.ticker.length+7))*(W<480?6.6:7.3)),padT=16,padB=28,n=cmpData[0].h.length;
  const all=cmpData.flatMap(d=>d.h).concat(0);let mn=Math.min(...all),mx=Math.max(...all);const ticks=cmpTicks(mn,mx);mn=Math.min(mn,ticks[0]);mx=Math.max(mx,ticks[ticks.length-1]);
  const X=i=>padL+i/(n-1)*(W-padL-padR),Y=v=>padT+(1-(v-mn)/((mx-mn)||1))*(H-padT-padB);cmpGeo={X,Y,n,W,H,padL,padR,padT,padB};
  const grid=ticks.map(v=>'<line class="cg'+(v===0?' z':'')+'" x1="'+padL+'" x2="'+(W-padR)+'" y1="'+Y(v)+'" y2="'+Y(v)+'"/><text class="cy" x="'+(padL-8)+'" y="'+(Y(v)+4)+'" text-anchor="end">'+(v>0?'+':'')+v+'%</text>').join('');
  // end labels, spread so they do not overlap
  const ends=cmpData.map((d,i)=>({i,y:Y(d.h[n-1]),d})).sort((a,b)=>a.y-b.y);for(let k=1;k<ends.length;k++)if(ends[k].y-ends[k-1].y<20)ends[k].y=ends[k-1].y+20;
  const over=ends.length?ends[ends.length-1].y-(H-padB):0;if(over>0)ends.forEach(e=>e.y-=over);
  const A=animate&&!RM();
  const lines=cmpData.map((d,i)=>{const p='M'+d.h.map((v,j)=>X(j).toFixed(1)+','+Y(v).toFixed(1)).join('L');const dl=(i*.28).toFixed(2);
    return '<path class="cl'+(A?' anim':'')+'" d="'+p+'" pathLength="1" stroke="'+d.c+'" style="animation-delay:'+dl+'s"/>'+
      '<circle class="chd'+(A?' anim':'')+'" r="5.5" fill="'+d.c+'" style="offset-path:path(\''+p+'\');animation-delay:'+dl+'s"/>'}).join('');
  const labs=ends.map(e=>{const d=e.d,ch=d.h[n-1];return '<g class="cel'+(A?' anim':'')+'" style="animation-delay:'+(1.5+e.i*.28).toFixed(2)+'s"><line x1="'+(X(n-1)+6)+'" x2="'+(W-padR+10)+'" y1="'+Y(ch)+'" y2="'+e.y+'" stroke="'+d.c+'" stroke-opacity=".5"/><text x="'+(W-padR+14)+'" y="'+(e.y+4)+'" fill="'+d.c+'"><tspan font-weight="800">'+esc(d.s.ticker)+'</tspan> '+(ch>0?'+':'')+F.fmtNumber(ch,1)+'%</text></g>'}).join('');
  const days=[[0,'30d ago'],[Math.round((n-1)/2),'15d'],[n-1,'Today']].map(([i,t])=>'<text class="cy" x="'+X(i)+'" y="'+(H-8)+'" text-anchor="'+(i===0?'start':i===n-1?'end':'middle')+'">'+t+'</text>').join('');
  box.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" role="img" aria-label="'+esc('Comparison of '+cmpData.map(d=>d.s.ticker+' '+pct(d.h[n-1])).join(', ')+' over 30 days')+'">'+grid+days+lines+labs+'<g id="cmpX0" class="cx" style="display:none"><line y1="'+padT+'" y2="'+(H-padB)+'"/>'+cmpData.map(d=>'<circle r="5" fill="'+d.c+'" stroke="#0b0806" stroke-width="2"/>').join('')+'</g></svg>';
  if(!A)box.querySelectorAll('.chd').forEach(c=>c.style.offsetDistance='100%');
}
function cmpPoint(e){
  if(!cmpGeo)return;const {X,Y,n,W,padL,padR}=cmpGeo,svg=$('cmpChart').querySelector('svg'),r=svg.getBoundingClientRect();
  const x=e.clientX-r.left,i=Math.max(0,Math.min(n-1,Math.round((x-padL)/(W-padL-padR)*(n-1))));
  const g=$('cmpX0');g.style.display='';const xx=X(i);g.querySelector('line').setAttribute('x1',xx);g.querySelector('line').setAttribute('x2',xx);
  g.querySelectorAll('circle').forEach((c,k)=>{c.setAttribute('cx',xx);c.setAttribute('cy',Y(cmpData[k].h[i]))});
  const d=new Date();d.setDate(d.getDate()-(n-1-i));
  const rows=cmpData.map(dd=>({t:dd.s.ticker,c:dd.c,v:dd.h[i]})).sort((a,b)=>b.v-a.v);
  const tip=$('cmpTip');tip.innerHTML='<b>'+(i===n-1?'Today':d.toLocaleDateString('en-GB',{day:'2-digit',month:'short'}))+'</b>'+rows.map(o=>'<span><i style="background:'+o.c+'"></i>'+esc(o.t)+'<em class="'+ctone(o.v)+'">'+(o.v>0?'+':'')+F.fmtNumber(o.v,2)+'%</em></span>').join('');
  tip.hidden=false;const br=$('cmpChart').getBoundingClientRect(),pr=$('cmpm').querySelector('.cmpbox').getBoundingClientRect();
  const left=br.left-pr.left+xx+(xx>W/2?-tip.offsetWidth-14:14);tip.style.left=Math.max(8,left)+'px';tip.style.top=(br.top-pr.top+8)+'px';
}
function cmpResults(){
  const q=$('cmpQ').value.trim().toLowerCase(),full=cmpSel.length>=CMP_MAX;
  let list=D.stocks.filter(s=>!cmpSel.includes(stockKey(s)));
  list=q?list.filter(s=>(s.ticker+' '+s.name+' '+s.exchangeCode+' '+s.sector).toLowerCase().includes(q)):list.sort((a,b)=>b.marketCapUsdM-a.marketCapUsdM);
  list=list.slice(0,q?20:8);
  $('cmpRes').innerHTML=(full?'<p class="cmpnote">5 stocks is the most. Remove one above to add another.</p>':(!q?'<p class="cmpnote">Suggestions · or search all '+D.stocks.length+' stocks</p>':''))+
    (list.length?list.map(s=>'<button type="button" role="option" data-add="'+stockKey(s)+'"'+(full?' disabled':'')+'><b>'+esc(s.ticker)+'</b><span>'+esc(s.name)+'<small>'+esc(s.exchangeCode)+' · '+esc(s.sector)+'</small></span><em class="'+ctone(s.ytd)+'">YTD '+pct(s.ytd)+'</em></button>').join(''):'<p class="cmpnote">No stock matches “'+esc(q)+'”.</p>');
}
$('cmpOpen').onclick=()=>openCompare();
$('plCmp').onclick=()=>openCompare(curStock);
$('cmpX').onclick=closeCompare;$('cmpm').onclick=e=>{if(e.target===$('cmpm'))closeCompare()};
$('cmpReplay').onclick=()=>cmpRender(true);
$('cmpQ').oninput=cmpResults;
$('cmpRes').onclick=e=>{const b=e.target.closest('[data-add]');if(!b||b.disabled||cmpSel.length>=CMP_MAX)return;cmpSel.push(b.dataset.add);cmpSave();cmpChips();cmpResults();cmpRender(true)};
$('cmpChips').onclick=e=>{const r=e.target.closest('[data-rm]');if(r){cmpSel=cmpSel.filter(k=>k!==r.dataset.rm);cmpSave();cmpChips();cmpResults();cmpRender(false);return}if(e.target.closest('#cmpPlus'))$('cmpQ').focus()};
$('cmpChart').addEventListener('pointermove',cmpPoint);$('cmpChart').addEventListener('pointerdown',cmpPoint);
$('cmpChart').addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){$('cmpTip').hidden=true;const g=$('cmpX0');if(g)g.style.display='none'}});
addEventListener('resize',()=>{if($('cmpm').classList.contains('on'))cmpRender(false)});
/* ---------- a54 Index: the 5 largest listed companies across the exchanges a54 follows ---------- */
const IDX_BASE=1000;   // 1,000 points at the start of the year
let IDX=null;
function computeIndex(){
  const top=[...D.stocks].filter(s=>s.marketCapUsdM>0).sort((a,b)=>b.marketCapUsdM-a.marketCapUsdM).slice(0,5);
  if(top.length<2){IDX=null;return null}
  const cap=top.reduce((t,s)=>t+s.marketCapUsdM,0);
  const cons=top.map((s,i)=>{const h=series(s.ticker,s.price,Math.max(-60,Math.min(120,s.ytd/3)));return {s,key:stockKey(s),w:s.marketCapUsdM/cap,h,c:CMP_COL[i]}});
  const day=cons.reduce((t,c)=>t+c.w*c.s.change24h,0),ytd=cons.reduce((t,c)=>t+c.w*c.s.ytd,0);
  const level=IDX_BASE*(1+ytd/100),prev=level/(1+day/100);
  const n=cons[0].h.length;
  const hist=Array.from({length:n},(_,t)=>level*cons.reduce((sum,c)=>sum+c.w*(c.h[t]/c.h[n-1]),0));
  const m30=(hist[n-1]/hist[0]-1)*100;
  const byDay=[...cons].sort((a,b)=>b.s.change24h-a.s.change24h);
  const exs=[...new Set(top.map(s=>s.exchangeCode))];
  IDX={cons,level,points:level-prev,day,ytd,m30,hi:Math.max(...hist),lo:Math.min(...hist),hist,capM:cap,best:byDay[0],worst:byDay[byDay.length-1],up:cons.filter(c=>c.s.change24h>0).length,exs};
  return IDX;
}
const idxNum=v=>F.fmtNumber(v,2);
const idxArrow=v=>v>0?'▲':v<0?'▼':'•';
function idxSpark(w,h,cls){
  if(!IDX)return '';const H=IDX.hist,mn=Math.min(...H),mx=Math.max(...H),r=mx-mn||1,n=H.length;
  const pts=H.map((v,i)=>[(i/(n-1)*w).toFixed(1),(6+(1-(v-mn)/r)*(h-12)).toFixed(1)]);const d='M'+pts.map(p=>p.join(',')).join('L');
  const col=IDX.m30>=0?'#34d399':'#f87171';
  return '<svg class="'+cls+'" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="'+cls+'G" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="'+col+'" stop-opacity=".4"/><stop offset="1" stop-color="'+col+'" stop-opacity="0"/></linearGradient></defs><path d="'+d+'L'+w+','+h+'L0,'+h+'Z" fill="url(#'+cls+'G)"/><path class="ixl" d="'+d+'" pathLength="1" fill="none" stroke="'+col+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';
}
function idxCons(limit){
  return IDX.cons.slice(0,limit||5).map(c=>'<li style="--c:'+c.c+'"><i></i><b>'+esc(c.s.ticker)+'</b><small>'+esc(c.s.exchangeCode)+'</small><span class="w">'+F.fmtNumber(c.w*100,1)+'%</span><em class="'+(c.s.change24h>=0?'cu':'cd')+'">'+idxArrow(c.s.change24h)+' '+F.fmtNumber(Math.abs(c.s.change24h),2)+'%</em></li>').join('');
}
function idxStats(phone){
  const st=(lab,val,cls)=>'<div><small>'+lab+'</small><b'+(cls?' class="'+cls+'"':'')+'>'+val+'</b></div>';
  if(phone)return st('This year',idxArrow(IDX.ytd)+' '+F.fmtNumber(Math.abs(IDX.ytd),1)+'%',IDX.ytd>=0?'cu':'cd')+st('30 days',idxArrow(IDX.m30)+' '+F.fmtNumber(Math.abs(IDX.m30),1)+'%',IDX.m30>=0?'cu':'cd')+st('Rising',IDX.up+' of '+IDX.cons.length);
  return st('This year',idxArrow(IDX.ytd)+' '+F.fmtNumber(Math.abs(IDX.ytd),2)+'%',IDX.ytd>=0?'cu':'cd')+
    st('30 days',idxArrow(IDX.m30)+' '+F.fmtNumber(Math.abs(IDX.m30),2)+'%',IDX.m30>=0?'cu':'cd')+
    st('30-day range',F.fmtNumber(IDX.lo,0)+' – '+F.fmtNumber(IDX.hi,0))+
    st('Combined value','$'+F.fmtCompact(IDX.capM*1e6))+
    st('Rising today',IDX.up+' of '+IDX.cons.length)+
    st('Best today',esc(IDX.best.s.ticker)+' '+idxArrow(IDX.best.s.change24h)+' '+F.fmtNumber(Math.abs(IDX.best.s.change24h),2)+'%',IDX.best.s.change24h>=0?'cu':'cd');
}
function idxCount(root){const el=root.querySelector('.ixlvl');if(!el)return;const to=+el.dataset.to,t0=performance.now(),ms=RM()?0:1400;const step=now=>{const k=ms?Math.min(1,(now-t0)/ms):1,e=1-Math.pow(1-k,3);el.textContent=idxNum(to*(.94+.06*e));if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
function openIndex(){openCompare(null,IDX?IDX.cons.map(c=>c.key):null);$('cmpT').textContent='a54 Index · the top 5'}
/* ---------- broker directory ---------- */
let brkEx='all',brkType='all';
const BRK_TYPES=[['all','All firms'],['Stockbroker','Stockbrokers'],['Investment bank','Investment banks'],['Bank-owned','Bank-owned'],['Digital platform','Digital']];
const brkMono=n=>n.replace(/\(.*?\)/g,'').split(/[\s&-]+/).filter(w=>/^[A-Za-zÀ-ÿ]/.test(w)&&!/^(and|de|of|the|des|et|du)$/i.test(w)).slice(0,2).map(w=>w[0].toUpperCase()).join('')||n[0];
const brkHost=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return ''}};
function renderBrk(first){
  const all=A.brokers||[],mk=A.brokerMarkets||[],exByCode=Object.fromEntries(D.ex.map(e=>[e.code,e]));
  const q=$('brkQ').value.trim().toLowerCase();
  const hit=b=>(brkType==='all'||b.type===brkType)&&(!q||(b.name+' '+b.city+' '+b.ex+' '+b.type+' '+(exByCode[b.ex]?.name||'')).toLowerCase().includes(q));
  if(first||!$('brkHero').innerHTML){
    const cities=new Set(all.map(b=>b.city)).size,digital=all.filter(b=>b.type==='Digital platform').length;
    $('brkHero').innerHTML='<div class="bhtx"><span class="k">a54 Directory</span><h3>Find a licensed broker in '+mk.length+' African markets</h3><p>Every firm below is a member of its exchange. Open an account with one to buy shares on that market.</p></div><div class="bhst"><div><b>'+all.length+'</b><small>Brokers</small></div><div><b>'+mk.length+'</b><small>Exchanges</small></div><div><b>'+cities+'</b><small>Cities</small></div><div><b>'+digital+'</b><small>App-first</small></div></div>';
  }
  $('brkTypes').innerHTML=BRK_TYPES.map(([k,l])=>'<button type="button" data-bt="'+k+'" aria-pressed="'+(brkType===k)+'">'+l+'</button>').join('');
  $('brkEx').innerHTML='<button type="button" data-bx="all" aria-pressed="'+(brkEx==='all')+'"><b>All</b><small>'+all.filter(hit).length+'</small></button>'+mk.map(m=>{const e=exByCode[m.ex],n=all.filter(b=>b.ex===m.ex&&hit(b)).length;return '<button type="button" data-bx="'+m.ex+'" aria-pressed="'+(brkEx===m.ex)+'" style="--h:'+exHue(m.ex)+'">'+(e?flagOf(e.countrySlug)+' ':'')+'<b>'+m.ex+'</b><small>'+n+'</small></button>'}).join('');
  const groups=mk.filter(m=>brkEx==='all'||m.ex===brkEx).map(m=>({m,e:exByCode[m.ex],list:all.filter(b=>b.ex===m.ex&&hit(b))})).filter(g=>g.list.length);
  let k=0;
  $('brkList').innerHTML=groups.length?groups.map(g=>{const h=exHue(g.m.ex);
    return '<section class="brkgrp" style="--h:'+h+'"><header><span class="bflag">'+(g.e?flagOf(g.e.countrySlug):'')+'</span><div><h4>'+esc(g.e?g.e.name:g.m.ex)+' <em>'+g.m.ex+'</em></h4><small>'+esc((g.e?g.e.city+' · ':'')+'Regulator: '+g.m.regulator+' · '+g.m.members)+'</small></div><a class="bofc" href="'+esc(g.m.official)+'" target="_blank" rel="noopener">Official list<svg viewBox="0 0 24 24"><path d="M7 17L17 7M9 7h8v8"/></svg></a></header><div class="brkgrid">'+
      g.list.map(b=>{const d=Math.min(k++,18)*.035;return '<article class="bcard" style="animation-delay:'+d.toFixed(3)+'s"><div class="btop"><span class="bmono">'+esc(brkMono(b.name))+'</span><div class="bname"><b>'+esc(b.name)+'</b><small>'+esc(b.city)+'</small></div></div><div class="bmeta"><span class="btype t'+b.type.split(' ')[0].replace('-','')+'">'+esc(b.type)+'</span>'+(b.status?'<span class="bwarn">⚠ '+esc(b.status)+'</span>':'')+'</div>'+(b.note?'<p>'+esc(b.note)+'</p>':'<p class="dim">Member of the '+esc(g.m.ex)+'</p>')+'<div class="bact">'+(b.site?'<a class="bweb" href="'+esc(b.site)+'" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>'+esc(brkHost(b.site))+'</a>':'')+'<a class="bver" href="'+esc(g.m.official)+'" target="_blank" rel="noopener">Verify<svg viewBox="0 0 24 24"><path d="M5 12l4 4 10-10"/></svg></a></div></article>'}).join('')+'</div></section>'}).join(''):'<p class="brkempty">No broker matches “'+esc(q)+'”. Try a city, an exchange code like NGX, or clear the filters.</p>';
}
$('brkTypes').onclick=e=>{const b=e.target.closest('[data-bt]');if(!b)return;brkType=b.dataset.bt;renderBrk()};
$('brkEx').onclick=e=>{const b=e.target.closest('[data-bx]');if(!b)return;brkEx=b.dataset.bx;renderBrk();$('brk').querySelector('.dbody').scrollTo({top:$('brkEx').offsetTop-12,behavior:'smooth'})};
$('brkQ').oninput=()=>renderBrk();
$('pgBrk').onclick=()=>go('brokers:'+(curEx||''));
/* ---------- investor dashboard: performance charts ---------- */
const PF_RANGES=[['1W','1 week',7],['1M','1 month',30],['3M','3 months',90],['YTD','This year',0]];
const PF_COL={pf:'rgb(var(--accent))',ix:'#60a5fa',up:'#34d399',dn:'#f87171'};
const PF_PAL=['#ff7a1a','#34d399','#60a5fa','#f472b6','#facc15','#a855f7','#14b8a6','#ef4444','#84cc16','#06b6d4'];
let pfRange=store.get('a54-pf-range','1M'),pfMode='pct',pfAlloc='holding',PFD=null;
const MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function ytdDays(){const n=new Date(),j=new Date(n.getFullYear(),0,1);return Math.max(2,Math.round((n-j)/864e5)+1)}
function pfDays(r){const x=PF_RANGES.find(a=>a[0]===r);return x[2]||ytdDays()}
// one price history per stock and range; the 30-day one is the same line the stock view draws
function stockHist(s,days){
  const yd=ytdDays(),chg=days>=yd?s.ytd:(Math.pow(1+s.ytd/100,days/yd)-1)*100;
  // realistic day-to-day swings: bigger for small markets and volatile sectors
  const vol={Mining:.024,Energy:.02,Telecoms:.017,Banking:.015}[s.sector]||.016;
  return A.walkSeries(s.ticker+':'+days,s.price,chg,days,vol);
}
function pfDates(n){const t=new Date();t.setHours(12,0,0,0);return Array.from({length:n},(_,i)=>{const d=new Date(t);d.setDate(t.getDate()-(n-1-i));return d})}
function pfCompute(){
  const days=pfDays(pfRange),y=you(),dates=pfDates(days);
  const hold=y.holdings.map(h=>{const s=findStock(h.k);if(!s)return null;const hist=stockHist(s,days).map(p=>usd(p*h.q,s.currency));return {s,k:h.k,q:h.q,hist,now:hist[hist.length-1],start:hist[0]}}).filter(Boolean);
  const pv=hold.length?dates.map((_,i)=>hold.reduce((t,h)=>t+h.hist[i],0)):null;
  if(!IDX)computeIndex();
  let ix=null;
  if(IDX){const cs=IDX.cons.map(c=>({w:c.w,h:stockHist(c.s,days)}));ix=dates.map((_,i)=>IDX.level*cs.reduce((t,c)=>t+c.w*(c.h[i]/c.h[c.h.length-1]),0))}
  const pctOf=a=>a?a.map(v=>(v/a[0]-1)*100):null;
  const dRet=a=>a?a.slice(1).map((v,i)=>(v/a[i]-1)*100):[];
  const dd=a=>{if(!a)return 0;let pk=a[0],m=0;a.forEach(v=>{pk=Math.max(pk,v);m=Math.min(m,(v/pk-1)*100)});return m};
  const ret=a=>a?(a[a.length-1]/a[0]-1)*100:0;
  const pd=dRet(pv),id=dRet(ix);
  const sd=r=>{if(r.length<2)return 0;const m=r.reduce((t,v)=>t+v,0)/r.length;return Math.sqrt(r.reduce((t,v)=>t+(v-m)*(v-m),0)/(r.length-1))};
  PFD={days,dates,hold,pv,ix,pp:pctOf(pv),ip:pctOf(ix),pd,id,pret:ret(pv),iret:ret(ix),pdd:dd(pv),idd:dd(ix),pvol:sd(pd),best:pd.length?Math.max(...pd):0,worst:pd.length?Math.min(...pd):0,upDays:pd.filter(v=>v>0).length};
  return PFD;
}
const sgn=v=>(v>0?'+':v<0?'−':'')+F.fmtNumber(Math.abs(v),2)+'%';
function pfW(id){return Math.max(260,Math.round($(id).clientWidth||600))}
function pfKpis(){
  const P=PFD,has=!!P.pv,rl=PF_RANGES.find(a=>a[0]===pfRange)[1].toLowerCase();
  const k=(lab,val,cls,sub)=>'<div class="pfk"><small>'+lab+'</small><b class="'+(cls||'')+'">'+val+'</b>'+(sub?'<em>'+sub+'</em>':'')+'</div>';
  const out=P.pret-P.iret;
  $('pfKpi').innerHTML=(has?k('Your return',sgn(P.pret),ctone(P.pret),(P.pv[P.pv.length-1]-P.pv[0]>=0?'+':'−')+'$'+F.fmtNumber(Math.abs(P.pv[P.pv.length-1]-P.pv[0]),0)+' over '+rl)+k('vs a54 Index',(out>=0?'Ahead by ':'Behind by ')+F.fmtNumber(Math.abs(out),2)+' pts',ctone(out),'Index '+sgn(P.iret)):k('a54 Index',sgn(P.iret),ctone(P.iret),'over '+rl)+k('Your portfolio','No holdings','', 'Add one below'))+
    (has?k('Best day',sgn(P.best),'cu')+k('Worst day',sgn(P.worst),'cd')+k('Up days',P.upDays+' of '+P.pd.length)+k('Deepest dip',sgn(P.pdd),P.pdd<0?'cd':'','from a high'):k('Index deepest dip',sgn(P.idd),'cd'));
}
function pfLine(){
  const P=PFD,W=pfW('pfLine'),H=Math.round(Math.min(300,Math.max(200,W*.42))),pL=48,pR=16,pT=16,pB=28;
  const series=[];
  if(pfMode==='pct'){if(P.pp)series.push({k:'pf',a:P.pp,c:PF_COL.pf,lab:'Your portfolio'});if(P.ip)series.push({k:'ix',a:P.ip,c:PF_COL.ix,lab:'a54 Index'})}
  else{if(P.pv)series.push({k:'pf',a:P.pv,c:PF_COL.pf,lab:'Your portfolio'});else if(P.ix)series.push({k:'ix',a:P.ix,c:PF_COL.ix,lab:'a54 Index (points)'})}
  if(!series.length){$('pfLine').innerHTML='<p class="empty">No data yet.</p>';return}
  const all=series.flatMap(s=>s.a).concat(pfMode==='pct'?[0]:[]),mn0=Math.min(...all),mx0=Math.max(...all),pad=(mx0-mn0||1)*.08,mn=mn0-pad,mx=mx0+pad,n=series[0].a.length;
  const X=i=>pL+i/(n-1)*(W-pL-pR),Y=v=>pT+(1-(v-mn)/(mx-mn))*(H-pT-pB);
  const fmtY=v=>pfMode==='pct'?(v>0?'+':'')+F.fmtNumber(v,1)+'%':(series[0].k==='pf'?'$'+F.fmtCompact(v):F.fmtNumber(v,0));
  const ticks=[0,1,2,3,4].map(i=>mn+(mx-mn)*i/4);
  const grid=ticks.map(v=>'<line class="pg" x1="'+pL+'" x2="'+(W-pR)+'" y1="'+Y(v).toFixed(1)+'" y2="'+Y(v).toFixed(1)+'"/><text class="py" x="'+(pL-8)+'" y="'+(Y(v)+4).toFixed(1)+'" text-anchor="end">'+fmtY(v)+'</text>').join('')+(pfMode==='pct'&&mn<0&&mx>0?'<line class="pz" x1="'+pL+'" x2="'+(W-pR)+'" y1="'+Y(0).toFixed(1)+'" y2="'+Y(0).toFixed(1)+'"/>':'');
  const xl=[0,Math.round((n-1)/2),n-1].map(i=>'<text class="py" x="'+X(i).toFixed(1)+'" y="'+(H-8)+'" text-anchor="'+(i===0?'start':i===n-1?'end':'middle')+'">'+(i===n-1?'Today':P.dates[i].toLocaleDateString('en-GB',{day:'numeric',month:'short'}))+'</text>').join('');
  const paths=series.map((s,si)=>{const d='M'+s.a.map((v,i)=>X(i).toFixed(1)+','+Y(v).toFixed(1)).join('L');
    return (si===0?'<path d="'+d+'L'+X(n-1).toFixed(1)+','+(H-pB)+'L'+pL+','+(H-pB)+'Z" fill="url(#pfFill)" class="pfa"/>':'')+'<path class="pfl" d="'+d+'" pathLength="1" stroke="'+s.c+'" style="animation-delay:'+(si*.25)+'s"/><circle class="pfh" r="5" fill="'+s.c+'" style="offset-path:path(\''+d+'\');animation-delay:'+(si*.25)+'s"/>'}).join('');
  $('pfLine').innerHTML='<div class="pflg">'+series.map(s=>'<span><i style="background:'+s.c+'"></i>'+s.lab+' <b class="'+(pfMode==='pct'?ctone(s.a[n-1]):'')+'">'+(pfMode==='pct'?sgn(s.a[n-1]):fmtY(s.a[n-1]))+'</b></span>').join('')+'</div><svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" role="img" aria-label="'+esc(series.map(s=>s.lab+' '+(pfMode==='pct'?sgn(s.a[n-1]):fmtY(s.a[n-1]))).join(', '))+'"><defs><linearGradient id="pfFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ff7a1a" stop-opacity=".28"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></linearGradient></defs>'+grid+xl+paths+'<g class="pfx0" style="display:none"><line y1="'+pT+'" y2="'+(H-pB)+'"/>'+series.map(s=>'<circle r="5" fill="'+s.c+'"/>').join('')+'</g></svg>';
  const svg=$('pfLine').querySelector('svg'),g=svg.querySelector('.pfx0'),tip=$('pfTip');
  const move=e=>{const r=svg.getBoundingClientRect(),i=Math.max(0,Math.min(n-1,Math.round((e.clientX-r.left-pL)/(W-pL-pR)*(n-1)))),x=X(i);g.style.display='';g.querySelector('line').setAttribute('x1',x);g.querySelector('line').setAttribute('x2',x);
    g.querySelectorAll('circle').forEach((c,k)=>{c.setAttribute('cx',x);c.setAttribute('cy',Y(series[k].a[i]))});
    tip.hidden=false;tip.innerHTML='<b>'+(i===n-1?'Today':P.dates[i].toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}))+'</b>'+series.map(s=>'<span><i style="background:'+s.c+'"></i>'+s.lab+'<em class="'+(pfMode==='pct'?ctone(s.a[i]):'')+'">'+(pfMode==='pct'?sgn(s.a[i]):fmtY(s.a[i]))+'</em></span>').join('');
    const pr=$('pfLine').getBoundingClientRect();tip.style.left=Math.max(0,Math.min(pr.width-tip.offsetWidth,x+(x>W/2?-tip.offsetWidth-12:12)))+'px';tip.style.top='40px'};
  svg.onpointermove=svg.onpointerdown=move;svg.onpointerleave=e=>{if(e.pointerType==='mouse'){g.style.display='none';tip.hidden=true}};
}
function pfBars(){
  const P=PFD,W=pfW('pfBars'),H=170,pL=40,pR=8,pT=12,pB=24,monthly=P.days>45;
  let rows;
  const base=P.pv||P.ix,who=P.pv?'Your portfolio':'a54 Index';
  if(monthly){
    const buckets=new Map();P.dates.forEach((d,i)=>{if(i===0)return;const key=d.getFullYear()*12+d.getMonth();const b=buckets.get(key)||{first:i,last:i,d};b.last=i;buckets.set(key,b)});
    rows=[...buckets.values()].map(b=>{const start=b.first>0?b.first-1:b.first;return {lab:MONTHS[b.d.getMonth()],v:(base[b.last]/base[start]-1)*100,iv:P.ix?(P.ix[b.last]/P.ix[start]-1)*100:null}});
  }else rows=(P.pv?P.pd:P.id).map((v,i)=>({lab:P.dates[i+1].toLocaleDateString('en-GB',P.days<=7?{weekday:'short'}:{day:'numeric'}),v,iv:P.pv?P.id[i]:null}));
  $('pfBarsT').textContent=(monthly?'Monthly':'Daily')+' gains and losses · '+who;
  const m=Math.max(...rows.map(r=>Math.max(Math.abs(r.v),Math.abs(r.iv||0))),.1),n=rows.length,bw=(W-pL-pR)/n,Z=pT+(H-pT-pB)/2,S=(H-pT-pB)/2/m;
  const lblEvery=Math.max(1,Math.ceil(n/Math.max(4,Math.floor((W-pL-pR)/34))));
  const bars=rows.map((r,i)=>{const x=pL+i*bw,h=Math.abs(r.v)*S,y=r.v>=0?Z-h:Z;return '<g class="pbg" style="--d:'+(i*Math.min(.04,1.2/n)).toFixed(3)+'s"><title>'+r.lab+': '+sgn(r.v)+(r.iv!=null?' · Index '+sgn(r.iv):'')+'</title><rect class="pb '+(r.v>=0?'u':'d')+'" x="'+(x+bw*.16).toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+Math.max(1.5,bw*.68).toFixed(1)+'" height="'+Math.max(1,h).toFixed(1)+'" rx="'+Math.min(4,bw*.2).toFixed(1)+'"/>'+(r.iv!=null?'<line class="pbi" x1="'+(x+bw*.1).toFixed(1)+'" x2="'+(x+bw*.9).toFixed(1)+'" y1="'+(Z-r.iv*S).toFixed(1)+'" y2="'+(Z-r.iv*S).toFixed(1)+'"/>':'')+(i%lblEvery===0?'<text class="py" x="'+(x+bw/2).toFixed(1)+'" y="'+(H-6)+'" text-anchor="middle">'+r.lab+'</text>':'')+'</g>'}).join('');
  $('pfBars').innerHTML='<svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" role="img" aria-label="'+esc((monthly?'Monthly':'Daily')+' returns')+'"><line class="pz" x1="'+pL+'" x2="'+(W-pR)+'" y1="'+Z+'" y2="'+Z+'"/><text class="py" x="'+(pL-6)+'" y="'+(pT+8)+'" text-anchor="end">+'+F.fmtNumber(m,1)+'%</text><text class="py" x="'+(pL-6)+'" y="'+(H-pB)+'" text-anchor="end">−'+F.fmtNumber(m,1)+'%</text>'+bars+'</svg>'+(P.pv?'<p class="pfcap"><i class="sw u"></i>Up <i class="sw d"></i>Down <i class="sw ix"></i>a54 Index the same '+(monthly?'month':'day')+'</p>':'');
}
function pfDonut(){
  const P=PFD;if(!P.pv){$('pfDonut').innerHTML='<p class="empty">Add holdings to see how your money is spread.</p>';return}
  const g=new Map();P.hold.forEach(h=>{const key=pfAlloc==='holding'?h.s.ticker:pfAlloc==='sector'?h.s.sector:h.s.exchangeCode;g.set(key,(g.get(key)||0)+h.now)});
  const tot=[...g.values()].reduce((t,v)=>t+v,0),parts=[...g.entries()].sort((a,b)=>b[1]-a[1]).map(([k,v],i)=>({k,v,p:v/tot,c:pfAlloc==='sector'&&HUES[k]&&!HUES[k].startsWith('var')?HUES[k]:PF_PAL[i%PF_PAL.length]}));
  const R=78,r=52,C=2*Math.PI*((R+r)/2),sw=R-r;let off=0;
  const arcs=parts.map((p,i)=>{const len=p.p*C,s='<circle class="dn" cx="100" cy="100" r="'+((R+r)/2)+'" stroke="'+p.c+'" stroke-width="'+sw+'" stroke-dasharray="'+Math.max(0,len-1.5).toFixed(2)+' '+(C-len+1.5).toFixed(2)+'" stroke-dashoffset="'+(-off).toFixed(2)+'" style="animation-delay:'+(i*.08)+'s"><title>'+esc(p.k)+' '+F.fmtNumber(p.p*100,1)+'%</title></circle>';off+=len;return s}).join('');
  $('pfDonut').innerHTML='<div class="dnw"><svg viewBox="0 0 200 200" class="dnsvg" role="img" aria-label="Allocation by '+pfAlloc+'"><g transform="rotate(-90 100 100)">'+arcs+'</g><text x="100" y="96" text-anchor="middle" class="dnv">$'+F.fmtCompact(tot)+'</text><text x="100" y="116" text-anchor="middle" class="dnl">'+parts.length+' '+(pfAlloc==='holding'?'holdings':pfAlloc==='sector'?'sectors':'exchanges')+'</text></svg><ul class="dnlg">'+parts.map(p=>'<li><i style="background:'+p.c+'"></i><span>'+esc(p.k)+'</span><b>'+F.fmtNumber(p.p*100,1)+'%</b></li>').join('')+'</ul></div>';
}
function pfContrib(){
  const P=PFD;if(!P.pv){$('pfContrib').innerHTML='<p class="empty">Add holdings to see which ones moved your portfolio.</p>';return}
  const start=P.pv[0],rows=P.hold.map(h=>({t:h.s.ticker,n:h.s.name,c:(h.now-h.start)/start*100,r:(h.now/h.start-1)*100})).sort((a,b)=>b.c-a.c),m=Math.max(...rows.map(r=>Math.abs(r.c)),.01);
  $('pfContrib').innerHTML=rows.map((r,i)=>'<div class="ctr" style="--d:'+(i*.06)+'s"><span class="ctn"><b>'+esc(r.t)+'</b><small>'+sgn(r.r)+' price</small></span><span class="ctb"><i class="'+(r.c>=0?'u':'d')+'" style="--w:'+(Math.abs(r.c)/m*50).toFixed(1)+'%"></i></span><em class="'+ctone(r.c)+'">'+(r.c>=0?'+':'−')+F.fmtNumber(Math.abs(r.c),2)+' pts</em></div>').join('');
}
function pfHeat(){
  // month by month this year: portfolio row and a54 Index row
  const y=you(),yd=ytdDays(),dates=pfDates(yd);
  const hold=y.holdings.map(h=>{const s=findStock(h.k);return s?stockHist(s,yd).map(p=>usd(p*h.q,s.currency)):null}).filter(Boolean);
  const pv=hold.length?dates.map((_,i)=>hold.reduce((t,a)=>t+a[i],0)):null;
  if(!IDX)computeIndex();
  const ix=IDX?(()=>{const cs=IDX.cons.map(c=>({w:c.w,h:stockHist(c.s,yd)}));return dates.map((_,i)=>cs.reduce((t,c)=>t+c.w*(c.h[i]/c.h[c.h.length-1]),0))})():null;
  const mret=a=>{if(!a)return null;const out=new Array(12).fill(null);for(let m=0;m<12;m++){const yr0=dates[dates.length-1].getFullYear(),idx=dates.map((d,i)=>i>0&&d.getFullYear()===yr0&&d.getMonth()===m?i:-1).filter(i=>i>=0);if(!idx.length)continue;const s=idx[0]>0?idx[0]-1:idx[0];out[m]=(a[idx[idx.length-1]]/a[s]-1)*100}return out};
  const rows=[['Your portfolio',mret(pv)],['a54 Index',mret(ix)]].filter(r=>r[1]);
  const all=rows.flatMap(r=>r[1].filter(v=>v!=null)),m=Math.max(...all.map(Math.abs),.5);
  const cell=v=>{if(v==null)return '<td class="na"></td>';const a=Math.min(1,Math.abs(v)/m);return '<td style="--a:'+(.12+a*.75).toFixed(2)+'" class="'+(v>=0?'u':'d')+'" title="'+sgn(v)+'">'+(v>0?'+':v<0?'−':'')+F.fmtNumber(Math.abs(v),1)+'</td>'};
  const yr=r=>{const a=r[1].filter(v=>v!=null).reduce((t,v)=>t*(1+v/100),1);return (a-1)*100};
  $('pfHeat').innerHTML='<div class="hmw"><table class="hm"><thead><tr><th></th>'+MONTHS.map(x=>'<th>'+x+'</th>').join('')+'<th>Year</th></tr></thead><tbody>'+rows.map(r=>'<tr><th>'+r[0]+'</th>'+r[1].map(cell).join('')+'<td class="yr '+ctone(yr(r))+'">'+sgn(yr(r))+'</td></tr>').join('')+'</tbody></table></div><p class="pfcap">% change each month · greener is better, redder is worse</p>';
}
function renderPerf(){
  if(!$('pfx'))return;
  $('pfRng').innerHTML=PF_RANGES.map(([k,l])=>'<button type="button" data-pr="'+k+'" aria-pressed="'+(pfRange===k)+'" title="'+l+'">'+k+'</button>').join('');
  $('pfModeB').innerHTML='<button type="button" data-pm="pct" aria-pressed="'+(pfMode==='pct')+'">% change</button><button type="button" data-pm="val" aria-pressed="'+(pfMode==='val')+'">Value</button>';
  $('pfAllocB').innerHTML=[['holding','Holding'],['sector','Sector'],['exchange','Exchange']].map(([k,l])=>'<button type="button" data-pa="'+k+'" aria-pressed="'+(pfAlloc===k)+'">'+l+'</button>').join('');
  $('pfRangeL').textContent=PF_RANGES.find(a=>a[0]===pfRange)[1]+' · in US dollars';
  pfCompute();pfKpis();pfLine();pfBars();pfDonut();pfContrib();pfHeat();
}
$('pfx').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.pr){pfRange=b.dataset.pr;store.set('a54-pf-range',pfRange);renderPerf()}
  if(b.dataset.pm){pfMode=b.dataset.pm;pfLine();$('pfModeB').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.pm===pfMode)))}
  if(b.dataset.pa){pfAlloc=b.dataset.pa;pfDonut();$('pfAllocB').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.pa===pfAlloc)))}});
let pfRT=0;addEventListener('resize',()=>{clearTimeout(pfRT);pfRT=setTimeout(()=>{if(de.classList.contains('open'))renderPerf()},200)});
/* ---------- You: portfolio & watchlist ---------- */
const SAMPLE={name:'Guest investor',holdings:[{k:'NSE:SCOM',q:40000},{k:'JSE:NPN',q:60},{k:'GSE:MTNGH',q:50000},{k:'CSE:ATW',q:150},{k:'NGX:GTCO',q:120000},{k:'JSE:GFI',q:300}]};
const you=()=>store.get('a54-you',SAMPLE);
const saveYou=y=>{store.set('a54-you',y);if(view==='you')renderYou();renderAcct()};
const watchlist=()=>store.get('a54-watchlist',['SCOM','GFI','DANGCEM','ATW']);
function toggleWatch(t){const w=watchlist();const on=!w.includes(t);store.set('a54-watchlist',on?[...w,t]:w.filter(x=>x!==t));if(view==='you')renderYou();return on}
const savedStories=()=>store.get('a54-saved',[]);
function initials(n){return (n||'?').split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase()}
function renderAcct(){const y=you();$('dkAv').textContent=initials(y.name);$('dkAccT').textContent=y.name}
function renderYou(){
  const y=you();let val=0,day=0;
  const rows=y.holdings.map(h=>{const s=findStock(h.k);if(!s)return '';const v=usd(s.price*h.q,s.currency),d=v-v/(1+s.change24h/100);val+=v;day+=d;
    return '<div class="fav"><span class="fart" style="background:'+HUES[s.sector]+'">'+esc(s.ticker.slice(0,5))+'</span><div data-go="stock:'+h.k+'"><b>'+esc(s.name)+'</b><span>'+h.q.toLocaleString()+' shares · '+esc(s.currency)+' '+F.fmtPrice(s.price)+'</span></div><div class="rt"><b>$'+F.fmtNumber(v,0)+'</b><span class="'+tone(s.change24h)+'">'+pct(s.change24h)+'</span></div><button class="fbtn" data-rm="'+h.k+'" aria-label="Remove '+esc(s.name)+'">×</button></div>'}).join('');
  $('holds').innerHTML=rows||'<p class="empty">No holdings yet. Add one below or tap + on any stock.</p>';
  $('pName').textContent=y.name;$('av').textContent=initials(y.name);$('cName').textContent=y.name.toUpperCase();$('nameIn').value=y.name;
  $('pv').textContent='$'+F.fmtNumber(val,0);$('pvd').innerHTML='<span class="'+tone(day)+'">'+(day>=0?'+':'−')+'$'+F.fmtNumber(Math.abs(day),0)+' today</span>';
  $('tier').textContent=val>250000?'Gold member':val>50000?'Copper member':'Starter';
  $('stVal').textContent='$'+F.fmtCompact(val);$('stDay').innerHTML='<span class="'+tone(day)+'">'+(day>=0?'+':'−')+'$'+F.fmtCompact(Math.abs(day))+'</span>';
  $('stHold').textContent=y.holdings.length;
  const w=watchlist();$('stWatch').textContent=w.length;
  renderPerf();
  $('watch').innerHTML=w.map(t=>{const s=findStock(t);if(!s)return '';return '<div class="fav"><span class="fart" style="background:'+HUES[s.sector]+'">'+esc(s.ticker.slice(0,5))+'</span><div data-go="stock:'+stockKey(s)+'"><b>'+esc(s.name)+'</b><span>'+esc(s.exchangeCode)+' · '+esc(s.currency)+' '+F.fmtPrice(s.price)+' · <em class="'+tone(s.change24h)+'" style="font-style:normal">'+pct(s.change24h)+'</em></span></div><button class="fbtn on" data-unw="'+esc(t)+'" aria-label="Remove from watchlist">★</button></div>'}).join('')||'<p class="empty">Tap ★ on any stock to watch it.</p>';
  const sv=savedStories();
  $('saved').innerHTML=sv.map(sl=>{const a=D.arts.find(x=>x.slug===sl);if(!a)return '';return '<div class="fav"><span class="fart" style="background:'+(HUES[a.category]||'var(--A)')+'">♥</span><div data-go="story:'+esc(a.slug)+'"><b>'+esc(a.headline)+'</b><span>'+esc(a.category)+' · '+a.readingMinutes+' min</span></div><button class="fbtn on" data-unsave="'+esc(sl)+'" aria-label="Remove saved story">♥</button></div>'}).join('')||'<p class="empty">Tap ♥ on a story to save it here.</p>';
  const mg=store.get('a54-mortgages',[]);
  $('mortg').innerHTML=mg.map(m=>'<div class="fav"><span class="fart" style="background:var(--A)">🏠</span><div data-go="tool:mortgage:'+esc(m.countries.join(','))+'"><b>'+esc(m.countries.map(c=>flagOf(c)+' '+(A.COUNTRY_BY_SLUG.get(c)?.name||c)).join(' · '))+'</b><span>'+esc(m.priceCurrency)+' '+F.fmtNumber(m.price,0)+' · '+m.downPct+'% down · '+m.tenure+'y'+(m.cheapest?' · cheapest '+esc(A.COUNTRY_BY_SLUG.get(m.cheapest)?.name||''):'')+'</span></div><button class="fbtn" data-unm="'+esc(m.id)+'" aria-label="Delete comparison">×</button></div>').join('')||'<p class="empty">Use “Save comparison” in the mortgage calculator.</p>';
  $('ahT').innerHTML=[...D.stocks].sort((a,b)=>a.name.localeCompare(b.name)).map(s=>'<option value="'+stockKey(s)+'">'+esc(s.name)+' ('+esc(s.ticker)+')</option>').join('');
}
$('drawer').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.rm){const y=you();y.holdings=y.holdings.filter(h=>h.k!==b.dataset.rm);saveYou(y)}
  if(b.dataset.unw){toggleWatch(b.dataset.unw)}
  if(b.dataset.unsave){store.set('a54-saved',savedStories().filter(s=>s!==b.dataset.unsave));renderYou()}
  if(b.dataset.unm){store.set('a54-mortgages',store.get('a54-mortgages',[]).filter(m=>m.id!==b.dataset.unm));renderYou()}});
$('addHold').onsubmit=e=>{e.preventDefault();const k=$('ahT').value,q=Math.round(+$('ahQ').value);if(!k||!(q>0)){toast('Enter a number of shares');return}const y=you();const h=y.holdings.find(x=>x.k===k);if(h)h.q+=q;else y.holdings.push({k,q});$('ahQ').value='';saveYou(y);toast('Holding added',findStock(k)?.name)};
$('nameForm').onsubmit=e=>{e.preventDefault();const y=you();y.name=$('nameIn').value.trim()||'Guest investor';saveYou(y);toast('Name saved')};
$('youReset').onclick=()=>{store.set('a54-you',SAMPLE);renderYou();renderAcct();toast('Sample portfolio restored')};

/* ---------- News ---------- */
function newsArt(a,h,big){if(a.coverImage)return '<img class="cvimg" src="'+esc(a.coverImage)+'" alt="" loading="lazy" style="display:block;width:100%;aspect-ratio:400/'+h+';object-fit:cover">';return art({hue:HUES[a.category],h,series:series(a.id,100,a.category==='Commodities'?-6:8),emoji:a.countryTags.slice(0,3).map(flagOf).join(' '),emoS:h>500?60:34,emoY:h>500?90:50,big})}
function renderNews(){
  const arts=D.arts;
  $('ncar').innerHTML=arts.slice(0,6).map(a=>'<div class="cov" role="button" tabindex="0" data-go="story:'+esc(a.slug)+'">'+newsArt(a,600)+'<div class="cinfo"><span class="cat">'+esc(a.category)+'</span><h3>'+esc(a.headline)+'</h3><span class="meta">'+F.fmtDate(a.publishedAt||a.updatedAt,{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})+' · '+a.readingMinutes+' min read</span><div class="acts"><span class="pbtn" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span></div></div></div>').join('')||'<p class="empty">No stories published yet. Open the Newsroom desk to write one.</p>';
  const cats=[...new Set(arts.map(a=>a.category))];
  $('nsecs').innerHTML=cats.map(c=>{const l=arts.filter(a=>a.category===c);if(!l.length)return '';return '<div class="sec">'+esc(c)+' <small>'+l.length+' '+(l.length>1?'stories':'story')+'</small></div><div class="nsec">'+l.map(a=>'<button class="nth" data-go="story:'+esc(a.slug)+'"><span class="im">'+newsArt(a,270)+'</span><b>'+esc(a.headline)+'</b><span>'+a.readingMinutes+' min · '+a.countryTags.slice(0,3).map(flagOf).join(' ')+'</span></button>').join('')+'</div>'}).join('');
  const nb=$('newsBadge');nb.hidden=!arts.length;nb.textContent=String(Math.min(9,arts.length));
}
const scrollCar=(id,d)=>$(id).scrollBy({left:d*($(id).firstElementChild?.offsetWidth+14||300),behavior:'smooth'});
$('ncarL').onclick=()=>scrollCar('ncar',-1);$('ncarR').onclick=()=>scrollCar('ncar',1);$('carL').onclick=()=>scrollCar('car',-1);$('carR').onclick=()=>scrollCar('car',1);
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList?.contains('cov'))go(e.target.dataset.go)});
$('deskBtn').onclick=()=>go('admin');

/* ---------- Exchange rates drawer ---------- */
const CUR_NAMES={USD:'US dollar',ZAR:'South African rand',NGN:'Nigerian naira',KES:'Kenyan shilling',GHS:'Ghanaian cedi',EGP:'Egyptian pound',MAD:'Moroccan dirham',XOF:'West African CFA franc',XAF:'Central African CFA franc',BWP:'Botswana pula',NAD:'Namibian dollar',LSL:'Lesotho loti',SZL:'Eswatini lilangeni',ZMW:'Zambian kwacha',MUR:'Mauritian rupee',ZWG:'Zimbabwe Gold',RWF:'Rwandan franc',UGX:'Ugandan shilling',TZS:'Tanzanian shilling',ETB:'Ethiopian birr',DZD:'Algerian dinar',TND:'Tunisian dinar',LYD:'Libyan dinar',MRU:'Mauritanian ouguiya',GNF:'Guinean franc',SLE:'Sierra Leonean leone',LRD:'Liberian dollar',GMD:'Gambian dalasi',CVE:'Cape Verdean escudo',STN:'São Tomé dobra',BIF:'Burundian franc',SSP:'South Sudanese pound',CDF:'Congolese franc',SOS:'Somali shilling',ERN:'Eritrean nakfa',DJF:'Djiboutian franc',SDG:'Sudanese pound',MWK:'Malawian kwacha',MZN:'Mozambican metical',AOA:'Angolan kwanza',MGA:'Malagasy ariary',SCR:'Seychellois rupee',KMF:'Comorian franc'};
let fxCur='ZAR',fxRev=false,fxSort='az';
const fxCountries=code=>A.COUNTRIES.filter(c=>c.currency===code);
const fxFlag=code=>{const cs=fxCountries(code);return cs.length?cs.slice(0,cs.length>3?2:3).map(c=>c.flag).join('')+(cs.length>3?'<small>+'+(cs.length-2)+'</small>':''):'🌍'};
const fxNum=v=>v>=1000?F.fmtNumber(v,0):v>=10?F.fmtNumber(v,2):F.fmtNumber(v,v>=1?3:4);
const fxPct=v=>'<em class="'+tone(v)+'">'+(v>0?'▲':v<0?'▼':'•')+' '+F.fmtNumber(Math.abs(v),2)+'%</em>';
function fxConvert(){
  const q=D.fxT[fxCur];if(!q)return;
  const amt=parseFloat(String($('fxAmt').value).replace(/[^0-9.]/g,''))||0;
  const out=fxRev?amt/q.perUsd:amt*q.perUsd;
  $('fxOut').textContent=fxNum(out);
  $('fxFromC').innerHTML=fxRev?(fxFlag(fxCur).replace(/<small>.*<\/small>/,'')+' '+fxCur):'🇺🇸 USD';
  $('fxRate').innerHTML=fxRev?'1 '+fxCur+' = $'+fxNum(1/q.perUsd):'1 USD = '+fxNum(q.perUsd)+' '+fxCur+' · 1 '+fxCur+' = $'+fxNum(1/q.perUsd);
  $('fxCur').querySelectorAll('option').forEach(o=>o.textContent=(fxRev?'US dollar (USD)':(CUR_NAMES[o.value]||o.value)+' ('+o.value+')'));
  $('fxCur').disabled=false;
}
function renderFx(){
  const list=D.fx.filter(q=>q.code!=='USD');if(!list.length)return;
  if(!$('fxCur').options.length){$('fxCur').innerHTML=list.map(q=>'<option value="'+q.code+'">'+esc((CUR_NAMES[q.code]||q.code)+' ('+q.code+')')+'</option>').join('');$('fxCur').value=fxCur}
  fxConvert();
  const live=list.filter(q=>q.ytdChange!==0);
  const best=[...live].sort((a,b)=>b.ytdChange-a.ytdChange)[0],worst=[...live].sort((a,b)=>a.ytdChange-b.ytdChange)[0];
  const up=live.filter(q=>q.change24h>0).length,dn=live.filter(q=>q.change24h<0).length;
  $('fxHi').innerHTML=(best?'<div class="fxc up"><span>Strongest this year</span><b>'+fxFlag(best.code)+' '+best.code+'</b>'+fxPct(best.ytdChange)+'</div>':'')+(worst?'<div class="fxc dn"><span>Weakest this year</span><b>'+fxFlag(worst.code)+' '+worst.code+'</b>'+fxPct(worst.ytdChange)+'</div>':'')+'<div class="fxc"><span>Today vs the dollar</span><b>'+up+' up · '+dn+' down</b><em>'+(list.length)+' currencies</em></div>';
  const q=$('fxQ').value.trim().toLowerCase();
  let rows=list.filter(x=>!q||(x.code+' '+(CUR_NAMES[x.code]||'')+' '+fxCountries(x.code).map(c=>c.name).join(' ')).toLowerCase().includes(q));
  rows.sort(fxSort==='up'?(a,b)=>b.ytdChange-a.ytdChange:fxSort==='dn'?(a,b)=>a.ytdChange-b.ytdChange:(a,b)=>(CUR_NAMES[a.code]||a.code).localeCompare(CUR_NAMES[b.code]||b.code));
  $('fxList').innerHTML=rows.map(x=>{const cs=fxCountries(x.code);return '<button class="fxr'+(x.code===fxCur?' on':'')+'" data-fx="'+x.code+'"><span class="fxf">'+fxFlag(x.code)+'</span><span class="fxn"><b>'+x.code+'</b><span><i>'+esc(CUR_NAMES[x.code]||'')+'</i><u> · '+esc(cs.map(c=>c.name).slice(0,4).join(', ')+(cs.length>4?' +'+(cs.length-4)+' more':''))+'</u></span></span><span class="fxv"><b>'+fxNum(x.perUsd)+'</b><span>1 '+x.code+' = $'+fxNum(1/x.perUsd)+'</span></span><span class="fxch">'+fxPct(x.change24h)+'<span class="ytd">'+(x.ytdChange?fxPct(x.ytdChange):'<em>pegged</em>')+'</span></span></button>'}).join('')||'<p class="empty">No currency matches “'+esc(q)+'”.</p>';
  $('fxS').textContent='US dollar against '+list.length+' African currencies · '+new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
}
$('fxAmt').oninput=fxConvert;
$('fxCur').onchange=()=>{fxCur=$('fxCur').value;renderFx()};
$('fxSwap').onclick=()=>{fxRev=!fxRev;$('fxSwap').classList.toggle('rev',fxRev);fxConvert()};
$('fxQ').oninput=renderFx;
$('fxSort').onclick=e=>{const b=e.target.closest('button');if(!b)return;fxSort=b.dataset.s;$('fxSort').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderFx()};
/* ---------- website tour (10 slides) ---------- */
const TOUR_KEY='a54-tour-done';
const atSlides=[...document.querySelectorAll('#atour .ats')],AT_N=atSlides.length;
let atCur=0,atTimers=[],atBuilt=false,atLast=null;
function atBuild(){
  if(atBuilt)return;atBuilt=true;
  $('atMap').innerHTML='<path class="land" d="'+pth(MAIN)+'"/><path class="land2" d="'+pth(MADA)+'"/>'+Object.entries(SITES).map(([c,[a,b]],i)=>'<circle class="pr" cx="'+px(a)+'" cy="'+py(b)+'" r="7" style="animation-delay:'+(1.8+i*.15)+'s"/><circle class="pt" cx="'+px(a)+'" cy="'+py(b)+'" r="8" style="animation-delay:'+(1+i*.1)+'s"/>').join('');
  const st=(D.stocks||[]).slice(0,30);
  const chip=x=>'<span><b>'+esc(x.ticker)+'</b><small>'+F.fmtNumber(x.price,2)+'</small><em class="'+(x.change24h>=0?'u':'d')+'">'+(x.change24h>=0?'▲':'▼')+' '+F.fmtNumber(Math.abs(x.change24h),2)+'%</em></span>';
  const fake=[['NPN',5646,1.03],['MTN',152,-.4],['DANGCEM',480,2.1],['SCOM',27.4,.8],['CIB',81.2,-1.2],['ZCCM',42,1.7],['GFI',743,2.43],['SBK',231,.35],['ATW',590,-.6],['DELTA',1.12,1.1]].map(([t,p,c])=>({ticker:t,price:p,change24h:c}));
  const src=st.length>=10?st:fake;
  ['atTk1','atTk2','atTk3'].forEach((id,k)=>{const part=src.slice(k*3).concat(src.slice(0,k*3)).slice(0,10).map(chip).join('');$(id).innerHTML=part+part});
  const ex=(D.ex||[]).slice(0,15);
  const exs=ex.length?ex.map(e=>({c:e.code,v:e.change24h!=null?e.change24h:(e.indexChange||0)})):['JSE','NGX','NSE','GSE','BRVM','EGX','CSE','ZSE','VFEX','LuSE','BSE','SEM','DSE','USE','RSE'].map((c,i)=>({c,v:[.8,-.3,.5,1.2,.2,-.6,.4,1.6,.9,2.1,-.2,.3,.1,-.4,.6][i]}));
  $('atEx').innerHTML=exs.map((e,i)=>'<b class="'+(e.v>=0?'u':'d')+'" style="animation-delay:'+(i*.06)+'s">'+esc(e.c)+'<small>'+(e.v>=0?'▲':'▼')+' '+F.fmtNumber(Math.abs(e.v||0),2)+'%</small></b>').join('');
  const fxs=['ZAR','NGN','KES','ZMW','GHS'].map(c=>D.fxT[c]).filter(Boolean);
  $('atFxRows').innerHTML=fxs.slice(0,3).map((q,i)=>'<div style="animation-delay:'+(.3+i*.15)+'s"><span>'+fxFlag(q.code).replace(/<small>.*<\/small>/,'')+' '+q.code+'</span><span>'+fxNum(q.perUsd)+'</span><span style="color:'+(q.ytdChange>=0?'#34d399':'#f87171')+'">'+(q.ytdChange>=0?'▲':'▼')+' '+F.fmtNumber(Math.abs(q.ytdChange),1)+'%</span></div>').join('');
  const card=['ZAR','NGN','KES','ZMW','GHS','EGP','MAD'].map(c=>D.fxT[c]).filter(Boolean);
  $('atCard').insertAdjacentHTML('beforeend',card.map((q,i)=>'<i style="animation-delay:'+(.4+i*.18)+'s"><span>'+q.code+'</span><span>'+fxNum(q.perUsd)+'</span><em class="'+(q.change24h<0?'d':'')+'">'+(q.change24h>=0?'▲':'▼')+'</em></i>').join(''));
  $('atChips').innerHTML=card.slice(0,5).map((q,i)=>'<span style="animation-delay:'+(i*.12)+'s">✓ '+q.code+'</span>').join('');
  const arts=(D.arts||[]).filter(a=>a.coverImage).slice(0,3);
  const nw=arts.map(a=>({t:a.headline,img:a.coverImage,c:a.category})).concat([{t:'Day 1 of 21: Stocks, shares and stock exchanges',img:'/series/day-01.jpg',c:'Investor Series'},{t:'Day 2 of 21: Market lingo made simple',img:'/series/day-02.jpg',c:'Investor Series'},{t:'Day 3 of 21: Dividends explained',img:'/series/day-03.jpg',c:'Investor Series'}]).slice(0,3);
  $('atNews').innerHTML=nw.map((a,i)=>'<div style="animation-delay:'+(i*.2)+'s"><i style="background-image:url(\''+String(a.img).replace(/'/g,'%27')+'\')"></i><span><b>'+esc(String(a.t).slice(0,70))+'</b><small>'+esc(a.c||'News')+(i===0?' · listening <span class="eq"><u></u><u style="animation-delay:.2s"></u><u style="animation-delay:.4s"></u></span>':'')+'</small></span></div>').join('');
  $('atSeries').insertAdjacentHTML('afterbegin',[[-96,-12],[-48,-6],[0,0],[48,6],[96,12]].map(([x,r],i)=>'<div class="abn" style="--x:'+x+'px;--r:'+r+'deg;z-index:'+(3-Math.abs(i-2))+';background-image:url(/series/day-0'+(i+1)+'.jpg);animation-delay:'+(i*.12)+'s"></div>').join(''));
  const vc=['#7c2d12','#14532d','#1e3a8a','#581c87'],vt=['Copper boom in Zambia','Nigeria fintech funding','Kenya power exports','JSE week ahead'];
  const v=vc.map((c,i)=>'<div style="background:linear-gradient(180deg,'+c+',#0b0806)">'+vt[i]+'</div>').join('');$('atStrip').innerHTML=v+v;
  $('atBars').innerHTML=atSlides.map(()=>'<i></i>').join('');
}
function atClear(){atTimers.forEach(clearInterval);atTimers=[]}
function atLive(i){
  atClear();
  if(i===4){const cs=['ZAR','NGN','KES','ZMW','GHS','EGP'].filter(c=>D.fxT[c]);let k=0;const tick=()=>{const q=D.fxT[cs[k%cs.length]];if(!q)return;$('atFxV').textContent=fxNum(100*q.perUsd);$('atFxC').textContent=q.code;$('atFxV').classList.remove('atflash');void $('atFxV').offsetWidth;$('atFxV').classList.add('atflash');k++};tick();atTimers.push(setInterval(tick,1300))}
  if(i===7){let d=1;$('atDay').textContent='Day 1 of 21';atTimers.push(setInterval(()=>{d=d%21+1;$('atDay').textContent='Day '+d+' of 21'},450))}
}
function atShow(i){
  i=Math.max(0,Math.min(AT_N-1,i));
  atSlides.forEach((s,k)=>{s.classList.toggle('on',k===i);s.classList.toggle('prev',k<i);s.setAttribute('aria-hidden',String(k!==i))});
  const art=atSlides[i].querySelector('.atart');art.style.display='none';void art.offsetWidth;art.style.display='';
  [...$('atBars').children].forEach((b,k)=>b.classList.toggle('done',k<=i));
  $('atNum').textContent=(i+1)+' / '+AT_N;$('atBack').disabled=i===0;
  $('atNext').textContent=i===AT_N-1?'Start exploring':'Next';$('atSkip').hidden=i===AT_N-1;
  atCur=i;atLive(i);
}
function openTour(){atBuild();atLast=document.activeElement;$('atour').classList.add('on');$('atour').setAttribute('aria-hidden','false');atShow(0);setTimeout(()=>$('atNext').focus({preventScroll:true}),350)}
function closeTour(){store.set(TOUR_KEY,true);atClear();$('atour').classList.remove('on');$('atour').setAttribute('aria-hidden','true');if(atLast&&atLast.focus)atLast.focus({preventScroll:true})}
function maybeTour(delay){if(store.get(TOUR_KEY,false))return;if(location.pathname.startsWith('/admin'))return;setTimeout(()=>{if(!D.fx.length){setTimeout(()=>maybeTour(0),800);return}if(!$('atour').classList.contains('on'))openTour()},delay)}
$('atNext').onclick=()=>atCur===AT_N-1?closeTour():atShow(atCur+1);
$('atBack').onclick=()=>atShow(atCur-1);
$('atSkip').onclick=closeTour;
$('gTour').onclick=()=>{if(window.matchMedia('(max-width:1023px)').matches&&typeof setNav==='function')setNav(false,false);openTour()};
$('atour').addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.stopPropagation();closeTour()}else if(e.key==='ArrowRight')atShow(atCur+1);else if(e.key==='ArrowLeft')atShow(atCur-1);
  else if(e.key==='Tab'){const f=[...$('atour').querySelectorAll('button:not([hidden]):not([disabled])')];const a=f.indexOf(document.activeElement);if(e.shiftKey&&a<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&a===f.length-1){e.preventDefault();f[0].focus()}}
});
{let sx=null,sy=0;$('atView').addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY});$('atView').addEventListener('pointerup',e=>{if(sx==null)return;const dx=e.clientX-sx,dy=e.clientY-sy;sx=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))atShow(atCur+(dx<0?1:-1))})}
/* FX: pick 5–10 currencies and share them as a 9:16 JPEG */
const FX_PICK_KEY='a54-fx-share';
let fxPick=store.get(FX_PICK_KEY,['ZAR','NGN','KES','GHS','EGP','ZMW','BWP','MAD']);
let fxPickOrder=[];
function fxPickPaint(resort){
  const MIN=A.FX_MIN||5,MAX=A.FX_MAX||10,n=fxPick.length,ok=n>=MIN&&n<=MAX;
  const list=D.fx.filter(x=>x.code!=='USD');
  const q=$('fxpQ').value.trim().toLowerCase();
  const rows=list.filter(x=>!q||(x.code+' '+(CUR_NAMES[x.code]||'')+' '+fxCountries(x.code).map(c=>c.name).join(' ')).toLowerCase().includes(q))
    .sort((a,b)=>(fxPick.includes(b.code)-fxPick.includes(a.code))||(CUR_NAMES[a.code]||a.code).localeCompare(CUR_NAMES[b.code]||b.code));
  if(resort||!fxPickOrder.length)fxPickOrder=rows.map(x=>x.code);else rows.sort((a,b)=>fxPickOrder.indexOf(a.code)-fxPickOrder.indexOf(b.code));
  $('fxpL').innerHTML=rows.map(x=>{const on=fxPick.includes(x.code);const k=on?fxPick.indexOf(x.code)+1:'';return '<button type="button" data-pk="'+x.code+'" aria-pressed="'+on+'"'+(!on&&n>=MAX?' disabled':'')+'><i>'+k+'</i><span><b>'+fxFlag(x.code).replace(/<small>.*<\/small>/,'')+' '+x.code+'</b><small>'+esc(CUR_NAMES[x.code]||'')+'</small></span></button>'}).join('')||'<p class="fxpn">No currency matches.</p>';
  $('fxpN').className='fxpn'+(ok?'':' bad');
  $('fxpN').innerHTML=n<MIN?'Choose <b>'+MIN+' to '+MAX+'</b> currencies · <b>'+n+' picked</b>, '+(MIN-n)+' more to go':n>MAX?'<b>'+n+' picked</b> · '+MAX+' is the most':'<b>'+n+' picked</b> · up to '+MAX+' · they appear in the order you picked them';
  $('fxpGo').disabled=!ok;$('fxpGo').textContent=ok?'Make 9:16 image ('+n+')':'Pick '+MIN+' to '+MAX;
}
function openFxPick(){$('fxpQ').value='';fxPick=fxPick.filter(c=>D.fxT[c]);fxPickPaint(true);$('fxp').classList.add('on');$('fxp').setAttribute('aria-hidden','false');setTimeout(()=>$('fxpGo').focus(),200)}
function closeFxPick(){$('fxp').classList.remove('on');$('fxp').setAttribute('aria-hidden','true')}
$('fxShare').onclick=()=>{if(!D.fx.length){toast('Rates are still loading');return}openFxPick()};
$('fxpX').onclick=closeFxPick;$('fxp').onclick=e=>{if(e.target===$('fxp'))closeFxPick()};
$('fxpQ').oninput=()=>fxPickPaint(true);
$('fxpClear').onclick=()=>{fxPick=[];fxPickPaint()};
$('fxpL').onclick=e=>{const b=e.target.closest('[data-pk]');if(!b||b.disabled)return;const c=b.dataset.pk;fxPick=fxPick.includes(c)?fxPick.filter(x=>x!==c):fxPick.concat(c);store.set(FX_PICK_KEY,fxPick);fxPickPaint()};
$('fxpGo').onclick=async()=>{
  const MIN=A.FX_MIN||5,MAX=A.FX_MAX||10;if(fxPick.length<MIN||fxPick.length>MAX)return;
  store.set(FX_PICK_KEY,fxPick);closeFxPick();
  const rows=fxPick.map(c=>D.fxT[c]).filter(Boolean).map(q=>({code:q.code,name:CUR_NAMES[q.code]||q.code,countries:fxCountries(q.code).map(c=>c.name),perUsd:q.perUsd,change24h:q.change24h,ytdChange:q.ytdChange}));
  openShm('Exchange rates','1080 × 1920 JPEG · 9:16 for WhatsApp Status · '+rows.length+' currencies');$('shm').classList.add('story');
  $('shSaveT').textContent='Save JPEG';
  const now=new Date(),caption=A.fxCaption(rows,now);
  $('shWa').href='https://wa.me/?text='+encodeURIComponent(caption);
  try{const c=await A.fxCard(rows,now);$('shImg').src=c.toDataURL('image/jpeg',.9);$('shImg').alt='Exchange rates for '+rows.map(r=>r.code).join(', ');
    const name=A.fxFileName(now);
    shJob={save:()=>A.saveImage(c,name,'a54 exchange rates',{type:'image/jpeg'}),text:caption,wa:()=>A.saveImage(c,name,'a54 exchange rates',{type:'image/jpeg',text:caption,share:true})};}
  catch(err){toast('Could not make the image','Try again')}
  finally{$('shm').classList.remove('busy')}
};
$('fxList').onclick=e=>{const b=e.target.closest('[data-fx]');if(!b)return;fxCur=b.dataset.fx;$('fxCur').value=fxCur;renderFx();$('fxd').querySelector('.dbody').scrollTo({top:0,behavior:'smooth'})};

/* ---------- Back end sign-in drawer ---------- */
let admState=null;
const nextPath=()=>{try{const n=new URLSearchParams(location.search).get('next');return n&&n.startsWith('/admin')?n:null}catch(e){return null}};
async function admSession(){try{const r=await fetch('/api/admin/session',{cache:'no-store',credentials:'same-origin'});admState=await r.json()}catch(e){admState={signedIn:false}}
  $('admTabT').textContent=admState.signedIn?'Back end':'Sign in';$('admTab').setAttribute('aria-label',admState.signedIn?'Back end':'Sign in to the back end');const sm=admState.summary;const b=$('admBadge');const n=sm?sm.drafts+sm.scheduled:0;b.hidden=!(admState.signedIn&&n);b.textContent=String(Math.min(9,n));return admState}
function paintAdmin(){
  const st=admState||{signedIn:false};
  $('admOut').hidden=!!st.signedIn;$('admIn').hidden=!st.signedIn;
  $('admS').textContent=st.signedIn?'Newsroom and analytics':'Newsroom and analytics for the a54 team';
  if(!st.signedIn){setTimeout(()=>{try{$('admU').focus()}catch(e){}},350);return}
  const nm=st.user||'Editor';$('admName').textContent=nm.charAt(0).toUpperCase()+nm.slice(1);$('admAv').textContent=nm.slice(0,2).toUpperCase();
  const sm=st.summary;
  $('admStats').innerHTML=sm?[['Drafts',sm.drafts],['Scheduled',sm.scheduled],['Live stories',sm.live],['Views (7 days)',sm.views7d]].map(x=>'<div class="st"><b>'+Number(x[1]).toLocaleString()+'</b><span>'+x[0]+'</span></div>').join(''):'';
}
async function renderAdmin(){paintAdmin();await admSession();paintAdmin()}
$('admForm').onsubmit=async e=>{e.preventDefault();const btn=$('admGo');btn.disabled=true;btn.textContent='Signing in…';$('admErr').hidden=true;
  try{const r=await fetch('/api/admin/login',{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify({user:$('admU').value.trim(),pass:$('admP').value})});
    const j=await r.json().catch(()=>({}));
    if(!r.ok){$('admErr').textContent=j.error||'Could not sign in';$('admErr').hidden=false;return}
    $('admP').value='';toast('Signed in','Welcome to the a54 back end');
    const nx=nextPath();if(nx){closeAll();try{history.replaceState(history.state,'','/')}catch(e){}A.navigate(nx);return}
    await admSession();paintAdmin();
  }catch(err){$('admErr').textContent='Network problem. Try again.';$('admErr').hidden=false}
  finally{btn.disabled=false;btn.textContent='Sign in'}};
$('admLogout').onclick=async()=>{try{await fetch('/api/admin/logout',{method:'POST',credentials:'same-origin'})}catch(e){}admState={signedIn:false};$('admBadge').hidden=true;$('admTabT').textContent='Sign in';paintAdmin();toast('Signed out');if(location.pathname.startsWith('/admin')){closeAll();A.navigate('/')}};
$('adm').addEventListener('click',e=>{const a=e.target.closest('[data-nav]');if(!a)return;e.preventDefault();closeAll();document.querySelectorAll('.tab[data-v]').forEach(t=>t.setAttribute('aria-current','false'));view='page';setHash('');A.navigate(a.dataset.nav)});
admSession();

/* ---------- reader ---------- */
let curArt=null;
async function openStory(slug){
  let a=D.arts.find(x=>x.slug===slug)||await A.getArticle(slug);if(!a){toast('Story not found');return}
  curArt=a;stopVoice();
  $('rArt').innerHTML=newsArt(a,700,a.tickers[0]||'');
  $('rCat').textContent=a.category;$('rT').textContent=a.headline;
  $('rMeta').textContent=F.fmtDate(a.publishedAt||a.updatedAt,{day:'2-digit',month:'short',year:'numeric'})+' · '+a.readingMinutes+' min read · '+a.author;
  const tk=a.takeaways.length?'<div class="tk"><b>Key investor takeaways</b><ul>'+a.takeaways.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></div>':'';
  const tb=a.tables.map(t=>'<div class="tbl"><table><caption>'+esc(t.caption)+'</caption><thead><tr>'+t.columns.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+t.rows.map(r=>'<tr>'+r.map((c,i)=>{const s=String(c);return '<td class="'+(/^\+/.test(s)?'up':/^[−-]\d/.test(s)?'dn':'')+'"'+(i===0?' style="font-weight:700"':'')+'>'+esc(s)+'</td>'}).join('')+'</tr>').join('')+'</tbody></table></div>').join('');
  $('rBody').innerHTML='<p class="lede">'+esc(a.dek)+'</p>'+(a.videoUrl?A.videoHtml(a.videoUrl,a.headline):'')+tk+A.embedVideos(A.md(a.body))+tb+'<p class="smp">'+(a.source==='EDITOR'?'Written by a54 editors.':a.source==='ENGINE'?'Written by the a54 editorial engine from market data.':'Drafted with AI and reviewed by a54 editors.')+' Not investment advice.</p>';
  $('rSave').classList.toggle('on',savedStories().includes(a.slug));
  $('rWa').href='https://wa.me/?text='+encodeURIComponent(shareText(a));
  $('reader').classList.add('on');$('reader').setAttribute('aria-hidden','false');$('reader').scrollTop=0;setHash('story-'+a.slug);
  $('vTime').textContent=a.audioUrl?'Listen to this story':'a54 newsreader voice-over · about '+Math.max(1,Math.round(storyText(a).split(/\s+/).length/160))+' min';$('vProg').style.width='0';
  A.track(a.slug,'VIEW');readArm(a.slug);
}
/* analytics: a read = 20s open or 60% scrolled */
let readT=null;
function readArm(slug){clearTimeout(readT);let done=false;const fire=()=>{if(done)return;done=true;clearTimeout(readT);A.track(slug,'READ')};readT=setTimeout(fire,20000);
  $('reader').onscroll=()=>{const r=$('reader');if((r.scrollTop+r.clientHeight)/r.scrollHeight>.6&&curArt&&curArt.slug===slug)fire()}}
$('rClose').onclick=()=>{stopVoice();clearTimeout(readT);$('rBody').querySelectorAll('.a54vid').forEach(f=>f.remove());$('reader').classList.remove('on');$('reader').setAttribute('aria-hidden','true');setHash(view==='home'?'':view)};
$('rSave').onclick=()=>{if(!curArt)return;const s=savedStories();const on=!s.includes(curArt.slug);store.set('a54-saved',on?[curArt.slug,...s]:s.filter(x=>x!==curArt.slug));$('rSave').classList.toggle('on',on);toast(on?'Story saved':'Removed from saved',on?'Find it in You':'')};
const storyUrl=a=>location.origin+'/news/'+a.slug;
const shareText=a=>a.headline+'\n\n'+a.dek+'\n\n'+storyUrl(a);
$('rWa').addEventListener('click',()=>curArt&&A.track(curArt.slug,'SHARE'));

/* voice-over */
const storyText=a=>[a.headline,a.dek,a.body.replace(/[#*_>|`-]/g,' ').replace(/\s+/g,' '),'Key takeaways. '+a.takeaways.join('. ')].join('. ');
let utt=null;
const AUD=new Audio();AUD.preload='none';
AUD.ontimeupdate=()=>{if(AUD.duration)$('vProg').style.width=(AUD.currentTime/AUD.duration*100)+'%'};
AUD.onended=()=>{$('vProg').style.width='100%';$('vIcon').innerHTML='<path d="M8 5v14l11-7z"/>'};
function stopVoice(){try{speechSynthesis.cancel()}catch(e){}try{AUD.pause()}catch(e){}utt=null;$('vIcon').innerHTML='<path d="M8 5v14l11-7z"/>'}
let listened=null;
$('vPlay').onclick=()=>{
  if(curArt&&listened!==curArt.slug){listened=curArt.slug;A.track(curArt.slug,'LISTEN')}
  if(curArt&&curArt.audioUrl){
    if(AUD.src!==curArt.audioUrl){AUD.src=curArt.audioUrl}
    if(AUD.paused){AUD.play().then(()=>{$('vIcon').innerHTML='<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>'}).catch(()=>toast('Could not play this audio'))}
    else{AUD.pause();$('vIcon').innerHTML='<path d="M8 5v14l11-7z"/>'}
    return}
  if(!('speechSynthesis' in window)){toast('Voice-over not supported in this browser');return}
  if(utt&&speechSynthesis.speaking&&!speechSynthesis.paused){speechSynthesis.pause();$('vIcon').innerHTML='<path d="M8 5v14l11-7z"/>';return}
  if(utt&&speechSynthesis.paused){speechSynthesis.resume();$('vIcon').innerHTML='<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>';return}
  const txt=storyText(curArt);utt=new SpeechSynthesisUtterance(txt);utt.rate=1.02;
  const vs=speechSynthesis.getVoices();utt.voice=vs.find(v=>/en[-_](GB|ZA|NG|KE)/i.test(v.lang))||vs.find(v=>/^en/i.test(v.lang))||null;
  utt.onboundary=e=>{$('vProg').style.width=(e.charIndex/txt.length*100)+'%'};
  utt.onend=()=>{$('vProg').style.width='100%';$('vIcon').innerHTML='<path d="M8 5v14l11-7z"/>';utt=null};
  speechSynthesis.cancel();speechSynthesis.speak(utt);$('vIcon').innerHTML='<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>';
};
/* 9:16 story image */
function cssColor(n){return 'rgb('+getComputedStyle(de).getPropertyValue('--'+n).trim().split(/\s+/).join(',')+')'}
function wrap(ctx,t,x,y,w,lh,max){const words=t.split(' ');let line='',n=0;for(const wd of words){const test=line?line+' '+wd:wd;if(ctx.measureText(test).width>w&&line){ctx.fillText(line,x,y+n*lh);n++;line=wd;if(n>=max-1){const rest=words.slice(words.indexOf(wd)).join(' ');let r=rest;while(ctx.measureText(r+'…').width>w&&r.length)r=r.slice(0,-1);ctx.fillText(r+(r.length<rest.length?'…':''),x,y+n*lh);return n+1}}else line=test}ctx.fillText(line,x,y+n*lh);return n+1}
/* share/save modal: used by story images and stock charts */
let shJob=null;
function openShm(title,sub,chart){$('shm').classList.toggle('chart',!!chart);$('shm').classList.remove('story');$('shT').textContent=title;$('shS').textContent=sub;$('shImg').removeAttribute('src');$('shImg').alt='Making the image…';$('shm').classList.add('on','busy');$('shm').setAttribute('aria-hidden','false')}
async function openStoryImage(){
  const a=curArt;if(!a)return;
  openShm('Story image','1080 × 1920 · on a phone you can also press and hold the picture');
  $('shSaveT').textContent='Save image';
  $('shWa').href='https://wa.me/?text='+encodeURIComponent(shareText(a));
  try{const c=await A.storyCard(a,series(a.id,100,8,40));$('shImg').src=c.toDataURL('image/png');$('shImg').alt='Story image for '+a.headline;A.track(a.slug,'SHARE');
    shJob={save:()=>A.saveCanvas(c,a),text:shareText(a),wa:null}}
  catch(e){toast('Could not make the image','Try again')}
  finally{$('shm').classList.remove('busy')}
}
$('rShare').onclick=openStoryImage;
$('rImg').onclick=openStoryImage;
async function openStockImage(){
  const s=findStock(curStock);if(!s)return;
  const e=exBy().get(s.exchangeCode);
  const input={name:s.name,ticker:s.ticker,sector:s.sector,exchangeName:e?e.name:s.exchangeCode,exchangeCode:s.exchangeCode,flag:e?flagOf(e.countrySlug):'',currency:s.currency,price:s.price,change24h:s.change24h,series:hist.slice(0,-1).concat([s.price])};
  openShm('Stock chart','1080 × 1350 JPEG for WhatsApp · with date, time, high and low',true);
  $('shSaveT').textContent='Save JPEG';
  const now=new Date();const caption=A.stockCaption(input,now);
  $('shWa').href='https://wa.me/?text='+encodeURIComponent(caption);
  try{const c=await A.stockChart(input,now);$('shImg').src=c.toDataURL('image/jpeg',.9);$('shImg').alt='Chart of '+s.name;
    const name=A.stockFileName(s.ticker,now);
    shJob={save:()=>A.saveImage(c,name,s.name,{type:'image/jpeg'}),text:caption,wa:()=>A.saveImage(c,name,s.name,{type:'image/jpeg',text:caption,share:true})}}
  catch(err){toast('Could not make the chart','Try again')}
  finally{$('shm').classList.remove('busy')}
}
$('plSave').onclick=()=>{stopReplay();openStockImage()};
$('shSave').onclick=async()=>{if(!shJob)return;try{const r=await shJob.save();if(r==='downloaded')toast('Image saved','Check your downloads');else if(r==='shared')toast('Done')}catch(e){toast('Could not save the image')}};
$('shWa').addEventListener('click',async e=>{if(!shJob||!shJob.wa)return;const touch=matchMedia('(pointer: coarse)').matches;if(!touch||!navigator.canShare)return;e.preventDefault();try{const r=await shJob.wa();if(r==='downloaded'){toast('JPEG saved','Attach it in WhatsApp');window.open($('shWa').href,'_blank','noopener')}}catch(err){window.open($('shWa').href,'_blank','noopener')}});
function closeShare(){$('shm').classList.remove('on');$('shm').setAttribute('aria-hidden','true')}
$('shX').onclick=closeShare;$('shm').onclick=e=>{if(e.target===$('shm'))closeShare()};
$('shCopy').onclick=async()=>{if(!shJob)return;try{await navigator.clipboard.writeText(shJob.text);toast('Caption copied')}catch(e){toast('Copy not allowed here')}};

/* ---------- Library (markets & tools) ---------- */
const TOOLS={
  map:{t:'Exchange map',s:'15 exchanges · tap a dot for top and bottom 5',path:'/tools/map',cov:{map:true,hue:'var(--A)'}},
  screener:{t:'Stock screener',s:'Filter by country, exchange, sector · watchlist',path:'/markets#screener',cov:{big:'SCRN',hue:'#3b82f6'}},
  league:{t:'Exchange league table',s:'Levels, 24h, YTD local and USD, hours',path:'/markets',cov:{big:'JSE',hue:'#22a55e'}},
  commodities:{t:'Commodity board',s:'8 export commodities and linked equities',path:'/markets#commodities',cov:{big:'XAU',hue:'#d4a017'}},
  fx:{t:'FX desk',s:'African currencies vs USD',path:'/markets#fx',cov:{big:'FX',hue:'#14b8a6'}},
  countries:{t:'54 countries',s:'Macro, policy, investor rules, brokers',path:'/countries',cov:{map:true,hue:'#a855f7',emoji:'🌍'}},
  mortgage:{t:'Mortgage calculator',s:'Compare up to 4 countries',path:'/tools/mortgage-calculator',cov:{big:'4×',hue:'#ec4899',emoji:'🏠'}},
  desk:{t:'Newsroom desk',s:'Generate, edit and publish stories',path:'/admin/editorial',cov:{big:'DESK',hue:'#f97316'}},
};
function renderLib(){
  $('car').innerHTML=Object.entries(TOOLS).map(([k,t])=>{const sr=t.cov.map?null:series(k,100,k==='mortgage'?-12:15);return '<div class="cov" role="button" tabindex="0" data-go="tool:'+k+'">'+art({h:600,series:sr,bigS:100,bigY:150,...t.cov})+'<div class="cinfo"><span class="cat">Tool</span><h3>'+esc(t.t)+'</h3><span class="meta">'+esc(t.s)+'</span><div class="acts"><span class="pbtn" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span></div></div></div>'}).join('');
  const pop=['nigeria','south-africa','kenya','egypt','ghana','morocco','zimbabwe','zambia','rwanda','botswana'];
  $('pop').innerHTML=pop.map((s,i)=>{const c=A.COUNTRY_BY_SLUG.get(s);return '<button class="th" data-go="country:'+s+'"><span class="im">'+art({hue:exHue(Object.keys(SITES)[i%15]),h:400,emoji:c.flag,emoS:120,emoY:250,big:c.currency,bigS:60,bigY:80})+'<span class="rk">'+(i+1)+'</span></span><b>'+esc(c.name)+'</b><span>Rate '+(c.policyRate??'—')+'% · CPI '+c.inflation+'%</span></button>'}).join('');
  const pol=[...A.POLICY_UPDATES].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8);
  $('fresh').innerHTML=pol.map((p,i)=>{const c=A.COUNTRY_BY_SLUG.get(p.countrySlug);return '<button class="row" data-go="country:'+p.countrySlug+'"><span class="rim">'+art({hue:p.impact==='Positive'?'#22a55e':p.impact==='Negative'?'#ef4444':'#64748b',h:400,emoji:c?.flag,emoS:150,emoY:270})+'</span><div><b>'+esc(p.title)+(i<3?'<span class="new">NEW</span>':'')+'</b><span>'+esc(c?.name||'')+' · '+esc(p.category)+' · '+F.fmtDate(p.date)+'</span></div><span class="pbtn" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span></button>'}).join('');
}
/* ---------- TikTok business-news videos (Library) ---------- */
let vids=null,vidsLoading=false,vi=0;
const dur=s=>s?Math.floor(s/60)+':'+String(Math.round(s%60)).padStart(2,'0'):'';
const compact=n=>n>=1e6?(n/1e6).toFixed(1).replace(/\.0$/,'')+'M':n>=1e3?(n/1e3).toFixed(1).replace(/\.0$/,'')+'K':String(n||0);
async function loadVideos(){
  if(vids||vidsLoading)return;vidsLoading=true;
  try{const r=await fetch('/api/videos');const j=await r.json();vids=j.videos||[];
    if(!vids.length){$('tkSec').hidden=true;return}
    const today=j.day===new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Lusaka'}).format(new Date());
    $('tkDay').textContent=(today?'Today · ':'Latest · ')+vids.length+' videos'+(today?'':' · '+F.fmtDate(j.day+'T12:00:00Z',{day:'2-digit',month:'short'}));
    $('vcar').innerHTML=vids.map((v,i)=>'<button class="vt" data-vid="'+i+'" aria-label="Play: '+esc(v.caption.slice(0,80))+'"><img src="/api/videos/cover/'+esc(v.id)+'" alt="" loading="lazy" onerror="this.style.opacity=0"><span class="vtp" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>'+(v.durationSec?'<span class="vtd">'+dur(v.durationSec)+'</span>':'')+'<span class="vti"><b>@'+esc(v.author)+'</b><span>'+esc(v.caption.replace(/#[A-Za-z_]\S*/g,'').trim()||'Watch on TikTok')+'</span><small>▶ '+compact(v.plays)+' views</small></span></button>').join('');
    $('tkSec').hidden=false;
  }catch(e){$('tkSec').hidden=true}finally{vidsLoading=false}
}
$('vcar').onclick=e=>{const b=e.target.closest('[data-vid]');if(b)openVideo(+b.dataset.vid)};
$('vcarL').onclick=()=>scrollCar('vcar',-1);$('vcarR').onclick=()=>scrollCar('vcar',1);
function openVideo(i){
  if(!vids||!vids.length)return;vi=(i+vids.length)%vids.length;const v=vids[vi];
  stopVoice();
  $('tkvFrame').innerHTML='<iframe src="https://www.tiktok.com/player/v1/'+encodeURIComponent(v.id)+'?autoplay=1&loop=1&music_info=1&description=1&rel=0&native_context_menu=1&closed_caption=1" title="TikTok video by @'+esc(v.author)+'" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
  $('tkvA').textContent='@'+v.author;$('tkvN').textContent=(vi+1)+' of '+vids.length;$('tkvOpen').href=v.url;
  const el=$('tkv');if(!el.classList.contains('on')){el.classList.add('on');el.setAttribute('aria-hidden','false');try{if(el.requestFullscreen&&!matchMedia('(pointer:coarse)').matches)el.requestFullscreen().catch(()=>{})}catch(e){}}
}
function closeVideo(){const el=$('tkv');el.classList.remove('on');el.setAttribute('aria-hidden','true');$('tkvFrame').innerHTML='';try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}}
$('tkvX').onclick=closeVideo;$('tkvPrev').onclick=()=>openVideo(vi-1);$('tkvNext').onclick=()=>openVideo(vi+1);
document.addEventListener('keydown',e=>{if(!$('tkv').classList.contains('on'))return;if(e.key==='Escape'){e.stopImmediatePropagation();closeVideo()}if(e.key==='ArrowDown'||e.key==='ArrowRight')openVideo(vi+1);if(e.key==='ArrowUp'||e.key==='ArrowLeft')openVideo(vi-1)},true);
{let y0=null;$('tkv').addEventListener('touchstart',e=>{if(e.target.closest('.tkvtop'))return;y0=e.touches[0].clientY},{passive:true});$('tkv').addEventListener('touchend',e=>{if(y0===null)return;const dy=e.changedTouches[0].clientY-y0;y0=null;if(Math.abs(dy)>60)openVideo(vi+(dy<0?1:-1))},{passive:true})}

$('pq').oninput=()=>{
  const q=$('pq').value.trim().toLowerCase();const box=$('sres');if(!q){box.hidden=true;box.innerHTML='';return}
  const tools=Object.entries(TOOLS).filter(([k,t])=>(t.t+' '+t.s).toLowerCase().includes(q)).map(([k,t])=>'<button class="row" data-go="tool:'+k+'"><span class="rim">'+art({h:400,...t.cov,big:t.cov.big,bigS:120,bigY:200})+'</span><div><b>'+esc(t.t)+'</b><span>Tool · '+esc(t.s)+'</span></div></button>');
  const cs=A.COUNTRIES.filter(c=>(c.name+' '+c.currency+' '+c.capital).toLowerCase().includes(q)).slice(0,6).map(c=>'<button class="row" data-go="country:'+c.slug+'"><span class="rim">'+art({hue:'#a855f7',h:400,emoji:c.flag,emoS:150,emoY:270})+'</span><div><b>'+esc(c.name)+'</b><span>Country · '+esc(c.currency)+' · rate '+(c.policyRate??'—')+'%</span></div></button>');
  const ss=D.stocks.filter(s=>(s.ticker+' '+s.name).toLowerCase().includes(q)).slice(0,8).map(s=>'<button class="row" data-go="stock:'+stockKey(s)+'"><span class="rim">'+art({hue:HUES[s.sector],h:400,big:s.ticker.slice(0,4),bigS:110,bigY:220})+'</span><div><b>'+esc(s.name)+'</b><span>'+esc(s.exchangeCode)+' · '+esc(s.currency)+' '+F.fmtPrice(s.price)+' · <em class="'+tone(s.change24h)+'" style="font-style:normal">'+pct(s.change24h)+'</em></span></div></button>');
  const all=[...tools,...cs,...ss];box.hidden=false;box.innerHTML=all.join('')||'<p class="empty">Nothing matches “'+esc(q)+'”.</p>';
};

/* ---------- tools open as full pages of the app ---------- */
function openTool(k,arg){
  let path;
  if(k==='country')path='/countries/'+arg;
  else if(k==='mortgage'&&arg)path='/tools/mortgage-calculator?countries='+arg;
  else if(k.startsWith('mortgage:'))path='/tools/mortgage-calculator?countries='+k.split(':')[1];
  else if(TOOLS[k])path=TOOLS[k].path;else return;
  closeOverlays();closeAll();document.querySelectorAll('.tab[data-v]').forEach(t=>t.setAttribute('aria-current','false'));view='page';
  A.navigate(path);
}
async function refreshArts(){try{D.arts=await A.listArticles({status:'PUBLISHED',fresh:true});renderNews()}catch(e){}}
function onRoute(path){
  const home=path==='/';de.classList.toggle('home',home);
  if(!home){closeAll();document.querySelectorAll('.tab[data-v]').forEach(t=>t.setAttribute('aria-current','false'));view='page'}
  else if(view==='page'){setView('home')}
}

/* ---------- boot ---------- */
async function boot(){
  intro();
  try{if(!localStorage.getItem('a54-watchlist'))store.set('a54-watchlist',watchlist())}catch(e){}
  await loadData();
  renderHome();renderNews();renderLib();renderAcct();renderPgGrid();
  window.addEventListener('hashchange',()=>{if($('intro').classList.contains('gone'))route()});
  setInterval(async()=>{if(live)return;await loadData();renderTick();renderTickers();if(view==='fx')renderFx();if(view==='markets'&&!curEx)renderPgGrid()},60000);
}
boot();

return {onRoute};
}
