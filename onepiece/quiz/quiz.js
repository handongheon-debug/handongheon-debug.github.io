/* ============================================================
   FIND YOUR ONE PIECE — 3분 무료 10축 진단기 · 10가지 좌표로 내 인생의 나침반 만들기
   100% 브라우저 실시간 계산 (무료)
   ============================================================ */
(function(){
'use strict';

var $ = function(id){ return document.getElementById(id); };
var QBASE = 'https://handongheon-debug.github.io/onepiece/quiz/';

/* ==================== 교체 훅 (1줄) ==================== */
var CHECKOUT_URL = "https://gmc.liveklass.com/classes/329275";   // 라이브클래스 결제 URL (2026-12-28 연결)
var META_PIXEL_ID = "";           // 메타 픽셀 ID — 비어 있으면 로드 안 함
var SHARE_UNLOCK_KEY = "fyop_share_unlock_v1"; // 1명 공유 → 잠긴 1칸(WORST 3) 해금 상태 (localStorage)

/* ==================== 픽셀 훅 ==================== */
(function(){
  if(!META_PIXEL_ID) return;
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
  document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', META_PIXEL_ID); fbq('track', 'PageView');
})();

/* ==================== 유틸 ==================== */
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]; }); }
function clamp(v,a,b){ return Math.max(a, Math.min(b, v)); }
function r1(v){ return Math.round(v*10)/10; }
function pad2(n){ return (n<10?'0':'')+n; }
function qs(name){
  try {
    var m = new RegExp('[?&]'+name+'=([^&#]*)').exec(window.location.search);
    return m ? decodeURIComponent(m[1].replace(/\+/g,' ')) : '';
  } catch(e){ return ''; }
}
function toast(msg){
  var t = $('toast'); if(!t) return;
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._tm); toast._tm = setTimeout(function(){ t.classList.remove('show'); }, 2400);
}
function copyText(txt){
  if(navigator.clipboard && navigator.clipboard.writeText){
    return navigator.clipboard.writeText(txt).then(function(){ return true; }).catch(function(){ return legacyCopy(txt); });
  }
  return Promise.resolve(legacyCopy(txt));
}
function legacyCopy(txt){
  try {
    var ta = document.createElement('textarea');
    ta.value = txt; ta.setAttribute('readonly','');
    ta.style.position = 'fixed'; ta.style.left = '-9999px'; ta.style.top = '0';
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, txt.length);
    var ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return !!ok;
  } catch(e){ return false; }
}

/* ==================== 만세력 엔진 (life-toolkit-2027 이식) ==================== */
var CHEON = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
var CHEON_KO = ['갑','을','병','정','무','기','경','신','임','계'];
var JI = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
var JI_KO = ['자','축','인','묘','진','사','오','미','신','유','술','해'];
var STEM_YANG = [1,0,1,0,1,0,1,0,1,0];
var STEM_EL = [0,0,1,1,2,2,3,3,4,4];
var JI_EL = [4,2,0,0,2,1,1,2,3,3,2,4];
var STEM_IMG = ['큰 나무','풀과 덩굴','해','등불','산','밭','칼','보석','큰물','이슬'];
var STEM_BRIEF = ['곧게 자라 그늘이 되는','바람을 타서 멀리 가는','가까우면 뜨겁고 멀리서 보면 환한','좁지만 오래 밝히는','쉽게 안 움직여 사람이 의지하는','매일 조금씩 가꿔야 열매가 남는','결단하고 베어내는','다듬을수록 값이 오르는','넓게 흐르고 낮은 곳으로 가는','스며들어 조용히 모든 것을 적시는'];
var EL_KO = ['목','화','토','금','수'];
var EL_ONE = [
  '새로 벌이는 힘이 세요 — 시작한 것을 끝까지 키울 사람 하나를 곁에 두면 배로 커져요.',
  '드러내고 데우는 힘이 세요 — 다 태우지 않도록 식히는 시간을 일정에 먼저 넣으세요.',
  '받치고 지키는 힘이 세요 — 버티는 게 미덕인 만큼 1년에 하나는 일부러 자리를 옮겨보세요.',
  '베고 정리하는 힘이 세요 — 결단이 빠른 대신 잘린 건 다시 안 자라니, 한 주에 하나만 베세요.',
  '흐르고 잇는 힘이 세요 — 넓히는 힘에 둑 하나(고정된 자리·수입)를 먼저 놓으면 오래 갑니다.'
];

var LUNAR = [530130,1874,3749,333386,1611,2715,267606,1386,2905,137042,1874,400165,2853,2635,332443,2733,1386,133993,2985,465746,3474,3365,334413,2390,693,267693,1748,3497,138642,3730,396582,1319,2647,332470,2778,1748,200361,1865,464531,2707,1323,395867,2413,2922,269140,2980,2889,137875,2709,464171,1325,2733,333162,3506,3492,204105,3402,531093,2710,1366,395957,2773,1746,265893,3749,3658,199830,2715,464214,1386,2905,333650,1874,1829,267851,2635,529067,685,1387,396137,3497,3474,269093,3365,662093,2646,694,398765,1748,3497,335250,3730,3366,199254,2647,529078,2906,1748,331465,1865,1683,267559,1323,2651,136538,874,465749,2980,2889,334483,2709,1325,199261,2733,595370,1490,3493,335178,3402,2709,267565,1366,2741,136618,1746,396965,3749,3658,330902,3227,1370];

function jdn(y,m,d){
  var a = Math.floor((14-m)/12);
  var yy = y+4800-a;
  var mm = m+12*a-3;
  return d + Math.floor((153*mm+2)/5) + 365*yy + Math.floor(yy/4) - Math.floor(yy/100) + Math.floor(yy/400) - 32045;
}
function fromJdn(jj){
  var a = jj+32044;
  var b = Math.floor((4*a+3)/146097);
  var c = a - Math.floor(146097*b/4);
  var dd = Math.floor((4*c+3)/1461);
  var e = c - Math.floor(1461*dd/4);
  var m2 = Math.floor((5*e+2)/153);
  return { y:100*b+dd-4800+Math.floor(m2/10), m:m2+3-12*Math.floor(m2/10), d:e-Math.floor((153*m2+2)/5)+1 };
}
var LUNAR_BASE = jdn(1900,1,31);
function lunarSlots(yi){
  var leap = LUNAR[yi] >> 16, out = [], m;
  for(m=1;m<=12;m++){ out.push([m,false]); if(leap === m) out.push([m,true]); }
  return out;
}
function lunarLens(yi){
  var v = LUNAR[yi] & 0x1FFF, s = lunarSlots(yi), out = [], i;
  for(i=0;i<s.length;i++) out.push((v >> i) & 1 ? 30 : 29);
  return out;
}
function lunarYearDays(yi){
  var l = lunarLens(yi), s = 0, i;
  for(i=0;i<l.length;i++) s += l[i];
  return s;
}
function lunarToSolar(y,m,d,leap){
  if(y < 1900 || y > 2030) return null;
  var yi = y-1900, s = lunarSlots(yi), lens = lunarLens(yi);
  var idx = -1, i, total = 0, yy;
  for(i=0;i<s.length;i++){ if(s[i][0] === m && s[i][1] === !!leap) idx = i; }
  if(idx < 0) return null;
  if(d < 1 || d > lens[idx]) return null;
  for(yy=1900; yy<y; yy++) total += lunarYearDays(yy-1900);
  for(i=0;i<idx;i++) total += lens[i];
  total += d-1;
  return fromJdn(LUNAR_BASE + total);
}
function solarToLunar(y,m,d){
  var total = jdn(y,m,d) - LUNAR_BASE;
  if(total < 0) return null;
  var yi = 0, s, lens, i = 0;
  while(yi <= 130 && total >= lunarYearDays(yi)){ total -= lunarYearDays(yi); yi++; }
  if(yi > 130) return null;
  s = lunarSlots(yi); lens = lunarLens(yi);
  while(i < lens.length-1 && total >= lens[i]){ total -= lens[i]; i++; }
  if(total >= lens[i]) return null;
  return { y:1900+yi, m:s[i][0], d:total+1, leap:s[i][1] };
}
function tenGod(ds, ts){
  var de = STEM_EL[ds], te = STEM_EL[ts], same = STEM_YANG[ds] === STEM_YANG[ts];
  if(te === de) return same ? '비견' : '겁재';
  if(te === (de+1)%5) return same ? '식신' : '상관';
  if(te === (de+2)%5) return same ? '편재' : '정재';
  if(de === (te+2)%5) return same ? '편관' : '정관';
  return same ? '편인' : '정인';
}
var TERM_DAY = [5,4,6,5,6,6,7,8,8,8,7,7];
function pillars(sy,sm,sd,hb){
  var jj = jdn(sy,sm,sd);
  var di = ((jj+49)%60+60)%60;
  var ds = di%10, db = di%12;
  var yy = (sm < 2 || (sm === 2 && sd < 4)) ? sy-1 : sy;
  var yi = ((yy-4)%60+60)%60;
  var ys = yi%10, yb = yi%12;
  var mbr = (sd >= TERM_DAY[sm-1]) ? (sm%12) : ((sm-1)%12);
  var order = (mbr-2+12)%12;
  var startStem = ((ys%5)*2+2)%10;
  var ms = (startStem+order)%10;
  var hour = null;
  if(hb >= 0) hour = { stem:(ds*2+hb)%10, branch:hb };
  return { jdn:jj, dayStem:ds, dayBranch:db, year:{stem:ys,branch:yb}, month:{stem:ms,branch:mbr}, day:{stem:ds,branch:db}, hour:hour };
}
function elCount(pil){
  var c = [0,0,0,0,0];
  c[STEM_EL[pil.year.stem]]++; c[JI_EL[pil.year.branch]]++;
  c[STEM_EL[pil.month.stem]]++; c[JI_EL[pil.month.branch]]++;
  c[STEM_EL[pil.day.stem]]++; c[JI_EL[pil.day.branch]]++;
  if(pil.hour){ c[STEM_EL[pil.hour.stem]]++; c[JI_EL[pil.hour.branch]]++; }
  return c;
}

/* ==================== 휴먼디자인 간이 엔진 (생년월일시만 · 참고용) ==================== */
var GATE_WHEEL = [25,17,21,51,42,3,27,24,2,23,8,20,16,35,45,12,15,52,39,53,62,56,31,33,7,4,29,59,40,64,47,6,46,18,48,57,32,50,28,44,1,43,14,34,9,5,26,11,10,58,38,54,61,60,41,19,13,49,30,55,37,63,22,36];
var CHANNELS = [
  ['1','8','g','throat'],['2','14','g','sacral'],['3','60','sacral','root'],['4','63','ajna','head'],
  ['5','15','sacral','g'],['6','59','spleen','sacral'],['7','31','g','throat'],['9','52','sacral','root'],
  ['10','20','g','throat'],['10','34','g','sacral'],['10','57','g','spleen'],['11','56','ajna','throat'],
  ['12','22','throat','sp'],['13','33','g','throat'],['16','48','throat','spleen'],['17','62','ajna','throat'],
  ['18','58','spleen','root'],['19','49','root','sp'],['20','34','throat','sacral'],['20','57','throat','spleen'],
  ['21','45','heart','throat'],['23','43','throat','ajna'],['24','61','ajna','head'],['25','51','g','heart'],
  ['26','44','heart','spleen'],['27','50','sacral','spleen'],['29','46','sacral','g'],['30','41','sp','root'],
  ['32','54','spleen','root'],['34','57','sacral','spleen'],['35','36','throat','sp'],['37','40','sp','heart'],
  ['38','28','root','spleen'],['39','55','root','sp'],['42','53','sacral','root'],['47','64','ajna','head']
];
var CENTER_KO = {head:'머리',ajna:'아즈나',throat:'목',g:'G(자아)',heart:'하트(자아)',spleen:'비장',sacral:'천골',sp:'감정',root:'루트'};
/* 저정밀 궤도 요소 [a,e,L,peri, ra,re,rL,rp] (J2000) */
var PLN = {
  earth:[1.00000261,0.01671123,100.46457166,102.93768193,0.00000562,-0.00004392,35999.37244981,-0.00001531],
  mercury:[0.38709927,0.20563593,252.25032350,77.45779628,0.00000037,0.00001906,149472.67411175,0.16047689],
  venus:[0.72333566,0.00677672,181.97909950,131.60246718,0.00000390,-0.00004107,58517.81538729,0.00268329],
  mars:[1.52371034,0.09339410,-4.55343205,-23.94362959,0.00001847,0.00007882,19140.30268499,0.44441088],
  jupiter:[5.20288700,0.04838624,34.39644051,14.72847983,-0.00011607,-0.00013253,3034.74612775,0.21252668],
  saturn:[9.53667594,0.05386179,49.95424423,92.59887831,-0.00125091,-0.00050991,1222.49362201,-0.41897216],
  uranus:[19.18916464,0.04725744,313.23810451,170.95427630,-0.00196176,-0.00004397,428.48202785,0.40805281],
  neptune:[30.06992276,0.00859048,-55.12002969,44.96476227,0.00026291,0.00005105,218.45945325,-0.32241464],
  pluto:[39.48211675,0.24882730,238.92903833,224.06891629,-0.00031596,0.00005170,145.20780515,-0.04062942]
};
function helioXY(el, d){
  var T = d/36525;
  var a = el[0]+el[4]*T, e = el[1]+el[5]*T, L = el[2]+el[6]*T, peri = el[3]+el[7]*T;
  var M = ((L - peri) % 360 + 540) % 360 - 180;
  var Mr = M*Math.PI/180;
  var E = Mr + e*Math.sin(Mr)*(1 + e*Math.cos(Mr));
  var xv = a*(Math.cos(E) - e), yv = a*Math.sqrt(Math.max(0,1-e*e))*Math.sin(E);
  var lon = Math.atan2(yv, xv) + peri*Math.PI/180;
  var r = Math.sqrt(xv*xv + yv*yv);
  return { x:r*Math.cos(lon), y:r*Math.sin(lon) };
}
function geoLon(el, d, ex, ey){
  var h = helioXY(el, d);
  return ((Math.atan2(h.y-ey, h.x-ex)*180/Math.PI)+360)%360;
}
function gateOf(lon){
  var l = ((lon%360)+360)%360;
  var idx = Math.floor(l/5.625); if(idx > 63) idx = 63;
  var span = l - idx*5.625;
  return { gate: GATE_WHEEL[idx], line: Math.floor(span/0.9375)+1 };
}
function computeHD(sy,sm,sd,hour,min){
  var hh = (hour < 0) ? 12 : hour;
  var mm = (hour < 0) ? 0 : (min||0);
  var jd = jdn(sy,sm,sd) + (hh + mm/60 - 9)/24; // KST → UT
  var d = jd - 2451545.0;
  var e = helioXY(PLN.earth, d);
  var sun = ((Math.atan2(-e.y, -e.x)*180/Math.PI)+360)%360;
  var moon = (218.3165 + 13.176396*d + 6.289*Math.sin((134.9634+13.064993*d)*Math.PI/180)
    + 1.274*Math.sin((2*(297.8502+12.190749*d) - (134.9634+13.064993*d))*Math.PI/180)
    + 0.658*Math.sin(2*(297.8502+12.190749*d)*Math.PI/180)) % 360;
  var node = ((125.0445 - 0.0529539*d) % 360 + 360) % 360;
  var lons = {
    sun: sun, earth: (sun+180)%360, moon: moon, node: node, snode: (node+180)%360,
    mercury: geoLon(PLN.mercury, d, e.x, e.y), venus: geoLon(PLN.venus, d, e.x, e.y),
    mars: geoLon(PLN.mars, d, e.x, e.y), jupiter: geoLon(PLN.jupiter, d, e.x, e.y),
    saturn: geoLon(PLN.saturn, d, e.x, e.y), uranus: geoLon(PLN.uranus, d, e.x, e.y),
    neptune: geoLon(PLN.neptune, d, e.x, e.y), pluto: geoLon(PLN.pluto, d, e.x, e.y)
  };
  var active = {};
  Object.keys(lons).forEach(function(k){ active[gateOf(lons[k]).gate] = true; });
  var formed = CHANNELS.filter(function(c){ return active[+c[0]] && active[+c[1]]; });
  // 간이 보정: 13개 행성만으로 아무 채널도 안 잡히면(리플렉터) 태양·달·노드 중 사주와 닿는 채널을 하나 잡는다
  if(formed.length === 0){
    var cand = [lons.sun, lons.moon, lons.node, lons.mercury, lons.venus, lons.mars];
    var chosen = null;
    for(var ci=0; ci<cand.length && !chosen; ci++){
      var gg = gateOf(cand[ci]).gate;
      var chs = CHANNELS.filter(function(ch){ return +ch[0]===gg || +ch[1]===gg; });
      var sc = chs.filter(function(ch){ return ch[2]==='sacral' || ch[3]==='sacral'; })[0];
      if(sc) chosen = sc;
    }
    if(!chosen){ var g0 = gateOf(lons.sun).gate; chosen = CHANNELS.filter(function(ch){ return +ch[0]===g0 || +ch[1]===g0; })[0]; }
    if(chosen) formed = [chosen];
  }
  var graph = {}, defined = {};
  formed.forEach(function(c){
    (graph[c[2]] = graph[c[2]] || []).push(c[3]);
    (graph[c[3]] = graph[c[3]] || []).push(c[2]);
    defined[c[2]] = true; defined[c[3]] = true;
  });
  function connected(a,b){
    if(!graph[a]) return false;
    var seen = {}, q = [a]; seen[a] = true;
    while(q.length){ var cur = q.shift(); if(cur === b) return true;
      (graph[cur]||[]).forEach(function(nx){ if(!seen[nx]){ seen[nx] = true; q.push(nx); } }); }
    return false;
  }
  var type, strategy, sig;
  if(defined.sacral){
    if(connected('sacral','throat') || connected('sp','throat') || connected('root','throat') || connected('heart','throat')){
      type = '매니페스팅 제너레이터'; strategy = '기다렸다가 반응하고, 하면 알리기'; sig = '만족';
    } else { type = '제너레이터'; strategy = '기다렸다가 반응하기'; sig = '만족'; }
  } else if(connected('sp','throat') || connected('root','throat') || connected('heart','throat')){
    type = '매니페스터'; strategy = '기다렸다가 알리기'; sig = '평화';
  } else if(Object.keys(defined).length > 0){
    type = '프로젝터'; strategy = '초대를 기다리기'; sig = '성공';
  } else {
    type = '리플렉터'; strategy = '한 달 주기를 기다리기'; sig = '놀람';
  }
  var authority;
  if(defined.sp) authority = '감정 권위';
  else if(defined.sacral) authority = '성사(천골) 권위';
  else if(defined.spleen) authority = '비장 권위';
  else if(defined.heart) authority = '자아(심장) 권위';
  else if(defined.g) authority = '자아 투영(G) 권위';
  else authority = '정신(환경) 권위';
  var sg = gateOf(sun), eg = gateOf((sun+180)%360);
  var profile = sg.line + '/' + eg.line;
  return { type:type, strategy:strategy, sig:sig, authority:authority, profile:profile,
    sunGate:sg.gate, sunLine:sg.line, defined:Object.keys(defined).map(function(k){ return CENTER_KO[k]; }), formed:formed.length };
}

