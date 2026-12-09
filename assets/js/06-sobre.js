(function(){
  var els=[].slice.call(document.querySelectorAll('#sobre .sb-r,#sobre .sb-mask'));
  function show(n){n.classList.add('is-in')}
  if(!('IntersectionObserver' in window)){els.forEach(show);return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){show(e.target);io.unobserve(e.target)}})},{threshold:.15,rootMargin:'0px 0px -6% 0px'});
  els.forEach(function(n){io.observe(n)});
  var big=document.querySelector('#sobre .sb-bigname'),part=document.querySelector('#sobre .sb-lucas');
  if(big&&part&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    addEventListener('scroll',function(){var r=part.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
      big.style.transform='translate3d('+((r.top/innerHeight)*-40).toFixed(1)+'px,'+((r.top/innerHeight)*30).toFixed(1)+'px,0)'},{passive:true});
  }
})();
