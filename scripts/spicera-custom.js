(function(){
'use strict';
const CART_KEY='spicera_cart_v2';
let cart=[]; try{cart=JSON.parse(localStorage.getItem(CART_KEY)||'[]')}catch(e){cart=[]}
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const money=n=>'₹'+Number(n||0).toLocaleString('en-IN',{maximumFractionDigits:2});
function abs(u){try{return new URL(u,document.baseURI).href}catch(e){return u}}
function save(){localStorage.setItem(CART_KEY,JSON.stringify(cart));renderCart()}
function openCart(){const d=$('#spicera-drawer');if(d){d.classList.add('is-open');document.body.classList.add('spicera-cart-open')}}
function closeCart(){const d=$('#spicera-drawer');if(d){d.classList.remove('is-open');document.body.classList.remove('spicera-cart-open')}}
function add(item){const found=cart.find(x=>String(x.id)===String(item.id));if(found)found.qty++;else cart.push({...item,qty:1});save();openCart()}
function update(id,delta){const x=cart.find(i=>String(i.id)===String(id));if(!x)return;x.qty+=delta;if(x.qty<=0)cart=cart.filter(i=>String(i.id)!==String(id));save()}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]))}
function renderCart(){
 const count=cart.reduce((s,x)=>s+x.qty,0);$$('.zh-bag-count,.sp-cart-count').forEach(el=>{el.hidden=false;el.textContent=count});
 const list=$('#spicera-cart-items'),totalEl=$('#spicera-cart-total'); if(!list)return;
 if(!cart.length){list.innerHTML='<div class="spicera-empty"><strong>Your bag is empty</strong><br>Add your favourite Spicera products to continue.</div>';if(totalEl)totalEl.textContent=money(0);return}
 let total=0; list.innerHTML=cart.map(x=>{total+=Number(x.price)*x.qty;return `<div class="spicera-cart-item"><img src="${abs(x.image)}" alt=""><div><h4>${esc(x.title)}</h4><div class="muted">${esc(x.size||'')}</div><div class="spicera-qty"><button type="button" data-cart-dec="${x.id}">−</button><span>${x.qty}</span><button type="button" data-cart-inc="${x.id}">+</button></div></div><strong>${money(Number(x.price)*x.qty)}</strong></div>`}).join(''); if(totalEl)totalEl.textContent=money(total)
}
function bindAdd(btn){if(btn.dataset.spBound)return;btn.dataset.spBound='1';btn.addEventListener('click',()=>{const card=btn.closest('.sp-product,.product-card');const img=card?.querySelector('img');const priceEl=card?.querySelector('data');const price=Number(btn.dataset.price||priceEl?.value||card?.dataset.price||0);const title=btn.dataset.title||btn.dataset.zhTitle||card?.querySelector('h3')?.innerText||'Spicera Product';const size=btn.dataset.size||card?.querySelector('.product-size')?.innerText.split('·')[0].trim()||'';add({id:btn.dataset.id||btn.dataset.zhAdd||title,title,price,image:abs(btn.dataset.image||img?.getAttribute('src')||''),size})})}
function bind(){
 $$('.sp-add,.add-button:not([disabled]),.spicera-direct-add').forEach(bindAdd);
 $$('[data-sp-open-cart],.fsih__cart').forEach(b=>{if(b.dataset.spCartBound)return;b.dataset.spCartBound='1';b.addEventListener('click',openCart)});
 $('#spicera-drawer')?.addEventListener('click',e=>{if(e.target.matches('.spicera-drawer-backdrop,.spicera-close'))closeCart();const inc=e.target.closest('[data-cart-inc]'),dec=e.target.closest('[data-cart-dec]');if(inc)update(inc.dataset.cartInc,1);if(dec)update(dec.dataset.cartDec,-1)});
 $('#spicera-checkout')?.addEventListener('click',()=>{if(!cart.length){alert('Please add a product first.');return}$('#spicera-payment')?.classList.add('is-visible')});
 $$('.spicera-pay-options button').forEach(b=>b.addEventListener('click',()=>{$$('.spicera-pay-options button').forEach(x=>x.classList.remove('active'));b.classList.add('active')}));
 $('#spicera-pay-submit')?.addEventListener('click',()=>{const name=$('#sp-name')?.value.trim(),phone=$('#sp-phone')?.value.trim(),address=$('#sp-address')?.value.trim();if(!name||!phone||!address){alert('Please enter your name, mobile number and delivery address.');return}const method=$('.spicera-pay-options button.active')?.dataset.method||'UPI';const items=cart.map(x=>`${x.title} x${x.qty}`).join(', ');const total=cart.reduce((s,x)=>s+Number(x.price)*x.qty,0);const msg=`Spicera Order\nName: ${name}\nPhone: ${phone}\nAddress: ${address}\nPayment: ${method}\nItems: ${items}\nTotal: ${money(total)}`;window.open('https://wa.me/916290767646?text='+encodeURIComponent(msg),'_blank')});
 renderCart();
}
document.addEventListener('DOMContentLoaded',()=>{
  bind();
  const b=document.querySelector('.zho-ham__btn'),m=document.querySelector('.sp-inner-mobile-menu');
  b?.addEventListener('click',()=>{m?.classList.toggle('is-open');m?.setAttribute('aria-hidden',m.classList.contains('is-open')?'false':'true')});
  m?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{m.classList.remove('is-open');m.setAttribute('aria-hidden','true')}));

  // Desktop dropdowns: parent opens on click; submenu links navigate normally.
  const parents=[...document.querySelectorAll('.fsih__nav .sp-menu-parent')];
  parents.forEach(parent=>{
    const trigger=parent.querySelector(':scope > .fsih__link');
    const menu=parent.querySelector(':scope > .sp-nav-dropdown');
    if(!trigger || !menu) return;
    trigger.setAttribute('aria-haspopup','true');
    trigger.setAttribute('aria-expanded','false');
    trigger.addEventListener('click',e=>{
      e.preventDefault();
      e.stopPropagation();
      const willOpen=!parent.classList.contains('is-open');
      parents.forEach(p=>{p.classList.remove('is-open');const t=p.querySelector(':scope > .fsih__link');if(t)t.setAttribute('aria-expanded','false')});
      if(willOpen){parent.classList.add('is-open');trigger.setAttribute('aria-expanded','true')}
    });
    menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',e=>{e.stopPropagation();parent.classList.remove('is-open');trigger.setAttribute('aria-expanded','false')}));
  });
  document.addEventListener('click',e=>{
    if(!e.target.closest('.sp-menu-parent')) parents.forEach(p=>{p.classList.remove('is-open');const t=p.querySelector(':scope > .fsih__link');if(t)t.setAttribute('aria-expanded','false')});
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape')parents.forEach(p=>{p.classList.remove('is-open');const t=p.querySelector(':scope > .fsih__link');if(t)t.setAttribute('aria-expanded','false')})});

  // Transparent Badshah-style inner header becomes glass/white after scrolling.
  const homeHeader=document.querySelector('.sp-nav');
  const updateHomeHeader=()=>{ if(homeHeader) homeHeader.classList.toggle('is-scrolled',window.scrollY>36); };
  updateHomeHeader(); window.addEventListener('scroll',updateHomeHeader,{passive:true});
  const innerHeader=document.querySelector('.spicera-inner-header');
  const updateInnerHeader=()=>{ if(innerHeader) innerHeader.classList.toggle('is-scrolled',window.scrollY>36); };
  updateInnerHeader(); window.addEventListener('scroll',updateInnerHeader,{passive:true});
  // Scroll reveal for inner-page content and hover-ready visual cards.
  const revealNodes=document.querySelectorAll('.spicera-inner-hero__content,.spicera-page .spicera-info-card,.spicera-page .product-card,.spicera-page .spicera-brand-card,.spicera-page .spicera-product-layout');
  if('IntersectionObserver' in window){
    const ro=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('spicera-reveal-visible');ro.unobserve(e.target)}}),{threshold:.08,rootMargin:'0px 0px -30px'});
    revealNodes.forEach(n=>ro.observe(n));
  } else revealNodes.forEach(n=>n.classList.add('spicera-reveal-visible'));
});
window.Spiceracart={add,openCart,closeCart};
})();
