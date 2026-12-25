'use strict';
/* Keskiner yönetim paneli: içerik _data/*.json dosyalarında durur, GitHub API ile kaydedilir. */
const API='https://api.github.com/repos/'+document.querySelector('meta[name=depo]').content,DEPO=document.querySelector('meta[name=depo]').content,YER='keskiner-panel-anahtar',KASA='keskiner-panel-giris';
/* Şifreleme yalnızca güvenli bağlantıda çalışır */
if(!isSecureContext&&location.protocol==='http:')location.protocol='https:';
const $=s=>document.querySelector(s),ANA=$('#ana');
let anahtar='',dal='main',V={},ILK={},SHA={},AGAC=[],YENI={},acik=new WeakSet(),mesgul=false;

/* ---------- alan tanımları ---------- */
const y=(a,e,n,z)=>({a,e,n,z,t:'yazi'}),u=(a,e,n,z)=>({a,e,n,z,t:'uzun'}),f=(a,e,n)=>({a,e,n,t:'foto'}),k=(a,e,n)=>({a,e,n,t:'ac'});
const URUN={baslik:'ad',yeni:{ad:'',foto:'',cizim:false},alanlar:[f('foto','Fotoğraf'),y('ad','Adı','',1),k('cizim','Teknik çizim','Açıkken görsel kırpılmaz, beyaz zeminde tam görünür.')]};
const ARAMA=[y('arama_baslik','Google başlığı','Arama sonucunda mavi yazan başlık. 40 harfi geçmesin, sonuna firma adı eklenir.'),{...u('arama_aciklama','Google açıklaması','Başlığın altında çıkabilen kısa tanıtım. 150 harf idealdir.'),s:3}],SORU={baslik:'soru',ekle:'Soru ekle',yeni:{soru:'',cevap:''},alanlar:[y('soru','Soru','',1),u('cevap','Cevap','',1)]};
const B=[
{id:'projeler',ad:'Projeler',not:'Yaptığınız işleri ve fotoğraflarını ekleyin, silin',k:[
 {d:'projeler',h:'Projeler',n:'Yeni proje en üste eklenir. Sırayı taşıma düğmeleriyle değiştirebilirsiniz.',l:{baslik:'ad',ekle:'Proje ekle',ust:1,yeni:{ad:'',not:'',sektor:'',foto:'',cizim:false,one_cikan:false},alanlar:[f('foto','Fotoğraf'),y('ad','Proje adı','',1),y('not','Kısa açıklama','Fotoğraf büyütülünce altında görünür.'),{a:'sektor',e:'Kategori',t:'sec',z:1},k('one_cikan','Ana sayfada göster','İlk 6 proje ana sayfada görünür.'),URUN.alanlar[2]]}},
 {d:'sektorler',h:'Proje kategorileri',n:'Projeler sayfasındaki filtre düğmeleri.',l:{baslik:'ad',ekle:'Kategori ekle',yeni:()=>({id:'k'+Date.now().toString(36),ad:''}),alanlar:[y('ad','Kategori adı','',1)]}}]},
{id:'hizmetler',ad:'Hizmetler',not:'Hizmet sayfaları, yazıları ve örnekleri',k:[
 {d:'hizmetler',h:'Hizmetler',n:'Her hizmetin sitede kendi sayfası olur.',l:{baslik:'ad',ekle:'Hizmet ekle',yeni:{id:'',ad:'',kisa:'',metin:'',foto:'',maddeler:[],urunler:[],detay_baslik:'',detay:'',sorular:[],arama_baslik:'',arama_aciklama:''},alanlar:[f('foto','Kapak fotoğrafı'),y('ad','Hizmet adı','',1),y('kisa','Kısa tanıtım','Hizmet kartında görünür.'),u('metin','Açıklama','Hizmetin kendi sayfasında görünür.'),{a:'maddeler',e:'Maddeler',n:'Her satıra bir madde yazın.',t:'satir'},{a:'urunler',e:'İmalat örnekleri',t:'liste',l:{...URUN,ekle:'Örnek ekle'}},y('detay_baslik','Ayrıntı başlığı'),{...u('detay','Ayrıntılı bilgi','Yeni paragraf için bir satır boş bırakın.'),s:9},{a:'sorular',e:'Sık sorulan sorular',t:'liste',l:SORU},...ARAMA]}}]},
{id:'anasayfa',ad:'Ana sayfa',not:'Açılış fotoğrafları, başlıklar, rakamlar',k:[
 {d:'anasayfa',h:'Açılış',alanlar:[y('baslik','Başlık','Firma adının altında görünür.'),u('metin','Açıklama'),{a:'slaytlar',e:'Açılış fotoğrafları',t:'liste',l:{baslik:'ad',ekle:'Fotoğraf ekle',yeni:{foto:'',ad:''},alanlar:[f('foto','Fotoğraf','Yatay ve net fotoğraf en iyi görünür.'),y('ad','Fotoğrafın adı','',1)]}},y('dugme1','Birinci düğme','',1),y('dugme2','İkinci düğme','',1)]},
 {d:'anasayfa',h:'Rakamlar',alanlar:[k('sayilar_goster','Bu bölümü göster'),{a:'sayilar',e:'Rakamlar',t:'liste',l:{baslik:o=>(o.sayi+' '+o.ad).trim(),ekle:'Rakam ekle',yeni:{sayi:'',ad:''},alanlar:[y('sayi','Rakam','',1),y('ad','Açıklaması','',1)]}}]},
 {d:'anasayfa',h:'Hizmetler bölümü',alanlar:[y('hizmet_baslik','Başlık'),u('hizmet_metin','Açıklama')]},
 {d:'anasayfa',h:'Firma tanıtımı',alanlar:[k('kurumsal_goster','Bu bölümü göster'),y('kurumsal_baslik','Başlık'),u('kurumsal_metin','Yazı'),f('kurumsal_foto','Fotoğraf')]},
 {d:'anasayfa',h:'Projeler ve referanslar',alanlar:[k('proje_goster','Projeleri göster'),y('proje_baslik','Projeler başlığı'),k('referans_goster','Referans logolarını göster'),y('referans_baslik','Referanslar başlığı')]},
 {d:'anasayfa',h:'Sık sorulan sorular',n:'Müşterilerin sık sorduğu sorular. Google ve yapay zeka araçları da bunları okur.',alanlar:[k('sorular_goster','Bu bölümü göster'),y('sorular_baslik','Başlık'),{a:'sorular',e:'Sorular',t:'liste',l:SORU}]},
 {d:'anasayfa',h:'Teklif çağrısı',n:'Sayfaların altındaki turuncu bölüm.',alanlar:[y('cagri_baslik','Başlık'),y('cagri_metin','Açıklama')]}]},
{id:'kurumsal',ad:'Kurumsal',not:'Firma yazısı ve geçmişi',k:[
 {d:'kurumsal',h:'Firma yazısı',alanlar:[{...u('metin','Yazı','Yeni paragraf için bir satır boş bırakın.'),s:12},f('foto','Fotoğraf')]},
 {d:'kurumsal',h:'Firma geçmişi',alanlar:[y('gecmis_baslik','Başlık'),{a:'gecmis',e:'Dönemler',t:'liste',l:{baslik:'yil',ekle:'Dönem ekle',yeni:{yil:'',metin:''},alanlar:[y('yil','Yıl veya dönem','',1),u('metin','Yazı')]}}]}]},
{id:'referanslar',ad:'Referanslar ve belgeler',not:'Firma logoları ve ISO belgeleri',k:[
 {d:'referanslar',h:'Referans firmalar',l:{baslik:'ad',ekle:'Firma ekle',yeni:{ad:'',foto:''},alanlar:[f('foto','Logo','Beyaz ya da şeffaf zeminli logo en iyi görünür.'),y('ad','Firma adı','',1)]}},
 {d:'belgeler',h:'Belgeler',l:{baslik:'ad',ekle:'Belge ekle',yeni:{ad:'',metin:'',foto:''},alanlar:[y('ad','Belge adı','',1),y('metin','Açıklama'),f('foto','Belge görseli','İsteğe bağlı.')]}}]},
{id:'iletisim',ad:'İletişim bilgileri',not:'Telefon, WhatsApp, e-posta, adres, sosyal medya',k:[
 {d:'genel',h:'Telefon ve WhatsApp',alanlar:[{a:'telefonlar',e:'Telefonlar',n:'Her satıra bir numara yazın. İlk numara öne çıkar.',t:'satir'},k('whatsapp_goster','WhatsApp düğmesini göster'),y('whatsapp','WhatsApp numarası'),y('whatsapp_mesaj','Hazır mesaj','Müşteri WhatsApp’ı açınca yazılı gelir.')]},
 {d:'genel',h:'E-posta ve adres',alanlar:[y('eposta','E-posta','',1),y('eposta_satinalma','Satın alma e-postası'),{...u('adres','Adres'),s:3},y('harita','Yol tarifi bağlantısı','Google Haritalar’da Paylaş ile aldığınız bağlantı.'),y('harita_gomme','Sayfa içi harita','Google Haritalar’da Paylaş > Harita yerleştir bölümündeki kodu yapıştırın. Boşsa harita görünmez.')]},
 {d:'genel',h:'Sosyal medya',n:'Boş bıraktıklarınız sitede görünmez.',alanlar:[y('instagram','Instagram bağlantısı'),y('linkedin','LinkedIn bağlantısı'),y('facebook','Facebook bağlantısı')]}]},
{id:'teklif',ad:'Teklif formu',not:'Taleplerin geleceği e-posta ve form seçenekleri',k:[
 {d:'teklif',h:'Taleplerin geleceği e-posta',ozel:'deneme',alanlar:[y('eposta','E-posta adresi','',1)]},
 {d:'teklif',h:'Form seçenekleri',alanlar:[{a:'malzemeler',e:'Malzemeler',n:'Her satıra bir seçenek yazın.',t:'satir'},{a:'terminler',e:'Süre seçenekleri',n:'Her satıra bir seçenek yazın.',t:'satir'},y('tesekkur_baslik','Teşekkür başlığı'),u('tesekkur_metin','Teşekkür yazısı'),u('bilgi','Formun altındaki bilgi notu')]}]},
{id:'sayfalar',ad:'Menü ve sayfa başlıkları',not:'Menüde ve sayfa tepelerinde yazanlar',k:[['kurumsal','Kurumsal'],['hizmetler','Hizmetler'],['projeler','Projeler'],['referanslar','Referanslar'],['iletisim','İletişim'],['teklif','Teklif']].map(([a,h])=>({d:'sayfalar',ic:a,h:h+' sayfası',alanlar:[y('menu','Menüdeki adı','',1),y('baslik','Sayfa başlığı','',1),y('giris','Başlığın altındaki yazı'),...ARAMA]}))},
{id:'gorunum',ad:'Firma adı ve renkler',not:'Logo yanındaki yazı, unvan, site renkleri',k:[
 {d:'genel',h:'Firma adı',alanlar:[y('firma','Firma adı','Ana sayfada büyük görünür.',1),y('logo_ust','Logo yanı, üst satır','',1),y('logo_alt','Logo yanı, alt satır'),y('unvan','Resmi unvan','Sayfaların altında görünür.')]},
 {d:'genel',h:'Google’da ana sayfa',alanlar:[y('arama_baslik','Google başlığı','Arama sonucunda firma adından sonra yazar. 40 harfi geçmesin.'),{...u('aciklama','Google açıklaması','Arama sonuçlarında çıkabilen kısa tanıtım. 150 harf idealdir.'),s:3},y('google_dogrulama','Google doğrulama kodu','Google Search Console’un verdiği HTML etiketini yapıştırın.')]},
 {d:'genel',h:'Renkler',ozel:'renk',alanlar:[{a:'renk_ana',e:'Ana renk',n:'Düğmeler ve renkli bölümler.',t:'renk'},{a:'renk_acik',e:'Vurgu rengi',n:'Çizgiler ve şeritler.',t:'renk'},{a:'renk_koyu',e:'Koyu renk',n:'Koyu zeminler.',t:'renk'}]}]}
];
const DOSYA=['genel','anasayfa','sayfalar','kurumsal','hizmetler','projeler','sektorler','referanslar','belgeler','teklif','yayin'];
const MARKA={renk_ana:'#c05410',renk_acik:'#d66c00',renk_koyu:'#333b38'};

