/* 통장 번역기 클라우드 백업 연결 (선택). 폰 안 저장소(IndexedDB tongjang-v1)와 형식은 그대로예요.
   기본으로 맞추는 것: 내 사전·스티커 목록·스티커 쓴 순서·넣은 통장 요약(은행·기간·건수·잔액)
   거래 내역(날짜·금액·적요)은 「거래 내역도 백업」을 직접 켠 기기에서만 올려요 (기본 꺼짐).
   절대 안 올리는 것: PDF 원본, PDF 비밀번호, 예금주 이름 (원래부터 저장 안 함) */
(function(){'use strict';
if(!window.CloudSync||!window.LDB)return;
var L=window.LDB,TXK='tongjang-cloud-tx',KV=['dict','stickers','imports','stickuse'],down=false,lastTouch=0;
var txOn=function(){try{return localStorage.getItem(TXK)==='1'}catch(e){return false}};
addEventListener('pointerdown',function(){down=true;lastTouch=Date.now()},true);
addEventListener('pointerup',function(){down=false;lastTouch=Date.now()},true);
addEventListener('pointercancel',function(){down=false},true);
function read(){var m=new Map();
 return Promise.all(KV.map(function(k){return L.get(k).catch(function(){return null})})).then(function(v){
  KV.forEach(function(k,i){if(v[i]!=null)m.set('kv:'+k,v[i])});
  if(!txOn())return m;
  return L.allTx().then(function(rows){(rows||[]).forEach(function(r){if(r&&r.fp)m.set('tx:'+r.fp,r)});return m})})}
async function write(M){var changed=false;
 for(var i=0;i<KV.length;i++){var k=KV[i],v=M.get('kv:'+k);if(v===undefined)continue;
  var cur=await L.get(k).catch(function(){return null});if(JSON.stringify(cur)!==JSON.stringify(v)){await L.set(k,v);changed=true}}
 if(txOn()){var rows=await L.allTx().catch(function(){return []}),have=new Map();(rows||[]).forEach(function(r){have.set(r.fp,JSON.stringify(r))});
  var put=[],del=[];M.forEach(function(v,k){if(k.indexOf('tx:')===0&&have.get(v.fp)!==JSON.stringify(v))put.push(v)});
  have.forEach(function(_,fp){if(!M.has('tx:'+fp))del.push(fp)});
  if(put.length){await L.putTx(put);changed=true}if(del.length){await L.delTx(del);changed=true}}
 if(changed){try{sessionStorage.setItem('tj.cloud.loaded','1')}catch(e){}setTimeout(function(){location.reload()},300)}}   // 받은 내용으로 화면 다시 열기
// 폰 저장소에 쓰면 알려 줌 (저장 방식은 그대로)
['set','putTx','delTx','saveDict'].forEach(function(n){var f=L[n];if(typeof f!=='function')return;
 L[n]=function(){var r=f.apply(L,arguments);Promise.resolve(r).then(function(){CloudSync.changed()},function(){});return r}});
// 「이 폰에서 다 지우기」: 클라우드 백업은 남기고 이 폰만 로그아웃
var wipe=L.wipe;L.wipe=function(){return CloudSync.forget().then(function(){return wipe.apply(L,arguments)})};
function sheetsOpen(){return ['c-psheet','c-pwsheet','c-esheet','c-wsheet'].some(function(id){var e=document.getElementById(id);return e&&!e.hidden})||!!document.querySelector('#clear.on')}
try{if(sessionStorage.getItem('tj.cloud.loaded')){sessionStorage.removeItem('tj.cloud.loaded');setTimeout(function(){CloudSync.showBar('다른 기기에서 바뀐 내용을 받았어요','확인',function(){})},600)}}catch(e){}
CloudSync.init({app:'ledger',title:'통장 번역기',
 what:'내 사전과 스티커',
 lineFlow:function(){return document.getElementById('cloudSync')},   // 상태 한 줄은 백업 칸 바로 아래에 (겹치지 않게)
 note:'내 사전·스티커·넣은 통장 요약(은행·기간·잔액)이 맞춰져요. PDF 원본·비밀번호·예금주 이름은 올리지 않아요.',
 theme:{bg:'var(--card)',fg:'var(--ink)',sub:'var(--grey)',line:'var(--ink)',accent:'var(--ink)',acfg:'#fff',on:'var(--green)',off:'#cfc8b8'},
 start:{title:'통장 번역기',mark:'📒',
  lead:'통장 글자를 <b>내 말로 바꿔 주는</b> 카드 게임이에요.',
  feats:['내 사전과 스티커를 여러 기기에서','PDF 원본·비밀번호는 올리지 않아요'],
  theme:{bg:'#ffffff',fg:'#1b1b1f',sub:'#6b6a66',line:'#1b1b1f',ac:'#ffd23f',acfg:'#1b1b1f',btn:'#ffd23f',btnfg:'#1b1b1f',bd:'2.5px solid #1b1b1f',r:'16px',sh:'3px 3px 0 #1b1b1f',ic:'#ffd23f'}},
 mount:function(){var g=document.querySelector('#app-card .gaset');return g&&g.parentNode},
 place:function(p,el){var g=document.querySelector('#app-card .gaset');p.insertBefore(el,g)},
 inScope:function(k){return k.indexOf('tx:')!==0||txOn()},
 canApply:function(){var a=document.activeElement;return !down&&Date.now()-lastTouch>2000&&!sheetsOpen()&&!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&!(a.closest&&a.closest('.cs')))},
 extra:function(){return '<label class="cs-opt" for="csTx"><span><b>거래 내역도 백업</b><small>날짜·금액·적요가 내 계정 칸에 올라가요. 켠 기기끼리만 맞춰져요. 기본은 꺼짐.</small></span><input id="csTx" type="checkbox" role="switch"'+(txOn()?' checked':'')+'></label>'},
 bind:function(e){var c=e.querySelector('#csTx');if(!c)return;
  c.onchange=function(){
   if(c.checked){if(!confirm('거래 내역(날짜·금액·적요)도 내 Google 계정 칸에 백업할까요?\n\n본인만 볼 수 있는 칸이지만, 돈 내역이 폰 밖(클라우드)에 저장돼요.')){c.checked=false;return}
    try{localStorage.setItem(TXK,'1')}catch(_){}CloudSync.sync()}
   else{if(!confirm('거래 내역 백업을 끌까요?\n\n클라우드에 올라간 거래 내역은 지우고, 이 폰의 거래 내역은 그대로 둬요.')){c.checked=true;return}
    try{localStorage.removeItem(TXK)}catch(_){}CloudSync.purge('tx:').then(function(){CloudSync.render()})}}},
 read:read,write:write});
// 지우기 시트: 로그인돼 있을 때만 "클라우드는 남아요" 안내
var wb=document.getElementById('c-wipe');if(wb)wb.addEventListener('click',function(){var n=document.getElementById('c-wcloud');if(n)n.hidden=!CloudSync.status().user},true);
var cw=document.getElementById('c-cwipe');if(cw)cw.addEventListener('click',function(){var n=document.getElementById('c-wcloud');if(n)n.hidden=!CloudSync.status().user},true);
})();