/* ==================== 기타 10축 데이터 ==================== */
var ZODIAC = [
  {n:'염소자리', el:'흙', mod:'활동', k:'책임·야망', line:'멀리 보고 한 계단씩 쌓는 쪽'},
  {n:'물병자리', el:'공기', mod:'고정', k:'독창·혁신', line:'남들과 다른 길을 먼저 걷는 쪽'},
  {n:'물고기자리', el:'물', mod:'변동', k:'공감·직관', line:'경계 없이 사람의 마음을 읽는 쪽'},
  {n:'양자리', el:'불', mod:'활동', k:'개척·용기', line:'먼저 내딛고 보는 쪽'},
  {n:'황소자리', el:'흙', mod:'고정', k:'안정·감각', line:'천천히, 그러나 끝까지 가는 쪽'},
  {n:'쌍둥이자리', el:'공기', mod:'변동', k:'호기심·소통', line:'말과 정보로 세상과 연결되는 쪽'},
  {n:'게자리', el:'물', mod:'활동', k:'보호·가족', line:'곁을 지키고 품는 쪽'},
  {n:'사자자리', el:'불', mod:'고정', k:'표현·자존', line:'무대 위에서 빛나는 쪽'},
  {n:'처녀자리', el:'흙', mod:'변동', k:'정교·봉사', line:'디테일을 다듬어 완성하는 쪽'},
  {n:'천칭자리', el:'공기', mod:'활동', k:'균형·관계', line:'사이를 맞추고 아름답게 조율하는 쪽'},
  {n:'전갈자리', el:'물', mod:'고정', k:'몰입·통찰', line:'겉보다 깊은 곳을 파고드는 쪽'},
  {n:'사수자리', el:'불', mod:'변동', k:'자유·확장', line:'더 넓은 세계로 활을 쏘는 쪽'}
];
var ZOD_CUT = [20,19,21,20,21,22,23,23,23,24,22,22];
function zodiacOf(m, d){
  var idx = (d < ZOD_CUT[m-1]) ? (m-1) : (m % 12);
  return ZODIAC[idx];
}
var NUM = {
  1:{t:'개척자', k:'시작·용기', line:'먼저 내딛는 사람'},
  2:{t:'중재자', k:'협력·감각', line:'사이를 잇는 사람'},
  3:{t:'표현자', k:'창작·소통', line:'드러내야 살아나는 사람'},
  4:{t:'건축가', k:'성실·구조', line:'틀을 세우는 사람'},
  5:{t:'자유인', k:'변화·확장', line:'멈추면 시드는 사람'},
  6:{t:'수호자', k:'책임·돌봄', line:'곁을 챙기는 사람'},
  7:{t:'해독자', k:'탐구·직관', line:'혼자 파고드는 사람'},
  8:{t:'성취자', k:'실현·권한', line:'판을 키우는 사람'},
  9:{t:'완성자', k:'포용·완결', line:'끝내고 비우는 사람'}
};
function dsum(n){ var s = 0; while(n > 0){ s += n % 10; n = Math.floor(n/10); } return s; }
function reduce1to9(n){ while(n > 9){ n = dsum(n); } return n; }
function numerology(y,m,d){
  var life = reduce1to9(dsum(y) + dsum(m) + dsum(d));
  var birth = reduce1to9(dsum(d));
  var py = reduce1to9(dsum(m) + dsum(d) + dsum(2027));
  return { life:life, birth:birth, pyear:py };
}
var MBTI = {
  ISTJ:{nick:'청렴한 현실주의자', line:'약속과 절차를 지키는 쪽 — 말보다 결과로 신뢰를 쌓고'},
  ISFJ:{nick:'용감한 수호자', line:'조용히 챙기고 끝까지 곁을 지키는 쪽'},
  INFJ:{nick:'선의의 옹호자', line:'사람의 마음과 큰 뜻을 함께 읽는 쪽'},
  INTJ:{nick:'용의주도한 전략가', line:'멀리 내다보고 설계를 짜는 쪽'},
  ISTP:{nick:'만능 재주꾼', line:'손에 잡히는 문제를 즉석에서 해결하는 쪽'},
  ISFP:{nick:'호기심 많은 예술가', line:'자기 감각과 취향을 조용히 지키는 쪽'},
  INFP:{nick:'열정적인 중재자', line:'마음속 이상과 진심을 좇는 쪽'},
  INTP:{nick:'논리적인 사색가', line:'원리와 구조를 끝까지 파고드는 쪽'},
  ESTP:{nick:'모험을 즐기는 사업가', line:'지금 이 순간의 판을 읽고 바로 뛰어드는 쪽'},
  ESFP:{nick:'자유로운 영혼의 연예인', line:'분위기와 사람을 살리는 데 천부적인 쪽'},
  ENFP:{nick:'재기발랄한 활동가', line:'사람과 아이디어에서 불이 붙고 마무리에서 꺼지는 쪽'},
  ENTP:{nick:'뜨거운 논쟁을 즐기는 변론가', line:'새 판을 짜고 질문을 던지는 쪽'},
  ESTJ:{nick:'엄격한 관리자', line:'기준을 세우고 일을 끝까지 굴러가게 하는 쪽'},
  ESFJ:{nick:'사교적인 외교관', line:'사람 사이를 챙기고 분위기를 정돈하는 쪽'},
  ENFJ:{nick:'정의로운 사회운동가', line:'사람을 모아 더 나은 쪽으로 이끄는 쪽'},
  ENTJ:{nick:'대담한 통솔자', line:'목표를 크게 잡고 판을 키우는 쪽'}
};
var ENNE = {
  1:{name:'완벽주의자', motive:'바르게, 흠 없이', line:'기준에 미달하는 나를 견디지 못하는 쪽'},
  2:{name:'조력자', motive:'누군가에게 꼭 필요한 사람', line:'곁에 있는 사람이 나를 필요로 할 때 살아 있는 쪽'},
  3:{name:'성취자', motive:'이루고 인정받기', line:'이룬 것으로 나를 증명하는 쪽'},
  4:{name:'낭만가', motive:'나만의 의미와 정체성', line:'평범해지지 않으려 자기만의 감정을 파는 쪽'},
  5:{name:'탐구자', motive:'이해하고 준비하기', line:'모르는 것에 노출되지 않으려 먼저 파고드는 쪽'},
  6:{name:'수호자', motive:'안전과 믿을 곳', line:'최악의 경우를 먼저 점검하고 곁을 지키는 쪽'},
  7:{name:'열정가', motive:'재미와 가능성', line:'갇히기 전에 다음 문을 여는 쪽'},
  8:{name:'도전자', motive:'스스로 통제하기', line:'내 판을 남에게 넘기지 않으려 정면으로 부딪히는 쪽'},
  9:{name:'평화주의자', motive:'갈등 없는 평화', line:'사이를 맞추느라 내 의견을 뒤로 미루는 쪽'}
};
var HOLLAND = {
  R:{name:'실재형', verb:'손으로 만들고 고치기', short:'손·장비'},
  I:{name:'탐구형', verb:'파고들어 원리 찾기', short:'분석·연구'},
  A:{name:'예술형', verb:'표현하고 만들기', short:'창작·표현'},
  S:{name:'사회형', verb:'돕고 가르치기', short:'사람·돌봄'},
  E:{name:'진취형', verb:'설득하고 판 벌이기', short:'영향·설득'},
  C:{name:'관습형', verb:'정리하고 기준 세우기', short:'정리·규칙'}
};
var HORDER = ['R','I','A','S','E','C'];
var DISC = {
  D:{name:'주도형', line:'결론부터, 빠르게 밀어붙이는 쪽'},
  I:{name:'사교형', line:'사람과 분위기로 움직이는 쪽'},
  S:{name:'안정형', line:'차분히, 곁을 지키며 가는 쪽'},
  C:{name:'신중형', line:'근거와 정확함으로 움직이는 쪽'}
};
var ATTACH = {
  secure:{name:'안정형', short:'가까움도 거리도 편안', line:'연락이 없어도 나를 의심하지 않고, 필요하면 먼저 말해요.'},
  anxious:{name:'불안형', short:'확인이 필요해지는', line:'답장이 늦으면 시나리오를 써요. 확인하면 대부분 괜찮다는 걸 알지만, 그 전까지가 길어요.'},
  avoidant:{name:'회피형', short:'가까워지면 혼자만의 항구로', line:'부탁받으면 다 해주다가, 정작 힘든 건 말하지 않고 사라져요.'}
};

/* ==================== 12문항 (대화형) ==================== */
var QUESTIONS = [
  { cat:'MBTI · 에너지', q:'주말이 끝나갈 때, 에너지가 차오르는 건 어느 쪽이야?',
    opts:[
      { t:'사람을 만나고 수다 떨며 충전돼', v:{ei:2}, r:'사람 속에서 충전되는 쪽이구나 — 같이 있을 때 불이 붙겠다.' },
      { t:'약속을 다 비우고 혼자만의 시간을 가져야 충전돼', v:{ei:-2}, r:'혼자만의 항구가 있어야 멀리 가는 사람이구나.' },
      { t:'같이 일할 때 아이디어가 더 잘 나와', v:{ei:1}, r:'같이 굴려야 아이디어가 나오는 쪽이구나.' },
      { t:'혼자 조용히 있어야 머리가 맑아져', v:{ei:-1}, r:'조용히 있어야 머리가 맑아지는 쪽이구나.' }
    ]},
  { cat:'MBTI · 인식', q:'새로운 걸 배울 때, 머리에 먼저 그려지는 건?',
    opts:[
      { t:'전체 그림 — 이게 결국 어떤 세상이 될지', v:{sn:2}, r:'큰 그림이 먼저 보이는 쪽이구나 — 방향을 잡을 때 강하겠다.' },
      { t:'바로 써먹을 구체적인 방법', v:{sn:-2}, r:'손에 잡히는 걸 먼저 아는 실전형이구나.' },
      { t:'왜 이게 중요한지 — 원리와 배경', v:{sn:1}, r:'원리부터 파고들어야 납득하는 쪽이구나.' },
      { t:'내가 이미 아는 것과 뭐가 다른지', v:{sn:-1}, r:'아는 것과 비교해서 배우는 쪽이구나.' }
    ]},
  { cat:'MBTI · 판단', q:'친구가 고민을 털어놓을 때, 내 입에서 먼저 나가는 말은?',
    opts:[
      { t:'“그건 이렇게 해결하면 돼” — 순서를 짚어준다', v:{tf:2}, r:'해결부터 건네는 사람이구나 — 곁에 있으면 든든하다.' },
      { t:'“많이 힘들었겠다” — 마음부터 만져준다', v:{tf:-2}, r:'마음부터 만지는 사람이구나 — 사람들이 먼저 너를 찾겠다.' },
      { t:'“같이 정리해 보자” — 상황을 함께 본다', v:{tf:1}, r:'같이 정리하자고 하는 쪽이구나.' },
      { t:'“그 사람은 왜 그랬을까” — 사람을 먼저 본다', v:{tf:-1}, r:'상황보다 사람을 먼저 보는 쪽이구나.' }
    ]},
  { cat:'MBTI · 생활', q:'여행 전날, 내 가방과 머릿속은?',
    opts:[
      { t:'동선·예약·시간표가 이미 표로 짜여 있다', v:{jp:2}, r:'표가 있어야 마음이 놓이는 쪽이구나.' },
      { t:'일단 떠나고, 유연하게 정한다', v:{jp:-2}, r:'떠나면서 길을 만드는 쪽이구나.' },
      { t:'큰 틀만 잡고 나머지는 현장에서 정한다', v:{jp:-1}, r:'큰 틀만 잡고 현장에서 맞추는 쪽이구나.' },
      { t:'체크리스트가 없으면 불안하다', v:{jp:1}, r:'체크리스트가 있어야 안심하는 쪽이구나.' }
    ]},
  { cat:'Holland · 흥미 ①', q:'퇴근하고 “이거 하면서 놀랐어” 싶은 순간은?',
    opts:[
      { t:'뭔가를 직접 손으로 만들거나 고쳤을 때', v:{h:{R:2}}, r:'손으로 만져서 결과가 나올 때가 제일 재밌구나.' },
      { t:'궁금한 걸 파고들어 원리를 알아냈을 때', v:{h:{I:2}}, r:'원리를 알아내는 순간이 제일 짜릿하구나.' },
      { t:'글·그림·영상으로 내 생각을 표현했을 때', v:{h:{A:2}}, r:'표현해야 비로소 살아나는 사람이구나.' },
      { t:'누군가에게 도움이 되거나 설명해줬을 때', v:{h:{S:2}}, r:'누군가에게 도움이 될 때 제일 뿌듯하구나.' },
      { t:'사람들을 모아 판을 벌이거나 이겼을 때', v:{h:{E:2}}, r:'사람을 모으고 판을 벌일 때 심장이 뛰는구나.' },
      { t:'어질러진 걸 표·목록으로 딱 정리했을 때', v:{h:{C:2}}, r:'어질러진 걸 정리해 둘 때 마음이 편한 쪽이구나.' }
    ]},
  { cat:'Holland · 흥미 ②', q:'일에서 “이건 진짜 못 견디겠다” 싶은 건?',
    opts:[
      { t:'이론 없이 그냥 시키는 대로만 하는 것', v:{h:{I:1.5, A:0.5}}, r:'이유 없이 시키는 대로는 못 견디겠구나.' },
      { t:'사람을 상대하지 않고 숫자·서류만 보는 것', v:{h:{E:1, S:1}}, r:'사람 없이 숫자·서류만 보는 건 답답하겠다.' },
      { t:'감정·취향이 쏙 빠진 결과물만 반복하는 것', v:{h:{A:1.5, I:0.5}}, r:'취향 빠진 결과물 반복은 숨이 막히겠다.' },
      { t:'혼자만 일해서 결과를 같이 나눌 사람이 없는 것', v:{h:{S:1.5, E:0.5}}, r:'같이 나눌 사람이 없으면 힘이 빠지는구나.' },
      { t:'결정권 없이 누가 시키는 일만 하는 것', v:{h:{E:1.5, C:0.5}}, r:'결정권 없이 시키는 일만 하기는 싫겠다.' },
      { t:'규칙 없이 매번 즉흥적으로 바뀌는 것', v:{h:{C:1.5, R:0.5}}, r:'규칙이 매번 바뀌면 못 버티겠구나.' }
    ]},
  { cat:'에니어그램 · 동기 ①', q:'가장 깊은 곳에서 “이건 진짜 싫어” 싶은 건?',
    opts:[
      { t:'잘못하는 것 — 기준에 못 미치는 나', v:{enne:1}, r:'기준에 못 미치는 나를 제일 견디기 힘든 쪽이구나.' },
      { t:'받아주는 사람이 없는 것', v:{enne:2}, r:'받아주는 사람이 없는 자리가 제일 무섭겠다.' },
      { t:'아무것도 이루지 못하는 것', v:{enne:3}, r:'이룬 게 없는 나를 상상하기 싫은 쪽이구나.' },
      { t:'평범해서 나라는 사람이 안 보이는 것', v:{enne:4}, r:'평범하게 묻혀 사라지는 게 제일 싫은 쪽이구나.' },
      { t:'모르는 것 — 준비 없이 압도당하는 것', v:{enne:5}, r:'준비 없이 압도당하는 게 제일 무섭겠다.' },
      { t:'믿었던 곳이 흔들리는 것 — 안전하지 않은 것', v:{enne:6}, r:'믿었던 곳이 흔들리는 게 제일 무섭구나.' },
      { t:'갇히는 것 — 재미와 가능성이 사라지는 것', v:{enne:7}, r:'갇히는 게 제일 무서워서 늘 다음 문을 찾는 쪽이구나.' },
      { t:'지배당하는 것 — 내 판을 남이 쥐는 것', v:{enne:8}, r:'내 판을 남이 쥐는 건 못 참겠구나.' },
      { t:'갈등 — 사이가 틀어지거나 내가 사라지는 것', v:{enne:9}, r:'사이가 틀어지거나 내가 사라지는 게 제일 힘들겠다.' }
    ]},
  { cat:'에니어그램 · 동기 ②', q:'스트레스가 한계까지 오르면 나는?',
    opts:[
      { t:'더 엄격해진다 — 기준을 다시 세운다', v:{enne:1}, r:'스트레스 받으면 더 엄격해지는 쪽이구나.' },
      { t:'사람을 더 챙긴다 — 내가 없으면 안 될 것 같다', v:{enne:2}, r:'힘들수록 남을 더 챙기는 쪽이구나.' },
      { t:'일을 더 한다 — 성과로 증명한다', v:{enne:3}, r:'힘들수록 일을 더 해서 증명하는 쪽이구나.' },
      { t:'혼자만의 감정에 잠긴다', v:{enne:4}, r:'힘들면 혼자 감정에 잠기는 쪽이구나.' },
      { t:'다 문 닫고 분석한다', v:{enne:5}, r:'힘들면 문 닫고 분석하는 쪽이구나.' },
      { t:'최악의 시나리오를 미리 점검한다', v:{enne:6}, r:'힘들면 최악을 미리 점검하는 쪽이구나.' },
      { t:'다른 재밌는 걸로 도망간다', v:{enne:7}, r:'힘들면 다른 재밌는 걸로 도망가는 쪽이구나.' },
      { t:'정면으로 충돌한다', v:{enne:8}, r:'힘들면 정면으로 부딪히는 쪽이구나.' },
      { t:'잠적한다 — 아무것도 안 하고 싶다', v:{enne:9}, r:'힘들면 잠적하고 아무것도 안 하고 싶어지는 쪽이구나.' }
    ]},
  { cat:'DiSC · 소통 ①', q:'회의에서 의견이 갈릴 때, 내가 먼저 하는 말은?',
    opts:[
      { t:'일단 결론부터 — “그래서 이렇게 하자”', v:{disc:{D:2}}, r:'결론부터 내는 쪽이구나 — 회의가 빨라지겠다.' },
      { t:'분위기를 살린다 — “좋은 얘기 나왔네, 이게 어때?”', v:{disc:{I:2}}, r:'분위기를 살리는 쪽이구나 — 사람들이 말을 꺼내게 되겠다.' },
      { t:'다들 얘기할 때까지 기다렸다가 정리한다', v:{disc:{S:2}}, r:'다 듣고 정리하는 쪽이구나 — 편안함을 주는 사람이다.' },
      { t:'근거·숫자·사례를 먼저 확인하자고 한다', v:{disc:{C:2}}, r:'근거를 먼저 확인하는 쪽이구나 — 실수가 적겠다.' }
    ]},
  { cat:'DiSC · 소통 ②', q:'해야 할 일이 산처럼 쌓였을 때?',
    opts:[
      { t:'제일 빨리 끝낼 수 있는 것부터 치고 나간다', v:{disc:{D:2}}, r:'빨리 치고 나가는 쪽이구나.' },
      { t:'누구랑 같이 할지부터 정하고 시작한다', v:{disc:{I:2}}, r:'같이 할 사람부터 정하는 쪽이구나.' },
      { t:'익숙한 순서대로 차분히 하나씩', v:{disc:{S:2}}, r:'익숙한 순서대로 차분히 하는 쪽이구나.' },
      { t:'표로 쪼개고 우선순위를 다시 매긴다', v:{disc:{C:2}}, r:'표로 쪼개고 우선순위를 매기는 쪽이구나.' }
    ]},
  { cat:'애착유형 · 관계 ①', q:'가까운 사람과 가까워질수록 나는?',
    opts:[
      { t:'편안하다 — 가까움도 거리도 자연스럽다', v:{att:{secure:2}}, r:'가까움도 거리도 편안한 쪽이구나 — 관계에서 덜 지치겠다.' },
      { t:'확인이 필요해진다 — 사랑받는지 자꾸 확인하고 싶다', v:{att:{anxious:2}}, r:'확인이 필요해지는 쪽이구나 — 그 마음을 알아줄 사람이 필요하겠다.' },
      { t:'숨이 막혀서 혼자만의 시간이 필요하다', v:{att:{avoidant:2}}, r:'가까워질수록 혼자만의 시간이 필요한 쪽이구나.' },
      { t:'아쉬워하는 기색이 보이면 먼저 거리를 둔다', v:{att:{avoidant:1}}, r:'상대가 아쉬워하면 먼저 선을 긋는 쪽이구나.' }
    ]},
  { cat:'애착유형 · 관계 ②', q:'연락이 평소보다 뜸해졌을 때?',
    opts:[
      { t:'바쁘겠거니 — 내 하루를 산다', v:{att:{secure:2}}, r:'바쁘겠거니 하고 내 하루를 사는 쪽이구나.' },
      { t:'뭐 잘못했나 계속 신경 쓰이고, 답장을 보낸다', v:{att:{anxious:2}}, r:'계속 신경 쓰이고 답장을 보내는 쪽이구나.' },
      { t:'타이밍을 놓쳐 그냥 각자의 일에 집중한다', v:{att:{avoidant:2}}, r:'타이밍을 놓치면 그냥 각자의 일에 집중하는 쪽이구나.' },
      { t:'먼저 “바빠?” 하고 안부를 보낸다', v:{att:{secure:1}}, r:'먼저 안부를 보내는 쪽이구나 — 확인하되 추락하지는 않겠다.' }
    ]}
];