/* ---------- küçük yardımcılar ---------- */
function h(ad,o,...c){const e=document.createElement(ad);for(const [a,v] of Object.entries(o||{})){if(v==null||v===false)continue;if(a.startsWith('on'))e.addEventListener(a.slice(2),v);else if(a==='class')e.className=v;else if(a in e&&!a.startsWith('aria')&&a!=='list')e[a]=v;else e.setAttribute(a,v)}e.append(...c.flat().filter(x=>x!=null&&x!==false));return e}
const kopya=o=>JSON.parse(JSON.stringify(o)),yaz=o=>JSON.stringify(o,null,2)+'\n';
const slug=s=>s.toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,50);
const coz=b=>new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g,'')),c=>c.charCodeAt(0)));
let bz;function bildir(m,ad,is){clearTimeout(bz);const d=h('div',{},h('span',{},m),ad&&h('button',{type:'button',onclick(){$('#bildirim').textContent='';is()}},ad));$('#bildirim').replaceChildren(d);bz=setTimeout(()=>d.remove(),ad?9000:5000)}
function telBicim(t){let r=t.replace(/\D/g,'');if(!r)return '';if(r.startsWith('0090'))r=r.slice(4);else if(r.startsWith('90')&&r.length===12)r=r.slice(2);r=r.replace(/^0/,'');return r.length===10?'0'+r.slice(0,3)+' '+r.slice(3,6)+' '+r.slice(6,8)+' '+r.slice(8):null}
function parlak(x){const c=[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]}
const okunur=x=>1.05/(parlak(x)+.05)>=4.5;

