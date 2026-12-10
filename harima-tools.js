/* 海峽日和。旅の手帖：harima.html 專用的實用功能（只在 html.harima-theme 頁面執行）。
   倒數／今天、天氣、航班動態、住宿地址與「給人看」飯店卡、出發前清單、字體大小、回到最上。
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
var TODO={
 '出發前':['台灣駕照正本＋日文譯本（監理站申請）','確認租車預約、取車／還車時間（9/13 16:00–16:30 還車）','租車加購 ETC 卡（明石海峽大橋、高速公路）','姬路飯店無自有停車場：先查周邊收費停車','明石 Times 明石港、神戶合作停車場費用確認','9 月颱風與天氣','亞洲航空手提行李 7 公斤'],
 '隨身':['護照','台灣駕照＋日文譯本','信用卡（加油、停車）','零錢（投幣式停車場）','手機架、車充線','行動電源（只能手提）','防曬・摺疊傘']
};
var TIPS=[['🚗 靠左行駛','日本靠左行駛、駕駛座在右；右轉要讓對向直行車，紅燈不可右轉。'],['🅿️ 停車','住宿停車費現場付，表上金額為待確認估算；投幣式停車場常只收現金。'],['⛽ 還車前加滿','9/13 15:30 安排加油，記得保留加油收據給租車公司看。'],['🌀 九月颱風','出發前 3 天開始注意颱風路徑；明石海峽大橋強風時可能限速或封閉。']];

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

/* ---------- 登機證：點了看航班動態 ---------- */
$$('.tickets .ticket').forEach(function(t){var m=t.textContent.match(/AK17[67]/);if(!m)return;
 var a=document.createElement('a');a.className='hm-fs';a.href='https://www.trip.com/flights/status-'+FLIGHTS[m[0]]+'/';a.target='_blank';a.rel='noopener';a.textContent='航班動態 ↗';
 t.firstElementChild.appendChild(a)});

/* ---------- 日期：倒數、今天 ---------- */
function tokyoDate(){var d=new Date(Date.now()+9*3600e3);return d.toISOString().slice(0,10)}
var today=tokyoDate(),di=DAYS.indexOf(today);
var nav=$('nav.nav');
if(nav){var a=document.createElement('a');a.href='#kit';a.innerHTML='手帖<br>TOOLS';nav.appendChild(a);
 if(di>=0){var ta=$('a[href="#d'+(di+1)+'"]',nav);if(ta){ta.classList.add('hm-today');ta.setAttribute('aria-current','date')}
  if(!location.hash&&sessionStorage.getItem('hm27-jumped')!==today){sessionStorage.setItem('hm27-jumped',today);
   setTimeout(function(){var el=document.getElementById('d'+(di+1));if(el)el.scrollIntoView()},300)}}}
function countdown(){
 var n=Math.round((Date.parse(START+'T00:00:00+09:00')-Date.parse(today+'T00:00:00+09:00'))/864e5);
 if(n>0)return '<b>'+n+'</b><span>天後出發</span>';
 if(di>=0)return '<b>DAY '+(di+1)+'</b><span>旅途中・<a href="#d'+(di+1)+'">看今天 →</a></span>';
 return '<b>おかえり</b><span>旅程已結束</span>';
}

