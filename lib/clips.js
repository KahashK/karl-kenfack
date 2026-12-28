/* Quatre vidéos courtes, ajoutées aux pages PRO (accueil, Signal, The Deck, pages par offre).
   Le bloc prend la police, les couleurs et la largeur de la page où il arrive. Vidéos présentables uniquement : jamais de vidéo perso ici.
   Emplacement : <script src="…/lib/clips.js" data-before="#cv"> ou data-after="#podcast" ; sans rien : avant #cv, sinon avant #contact, sinon en fin de page. */
(function(){
const me=document.currentScript,root=me.src.replace(/lib\/clips\.js.*$/,''),base=root+'media/video/',FR=(document.documentElement.lang||'en').slice(0,2)==='fr';
const T=FR?{h:'Appuyez sur play.',p:'Quatre vidéos courtes. L’idée vient de moi, la tête aussi.',m:['Envie de les voir avec mes notes, seconde par seconde\u00a0? ','Restez avec moi','\u00a0: sept vidéos, moins de deux minutes.'],play:'Lire',v:[
 ['ep1','v','0:30','My Brain & Its 100 Tabs','Le trailer de l’épisode 1 de mon podcast.'],
 ['celsius','v','0:07','« Placement de produit »','Un partenariat avec Celsius France, annoncé comme une blague.'],
 ['opening','h','0:06','Le générique du podcast','Fiche de personnage, papiers déchirés, retour cassette.'],
 ['cook','h','0:45','Cook with me','45 secondes sans parler : les étiquettes racontent tout.']]}
:{h:'Press play.',p:'Four short videos. The ideas are mine, and so is the face.',m:['Want them with my notes, second by second? ','Stay with me',': seven videos, under two minutes.'],play:'Play',v:[
 ['ep1','v','0:30','My Brain & Its 100 Tabs','The trailer for episode 1 of my podcast.'],
 ['celsius','v','0:07','“Placement de produit”','A Celsius France partnership, announced like a joke.'],
 ['opening','h','0:06','The podcast’s opening titles','A character card, torn paper, a tape rewind.'],
 ['cook','h','0:45','Cook with me','45 seconds, no voice: the labels tell the story.']]};
const css=`#clips{position:relative;box-sizing:border-box;padding-block:clamp(48px,7vw,96px)}#clips *{box-sizing:border-box}
#clips h2{margin:0!important;max-width:none!important}#clips .cl-p{margin:12px 0 0;max-width:54ch;font-size:clamp(16px,1.3vw,18px);line-height:1.5}
#clips .cl-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.62fr);grid-template-rows:auto auto;gap:22px clamp(14px,1.8vw,26px);margin-top:clamp(22px,3vw,36px);max-width:1080px}
#clips .cl-m{margin:clamp(24px,3vw,36px) 0 0;font-size:clamp(16px,1.3vw,18px);line-height:1.5}#clips .cl-m a{color:inherit;font-weight:700;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px;background:none;border:0;padding:12px 0}
#clips figure{margin:0;min-width:0}#clips .v{grid-row:1/3}
#clips .cl-f{position:relative;overflow:hidden;border-radius:14px;background:#0c0c10;aspect-ratio:16/9}#clips .v .cl-f{aspect-ratio:9/16}
#clips .cl-f video,#clips .cl-f img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;border:0;border-radius:0;margin:0;max-width:none;filter:none;transform:none}
#clips .cl-b{position:absolute;inset:0;width:100%;height:100%;padding:0;margin:0;border:0;border-radius:14px;background:none;cursor:pointer;color:#fff;font:600 15px/1 system-ui,-apple-system,sans-serif;letter-spacing:0;text-transform:none;box-shadow:none}
#clips .cl-b span{position:absolute;left:10px;bottom:10px;display:flex;align-items:center;gap:8px;height:36px;padding:0 13px 0 11px;border-radius:18px;background:#0c0c10d9;color:#fff;transition:background-color .2s}#clips .cl-b svg{width:13px;height:13px;fill:#fff}
@media(hover:hover){#clips .cl-b:hover span{background:#0c0c10}#clips .cl-b:hover+img,#clips .cl-f:hover img{transform:scale(1.03)}}#clips .cl-f img{transition:transform .5s cubic-bezier(.2,.7,.2,1)}
#clips .cl-b:focus-visible{outline:3px solid currentColor;outline-offset:-5px}
#clips figcaption{margin-top:11px;padding:0;font-size:15px;line-height:1.4;text-align:left;background:none;border:0;color:inherit}#clips figcaption b{display:block;font-size:16px;font-weight:700;color:inherit}
@media(max-width:760px){#clips .cl-g{grid-template-columns:1fr 1fr;grid-template-rows:auto;gap:22px 14px}#clips .v{grid-row:auto}#clips .h{grid-column:1/-1}}
@media(prefers-reduced-motion:reduce){#clips .cl-f img{transition:none}}`;
const solid=c=>c&&c!=='transparent'&&!/,\s*0\)$/.test(c)&&!/\/\s*0\)$/.test(c),lum=c=>{const m=(c.match(/[\d.]+/g)||[0,0,0]).map(Number);return(.299*m[0]+.587*m[1]+.114*m[2])/255};
function run(){
 if(document.getElementById('clips'))return;
 const q=s=>s&&document.querySelector(s),before=q(me.dataset.before),after=q(me.dataset.after);
 let ref=after||before||q('section#cv')||q('section#contact')||[...document.querySelectorAll('main>section,body>section')].pop();if(!ref)return;
 const st=document.createElement('style');st.textContent=css;document.head.append(st);
 const s=document.createElement('section');s.id='clips';s.setAttribute('aria-label',T.h);
 s.innerHTML=`<h2>${T.h}</h2><p class="cl-p">${T.p}</p><div class="cl-g">${T.v.map(([k,o,d,t,x])=>`<figure class="${o}"><div class="cl-f"><img src="${base}${k}.jpg" alt="" loading="lazy" decoding="async"><button type="button" class="cl-b" data-k="${k}" aria-label="${T.play} : ${t.replace(/"/g,'&quot;')}"><span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1l9 5-9 5z"/></svg>${d}</span></button></div><figcaption><b>${t}</b>${x}</figcaption></figure>`).join('')}</div><p class="cl-m">${T.m[0]}<a href="${root}p/stay-with-me/?lang=${FR?'fr':'en'}">${T.m[1]}</a>${T.m[2]}</p>`;
 after?ref.after(s):ref.before(s);
 /* le bloc reprend le style de la page */
 const near=[ref,s.previousElementSibling,s.nextElementSibling,...document.querySelectorAll('section')].filter(e=>e&&e!==s&&e.querySelector&&e.querySelector('h2')),src=near[0],h=src&&src.querySelector('h2'),H=s.querySelector('h2');
 function dress(){
  let bg='',e=src;while(e&&!solid(bg=getComputedStyle(e).backgroundColor))e=e.parentElement;if(!solid(bg))bg='#fff';
  if(src&&solid(getComputedStyle(src).backgroundColor))s.style.backgroundColor=bg;
  const dark=lum(bg)<.5,ok=c=>Math.abs(lum(c)-lum(bg))>.38;
  if(h){const c=getComputedStyle(h);for(const p of['fontFamily','fontWeight','fontStyle','fontStretch','fontVariationSettings','letterSpacing','textTransform','lineHeight'])H.style[p]=c[p];H.style.fontSize=Math.min(parseFloat(c.fontSize),innerWidth<761?44:84)+'px';H.style.color=ok(c.color)?c.color:dark?'#fff':'#111'}
  const p=src&&[...src.querySelectorAll('p')].find(x=>x.textContent.trim().length>40&&x.offsetWidth),pc=getComputedStyle(p||src||document.body);s.style.fontFamily=pc.fontFamily;s.style.color=ok(pc.color)?pc.color:dark?'#fff':'#111';
  const r=h&&h.getBoundingClientRect(),w=document.documentElement.clientWidth,sr=s.parentElement.getBoundingClientRect();let L=r&&r.width?r.left-sr.left:20;const max=innerWidth<761?28:Math.max(24,(w-1080)/2+40);L=Math.max(innerWidth<761?16:24,Math.min(L,Math.max(max,w*.12)));
  s.style.paddingLeft=s.style.paddingRight=(sr.width<w-60&&sr.left>20&&r&&r.left-sr.left<4?0:L)+'px'}
 dress();addEventListener('load',dress);let t;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(dress,150)});document.fonts&&document.fonts.ready.then(dress);
 s.addEventListener('click',e=>{const b=e.target.closest('.cl-b');if(!b)return;e.stopPropagation();s.querySelectorAll('video').forEach(v=>v.pause());document.querySelectorAll('iframe[src*="youtube"]').forEach(f=>f.contentWindow&&f.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}','*'));
  const k=b.dataset.k,f=b.parentElement,v=document.createElement('video');v.src=base+k+'.mp4';v.poster=base+k+'.jpg';v.controls=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('aria-label',b.getAttribute('aria-label'));f.replaceChildren(v);v.play().catch(()=>{});v.focus()});
 s.addEventListener('play',e=>s.querySelectorAll('video').forEach(v=>v!==e.target&&v.pause()),true)}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',run):run();
})();