/* ---------- taslak (yayınlanmamış değişiklikler bu cihazda saklanır) ---------- */
function vt(){return new Promise((t,r)=>{const i=indexedDB.open('keskiner-panel',1);i.onupgradeneeded=()=>i.result.createObjectStore('t');i.onsuccess=()=>t(i.result);i.onerror=()=>r(i.error)})}
async function taslak(is,v){try{const d=await vt();return await new Promise((t,r)=>{const x=d.transaction('t',is==='oku'?'readonly':'readwrite').objectStore('t'),i=is==='oku'?x.get('a'):is==='sil'?x.delete('a'):x.put(v,'a');i.onsuccess=()=>t(i.result);i.onerror=()=>r(i.error)})}catch{return null}}
let tz;const degisen=()=>DOSYA.filter(d=>d!=='yayin'&&yaz(V[d])!==ILK[d]);
const adlar=l=>[...new Set(B.filter(b=>b.k.some(x=>l.includes(x.d)&&bolumDegisti(x))).map(b=>b.ad))];
function bolumDegisti(x){const eski=JSON.parse(ILK[x.d]),yeni=V[x.d];if(x.l)return true;const a=x.ic?eski[x.ic]:eski,b=x.ic?yeni[x.ic]:yeni;return x.alanlar.some(q=>JSON.stringify(a[q.a])!==JSON.stringify(b[q.a]))}
function degisti(){const l=degisen();$('#cubuk').hidden=!l.length;if(l.length)$('#cubuk-m').textContent='Yayınlanmadı: '+adlar(l).join(', ');
 clearTimeout(tz);tz=setTimeout(()=>l.length?taslak('yaz',{V:kopya(V),SHA,YENI}):taslak('sil'),400)}

/* ---------- GitHub ---------- */
async function api(yol,govde,m){const r=await fetch(API+yol,{method:m||(govde?'POST':'GET'),cache:'no-store',headers:{Authorization:'Bearer '+anahtar,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},body:govde&&JSON.stringify(govde)});
 if(!r.ok){const e=new Error('GitHub '+r.status);e.durum=r.status;throw e}return r.json()}
async function agacOku(c){const k=await api('/git/commits/'+c),a=await api('/git/trees/'+k.tree.sha+'?recursive=1');return {commit:c,tree:k.tree.sha,liste:a.tree.filter(x=>x.type==='blob')}}
async function sonHal(){return agacOku((await api('/git/ref/heads/'+dal)).object.sha)}
async function veriOku(a){const s={},o={};await Promise.all(DOSYA.map(async d=>{const x=a.liste.find(q=>q.path===`_data/${d}.json`);if(!x)return;s[d]=x.sha;o[d]=JSON.parse(coz((await api('/git/blobs/'+x.sha)).content))}));return {s,o}}
async function yukle(){const a=await sonHal(),r=await veriOku(a);for(const d of DOSYA)if(!r.o[d])throw new Error('Eksik dosya: '+d);AGAC=a.liste;V=r.o;SHA=r.s;ILK=Object.fromEntries(DOSYA.map(d=>[d,yaz(V[d])]));YENI={}}
function hataYazi(e){return e.durum===401?'GitHub anahtarının süresi dolmuş. Çıkış yapıp yeniden girin, panel yenisini isteyecek.':e.durum===403?'Anahtarın yazma izni yok ya da GitHub kısa süreliğine sınırladı. Birkaç dakika sonra tekrar deneyin.':e.durum===404?'Anahtar bu siteye erişemiyor.':e.durum?'GitHub yanıt vermedi ('+e.durum+'). Biraz sonra tekrar deneyin.':'İnternet bağlantınızı kontrol edip tekrar deneyin.'}

