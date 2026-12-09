(function(){
  var $=function(s){return document.querySelector(s)}, all=function(s){return [].slice.call(document.querySelectorAll(s))};
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

  var logo=$('.brand__logo'); if(logo && logo.complete && !logo.naturalWidth) logo.remove();

  // Câmera 3D e movimento
  var hero=$('[data-hero]'), rig=$('[data-rig]'), tx=0,ty=0,x=0,y=0,vx=0,vy=0, prev=0, visible=true;
  var cam3d=null;
  try{ cam3d=window.REDCamera && window.REDCamera(rig) }catch(e){}
  if(!cam3d){ var p=new Image(); p.alt=''; p.src=window.RED_POSTER||''; rig.innerHTML=''; rig.appendChild(p) }
  hero.addEventListener('pointermove',function(e){
    if(reduce) return;
    var r=hero.getBoundingClientRect();
    tx=(e.clientX-r.left)/r.width*2-1; ty=(e.clientY-r.top)/r.height*2-1;
  });
  hero.addEventListener('pointerleave',function(){tx=0;ty=0});
  function loop(t){
    var dt=Math.min((t-prev)/1000||0,.05); prev=t;
    // mola amortecida: acelera e freia como um objeto com peso
    vx+=((tx-x)*38-vx*11)*dt; vy+=((ty-y)*38-vy*11)*dt; x+=vx*dt; y+=vy*dt;
    if(visible){
      hero.style.setProperty('--px',x.toFixed(4)); hero.style.setProperty('--py',y.toFixed(4));
      if(cam3d) cam3d.render(x,y,t);
    }
    requestAnimationFrame(loop);
  }
  if(!reduce) requestAnimationFrame(loop);
  else if(cam3d){ cam3d.render(0,0,0); addEventListener('resize',function(){requestAnimationFrame(function(){cam3d.render(0,0,0)})}) }

  // Disparo
  var flash=$('[data-flash]'), last=0;
  function shoot(){
    if(Date.now()-last<700||reduce) return; last=Date.now();
    if(cam3d) cam3d.fire(performance.now());
    flash.classList.remove('is-on'); void flash.offsetWidth; flash.classList.add('is-on');
  }
  $('[data-shutter]').addEventListener('click',shoot);
  $('[data-cam]').addEventListener('click',shoot);

  // Menu
  var header=$('[data-header]'), burger=$('[data-burger]'), nav=$('#menu');
  function menu(open){
    burger.setAttribute('aria-expanded',open); nav.classList.toggle('is-open',open);
    header.classList.toggle('is-open',open); document.body.style.overflow=open?'hidden':'';
  }
  burger.addEventListener('click',function(){menu(burger.getAttribute('aria-expanded')!=='true')});
  nav.addEventListener('click',function(e){if(e.target.closest('a')) menu(false)});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('is-open')){menu(false);burger.focus()}});
  matchMedia('(min-width: 981px)').addEventListener('change',function(e){if(e.matches) menu(false)});

  // Rolagem: cabeçalho, barra de progresso e link ativo
  var links=all('[data-nav]'), sections=all('[data-section]'), bar=$('.scroll-progress span');
  function onScroll(){
    var max=document.documentElement.scrollHeight-innerHeight;
    header.classList.toggle('is-scrolled',scrollY>20);
    bar.style.transform='scaleX('+(max>0?scrollY/max:0)+')';
    var cur=sections[0];
    sections.forEach(function(s){if(s.getBoundingClientRect().top<=innerHeight*.4) cur=s});
    if(max-scrollY<4) cur=sections[sections.length-1];
    links.forEach(function(a){
      var on=a.getAttribute('href')==='#'+cur.id; a.classList.toggle('is-active',on);
      if(on) a.setAttribute('aria-current','true'); else a.removeAttribute('aria-current');
    });
    visible=scrollY<hero.offsetHeight;
  }
  addEventListener('scroll',onScroll,{passive:true}); addEventListener('resize',onScroll); onScroll();
  all('.reveal').forEach(function(n){n.classList.add('is-visible')});
})();