/* ==================== 8각 결 밸런스 ==================== */
var RADAR_LABELS = ['말·창작','사람·관계','탐구·학습','추진·실행','규율·지속','돈·협상','회복·휴식','분석·구조'];
var CLOSING = [
  '표현이 숨을 고를 때, 글로 남기는 15분이 가장 빠른 회복이에요.',
  '혼자 잘하려는 힘이 강한 만큼, 한 사람을 곁에 두면 속도가 두 배로 붙어요.',
  '이미 아는 걸 더 파고들기보다, 궁금한 것을 바깥에 물어보는 주 1회가 숙제예요.',
  '생각이 끝나면 5분만 움직이는 규칙 하나 — 그게 2027의 승부처예요.',
  '의지가 아니라 구조로 버텨야 해요. 반복 일정표 한 장이 이번 해의 무기예요.',
  '재능은 이미 넘쳐요. 이번 해의 숙제는 그 재능에 값과 날짜를 붙이는 일이에요.',
  '멈추는 것도 실력이에요. 잠드는 시간을 30분만 앞당겨도 다음 달이 달라져요.',
  '결정 전에 24시간만 재워두세요 — 느낌을 숫자 한 줄로 적는 것만으로 충분해요.'
];

/* ==================== 커리어 DB (30) ==================== */
var CAREERS = [
  { t:'브랜드 스토리텔러 · 콘텐츠 전략가', h:'ASE', m:'NF', d:'IS', e:[4,7], el:['목','화'], domain:'content',
    avoid:'내 목소리가 빠진 기획서를 하루 종일 정리하는 자리',
    why:'이야기로 사람을 움직이고, 그 이야기를 자산으로 남기는 자리예요. 이미 쌓인 경험을 “내 이야기”로 번역하면 바로 값이 됩니다.',
    road:['첫 글 3편으로 포트폴리오 1장 만들기','8주 동안 주 1편 발행 → 사례 1개 확보','가격표 1장 들고 제안 10건 보내기'] },
  { t:'1:1 코치 · 인터뷰 기반 컨설턴트', h:'SAI', m:'NF', d:'SI', e:[2,4], el:['토','수'], domain:'people',
    avoid:'답이 정해진 매뉴얼을 하루 열 번 반복하는 자리',
    why:'한 사람의 이야기를 끝까지 듣고, 그 안에서 다음 문장을 찾아주는 일이 가장 큰 보상으로 돌아와요.',
    road:['지인 5명에게 30분 유료 대화 1회','질문지 1장으로 인터뷰 3건','사례 후기 1건과 단가표'] },
  { t:'콘텐츠 프로듀서 · 공연·행사 기획', h:'EAS', m:'EN', d:'DI', e:[3,7], el:['화','목'], domain:'content',
    avoid:'정산표와 규정만 앞에 놓인 영업관리 자리',
    why:'사람과 아이디어를 한 무대에 올려 결국 “사건”으로 만들 때 에너지가 폭발해요.',
    road:['좋아하는 행사 5개를 해부한 기획 노트','작은 모임 1개를 직접 열기','제안서 1장 + 예산표 1장'] },
  { t:'강의·워크숍 퍼실리테이터', h:'SEA', m:'ENF', d:'ID', e:[2,7], el:['화','토'], domain:'people',
    avoid:'누구와도 말하지 않고 혼자 숫자만 들여다보는 자리',
    why:'알려주고 깨닫게 하는 순간에 사람이 모여요. 10명을 1시간 동안 깨어 있게 하는 힘이 있어요.',
    road:['30분짜리 강의 1개 대본','무료 워크숍 1회 → 피드백','유료 클래스 1개 열기'] },
  { t:'뉴스레터 · 커뮤니티 운영자', h:'ASC', m:'IF', d:'SI', e:[4,9], el:['목','수'], domain:'content',
    avoid:'즉답과 단가 협상이 매일 오가는 영업 자리',
    why:'매주 한 편을 꾸준히 쓰고, 그 글로 사람이 모이게 하는 자리예요. 혼자 해도 자산이 남아요.',
    road:['뉴스레터 이름·대상 정하기','4주 연속 발행','구독자 100명 → 창간 멤버 모임'] },
  { t:'UX 리서처 · 사용자 인터뷰어', h:'ISA', m:'INF', d:'CI', e:[4,5], el:['수','금'], domain:'analyst',
    avoid:'근거 없이 빨리 결론만 밀어붙이는 자리',
    why:'사람의 말과 행동에서 진짜 이유를 찾아내는 일. 듣는 힘이 그대로 무기가 돼요.',
    road:['인터뷰 가이드 1장','사용자 인터뷰 5명 기록','인사이트 리포트 1장'] },
  { t:'프로덕트 디자이너', h:'AIR', m:'IN', d:'CI', e:[4,5], el:['목','금'], domain:'builder',
    avoid:'디자인 없이 숫자만 보고 지표를 쫓는 자리',
    why:'머릿속 그림을 손으로 옮겨 사람이 쓰는 물건으로 만드는 자리.',
    road:['기존 서비스 1개 개선안 리디자인','포트폴리오 3장','첫 외주 1건'] },
  { t:'데이터 분석가 · 리서처', h:'ICR', m:'IT', d:'CS', e:[1,5], el:['금','수'], domain:'analyst',
    avoid:'사람의 감정을 매일 달래야 하는 자리',
    why:'어질러진 숫자에서 의미를 꺼내는 일이 안정감을 줘요. “왜?”를 끝까지 파는 힘이 무기예요.',
    road:['스프레드시트·SQL 중 1개 익히기','흥미로운 주제 데이터 1개 분석','결과 한 장으로 공유'] },
  { t:'소프트웨어 엔지니어 · 빌더', h:'IRC', m:'IT', d:'CD', e:[5,1], el:['금','수'], domain:'builder',
    avoid:'어제와 늘 같은 절차만 반복하는 사무 자리',
    why:'만든 것이 바로 동작하는 즉시성, 혼자 깊이 몰입할 수 있는 구조가 맞아요.',
    road:['작은 도구 1개 기획','2주 안에 프로토타입','공개 저장소 + 첫 사용자'] },
  { t:'마케팅 그로스 매니저', h:'EIC', m:'ENT', d:'DI', e:[3,8], el:['화','금'], domain:'business',
    avoid:'혼자 방에 틀어박혀 결과물 없이 계획만 쓰는 자리',
    why:'숫자와 사람의 반응을 함께 보며 판을 키우는 일. 빠른 실험이 재밌어요.',
    road:['좋아하는 브랜드 캠페인 3개 해부','작은 실험 1개 직접 돌려보기','결과 리포트 1장'] },
  { t:'세일즈 · 파트너십 리드', h:'ESI', m:'ENT', d:'DI', e:[3,8], el:['화','금'], domain:'business',
    avoid:'전화 한 통 없이 서류만 검토하는 자리',
    why:'사람을 만나 관계를 만들고, 그 관계가 계약으로 바뀌는 걸 직접 보는 자리.',
    road:['아는 사람 20명 리스트','제안 메일 10건','첫 계약 1건'] },
  { t:'창업가 · 사업개발', h:'EIS', m:'ENT', d:'DC', e:[3,8], el:['화','목'], domain:'business',
    avoid:'지시받은 일을 정해진 시간에 반복하는 자리',
    why:'없던 판을 직접 만드는 쪽이 가장 빠르게 배우고 성장해요.',
    road:['해결할 문제 1개를 한 문장으로','첫 고객 3명 인터뷰','최소 상품 1개 판매'] },
  { t:'브랜드 매니저', h:'EAC', m:'EN', d:'DI', e:[3,6], el:['화','토'], domain:'business',
    avoid:'이야기 없이 단가표만 들고 다니는 자리',
    why:'브랜드의 세계관을 짜고 매장·상품·문구를 하나로 묶는 일이 잘 맞아요.',
    road:['브랜드 1개 세계관 1장','상품·굿즈 기획안 1개','런칭 캠페인 1회'] },
  { t:'HR · 조직개발(러닝)', h:'SEC', m:'ENF', d:'SI', e:[2,6], el:['토','목'], domain:'people',
    avoid:'사람 없이 규정만 점검하는 자리',
    why:'사람이 자라는 구조를 만드는 일 — 가르치고 돕는 본능이 여기서 녹아요.',
    road:['교육 프로그램 1개 벤치마킹','사내 워크숍 1회 기획','후기·지표 정리'] },
  { t:'교사 · 교육 콘텐츠 설계자', h:'SAC', m:'ENF', d:'SI', e:[2,9], el:['목','토'], domain:'people',
    avoid:'빠른 실적만 요구하는 숫자 압박 자리',
    why:'어렵게 느껴지는 것을 쉽게 번역해 건네는 일이 천직이에요.',
    road:['수업 1개 대본 쓰기','학습자 3명에게 시연','교재 1장으로 정리'] },
  { t:'심리상담 · 임상', h:'SIA', m:'INF', d:'CS', e:[2,4], el:['수','토'], domain:'people',
    avoid:'감정을 배제한 계산·통계 자리',
    why:'사람의 마음을 깊이 듣고, 함께 의미를 찾는 자리.',
    road:['상담 관련 자격·과정 알아보기','관련 기관 봉사·인턴 1회','후기·사례 정리'] },
  { t:'요리사 · 푸드 크리에이터', h:'RAE', m:'ESF', d:'IS', e:[7,2], el:['토','화'], domain:'craft',
    avoid:'하루 종일 숫자와 양식만 다루는 자리',
    why:'손으로 만들고, 바로 누군가에게 먹여 기쁨을 주는 순간이 확실한 보상이에요.',
    road:['시그니처 메뉴 1개 정하기','사진·영상 10개','작은 판매 1회'] },
  { t:'공예 · 제품 장인(메이커)', h:'RAI', m:'ISF', d:'CI', e:[4,9], el:['금','토'], domain:'craft',
    avoid:'매일 같은 서류를 대량으로 처리하는 자리',
    why:'하나를 오래 다듬어 내 이름이 붙는 물건을 남기는 자리.',
    road:['작품 3개 완성','장터·전시 1회 참여','온라인 숍 1개 열기'] },
  { t:'건축 · 공간 디자이너', h:'ARI', m:'INT', d:'CI', e:[1,5], el:['금','토'], domain:'builder',
    avoid:'사람을 마주하지 않고 계약서만 쓰는 자리',
    why:'공간이라는 아주 큰 물건으로 사람의 하루를 바꾸는 일.',
    road:['공간 3곳 케이스 스터디','내 공간 리디자인 1개','포트폴리오 5장'] },
  { t:'사진작가 · 영상감독', h:'ARE', m:'ISF', d:'ID', e:[4,7], el:['화','목'], domain:'craft',
    avoid:'창작 없이 정해진 보고서만 쓰는 자리',
    why:'세상을 내 눈으로 잘라 보여주는 일. 관찰과 표현이 동시에 쓰여요.',
    road:['주제 1개 정해 30컷 촬영','전시·릴스 1회 업로드','첫 유료 촬영 1건'] },
  { t:'음악 · 사운드 프로듀서', h:'ARI', m:'INFP', d:'CI', e:[4,9], el:['수','목'], domain:'craft',
    avoid:'즉각적인 숫자 실적을 매일 요구하는 자리',
    why:'혼자 깊이 몰입해 내 소리를 만드는 과정 자체가 보상이에요.',
    road:['곡·사운드 1개 완성','플랫폼에 3개 공개','협업 1회'] },
  { t:'패션 · 스타일 디렉터', h:'AES', m:'ESF', d:'ID', e:[3,7], el:['화','목'], domain:'craft',
    avoid:'재고·정산 숫자만 들여다보는 자리',
    why:'취향을 눈에 보이는 것으로 만들고 사람 앞에 세우는 자리.',
    road:['무드보드 3개','코디·화보 1회','브랜드 SNS 1개 운영'] },
  { t:'재무 · 회계 관리자', h:'CEI', m:'IST', d:'CS', e:[1,6], el:['금','토'], domain:'order',
    avoid:'사람·아이디어를 매일 새로 만들어야 하는 자리',
    why:'정확한 규칙 안에서 숫자를 맞추는 일이 주는 안정감.',
    road:['관련 자격증 1개 준비','엑셀·회계 툴 익히기','실무 인턴·단기 경력'] },
  { t:'운영 · 프로세스 매니저', h:'CSR', m:'ISJ', d:'SC', e:[1,6], el:['토','금'], domain:'order',
    avoid:'정해진 과정 없이 즉흥적으로 굴러가는 자리',
    why:'어질러진 일을 순서와 규칙으로 바꿔 모두가 편해지게 하는 자리.',
    road:['업무 매뉴얼 1개 작성','반복 업무 자동화 1건','개선안 제출'] },
  { t:'법무 · 컴플라이언스', h:'CIE', m:'ITJ', d:'CS', e:[1,5], el:['금','수'], domain:'order',
    avoid:'감정 소통과 즉흥적 영업이 필요한 자리',
    why:'규칙의 허점을 찾고, 리스크를 미리 막는 일이 잘 맞아요.',
    road:['관련 법·규정 스터디 1개','체크리스트 1장','자문·인턴 1회'] },
  { t:'의사 · 간호 · 헬스케어 전문직', h:'ISR', m:'ISJ', d:'CS', e:[1,2], el:['수','금'], domain:'care',
    avoid:'사람 없이 숫자·문서만 반복하는 자리',
    why:'아픈 사람을 정확하게 진단하고 끝까지 챙기는 일.',
    road:['관련 전공·자격 확인','병원 봉사 1회','전문 분야 정하기'] },
  { t:'영업관리 · 정산 담당', h:'CES', m:'ESJ', d:'SC', e:[1,6], el:['금','토'], domain:'order',
    avoid:'새로운 아이디어와 감정 표현이 매일 필요한 자리',
    why:'일이 정해진 틀 안에서 차곡차곡 쌓이는 걸 좋아하는 쪽.',
    road:['정산·ERP 툴 1개 숙지','장부 정리 1달','업무 개선안 1건'] },
  { t:'연구원(과학·학계)', h:'IRA', m:'INT', d:'CI', e:[5,1], el:['수','금'], domain:'analyst',
    avoid:'즉시 성과를 내야 하는 영업·판촉 자리',
    why:'한 질문을 몇 년이고 파고들 수 있는 자리.',
    road:['관심 주제 1개 정하기','선행 연구 10편 읽기','소논문·요약 1편'] },
  { t:'사회적기업 · 비영리 기획', h:'SEA', m:'ENF', d:'SI', e:[2,6], el:['목','토'], domain:'people',
    avoid:'수익 숫자만 쫓는 경쟁적 영업 자리',
    why:'좋은 뜻을 구조로 만들어 사람을 모으는 자리.',
    road:['사례 3곳 알아보기','작은 캠페인 1회','모금·후원 1건'] },
  { t:'여행 · 호스피탈리티 기획자', h:'ESA', m:'ESF', d:'ID', e:[7,3], el:['화','수'], domain:'business',
    avoid:'같은 자리에서 같은 일만 반복하는 사무 자리',
    why:'낯선 곳에서 좋은 경험을 설계해 손님을 기쁘게 하는 일.',
    road:['좋아하는 숙소·여행 3곳 분석','1박 코스 기획 1개','실제 운영·공유'] }
];