/* ---------- giriş ---------- */
/* GitHub anahtarı yalnızca bu cihazda, kullanıcı adı ve şifreyle kilitli durur. Kullanıcı adı, şifre ve anahtar siteye ya da depoya yazılmaz. */
const onalti=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join(''),ikili=s=>Uint8Array.from(s.match(/../g),x=>parseInt(x,16));
let davet=null;
async function turet(ad,sifre,tuz){const m=await crypto.subtle.importKey('raw',new TextEncoder().encode(JSON.stringify([ad.trim().toLowerCase(),sifre])),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:tuz,iterations:600000},m,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
function kasa(){try{return JSON.parse(localStorage.getItem(KASA))}catch{return null}}
async function paketle(ad,sifre){const tuz=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),v=await crypto.subtle.encrypt({name:'AES-GCM',iv},await turet(ad,sifre,tuz),new TextEncoder().encode(anahtar));return {ad:ad.trim(),tuz:onalti(tuz),iv:onalti(iv),veri:onalti(v)}}
async function kilitle(ad,sifre){localStorage.setItem(KASA,JSON.stringify(await paketle(ad,sifre)));localStorage.removeItem(YER);oturum()}
/* Giriş linki: kilitli paket adresin # sonrasında taşınır, bu bölüm hiçbir sunucuya gönderilmez */
function davetOku(){if(!location.hash.startsWith('#davet='))return;const m=location.hash.match(/^#davet=((?:[0-9a-f]{2})+)\.([0-9a-f]{32})\.([0-9a-f]{24})\.((?:[0-9a-f]{2})+)\.k$/);history.replaceState(null,'',location.pathname);
 if(!m)return 'Giriş linki eksik kopyalanmış. Linkin tamamını yeniden isteyin.';
 davet={ad:new TextDecoder().decode(ikili(m[1])),tuz:m[2],iv:m[3],veri:m[4]};if(!kasa())try{localStorage.setItem(KASA,JSON.stringify(davet))}catch{}}
async function davetYap(ad,sifre){const p=await paketle(ad,sifre);return location.origin+location.pathname+'#davet='+[onalti(new TextEncoder().encode(p.ad)),p.tuz,p.iv,p.veri,'k'].join('.')}
async function kilidiAc(k,ad,sifre){return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ikili(k.iv)},await turet(ad,sifre,ikili(k.tuz)),ikili(k.veri)))}
function oturum(){try{sessionStorage.setItem(YER,anahtar)}catch{}}
function oturumSil(){anahtar='';try{sessionStorage.removeItem(YER);localStorage.removeItem(YER)}catch{}}
const giris=(id,tur,tamam,deger)=>h('input',{type:tur,id,autocomplete:tamam,value:deger||'',required:true,autocapitalize:'none',spellcheck:false});
const satir=(et,g,not)=>h('div',{class:'alan'},h('label',{for:g.id},et),g,not&&h('p',{class:'not'},not));
function uyariKutusu(hata){const m=h('div',{role:'alert'});m.de=x=>m.replaceChildren(h('div',{class:'uyari kotu'},h('p',{},x)));if(hata)m.de(hata);return m}
const KISA='Şifre en az 5 karakter olsun.';
function girisEkrani(hata){const k=davet||kasa();if(!k)return kurulum(hata);$('#ust-sag').hidden=true;$('#cubuk').hidden=true;
 const a=giris('kullanici','text','username',k.ad),s=giris('sifre','password','current-password'),m=uyariKutusu(hata),b=h('button',{class:'btn',type:'submit'},'Giriş yap');
 ANA.replaceChildren(h('h1',{},'Giriş'),
  h('form',{class:'kutu',async onsubmit(e){e.preventDefault();b.disabled=true;b.textContent='Kontrol ediliyor…';
   try{anahtar=await kilidiAc(k,a.value,s.value)}catch{anahtar=''}
   if(!anahtar){m.de('Kullanıcı adı ya da şifre yanlış.');s.value='';s.focus()}
   else try{await dene();try{localStorage.setItem(KASA,JSON.stringify(k));localStorage.removeItem(YER)}catch{}davet=null;oturum();await basla();return}
    catch(x){oturumSil();if(x.durum===401||x.durum===403||x.durum===404){davet=null;return kurulum('GitHub anahtarınızın süresi dolmuş ya da izni kaldırılmış. Yeni bir giriş linki açın ya da yeni anahtar yapıştırın.',a.value,s.value)}m.de(hataYazi(x))}
   b.disabled=false;b.textContent='Giriş yap'}},satir('Kullanıcı adı',a),satir('Şifre',s),b,m),
  h('p',{class:'alt'},h('button',{type:'button',class:'sade',onclick(){if(!confirm('Bu cihazdaki giriş bilgisi silinsin mi? Yeniden girmek için giriş linki ya da GitHub anahtarı gerekir. Siteniz değişmez.'))return;davet=null;try{localStorage.removeItem(KASA)}catch{}kurulum()}},'Şifremi unuttum')))}
function kurulum(hata,ad0,sifre0){$('#ust-sag').hidden=true;$('#cubuk').hidden=true;
 const [sahip,ad]=DEPO.split('/'),link='https://github.com/settings/personal-access-tokens/new?'+new URLSearchParams({name:'Keskiner yonetim paneli',description:'Web sitesi yonetim paneli',target_name:sahip,expires_in:'365',contents:'write'}),k=kasa();
 const g=giris('anahtar','password','off'),a=giris('kullanici','text','username',ad0||(k?k.ad:'admin')),s=giris('sifre','text','new-password',sifre0||(k?'':'admin')),m=uyariKutusu(hata),b=h('button',{class:'btn',type:'submit'},'Kaydet ve gir');
 ANA.replaceChildren(h('h1',{},'Bu cihazı tanıtın'),h('p',{},'Her cihazda bir kez yapılır. Sonraki girişlerde yalnızca kullanıcı adı ve şifre sorulur. Size giriş linki gönderildiyse bu sayfaya gerek yok, linki açın.'),
  h('form',{class:'kutu',async onsubmit(e){e.preventDefault();if(s.value.length<5)return m.de(KISA);anahtar=g.value.trim();if(!anahtar)return;b.disabled=true;b.textContent='Kontrol ediliyor…';
   try{await dene();try{await kilitle(a.value,s.value)}catch{oturum()}await basla();return}
   catch(x){oturumSil();m.de(x.durum===401?'Bu anahtar geçersiz. Kopyalarken eksik kalmış olabilir.':x.durum===403||x.durum===404?'Anahtarın bu siteye izni yok. Aşağıdaki 3. adımda "'+ad+'" deposunu seçip yeni anahtar oluşturun.':hataYazi(x))}
   b.disabled=false;b.textContent='Kaydet ve gir'}},
   satir('GitHub anahtarı',g,'github_pat_ ile başlayan kod. Nasıl alınacağı aşağıda yazıyor.'),satir('Kullanıcı adı',a),satir('Şifre',s,'İkisini de istediğiniz gibi değiştirebilirsiniz.'),b,m),
  h('section',{class:'kutu'},h('h2',{},'GitHub anahtarı nasıl alınır?'),h('p',{class:'acikla'},'Siteyi değiştirme yetkisi verir, kimseyle paylaşmayın.'),
   h('ol',{class:'adim'},h('li',{},'GitHub’ın anahtar sayfasını açın. Alanlar hazır dolu gelir.',h('br'),h('a',{class:'btn',href:link,target:'_blank',rel:'noopener'},'Anahtar sayfasını aç')),
    h('li',{},h('b',{},'Expiration'),' (Son kullanma) bölümündeki tarihe bakın. Daha uzun süre için ',h('b',{},'Custom'),' (Özel) seçip bir yıl sonrasını işaretleyin.'),
    h('li',{},h('b',{},'Repository access'),' (Depo erişimi) bölümünde ',h('b',{},'Only select repositories'),' seçeneğini işaretleyin, listeden ',h('b',{},ad),' deposunu seçin.'),
    h('li',{},'En alttaki yeşil ',h('b',{},'Generate token'),' (Belirteç oluştur) düğmesine basıp onaylayın.'),
    h('li',{},'Çıkan ',h('b',{},'github_pat_'),' ile başlayan kodu hemen kopyalayıp yukarıya yapıştırın. GitHub bu kodu yalnızca bir kez gösterir.')),
   h('p',{},'Kodu kopyalayamadıysanız GitHub’da anahtarınızı açıp ',h('b',{},'Regenerate token'),' (Belirteci yeniden oluştur) düğmesine basın, yeni kod çıkar.')))}
