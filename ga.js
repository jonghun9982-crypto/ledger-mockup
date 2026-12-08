/* Google Analytics 4 — 화면 방문과 버튼 사용 횟수만 센다. 기록 내용·입력값·금액·이름·건강 수치는 보내지 않는다. */
(function(){'use strict';
var ID='G-F8K9KEQYVH',APP='ledger-mockup',K='ga_optout';
try{if(/[?&]me=1(?:&|$)/.test(location.search))localStorage.setItem(K,'1')}catch(e){}
var off=false;try{off=localStorage.getItem(K)==='1'}catch(e){}
if(off)window['ga-disable-'+ID]=true;
window.dataLayer=window.dataLayer||[];
function gtag(){window.dataLayer.push(arguments)}
window.gtag=window.gtag||gtag;
/* 이름이 정해진 횟수 이벤트만 보낸다 (name: 소문자·숫자·_ 만) */
window.gaEvent=function(name,params){if(off||window['ga-disable-'+ID])return;if(!/^[a-z0-9_]{1,40}$/.test(name))return;
 var p={};if(params)for(var k in params){var v=params[k];if(/^[a-z0-9_\-]{1,40}$/.test(String(v)))p[k]=String(v)}
 try{gtag('event',name,p)}catch(e){}};
if(!off){
 gtag('js',new Date());
 gtag('config',ID,{anonymize_ip:true,allow_google_signals:false,allow_ad_personalization_signals:false,page_title:APP,page_location:location.origin+location.pathname,page_referrer:''});
 var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ID;(document.head||document.documentElement).appendChild(s);
}
function bind(){var c=document.getElementById('gaOpt');if(!c)return;c.checked=off;
 c.addEventListener('change',function(){try{if(c.checked){localStorage.setItem(K,'1');off=true;window['ga-disable-'+ID]=true}else{localStorage.removeItem(K);off=false;window['ga-disable-'+ID]=false}}catch(e){}})}
window.gaBind=bind;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind);else bind();
/* 탭 이동과 큰 버튼(PDF 읽기·카드 만들기·결제 붙이기)은 횟수만 센다. 거래 내역·금액·가게 이름·사전·붙여 넣은 글은 읽지도 보내지도 않는다. */
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.tab[data-tab],#c-pgo,#b-pok');if(!t)return;
 if(t.id==='c-pgo')window.gaEvent('cards_created');else if(t.id==='b-pok')window.gaEvent('payment_pasted');
 else{var k=t.getAttribute('data-tab');if(/^(card|bubble|dict|glance)$/.test(k))window.gaEvent('screen_view',{screen_name:k})}},true);
document.addEventListener('change',function(e){if(e.target&&e.target.id==='c-file')window.gaEvent('pdf_picked')},true);
})();