/* ---------- 旅の手帖區塊 ---------- */
var kit=document.createElement('section');kit.className='hm-kit';kit.id='kit';
var done=get('todo',{});
var todoHtml=Object.keys(TODO).map(function(g){return '<div class="hm-tg"><h4>'+esc(g)+'</h4>'+TODO[g].map(function(t){var id=g+'|'+t;return '<label class="hm-td"><input type="checkbox" data-hm-td="'+esc(id)+'"'+(done[id]?' checked':'')+'><span>'+esc(t)+'</span></label>'}).join('')+'</div>'}).join('');
kit.innerHTML=
 '<div class="kicker">06 / TRAVEL KIT</div><h2>旅の手帖</h2>'+
 '<div class="hm-grid">'+
  '<div class="hm-card hm-cd"><div class="kicker">出発まで / COUNTDOWN</div><div class="hm-cdv">'+countdown()+'</div><p class="muted">以日本時間計算・旅途中打開會自動跳到當天</p></div>'+
  '<div class="hm-card"><div class="kicker">天気 / WEATHER</div><div class="hm-wx" id="hmwx"><p class="muted">讀取中…</p></div><p class="muted" id="hmwxn"></p></div>'+
 '</div>'+
 '<div class="hm-grid hm-g2">'+
  '<div class="hm-card"><div class="kicker">持ち物 / CHECKLIST</div><p class="muted">勾選會存在這支手機。</p>'+todoHtml+'</div>'+
  '<div class="hm-card"><div class="kicker">ドライブの心得 / DRIVING NOTES</div>'+TIPS.map(function(t){return '<div class="hm-tip"><b>'+esc(t[0])+'</b><p>'+esc(t[1])+'</p></div>'}).join('')+'</div>'+
 '</div>'+
 '<div class="hm-card hm-wide hm-set"><div class="kicker">設定 / SETTINGS</div><div class="hm-setrow"><span>字體大小</span><div class="hm-seg" role="group" aria-label="字體大小">'+['標準','大','特大'].map(function(t,i){return '<button type="button" data-hm-fsz="'+i+'">'+t+'</button>'}).join('')+'</div><button type="button" class="hm-btn hm-btn2" data-upd>↻ 檢查更新</button></div></div>';
var foot=$('footer.footer');foot.parentNode.insertBefore(kit,foot);

kit.addEventListener('change',function(e){var c=e.target.closest('[data-hm-td]');if(!c)return;var d=get('todo',{});if(c.checked)d[c.getAttribute('data-hm-td')]=1;else delete d[c.getAttribute('data-hm-td')];set('todo',d)});

/* ---------- 字體大小 ---------- */
function fsz(i){H.classList.remove('hm-fs1','hm-fs2');if(i>0)H.classList.add('hm-fs'+i);$$('[data-hm-fsz]').forEach(function(b){b.setAttribute('aria-pressed',+b.getAttribute('data-hm-fsz')===i)});set('fsz',i)}
fsz(+get('fsz',0)||0);
kit.addEventListener('click',function(e){var b=e.target.closest('[data-hm-fsz]');if(b)fsz(+b.getAttribute('data-hm-fsz'));});


/* ---------- 天氣 ---------- */
var WC=function(c){return c===0?'☀️':c<=2?'🌤':c===3?'☁️':c<=48?'🌫':c<=67?'🌧':c<=77?'🌨':c<=82?'🌦':'⛈'};
function drawWx(L,t){$('#hmwx').innerHTML=L.map(function(x,i){return '<div class="hm-wxi"><span>'+WC(x.c)+'</span><b>'+Math.round(x.t)+'°</b><small>'+esc(WX[i].n)+'</small>'+(x.hi!=null?'<small>'+Math.round(x.lo)+'–'+Math.round(x.hi)+'°</small>':'')+'</div>'}).join('');
 var d=new Date(t);$('#hmwxn').textContent='目前天氣・'+(d.getMonth()+1)+'/'+d.getDate()+' '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)+' 更新（Open-Meteo）'}
var wx=get('wx',null);if(wx)drawWx(wx.L,wx.t);
fetch('https://api.open-meteo.com/v1/forecast?latitude='+WX.map(function(w){return w.lat})+'&longitude='+WX.map(function(w){return w.lon})+'&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=Asia%2FTokyo')
 .then(function(r){return r.json()}).then(function(j){var A=Array.isArray(j)?j:[j];if(!A[0].current)throw 0;
  var L=A.map(function(x){return {t:x.current.temperature_2m,c:x.current.weather_code,hi:x.daily?x.daily.temperature_2m_max[0]:null,lo:x.daily?x.daily.temperature_2m_min[0]:null}});var t=Date.now();set('wx',{L:L,t:t});drawWx(L,t)})
 .catch(function(){if(!wx)$('#hmwx').innerHTML='<p class="muted">沒有網路，連上網路後顯示天氣。</p>'});

/* ---------- 回到最上 ---------- */
var top=document.createElement('button');top.type='button';top.className='hm-top';top.setAttribute('aria-label','回到最上面');top.textContent='↑';top.hidden=true;document.body.appendChild(top);
top.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});
var tk=false;window.addEventListener('scroll',function(){if(tk)return;tk=true;requestAnimationFrame(function(){top.hidden=window.scrollY<900;tk=false})},{passive:true});
})();
