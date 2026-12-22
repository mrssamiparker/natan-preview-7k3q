(function(){
  var KEY='natan_preview_cart';
  function get(){try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return[]}}
  function save(c){localStorage.setItem(KEY,JSON.stringify(c));badge()}
  function count(){return get().reduce(function(a,i){return a+i.qty},0)}
  function badge(){var n=count();document.querySelectorAll('[data-cart-count]').forEach(function(e){e.textContent=n;if(e.classList.contains('badge'))e.classList.toggle('zero',n===0)})}
  function toast(msg){var t=document.getElementById('toast');if(!t)return;t.textContent=msg;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(function(){t.classList.remove('show')},2200)}
  window.NatanCart={get:get,save:save,toast:toast,badge:badge};
  badge();
  // mobile menu
  var d=document.getElementById('drawer');
  function openMenu(){if(!d)return;d.classList.add('open');d.setAttribute('aria-hidden','false');document.body.classList.add('menu-open')}
  function closeMenu(){if(!d)return;d.classList.remove('open');d.setAttribute('aria-hidden','true');document.body.classList.remove('menu-open')}
  document.querySelectorAll('[data-open-menu]').forEach(function(b){b.addEventListener('click',openMenu)});
  document.querySelectorAll('[data-close-menu]').forEach(function(b){b.addEventListener('click',closeMenu)});
  d&&d.querySelectorAll('a').forEach(function(a){a.addEventListener('click',closeMenu)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closeMenu()});
  // bottom tab bar: highlight where you are
  (function(){var p=location.pathname,t='';
    if(/\/products\//.test(p)||/shop\.html$/.test(p))t='shop';
    else if(/give\.html$/.test(p))t='give';
    else if(/cart\.html$/.test(p))t='cart';
    else if(/(index\.html|\/)$/.test(p)&&!/products\//.test(p))t='index';
    document.querySelectorAll('.tabbar a').forEach(function(a){if(a.dataset.tab===t){a.classList.add('on');a.setAttribute('aria-current','page')}});
  })();
  // forms (preview only)
  document.querySelectorAll('form[data-preview]').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();var o=f.parentNode.querySelector('.ok')||f.querySelector('.ok');if(o)o.style.display='block';f.reset()})});
  // gallery
  document.querySelectorAll('.thumbs button').forEach(function(b){b.addEventListener('click',function(){var m=document.getElementById('mainimg');m.src=b.dataset.src;m.style.objectPosition=b.dataset.pos||'center';document.querySelectorAll('.thumbs button').forEach(function(x){x.classList.remove('on')});b.classList.add('on')})});
  // sticky buy bar (phones): shows only while the main button is off-screen
  var sb=document.querySelector('.stickybuy');
  if(sb){
    var sbtn=sb.querySelector('[data-sticky-add]');var main=document.getElementById('addtocart');
    if(sbtn&&main)sbtn.addEventListener('click',function(){main.click()});
    if(main&&'IntersectionObserver' in window){new IntersectionObserver(function(en){sb.classList.toggle('hide',en[0].isIntersecting)},{threshold:.6}).observe(main)}
  }
  // add to cart
  var add=document.getElementById('addtocart');
  if(add){add.addEventListener('click',function(){
    var p=JSON.parse(add.dataset.product);var q=parseInt(document.getElementById('qty').value,10)||1;
    var opt=document.getElementById('opt');var o=opt?opt.value:'';
    var c=get();var f=c.find(function(i){return i.slug===p.slug&&i.opt===o});
    if(f){f.qty+=q}else{c.push({slug:p.slug,name:p.name,price:p.price,img:p.img,pos:p.pos,opt:o,qty:q})}
    save(c);toast('Added to cart: '+p.name);
  })}
  // shop filter
  var grid=document.getElementById('shopgrid');
  if(grid){
    var cat='all',q=(new URLSearchParams(location.search).get('q')||'').toLowerCase();
    var s=document.getElementById('search');if(s)s.value=q;
    function run(){var n=0;grid.querySelectorAll('.card').forEach(function(c){var ok=(cat==='all'||c.dataset.cat===cat)&&(!q||c.dataset.name.indexOf(q)>-1);c.style.display=ok?'':'none';if(ok)n++});document.getElementById('empty').style.display=n?'none':'block'}
    document.querySelectorAll('.chip').forEach(function(b){b.addEventListener('click',function(){cat=b.dataset.cat;document.querySelectorAll('.chip').forEach(function(x){x.classList.remove('on')});b.classList.add('on');run()})});
    if(s)s.addEventListener('input',function(){q=s.value.toLowerCase();run()});
    run();
    if(location.hash==='#search'&&s){setTimeout(function(){s.focus()},50)}
  }
  // cart page
  var box=document.getElementById('cartbox');
  if(box){
    function money(n){return '$'+n.toFixed(2).replace(/\.00$/,'')}
    function render(){
      var c=get();var base=box.dataset.base;
      if(!c.length){box.innerHTML='<p style="text-align:center;color:var(--slate);padding:50px 0">Your cart is empty.</p><p style="text-align:center"><a class="btn solid" href="'+base+'shop.html">Continue shopping</a></p>';return}
      var sub=c.reduce(function(a,i){return a+i.price*i.qty},0);
      var left=Math.max(0,125-sub);var pct=Math.min(100,sub/125*100);
      var h='<div style="margin-bottom:26px;font-size:14px;color:var(--slate)">'+(left>0?'You are '+money(left)+' away from free shipping':'You have free shipping')+'<div class="bar"><i style="width:'+pct+'%"></i></div></div>';
      c.forEach(function(i,idx){h+='<div class="cartrow"><img src="'+base+i.img+'" style="object-position:'+i.pos+'" alt=""><div><h3>'+i.name+'</h3><small>'+(i.opt||'')+' Qty '+i.qty+'</small><br><button data-rm="'+idx+'">Remove</button></div><div class="amt">'+money(i.price*i.qty)+'</div></div>'});
      h+='<div class="sum"><div class="row"><span>Subtotal</span><b>'+money(sub)+'</b></div><small style="color:var(--slate)">Shipping and taxes calculated at checkout. 20% of profits go to pregnancy resource centers.</small><span class="btn solid full" style="opacity:.55;cursor:not-allowed">Checkout (preview only)</span></div>';
      box.innerHTML=h;
      box.querySelectorAll('[data-rm]').forEach(function(b){b.addEventListener('click',function(){var c2=get();c2.splice(parseInt(b.dataset.rm,10),1);save(c2);render()})});
    }
    render();
  }
})();