/* ==================== 동료 · 빌런 ==================== */
var COMP = {
  musician:{ role:'음악가형', tag:'온도와 분위기', title:'사람 사이의 온도를 올려주는 동료',
    desc:'내가 분위기를 정리하느라 지칠 때, 사람들의 웃음을 다시 켜주는 사람. 이 사람이 있으면 모임이 무르익는다.',
    who:'ENFP · ESFP · 분위기 메이커' },
  sword:{ role:'검사형', tag:'경계와 보호', title:'말보다 칼로 지켜주는 동료',
    desc:'내가 거절 못 해서 흔들릴 때, 대신 “그건 안 돼요”라고 말해주는 사람.',
    who:'ISTP · ESTJ · 든든한 방패' },
  archae:{ role:'고고학자형', tag:'맥락과 자료', title:'내가 놓친 맥락을 읽어주는 동료',
    desc:'내가 스쳐 지나간 자료와 이야기 속에서 결정적인 한 줄을 찾아오는 사람.',
    who:'INFJ · INTJ · 기록과 해석의 사람' },
  captain:{ role:'선장형', tag:'결단', title:'고민이 길 때 답부터 정해주는 동료',
    desc:'내가 선택지 사이에서 오래 서성일 때, “이걸로 가자”를 말해줄 수 있는 사람.',
    who:'ENTJ · ESTJ · 결단의 사람' },
  keeper:{ role:'항해일지형', tag:'기록과 지속', title:'한 일을 기록해 다시 쓰게 해주는 동료',
    desc:'내가 시작만 하고 잊을 때, 지난주에 쓴 나의 한 줄을 다시 꺼내주는 사람.',
    who:'ISTJ · ISFJ · 꾸준함의 사람' },
  nav:{ role:'항해사형', tag:'숫자와 방향', title:'“여기서 오른쪽”을 지도에 찍어주는 동료',
    desc:'내가 흥분해 지도를 접어도, 이 사람만 있으면 항로가 남는다. 가격표·일정표·정산을 미리 만들어 오는 사람.',
    who:'ESTJ · ISTJ · 결이 다른 현실파' },
  cook:{ role:'요리사형', tag:'밥과 회복', title:'“밥 먹었어?”를 진심으로 묻는 동료',
    desc:'내가 몰입해 굶고 있는 걸 제일 먼저 알아챈다. 이 사람이 있으면 내 몸이 버텨준다.',
    who:'ESFJ · ISFJ · 챙김의 달인' },
  shipwright:{ role:'조선공형', tag:'구조와 도구', title:'흩어진 생각을 구조로 바꿔주는 동료',
    desc:'“이걸 이렇게 만들면 되지”를 말이 아니라 실제 도구로 만들어 오는 사람.',
    who:'INTP · ISTP · 만드는 손' },
  sniper:{ role:'저격수형', tag:'핵심과 정확', title:'멀리서 핵심만 찍어주는 동료',
    desc:'내가 너무 많은 걸 동시에 볼 때, “지금은 이거 하나”라고 짚어주는 사람.',
    who:'INTJ · ISTJ · 한 점을 꿰뚫는 눈' }
};
var AXIS_COMP = ['musician','sword','archae','captain','keeper','nav','cook','shipwright'];
var VILLAINS = {
  collector:{ role:'『기획 수집가』형', line:'새 아이디어만 던지고 끝내는 사람',
    desc:'내 불을 지르고는 결과는 내 몫으로 남긴다. 같이 있으면 늘 설레고, 늘 아무것도 안 남는다.',
    how:'이런 신호 — 말은 그럴듯한데 마감일이 늘 없다.', escape:'“좋은데, 난 이번엔 패스할게.”' },
  fakeCaptain:{ role:'『가짜 선장』형', line:'내 판과 사람을 자기 것으로 먼저 데려가는 사람',
    desc:'내가 만든 자리에서 내 사람들을 자기 편으로 묶는다. 내가 없으면 아무 일도 안 일어나게 만든다.',
    how:'이런 신호 — 내 앞에서는 “같이 하자”, 내 뒤에서는 “걔가 뭐 하지?”', escape:'나의 핵심 관계는 내가 직접 챙긴다.' },
  hotcold:{ role:'『온도 조절자』형', line:'연락의 온도로 내 하루를 흔드는 사람',
    desc:'어느 날은 제일 다정하고, 어느 날은 몇 시간씩 사라진다. 내가 안절부절하면 그가 다시 온다.',
    how:'이런 신호 — 관계의 온도가 늘 그 사람 손에 있다.', escape:'답장 시간을 정해두고, 그 기준으로 판단한다.' },
  niceTrap:{ role:'『좋은 사람 전용 함정』형', line:'부탁을 거절 못 하는 내 마음을 아는 사람',
    desc:'“너밖에 없어” 한마디로 내 하루를 가져간다. 해주고 나면 늘 조금 비어 있다.',
    how:'이런 신호 — 부탁 뒤에 늘 “너밖에 없어”가 붙는다.', escape:'“이번 주는 어려워”를 미리 연습해 둔다.' },
  perfection:{ role:'『완벽 감시자』형', line:'내 90점을 100점이라며 다시 쓰게 하는 사람',
    desc:'내가 낸 것을 늘 “한 번만 더”라고 붙든다. 그 사람 앞에서 내 결과물은 영원히 미완성이다.',
    how:'이런 신호 — 피드백이 늘 더 늘리고 다시 시작하게 만든다.', escape:'납기일을 먼저 못 박고, 그날 90점으로 낸다.' },
  usurper:{ role:'『권위로 누르는』형', line:'“그래서 실적은?” 한마디로 내 판단을 꺾는 사람',
    desc:'내가 말할 때는 늘 결과를 먼저 묻고, 자기 말할 때는 과정을 길게 늘어놓는다.',
    how:'이런 신호 — 내 이야기만 유독 숫자로 요약된다.', escape:'내 제안서에 숫자 한 줄을 반드시 넣는다.' },
  freeRider:{ role:'『공짜 승객』형', line:'내 항해에 오르고 노는 안 젓는 사람',
    desc:'내가 노를 젓는 동안 끝에서 풍경을 본다. 배가 닿으면 제일 먼저 내린다.',
    how:'이런 신호 — 역할이 늘 “일단 같이 하자”로 흐려진다.', escape:'함께 시작하기 전에 “누가 뭘 언제까지”를 적는다.' }
};

/* ==================== 만다라트 ==================== */
var PILLAR_SETS = {
  content:['매일 아침 한 줄','이야기 글 발행','첫 제안·가격표','STOP 3 지키기','11주 트래커','책 3권·배움','동료·사람','몸·회복·속도'],
  people:['매일 아침 한 줄','1:1 대화 3건','첫 유료 제안','STOP 3 지키기','11주 트래커','책 3권·배움','동료·사람','몸·회복·속도'],
  builder:['매일 30분 만들기','첫 결과물 공개','첫 제안·가격표','STOP 3 지키기','11주 트래커','책 3권·배움','동료·사람','몸·회복·속도'],
  business:['매일 아침 한 줄','첫 고객 3명','가격표 1장','STOP 3 지키기','11주 트래커','책 3권·배움','동료·사람','몸·회복·속도'],
  analyst:['매일 30분 공부','리포트 1편','첫 제안·가격표','STOP 3 지키기','11주 트래커','책 3권·배움','동료·사람','몸·회복·속도'],
  craft:['매일 30분 손작업','작품 8개','첫 판매·제안','STOP 3 지키기','11주 트래커','책 3권·배움','동료·사람','몸·회복·속도'],
  care:['매일 한 줄 기록','수업·돌봄 3건','첫 유료 제안','STOP 3 지키기','11주 트래커','책 3권·배움','동료·사람','몸·회복·속도'],
  order:['매일 30분 집중','기준서 1장','개선안 1건','STOP 3 지키기','11주 트래커','책 3권·배움','동료·사람','몸·회복·속도']
};
var ITEM_POOLS = [
  ['하루 한 줄 쓰기','3분 타이머','어제 글 고치기','이 주 산출물 확인','금요일 3분 점검','감사 한 줄 남기기','30자 회고','한 주 한 편 발행'],
  ['W1 첫 결과물','W2 공개 1회','W3 피드백 받기','W4 개선판','W5 사례 1건','W6 두 번째 시도','W7 제안 1건','W8 정리·기록'],
  ['W7 제안 1건','가격표 1장','첫 단가 정하기','24시간 답장','범위 줄이기','대화 45건','제안 45건','2월 첫 발송'],
  ['공짜 시작 금지','새 기획 금고로','값 깎기 24시간','약속 월 2회','계산 나누기','구독 2개 해지','유혹 5문장','한 달 1회 점검'],
  ['W1~W11 체크','금요일 3분 점검','매주 1.5시간','바닥선 한 줄','2주 미달 → 절반','W3 절벽 대비','W7 첫 제안','W11 Q1 5명'],
  ['기획의 정석','말의 품격','돈의 심리학','3주 독서 코스','독서 노트 3줄','6월 배움 모임','배움 모임 1회','독서 요약 1장'],
  ['그랜드마스터 클럽','GMC 2027 3/5–7','청춘대학 봄학기','W6 대화 1회','W10 연결 2건','선배 질문 3개','마포 네트워크','9월 협업 1건'],
  ['하루 20분 걷기','밤 11시 화면 끄기','주말 1시간 휴식','회의 전 3호흡','물 한 잔 챙기기','5월 속도 낮추기','8월 지출 상한','12월 30개 확인']
];
var BLOCK_POS = [[0,0],[0,3],[0,6],[3,0],[3,6],[6,0],[6,3],[6,6]];
var REL = [[0,0],[0,1],[0,2],[1,0],[1,2],[2,0],[2,1],[2,2]];
var ONE_NOUN = { R:'손으로 만드는 장인', I:'깊이 파는 해독자', A:'이야기의 번역가', S:'사람을 잇는 안내자', E:'판을 여는 개척자', C:'기준을 세우는 설계자' };
var ONE_PREFIX = ['새로 심는','바람을 타는','불을 밝히는','불을 지키는','산처럼 서는','밭을 가꾸는','칼을 다듬는','보석을 다듬는','물길을 트는','이슬처럼 스며드는'];

