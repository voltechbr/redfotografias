(function(){
  // Portfólio: composição justificada, filtros e visualização ampliada
  var gallery=document.querySelector('[data-gallery]'); if(!gallery) return;
  var works=[].slice.call(gallery.querySelectorAll('.work')), filter='todas', width=0;
  works.forEach(function(w){
    var img=w.querySelector('img'), from=img.dataset.from;
    if(from) img.src=document.querySelector('.shot--'+from+' img').src;
  });
  function shown(){return works.filter(function(w){return filter==='todas'||w.dataset.cat===filter})}
  function ratio(w){return parseFloat(w.style.getPropertyValue('--r'))}
  function layout(){
    width=gallery.clientWidth;
    var gap=width<700?8:12, target=width<700?1.4:(width<1000?1.9:2.2), rows=[], row=[], sum=0, y=0;
    shown().forEach(function(w){row.push(w); sum+=ratio(w); if(sum>=target){rows.push([row,sum]); row=[]; sum=0}});
    if(row.length) rows.push([row,sum]);
    rows.forEach(function(r){
      var items=r[0], free=width-gap*(items.length-1), h=free/Math.max(r[1],target);
      var x=(free-h*r[1])/2;   // linha incompleta fica centralizada
      items.forEach(function(w){
        var iw=h*ratio(w);
        w.style.width=iw+'px'; w.style.height=h+'px'; w.style.transform='translate('+x+'px,'+y+'px)';
        x+=iw+gap;
      });
      y+=h+gap;
    });
    works.forEach(function(w){w.classList.toggle('is-out',shown().indexOf(w)<0)});
    gallery.style.height=Math.max(y-gap,0)+'px';
    dispatchEvent(new Event('scroll'));
  }
  gallery.classList.add('is-ready'); layout();
  requestAnimationFrame(function(){requestAnimationFrame(function(){gallery.classList.add('is-animated')})});
  new ResizeObserver(function(){if(gallery.clientWidth!==width) layout()}).observe(gallery);

  var buttons=[].slice.call(document.querySelectorAll('[data-filter]'));
  buttons.forEach(function(b){b.addEventListener('click',function(){
    filter=b.dataset.filter;
    buttons.forEach(function(o){o.setAttribute('aria-pressed',o===b)});
    layout();
  })});

  var box=document.querySelector('[data-lightbox]'), big=box.querySelector('[data-lb-img]'), set=[], i=0, startX=null;
  function size(){
    if(!box.open) return;
    var r=ratio(set[i]), small=innerWidth<=700;
    // amplia no máximo 1,8x o tamanho original, para não perder nitidez demais
    var w=Math.min(innerWidth-(small?32:160), (innerHeight-(small?210:180))*r, set[i].querySelector('img').naturalWidth*1.8);
    big.style.width=w+'px'; big.style.height=w/r+'px';
  }
  function show(n){
    i=(n+set.length)%set.length;
    var w=set[i], img=w.querySelector('img');
    big.classList.remove('is-in'); big.src=img.src; big.alt=img.alt; void big.offsetWidth; big.classList.add('is-in');
    box.querySelector('[data-lb-title]').textContent=w.dataset.title;
    box.querySelector('[data-lb-count]').textContent=(i+1)+' / '+set.length;
    size();
  }
  works.forEach(function(w){w.addEventListener('click',function(){
    set=shown(); box.showModal(); document.documentElement.style.overflow='hidden';
    box.querySelector('[data-prev]').hidden=box.querySelector('[data-next]').hidden=set.length<2;
    show(set.indexOf(w));
  })});
  box.addEventListener('close',function(){document.documentElement.style.overflow=''});
  box.addEventListener('click',function(e){
    if(e.target.closest('[data-prev]')) show(i-1);
    else if(e.target.closest('[data-next]')) show(i+1);
    else if(e.target.closest('[data-close]')||e.target===box) box.close();
  });
  box.addEventListener('keydown',function(e){
    if(e.key==='ArrowLeft') show(i-1);
    if(e.key==='ArrowRight') show(i+1);
  });
  box.addEventListener('touchstart',function(e){startX=e.touches.length===1?e.touches[0].clientX:null},{passive:true});
  box.addEventListener('touchend',function(e){
    if(startX===null||set.length<2) return;
    var d=e.changedTouches[0].clientX-startX; startX=null;
    if(Math.abs(d)>50) show(i+(d<0?1:-1));
  });
  addEventListener('resize',size);
})();
