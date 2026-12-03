
(function(){
  function closeParents(except){
    document.querySelectorAll('.spih-parent.is-open').forEach(function(p){
      if(p!==except){p.classList.remove('is-open');var t=p.querySelector('.spih-trigger');if(t)t.setAttribute('aria-expanded','false');}
    });
  }
  function initNav(){
    document.querySelectorAll('.spih-parent').forEach(function(parent){
      var trigger=parent.querySelector('.spih-trigger');
      if(!trigger || trigger.dataset.finalBound==='1') return;
      trigger.dataset.finalBound='1';
      trigger.addEventListener('click',function(e){
        e.preventDefault();e.stopPropagation();
        var open=parent.classList.contains('is-open');
        closeParents(parent);
        if(open){parent.classList.remove('is-open');trigger.setAttribute('aria-expanded','false');}
        else{parent.classList.add('is-open');trigger.setAttribute('aria-expanded','true');}
      });
    });
    document.addEventListener('click',function(e){if(!e.target.closest('.spih-parent'))closeParents(null);});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')closeParents(null);});
    document.querySelectorAll('.spih-mobile-toggle').forEach(function(toggle){
      if(toggle.dataset.finalBound==='1')return;toggle.dataset.finalBound='1';
      toggle.addEventListener('click',function(e){e.preventDefault();var m=document.querySelector('.spicera-inner-mobile');if(!m)return;var open=m.classList.toggle('is-open');m.setAttribute('aria-hidden',open?'false':'true');toggle.setAttribute('aria-expanded',open?'true':'false');});
    });
    document.querySelectorAll('.spicera-inner-mobile a').forEach(function(a){a.addEventListener('click',function(){var m=document.querySelector('.spicera-inner-mobile');if(m)m.classList.remove('is-open');});});
    document.querySelectorAll('.spicera-mobile-parent').forEach(function(b){if(b.dataset.finalBound==='1')return;b.dataset.finalBound='1';b.addEventListener('click',function(e){e.preventDefault();var w=b.closest('.spicera-mobile-products');if(w)w.classList.toggle('is-open');});});
  }
  function initReveal(){
    var els=document.querySelectorAll('.spx-final-reveal');
    if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('is-visible')});return;}
    var io=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-visible');io.unobserve(e.target);}})},{threshold:.12});
    els.forEach(function(e){io.observe(e)});
  }
  function boot(){initNav();initReveal();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
