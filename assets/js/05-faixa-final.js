(function(){
  // Faixa de fotos do encerramento: reaproveita as imagens que já estão na página
  var track=document.querySelector('.finale__track');
  if(track){
    var names=['comemoracao','muaythai','time','boxe','trofeus','crianca'];
    for(var r=0;r<4;r++) names.forEach(function(n){
      var src=document.querySelector('.shot--'+n+' img'); if(!src) return;
      var i=new Image(); i.src=src.src; i.alt=''; 
      i.width=src.getAttribute('width'); i.height=src.getAttribute('height'); i.draggable=false; track.appendChild(i);
    });
  }
  document.querySelector('[data-year]').textContent=new Date().getFullYear();
  // O WhatsApp aparece no rodapé assim que o número for configurado
  var n=String(window.RED_WHATSAPP||'').replace(/\D/g,'');
  if(n.length>=12){
    var li=document.createElement('li'), a=document.createElement('a');
    a.href='https://wa.me/'+n; a.target='_blank'; a.rel='noopener'; a.textContent='WhatsApp';
    li.appendChild(a); document.querySelector('[data-contacts]').appendChild(li);
  }
})();
