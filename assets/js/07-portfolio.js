(function(){
  var sec=document.getElementById('portfolio'); if(!sec) return;
  [].forEach.call(sec.querySelectorAll('img[data-pf-from]'),function(i){
    var h=document.querySelector('.shot--'+i.getAttribute('data-pf-from')+' img'); if(h) i.src=h.src;
  });
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var targets=[].slice.call(sec.querySelectorAll('.pf-scene'));
  function show(n){n.classList.add('is-in')}
  if(!('IntersectionObserver' in window)){targets.forEach(show)}
  else{
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){show(e.target);io.unobserve(e.target)}})},{threshold:.22,rootMargin:'0px 0px -8% 0px'});
    targets.forEach(function(n){io.observe(n)});
  }
  var pars=[].slice.call(sec.querySelectorAll('[data-par]')),
      brks=[].slice.call(sec.querySelectorAll('[data-pf-break]')),
      chaps=[].slice.call(sec.querySelectorAll('[data-pf-chapter]')),
      marks=[].slice.call(sec.querySelectorAll('[data-ch]')),
      hud=sec.querySelector('[data-pf-hud]'), hudCh=sec.querySelector('[data-pf-ch]'), bar=sec.querySelector('[data-pf-bar]');
  var ticking=false;
  function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
  function frame(){
    ticking=false;
    var vh=innerHeight, sr=sec.getBoundingClientRect(), near=sr.bottom>-200&&sr.top<vh+200;
    var on=sr.top<vh*.5&&sr.bottom>vh*.5; hud.classList.toggle('is-on',on);
    if(!near) return;
    bar.style.transform='scaleX('+clamp((vh*.5-sr.top)/sr.height,0,1).toFixed(3)+')';
    var cur=null,mid=vh*.5;
    marks.forEach(function(m){var r=m.getBoundingClientRect(); if(r.top<=mid&&r.bottom>mid) cur=m});
    if(cur){var t=cur.getAttribute('data-ch'); if(hudCh.textContent!==t) hudCh.textContent=t}
    brks.forEach(function(b){var r=b.getBoundingClientRect(); if(r.bottom<-50||r.top>vh+50) return;
      b.style.setProperty('--p',clamp(-r.top/(r.height-vh),0,1).toFixed(4));
      if(r.top<=mid&&r.bottom>mid){var p=clamp(-r.top/(r.height-vh),0,1); var n=b.getAttribute('data-ch'); if(p>.55&&hudCh.textContent!==n) hudCh.textContent=n}});
    if(reduce) return;
    var k=innerWidth<860?.5:1;
    chaps.forEach(function(c){var r=c.getBoundingClientRect(); if(r.bottom<-100||r.top>vh+100) return;
      var p=clamp(-r.top/Math.max(1,r.height-vh),0,1); c.style.setProperty('--gx',((.5-p)*(innerWidth<860?18:34)).toFixed(2)+'vw')});
    pars.forEach(function(el){var r=el.getBoundingClientRect(); if(r.bottom<-300||r.top>vh+300) return;
      var c=(r.top+r.height/2-vh/2)/vh, sp=parseFloat(el.getAttribute('data-par'))*k, y=c*sp*-vh;
      el.style.setProperty('--py',y.toFixed(1)+'px'); el.style.setProperty('--pi',(y*-.45).toFixed(1)+'px')});
  }
  function req(){if(!ticking){ticking=true;requestAnimationFrame(frame)}}
  addEventListener('scroll',req,{passive:true}); addEventListener('resize',req); frame();
})();