function girisBilgileri(){const k=kasa(),a=giris('kullanici','text','username',k?k.ad:'admin'),s=giris('sifre','text','new-password'),m=uyariKutusu(),b=h('button',{class:'btn',type:'submit'},'Kaydet');
 const a2=giris('davet-ad','text','off','admin'),s2=giris('davet-sifre','text','off','admin'),m2=uyariKutusu(),b2=h('button',{class:'btn',type:'submit'},'Giriş linki oluştur'),son=h('div',{role:'status'});
 ANA.replaceChildren(h('a',{class:'geri',href:'#'},'← Panele dön'),h('h1',{},'Giriş ve erişim'),
  h('form',{class:'kutu',async onsubmit(e){e.preventDefault();if(s.value.length<5)return m.de(KISA);b.disabled=true;
   try{await kilitle(a.value,s.value);m.replaceChildren();s.value='';bildir('Yeni giriş bilgileriniz kaydedildi.')}catch{m.de('Kaydedilemedi. Tarayıcınız bu sitede kayıt tutmaya izin vermiyor.')}b.disabled=false}},
   h('h2',{},'Kullanıcı adınızı ve şifrenizi değiştirin'),h('p',{class:'acikla'},'Yalnızca bu cihazdaki giriş değişir.'),satir('Kullanıcı adı',a),satir('Yeni şifre',s),b,m),
  h('form',{class:'kutu',async onsubmit(e){e.preventDefault();if(s2.value.length<5)return m2.de(KISA);b2.disabled=true;
   try{const l=await davetYap(a2.value,s2.value),g=h('input',{type:'text',id:'davet-link',value:l,readOnly:true,onfocus(){this.select()}});m2.replaceChildren();
    son.replaceChildren(h('div',{class:'davet'},satir('Giriş linki',g,'Bu linki, kullanıcı adını ve şifreyi ona gönderin. Aynı linki telefonunda ve bilgisayarında açabilir.'),
     h('button',{type:'button',class:'sade',async onclick(){try{await navigator.clipboard.writeText(l);bildir('Link kopyalandı.')}catch{g.focus();bildir('Linki elle kopyalayın.')}}},'Linki kopyala'),
     navigator.share&&h('button',{type:'button',class:'sade',onclick(){navigator.share({url:l}).catch(()=>{})}},'Paylaş')))}
   catch{m2.de('Link oluşturulamadı. Sayfayı yenileyip tekrar deneyin.')}b2.disabled=false}},
   h('h2',{},'Başka birine panel erişimi verin'),h('p',{class:'acikla'},'Linki açan kişi bu bilgilerle girer, GitHub hesabı gerekmez. Şifresini sonra kendisi değiştirebilir.'),satir('Kullanıcı adı',a2),satir('Şifre',s2),b2,m2,son,
   h('p',{class:'alt'},'Linki alan kişi siteyi değiştirebilir, yalnızca güvendiğiniz kişiye gönderin. Erişimi kapatmak için GitHub’daki anahtarı silin.')))}
/* Yazma izni, siteyi değiştirmeyen boş bir nesneyle sınanır */
async function dene(){const r=await api('');dal=r.default_branch;await api('/git/blobs',{content:'panel',encoding:'utf-8'})}
async function basla(){ANA.replaceChildren(h('p',{class:'bekle'},'Yükleniyor…'));await yukle();$('#ust-sag').hidden=false;
 const t=await taslak('oku');if(t&&t.V&&DOSYA.every(d=>t.V[d])){const y0=t.V.yayin;V=t.V;V.yayin=JSON.parse(ILK.yayin);if(degisen().length){SHA=t.SHA;YENI=t.YENI||{};for(const p in YENI)YENI[p].url=URL.createObjectURL(YENI[p].blob);bildir('Yayınlanmamış değişiklikleriniz geri yüklendi.')}}
 degisti();ciz()}
$('#cikis').addEventListener('click',()=>{if(degisen().length&&!confirm('Yayınlanmamış değişiklikler bu cihazda saklanır. Çıkılsın mı?'))return;oturumSil();location.hash='';girisEkrani()});

/* ---------- ekranlar ---------- */
function ciz(){if(!anahtar)return;const id=location.hash.slice(1),b=B.find(x=>x.id===id);
 if(id==='gecmis')return gecmis();if(id==='giris')return girisBilgileri();
 if(!b){ANA.replaceChildren(h('h1',{},'Neyi değiştirmek istersiniz?'),h('nav',{class:'karolar'},B.map(x=>h('a',{href:'#'+x.id},h('b',{},x.ad),h('span',{},x.not))),h('a',{href:'#gecmis'},h('b',{},'Geçmiş'),h('span',{},'Eski bir hale geri dönün')),h('a',{href:'#giris'},h('b',{},'Giriş ve erişim'),h('span',{},'Şifre değiştirin, başka birine giriş verin'))),
  h('section',{class:'uyari'},h('p',{},'Değişiklikler siz ',h('b',{},'Yayınla'),' düğmesine basana kadar sitede görünmez.')));return}
 ANA.replaceChildren(h('a',{class:'geri',href:'#'},'← Panele dön'),h('h1',{},b.ad),...b.k.map(kutu))}
function kutu(x){const o=x.ic?V[x.d][x.ic]:V[x.d],s=h('section',{class:'kutu'},h('h2',{},x.h),h('p',{class:'acikla'},x.n||''));if(!x.n)s.lastChild.remove(),s.firstChild.style.marginBottom='16px';
 if(x.l)s.append(liste(o,x.l));else s.append(...x.alanlar.map(a=>alan(o,a)));
 if(x.ozel==='renk')renkEk(s,o);if(x.ozel==='deneme')denemeEk(s,o);return s}
