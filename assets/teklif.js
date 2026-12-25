(function(){
'use strict';
var F=document.getElementById('teklif'),A=[].slice.call(F.querySelectorAll('.adim')),U=document.getElementById('adimlar'),geri=document.getElementById('geri'),ileri=document.getElementById('ileri'),durum=document.getElementById('durum'),no=0,mesgul=false;
var id=function(x){return document.getElementById(x)};
F.noValidate=true;U.hidden=false;
var konu=new URLSearchParams(location.search).get('konu');
if(konu)[].forEach.call(F.elements.Konu,function(r){if(r.dataset.id===konu)r.checked=true});

function goster(n,odak){no=n;
 A.forEach(function(a,i){a.hidden=i!==n});
 [].forEach.call(U.children,function(l,i){l.classList.toggle('oldu',i<n);if(i===n)l.setAttribute('aria-current','step');else l.removeAttribute('aria-current')});
 geri.hidden=n===0;ileri.textContent=n===A.length-1?'Talebi gönderin':'Devam edin';durum.hidden=true;
 if(odak){var l=A[n].querySelector('legend');l.tabIndex=-1;l.style.outline='none';l.focus({preventScroll:true});if(U.getBoundingClientRect().top<90)U.scrollIntoView({block:'start'})}}
function isaret(el,hata,ok){hata.hidden=ok;if(el){el.classList.toggle('yanlis',!ok);if(ok)el.removeAttribute('aria-invalid');else el.setAttribute('aria-invalid','true')}return ok}
var kural={
 'f-is':function(v){return v.length>2},
 'f-ad':function(v){return v.length>1},
 'f-tel':function(v){return v.replace(/\D/g,'').length>=10},
 'f-mail':function(v){return !v||/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)}};
function bak(k){var e=id(k);return isaret(e,id(k.replace('f-','h-')),kural[k](e.value.trim()))}
function gecerli(n){
 if(n===0){var s=F.elements.Konu.value;id('h-konu').hidden=!!s;if(!s)F.elements.Konu[0].focus();return !!s}
 var k=n===1?['f-is']:['f-ad','f-tel','f-mail'],ilk=null;
 k.forEach(function(x){if(!bak(x)&&!ilk)ilk=id(x)});
 if(ilk)ilk.focus();return !ilk}
Object.keys(kural).forEach(function(k){id(k).addEventListener('input',function(){if(this.classList.contains('yanlis'))bak(k)})});
[].forEach.call(F.elements.Konu,function(r){r.addEventListener('change',function(){id('h-konu').hidden=true})});
geri.addEventListener('click',function(){goster(no-1,true)});

function veri(){var o={};[].forEach.call(F.elements,function(e){if(!e.name||e.name[0]==='_'||(e.type==='radio'&&!e.checked))return;var v=e.value.trim();if(v)o[e.name]=v});return o}
function ad(k){return k==='email'?'E-posta':k}
function yazi(o){return Object.keys(o).map(function(k){return ad(k)+': '+o[k]}).join('\n')}
function wa(m){return 'https://wa.me/'+F.dataset.wa+'?text='+encodeURIComponent(m)}

F.addEventListener('submit',function(e){e.preventDefault();if(mesgul||!gecerli(no))return;
 if(no<A.length-1)return goster(no+1,true);
 for(var i=0;i<A.length;i++)if(!gecerli(i)){goster(i,true);gecerli(i);return}
 if(F.elements._honey.value)return;
 var o=veri(),g=Object.assign({_subject:'Teklif talebi: '+o.Konu+' - '+o['Ad soyad'],_template:'table',_captcha:'false'},o);
 if(o.email)g._replyto=o.email;
 mesgul=true;ileri.disabled=true;ileri.textContent='Gönderiliyor…';durum.hidden=true;
 var k=new AbortController(),z=setTimeout(function(){k.abort()},25000);
 fetch('https://formsubmit.co/ajax/'+encodeURIComponent(F.dataset.eposta),{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(g),signal:k.signal})
 .then(function(r){return r.json().then(function(j){if(!r.ok||String(j.success)!=='true')throw new Error(j.message||r.status)})})
 .then(function(){tamam(o)})
 .catch(function(h){var n=String(h&&h.message||''),onay=/activat/i.test(n);
  id('durum-m').textContent=onay?'Form henüz e-posta onayı bekliyor. Talebinizi şimdilik aşağıdaki yollardan biriyle bize iletebilirsiniz.':'Talebiniz gönderilemedi. Yazdıklarınız duruyor: tekrar deneyebilir ya da aşağıdaki yollardan biriyle bize iletebilirsiniz.';
  id('durum-k').textContent=onay||!n?'':'Hata ayrıntısı: '+(h.name==='AbortError'?'yanıt gelmedi':n.slice(0,160));
  var m='Merhaba, teklif almak istiyorum.\n\n'+yazi(o);
  id('d-wa').hidden=!F.dataset.wa;id('d-wa').href=wa(m);
  id('d-mail').href='mailto:'+F.dataset.eposta+'?subject='+encodeURIComponent(g._subject)+'&body='+encodeURIComponent(m);
  durum.hidden=false;ileri.textContent='Tekrar deneyin'})
 .then(function(){clearTimeout(z);mesgul=false;ileri.disabled=false})});

function tamam(o){var d=id('ozet');d.textContent='';
 Object.keys(o).forEach(function(k){var s=document.createElement('div'),t=document.createElement('dt'),v=document.createElement('dd');t.textContent=ad(k);v.textContent=o[k];s.append(t,v);d.append(s)});
 id('t-wa').hidden=!F.dataset.wa;
 id('t-wa').href=wa('Merhaba, ben '+o['Ad soyad']+(o.Firma?' ('+o.Firma+')':'')+'. Web sitenizden "'+o.Konu+'" için teklif istedim, fotoğraf / teknik resmi buradan gönderiyorum.');
 F.hidden=true;var t=id('tamam');t.hidden=false;F.reset();
 var h=t.querySelector('h2');h.focus({preventScroll:true});t.scrollIntoView({block:'center'})}
goster(0);
})();
