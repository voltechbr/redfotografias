/* WHATSAPP DA RED: coloque o número com 55 + DDD + número, só dígitos. */
var RED_WHATSAPP = '';

(function(){
  var form=document.querySelector('[data-quote]'); if(!form) return;
  var status=form.querySelector('[data-status]'), zap=form.elements.whatsapp, day=form.elements.data;
  function pad(n){return (n<10?'0':'')+n}
  var now=new Date(); day.min=now.getFullYear()+'-'+pad(now.getMonth()+1)+'-'+pad(now.getDate());

  zap.addEventListener('input',function(){
    var d=zap.value.replace(/\D/g,'');
    if(d.length>11 && d.indexOf('55')===0) d=d.slice(2);
    d=d.slice(0,11);
    var cut=d.length>10?7:6;
    zap.value=d.length<3?d:'('+d.slice(0,2)+') '+d.slice(2,cut)+(d.length>cut?'-'+d.slice(cut):'');
  });

  function problem(f){
    var v=f.value.trim();
    if(f.required && !v) return f.type==='date'?'Informe a data do evento.':'Preencha este campo.';
    if(f===zap && v.replace(/\D/g,'').length<10) return 'Digite o número com DDD.';
    if(f===day && v<day.min) return 'Escolha uma data a partir de hoje.';
    return '';
  }
  function check(f){
    var msg=problem(f), box=f.parentNode, old=box.querySelector('.field__error');
    if(old) old.remove();
    f.setAttribute('aria-invalid',!!msg); f.removeAttribute('aria-describedby');
    if(msg){
      var s=document.createElement('span'); s.className='field__error'; s.id=f.id+'-erro'; s.textContent=msg;
      box.appendChild(s); f.setAttribute('aria-describedby',s.id);
    }
    return !msg;
  }
  var fields=[].slice.call(form.querySelectorAll('input,select,textarea'));
  fields.forEach(function(f){
    ['input','change'].forEach(function(t){f.addEventListener(t,function(){if(f.getAttribute('aria-invalid')==='true') check(f); status.textContent=''})});
  });

  form.addEventListener('submit',function(e){
    e.preventDefault();
    var bad=fields.filter(function(f){return !check(f)});
    if(bad.length){bad[0].focus(); return}
    function v(n){return form.elements[n].value.trim()}
    var d=v('data').split('-').reverse().join('/');
    var text=['Olá, RED! Gostaria de um orçamento de cobertura.','',
      'Nome: '+v('nome'),'WhatsApp: '+v('whatsapp'),'Tipo de evento: '+v('tipo'),
      'Modalidade: '+v('modalidade'),'Data: '+d,'Local: '+v('local')];
    if(v('info')) text.push('Informações adicionais: '+v('info'));
    text=text.join('\n');
    var number=String(RED_WHATSAPP).replace(/\D/g,'');
    status.textContent='';
    var p=document.createElement('p'); status.appendChild(p);
    if(number.length<12){
      p.textContent='O envio por WhatsApp ainda não está disponível. Sua solicitação não foi enviada.';
      var copy=document.createElement('button'); copy.type='button'; copy.textContent='Copiar mensagem';
      copy.addEventListener('click',function(){
        function manual(){
          var t=document.createElement('textarea'); t.value=text; t.rows=9; t.readOnly=true; t.style.width='100%';
          status.appendChild(t); t.select(); copy.textContent='Selecione e copie o texto abaixo';
        }
        if(navigator.clipboard) navigator.clipboard.writeText(text).then(function(){copy.textContent='Mensagem copiada'},manual); else manual();
      });
      status.appendChild(copy);
      return;
    }
    var url='https://wa.me/'+number+'?text='+encodeURIComponent(text);
    p.textContent='Para concluir, toque em enviar na conversa do WhatsApp.';
    var a=document.createElement('a'); a.href=url; a.target='_blank'; a.rel='noopener'; a.textContent='Abrir o WhatsApp novamente';
    status.appendChild(a);
    window.open(url,'_blank','noopener');
  });
})();