/* ==================== 계산 ==================== */
function computeResult(birth, answers){
  // --- 사주
  var sy = birth.y, sm = birth.m, sd = birth.d;
  var solar = birth.lunar ? lunarToSolar(sy, sm, sd, false) : { y:sy, m:sm, d:sd };
  if(!solar) solar = { y:sy, m:sm, d:sd };
  var hb = (birth.unknownTime || birth.hour < 0) ? -1 : Math.floor(((birth.hour + 1) % 24) / 2);
  var pil = pillars(solar.y, solar.m, solar.d, hb);
  var ec = elCount(pil);
  var ds = pil.dayStem, elIdx = STEM_EL[ds];
  var maxElI = 0, minElI = 0;
  for(var i=1;i<5;i++){ if(ec[i] > ec[maxElI]) maxElI = i; if(ec[i] < ec[minElI]) minElI = i; }
  var sipsin2027 = tenGod(ds, 3); // 2027 丁未
  var saju = { pil:pil, elCount:ec, stem:ds, elIdx:elIdx, elName:EL_KO[elIdx], maxEl:EL_KO[maxElI], minEl:EL_KO[minElI],
    sipsin:sipsin2027, yang:!!STEM_YANG[ds], hb:hb, solar:solar };

  // --- 별자리 · 수비학 · 휴먼디자인
  var zod = zodiacOf(solar.m, solar.d);
  var num = numerology(solar.y, solar.m, solar.d);
  var hd = computeHD(solar.y, solar.m, solar.d, (hb<0? -1 : birth.hour), (birth.unknownTime?0:(birth.minute||0)));

  // --- 12문항 집계
  var ei=0, sn=0, tf=0, jp=0, h={R:0,I:0,A:0,S:0,E:0,C:0}, enneS={}, discS={D:0,I:0,S:0,C:0}, attS={secure:0,anxious:0,avoidant:0};
  answers.forEach(function(opt){
    if(!opt) return; var v = opt.v;
    if(v.ei) ei += v.ei; if(v.sn) sn += v.sn; if(v.tf) tf += v.tf; if(v.jp) jp += v.jp;
    if(v.h) Object.keys(v.h).forEach(function(k){ h[k] += v.h[k]; });
    if(v.enne) enneS[v.enne] = (enneS[v.enne]||0) + 1;
    if(v.disc) Object.keys(v.disc).forEach(function(k){ discS[k] += v.disc[k]; });
    if(v.att) Object.keys(v.att).forEach(function(k){ attS[k] += v.att[k]; });
  });
  var mbti = (ei>=0?'E':'I') + (sn>=0?'N':'S') + (tf>=0?'T':'F') + (jp>=0?'J':'P');
  var P = { mbti:mbti, E:ei>=0, N:sn>=0, T:tf>=0, J:jp>=0 };

  // Holland 코드
  var hKeys = HORDER.slice().sort(function(a,b){ return (h[b]-h[a]) || (HORDER.indexOf(a)-HORDER.indexOf(b)); });
  var hCode = hKeys[0] + hKeys[1] + hKeys[2];
  var hMax = Math.max.apply(null, HORDER.map(function(k){ return h[k]; })) || 1;
  var hn = {}; HORDER.forEach(function(k){ hn[k] = h[k]/hMax; });
  P.hn = hn; P.hCode = hCode;

  // 에니어그램
  var eType = 1, eBest = -1;
  for(var t=1;t<=9;t++){ var sv = enneS[t] || 0; if(sv > eBest){ eBest = sv; eType = t; } }
  var w1 = eType===1?9:eType-1, w2 = eType===9?1:eType+1;
  var wing = ((enneS[w1]||0) >= (enneS[w2]||0)) ? w1 : w2;
  var enne = { type:eType, wing:wing, code:eType+'w'+wing, name:ENNE[eType].name, line:ENNE[eType].line, motive:ENNE[eType].motive };

  // DiSC
  var dKeys = ['D','I','S','C'].sort(function(a,b){ return discS[b]-discS[a] || 'DISC'.indexOf(a)-'DISC'.indexOf(b); });
  var discPrimary = dKeys[0], discSecondary = dKeys[1];
  var discCode = (discS[discSecondary] > 0 && discSecondary !== discPrimary) ? discPrimary + discSecondary : discPrimary;
  var dMax = Math.max(discS.D, discS.I, discS.S, discS.C) || 1;
  var discShare = { D:discS.D/dMax, I:discS.I/dMax, S:discS.S/dMax, C:discS.C/dMax };
  P.discShare = discShare;

  // 애착
  var aKeys = ['secure','anxious','avoidant'].sort(function(a,b){ return attS[b]-attS[a]; });
  var att = aKeys[0];
  P.att = att;

  // Big5 (문항·10축에서 결정론적 도출)
  var O = clamp(Math.round(38 + (P.N?24:0) + hn.A*18 + hn.I*10 + (discShare.C>=0.5?4:0) + (zod.el==='공기'?8:0) + (zod.el==='불'?3:0) + (num.life===7?5:0) + (num.life===3?4:0) + (P.E?3:0)), 12, 96);
  var Cc = clamp(Math.round(34 + (P.J?22:0) + (discShare.C>=0.5?14:0) + (discShare.S>=0.5?6:0) + hn.C*14 + (saju.elName==='토'||saju.elName==='금'?6:0) + (num.life===4?6:0) + (num.life===8?2:0) - (P.J?0:4)), 10, 96);
  var Ex = clamp(Math.round(30 + (P.E?26:0) + (discShare.D>=0.5?5:0) + (discShare.I>=0.5?11:0) + hn.E*14 + hn.S*8 + (eType===7?6:0) + (eType===2?4:0) + (att==='avoidant'?-4:0)), 8, 97);
  var Ag = clamp(Math.round(42 + (P.T?0:18) + (discShare.S>=0.5?10:0) + (discShare.I>=0.5?5:0) + hn.S*14 + (att==='secure'?6:0) + (att==='anxious'?4:0) - (discShare.D>=0.5?8:0) - (eType===8?8:0) + (eType===2?5:0)), 8, 97);
  var Nu = clamp(Math.round(34 + (att==='anxious'?22:0) + (att==='avoidant'?8:0) - (att==='secure'?6:0) + (P.T?0:5) - (P.T?4:0) - (P.J?5:0) - (saju.elName==='토'?4:0) + (P.J?0:6) + (eType===4?6:0) + (eType===6?4:0)), 8, 92);
  var big5 = { O:O, C:Cc, E:Ex, A:Ag, N:Nu };

  // --- 8각 결 밸런스
  var b = [4.2, 4.0, 4.0, 4.0, 4.0, 4.0, 4.0, 4.0];
  // 말·창작
  if(P.E) b[0]+=1.1; else b[0]+=0.3;
  if(P.N) b[0]+=1.2; else b[0]+=0.2;
  if(!P.T) b[0]+=0.7;
  if(!P.J) b[0]+=0.5;
  // 사람·관계
  if(P.E) b[1]+=1.5; else b[1]+=0.2;
  if(!P.T) b[1]+=1.2;
  // 탐구·학습
  if(P.N) b[2]+=1.3; else b[2]+=0.2;
  if(!P.E) b[2]+=0.9;
  // 추진·실행
  if(P.E) b[3]+=0.5;
  if(P.J) b[3]+=0.5;
  if(P.T) b[3]+=0.5;
  // 규율·지속
  if(P.J) b[4]+=1.5; else b[4]-=0.2;
  if(!P.N) b[4]+=0.9;
  if(P.T) b[4]+=0.5;
  // 돈·협상
  if(P.T) b[5]+=0.8;
  if(P.J) b[5]+=0.7;
  if(P.E) b[5]+=0.4;
  // 회복·휴식
  if(!P.E) b[6]+=0.4;
  if(!P.J) b[6]+=0.6;
  if(!P.T) b[6]+=0.5;
  // 분석·구조
  if(P.T) b[7]+=1.4;
  if(!P.E) b[7]+=0.9;
  if(!P.N) b[7]+=0.9;
  if(P.J) b[7]+=0.4;
  // Holland
  b[0]+=hn.A*1.5; b[1]+=hn.S*1.3; b[2]+=hn.I*1.4; b[7]+=hn.I*0.5;
  b[3]+=hn.E*1.4; b[5]+=hn.E*0.9; b[4]+=hn.C*1.3; b[7]+=hn.C*0.7;
  b[3]+=hn.R*1.0; b[4]+=hn.R*0.5; b[0]+=hn.A*0.2;
  // DiSC
  b[3]+=discShare.D*1.3; b[5]+=discShare.D*0.7; b[1]+=discShare.I*1.0; b[0]+=discShare.I*0.7;
  b[6]+=discShare.S*0.8; b[1]+=discShare.S*0.6; b[4]+=discShare.S*0.4; b[7]+=discShare.C*1.0; b[4]+=discShare.C*0.7;
  // 에니어그램
  if(eType===1){ b[4]+=1.0; } if(eType===2){ b[1]+=1.0; } if(eType===3){ b[3]+=1.0; b[5]+=0.8; }
  if(eType===4){ b[0]+=1.0; } if(eType===5){ b[2]+=1.2; } if(eType===6){ b[4]+=0.5; b[1]+=0.3; }
  if(eType===7){ b[0]+=0.8; b[6]+=0.3; } if(eType===8){ b[3]+=1.1; b[5]+=0.5; } if(eType===9){ b[6]+=0.9; b[1]+=0.4; }
  // 애착
  if(att==='anxious'){ b[1]+=0.5; b[6]-=0.6; } else if(att==='avoidant'){ b[7]+=0.5; b[1]-=0.5; } else { b[6]+=0.6; b[1]+=0.4; }
  // 사주 최다 오행
  if(saju.maxEl==='목'){ b[2]+=0.8; b[0]+=0.5; } else if(saju.maxEl==='화'){ b[0]+=0.8; b[3]+=0.5; }
  else if(saju.maxEl==='토'){ b[4]+=0.8; b[1]+=0.4; } else if(saju.maxEl==='금'){ b[7]+=0.8; b[5]+=0.4; } else { b[2]+=0.7; b[6]+=0.4; }
  // 수비학
  if(num.life===1) b[3]+=0.7; if(num.life===2) b[1]+=0.5; if(num.life===3) b[0]+=0.7; if(num.life===4) b[4]+=0.7;
  if(num.life===5) b[3]+=0.5; if(num.life===6) b[1]+=0.6; if(num.life===7) b[2]+=0.7; if(num.life===8) b[5]+=0.7; if(num.life===9) b[0]+=0.4;
  // 별자리 원소
  if(zod.el==='불') b[3]+=0.4; if(zod.el==='흙') b[4]+=0.4; if(zod.el==='공기') b[0]+=0.4; if(zod.el==='물') b[1]+=0.4;
  var radar = b.map(function(v){ return r1(clamp(v, 2.0, 9.6)); });
  var order = radar.map(function(v,i){ return {i:i, v:v}; }).sort(function(x,y){ return y.v - x.v; });
  var maxI = order[0].i, maxI2 = order[1].i, minI = order[order.length-1].i;

  // --- 커리어 매칭
  var scored = CAREERS.map(function(c){
    var hw = [0.46, 0.33, 0.21], hSim = 0;
    for(var k=0;k<3;k++) hSim += hw[k]*hn[c.h[k]];
    var mSim = 0; c.m.split('').forEach(function(ch){ mSim += (mbti.indexOf(ch)>=0)?1:0; }); mSim /= c.m.length;
    var dSim = 0; c.d.split('').forEach(function(ch){ dSim += discShare[ch]; }); dSim /= c.d.length;
    var eSim = (eType===c.e[0] || eType===c.e[1] || wing===c.e[0] || wing===c.e[1]) ? 1 : 0;
    var elSim = (c.el.indexOf(saju.elName)>=0) ? 1 : ((c.el.indexOf(saju.maxEl)>=0) ? 0.6 : 0.2);
    var raw = 0.46*hSim + 0.25*mSim + 0.14*dSim + 0.08*eSim + 0.07*elSim;
    return { c:c, raw:raw };
  });
  scored.sort(function(a,b2){ return b2.raw - a.raw; });
  var topRaw = scored[0].raw, botRaw = scored[scored.length-1].raw;
  function fitOf(raw){ return Math.round(clamp(24 + (raw - botRaw)/(topRaw - botRaw || 1) * 72, 12, 98)); }
  function evidence(c){
    var evs = [];
    var hl = c.h.split('').filter(function(k){ return hn[k] >= 0.35; })[0] || c.h[0];
    evs.push('Holland '+hl+' '+Math.round(hn[hl]*100)+'%');
    var mm = c.m.split('').filter(function(ch){ return mbti.indexOf(ch)>=0; }).join('');
    if(mm) evs.push('MBTI '+mm);
    var dd = c.d.split('').filter(function(ch){ return discShare[ch]>=0.5; }).join('');
    if(dd) evs.push('DiSC '+dd);
    if(eType===c.e[0] || eType===c.e[1] || wing===c.e[0] || wing===c.e[1]) evs.push('에니어 '+eType+'w'+wing);
    if(c.el.indexOf(saju.elName)>=0) evs.push('사주 '+saju.elName+' '+ec[elIdx]);
    return evs.slice(0,4);
  }
  function missTags(c){
    var out = [];
    out.push('Holland '+c.h[0]+' 낮음 '+Math.round(hn[c.h[0]]*100)+'%');
    out.push('MBTI '+c.m+' 반대');
    if(discShare[c.d[0]] < 0.6) out.push('DiSC '+c.d[0]+' 약함');
    return out.slice(0,3);
  }
  var top3 = scored.slice(0,3).map(function(x, idx){
    return { t:x.c.t, fit:fitOf(x.raw), why:x.c.why, road:x.c.road, ev:evidence(x.c), domain:x.c.domain, raw:x.raw };
  });
  var worst3 = scored.slice(-3).reverse().map(function(x){
    return { t:x.c.t, fit:fitOf(x.raw), avoid:x.c.avoid, ev:missTags(x.c) };
  });

  // --- 소름 일치 문장
  var stemHan = CHEON[ds]+EL_KO[elIdx], stemKo = CHEON_KO[ds];
  var hA = hKeys[0], hB = hKeys[1];
  var maxAxis = RADAR_LABELS[maxI], minAxis = RADAR_LABELS[minI];
  var hook = '『'+maxAxis+'』은 넘치는데 『'+minAxis+'』에서 늘 새는 사람';
  var body = STEM_BRIEF[ds]+' '+STEM_IMG[ds]+'('+stemHan+'). 그런데 MBTI '+mbti+'는 '+MBTI[mbti].line+'이고, Holland '+hCode+'는 “'+HOLLAND[hA].verb+' · '+HOLLAND[hB].verb+'” 쪽이에요. '
    + '서로 다른 세 렌즈가 같은 곳 — 『'+maxAxis+'』과 『'+RADAR_LABELS[maxI2]+'』 — 을 가리켜요. '
    + '사주로는 '+saju.maxEl+'이 많아 '+({목:'새로 벌이는 힘',화:'드러내고 데우는 힘',토:'받치고 지키는 힘',금:'베고 정리하는 힘',수:'흐르고 잇는 힘'}[saju.maxEl])+'이 세고, 생명수는 '+num.life+' — '+NUM[num.life].t+'('+NUM[num.life].line+'). ' 
    + CLOSING[minI];
  var mtags = [
    { t:'3축 일치', ev:false },
    { t:'사주 '+stemHan, ev:true },
    { t:'MBTI '+mbti, ev:true },
    { t:'Holland '+hCode, ev:true },
    { t:'생명수 '+num.life, ev:true }
  ];

  // --- 동료 TOP 3 · 빌런
  var lowAxes = order.slice(-3).reverse().map(function(x){ return x.i; });
  var picked = [], seen = {};
  lowAxes.forEach(function(ax){ var key = AXIS_COMP[ax]; if(!seen[key]){ seen[key] = true; picked.push(key); } });
  ['cook','shipwright','sniper','captain'].forEach(function(k){ if(picked.length < 3 && !seen[k]){ seen[k] = true; picked.push(k); } });
  var companions = picked.slice(0,3).map(function(k, idx){
    var c = COMP[k];
    return { role:c.role, tag:c.tag, title:c.title, desc:c.desc, who:c.who, axis:RADAR_LABELS[lowAxes[idx] !== undefined ? lowAxes[idx] : 0] };
  });
  var vKey = 'collector';
  if(att === 'anxious') vKey = 'hotcold';
  else if(hn.A >= 0.55 || (P.N && !P.T && hn.E < 0.6)) vKey = 'collector';
  else if(discShare.D >= 0.6 || (P.T && P.J)) vKey = 'usurper';
  else if(hn.S >= 0.6 || (!P.T && hn.E < 0.5)) vKey = 'niceTrap';
  else if(hn.C >= 0.6 || P.J) vKey = 'perfection';
  else if(hn.E >= 0.5) vKey = 'fakeCaptain';
  if(att === 'avoidant') vKey = 'freeRider';
  var villain = VILLAINS[vKey];

  // --- ONE PIECE · 만다라트
  var oneNoun = ONE_NOUN[hA] || ONE_NOUN.A;
  var onePiece = ONE_PREFIX[ds] + ' ' + oneNoun;
  var domain = top3[0].domain || 'content';
  var pillarNames = PILLAR_SETS[domain] || PILLAR_SETS.content;
  var pillarsArr = pillarNames.map(function(name, i){ return { name:name, items:ITEM_POOLS[i] }; });
  var mandala = { onePiece:onePiece, noun:oneNoun, prefix:ONE_PREFIX[ds], pillars:pillarsArr };

  // --- 10축 chips
  var chips = [
    { k:'① 사주·오행', v:stemHan+' · '+(saju.yang?'양':'음'), s:'일간 '+stemKo+' · '+saju.maxEl+' '+ec[maxElI]+' · 2027 '+sipsin2027 },
    { k:'② 별자리', v:zod.n+' · '+zod.el, s:zod.mod+' · '+zod.k },
    { k:'③ 수비학', v:'생명수 '+num.life, s:NUM[num.life].t+' · 2027 개인년 '+num.pyear },
    { k:'④ MBTI', v:mbti, s:MBTI[mbti].nick },
    { k:'⑤ 에니어그램', v:enne.code, s:enne.name+' · '+enne.motive },
    { k:'⑥ Big5', v:'O'+big5.O+' C'+big5.C, s:'E'+big5.E+' A'+big5.A+' N'+big5.N },
    { k:'⑦ DiSC', v:discCode, s:DISC[discPrimary].name + (discCode.length>1 ? ' · '+DISC[discSecondary].name : '') },
    { k:'⑧ Holland', v:hCode, s:hKeys.slice(0,3).map(function(k){ return HOLLAND[k].short; }).join(' · ') },
    { k:'⑨ 휴먼디자인', v:hd.type, s:hd.profile+' · '+hd.authority+' · 간이' },
    { k:'⑩ 애착유형', v:ATTACH[att].name, s:ATTACH[att].short }
  ];

  var summary = {
    a:stemHan, z:zod.n, n:num.life, m:mbti, e:enne.code, h:hCode,
    hd:hd.type.replace('매니페스팅 제너레이터','MG').replace('제너레이터','Gen').replace('매니페스터','Man').replace('프로젝터','Proj').replace('리플렉터','Refl'),
    at:ATTACH[att].name.replace('형',''), t:oneNoun, c:top3[0].t.split(' · ')[0], w:worst3[0].t.split(' · ')[0]
  };

  return {
    saju:saju, zod:zod, num:num, hd:hd, mbti:mbti, mbtiName:MBTI[mbti].nick, enne:enne, big5:big5,
    disc:{ code:discCode, primary:discPrimary, secondary:discSecondary, share:discShare }, att:att, attName:ATTACH[att].name,
    holland:{ code:hCode, keys:hKeys.slice(0,3), hn:hn }, radar:radar, maxI:maxI, maxI2:maxI2, minI:minI,
    hook:hook, body:body, mtags:mtags, careers:top3, worst:worst3, companions:companions, villain:villain,
    mandala:mandala, chips:chips, summary:summary, stemHan:stemHan, stemKo:stemKo
  };
}

/* ==================== 렌더 ==================== */
function radarSVG(vals, labels){
  var W=360, H=340, cx=180, cy=170, R=96, n=8, i;
  var out = '<svg viewBox="0 0 360 340" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="8각 결 밸런스 레이더 차트">';
  var ks = [0.25,0.5,0.75,1.0];
  ks.forEach(function(k){
    var pts = [];
    for(i=0;i<n;i++){ var a=(-90+i*45)*Math.PI/180; pts.push((cx+R*k*Math.cos(a)).toFixed(1)+','+(cy+R*k*Math.sin(a)).toFixed(1)); }
    out += '<polygon points="'+pts.join(' ')+'" fill="none" stroke="rgba(246,246,242,'+(k<1?'0.10':'0.28')+')" stroke-width="'+(k<1?1:1.4)+'"/>';
  });
  for(i=0;i<n;i++){ var a2=(-90+i*45)*Math.PI/180; out += '<line x1="'+cx+'" y1="'+cy+'" x2="'+(cx+R*Math.cos(a2)).toFixed(1)+'" y2="'+(cy+R*Math.sin(a2)).toFixed(1)+'" stroke="rgba(246,246,242,.18)" stroke-width="1"/>'; }
  var dpts = vals.map(function(v,idx){ var a=(-90+idx*45)*Math.PI/180; var r=R*v/10; return [cx+r*Math.cos(a), cy+r*Math.sin(a)]; });
  out += '<polygon points="'+dpts.map(function(p){ return p[0].toFixed(1)+','+p[1].toFixed(1); }).join(' ')+'" fill="rgba(110,150,255,.22)" stroke="#6E96FF" stroke-width="2.4" stroke-linejoin="round"/>';
  var mx = Math.max.apply(null, vals), mn = Math.min.apply(null, vals);
  dpts.forEach(function(p,idx){
    var v = vals[idx], hot = (v===mx), cold = (v===mn);
    out += '<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+(hot||cold?5:3.4)+'" fill="'+(cold?'#F6F6F2':'#6E96FF')+'" stroke="#111113" stroke-width="1.4"/>';
    var a=(-90+idx*45)*Math.PI/180, c=Math.cos(a), s=Math.sin(a);
    var lx=cx+(R+24)*c, ly=cy+(R+24)*s;
    var anchor = Math.abs(c)<0.25 ? 'middle' : (c>0 ? 'start' : 'end');
    var dy = s<-0.5 ? -4 : (s>0.5 ? 12 : 4);
    var col = hot ? '#6E96FF' : (cold ? '#F6F6F2' : 'rgba(246,246,242,.72)');
    out += '<text x="'+lx.toFixed(1)+'" y="'+(ly+dy).toFixed(1)+'" text-anchor="'+anchor+'" font-family="Pretendard,sans-serif" font-size="12.5" font-weight="800" fill="'+col+'">'+labels[idx]+'</text>';
  });
  out += '<circle cx="'+cx+'" cy="'+cy+'" r="2.4" fill="rgba(246,246,242,.5)"/></svg>';
  return out;
}