let sn=0;
function alan(o,a){const id='a'+(++sn),not=a.n&&h('p',{class:'not',id:id+'n'},a.n),et=h('label',{for:id},a.e),ds=a.n?id+'n':null;
 const set=v=>{o[a.a]=v;degisti()};
 if(a.t==='yazi')return h('div',{class:'alan'},et,h('input',{type:'text',id,value:o[a.a]||'','aria-describedby':ds,oninput(){set(this.value)}}),not);
 if(a.t==='uzun'||a.t==='satir'){const l=a.t==='satir',v=l?(o[a.a]||[]).join('\n'):o[a.a]||'';return h('div',{class:'alan'},et,h('textarea',{id,rows:a.s||(l?Math.max(3,(o[a.a]||[]).length+1):4),value:v,'aria-describedby':ds,oninput(){set(l?this.value.split('\n').map(s=>s.trim()).filter(Boolean):this.value)}}),not)}
 if(a.t==='ac')return h('div',{class:'alan'},h('label',{class:'anahtar'},h('input',{type:'checkbox',checked:!!o[a.a],'aria-describedby':ds,onchange(){set(this.checked)}}),a.e),not);
 if(a.t==='sec'){const s=h('select',{id,onchange(){set(this.value)}},h('option',{value:''},'Seçin'),V.sektorler.map(q=>h('option',{value:q.id},q.ad||'(adsız)')));s.value=V.sektorler.some(q=>q.id===o[a.a])?o[a.a]:'';return h('div',{class:'alan'},et,s,not)}
 if(a.t==='renk')return h('div',{class:'alan'},et,h('div',{class:'renk'},h('input',{type:'color',id,value:o[a.a],oninput(){set(this.value);this.dispatchEvent(new Event('renk',{bubbles:true}))}}),not));
 if(a.t==='foto'){const w=h('div',{class:'alan'});const c=()=>w.replaceChildren(h('span',{class:'et'},a.e),h('div',{class:'foto'},o[a.a]?gorsel(o[a.a]):h('span',{class:'bos'},'Fotoğraf yok'),h('div',{class:'is'},
   h('button',{type:'button',class:'sade',onclick:()=>sec(p=>{set(p);c();w.dispatchEvent(new Event('foto',{bubbles:true}))})},o[a.a]?'Değiştir':'Fotoğraf seç'),o[a.a]&&h('button',{type:'button',class:'sade sil',onclick(){const e=o[a.a];set('');c();const z=()=>w.dispatchEvent(new Event('foto',{bubbles:true}));z();bildir('Fotoğraf kaldırıldı.','Geri al',()=>{set(e);c();z()})}},'Kaldır'))),not||'');c();return w}
 if(a.t==='liste')return h('div',{class:'alan'},h('span',{class:'et'},a.e),not,liste(o[a.a]=o[a.a]||[],a.l))}
function gorsel(p){const i=h('img',{alt:'',loading:'lazy'});if(YENI[p])i.src=YENI[p].url;else{i.addEventListener('error',()=>{i.src='https://raw.githubusercontent.com/'+DEPO+'/'+dal+'/'+p},{once:true});i.src='../'+p}return i}
function liste(d,l){const w=h('div'),adi=o=>(typeof l.baslik==='function'?l.baslik(o):o[l.baslik])||'(adsız)',fo=l.alanlar.find(a=>a.t==='foto');
 function c(){w.replaceChildren(...(l.ust?[ekle()]:[]),...d.map((o,i)=>oge(o,i)),...(l.ust?[]:[ekle()]))}
 function ekle(){return h('button',{type:'button',class:'sade ekle',onclick(){const o=typeof l.yeni==='function'?l.yeni():kopya(l.yeni);l.ust?d.unshift(o):d.push(o);acik.add(o);degisti();c();const e=w.querySelectorAll(':scope>.oge')[l.ust?0:d.length-1];e.scrollIntoView({block:'start'});scrollBy(0,-80);const x=e.querySelector('.ic button,.ic input');if(x)x.focus({preventScroll:true})}},'+ '+l.ekle)}
 function tasi(o,i,j){const once=w.querySelectorAll(':scope>.oge')[i].getBoundingClientRect().top;d.splice(i,1);d.splice(j,0,o);degisti();c();const e=w.querySelectorAll(':scope>.oge')[j];scrollBy(0,e.getBoundingClientRect().top-once);const b=e.querySelector(':scope>.ic>.dugme button:not(:disabled)');if(b)b.focus({preventScroll:true})}
 function oge(o,i){const a=acik.has(o),t=h('b',{},adi(o)),kr=h('i'),kc=()=>kr.replaceChildren(...(o[fo.a]?[gorsel(o[fo.a])]:[]));if(fo)kc();const e=h('div',{class:'oge'},h('button',{type:'button','aria-expanded':String(a),onclick(){acik.has(o)?acik.delete(o):acik.add(o);c()}},fo&&kr,t));
  if(a){const ic=h('div',{class:'ic',oninput(){t.textContent=adi(o)},onfoto(){kc()}},l.alanlar.map(q=>alan(o,q)),h('div',{class:'dugme'},h('button',{type:'button',class:'sade',disabled:!i,onclick:()=>tasi(o,i,i-1)},'Yukarı taşı'),h('button',{type:'button',class:'sade',disabled:i===d.length-1,onclick:()=>tasi(o,i,i+1)},'Aşağı taşı'),h('button',{type:'button',class:'sade sil',onclick(){d.splice(i,1);degisti();c();bildir('“'+adi(o)+'” silindi.','Geri al',()=>{d.splice(i,0,o);degisti();c()})}},'Sil')));e.append(ic)}
  return e}
 c();return w}
function renkEk(s,o){const p=h('div',{class:'onizle','aria-hidden':'true'},h('span',{},'Ana renk'),h('span',{},'Vurgu'),h('span',{},'Koyu')),n=h('div'),c=()=>{['renk_ana','renk_acik','renk_koyu'].forEach((a,i)=>{p.children[i].style.background=o[a]});n.replaceChildren(...(okunur(o.renk_ana)&&okunur(o.renk_koyu)?[]:[h('div',{class:'uyari'},h('p',{},'Bu renk çok açık: üzerindeki beyaz yazılar zor okunur. Ana ve koyu renk için daha koyu bir ton seçin.'))]))};c();
 s.addEventListener('renk',c);s.append(p,n,h('button',{type:'button',class:'sade ekle',onclick(){Object.assign(o,MARKA);degisti();ciz()}},'Marka renklerine dön'))}
function denemeEk(s,o){const m=h('div',{role:'status'}),b=h('button',{type:'button',class:'sade',async onclick(){const e=o.eposta.trim();b.disabled=true;b.textContent='Gönderiliyor…';let c='kotu',y1='Deneme mesajı gönderilemedi. Biraz sonra tekrar deneyin.';
  try{const r=await fetch('https://formsubmit.co/ajax/'+encodeURIComponent(e),{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({_subject:'Teklif formu denemesi',_template:'table',_captcha:'false',Mesaj:'Bu mesaj yönetim panelinden gönderilen bir denemedir.'})}),j=await r.json();
   if(String(j.success)==='true'){c='iyi';y1=e+' adresine deneme mesajı gönderildi. Birkaç dakika içinde gelmezse istenmeyen (spam) klasörüne bakın.'}else if(/activat/i.test(j.message||'')){c='';y1=e+' adresine FormSubmit’ten bir onay e-postası gitti. O e-postadaki “Activate Form” düğmesine bir kez basın, sonra burada tekrar deneyin.'}else if(j.message)y1+=' (FormSubmit: '+j.message+')'}catch{}
  m.replaceChildren(h('div',{class:'uyari '+c},h('p',{},y1)));b.disabled=false;b.textContent='Deneme mesajı gönder'}},'Deneme mesajı gönder');
 s.append(h('p',{class:'not'},'İlk mesajda FormSubmit bu adrese bir onay e-postası yollar. Onaylamadan talepler gelmez.'),b,m)}

