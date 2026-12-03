/* SPICERA v3 — header state, live product search, Buy Now → payment, scroll animations */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
document.documentElement.classList.add('sp-js');

/* ---------- Header: transparent over hero, solid after scroll ---------- */
var header=$('.sp-zoff-header');
function setHeader(){
  if(!header)return;
  var scrolled=window.scrollY>24;
  var noHero=document.body.classList.contains('sp-no-hero');
  var menuOpen=!!$('.sp-zoff-mobile.open');
  header.classList.toggle('is-scrolled',scrolled);
  header.classList.toggle('is-solid',scrolled||noHero||menuOpen);
  document.documentElement.style.setProperty('--sp-head-h',header.offsetHeight+'px');
}
window.addEventListener('scroll',setHeader,{passive:true});
window.addEventListener('resize',setHeader);
document.addEventListener('click',function(e){if(e.target.closest('.sp-zoff-mobile-toggle')||e.target.closest('.sp-zoff-mobile a'))setTimeout(setHeader,30)});
setHeader();setTimeout(setHeader,350);

/* ---------- Product search ---------- */
var PRODUCTS=(window.SPICERA_PRODUCTS||[]).slice();
var GROUPS=[['haldi','turmeric'],['mirch','mirchi','chilli','chili'],['jeera','zeera','cumin'],['elaichi','cardamom'],['laung','clove','cloves'],['saunf','fennel'],['methi','fenugreek','kasoori','kasuri'],['rai','sarson','mustard'],['dalchini','cinnamon','cassia'],['adrak','sonth','saunth','ginger'],['til','sesame'],['imli','tamarind'],['javitri','mace'],['jaiphal','jaifal','nutmeg'],['tejpatta','tej','patta','bay'],['khaskhas','poppy'],['chakra','phool','anise'],['kalonji','nigella'],['ajwain','carom'],['masala','garam','biryani'],['kali','black'],['lal','red'],['safed','white']];
function norm(s){return String(s||'').toLowerCase().replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim()}
function syns(t){var out=[t];GROUPS.forEach(function(g){var hit=g.indexOf(t)>-1||(t.length>=2&&g.some(function(w){return w.indexOf(t)===0}));if(hit)g.forEach(function(w){if(out.indexOf(w)<0)out.push(w)})});return out}
var KW={'turmeric-whole':'haldi powder turmeric powder','red-chilli-stemless':'red chilli powder mirchi lal mirch','garam-masala-whole':'garam masala powder','shahi-biryani-masala-whole':'biryani masala','jeera':'jeera cumin zeera','green-cardamom':'elaichi hari elaichi','laung':'laung clove','big-fennel':'saunf fennel'};
function haystack(p){return norm(p.title+' '+p.slug.replace(/-/g,' ')+' '+(KW[p.slug]||''))}
function search(q){
  q=norm(q);if(!q)return[];
  var toks=q.split(' ').filter(Boolean);
  return PRODUCTS.filter(function(p){var h=haystack(p);return toks.every(function(t){return syns(t).some(function(s){return h.indexOf(s)>-1})})})
    .sort(function(a,b){var ai=haystack(a).indexOf(toks[0]),bi=haystack(b).indexOf(toks[0]);return (ai<0?99:ai)-(bi<0?99:bi)});
}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function short(t){return t.length>58?t.slice(0,56).replace(/[\s:,\-–|(]+$/,'')+'…':t}
function money(n){return '₹'+Number(n).toLocaleString('en-IN')}

function initSearch(form){
  var input=$('input',form);if(!input)return;
  input.setAttribute('autocomplete','off');
  var base=new URL(form.getAttribute('action')||'./shop-all.html',document.baseURI); // .../pages/shop-all.html
  var root=new URL('../',base);
  var pop=document.createElement('div');pop.className='sp-search-pop';pop.setAttribute('role','listbox');form.appendChild(pop);
  var results=[],active=-1;
  function urlFor(p){return new URL(p.slug+'.html',base).href}
  function allUrl(q){return base.href+'?q='+encodeURIComponent(q)}
  function render(){
    var q=input.value.trim();
    if(!q){pop.classList.remove('is-open');return}
    results=search(q);active=-1;
    if(!results.length){pop.innerHTML='<div class="sp-search-empty">No product found for “'+esc(q)+'”. Try “jeera”, “haldi”, “elaichi”…</div>';pop.classList.add('is-open');return}
    pop.innerHTML=results.slice(0,6).map(function(p){return '<a class="sp-search-item" role="option" href="'+urlFor(p)+'"><img alt="" src="'+new URL(p.img,root).href+'"><div><b>'+esc(short(p.title))+'</b><span>'+esc(p.size||'Spicera')+(p.sold?' · Sold out':'')+'</span></div><em>'+money(p.price)+'</em></a>'}).join('')+
      (results.length>1?'<a class="sp-search-all" href="'+allUrl(q)+'">See all '+results.length+' results →</a>':'');
    pop.classList.add('is-open');
  }
  function mark(){$$('.sp-search-item',pop).forEach(function(a,i){a.classList.toggle('is-active',i===active)})}
  input.addEventListener('input',render);
  input.addEventListener('focus',function(){if(input.value.trim())render()});
  input.addEventListener('keydown',function(e){
    var n=Math.min(results.length,6);
    if(e.key==='ArrowDown'&&n){e.preventDefault();active=(active+1)%n;mark()}
    else if(e.key==='ArrowUp'&&n){e.preventDefault();active=(active-1+n)%n;mark()}
    else if(e.key==='Escape'){pop.classList.remove('is-open')}
  });
  form.addEventListener('submit',function(e){
    var q=input.value.trim();e.preventDefault();
    if(!q)return;
    var r=search(q);
    if(active>-1&&r[active]){location.href=urlFor(r[active]);return}
    if(r.length===1){location.href=urlFor(r[0]);return}
    location.href=allUrl(q);
  });
  document.addEventListener('click',function(e){if(!form.contains(e.target))pop.classList.remove('is-open')});
}
$$('.sp-zoff-search').forEach(initSearch);

/* results on listing pages (?q=...) */
(function(){
  var q=new URLSearchParams(location.search).get('q');
  if(!q)return;
  $$('.sp-zoff-search input').forEach(function(i){i.value=q});
  var cards=$$('.product-card');if(!cards.length)return;
  var hits=search(q).map(function(p){return p.slug});
  var shown=0;
  cards.forEach(function(c){
    var a=$('a[href$=".html"]',c);var slug=a?a.getAttribute('href').split('/').pop().replace('.html',''):'';
    var ok=hits.indexOf(slug)>-1;
    c.classList.toggle('sp-hidden-by-search',!ok);
    if(ok){shown++;c.classList.add('is-visible','spicera-reveal-visible','sp-fx-in')}
  });
  var grid=cards[0].parentElement;
  var bar=document.createElement('div');bar.className='sp-search-banner';
  bar.innerHTML='<span>'+(shown?('Showing '+shown+' product'+(shown>1?'s':'')+' for “'+esc(q)+'”'):('No product found for “'+esc(q)+'”'))+'</span><a href="'+location.pathname.split('/').pop()+'">Clear search ✕</a>';
  grid.parentElement.insertBefore(bar,grid);
  // hide group headings that became empty
  $$('.sp-search-banner').forEach(function(b){b.scrollIntoView({behavior:'smooth',block:'center'})});
})();

/* ---------- Buy Now → opens bag with payment methods ---------- */
function cartHas(id){try{return JSON.parse(localStorage.getItem('spicera_cart_v2')||'[]').some(function(x){return String(x.id)===String(id)})}catch(e){return false}}
function openPayment(){
  var pay=$('#spicera-payment');if(!pay)return;
  pay.classList.add('is-visible');
    setTimeout(function(){pay.scrollIntoView({behavior:'smooth',block:'nearest'})},380);
}
function bump(){$$('.sp-zoff-cart').forEach(function(c){c.classList.remove('sp-bump');void c.offsetWidth;c.classList.add('sp-bump')})}
document.addEventListener('click',function(e){
  var add=e.target.closest('.sp-add,.add-button,.spicera-direct-add');
  if(add&&!add.disabled)bump();
  var b=e.target.closest('[data-sp-buy]');if(!b)return;
  var scope=b.closest('.sp-card-actions')||b.parentElement;
  var addBtn=scope&&$('.sp-add,.add-button,.spicera-direct-add',scope);
  if(!addBtn||addBtn.disabled)return; // sold out → let the link work normally
  e.preventDefault();e.stopPropagation();
  var id=addBtn.dataset.id||addBtn.dataset.zhAdd||addBtn.dataset.title||'';
  if(cartHas(id)&&window.Spiceracart)window.Spiceracart.openCart();else addBtn.click();
  openPayment();bump();
},true);
// the normal "Continue to Payment" button also gets the same open behaviour
document.addEventListener('click',function(e){if(e.target.closest('#spicera-checkout'))setTimeout(openPayment,0)});

/* ---------- Scroll animations (auto-applied to cards, photos, sections) ---------- */
function initFx(){
  var sel=['main article','.spicera-info-card','.spicera-card-grid>*','.sp-photo-grid article','.sp-story-image','.sp-story-copy','.sp-stat-row>div','.sp-unique-hero-copy','.sp-unique-hero-image','.sp-unique-story-media','.sp-unique-story-copy','.spx-final-media','.spx-final-copy','.spx-final-card','.spx-unique-media','.spx-unique-copy','.spx-unique-list>div','.sp-cta-section','.sp-section-heading','.sp-journey-step','.sp-about-faq','.sp-faq-list details','.flavour-card','.offer-card','.ritual-grid>div','.quote-grid blockquote','.dish-grid a','.ig-grid img','.sp-footer-main>div','.spicera-footer-grid>div','.sp-search-banner','.recipe-card','.article-card'].join(',');
  var skip='.sp-zoff-header,.spicera-drawer,.sp-marquee-track,.spicera-product-layout,.reveal,.spicera-reveal,.spx-reveal,.spx-final-reveal';
  var seen=[];
  $$(sel).forEach(function(el){
    if(el.closest('.sp-zoff-header,.spicera-drawer,.sp-marquee-track')||el.classList.contains('spicera-reveal')||el.classList.contains('reveal')||el.classList.contains('spx-reveal')||el.classList.contains('spx-final-reveal')||el.classList.contains('product-card'))return;
    if(el.classList.contains('sp-fx'))return;
    el.classList.add('sp-fx');
    var p=el.parentElement,idx=p?Array.prototype.indexOf.call(p.children,el):0;
    el.style.setProperty('--fx-d',Math.min(idx,5)*90+'ms');
    if(/story-image|hero-image|media/.test(el.className)){el.classList.add('sp-fx-left')}
    seen.push(el);
  });
  if(!('IntersectionObserver' in window)){seen.forEach(function(e){e.classList.add('sp-fx-in')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('sp-fx-in');io.unobserve(e.target)}})},{threshold:.08,rootMargin:'0px 0px -40px'});
  seen.forEach(function(e){io.observe(e)});
  // safety: never leave content hidden
  setTimeout(function(){seen.forEach(function(e){var r=e.getBoundingClientRect();if(r.top<innerHeight&&!e.classList.contains('sp-fx-in'))e.classList.add('sp-fx-in')})},1400);
}
// product cards use the site's existing reveal class; make sure it always resolves
function initCardReveal(){
  var cards=$$('.product-card.spicera-reveal');
  if(!('IntersectionObserver' in window)){cards.forEach(function(c){c.classList.add('is-visible','spicera-reveal-visible')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-visible','spicera-reveal-visible');io.unobserve(e.target)}})},{threshold:.06});
  cards.forEach(function(c,i){c.style.transitionDelay=((i%4)*70)+'ms';io.observe(c)});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){initFx();initCardReveal()});else{initFx();initCardReveal()}
})();
