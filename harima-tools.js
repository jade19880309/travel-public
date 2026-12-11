/* 海峽日和。旅の手帖：harima.html 專用的實用功能（只在 html.harima-theme 頁面執行）。
   封面下方的倒數與天氣、今天、航班動態、住宿地址與「給人看」飯店卡、右側懸浮按鈕（回到最上、字體大小、檢查更新）。
   資料都寫在本檔；天氣會存在手機，離線時顯示上次結果。 */
(function(){
'use strict';
var H=document.documentElement;if(!H.classList.contains('harima-theme'))return;
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var K='hm27-';
function get(k,d){try{var v=localStorage.getItem(K+k);return v==null?d:JSON.parse(v)}catch(e){return d}}
function set(k,v){try{localStorage.setItem(K+k,JSON.stringify(v))}catch(e){}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

/* ---------- 資料 ---------- */
var START='2027-09-09',DAYS=['2027-09-09','2027-09-10','2027-09-11','2027-09-12','2027-09-13'];
var FLIGHTS={AK176:'ak176',AK177:'ak177'};
var HOTELS=[
 {zh:'大阪機場奧德西斯套房飯店',ja:'ホテル オデッセイスイーツ 大阪エアポート',addr:'大阪府泉佐野市りんくう往来北1',tel:'072-458-0018',telI:'+81724580018'},
 {zh:'LiVEMAX PREMIUM 姬路站南',ja:'天然温泉ホテルリブマックスPREMIUM 姫路駅南',addr:'兵庫県姫路市豊沢町147',tel:'079-284-2210',telI:'+81792842210'},
 {zh:'Remington Hotel 明石',ja:'レミントンホテル',addr:'兵庫県明石市鍛治屋町4-20',tel:'078-914-5151',telI:'+81789145151'},
 {zh:'Sunroute Sopra Kobe',ja:'ホテルサンルートソプラ神戸',addr:'兵庫県神戸市中央区磯辺通1-1-22',tel:'078-222-7500',telI:'+81782227500'}
];
var WX=[{n:'臨空城',lat:34.41,lon:135.30},{n:'姬路',lat:34.83,lon:134.69},{n:'明石',lat:34.65,lon:134.99},{n:'淡路島',lat:34.45,lon:134.90},{n:'神戶',lat:34.69,lon:135.19}];

/* ---------- 共用：大字卡 ---------- */
var sheet=document.createElement('div');sheet.className='hm-sheet';sheet.hidden=true;
sheet.innerHTML='<div class="hm-sheet-in" role="dialog" aria-modal="true" aria-label="給人看的日語卡"><button class="hm-x" type="button" aria-label="關閉">×</button><div class="hm-sheet-body"></div></div>';
document.body.appendChild(sheet);
function show(html){$('.hm-sheet-body',sheet).innerHTML=html;sheet.hidden=false;H.classList.add('hm-lock');$('.hm-x',sheet).focus()}
function hide(){sheet.hidden=true;H.classList.remove('hm-lock')}
sheet.addEventListener('click',function(e){if(e.target===sheet||e.target.closest('.hm-x'))hide()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!sheet.hidden)hide()});
function speak(t){try{var u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';u.rate=.9;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
document.addEventListener('click',function(e){
 var b=e.target.closest('[data-hm-say]');if(b){speak(b.getAttribute('data-hm-say'));return}
 var h=e.target.closest('[data-hm-hotel]');
 if(h){var x=HOTELS[+h.getAttribute('data-hm-hotel')];
  show('<div class="kicker">ホテルまでお願いします</div><p class="hm-big">'+esc(x.ja)+'</p><p class="hm-mid">'+esc(x.addr)+'</p><p class="hm-mid">TEL '+esc(x.tel)+'</p><p class="muted">'+esc(x.zh)+'・把手機給對方看</p><button class="hm-btn" type="button" data-hm-say="'+esc(x.ja)+'">🔊 用日語念出來</button>');return}
});


/* ---------- 住宿房卡：地址、電話、給人看 ---------- */
$$('.day .hotel').slice(0,4).forEach(function(c,i){var x=HOTELS[i];if(!x)return;
 var d=document.createElement('div');d.className='hm-hx';
 d.innerHTML='<span>'+esc(x.ja)+'</span><span>'+esc(x.addr)+'</span>'+
  '<span class="hm-hbtns"><a href="tel:'+x.telI+'">☎ '+esc(x.tel)+'</a><button type="button" data-hm-hotel="'+i+'">給人看（飯店日文地址）</button></span>';
 c.appendChild(d)});

/* ---------- 景點實景照片（使用者提供，images/harima-2027/photos/）：放在行程項目下方，可左右滑看多張，點了放大 ---------- */
var PH={"h|0":[["h1-exterior.webp","外觀",750,421],["h1-room.webp","房型",300,168]],"h|1":[["h2-exterior.webp","外觀",818,578],["h2-night.webp","夜間外觀",862,596],["h2-room.webp","房型",832,601],["h2-onsen.webp","天然溫泉「神代の湯」",856,599],["h2-lobby.webp","大廳櫃台",798,588]],"h|2":[["h3-exterior.webp","外觀",351,490],["h3-entrance.webp","入口",948,696],["h3-room.webp","房型",780,555]],"h|3":[["h4-exterior.webp","外觀",931,707],["h4-entrance.webp","入口",956,708],["h4-room.webp","房型",961,551],["h4-bath.webp","浴室",742,554],["h4-breakfast.webp","早餐餐廳",940,706]],"1|關西機場":[["d1-kix.webp","關西機場夕景",900,596]],"2|赤穗城跡":[["d2-ako-castle.webp","赤穗城跡",1000,667]],"2|赤穗大石神社":[["d2-oishi-jinja.webp","赤穗大石神社",1000,667]],"2|坂越古街":[["d2-sakoshi.webp","坂越古街",650,433]],"2|淡口龍野醬油資料館":[["d2-usukuchi.webp","淡口龍野醬油資料館",1000,666]],"2|龍野城下町":[["d2-tatsuno.webp","龍野城下町",930,620],["d2-taisho-roman.webp","大正浪漫館",1000,810]],"3|姬路城":[["d3-himeji-castle.webp","姬路城",1000,667],["d3-himeji-castle-2.webp","姬路城（三之丸廣場）",1000,800]],"3|好古園":[["d3-kokoen.webp","好古園",1000,630],["d3-kokoen-2.webp","好古園・御屋敷之庭",600,400]],"3|灘菊酒造前蔵":[["d3-nadagiku-maegura.webp","灘菊酒造前蔵",920,610]],"3|灘菊酒造":[["d3-nadagiku-gate.webp","灘菊酒造入口（照片：不當蘑菇的日子）",1000,563]],"3|御幸通商店街":[["d3-miyuki.webp","御幸通商店街",1000,750]],"4|魚之棚商店街":[["d4-uonotana.webp","魚之棚商店街",800,632],["d4-uonotana-2.webp","魚之棚商店街",1000,667]],"4|舞子公園":[["d4-maiko-park.webp","舞子公園",1000,804],["d4-akashi-bridge.webp","明石海峽大橋",1000,667],["d4-sonbun.webp","孫文紀念館",1000,750],["d4-promenade.webp","舞子海上步道",1000,811]],"4|淡路休息站":[["d4-awaji-sa.webp","淡路休息站",650,450]],"4|伊弉諾神宮":[["d4-izanagi.webp","伊弉諾神宮",1000,523],["d4-meoto-kusu.webp","夫婦大楠",1000,667]],"4|淡路島西海岸公路":[["d4-west-coast.webp","淡路島西海岸",1000,630]],"4|道之驛淡路":[["d4-michinoeki-awaji.webp","道之驛淡路",800,597]],"4|岩屋港・繪島":[["d4-eshima.webp","繪島",1000,666]],"4|Harborland・MOSAIC":[["d4-harborland.webp","Harborland・MOSAIC",1000,614],["d4-harborland-2.webp","Harborland 夜景",1000,562]],"5|南京町":[["d5-nankinmachi.webp","南京町",1000,667]],"5|白鶴酒造資料館":[["d5-hakutsuru.webp","白鶴酒造資料館",1000,668]],"5|菊正宗酒造記念館":[["d5-kikumasamune.webp","菊正宗酒造記念館",1000,666]],"5|關西機場":[["d5-kix-2.webp","關西機場聯絡橋",1000,667]]},PB='images/harima-2027/photos/';
$$('article.day').forEach(function(day){var d=day.id.slice(1);$$('.entry',day).forEach(function(en){var st=$('strong',en);if(!st)return;var L=PH[d+'|'+st.textContent.trim()];if(!L)return;
 var f=document.createElement('div');f.className='hm-ph'+(L.length>1?' hm-ph-m':'');
 f.innerHTML=L.map(function(x,i){return '<button type="button" class="hm-phi" data-hm-ph="'+esc(d+'|'+st.textContent.trim())+'|'+i+'"><img src="'+PB+x[0]+'" alt="'+esc(x[1])+'" width="'+x[2]+'" height="'+x[3]+'" loading="lazy" decoding="async">'+(L.length>1||x[1]!==st.textContent.trim()?'<span>'+esc(x[1])+'</span>':'')+'</button>'}).join('');
 st.parentNode.appendChild(f)})});
/* 飯店照片（使用者提供）：外觀／房型／設施，放在每天的住宿卡裡 */
$$('.day .hotel').slice(0,4).forEach(function(c,i){var L=PH['h|'+i];if(!L)return;var f=document.createElement('div');f.className='hm-ph hm-ph-m hm-ph-h';f.innerHTML=L.map(function(x,k){return '<button type="button" class="hm-phi" data-hm-ph="h|'+i+'|'+k+'"><img src="'+PB+x[0]+'" alt="'+esc(HOTELS[i].zh+' '+x[1])+'" width="'+x[2]+'" height="'+x[3]+'" loading="lazy" decoding="async"><span>'+esc(x[1])+'</span></button>'}).join('');var b=$('b',c);if(b&&b.nextSibling)c.insertBefore(f,b.nextSibling);else c.appendChild(f)});
document.addEventListener('click',function(e){var b=e.target.closest('[data-hm-ph]');if(!b)return;var q=b.getAttribute('data-hm-ph').split('|'),L=PH[q[0]+'|'+q[1]],i=+q[2];
 show(L.map(function(x,k){return '<figure class="hm-big-ph"'+(k===i?' id="hmphcur"':'')+'><img src="'+PB+x[0]+'" alt="'+esc(x[1])+'" width="'+x[2]+'" height="'+x[3]+'"><figcaption>'+esc(x[1])+'</figcaption></figure>'}).join(''));
 var c=document.getElementById('hmphcur');if(c&&i>0)c.scrollIntoView({block:'start'})});

/* 多張照片：電腦版加左右箭頭（沒有觸控也能換張） */
$$('.hm-ph-m').forEach(function(r){var w=document.createElement('div');w.className='hm-phw';r.parentNode.insertBefore(w,r);w.appendChild(r);['prev','next'].forEach(function(k){var b=document.createElement('button');b.type='button';b.className='hm-pha hm-pha-'+k;b.setAttribute('aria-label',k==='prev'?'上一張':'下一張');b.textContent=k==='prev'?'‹':'›';b.addEventListener('click',function(){var it=r.querySelector('.hm-phi');var d=it?it.getBoundingClientRect().width+8:r.clientWidth;r.scrollBy({left:k==='prev'?-d:d,behavior:'smooth'})});w.appendChild(b)});function upd(){w.classList.toggle('hm-at-s',r.scrollLeft<4);w.classList.toggle('hm-at-e',r.scrollLeft+r.clientWidth>=r.scrollWidth-4)}r.addEventListener('scroll',upd,{passive:true});window.addEventListener('resize',upd);upd()});

/* ---------- 登機證：點了看航班動態 ---------- */
$$('.tickets .ticket').forEach(function(t){var m=t.textContent.match(/AK17[67]/);if(!m)return;
 var a=document.createElement('a');a.className='hm-fs';a.href='https://www.trip.com/flights/status-'+FLIGHTS[m[0]]+'/';a.target='_blank';a.rel='noopener';a.textContent='航班動態';
 t.firstElementChild.appendChild(a)});

/* ---------- 日期：倒數、今天 ---------- */
function tokyoDate(){var d=new Date(Date.now()+9*3600e3);return d.toISOString().slice(0,10)}
var today=tokyoDate(),di=DAYS.indexOf(today);
var nav=$('nav.nav');
/* 日期切換：一次只顯示一天（點日期列切換，不用整頁捲動）。預設：網址 #dN → 旅途中的今天 → 上次看的那天 → DAY 1 */
/* 總覽（#d0）：全程路線圖＋航班，放在 DAY 1 前面 */
var ov=document.createElement('div');ov.className='hm-ov';ov.id='d0';
var intro=$('section.intro'),tix=$('.tickets');
if(nav&&intro){intro.parentNode.insertBefore(nav,intro);intro.parentNode.insertBefore(ov,intro);var mp=document.createElement('figure');mp.className='hm-map';mp.innerHTML='<a href="images/harima-2027/route-map-v2.webp" target="_blank" rel="noopener" aria-label="放大總路線圖"><img src="images/harima-2027/route-map-v2.webp" width="1672" height="941" alt="海峽日和。總路線圖：關西機場→赤穗→坂越→龍野→姬路→明石→舞子→淡路島→神戶→灘五鄉→關西機場"></a><figcaption class="muted">總路線圖・點圖可放大（示意圖，非精確地圖）</figcaption>';ov.appendChild(mp);var rb=$('.routebox',intro);if(rb)rb.remove();ov.appendChild(intro);if(tix)ov.appendChild(tix);var HL=[['9/9','四','臨空城'],['9/10','五','姬路'],['9/11','六','明石'],['9/12','日','神戶']];var hl=document.createElement('section');hl.className='hm-hl';hl.innerHTML='<div class="kicker">住宿清單 / HOTELS</div><ol>'+HL.map(function(r,i){return '<li><a href="#d'+(i+1)+'"><span class="hm-hl-d">'+r[0]+'（'+r[1]+'）</span><b>'+HOTELS[i].zh+'</b><small>'+r[2]+'</small></a></li>'}).join('')+'</ol>';ov.appendChild(hl);
 var oa=document.createElement('a');oa.href='#d0';oa.innerHTML='總覽';nav.insertBefore(oa,nav.firstChild)}
var dayEls=[ov].concat($$('article.day'));
function showDay(n,scroll){n=Math.max(0,Math.min(dayEls.length-1,isNaN(+n)?0:+n));
 dayEls.forEach(function(el,k){el.hidden=k!==n});
 if(nav)$$('a[href^="#d"]',nav).forEach(function(a){var on=a.getAttribute('href')==='#d'+n;a.classList.toggle('hm-on',on);if(on)a.setAttribute('aria-selected','true');else a.removeAttribute('aria-selected')});
 try{history.replaceState(null,'','#d'+n)}catch(e){}set('day',n);
 if(scroll&&nav){var y=nav.getBoundingClientRect().top+window.scrollY;if(window.scrollY>y||scroll==='force')window.scrollTo(0,y)}}
if(nav){
 nav.setAttribute('role','tablist');
 if(di>=0){var ta=$('a[href="#d'+(di+1)+'"]',nav);if(ta){ta.classList.add('hm-today');ta.setAttribute('aria-current','date')}}}
document.addEventListener('click',function(e){var a=e.target.closest('a[href^="#d"]');if(!a)return;var m=a.getAttribute('href').match(/^#d(\d)$/);if(!m)return;e.preventDefault();showDay(+m[1],a.closest('nav')?true:'force')});
var hm=location.hash.match(/^#d(\d)$/);
showDay(hm?+hm[1]:di>=0?di+1:get('day',0),false);
if(di>=0&&!hm&&sessionStorage.getItem('hm27-jumped')!==today){sessionStorage.setItem('hm27-jumped',today);setTimeout(function(){showDay(di+1,'force')},300)}
function countdown(){
 var n=Math.round((Date.parse(START+'T00:00:00+09:00')-Date.parse(today+'T00:00:00+09:00'))/864e5);
 if(n>0)return '<b>'+n+'</b><span>天後出發</span>';
 if(di>=0)return '<b>DAY '+(di+1)+'</b><span>旅途中・<a href="#d'+(di+1)+'">看今天 →</a></span>';
 return '<b>おかえり</b><span>旅程已結束</span>';
}

/* ---------- 封面下方：倒數與天氣 ---------- */
var kit=document.createElement('section');kit.className='hm-kit';kit.id='kit';
kit.setAttribute('aria-label','倒數與天氣');
kit.innerHTML=
 '<div class="hm-card hm-cd"><div class="kicker">出発まで / COUNTDOWN</div><div class="hm-cdv">'+countdown()+'</div></div>'+
 '<div class="hm-card"><div class="kicker">天気 / WEATHER</div><div class="hm-wx" id="hmwx"><p class="muted">讀取中…</p></div><p class="muted" id="hmwxn"></p></div>';
var hero=$('section.hero');hero.parentNode.insertBefore(kit,hero.nextSibling);


/* ---------- 天氣 ---------- */
var WC=function(c){return c===0?'☀️':c<=2?'🌤':c===3?'☁️':c<=48?'🌫':c<=67?'🌧':c<=77?'🌨':c<=82?'🌦':'⛈'};
function drawWx(L,t){$('#hmwx').innerHTML=L.map(function(x,i){return '<div class="hm-wxi"><span>'+WC(x.c)+'</span><b>'+Math.round(x.t)+'°</b><small>'+esc(WX[i].n)+'</small>'+(x.hi!=null?'<small>'+Math.round(x.lo)+'–'+Math.round(x.hi)+'°</small>':'')+'</div>'}).join('');
 var d=new Date(t);$('#hmwxn').textContent='目前天氣・'+(d.getMonth()+1)+'/'+d.getDate()+' '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)+' 更新（Open-Meteo）'}
var wx=get('wx',null);if(wx)drawWx(wx.L,wx.t);
fetch('https://api.open-meteo.com/v1/forecast?latitude='+WX.map(function(w){return w.lat})+'&longitude='+WX.map(function(w){return w.lon})+'&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=Asia%2FTokyo')
 .then(function(r){return r.json()}).then(function(j){var A=Array.isArray(j)?j:[j];if(!A[0].current)throw 0;
  var L=A.map(function(x){return {t:x.current.temperature_2m,c:x.current.weather_code,hi:x.daily?x.daily.temperature_2m_max[0]:null,lo:x.daily?x.daily.temperature_2m_min[0]:null}});var t=Date.now();set('wx',{L:L,t:t});drawWx(L,t)})
 .catch(function(){if(!wx)$('#hmwx').innerHTML='<p class="muted">沒有網路，連上網路後顯示天氣。</p>'});

/* ---------- 右側懸浮按鈕：回到最上、字體大小、檢查更新 ---------- */
var FSL=['標準','大','特大'];
var fab=document.createElement('div');fab.className='hm-fab';
fab.innerHTML='<button type="button" class="hm-top" aria-label="回到最上面" hidden><i>↑</i><small>最上</small></button>'+
 '<button type="button" class="hm-fsb" aria-label="字體大小"><i>字</i><small></small></button>'+
 '<button type="button" class="hm-upb" data-upd aria-label="檢查更新"><i>↻</i><small>更新</small></button>';
document.body.appendChild(fab);
var top=$('.hm-top',fab),fb=$('.hm-fsb',fab),cur=0;
function fsz(i){cur=i;H.classList.remove('hm-fs1','hm-fs2');if(i>0)H.classList.add('hm-fs'+i);$('small',fb).textContent=FSL[i];fb.setAttribute('aria-label','字體大小：'+FSL[i]+'（點一下切換）');set('fsz',i)}
fsz(Math.min(2,+get('fsz',0)||0));
fb.addEventListener('click',function(){fsz((cur+1)%3)});
top.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});
var tk=false;window.addEventListener('scroll',function(){if(tk)return;tk=true;requestAnimationFrame(function(){top.hidden=window.scrollY<900;tk=false})},{passive:true});
/* ---------- 地圖檢視器：點地圖全螢幕開原圖；手機雙指放大、單指拖曳、點兩下放大／還原、點一下返回；電腦滾輪放大、點一下返回 ---------- */
(function(){
var zv=document.createElement('div');zv.className='hm-zoom';zv.hidden=true;
zv.innerHTML='<img alt=""><button type="button" class="hm-zx" aria-label="返回">×</button><div class="hm-zhint">雙指放大・點一下返回</div>';
document.body.appendChild(zv);
var zi=zv.querySelector('img'),s=1,tx=0,ty=0,pts={},start=null,moved=false,lastTap=0,tapT=null;
function apply(){zi.style.transform='translate('+tx+'px,'+ty+'px) scale('+s+')'}
function clamp(){if(s<=1){s=1;tx=0;ty=0;return}var w=zi.offsetWidth*s,h=zi.offsetHeight*s,mx=Math.max(0,(w-innerWidth)/2),my=Math.max(0,(h-innerHeight)/2);tx=Math.max(-mx,Math.min(mx,tx));ty=Math.max(-my,Math.min(my,ty))}
function open(src,alt){zi.src=src;zi.alt=alt||'';s=1;tx=0;ty=0;apply();zv.hidden=false;H.classList.add('hm-lock');zv.classList.add('hm-zfresh');setTimeout(function(){zv.classList.remove('hm-zfresh')},2200)}
function close(){zv.hidden=true;H.classList.remove('hm-lock');zi.removeAttribute('src')}
function zoomAt(cx,cy,ns){ns=Math.max(1,Math.min(5,ns));var ox=cx-innerWidth/2,oy=cy-innerHeight/2;tx=ox-(ox-tx)*ns/s;ty=oy-(oy-ty)*ns/s;s=ns;clamp();apply()}
document.addEventListener('click',function(e){var a=e.target.closest('.hm-rmap a,.hm-map a');if(!a)return;e.preventDefault();var im=a.querySelector('img');open(a.getAttribute('href'),im&&im.alt)});
zv.addEventListener('click',function(e){if(e.target.closest('.hm-zx')){close();return}if(e.pointerType==='touch'||e.detail===0)return;if(!moved)close()});
zv.addEventListener('wheel',function(e){e.preventDefault();zoomAt(e.clientX,e.clientY,s*(e.deltaY<0?1.2:1/1.2))},{passive:false});
var md=null;
zv.addEventListener('mousedown',function(e){if(e.button)return;md={x:e.clientX,y:e.clientY,tx:tx,ty:ty};moved=false;e.preventDefault()});
window.addEventListener('mousemove',function(e){if(!md||zv.hidden)return;var dx=e.clientX-md.x,dy=e.clientY-md.y;if(Math.abs(dx)+Math.abs(dy)>4)moved=true;if(s>1){tx=md.tx+dx;ty=md.ty+dy;clamp();apply()}});
window.addEventListener('mouseup',function(){md=null});
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
zv.addEventListener('touchstart',function(e){e.preventDefault();for(var i=0;i<e.changedTouches.length;i++){var t=e.changedTouches[i];pts[t.identifier]={x:t.clientX,y:t.clientY}}
 var k=Object.keys(pts);if(k.length===1){start={x:pts[k[0]].x,y:pts[k[0]].y,tx:tx,ty:ty,t:Date.now()};moved=false}
 else if(k.length===2){var a=pts[k[0]],b=pts[k[1]];start={d:dist(a,b),s:s,cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,tx:tx,ty:ty};moved=true}},{passive:false});
zv.addEventListener('touchmove',function(e){e.preventDefault();for(var i=0;i<e.changedTouches.length;i++){var t=e.changedTouches[i];if(pts[t.identifier])pts[t.identifier]={x:t.clientX,y:t.clientY}}
 var k=Object.keys(pts);if(!start)return;
 if(k.length>=2&&start.d){var a=pts[k[0]],b=pts[k[1]],cx=(a.x+b.x)/2,cy=(a.y+b.y)/2,ns=Math.max(1,Math.min(5,start.s*dist(a,b)/start.d)),ox=start.cx-innerWidth/2,oy=start.cy-innerHeight/2;
  s=ns;tx=ox-(ox-start.tx)*ns/start.s+(cx-start.cx);ty=oy-(oy-start.ty)*ns/start.s+(cy-start.cy);clamp();apply()}
 else if(k.length===1&&start.t){var p=pts[k[0]],dx=p.x-start.x,dy=p.y-start.y;if(Math.abs(dx)+Math.abs(dy)>8)moved=true;if(s>1){tx=start.tx+dx;ty=start.ty+dy;clamp();apply()}}},{passive:false});
zv.addEventListener('touchend',function(e){e.preventDefault();var single=Object.keys(pts).length===1&&start&&start.t&&!moved&&Date.now()-start.t<300,tp=e.changedTouches[0];
 for(var i=0;i<e.changedTouches.length;i++)delete pts[e.changedTouches[i].identifier];
 var k=Object.keys(pts);if(k.length===1){start={x:pts[k[0]].x,y:pts[k[0]].y,tx:tx,ty:ty,t:0}}else if(!k.length)start=null;
 if(!single)return;
 if(tp&&e.target.closest&&e.target.closest('.hm-zx')){close();return}
 var now=Date.now();
 if(now-lastTap<300){clearTimeout(tapT);lastTap=0;if(s>1){s=1;tx=0;ty=0;apply()}else zoomAt(tp.clientX,tp.clientY,2.5);return}
 lastTap=now;tapT=setTimeout(function(){lastTap=0;close()},300)},{passive:false});
zv.addEventListener('touchcancel',function(){pts={};start=null});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!zv.hidden)close()});
})();
})();