/* ---------- fotoğraf ---------- */
function sec(bitti){const i=h('input',{type:'file',accept:'image/*',async onchange(){const d=i.files[0];if(!d)return;bildir('Fotoğraf hazırlanıyor…');try{bitti(await kucult(d));bildir('Fotoğraf eklendi. Sitede görünmesi için Yayınla’ya basın.')}catch{bildir('Bu dosya açılamadı. JPG veya PNG bir fotoğraf seçin.')}}});i.click()}
async function kucult(d){const url=URL.createObjectURL(d),im=new Image();im.src=url;await im.decode();const o=Math.min(1,1600/Math.max(im.naturalWidth||1600,im.naturalHeight||1600)),c=document.createElement('canvas');c.width=Math.max(1,Math.round((im.naturalWidth||1600)*o));c.height=Math.max(1,Math.round((im.naturalHeight||1600)*o));const x=c.getContext('2d');x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);
 const px=x.getImageData(0,0,c.width,c.height).data;let sef=false;for(let i=3;i<px.length;i+=4*37)if(px[i]<250){sef=true;break}
 const b=(t,q)=>new Promise(r=>c.toBlob(r,t,q));let s=await b('image/webp',.84);if(!s||s.type!=='image/webp')s=await b(sef?'image/png':'image/jpeg',.84);if(!s)throw 0;
 const p='img/yukleme/'+(slug(d.name.replace(/\.[^.]+$/,''))||'foto')+'-'+Date.now().toString(36)+'.'+s.type.split('/')[1].replace('jpeg','jpg');YENI[p]={blob:s,url:URL.createObjectURL(s)};return p}
const b64=b=>new Promise((t,r)=>{const o=new FileReader();o.onload=()=>t(o.result.split(',')[1]);o.onerror=r;o.readAsDataURL(b)});