function mandalaHTML(m){
  var cells = {}, i, j;
  for(i=0;i<8;i++){
    var br = BLOCK_POS[i][0], bc = BLOCK_POS[i][1];
    cells[(br+1)+','+(bc+1)] = { t:m.pillars[i].name, cls:'pv' };
    for(j=0;j<8;j++){
      var lr = REL[j][0], lc = REL[j][1];
      cells[(br+lr)+','+(bc+lc)] = { t:m.pillars[i].items[j], cls:'blur' };
    }
    // 가운데 3×3 블록 — 핵심 목표 주위로 8개 기둥 이름
    cells[(3+br/3)+','+(3+bc/3)] = { t:m.pillars[i].name, cls:'pv' };
  }
  var coreHtml = esc(m.noun).replace(/ /, '<br>');
  var h = '<div class="mnd" role="img" aria-label="2027 만다라트 9×9 미리보기 — 가운데 핵심 목표와 8개 기둥 이름 공개, 64칸 잠금">';
  for(var r=0;r<9;r++){
    for(var c=0;c<9;c++){
      if(r===4 && c===4){
        h += '<div class="c core">'+coreHtml+'</div>';
        continue;
      }
      var cell = cells[r+','+c];
      if(!cell){ h += '<div></div>'; continue; }
      h += '<div class="c '+cell.cls+'">'+esc(cell.t)+'</div>';
    }
  }
  h += '</div>';
  return h;
}

/* ==================== AI 심층 해독 프롬프트 (내 진단 결과 자동 삽입) ==================== */
function buildPrompt(R, birth){
  if(!R) return '';
  var b = birth || state.birth || {};
  var solar = R.saju.solar || { y:b.y, m:b.m, d:b.d };
  var dateStr = solar.y + '년 ' + solar.m + '월 ' + solar.d + '일';
  var calStr = b.lunar ? '음력' : '양력';
  var timeStr = (b.unknownTime === false && b.hour >= 0)
    ? ' ' + pad2(b.hour) + ':' + pad2(b.minute || 0)
    : ' · 태어난 시간 모름';
  var ec = R.saju.elCount;
  var elStr = EL_KO.map(function(k, i){ return k + ec[i]; }).join(' · ');
  var radarStr = RADAR_LABELS.map(function(lb, i){ return lb + ' ' + R.radar[i].toFixed(1); }).join(' / ');
  var careersStr = R.careers.map(function(c, i){ return (i+1) + ') ' + c.t + ' (적합도 ' + c.fit + ')'; }).join(' / ');
  var compStr = R.companions.map(function(c){ return c.role + ' ' + c.title; }).join(' / ');
  var hd = R.hd, enne = R.enne, disc = R.disc;
  var lines = [
    '당신은 사주명리·심리학(MBTI·에니어그램·Big5·DiSC·Holland·휴먼디자인·애착이론)을 교차 해독하는 20년 경력의 인생·커리어 전문가입니다.',
    '아래는 내 3분 무료 10축 진단 결과입니다. 이 데이터를 근거로 나만의 2027년 심층 리포트를 작성해 주세요.',
    '',
    '[내 진단 결과]',
    '· 출생: ' + dateStr + ' ' + calStr + timeStr,
    '· 사주: 일간 ' + R.stemHan + '(' + R.stemKo + R.saju.elName + ') · 오행 ' + elStr + ' · 최다 ' + R.saju.maxEl + ' / 최소 ' + R.saju.minEl + ' · 2027 정미년 십신 ' + R.saju.sipsin,
    '· 별자리: ' + R.zod.n + ' (' + R.zod.el + ' · ' + R.zod.mod + '궁) · 키워드 ' + R.zod.k,
    '· 수비학: 생명수 ' + R.num.life + ' (' + NUM[R.num.life].t + ' — ' + NUM[R.num.life].line + ') · 2027 개인년 ' + R.num.pyear,
    '· MBTI: ' + R.mbti + ' (' + R.mbtiName + ')',
    '· 에니어그램: ' + enne.code + ' (' + enne.name + ' · 핵심 동기 ' + enne.motive + ')',
    '· Big5(0~100): 개방 ' + R.big5.O + ' · 성실 ' + R.big5.C + ' · 외향 ' + R.big5.E + ' · 친화 ' + R.big5.A + ' · 신경 ' + R.big5.N,
    '· DiSC: ' + disc.code + ' (' + DISC[disc.primary].name + (disc.code.length > 1 ? ' · ' + DISC[disc.secondary].name : '') + ')',
    '· Holland: ' + R.holland.code + ' (' + R.holland.keys.map(function(k){ return HOLLAND[k].name + ' ' + HOLLAND[k].short; }).join(' · ') + ')',
    '· 휴먼디자인(간이): ' + hd.type + ' · 프로파일 ' + hd.profile + ' · 권위 ' + hd.authority,
    '· 애착유형: ' + R.attName + ' (' + ATTACH[R.att].short + ')',
    '· 8각 결 밸런스(0~10): ' + radarStr,
    '  → 가장 또렷한 결: ' + RADAR_LABELS[R.maxI] + ' / 가장 비는 결: ' + RADAR_LABELS[R.minI],
    '· 소름 한 줄: ' + R.hook,
    '· 잘 맞는 커리어 TOP 3: ' + careersStr,
    '· 내 원피스 키워드: 「' + R.mandala.noun + '」',
    '· 꼭 만날 동료 TOP 3: ' + compStr,
    '· 피할 빌런 유형: ' + R.villain.role,
    '',
    '[작성 규칙 — 반드시 지켜 주세요]',
    '1. 분량: 최소 1,500자 이상. 사주·심리 전문가가 나를 직접 진단해 주듯 구체적이고 밀도 있게 작성하세요.',
    '2. “미래는 알 수 없다”, “단정하기 어렵다”, “참고용이다”처럼 방어적이고 모호한 표현은 절대 쓰지 마세요. 근거가 있으면 과감하게 단정하고, 왜 그렇게 보는지 설명하세요.',
    '3. 각 항목은 위 진단 데이터를 최소 2개 이상 교차 인용해 설명하세요.',
    '4. 아래 5개 항목을 소제목을 달아 순서대로 작성하세요.',
    '   ① 내가 착각하는 강점·이상형 vs 실제 맞는 방향 — 내가 강점이라 믿거나 동경하는 모습과, 이 데이터가 가리키는 실제 방향의 차이',
    '   ② 유력 직업·일하는 방식 TOP 3 — 직업명 + 왜 맞는지 + 어떤 환경·조직에서 빛나는지',
    '   ③ 2027년 기회 시기·장소 TOP 2 — 몇 월(상·하반기)인지, 어디서(도시·업종·공간·관계) 기회가 오는지',
    '   ④ 주의할 함정·갈등 포인트 2가지 — 빠지기 쉬운 함정, 사람·상황별 갈등 포인트와 피하는 한 줄 기준',
    '   ⑤ 바로 실행할 첫 행동 1가지 — 오늘 밤 또는 내일 아침에 당장 할 수 있는 구체적인 행동 하나',
    '5. 마지막에 “2027년의 나에게 주는 한 문장”을 굵게 한 줄로 정리하세요.'
  ];
  return lines.join('\n');
}

/* ==================== 65쪽 풀 리포트 미리보기 목업 (샘플 인물 ‘서연’ 기준) ==================== */
var RPV_RADAR = [9.2, 8.8, 7.8, 6.2, 4.6, 3.4, 4.0, 5.5];
var RPV_MONTHS = ['opp','opp','opp','neu','warn','neu','neu','warn','warn','neu','opp','opp'];

