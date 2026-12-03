
(function(){
  document.querySelectorAll('.sp-zoff-header').forEach(function(header){
    header.querySelectorAll('.sp-zoff-links>li>button').forEach(function(btn){
      btn.addEventListener('click',function(e){
        e.preventDefault();
        var li=btn.parentElement;
        header.querySelectorAll('.sp-zoff-links>li.open').forEach(function(x){if(x!==li)x.classList.remove('open')});
        li.classList.toggle('open');
      });
    });
    document.addEventListener('click',function(e){if(!header.contains(e.target))header.querySelectorAll('.open').forEach(function(x){x.classList.remove('open')})});
    var toggle=header.querySelector('.sp-zoff-mobile-toggle'); var mob=header.querySelector('.sp-zoff-mobile');
    if(toggle&&mob){toggle.addEventListener('click',function(){mob.classList.toggle('open');toggle.setAttribute('aria-expanded',mob.classList.contains('open')?'true':'false')});
      mob.querySelectorAll('.sp-zoff-mobile-parent').forEach(function(b){b.addEventListener('click',function(){b.nextElementSibling.classList.toggle('open')})});}
  });
})();