/* ---------- kontrol ve yayın ---------- */
function duzelt(){const g=V.genel,h0=[];
 const gd=(g.google_dogrulama||'').trim();g.google_dogrulama=(gd.match(/content=["']([^"']+)/)||[0,gd])[1];
 g.telefonlar=g.telefonlar.map(t=>{const r=telBicim(t);if(!r)h0.push('İletişim bilgileri: “'+t+'” geçerli bir telefon değil.');return r||t});if(!g.telefonlar.length)h0.push('İletişim bilgileri: en az bir telefon yazın.');
 if(g.whatsapp.trim()){const r=telBicim(g.whatsapp);if(r)g.whatsapp=r;else h0.push('İletişim bilgileri: WhatsApp numarası geçerli değil.')}
 const ep=(v,a,z)=>{v=v.trim();if(!v&&!z)return v;if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))h0.push(a+' geçerli değil.');return v};
 g.eposta=ep(g.eposta,'İletişim bilgileri: e-posta',1);g.eposta_satinalma=ep(g.eposta_satinalma,'İletişim bilgileri: satın alma e-postası');V.teklif.eposta=ep(V.teklif.eposta,'Teklif formu: e-posta adresi',1);
 const m=g.harita_gomme.trim();if(m){const s=(m.match(/src=["']([^"']+)/)||[0,m])[1].replace(/&amp;/g,'&');if(s.startsWith('https://www.google.com/maps/embed'))g.harita_gomme=s;else h0.push('İletişim bilgileri: sayfa içi harita kodu Google Haritalar’dan alınmış olmalı.')}else g.harita_gomme='';
 for(const [a,e] of [['harita','yol tarifi'],['instagram','Instagram'],['linkedin','LinkedIn'],['facebook','Facebook']]){g[a]=g[a].trim();if(g[a]&&!/^https?:\/\//i.test(g[a])&&/^[\w-]+(\.[\w-]+)+/.test(g[a]))g[a]='https://'+g[a];if(g[a]&&!/^https?:\/\/[^\s"<>]+$/i.test(g[a]))h0.push('İletişim bilgileri: '+e+' bağlantısı geçerli değil.')}
 for(const b of B)for(const x of b.k){const o=x.ic?V[x.d][x.ic]:V[x.d],bak=(o,al,yer)=>{for(const a of al){if(a.z&&!String(o[a.a]||'').trim())h0.push(yer+': “'+a.e+'” boş bırakılamaz.');if(a.t==='sec'&&o[a.a]&&!V.sektorler.some(s=>s.id===o[a.a]))h0.push(yer+': kategorisi silinmiş, yeni kategori seçin.');if(a.t==='liste')(o[a.a]||[]).forEach((q,i)=>bak(q,a.l.alanlar,yer+', '+a.e+' '+(i+1)))}};
  if(x.l)o.forEach((q,i)=>bak(q,x.l.alanlar,b.ad+', '+(q.ad||(i+1)+'. sıra')));else bak(o,x.alanlar,b.ad)}
 for(const s of V.hizmetler)if(!s.id&&s.ad.trim()){let t=slug(s.ad)||'hizmet',q=t,n=2;while(V.hizmetler.some(z=>z.id===q))q=t+'-'+n++;s.id=q}
 return [...new Set(h0)]}
async function yayinla(ustune){if(mesgul)return;const hs=duzelt();document.querySelectorAll('.yayin-durum').forEach(e=>e.remove());
 const de=(c,...i)=>{let e=$('.yayin-durum');if(!e){e=h('div',{role:'status'});ANA.prepend(e)}e.className='uyari yayin-durum '+c;e.replaceChildren(...i);e.scrollIntoView({block:'center'})};
 if(hs.length){degisti();return de('kotu',h('p',{},'Yayınlamadan önce düzeltin:'),h('ul',{},hs.slice(0,8).map(x=>h('li',{},x))))}
 const l=degisen();if(!l.length){degisti();return de('iyi',h('p',{},'Yayınlanacak değişiklik yok.'))}
 mesgul=true;const b=$('#yayinla');b.disabled=true;b.textContent='Kaydediliyor…';
 try{const a=await sonHal(),sh=Object.fromEntries(a.liste.map(x=>[x.path,x.sha]));
  if(!ustune&&l.some(d=>sh[`_data/${d}.json`]!==SHA[d])){de('kotu',h('p',{},'Siz düzenlerken aynı bölüm başka bir cihazdan değiştirilmiş. Sizinkini yayınlarsanız o değişiklik silinir.'),h('button',{type:'button',class:'sade',onclick:()=>yayinla(true)},'Benimkini yayınla'));return}
  const id=Date.now().toString(36),metin=yaz(V),t=[...l.map(d=>({path:`_data/${d}.json`,mode:'100644',type:'blob',content:yaz(V[d])})),{path:'_data/yayin.json',mode:'100644',type:'blob',content:yaz({id})}];
  for(const p in YENI)if(metin.includes(JSON.stringify(p)))t.push({path:p,mode:'100644',type:'blob',sha:(await api('/git/blobs',{content:await b64(YENI[p].blob),encoding:'base64'})).sha});
  if(l.includes('hizmetler')){const is=V.hizmetler.map(s=>`_hizmetler/${s.id}.html`);for(const s of V.hizmetler)if(!sh[`_hizmetler/${s.id}.html`])t.push({path:`_hizmetler/${s.id}.html`,mode:'100644',type:'blob',content:`---\nhizmet: ${s.id}\n---\n`});for(const p in sh)if(p.startsWith('_hizmetler/')&&!is.includes(p))t.push({path:p,mode:'100644',type:'blob',sha:null})}
  const ag=await api('/git/trees',{base_tree:a.tree,tree:t}),km=await api('/git/commits',{message:'Panel: '+adlar(l).join(', ')+' güncellendi',tree:ag.sha,parents:[a.commit]});
  await api('/git/refs/heads/'+dal,{sha:km.sha,force:false},'PATCH');
  const y1=await agacOku(km.sha),s2=Object.fromEntries(y1.liste.map(x=>[x.path,x.sha]));AGAC=y1.liste;V.yayin={id};for(const d of DOSYA)if(l.includes(d)||d==='yayin'){SHA[d]=s2[`_data/${d}.json`];ILK[d]=yaz(V[d])}
  clearTimeout(tz);await taslak('sil');degisti();ciz();de('',h('p',{},'Kaydedildi. Site güncelleniyor, genelde 1-2 dakika sürer.'));izle(id,de)}
 catch(e){de('kotu',h('p',{},'Yayınlanamadı. '+(e.durum===422||e.durum===409?'Aynı anda başka bir değişiklik kaydedildi, tekrar Yayınla’ya basın.':hataYazi(e))+' Değişiklikleriniz duruyor.'))}
 finally{mesgul=false;b.disabled=false;b.textContent='Yayınla'}}
async function izle(id,de){for(let i=0;i<50;i++){await new Promise(r=>setTimeout(r,6000));if(V.yayin.id!==id)return;try{const r=await fetch('../surum.json?t='+Date.now(),{cache:'no-store'});if(r.ok&&(await r.json()).id===id)return de('iyi',h('p',{},'Değişiklikleriniz sitede yayında. ',h('a',{href:'../?t='+Date.now(),target:'_blank',rel:'noopener'},'Siteyi aç')))}catch{}}
 de('',h('p',{},'Değişiklik kaydedildi ama site henüz güncellenmedi. Birkaç dakika sonra siteyi yenileyin.'))}
$('#yayinla').addEventListener('click',()=>yayinla());
$('#vazgec').addEventListener('click',async()=>{if(mesgul||!confirm('Yayınlanmamış değişiklikler silinsin mi?'))return;$('#vazgec').disabled=true;try{clearTimeout(tz);await yukle();await taslak('sil');degisti();ciz()}catch(e){bildir(hataYazi(e))}$('#vazgec').disabled=false});
async function gecmis(){ANA.replaceChildren(h('a',{class:'geri',href:'#'},'← Panele dön'),h('h1',{},'Geçmiş'),h('p',{},'Eski bir hali açın, bakın, uygunsa Yayınla’ya basın.'),h('p',{class:'bekle'},'Yükleniyor…'));
 try{const l=await api('/commits?sha='+encodeURIComponent(dal)+'&path=_data&per_page=30');if(location.hash!=='#gecmis')return;const t=new Intl.DateTimeFormat('tr',{dateStyle:'long',timeStyle:'short'});
  $('.bekle').replaceWith(h('section',{class:'kutu'},l.map((c,i)=>h('div',{class:'gec'},h('p',{},c.commit.message.split('\n')[0].replace(/^Panel: /,''),h('small',{},t.format(new Date(c.commit.committer.date)))),i?h('button',{type:'button',class:'sade',async onclick(){if(degisen().length&&!confirm('Yayınlanmamış değişiklikler silinsin mi?'))return;this.disabled=true;try{const r=await veriOku(await agacOku(c.sha));for(const d of DOSYA)if(d!=='yayin'&&r.o[d])V[d]=r.o[d];degisti();bildir(degisen().length?'Eski hal açıldı. Sitede görünmesi için Yayınla’ya basın.':'Bu hal şu ankiyle aynı.')}catch(e){bildir(hataYazi(e))}this.disabled=false}},'Bu hale dön'):h('span',{},'Şu anki hal')))))}
 catch(e){const b=$('.bekle');if(b)b.replaceWith(h('div',{class:'uyari kotu'},h('p',{},hataYazi(e))))}}
addEventListener('hashchange',()=>{if(location.hash.startsWith('#davet='))return location.reload();ciz();scrollTo(0,0)});
addEventListener('beforeunload',e=>{if(mesgul)e.preventDefault()});
(async()=>{const dh=davetOku();if(davet)return girisEkrani();
 try{anahtar=sessionStorage.getItem(YER)||localStorage.getItem(YER)||''}catch{}
 if(!anahtar)return girisEkrani(dh);
 try{dal=(await api('')).default_branch;
  /* Eski usul açık duran anahtarı kilitle */
  if(!kasa())try{await kilitle('admin','admin');setTimeout(()=>bildir('Bu cihazda girişiniz artık: admin / admin'),600)}catch{}
  await basla()}
 catch(e){if(e.durum===401){oturumSil();kurulum('GitHub anahtarınızın süresi dolmuş. Yeni bir anahtar yapıştırın.')}else ANA.replaceChildren(h('div',{class:'uyari kotu'},h('p',{},hataYazi(e)),h('button',{type:'button',class:'sade',onclick:()=>location.reload()},'Tekrar dene')))}})();