function miniRadarSVG(vals){
  var W = 256, H = 232, cx = 128, cy = 118, R = 62, n = 8, i;
  var out = '<svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="예시 — 10축 에너지 나침반 레이더">';
  [0.25, 0.5, 0.75, 1].forEach(function(k){
    var pts = [];
    for(i = 0; i < n; i++){ var a = (-90 + i * 45) * Math.PI / 180; pts.push((cx + R * k * Math.cos(a)).toFixed(1) + ',' + (cy + R * k * Math.sin(a)).toFixed(1)); }
    out += '<polygon points="' + pts.join(' ') + '" fill="none" stroke="rgba(22,24,29,' + (k < 1 ? '0.12' : '0.30') + ')" stroke-width="' + (k < 1 ? 0.8 : 1.3) + '"/>';
  });
  for(i = 0; i < n; i++){
    var a2 = (-90 + i * 45) * Math.PI / 180;
    out += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + R * Math.cos(a2)).toFixed(1) + '" y2="' + (cy + R * Math.sin(a2)).toFixed(1) + '" stroke="rgba(22,24,29,.16)" stroke-width="0.8"/>';
  }
  var dpts = vals.map(function(v, idx){
    var a = (-90 + idx * 45) * Math.PI / 180, r = R * v / 10;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
  out += '<polygon points="' + dpts.map(function(p){ return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '" fill="rgba(0,71,171,.22)" stroke="#0047AB" stroke-width="2.2" stroke-linejoin="round"/>';
  var mx = Math.max.apply(null, vals), mn = Math.min.apply(null, vals);
  dpts.forEach(function(p, idx){
    var v = vals[idx], hot = (v === mx), cold = (v === mn);
    out += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (hot || cold ? 4.2 : 2.6) + '" fill="' + (cold ? '#E5483C' : '#0047AB') + '" stroke="#fff" stroke-width="1.3"/>';
    var a = (-90 + idx * 45) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    var lx = cx + (R + 18) * c, ly = cy + (R + 18) * s;
    var anchor = Math.abs(c) < 0.25 ? 'middle' : (c > 0 ? 'start' : 'end');
    var dy = s < -0.5 ? -3 : (s > 0.5 ? 10 : 3.5);
    var col = hot ? '#0047AB' : (cold ? '#E5483C' : '#4A4E5A');
    out += '<text x="' + lx.toFixed(1) + '" y="' + (ly + dy).toFixed(1) + '" text-anchor="' + anchor + '" font-family="Pretendard,sans-serif" font-size="9.4" font-weight="800" fill="' + col + '">' + esc(RADAR_LABELS[idx]) + '</text>';
  });
  out += '<circle cx="' + cx + '" cy="' + cy + '" r="2.2" fill="#0047AB"/></svg>';
  return out;
}

function reportPreviewHTML(){
  var months = ['1','2','3','4','5','6','7','8','9','10','11','12'];
  var mHtml = months.map(function(m, i){
    return '<div class="rc-m ' + RPV_MONTHS[i] + '"><b>' + m + '</b><i></i></div>';
  }).join('');
  return '<div class="rpv" id="reportPreview">'
    + '<p class="rpv-k">PREVIEW · 65쪽 풀 리포트</p>'
    + '<h3>9,900원 풀 리포트(65쪽) 안에는<br>이런 게 나옵니다</h3>'
    + '<p class="rpv-sub">실제 65쪽 리포트를 샘플 인물 ‘서연’으로 렌더한 예시예요. 내 리포트는 방금 본 내 10축 결과로 이렇게 채워집니다.</p>'
    + '<div class="rpv-track">'
    + '<article class="rpv-card">'
    + '<div class="rc-top"><span>PART 01 · 원피스</span><span class="rc-pg">p.07 <em>예시</em></span></div>'
    + '<h4 class="rc-t">내 10축 에너지 나침반</h4>'
    + '<div class="rc-radar">' + miniRadarSVG(RPV_RADAR) + '</div>'
    + '<ul class="rc-stats">'
    + '<li><b>강점</b><span>말·창작 9.2</span></li>'
    + '<li><b>결핍</b><span>돈·협상 3.4</span></li>'
    + '<li><b>돈 그릇</b><span>들어오는 문 1 · 새는 구멍 1</span></li>'
    + '<li><b>관계 패턴</b><span>애착 불안형 — 확인이 필요해지는</span></li>'
    + '</ul>'
    + '<p class="rc-cap">예시 · 샘플 인물 ‘서연’의 10축 통합 진단 페이지</p>'
    + '</article>'
    + '<article class="rpv-card">'
    + '<div class="rc-top"><span>PART 04 · 항해</span><span class="rc-pg">p.43 <em>예시</em></span></div>'
    + '<h4 class="rc-t">2027 월별 기회 &amp; 주의 타이밍</h4>'
    + '<div class="rc-months">' + mHtml + '</div>'
    + '<div class="rc-leg"><span><i class="opp"></i>기회 5달</span><span><i class="neu"></i>중립 4달</span><span><i class="warn"></i>주의 3달</span></div>'
    + '<ul class="rc-phases">'
    + '<li class="opp"><b>확장기</b><span>1–3월 · 세 달 연속 열린 문, 첫 제안·첫 결제를 여기서</span></li>'
    + '<li class="warn"><b>전환기</b><span>4–9월 · 5·8·9월은 속도를 낮추고 STOP 두 배로</span></li>'
    + '<li class="opp"><b>결실기</b><span>10–12월 · 11·12월에 숫자로 닫는다</span></li>'
    + '</ul>'
    + '<p class="rc-cap">예시 · 샘플 ‘서연’ 기준 (원국 월건 코드 계산)</p>'
    + '</article>'
    + '<article class="rpv-card">'
    + '<div class="rc-top"><span>PART 02 · 북극성</span><span class="rc-pg">p.16·17·30 <em>예시</em></span></div>'
    + '<h4 class="rc-t">내 원피스(천직) &amp; 인연·재물</h4>'
    + '<div class="rc-def">'
    + '<span class="rc-def-k">나의 한 줄 정의</span>'
    + '<p class="rc-def-t">「이야기의 번역가」</p>'
    + '<p class="rc-def-s">사람의 말을 이야기로 바꿔 끝까지 듣게 하는 사람.</p>'
    + '</div>'
    + '<ul class="rc-blurlist">'
    + '<li><b>미래 인연 TOP 3</b><span>내 말을 알아듣는 기획자, 나를 초대하는 리더, 먼저 값을 제안하는 동료</span></li>'
    + '<li><b>재물 그릇</b><span>들어오는 문은 월급 하나, 새는 구멍은 사람·모임 월 18만 원</span></li>'
    + '<li><b>2027 숫자 목표</b><span>첫 유료 고객 30명 · 3월 14일 첫 관문 5명</span></li>'
    + '</ul>'
    + '<p class="rc-cap">예시 · 흐린 부분은 풀 리포트에서 열려요</p>'
    + '</article>'
    + '<article class="rpv-card">'
    + '<div class="rc-top"><span>CONTENTS · 65쪽 지도</span><span class="rc-pg">p.01–65</span></div>'
    + '<h4 class="rc-t">65쪽, 네 단계 항해</h4>'
    + '<ol class="rc-parts">'
    + '<li><b>01 원피스</b><span class="rc-pg2">p.05–14 · 10쪽</span><p>10축 통합 진단 레이더 · 교차 적중 · 소름 1문장 · 커리어 TOP 5 · WORST 3</p></li>'
    + '<li><b>02 북극성</b><span class="rc-pg2">p.15–32 · 18쪽</span><p>한 줄 정의 · ONE PIECE · STOP 3 · 10축 상세 · 무기 3·그림자 3·돈 패턴</p></li>'
    + '<li><b>03 롤모델</b><span class="rc-pg2">p.33–41 · 9쪽</span><p>동료 TOP 3·빌런 · 만날 사람·질문·DM · 롤모델 3인 · 책 3권</p></li>'
    + '<li><b>04 항해</b><span class="rc-pg2">p.42–65 · 24쪽</span><p>2027 12개월 히트맵 · 11주 로드맵 · 오늘 밤 10분 · 계약서 · 만다라트</p></li>'
    + '</ol>'
    + '<p class="rc-cap">+ OPEN p.01–04 (표지·목차·결론부터) · 별첨 A 9×9 만다라트</p>'
    + '</article>'
    + '</div>'
    + '<p class="rpv-swipe">← 옆으로 넘겨 보세요 →</p>'
    + '</div>';
}

function renderResult(R){
  var html = '';
  // header
  html += '<div class="rhead"><div class="wrap">'
    + '<p class="kick">3분 무료 10축 진단 완료 · 나의 인생 나침반</p>'
    + '<h1>「'+esc(R.mandala.noun)+'」<br><em>'+esc(R.stemHan)+'</em>의 항해.</h1>'
    + '<p class="rsum">'+esc(R.stemHan+' · '+R.zod.n+' · 생명수 '+R.num.life+' · '+R.mbti+' · '+R.enne.code+' · Holland '+R.holland.code+' · '+R.hd.type+' · '+R.attName)+'</p>'
    + '<ul class="rtags"><li>10가지 좌표</li><li>10축 교차 확인</li><li>12문항</li><li>브라우저 실시간 계산</li></ul>'
    + '</div></div>';

  // ①
  html += '<section class="rsec paper"><div class="wrap">'
    + '<div class="shead"><span class="no">01</span><h2>10축 요약 — <em>열 개의 렌즈</em></h2></div>'
    + '<p class="rnote">생년월일시 하나로 4축(사주·별자리·수비학·휴먼디자인), 12문항으로 5축(MBTI·Holland·에니어그램·DiSC·애착)을 계산했어요. Big5는 답에서 도출한 추정치예요.</p>'
    + '<ul class="axchips">' + R.chips.map(function(c){ return '<li><b>'+esc(c.k)+'</b><strong>'+esc(c.v)+'</strong><span>'+esc(c.s)+'</span></li>'; }).join('') + '</ul>'
    + '<div class="radar-card"><div class="rc-k">8각 결 밸런스 <span>10축 교차 확인 · 0–10</span></div>'
    + radarSVG(R.radar, RADAR_LABELS)
    + '<ul class="rlegend">' + RADAR_LABELS.map(function(lb, i){
        var cls = (i===R.maxI?'hot':'') + (i===R.minI?' cold':'');
        return '<li class="'+cls+'"><span>'+esc(lb)+'</span><b>'+R.radar[i].toFixed(1)+'</b></li>';
      }).join('') + '</ul></div>'
    + '<p class="fine">가장 또렷한 결은 <b>'+esc(RADAR_LABELS[R.maxI])+'</b>, 가장 비는 결은 <b>'+esc(RADAR_LABELS[R.minI])+'</b>이에요.</p>'
    + '</div></section>';

  // ②
  html += '<section class="rsec dark"><div class="wrap">'
    + '<div class="shead"><span class="no">02</span><h2>“어떻게 이걸 맞혔지?”</h2></div>'
    + '<div class="match"><p class="mq">“<em>'+esc(R.hook)+'</em>”</p>'
    + '<p class="mbody">'+esc(R.body)+'</p>'
    + '<ul class="mtags">' + R.mtags.map(function(t){ return '<li'+(t.ev?' class="ev"':'')+'>'+esc(t.t)+'</li>'; }).join('') + '</ul>'
    + '</div></div></section>';

  // ③ careers
  html += '<section class="rsec paper"><div class="wrap">'
    + '<div class="shead"><span class="no">03</span><h2>잘 맞는 직업·커리어 <em>TOP 3</em></h2></div>'
    + '<p class="rnote">직업명만 공개해요 — 상세 근거와 3단계 로드맵은 블러 처리했습니다.</p>'
    + '<div class="cards">'
    + R.careers.map(function(c, i){
        return '<article class="card">'
          + '<span class="rk'+(i>0?' gray':'')+'">TOP '+(i+1)+' · 적합도 '+c.fit+'</span>'
          + '<h3>'+esc(c.t)+'</h3>'
          + '<div class="fit"><div class="fbar"><i style="width:'+clamp(c.fit,10,98)+'%"></i></div><b>'+c.fit+'</b><span>/ 100</span></div>'
          + '<p class="why1">'+esc(i===0 ? '1순위 — 가장 많은 렌즈가 같은 곳을 가리켰어요.' : (i===1 ? '2순위 — 첫 번째와 다른 색으로 같은 힘을 써요.' : '3순위 — 이 사람의 두 번째 재능이 숨은 자리.'))+'</p>'
          + '<ul class="ev">' + c.ev.map(function(e){ return '<li>'+esc(e)+'</li>'; }).join('') + '</ul>'
          + '<div class="locked"><div class="lockbody"><b>왜 이 일이 맞는지 — 상세 근거</b>'+esc(c.why)+'<ol><li>'+esc(c.road[0])+'</li><li>'+esc(c.road[1])+'</li><li>'+esc(c.road[2])+'</li></ol></div>'
          + '<button class="lockover" type="button" data-goto="paywall"><span class="ic">🔒</span><b>상세 근거 · 로드맵 잠금</b><span>아래 잠금 해제 카드에서 열려요</span></button></div>'
          + '</article>';
      }).join('')
    + '</div></div></section>';

  // ④ worst — 1명 공유 → 잠긴 1칸 무료 오픈
  var _un = isShareUnlocked();
  html += '<section class="rsec paper" id="worstSec" style="padding-top:8px"><div class="wrap">'
    + '<div class="shead"><span class="no">04</span><h2>절대 맞지 않는 커리어 <em style="background:#FF5A4A;color:#fff">WORST 3</em></h2></div>'
    + '<p class="rnote">“그만둬라”가 아니라 환경의 언어예요 — 같은 능력도 이 자리에 놓이면 독이 됩니다.</p>'
    + '<div class="worstwrap' + (_un ? ' unlocked' : '') + '" id="worstWrap">'
    + '<div class="worst" id="worstList" aria-hidden="' + (_un ? 'false' : 'true') + '">'
    + R.worst.map(function(w, i){
        return '<article class="wcard">'
          + '<span class="wk">⚠ WORST '+(i+1)+' · 적합도 '+w.fit+'</span>'
          + '<h3>'+esc(w.t)+'</h3>'
          + '<p>'+esc(w.avoid)+' — 이 자리에서는 강점이 소모돼요.</p>'
          + '<ul class="wev">' + w.ev.map(function(e){ return '<li>'+esc(e)+'</li>'; }).join('') + '</ul>'
          + '</article>';
      }).join('')
    + '</div>'
    + '<div class="slock" id="worstLock"' + (_un ? ' hidden' : '') + '>'
    + '<div class="sl-card">'
    + '<span class="sl-ic" aria-hidden="true">🔒</span>'
    + '<b class="sl-t">친구 1명에게 공유하면<br>잠긴 1칸이 무료로 열려요</b>'
    + '<span class="sl-sub">흐림 처리된 <b>절대 맞지 않는 커리어 WORST 3</b> — 친구 1명에게 공유하고 돌아오면 바로 열려요.</span>'
    + '<button class="btn btn-lime btn-block" type="button" id="btnShareUnlock" data-share-unlock="share">친구 1명에게 공유하고 무료로 열기</button>'
    + '<button class="sl-copy" type="button" id="btnShareUnlockLink" data-share-unlock="link">링크만 복사해서 보내기</button>'
    + '<p class="sl-fine">카톡·인스타 DM으로 보내면 돼요 · 해금 상태는 이 브라우저에 저장돼요</p>'
    + '</div></div>'
    + '<div class="sunlocked" id="worstDone"' + (_un ? '' : ' hidden') + '><b>✓ 공유 해금 완료</b><span>친구 1명에게 공유해서 잠긴 1칸이 열렸어요.</span></div>'
    + '</div></div></section>';

  // ⑤ companions + villain
  html += '<section class="rsec dark"><div class="wrap">'
    + '<div class="shead"><span class="no">05</span><h2>내 항해에 꼭 태울 동료 <em>TOP 3</em> &amp; 피할 빌런</h2></div>'
    + '<p class="rnote">내 배에서 가장 비는 칸 세 곳 — 그 칸을 채워줄 사람의 이름이에요. (원피스 세계관 역할명)</p>'
    + '<div class="comp">'
    + R.companions.map(function(c, i){
        return '<article class="ccard">'
          + '<div class="ck"><b>동료 0'+(i+1)+' · '+esc(c.role)+'</b><span>'+esc(c.tag)+'</span></div>'
          + '<h3>'+esc(c.title)+'</h3>'
          + '<p>'+esc(c.desc)+'</p>'
          + '<p class="who">이런 사람 — '+esc(c.who)+'</p>'
          + '</article>';
      }).join('')
    + '</div>'
    + '<article class="villain"><div class="vk">피할 빌런 1유형</div>'
    + '<h3>'+esc(R.villain.role)+' — '+esc(R.villain.line)+'</h3>'
    + '<p>'+esc(R.villain.desc)+'</p>'
    + '<p class="vhow">'+esc(R.villain.how)+' · 회피 한 줄: '+esc(R.villain.escape)+'</p></article>'
    + '<button class="btn btn-lime btn-block sharebtn" type="button" id="btnShare">친구한테 공유하고 궁합 보기</button>'
    + '<p class="fine dark">공유 링크에 내 진단 요약(?result=)과 초대 코드(?ref=)가 담겨요.</p>'
    + '</div></section>';

  // ⑥ mandala
  html += '<section class="rsec paper"><div class="wrap">'
    + '<div class="shead"><span class="no">06</span><h2>2027 만다라트 <em>9×9 미리보기</em></h2></div>'
    + '<p class="rnote">가운데 핵심 목표 「'+esc(R.mandala.noun)+'」 + 8개 기둥 이름만 공개 — 세부 64칸은 잠겨 있어요.</p>'
    + mandalaHTML(R.mandala)
    + '<p class="mnd-lock"><span>🔒</span><span><b>세부 64칸 블러 잠금</b> — 풀 리포트에서 8기둥 × 8실천 항목 + 첫 주 미션 3개가 열려요.</span></p>'
    + '</div></section>';

  // ⑦ 1명 공유 해금 (친구 1명 = 잠긴 1칸 무료 오픈)
  html += '<section class="rsec dark" id="viralSec"><div class="wrap"><div class="viral" id="viralBar">' + viralInner() + '</div></div></section>';

  // ⑧ AI 심층 해독 프롬프트 (무료 — 내 진단 결과가 자동으로 들어간 개인화 프롬프트)
  var aipText = buildPrompt(R, state.birth);
  html += '<section class="rsec dark aisec" id="aiPromptSec"><div class="wrap">'
    + '<div class="aip">'
    + '<div class="aip-head"><div><p class="kick lime">FREE · AI 심층 해독 프롬프트</p>'
    + '<h2 class="h2">AI(챗GPT·클로드)에서<br><em>더 깊게 해독하기</em></h2></div>'
    + '<span class="aip-ic" aria-hidden="true">📋</span></div>'
    + '<p class="aip-lead">복사 → 챗GPT/클로드에 붙여 넣으면 <b>나만의 2027 심층 리포트</b>가 바로 나옵니다.</p>'
    + '<ul class="aip-tags">'
    + '<li>일간 ' + esc(R.stemHan) + '</li><li>MBTI ' + esc(R.mbti) + '</li><li>에니어 ' + esc(R.enne.code) + '</li><li>Holland ' + esc(R.holland.code) + '</li><li>생명수 ' + esc(R.num.life) + '</li><li>원피스 「' + esc(R.mandala.noun) + '」</li>'
    + '</ul>'
    + '<div class="aip-box" id="aiPromptBox"><pre class="aip-pre" id="aiPromptText">' + esc(aipText) + '</pre><div class="aip-fade" aria-hidden="true"></div></div>'
    + '<button class="aip-more" type="button" id="btnTogglePrompt" aria-expanded="false" aria-controls="aiPromptBox">프롬프트 전체 펼쳐 보기 ▼</button>'
    + '<button class="btn btn-lime btn-big btn-block" type="button" id="btnCopyPrompt">📋 프롬프트 복사하기</button>'
    + '<div class="aip-links"><a href="https://chatgpt.com/" target="_blank" rel="noopener">챗GPT 열기 ↗</a><a href="https://claude.ai/new" target="_blank" rel="noopener">클로드 열기 ↗</a></div>'
    + '<p class="aip-fine">복사한 프롬프트에는 내 생년월일시와 10축 진단 결과가 담겨요. 챗GPT·클로드 입력창에 붙여 넣으면 끝.</p>'
    + '</div></div></section>';

  // ⑨ paywall — 잠금 해제 카드 (결제 CHECKOUT_URL 버튼은 여기서만)
  html += '<section class="pay" id="paywall"><div class="wrap">'
    + '<div class="unlockcard">'
    + '<p class="kick lime">UNLOCK — 잠금 해제</p>'
    + '<h2 class="h2" style="color:#fff">선착순 100명<br><em>얼리버드 9,900원</em></h2>'
    + '<p class="usub">여기까지가 무료 미리보기였어요. 이제 <b>65쪽 풀 리포트</b>와 <b>2027 만다라트 64칸</b>이 열립니다.</p>'
    + '<p class="pprice"><b>9,900원</b><s>19,900원</s><s>정가 29,000원</s></p>'
    + '<ul class="incl">'
    + '<li><b>✓</b><span>A4 <strong>65쪽 풀 리포트</strong> — 10축 통합 진단 · 커리어 TOP 5 상세 근거 · 절대 피할 환경 · ONE PIECE · STOP 3</span></li>'
    + '<li><b>✓</b><span><strong>2027 만다라트 9×9</strong> — 64칸 실천 항목 + 첫 주 미션 3개 + 스토리 판(1080×1920)</span></li>'
    + '<li><b>✓</b><span>12개월 캘린더 · 11주 트래커 · 오늘 밤 10분 · 내일 아침 첫 1시간 · 멘토의 진심 편지</span></li>'
    + '</ul>'
    + reportPreviewHTML()
    + '<button class="btn btn-lime btn-big btn-block" type="button" data-cta data-tier="full">9,900원으로 65쪽 풀 리포트 + 64칸 만다라트 잠금 해제</button>'
    + '<p class="step2"><b>Step 2 (선택)</b> 풀 리포트 수령 후, 내 상황에 맞춘 추가 AI 심층 질문 5회 — 추후 오픈</p>'
    + '<p class="fine dark">선착순 100명 한정 · 이후 19,900원 → 정가 29,000원 · 결제는 라이브클래스 결제 페이지로 이동합니다.</p>'
    + '</div>'
    + '</div></section>';

  // footer
  html += '<footer class="foot"><div class="wrap">'
    + '<div class="fb">FIND YOUR ONE PIECE</div>'
    + '<p>3분 무료 10축 진단 · <a href="../">/onepiece/ 랜딩으로</a> · <a href="https://www.instagram.com/find_youronepiece/" target="_blank" rel="noopener">@find_youronepiece</a></p>'
    + '<p style="margin-top:8px">사주·별자리·수비학·기질·휴먼디자인(간이)·애착유형 해석은 자기 이해를 위한 오락·참고용이며 미래를 단정하지 않습니다. 의료·법률·투자 조언이 아닙니다.</p>'
    + '<p style="margin-top:8px">입력한 정보는 서버로 전송되지 않고 이 브라우저 안에서만 계산돼요.</p>'
    + '</div></footer>';

  $('resultBody').innerHTML = html;
  bindResult();
}

/* ==================== 1명 공유 → 잠긴 1칸(WORST 3) 무료 오픈 ==================== */
function myRefId(){
  try {
    var id = localStorage.getItem('fyop_ref_id');
    if(!id){
      var chars = 'abcdefghjkmnpqrstuvwxyz23456789', s = '';
      for(var i=0;i<7;i++) s += chars[Math.floor(Math.random()*chars.length)];
      localStorage.setItem('fyop_ref_id', s); id = s;
    }
    return id;
  } catch(e){ return 'guest'; }
}
function inviteLink(){ return QBASE + '?ref=' + encodeURIComponent(myRefId()); }
function isShareUnlocked(){
  try { return localStorage.getItem(SHARE_UNLOCK_KEY) === '1'; } catch(e){ return false; }
}
function setShareUnlocked(v){
  try { if(v) localStorage.setItem(SHARE_UNLOCK_KEY, '1'); else localStorage.removeItem(SHARE_UNLOCK_KEY); } catch(e){}
}
function shareUrl(){
  if(R){ var rl = resultLink(); if(rl) return rl; }
  return inviteLink();
}
function applyUnlockUI(){
  var ww = $('worstWrap');
  if(ww){
    ww.classList.add('unlocked');
    var list = $('worstList'); if(list) list.setAttribute('aria-hidden', 'false');
    var lk = $('worstLock'); if(lk) lk.hidden = true;
    var dn = $('worstDone'); if(dn) dn.hidden = false;
  }
  var vb = $('viralBar');
  if(vb){ vb.innerHTML = viralInner(); }
}
function handleShareUnlock(mode){
  mode = mode || 'share';
  var was = isShareUnlocked();
  var url = shareUrl();
  var txt = shareText(url);
  if(mode === 'link'){
    copyText(url).then(function(ok){ if(!ok) toast('링크를 길게 눌러 복사해 주세요'); });
  } else if(mode === 'copy'){
    copyText(txt).then(function(ok){ if(!ok) toast('공유 문구를 길게 눌러 복사해 주세요'); });
  } else if(navigator.share){
    try { navigator.share({ title:'Find Your One Piece — 3분 무료 10축 진단', text:txt, url:url }).catch(function(){}); } catch(e){}
  } else {
    copyText(txt).then(function(ok){ if(!ok) toast('공유 문구를 길게 눌러 복사해 주세요'); });
  }
  if(!was){
    setShareUnlocked(true);
    applyUnlockUI();
    try { if(window.fbq) fbq('track', 'Share', { content_name:'fyop_share_unlock' }); } catch(e){}
    var ws = $('worstSec');
    if(ws && ws.getBoundingClientRect && ws.getBoundingClientRect().top < 0 && ws.scrollIntoView){
      ws.scrollIntoView({ behavior:'smooth', block:'start' });
    }
    toast('잠긴 1칸이 열렸어요 — 절대 맞지 않는 커리어 WORST 3 ✓');
  } else if(mode !== 'share' || !navigator.share){
    toast(mode === 'link' ? '초대 링크를 복사했어요' : '공유 문구를 복사했어요 — 카톡·인스타에 붙여넣어 보내요');
  }
}
function viralInner(){
  if(isShareUnlocked()){
    return '<div class="vk"><b>✓ 공유 해금 완료</b><span>친구 1명 공유 → 잠긴 1칸 열림</span></div>'
      + '<h3>잠긴 1칸이<br>열렸어요.</h3>'
      + '<p class="vdesc">위에서 <b>절대 맞지 않는 커리어 WORST 3</b>가 열렸어요. 친구에게 링크를 보내면 친구도 자기 WORST 3를 무료로 받아 가요.</p>'
      + '<div class="vbtns"><button class="btn btn-lime btn-sm" type="button" id="btnInviteShare" data-share-unlock="share">친구에게 공유하기</button><button class="btn btn-ghost btn-sm" type="button" id="btnInvite" data-share-unlock="link">내 링크 복사</button></div>'
      + '<div class="vinvite"><code id="inviteCode">' + esc(shareUrl()) + '</code></div>'
      + '<p class="vdesc vnext">전체 <b>10축 65쪽 리포트 · 커리어 TOP 3 상세 근거 · 2027 만다라트 64칸</b>은 아래에서 — 선착순 얼리버드 <b>9,900원</b>.</p>'
      + '<button class="btn btn-ghost btn-sm btn-block" type="button" data-goto="paywall">65쪽 풀 리포트 보기 ↓</button>';
  }
  return '<div class="vk"><b>🔓 1명 공유 해금</b><span>친구 1명 = 잠긴 1칸</span></div>'
    + '<h3>친구 1명에게<br>공유하면,<br>잠긴 1칸이 열려요.</h3>'
    + '<p class="vdesc">위에서 흐림 처리된 <b>절대 맞지 않는 커리어 WORST 3</b> — 맛보기가 아니라 공유 이벤트예요. 공유하고 돌아오면 바로 열리고, 이 브라우저에 저장돼요.</p>'
    + '<div class="vsteps">'
    + '<div><b>01</b><span>친구 <strong>1명</strong>에게 내 진단 결과 링크 공유</span></div>'
    + '<div><b>02</b><span>잠긴 1칸 <strong>WORST 3 무료 오픈</strong></span></div>'
    + '<div><b>03</b><span>전체 <strong>65쪽 리포트</strong>는 선착순 얼리버드 <strong>9,900원</strong></span></div>'
    + '</div>'
    + '<button class="btn btn-lime btn-big btn-block" type="button" id="btnShareUnlockBig" data-share-unlock="share">친구 1명에게 공유하고 무료로 열기</button>'
    + '<div class="vbtns"><button class="btn btn-ghost btn-sm" type="button" id="btnShareCopy" data-share-unlock="copy">공유 문구 복사</button><button class="btn btn-ghost btn-sm" type="button" id="btnShareLink" data-share-unlock="link">링크만 복사</button></div>'
    + '<p class="vfine">해금 상태는 이 브라우저에 저장돼요. 친구가 링크를 열고 3분 진단을 하면 친구도 자기 WORST 3를 무료로 받아 가요.</p>';
}
function shareText(url){
  url = url || inviteLink();
  if(!R) return 'Find Your One Piece — 3분 무료 10축 진단 → ' + url;
  var s = R.summary;
  return '🧭 내 3분 무료 10축 진단 결과\n'
    + '• 사주 ' + s.a + ' · 별자리 ' + s.z + ' · 생명수 ' + s.n + '\n'
    + '• MBTI ' + s.m + ' · 에니어그램 ' + s.e + ' · Holland ' + s.h + '\n'
    + '• 휴먼디자인 ' + s.hd + '(간이) · 애착 ' + s.at + '\n'
    + '• 원피스 「' + s.t + '」 · 커리어 TOP1 ' + s.c + '\n'
    + '3분이면 너도 무료로 → ' + url;
}

/* ==================== ?result= 인코딩 ==================== */
function encSummary(obj){
  try { return encodeURIComponent(btoa(encodeURIComponent(JSON.stringify(obj)))); } catch(e){ return ''; }
}
function decSummary(str){
  try { return JSON.parse(decodeURIComponent(atob(decodeURIComponent(str)))); } catch(e){ return null; }
}
function resultLink(){
  if(!R) return '';
  return QBASE + '?result=' + encSummary(R.summary) + '&ref=' + encodeURIComponent(myRefId());
}

/* ==================== 결과 화면 이벤트 ==================== */
function bindResult(){
  // 공유 해금 버튼(data-share-unlock)·잠금 안내(data-goto)는 resultBody 위임으로 처리
  var bodyEl = $('resultBody');
  bodyEl.onclick = function(e){
    var sb = e.target.closest && e.target.closest('[data-share-unlock]');
    if(sb){ e.preventDefault(); handleShareUnlock(sb.getAttribute('data-share-unlock')); return; }
    var gb = e.target.closest && e.target.closest('[data-goto]');
    if(gb){
      var t = document.getElementById(gb.getAttribute('data-goto'));
      if(t && t.scrollIntoView) t.scrollIntoView({ behavior:'smooth', block:'start' });
      try { if(window.fbq) fbq('track','InitiateCheckout',{ content_name:'quiz_unlock_scroll' }); } catch(e){}
    }
  };
  // AI 프롬프트 복사 · 펼치기/접기
  var cpBtn = $('btnCopyPrompt');
  if(cpBtn) cpBtn.addEventListener('click', function(){
    var txt = buildPrompt(R, state.birth);
    copyText(txt).then(function(ok){
      if(ok){
        toast('프롬프트를 복사했어요 — 챗GPT·클로드에 붙여넣어 보세요 ✓');
        cpBtn.classList.add('copied');
        cpBtn.textContent = '✓ 복사됨 — 챗GPT·클로드에 붙여넣기';
        clearTimeout(cpBtn._tm);
        cpBtn._tm = setTimeout(function(){ cpBtn.classList.remove('copied'); cpBtn.textContent = '📋 프롬프트 복사하기'; }, 2600);
      } else {
        toast('복사에 실패했어요 — 미리보기에서 길게 눌러 복사해 주세요');
      }
    });
  });
  var tgBtn = $('btnTogglePrompt');
  if(tgBtn) tgBtn.addEventListener('click', function(){
    var box = $('aiPromptBox'); if(!box) return;
    var open = box.classList.toggle('open');
    tgBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    tgBtn.textContent = open ? '프롬프트 접기 ▲' : '프롬프트 전체 펼쳐 보기 ▼';
  });
}

/* ==================== 예약 모달 (랜딩과 동일 훅) ==================== */
var TIER_COPY = {
  full: { label:'풀 리포트 65쪽 + 2027 만다라트 1장 — 선착순 100명 얼리버드 9,900원 (이후 19,900원 · 정가 29,000원)',
          msg:'원피스 얼리버드 신청 — 풀 리포트(65쪽 + 만다라트 1장) 선착순 100명 9,900원' },
  light:{ label:'라이트 요약 PDF 18쪽 — 9,900원', msg:'원피스 신청 — 라이트 요약 PDF 18쪽 9,900원' },
  pod:  { label:'실물 책(POD) + PDF + 만다라트 인쇄본 세트 — 39,000원 예정 (배송비 별도)', msg:'원피스 POD 세트 오픈 알림 신청' },
  credit:{ label:'전용 AI 코치 추가 질문 5회 — 4,900원 (풀 구매자 전용)', msg:'원피스 추가 AI 질문 5회 신청 — 4,900원' }
};
var curTier = 'full';
function openReserve(tier){
  curTier = TIER_COPY[tier] ? tier : 'full';
  if(CHECKOUT_URL){
    try {
      var u = CHECKOUT_URL + (CHECKOUT_URL.indexOf('?')>=0?'&':'?') + 'tier=' + encodeURIComponent(curTier);
      window.location.href = u; return;
    } catch(e){}
  }
  $('rsvTier').textContent = TIER_COPY[curTier].label;
  $('rsvNote').textContent = '';
  $('reserveModal').hidden = false;
  document.body.classList.add('modal-open');
  try { $('rsvClose').focus(); } catch(e){}
  try { if(window.fbq) fbq('track','InitiateCheckout',{ content_name:'quiz_'+curTier }); } catch(e){}
}
function closeReserve(){
  $('reserveModal').hidden = true;
  document.body.classList.remove('modal-open');
}
function rsvMessage(){
  var txt = TIER_COPY[curTier].msg + ' / @find_youronepiece';
  if(R && R.summary){
    txt += '\n[내 진단 요약] 사주 ' + R.summary.a + ' · 별자리 ' + R.summary.z + ' · 생명수 ' + R.summary.n
      + ' · MBTI ' + R.summary.m + ' · 에니어 ' + R.summary.e + ' · Holland ' + R.summary.h
      + ' · ' + R.summary.hd + ' · ' + R.summary.at + '\n원피스 「' + R.summary.t + '」 · 커리어 TOP1 ' + R.summary.c
      + '\n' + resultLink();
  }
  return txt;
}
function bindModal(){
  $('rsvCopy').addEventListener('click', function(){
    copyText(rsvMessage()).then(function(ok){
      $('rsvNote').textContent = ok ? '복사됐어요 — 인스타 DM에 붙여넣어 보내 주세요. (내 진단 요약 ?result= 포함)' : '복사 권한이 없어요 — 화면을 길게 눌러 복사해 주세요.';
      toast(ok ? '예약 문구를 복사했어요' : '복사에 실패했어요');
    });
  });
  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-cta]');
    if(b && !b.classList.contains('lockover')){ e.preventDefault(); openReserve(b.getAttribute('data-tier')); return; }
    if(e.target && (e.target.id === 'rsvClose' || e.target.id === 'reserveModal')) closeReserve();
  });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && !$('reserveModal').hidden) closeReserve(); });
}

