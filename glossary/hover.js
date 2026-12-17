/* Glossary hover windows for the Lab Benches (2026-12-18).
   In the lab and activity questions, a word that has a glossary entry gets a dotted underline. Pointing at it, tapping
   it, or reaching it with the keyboard opens a small window with the short definition and a link to the full entry.
   The words and definitions are read from ../glossary/terms.json, so the glossary stays the one source. If that file
   cannot be loaded (no connection), the page simply has no hover windows.
   Only the questions are marked (ol.qs > li > b, and p.q), never an answer box or a worked answer, and at most three
   words in one question. Loaded by psy210/ and psy215/ with <script src="../glossary/hover.js" defer>. */
(function(){
  'use strict';
  var WHERE = 'ol.qs > li > b, .gate .q, p.q, div.q';
  var MAX_PER_QUESTION = 3;
  // One-word entries that are also everyday words or button names here: too noisy to mark on their own.
  var SKIP = { type:1, values:1, measure:1, design:1, generate:1, analyze:1, specify:1, verify:1, plots:1, decimals:1, log:1, cell:1,
               ratio:1, interval:1, range:1, levels:1, sample:1, chi:1, eta:1, mu:1, rho:1, 'sig.':1, statistic:1, specification:1, frequencies:1, descriptives:1 };
  var terms = null, rx = null, byName = {}, pop = null, openFor = null, hideT = null;

  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c] }) }
  function reEsc(s){ return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') }
  function shortDef(d){                       // the first sentence or two, up to about 230 characters
    d = String(d || '').trim(); if (d.length <= 230) return d;
    var cut = d.slice(0, 230), i = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '), cut.lastIndexOf(': '));
    return i > 90 ? cut.slice(0, i + 1) : cut.replace(/\s+\S*$/, '') + '\u2026';
  }
  function build(list){
    var names = [];
    list.forEach(function(t){
      var base = t.term.replace(/\s*\(.*?\)\s*$/, '').trim();
      if (base.length >= 4 && !SKIP[base.toLowerCase()] && /^[A-Za-z]/.test(base)) names.push([base, t, false]);
      (t.aliases || []).forEach(function(a){
        if (/^[A-Z]{2,6}$/.test(a)) names.push([a, t, true]);                 // IV, DV, ANOVA: capitals only
        else if (/\s/.test(a) && a.length >= 6) names.push([a, t, false]);    // phrases; loose one-word aliases are left out
      });
    });
    names.sort(function(a, b){ return b[0].length - a[0].length });
    var ci = [], cs = [];
    names.forEach(function(n){ var key = n[2] ? n[0] : n[0].toLowerCase(); if (byName[key]) return; byName[key] = n[1]; (n[2] ? cs : ci).push(reEsc(n[0])) });
    // capitals-only aliases are matched as written; everything else without regard to case, with an optional plural s
    rx = new RegExp('(^|[^A-Za-z0-9\u00C0-\u024F])(' + (cs.length ? '(?:' + cs.join('|') + ')(?![A-Za-z0-9])|' : '') + '(?:' + ci.map(function(x){ return x.replace(/[A-Za-z]/g, function(ch){ return '[' + ch.toLowerCase() + ch.toUpperCase() + ']' }) }).join('|') + ')(?:s|es)?(?![A-Za-z0-9]))', 'g');
  }
  function lookup(word){
    if (byName[word]) return byName[word];
    var w = word.toLowerCase(); if (byName[w]) return byName[w];
    if (/es$/.test(w) && byName[w.slice(0, -2)]) return byName[w.slice(0, -2)];
    if (/s$/.test(w) && byName[w.slice(0, -1)]) return byName[w.slice(0, -1)];
    return null;
  }
  var VERB_BEFORE = /(?:does|do|did|would|could|might|will|can|it|this|that|they|what|which|to|not)\s+$/i;   // "what does this mean"
  var VERB_AFTER = /^\s+(?:the same|that|anything|something|nothing)\b/i;                                     // "mean the same thing"
  function mark(el){
    if (!rx || el.getAttribute('data-gl')) return; el.setAttribute('data-gl', '1');
    var used = {}, count = 0, nodes = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) { if (!n.parentNode.closest('.gl, a, button, input, textarea, code, .ans')) nodes.push(n) }
    nodes.forEach(function(node){
      if (count >= MAX_PER_QUESTION) return;
      var text = node.nodeValue, out = [], last = 0, m; rx.lastIndex = 0;
      while ((m = rx.exec(text)) && count < MAX_PER_QUESTION) {
        var word = m[2], start = m.index + m[1].length, t = lookup(word);
        if (!t || used[t.id]) continue;
        if (/^means?$/i.test(word) && (VERB_BEFORE.test(text.slice(0, start)) || VERB_AFTER.test(text.slice(start + word.length)))) continue;
        used[t.id] = 1; count++;
        out.push(document.createTextNode(text.slice(last, start)));
        var s = document.createElement('span'); s.className = 'gl'; s.tabIndex = 0; s.setAttribute('role', 'button');
        s.setAttribute('data-g', t.id); s.setAttribute('aria-label', word + ': open the glossary note'); s.textContent = word;
        out.push(s); last = start + word.length;
      }
      if (!out.length) return;
      out.push(document.createTextNode(text.slice(last)));
      var frag = document.createDocumentFragment(); out.forEach(function(x){ frag.appendChild(x) });
      node.parentNode.replaceChild(frag, node);
    });
  }
  function scan(){ if (!rx) return; document.querySelectorAll(WHERE).forEach(mark) }

  function ensurePop(){
    if (pop) return pop;
    var st = document.createElement('style');
    st.textContent = '.gl{border-bottom:2px dotted var(--accent,#1D4ED8);cursor:help;border-radius:2px}' +
      '.gl:hover,.gl:focus-visible,.gl.on{background:var(--accent-soft,#DCE6FB);outline:none}' +
      '#glpop{position:fixed;z-index:60;width:min(340px,calc(100vw - 20px));background:var(--surface,#fff);color:var(--fg,#111B2B);border:1.5px solid var(--line-2,#B9C3D2);border-top:4px solid var(--accent,#1D4ED8);border-radius:10px;box-shadow:0 14px 40px -12px rgba(0,0,0,.45);padding:12px 14px;font-size:.92rem;line-height:1.45;font-weight:400;text-align:left}' +
      '#glpop b{display:block;font-family:var(--display,inherit);font-size:1.02rem;margin-bottom:4px}' +
      '#glpop p{margin:0;color:var(--fg-2,#4B5868)}#glpop a{display:inline-block;margin-top:8px;font-weight:700;color:var(--accent,#1D4ED8)}' +
      '@media print{.gl{border:0}#glpop{display:none!important}}';
    document.head.appendChild(st);
    pop = document.createElement('div'); pop.id = 'glpop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Glossary note'); pop.hidden = true;
    document.body.appendChild(pop);
    pop.addEventListener('pointerenter', function(){ clearTimeout(hideT) });
    pop.addEventListener('pointerleave', function(){ later() });
    return pop;
  }
  function show(el){
    var t = terms[el.getAttribute('data-g')]; if (!t) return; ensurePop(); clearTimeout(hideT);
    if (openFor && openFor !== el) openFor.classList.remove('on');
    openFor = el; el.classList.add('on');
    pop.innerHTML = '<b>' + esc(t.term) + '</b><p>' + esc(shortDef(t.definition)) + '</p><a href="../glossary/#' + encodeURIComponent(t.id) + '" target="_blank" rel="noopener">Full entry in the glossary \u2192</a>';
    pop.hidden = false;
    var r = el.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
    var left = Math.min(Math.max(10, r.left + r.width / 2 - pw / 2), vw - pw - 10);
    var top = r.bottom + 8; if (top + ph > vh - 10 && r.top - ph - 8 > 10) top = r.top - ph - 8;
    pop.style.left = left + 'px'; pop.style.top = Math.max(10, top) + 'px';
  }
  function hide(){ clearTimeout(hideT); if (pop) pop.hidden = true; if (openFor) { openFor.classList.remove('on'); openFor.dataset.tapOpen = ''; openFor = null } }
  function later(){ clearTimeout(hideT); hideT = setTimeout(hide, 280) }       // time to move the pointer into the window

  document.addEventListener('pointerover', function(e){ if (e.pointerType !== 'mouse') return; var g = e.target.closest && e.target.closest('.gl'); if (g) show(g) });
  document.addEventListener('pointerout', function(e){ if (e.pointerType !== 'mouse') return; var g = e.target.closest && e.target.closest('.gl'); if (g) later() });
  document.addEventListener('focusin', function(e){ var g = e.target.closest && e.target.closest('.gl'); if (g) show(g) });
  document.addEventListener('click', function(e){
    var g = e.target.closest && e.target.closest('.gl');
    if (g) { e.preventDefault(); if (openFor === g && pop && !pop.hidden && g.dataset.tapOpen === '1') hide(); else { show(g); g.dataset.tapOpen = '1' } return }   // a second tap closes it
    if (pop && !pop.hidden && !e.target.closest('#glpop')) hide();
  });
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape' && pop && !pop.hidden) { hide(); return }
    var g = e.target.closest && e.target.closest('.gl');
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); show(g); var a = pop.querySelector('a'); if (a) a.focus() }
  });
  window.addEventListener('scroll', function(){ if (pop && !pop.hidden) hide() }, { passive: true });

  function start(list){
    terms = {}; list.forEach(function(t){ terms[t.id] = t }); build(list); scan();
    var busy = null;
    new MutationObserver(function(){ clearTimeout(busy); busy = setTimeout(scan, 120) }).observe(document.body, { childList: true, subtree: true });
  }
  if (window.fetch) fetch('../glossary/terms.json').then(function(r){ if (!r.ok) throw 0; return r.json() }).then(function(j){ start(j.terms || []) }).catch(function(){});
})();
