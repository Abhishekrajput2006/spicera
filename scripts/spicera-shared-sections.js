(function(){
  function init(){
    const items=document.querySelectorAll('.spx-reveal');
    if('IntersectionObserver' in window){
      const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');io.unobserve(e.target)}}),{threshold:.12});
      items.forEach(el=>io.observe(el));
    }else items.forEach(el=>el.classList.add('is-visible'));
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