/* ==================== 화면 전환 ==================== */
var state = { birth:null, answers:[], qi:0, locked:false };
function show(id){
  document.querySelectorAll('.screen').forEach(function(s){ s.classList.toggle('on', s.id === id); });
  try { window.scrollTo(0,0); } catch(e){}
}

/* ---------- Step 1: 생년월일시 ---------- */
function initBirth(){
  var ySel = $('bYear'), mSel = $('bMonth'), dSel = $('bDay'), hSel = $('bHour'), miSel = $('bMinute');
  var yy;
  for(yy=2018; yy>=1935; yy--){ ySel.innerHTML += '<option value="'+yy+'">'+yy+'년</option>'; }
  for(var mm=1; mm<=12; mm++){ mSel.innerHTML += '<option value="'+mm+'">'+mm+'월</option>'; }
  for(var dd=1; dd<=31; dd++){ dSel.innerHTML += '<option value="'+dd+'">'+dd+'일</option>'; }
  var hOpts = '<option value="">시간 선택</option>';
  for(var hh=0; hh<24; hh++){
    var lbl = (hh===0?'자시(00–01)':(hh<12?'오전 '+hh+'시':'오후 '+(hh-12)+'시'));
    hOpts += '<option value="'+hh+'">'+lbl+'</option>';
  }
  hSel.innerHTML = hOpts;
  var mOpts = '<option value="0">00분</option>';
  for(var mi=10; mi<60; mi+=10){ mOpts += '<option value="'+mi+'">'+pad2(mi)+'분</option>'; }
  miSel.innerHTML = mOpts;
  var lunar = false;
  function setSeg(v){ lunar = v; $('segSolar').setAttribute('aria-pressed', String(!v)); $('segLunar').setAttribute('aria-pressed', String(v)); updateBirth(); }
  $('segSolar').addEventListener('click', function(){ setSeg(false); });
  $('segLunar').addEventListener('click', function(){ setSeg(true); });
  [ySel, mSel, dSel, hSel, miSel, $('bUnknown')].forEach(function(el){ el.addEventListener('change', updateBirth); });

  function readBirth(){
    var y = +ySel.value, m = +mSel.value, d = +dSel.value;
    if(!y || !m || !d) return null;
    if(!lunar){
      var dt = new Date(y, m-1, d);
      if(dt.getFullYear() !== y || dt.getMonth() !== m-1 || dt.getDate() !== d) return { bad:true };
    } else {
      var s = lunarToSolar(y, m, d, false);
      if(!s) return { bad:true };
    }
    var cbUnk = $('bUnknown').checked;
    hSel.disabled = cbUnk; miSel.disabled = cbUnk;
    var unk = cbUnk || hSel.value === '';
    var hour = unk ? -1 : +hSel.value;
    var minute = unk ? 0 : +miSel.value;
    return { y:y, m:m, d:d, hour:hour, minute:minute, unknownTime:unk, lunar:lunar };
  }

  function updateBirth(){
    var b = readBirth();
    var err = $('bErr'), btn = $('btnToQuiz'), pv = $('birthPreview');
    err.textContent = ''; err.hidden = true;
    if(!b){
      btn.disabled = true; pv.hidden = true;
      hSel.disabled = $('bUnknown').checked; miSel.disabled = $('bUnknown').checked;
      return;
    }
    if(b.bad){ err.hidden = false; err.textContent = lunar ? '음력으로 없는 날짜예요. 다시 확인해 주세요.' : '달력에 없는 날짜예요. 다시 확인해 주세요.'; btn.disabled = true; pv.hidden = true; return; }
    btn.disabled = false; pv.hidden = false;
    var solar = b.lunar ? lunarToSolar(b.y, b.m, b.d, false) : { y:b.y, m:b.m, d:b.d };
    var hb = (b.unknownTime || b.hour < 0) ? -1 : Math.floor(((b.hour + 1) % 24) / 2);
    var pil = pillars(solar.y, solar.m, solar.d, hb);
    var ds = pil.dayStem;
    var zod = zodiacOf(solar.m, solar.d);
    var num = numerology(solar.y, solar.m, solar.d);
    var hd = computeHD(solar.y, solar.m, solar.d, b.unknownTime ? -1 : b.hour, b.minute);
    var ecPv = elCount(pil);
    $('pvSaju').textContent = CHEON[ds]+EL_KO[STEM_EL[ds]];
    $('pvSajuSub').textContent = '일간 '+CHEON_KO[ds]+EL_KO[STEM_EL[ds]]+' · '+(STEM_YANG[ds]?'양':'음')+EL_KO[STEM_EL[ds]]+' · '+EL_KO.map(function(en, ei){ return en+ecPv[ei]; }).join(' ')+(b.unknownTime?' · 3기둥':' · 4기둥');
    $('pvZod').textContent = zod.n+' · '+zod.el;
    $('pvZodSub').textContent = zod.mod+' · '+zod.k;
    $('pvNum').textContent = '생명수 '+num.life;
    $('pvNumSub').textContent = NUM[num.life].t+' · 2027 개인년 '+num.pyear;
    $('pvHd').textContent = hd.type;
    $('pvHdSub').textContent = '프로파일 '+hd.profile+' · '+hd.authority+' · 간이';
  }

  $('btnToQuiz').addEventListener('click', function(){
    var b = readBirth();
    if(!b || b.bad) return;
    state.birth = b; state.answers = []; state.qi = 0;
    renderQuestion(); show('screen-quiz');
  });
  $('btnBackIntro').addEventListener('click', function(){ show('screen-intro'); });
}

/* ---------- Step 2: 12문항 ---------- */
function renderQuestion(){
  var i = state.qi, Q = QUESTIONS[i];
  if(!Q){ startLoading(); return; }
  $('qCat').textContent = Q.cat;
  $('qCnt').textContent = pad2(i+1) + ' / ' + QUESTIONS.length;
  $('qBar').style.width = Math.round(i / QUESTIONS.length * 100) + '%';
  $('qText').innerHTML = '<small>' + esc(Q.cat) + '</small>' + esc(Q.q);
  var opts = $('qOpts');
  opts.innerHTML = Q.opts.map(function(o, k){
    var mk = String.fromCharCode(65 + k);
    var sel = (state.answers[i] && state.answers[i].idx === k) ? ' picked' : '';
    return '<li><button type="button" class="'+sel.trim()+'" data-k="'+k+'"><span class="mk">'+mk+'</span><span>'+esc(o.t)+'</span></button></li>';
  }).join('');
  $('qReact').hidden = true; $('qReact').innerHTML = '';
  $('qBack').style.visibility = (i === 0) ? 'hidden' : 'visible';
  $('qBack').textContent = '← 이전 문항';
  state.locked = false;
}
function bindQuiz(){
  $('qOpts').addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('button[data-k]');
    if(!b || state.locked) return;
    var i = state.qi, k = +b.getAttribute('data-k'), Q = QUESTIONS[i];
    state.locked = true;
    state.answers[i] = { idx:k, v:Q.opts[k].v, t:Q.opts[k].t };
    document.querySelectorAll('#qOpts button').forEach(function(x){ x.classList.toggle('picked', x === b); });
    var rb = $('qReact');
    rb.hidden = false;
    rb.innerHTML = '<b>AI</b><span>'+esc(Q.opts[k].r)+'</span>';
    $('qBar').style.width = Math.round((i+1) / QUESTIONS.length * 100) + '%';
    setTimeout(function(){
      state.qi++;
      if(state.qi >= QUESTIONS.length){ startLoading(); }
      else { renderQuestion(); }
    }, 620);
  });
  $('qBack').addEventListener('click', function(){
    if(state.qi <= 0) return;
    state.qi--; renderQuestion();
  });
}

/* ---------- Step 3: 로딩 (2초) → 결과 ---------- */
var R = null;
function startLoading(){
  show('screen-loading');
  setTimeout(function(){
    try {
      R = computeResult(state.birth, state.answers);
      renderResult(R);
      show('screen-result');
      try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch(e){}
    } catch(err){
      console.error(err);
      $('resultBody').innerHTML = '<div class="rsec dark"><div class="wrap"><h2 class="h2">결과를 계산하지 못했어요.</h2><p class="sub">새로고침 후 다시 시도해 주세요.</p></div></div>';
      show('screen-result');
    }
  }, 2000);
}

/* ==================== 인트로 / 공유 배너 / ref ==================== */
function initIntro(){
  $('btnStart').addEventListener('click', function(){ show('screen-birth'); });
  // 공유된 결과 배너
  var rs = qs('result');
  if(rs){
    var sh = decSummary(rs);
    if(sh && sh.m){
      $('sharedBox').hidden = false;
      $('sharedText').textContent = '사주 ' + (sh.a||'') + ' · ' + (sh.z||'') + ' · 생명수 ' + (sh.n||'') + ' · ' + sh.m
        + ' · 에니어 ' + (sh.e||'') + ' · Holland ' + (sh.h||'') + ' · ' + (sh.hd||'') + ' · ' + (sh.at||'')
        + ' — 원피스 「' + (sh.t||'') + '」 · 커리어 TOP1 ' + (sh.c||'');
    }
  }
  // 친구의 초대 링크(?ref=)로 들어온 경우 안내
  var ref = qs('ref');
  if(ref && ref !== myRefId()){
    $('refNote').hidden = false;
    $('refNote').textContent = '친구의 초대 링크로 들어왔어요 — 3분 무료 진단으로 너의 10가지 좌표를 확인해 봐. 결과 화면에서 친구 1명에게 공유하면 잠긴 1칸(WORST 3)도 열려요.';
  }
}

/* ==================== boot ==================== */
function boot(){
  bindModal();
  initIntro();
  initBirth();
  bindQuiz();
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

})();
