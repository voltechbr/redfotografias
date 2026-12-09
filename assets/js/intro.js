/* RED · Tela de carregamento: logo + barra que acompanha o carregamento REAL.
   - Mede os recursos da página (CSS, JS, imagens, fontes) via Resource Timing.
   - Encerra assim que a página termina de carregar (evento load) ou, no máximo,
     após MAX_MS, para nunca segurar o acesso ao conteúdo.
   - O site carrega por baixo normalmente; a tela é só uma cobertura visual.
   - Aparece 1x por sessão (controle no <head>). Clique ou Esc fecham. */
(function () {
  'use strict';
  var html = document.documentElement;
  var root = document.querySelector('[data-intro]');
  if (!root || !html.classList.contains('intro-on')) return;
  try { sessionStorage.setItem('red-intro', '1'); } catch (e) {}

  var fill = root.querySelector('.intro__bar i');
  var track = root.querySelector('.intro__bar');
  var MAX_MS = 4000;          /* teto de exibição */
  var MIN_MS = 350;           /* evita "piscar" quando tudo já está em cache */
  var start = performance.now();
  var shown = 0, target = 0, loaded = false, closing = false, lastAria = -1;

  /* ---- progresso real ---- */
  function abs(u) { try { return new URL(u, document.baseURI).href; } catch (e) { return u; } }
  function measure() {
    var urls = [], i, els;
    els = document.querySelectorAll('link[rel="stylesheet"][href],script[src],img[src]');
    for (i = 0; i < els.length; i++) {
      var el = els[i];
      if (root.contains(el) || el.src === abs('assets/js/intro.js')) continue;
      if (el.tagName === 'IMG' && el.loading === 'lazy') continue;   /* lazy não conta */
      urls.push(abs(el.href || el.src));
    }
    var done = 0, total = 0, w;
    for (i = 0; i < urls.length; i++) {
      w = /\.js(\?|$)/.test(urls[i]) ? 4 : (/\.css(\?|$)|fonts\.googleapis/.test(urls[i]) ? 2 : 1);   /* scripts pesam mais */
      total += w;
      if (performance.getEntriesByName(urls[i]).length) done += w;
    }
    var p = total ? done / total : 0;
    var stage = document.readyState === 'loading' ? 0 : (document.readyState === 'interactive' ? .08 : .1);
    target = Math.max(target, Math.min(.92 * p + stage, .98));     /* nunca recua; reserva o fim p/ o load */
  }

  /* ---- encerramento ---- */
  function close() {
    if (closing) return; closing = true;
    window.removeEventListener('keydown', onKey);
    root.removeEventListener('click', close);
    fill.style.transition = 'transform .18s ease-out';
    fill.style.transform = 'scaleX(1)';
    var wait = Math.max(0, MIN_MS - (performance.now() - start));
    setTimeout(function () {
      root.classList.add('is-leaving');
      var gone = function () { html.classList.remove('intro-on'); root.hidden = true; };
      root.addEventListener('transitionend', function f(e) { if (e.target === root) { root.removeEventListener('transitionend', f); gone(); } });
      setTimeout(gone, 700);   /* garantia caso transitionend não dispare */
    }, wait + 180);
  }
  function onKey(e) { if (e.key === 'Escape') close(); }
  root.addEventListener('click', close);
  window.addEventListener('keydown', onKey);

  function onLoad() {
    loaded = true; target = 1;
    var fonts = document.fonts && document.fonts.ready;
    /* fontes externas não seguram o fechamento além de 300 ms */
    if (fonts) Promise.race([fonts, new Promise(function (r) { setTimeout(r, 300); })]).then(close, close);
    else close();
  }
  if (document.readyState === 'complete') onLoad();
  else window.addEventListener('load', onLoad, { once: true });

  /* ---- laço de desenho: suaviza o avanço real da barra ---- */
  (function frame() {
    if (closing) return;
    measure();
    shown += (target - shown) * .14;
    if (target - shown < .001) shown = target;
    fill.style.transform = 'scaleX(' + shown.toFixed(4) + ')';
    var a = Math.round(shown * 10) * 10;
    if (a !== lastAria) { lastAria = a; track.setAttribute('aria-valuenow', a); }
    if (performance.now() - start > MAX_MS) { close(); return; }
    requestAnimationFrame(frame);
  })();
})();
