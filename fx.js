/* Ledger Craft preview: shared motion layer. Own code; ideas from React Bits/Kawaii text effects and 21st.dev-style border beams. */
(function(){
var D=document,W=window,page=(location.pathname.split('/').pop()||'index.html').replace('.html','');
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,hover=matchMedia('(hover:hover)').matches;
function $$(s,r){return [].slice.call((r||D).querySelectorAll(s))}
function el(t,c,h){var e=D.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
// backdrop + cursor glow
D.body.prepend(el('div','fx-bg'));
if(!reduce&&hover){var g=el('div','fx-glow');g.setAttribute('aria-hidden','true');D.body.prepend(g);addEventListener('pointermove',function(e){g.style.setProperty('--x',e.clientX+'px');g.style.setProperty('--y',e.clientY+'px')},{passive:true})}
// headline: word-by-word focus-in, gold second half, hand-drawn underline
var h1=D.querySelector('.page.active h1, main h1, h1');
if(h1&&!h1.dataset.fx){h1.dataset.fx=1;
  var gold=h1.querySelector('span');
  if(!gold){var ws=h1.textContent.trim().split(/\s+/);var cut=Math.ceil(ws.length/2);
    h1.innerHTML='';h1.append(D.createTextNode(ws.slice(0,cut).join(' ')+' '));gold=el('span','fx-gold');gold.textContent=ws.slice(cut).join(' ');h1.append(gold)}
  var d=0;
  (function split(node){[].slice.call(node.childNodes).forEach(function(n){
    if(n.nodeType===3){var parts=n.textContent.split(/(\s+)/),f=D.createDocumentFragment();parts.forEach(function(p){if(!p)return;if(/^\s+$/.test(p)){f.append(D.createTextNode(p));return}var s=el('b','fx-w');s.style.setProperty('--d',d++);s.textContent=p;f.append(s)});n.replaceWith(f)}
    else if(n.nodeType===1)split(n)})})(h1);
  gold.classList.add('fx-ulw');
  gold.insertAdjacentHTML('beforeend','<svg class="fx-ul" viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden="true"><path d="M4 14 C 90 4, 200 18, 396 6"/></svg>');
  h1.setAttribute('aria-label',h1.textContent.replace(/\s+/g,' ').trim());
}
// reading progress (pages that scroll inside .pg-scroll or the window)
var prog=el('div','fx-prog');prog.setAttribute('aria-hidden','true');D.body.append(prog);
var tick=0;function onScroll(e){if(tick)return;tick=1;requestAnimationFrame(function(){tick=0;var t=e&&e.target&&e.target.scrollHeight?e.target:D.scrollingElement;if(t===D)t=D.scrollingElement;var max=t.scrollHeight-t.clientHeight;prog.style.transform='scaleX('+(max>0?Math.min(1,t.scrollTop/max):0)+')'})}
D.addEventListener('scroll',onScroll,{capture:true,passive:true});
// count-up for figures already on the page
function countUp(node){var txt=node.textContent,m=txt.match(/^(\D*?)([\d,]+(?:\.\d+)?)(.*)$/);if(!m||reduce)return;var end=parseFloat(m[2].replace(/,/g,'')),dec=(m[2].split('.')[1]||'').length,t0=null;
  function f(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/900);p=1-Math.pow(1-p,3);node.textContent=m[1]+(end*p).toLocaleString('en-CA',{minimumFractionDigits:dec,maximumFractionDigits:dec})+m[3];if(p<1)requestAnimationFrame(f);else node.textContent=txt}
  requestAnimationFrame(f)}
// reveal on scroll
var io='IntersectionObserver' in W?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');(e.target._on||function(){})();io.unobserve(e.target)}})},{threshold:.08,rootMargin:'0px 0px -4% 0px'}):null;
function reveal(list,cls,stagger){list.forEach(function(n,i){if(n.closest('nav')||n.closest('footer'))return;n.classList.add(cls||'fx-r');if(stagger!==false)n.style.setProperty('--i',i%6);if(io&&!reduce){if(cls==='fx-img'){var w=n.parentNode;w._on=function(){n.classList.add('in')};w.classList.add('fx-io');io.observe(w)}else io.observe(n)}else n.classList.add('in')})}
function onIn(n,fn){if(!n)return;n._on=fn;if(!io||reduce){fn()}else if(!n.classList.contains('fx-r')){n.classList.add('fx-io');io.observe(n)}}
// content images wipe in
reveal($$('.pg-body img, main img').filter(function(i){return !i.closest('nav')&&!i.closest('.nav-logo')&&!i.closest('header')&&i.width>120}),'fx-img',false);
// per page signature moments
var P={
services:function(){reveal($$('.svc-card, .s-title ~ p, .svc-sub'));$$('.svc-card').forEach(function(c){c.classList.add('fx-lift','fx-beam','hov');c.prepend(el('i','fx-line'))})},
pricing:function(){var t=$$('.tier');reveal(t);t.forEach(function(c){c.classList.add('fx-lift','fx-beam','hov');var b=c.querySelector('.t-price b');onIn(c,function(){countUp(b)});$$('.t-row',c).forEach(function(r,i){r.style.transition='opacity .5s '+(.4+i*.12)+'s, transform .5s '+(.4+i*.12)+'s';if(!reduce&&io){r.style.opacity=0;r.style.transform='translateX(-8px)';var o=c._on;c._on=function(){o&&o();r.style.opacity=1;r.style.transform='none'}}})});reveal($$('.c-row'))},
about:function(){reveal($$('.pillar, .astat, .cl-item, .bt'));$$('.an').forEach(function(n){onIn(n.closest('.astat'),function(){countUp(n)})});$$('.pillar').forEach(function(c){c.classList.add('fx-lift')})},
contact:function(){reveal($$('.c-detail, .book-box, .fg'));var b=D.querySelector('.book-box');if(b){b.classList.add('fx-beam');var cs=getComputedStyle(b);if(cs.borderRadius==='0px')b.style.borderRadius='14px'}},
'who-i-help':function(){reveal($$('.who-stat, .who-features li, .who-tab, .bt'));if(hover&&!reduce)$$('.who-stat').forEach(function(c){c.classList.add('fx-tilt');c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*14+'deg');c.style.setProperty('--rx',(-(e.clientY-r.top)/r.height+.5)*10+'deg')});c.addEventListener('pointerleave',function(){c.style.setProperty('--ry','0deg');c.style.setProperty('--rx','0deg')})})},
faq:function(){reveal($$('.faq-item'))},
'year-end-cleanup':function(){var row=D.querySelector('main .row');if(!row)return;var ms='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');var y=el('div','fx-year','<div class="hd"><span>Your year, month by month</span><b>Reconciled</b></div><div class="m">'+ms.map(function(m,i){return '<span style="--i:'+i+'">'+m+'</span>'}).join('')+'</div><p class="ok">All 12 months matched to your statements, packaged for your accountant.</p>');y.setAttribute('aria-hidden','true');row.after(y);reveal([y],'fx-io',false);$$('main td:last-child').forEach(function(td){onIn(td.closest('tr'),function(){countUp(td)})});reveal($$('main tr, main li, main h2'))},
'retail-store-bookkeeping':function(){var row=D.querySelector('main .row');if(!row)return;var L=[['POS sales','$2,480.00'],['Card fees','-$46.12'],['Refunds','-$64.00'],['Cash short','-$3.20']];var r=el('div','fx-rcpt','<div class="hd"><span>One day at the till</span><span>Sample figures</span></div>'+L.map(function(x,i){return '<div class="r" style="--i:'+i+'"><span>'+x[0]+'</span><b>'+x[1]+'</b></div>'}).join('')+'<div class="r t" style="--i:4"><span>Deposited to the bank</span><b>$2,366.68</b></div><span class="ok">Matched to the bank</span>');r.setAttribute('aria-hidden','true');row.after(r);reveal([r],'fx-io',false);reveal($$('main li, main h2, main p:not(.lead)'))},
'shopify-amazon-bookkeeping':function(){var tb=D.querySelector('main table');if(!tb)return;var rows=$$('tr',tb).map(function(tr){var c=tr.cells;return [c[0].textContent.trim(),c[1].textContent.trim()]});
  var num=function(s){var v=parseFloat(s.replace(/[^\d.]/g,''));return /-|−|–/.test(s)?-v:v};var parts=rows.filter(function(r){return !/deposit|bank/i.test(r[0])});var pos=parts.filter(function(r){return num(r[1])>0}),neg=parts.filter(function(r){return num(r[1])<0});
  var total=pos.reduce(function(a,r){return a+num(r[1])},0);if(!total)return;var col=['#0b1a30','#80600f','#e4c97e','#c9b98f','#d9d3c4'];var bar='',lg='',k=0;
  parts.forEach(function(r){var v=Math.abs(num(r[1]));var c=col[k%col.length];bar+='<i style="--i:'+k+';--w:'+(v/total*100).toFixed(2)+'%;background:'+c+(num(r[1])<0?';background-image:repeating-linear-gradient(45deg,rgba(255,255,255,.55) 0 4px,transparent 4px 8px)':'')+'"></i>';lg+='<span><em style="background:'+c+'"></em>'+r[0]+' '+r[1]+'</span>';k++});
  var dep=rows.filter(function(r){return /deposit|bank/i.test(r[0])})[0];
  var s=el('div','fx-split','<p class="hd">Where one payout goes</p><div class="bar">'+bar+'</div><div class="lg">'+lg+'</div>'+(dep?'<p class="dep">'+dep[0]+': '+dep[1]+'</p>':''));s.setAttribute('aria-hidden','true');tb.before(s);reveal([s],'fx-io',false);reveal($$('main li, main h2'))},
privacy:function(){reveal($$('main h2, main p:not(.lead), main li'))}
};
(P[page]||function(){reveal($$('main h2, main li'))})();
})();
