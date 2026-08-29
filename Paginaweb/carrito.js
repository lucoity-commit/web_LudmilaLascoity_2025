document.addEventListener('DOMContentLoaded', () => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const money = (n) => new Intl.NumberFormat('es-AR').format(n);
  let cart = JSON.parse(localStorage.getItem('y2k-cart') || '[]');
  let coupon = 0;
  let selectedModalProduct = null;

  const drawer = $('#cartDrawer'), drawerPanel = drawer?.querySelector('.drawer-panel');
  const save = () => localStorage.setItem('y2k-cart', JSON.stringify(cart));
  const subtotal = () => cart.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = () => subtotal() === 0 ? 0 : subtotal() >= 15000 ? 0 : 2500;
  const discount = () => Math.round(subtotal() * coupon);
  const total = () => subtotal() + shipping() - discount();

  function renderCart() {
    const count = cart.reduce((s,i) => s+i.qty,0), sub=subtotal(), ship=shipping(), disc=discount(), grand=total();
    ['carrito-cantidad','drawerCount','navCartCount'].forEach(id => { const el=document.getElementById(id); if(el) el.textContent=count; });
    const pillTotal=$('#carrito-total'); if(pillTotal) pillTotal.textContent=money(sub);
    const subEl=$('#subtotalFinal'); if(subEl) subEl.textContent=money(sub);
    const shipEl=$('#shippingFinal'); if(shipEl) shipEl.textContent=ship===0?'Gratis':`$${money(ship)}`;
    const totalEl=$('#totalFinal'); if(totalEl) totalEl.textContent=money(grand);
    const checkoutTotal=$('#checkoutTotal'); if(checkoutTotal) checkoutTotal.textContent=money(grand);
    const discLine=$('#discountLine'); if(discLine){discLine.hidden=!disc; $('#discountFinal').textContent=money(disc);}
    const remaining=Math.max(15000-sub,0), progress=Math.min(sub/15000*100,100);
    if($('#shippingProgress')) $('#shippingProgress').style.width=progress+'%';
    if($('#shippingProgressText')) $('#shippingProgressText').textContent=remaining?`$${money(remaining)} restantes`:'✦ ¡Envío gratis desbloqueado!';

    const list=$('#listaCarrito'); if(!list) return;
    list.innerHTML='';
    if(!cart.length){ list.innerHTML='<div class="empty-cart"><div>🛍️</div><h3>Tu carrito está vacío</h3><p>Hay cosas muy lindas esperando por vos.</p><button class="btn-glass" id="emptyShop">Explorar catálogo</button></div>'; $('#emptyShop')?.addEventListener('click', closeCart); return; }
    cart.forEach((item,index)=>{
      const el=document.createElement('div'); el.className='cart-item';
      el.innerHTML=`<img src="${item.img}" alt="${item.name}"><div class="cart-item-info"><div class="cart-item-top"><h3>${item.name}</h3><button class="remove-item" data-index="${index}" aria-label="Eliminar">✕</button></div><span>${item.size ? 'Talle '+item.size+' · ' : ''}$${money(item.price)}</span><div class="qty-control"><button data-action="minus" data-index="${index}">−</button><strong>${item.qty}</strong><button data-action="plus" data-index="${index}">+</button></div></div><strong class="cart-item-total">$${money(item.price*item.qty)}</strong>`;
      list.appendChild(el);
    });
    $$('.qty-control button').forEach(b=>b.addEventListener('click',()=>{
      const i=+b.dataset.index; cart[i].qty += b.dataset.action==='plus'?1:-1; if(cart[i].qty<=0) cart.splice(i,1); save(); renderCart();
    }));
    $$('.remove-item').forEach(b=>b.addEventListener('click',()=>{cart.splice(+b.dataset.index,1);save();renderCart();}));
  }

  function openCart(){ if(!drawer)return; drawer.classList.add('show'); drawer.setAttribute('aria-hidden','false'); document.body.classList.add('drawer-open'); renderCart(); }
  function closeCart(){ if(!drawer)return; drawer.classList.remove('show'); drawer.setAttribute('aria-hidden','true'); document.body.classList.remove('drawer-open'); }
  $('#abrirCarrito')?.addEventListener('click',openCart); $('#cerrarCarrito')?.addEventListener('click',closeCart); $('#drawerBackdrop')?.addEventListener('click',closeCart); $('#seguirComprando')?.addEventListener('click',closeCart);

  function addItem(data, size='M'){
    const existing=cart.find(i=>i.name===data.name && i.size===size);
    if(existing) existing.qty++; else cart.push({name:data.name,price:+data.price,img:data.img,size,qty:1});
    save(); renderCart();
    if(window.showToast) showToast(`${data.name} se agregó al carrito ✦`,'🛍️');
  }
  $$('.add-btn').forEach(btn=>btn.addEventListener('click',()=>addItem({name:btn.dataset.nombre,price:btn.dataset.precio,img:btn.dataset.img})));

  // Favorites persist locally
  const favs=JSON.parse(localStorage.getItem('y2k-favs')||'[]');
  $$('.favorite-btn').forEach(btn=>{const card=btn.closest('.producto'); const name=card.dataset.name; if(favs.includes(name))btn.classList.add('active'); btn.addEventListener('click',()=>{const i=favs.indexOf(name); if(i<0){favs.push(name);btn.classList.add('active');showToast?.('Guardado en favoritos ♡','♡');}else{favs.splice(i,1);btn.classList.remove('active');}localStorage.setItem('y2k-favs',JSON.stringify(favs));});});

  // Quick view
  const modal=$('#modalProducto');
  function openProduct(card){
    selectedModalProduct={name:card.dataset.name,price:card.dataset.price,img:card.querySelector('img').src,category:card.dataset.category,description:card.dataset.description};
    $('#modalProductoImg').src=selectedModalProduct.img; $('#modalProductoImg').alt=selectedModalProduct.name; $('#modalProductoNombre').textContent=selectedModalProduct.name; $('#modalProductoPrecio').textContent=money(+selectedModalProduct.price); $('#modalProductoDesc').textContent=selectedModalProduct.description; $('#modalProductoCategory').textContent='✦ '+selectedModalProduct.category.toUpperCase();
    modal.classList.add('show'); document.body.classList.add('modal-open');
  }
  $$('.quick-view').forEach(btn=>btn.addEventListener('click',()=>openProduct(btn.closest('.producto'))));
  $('#cerrarProducto')?.addEventListener('click',()=>{modal.classList.remove('show');document.body.classList.remove('modal-open');});
  modal?.addEventListener('click',e=>{if(e.target===modal){modal.classList.remove('show');document.body.classList.remove('modal-open');}});
  $$('.size-btn').forEach(b=>b.addEventListener('click',()=>{$$('.size-btn').forEach(x=>x.classList.remove('active'));b.classList.add('active');}));
  $('#modalAdd')?.addEventListener('click',()=>{const size=$('.size-btn.active')?.dataset.size||'M';addItem(selectedModalProduct,size);modal.classList.remove('show');document.body.classList.remove('modal-open');openCart();});

  // Checkout
  $('#finalizarCompra')?.addEventListener('click',()=>{if(!cart.length){showToast?.('Tu carrito está vacío todavía.','🛍️');return;} closeCart(); $('#checkoutModal').classList.add('show'); $('#checkoutTotal').textContent=money(total());});
  $('#closeCheckout')?.addEventListener('click',()=>$('#checkoutModal').classList.remove('show'));
  $('#confirmCheckout')?.addEventListener('click',()=>{if(subtotal()<=0)return; $('#checkoutModal').classList.remove('show'); $('#modalGracias').classList.add('show'); cart=[];coupon=0;save();renderCart();});
  $('#cerrarGracias')?.addEventListener('click',()=>$('#modalGracias').classList.remove('show'));

  $('#applyCoupon')?.addEventListener('click',()=>{const code=$('#couponInput').value.trim().toUpperCase();if(code==='Y2K10'){coupon=.10;showToast?.('Cupón Y2K10 aplicado: 10% OFF ✦','🎟️');}else{coupon=0;showToast?.('Ese cupón no existe en esta demo. Probá Y2K10.','💡');}renderCart();});

  // Catalog filters/search/sort
  const grid=$('#productosGrid'), cards=grid?$$('#productosGrid .producto'):[]; let filter=new URLSearchParams(location.search).get('categoria')||'todos'; let query=''; let sort='destacados';
  const filterLabels={todos:'Mostrando todo',abrigos:'Abrigos',ropa:'Ropa',accesorios:'Accesorios',tech:'Tech Y2K'};
  function applyCatalog(){let visible=cards.filter(c=>(filter==='todos'||c.dataset.category===filter)&&c.dataset.name.toLowerCase().includes(query.toLowerCase())); if(sort==='precio-asc')visible.sort((a,b)=>+a.dataset.price-+b.dataset.price); if(sort==='precio-desc')visible.sort((a,b)=>+b.dataset.price-+a.dataset.price); if(sort==='nombre')visible.sort((a,b)=>a.dataset.name.localeCompare(b.dataset.name)); cards.forEach(c=>c.style.display='none'); visible.forEach(c=>{c.style.display='';grid.appendChild(c);}); $('#resultadoCount').textContent=`${visible.length} producto${visible.length===1?'':'s'}`;$('#activeFilterLabel').textContent=query?`Resultados para “${query}”`:filterLabels[filter]; $$('.filter-pill').forEach(b=>b.classList.toggle('active',b.dataset.filter===filter));}
  $$('.filter-pill').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;applyCatalog();})); $('#buscador')?.addEventListener('input',e=>{query=e.target.value;applyCatalog();}); $('#ordenar')?.addEventListener('change',e=>{sort=e.target.value;applyCatalog();});
  applyCatalog(); renderCart();

  const productParam=new URLSearchParams(location.search).get('producto'); if(productParam){const card=cards.find(c=>c.dataset.name===productParam);if(card)openProduct(card);}
});
