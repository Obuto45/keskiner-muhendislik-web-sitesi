(function(){
'use strict';
var $=function(s,k){return (k||document).querySelector(s)},$$=function(s,k){return [].slice.call((k||document).querySelectorAll(s))};

// menu
var nav=$('#nav'),mb=$('#menu');
function menu(a){nav.classList.toggle('acik-menu',a);mb.setAttribute('aria-expanded',a)}
mb.addEventListener('click',function(){menu(mb.getAttribute('aria-expanded')!=='true')});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('acik-menu')){menu(false);mb.focus()}});
document.addEventListener('click',function(e){if(!e.target.closest('header'))menu(false)});

// kaydirinca beliren bolumler ve sayilar
if('IntersectionObserver' in window){
 // ayni anda gorunen kartlar sirayla belirir
 var io=new IntersectionObserver(function(l){var i=0;l.forEach(function(x){if(!x.isIntersecting)return;var e=x.target;io.unobserve(e);
  e.style.transitionDelay=Math.min(i++,5)*110+'ms';e.classList.remove('bekle');setTimeout(function(){e.style.transitionDelay=''},1500)})},{rootMargin:'0px 0px -10% 0px'});
 $$('.gel').forEach(function(e){if(e.getBoundingClientRect().top>innerHeight*.92){e.classList.add('bekle');io.observe(e)}});
 var so=new IntersectionObserver(function(l){l.forEach(function(x){if(!x.isIntersecting)return;so.unobserve(x.target);say(x.target)})});
 $$('[data-say]').forEach(function(e){if(/^\d+$/.test(e.textContent.trim()))so.observe(e)});
}
function say(e){var son=+e.textContent,ilk=son>1000?son-30:0,t0=null;
 requestAnimationFrame(function f(t){t0=t0||t;var k=Math.min((t-t0)/1100,1);e.textContent=Math.round(ilk+(son-ilk)*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)})}

// acilis fotograflari
var sahne=$('#sahne');
if(sahne){var fs=$$('figure',sahne),no=0,zam;
 if(fs.length>1){
  var nk=document.createElement('div');nk.className='nokta';
  fs.forEach(function(f,i){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label',(i+1)+'. fotoğraf: '+$('img',f).alt);b.addEventListener('click',function(){git(i);clearInterval(zam)});nk.appendChild(b)});
  sahne.appendChild(nk);
  var git=function(i){fs[no].classList.remove('on');nk.children[no].removeAttribute('aria-current');no=i;fs[no].classList.add('on');nk.children[no].setAttribute('aria-current','true')};
  git(0);
  zam=setInterval(function(){if(!document.hidden)git((no+1)%fs.length)},5000);
 }}

// proje suzgeci
var filt=$('#filt');
if(filt)filt.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
 $$('button',filt).forEach(function(x){x.setAttribute('aria-pressed',x===b)});
 $$('#gal .kart').forEach(function(k){k.hidden=!!b.dataset.f&&k.dataset.s!==b.dataset.f;k.classList.remove('bekle')})});

// buyuk gorsel
var dlg=$('#dlg'),liste=[],sira=0;
function goster(i){sira=(i+liste.length)%liste.length;var b=liste[sira],im=$('img',b);$('#di').src=im.src;$('#di').alt=im.alt;$('#dt').textContent=im.alt;$('#dn').textContent=b.dataset.n||''}
$$('[data-galeri]').forEach(function(g){g.addEventListener('click',function(e){var b=e.target.closest('.kart button');if(!b)return;
 liste=$$('.kart:not([hidden]) button',g);goster(liste.indexOf(b));$('#pv').hidden=$('#nx').hidden=liste.length<2;dlg.showModal()})});
$('#pv').addEventListener('click',function(){goster(sira-1)});$('#nx').addEventListener('click',function(){goster(sira+1)});
$('#cl').addEventListener('click',function(){dlg.close()});
dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
dlg.addEventListener('keydown',function(e){if(e.key==='ArrowLeft')goster(sira-1);if(e.key==='ArrowRight')goster(sira+1)});
})();
