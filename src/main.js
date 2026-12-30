import './style.css';
import {COLOR_GROUPS,SETTINGS,esc,isNew,price,safePhoto,colorsForCategory,allowedModel} from './catalog.js';
import {supabase,supabaseConfigured} from './supabase.js';
const app=document.querySelector('#app'), cacheKey='legacy-public-v2', cartKey='legacy-cart-v2';
let products=[],category='streetwear',color='all',query='',newOnly=false,limit=12,view='home',error='',loading=true;
let cart=[];try{cart=JSON.parse(localStorage.getItem(cartKey)||'[]');if(!Array.isArray(cart))cart=[]}catch{}
const selections=new Map();
const colors=new Map(COLOR_GROUPS.map(g=>[g.slug,g]));
const label=p=>p.name||'Modelo '+p.id.slice(0,8);
const code=p=>p.code||p.id.slice(0,8);
const money=n=>'S/ '+n.toFixed(2);
function clean(data){return data.filter(p=>allowedModel(p.category||'streetwear',p.color_slug)&&!p.deleted_at)}
function saveCart(){try{localStorage.setItem(cartKey,JSON.stringify(cart))}catch{}}
function count(){return cart.reduce((n,p)=>n+p.qty,0)}
async function load(){
 loading=true;error='';render();
 try{
  if(!supabaseConfigured)throw Error('Catálogo temporalmente desconectado.');
  const all=[];
  for(let start=0;;start+=200){
   const {data,error}=await supabase.from('catalog_products').select('*').order('created_at',{ascending:false}).order('id').range(start,start+199);
   if(error)throw error;all.push(...data);if(data.length<200)break;
  }
  products=clean(all);
  try{localStorage.setItem(cacheKey,JSON.stringify({date:Date.now(),products}))}catch{}
 }catch(e){
  error='No pudimos actualizar el catálogo. Reintenta en unos minutos.';
  try{const snapshot=JSON.parse(localStorage.getItem(cacheKey)||'null');if(snapshot&&Array.isArray(snapshot.products)){products=clean(snapshot.products);error='Mostrando el último catálogo guardado en este dispositivo. Confirma disponibilidad por WhatsApp.'}}catch{}
 }finally{loading=false;render()}
}
function photo(p,side){const full=safePhoto(p[side+'_url']||'');if(!p[side+'_url']||!full)return '<div class="photo placeholder">Sin foto</div>';const thumb=safePhoto(p[side+'_thumb_url']||p[side+'_url']);return '<button class="photo" data-zoom="'+esc(full)+'" type="button"><img src="'+esc(thumb)+'" alt="'+esc(label(p)+' '+(side==='front'?'frente':'espalda'))+'" loading="lazy" decoding="async"><span class="photoTag">'+(side==='front'?'Frente':'Espalda')+'</span></button>'}
function card(p){const id=esc(p.id),sizes=p.sizes||[],selected=selections.get(p.id)||'';return '<article class="modelCard"><div class="photoPair">'+photo(p,'front')+photo(p,'back')+(isNew(p)?'<span class="newTag">NUEVO</span>':'')+'</div><div class="modelBody"><h3>'+esc(label(p))+'</h3><small>'+esc(colors.get(p.color_slug).color)+' · '+esc(code(p))+'</small><div class="priceLine"><strong>S/39</strong><span class="availability '+(p.stock?'available':'soldout')+'">'+(p.stock?'Disponible':'Agotado')+'</span></div><div class="sizes">'+sizes.map(s=>'<button class="sizeBtn '+(selected===s?'active':'')+'" data-id="'+id+'" data-size="'+esc(s)+'">'+esc(s)+'</button>').join('')+'</div><button class="whatsappBtn" data-add="'+id+'" '+(!p.stock||!sizes.length?'disabled':'')+'>Agregar al pedido</button><button class="shareBtn" data-share="'+id+'">Compartir modelo</button></div></article>'}
function filtered(){const q=query.trim().toLowerCase();return products.filter(p=>(category==='all'||(p.category||'streetwear')===category)&&(color==='all'||p.color_slug===color)&&(!newOnly||isNew(p))&&(!q||[label(p),code(p),colors.get(p.color_slug).color,p.category].some(v=>String(v||'').toLowerCase().includes(q))))}
let returnView='home';
function landing(){return category==='streetwear'&&color==='all'&&!query.trim()&&!newOnly}
function renderList(){
 const el=document.querySelector('#model-list');if(!el)return;
 const folders=document.querySelector('#color-folders'),results=document.querySelector('#results'),more=document.querySelector('#more'),showFolders=landing();
 if(folders){folders.hidden=!showFolders;folders.style.display=showFolders?'':'none'}
 el.hidden=showFolders;el.style.display=showFolders?'none':'';results.hidden=showFolders;
 const list=filtered();
 el.innerHTML=showFolders?'':list.slice(0,limit).map(card).join('')||'<p class="empty">'+(loading?'Cargando diseños…':error&&!products.length?'Catálogo temporalmente no disponible.':'No hay modelos con estos filtros.')+'</p>';
 more.hidden=showFolders||list.length<=limit;results.textContent=list.length+' modelos';
}
function foldersHTML(){
 return '<section id="color-folders"><div class="colorHeader"><h1>Streetwear</h1><p>Elige el color de tu polo.</p></div><div class="colorGrid">'+COLOR_GROUPS.map(g=>{
 const n=products.filter(p=>(p.category||'streetwear')==='streetwear'&&p.color_slug===g.slug).length;
 return '<button class="colorCard color-'+g.slug+'" data-color="'+g.slug+'" type="button"><div class="colorVisual" style="background:'+g.hex+'"><svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true"><path d="M22 10 9 16 3 29 15 35 20 27V55H44V27L49 35 61 29 55 16 42 10Q32 22 22 10Z" fill="'+g.hex+'" stroke="'+(['negro','verde-militar'].includes(g.slug)?'#b9b9b0':'#383a36')+'" stroke-width="2" stroke-linejoin="round"/></svg></div><div class="colorInfo"><strong>'+g.color+'</strong><span>'+n+' '+(n===1?'modelo':'modelos')+'</span></div><span class="arrow">›</span></button>';
 }).join('')+'</div></section>';
}
function offerHTML(){return '<section class="hero compactHero"><p class="eyebrow">LEGACY STORE</p><h1>Tu estilo. Tus reglas.</h1><div class="offerGrid"><div><b>S/39</b><small>1 polo</small></div><div><b>S/75</b><small>2 polos</small></div><div><b>S/140</b><small>4 polos</small></div></div><small>Envíos desde Pisco · Costo según destino</small></section>'}
function catalogHTML(){
 const detail=category==='streetwear'&&color!=='all'&&!newOnly;
 const tabs='<section class="categoryTabs" aria-label="Colecciones"><button class="categoryTab '+(category==='streetwear'&&!newOnly?'active':'')+'" data-category="streetwear">STREETWEAR</button><button class="categoryTab '+(category==='anime'&&!newOnly?'active':'')+'" data-category="anime">ANIME</button></section>';
 const heading=detail?'<section class="colorHeader"><button class="backBtn" data-category="streetwear">‹ Colores Streetwear</button><h1>'+esc(colors.get(color)?.color||'Streetwear')+'</h1></section>':category==='anime'&&!newOnly?'<section class="colorHeader"><h1>Anime</h1><p>Exclusivamente en negro.</p></section>':newOnly?'<section class="colorHeader"><h1>Últimos lanzamientos</h1></section>':'';
 const ruler='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17 17 3l4 4L7 21zM14 6l2 2M11 9l2 2M8 12l2 2M5 15l2 2"/></svg>';
 const print='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2" stroke-dasharray="3 2"/><path d="M8 4v3M16 4v3M8 17v3M16 17v3"/></svg>';
 const shirt='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 3-5 3-2 5 4 2 2-2v10h10V11l2 2 4-2-2-5-5-3c-1 2-2 3-4 3S9 5 8 3Z"/></svg>';
 const chevron='<svg class="guideArrow" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
 const guideButton=(attr,icon,text)=>'<button type="button" class="guideBtn" '+attr+'><span class="guideIcon">'+icon+'</span><span>'+text+'</span>'+chevron+'</button>';
 const showColorGuide=detail||(category==='anime'&&color==='negro'&&!newOnly);
 const guides=showColorGuide?guideButton('data-model-guide',shirt,'Polo puesto'):guideButton('data-measures',ruler,'Guía de tallas')+guideButton('data-print-guide',print,'Tamaño del estampado');
 return (detail?'':offerHTML())+tabs+'<div class="catalogControls"><div class="guideGrid">'+guides+'</div></div>'+heading+(error?'<div class="setupNotice" role="status">'+esc(error)+' <button data-retry>Reintentar</button></div>':'')+foldersHTML()+'<p id="results" class="results"></p><section id="model-list" class="modelGrid"></section><button class="secondaryBtn moreBtn" id="more" data-more>Ver más modelos</button>';
}
function render(){
 app.innerHTML='<header class="topbar"><div><div class="brand">LEGACY</div><div class="sub">STREETWEAR · VISTE CON IDENTIDAD</div></div>'+(view==='cart'?'<button class="backBtn" data-view="home">‹ Volver</button>':'')+'</header><main class="shell">'+(view==='cart'?cartHTML():catalogHTML())+'</main><div id="modal"></div><nav class="bottomNav"><button data-view="home">Catálogo</button><button data-view="cart">Mi pedido · '+count()+' · '+money(price(count()))+'</button></nav>';
 renderList();
}
function cartHTML(){
 if(!cart.length)return '<section class="hero"><h1>Tu pedido</h1><p>Aún no agregaste modelos.</p><button class="primaryBtn" data-view="home">Explorar catálogo</button></section>';
 return '<section class="hero"><h1>Tu pedido</h1><p>Combina tallas, diseños y colores.</p></section><section class="cartList">'+cart.map((item,i)=>{const p=products.find(x=>x.id===item.id);return '<article class="adminCard cartRow">'+(p?.back_url?'<img src="'+esc(safePhoto(p.back_thumb_url||p.back_url))+'" alt="">':'')+'<div><b>'+esc(p?label(p):item.name)+'</b><small>'+esc(item.color)+' · '+esc(item.size)+'</small>'+(!p||!p.stock||!p.sizes?.includes(item.size)?'<small>Confirmar disponibilidad</small>':'')+'<div class="folderTabs"><button data-delta="-1" data-index="'+i+'">−</button><b>'+item.qty+'</b><button data-delta="1" data-index="'+i+'">+</button><button data-remove="'+i+'">Quitar</button></div></div></article>'}).join('')+'<article class="adminCard"><h2>Total: '+money(price(count()))+'</h2><p>Ahorras '+money(count()*39-price(count()))+' · Envío no incluido.</p><button class="whatsappBtn" data-checkout>Enviar pedido por WhatsApp</button><p class="muted">Pedido sujeto a confirmación de disponibilidad, precio y envío.</p></article></section>'
}
function modal(html){document.querySelector('#modal').innerHTML='<div class="overlay" data-close><section class="imageModal"><button class="close" data-close aria-label="Cerrar">×</button>'+html+'</section></div>'}
function send(){if(!SETTINGS.whatsapp)return alert('WhatsApp aún no configurado.');const lines=cart.map(i=>{const p=products.find(x=>x.id===i.id);return i.qty+' × '+(p?label(p):i.name)+' | '+i.code+' | '+i.color+' | '+i.size+(p?.back_url?' | '+p.back_url:'')});const msg=['Hola LEGACY, quiero confirmar este pedido:',...lines,'Cantidad: '+count(),'Subtotal: '+money(price(count())),'¿Me confirmas disponibilidad y envío?'].join('\n');window.open('https://wa.me/'+SETTINGS.whatsapp+'?text='+encodeURIComponent(msg),'_blank','noopener')}
app.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b){if(e.target.matches('.overlay[data-close]'))document.querySelector('#modal').innerHTML='';return}
 const d=b.dataset;
 if('view'in d){view=d.view;render();window.scrollTo(0,0)}
 else if('category'in d){category=d.category;color=category==='anime'?'negro':'all';query='';newOnly=false;limit=12;render();window.scrollTo(0,0)}
 else if('color'in d){category='streetwear';color=d.color;query='';newOnly=false;limit=12;render();window.scrollTo(0,0)}
 else if('new'in d){newOnly=!newOnly;category=newOnly?'all':'streetwear';color='all';query='';limit=12;render();window.scrollTo(0,0)}
 else if('retry'in d)load();
 else if('more'in d){limit+=12;renderList()}
 else if('size'in d){selections.set(d.id,d.size);renderList()}
 else if('zoom'in d){modal('<img src="'+esc(d.zoom)+'" alt="Detalle del estampado">')}
 else if('close'in d){document.querySelector('#modal').innerHTML=''}
 else if('measures'in d){modal('<h2>Medidas de la prenda (cm)</h2><p>Medidas en plano, tolerancia ±1 cm.</p><table class="measure"><tr><th>Talla</th><th>Hombro</th><th>Ancho</th><th>Largo</th><th>Manga</th></tr>'+[['S',52,54,72.5,28],['M',53,55,76,29.5],['L',54,59,80,30],['XL',56,62,83,33]].map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</table>')}
 else if('printGuide'in d){modal('<h2>Tamaño del estampado</h2><p>Referencia visual en las tallas.</p><img src="'+esc(import.meta.env.BASE_URL+'guias/referencia-estampado.webp')+'" alt="Ilustración orientativa del estampado en las tallas S, M, L y XL"><p class="modalCaption">Imagen referencial.</p>')}
 else if('modelGuide'in d){const images={negro:'polo-puesto-mejorado.webp',blanco:'polo-puesto-perla.webp','verde-militar':'polo-puesto-verde.webp',arena:'polo-puesto-arena.webp'};const file=images[color];if(file)modal('<h2>Así luce puesto</h2><img src="'+esc(import.meta.env.BASE_URL+'guias/'+file)+'" alt="Imagen referencial del polo '+esc(colors.get(color)?.color||'')+' puesto en talla M"><p class="modalCaption">Referencia en talla M. Color y estampado según tu elección.</p>')}
 else if('share'in d){const url=new URL(location.href);url.search='';url.searchParams.set('modelo',d.share);if(navigator.share){try{await navigator.share({title:'LEGACY',url:url.href})}catch{}}else{try{await navigator.clipboard.writeText(url.href);alert('Enlace copiado')}catch{prompt('Copia el enlace:',url.href)}}}
 else if('add'in d){const p=products.find(x=>x.id===d.add),size=selections.get(d.add);if(!p?.stock||!p.sizes?.includes(size))return alert('Selecciona una talla disponible.');const item=cart.find(i=>i.id===p.id&&i.size===size);if(item)item.qty++;else cart.push({id:p.id,name:label(p),code:code(p),color:colors.get(p.color_slug).color,size,qty:1});saveCart();document.querySelectorAll('[data-view="cart"]').forEach(x=>x.textContent='Mi pedido · '+count()+' · '+money(price(count())));b.textContent='Agregado ✓';}
 else if('remove'in d){cart.splice(Number(d.remove),1);saveCart();render()}
 else if('delta'in d){const item=cart[Number(d.index)];item.qty=Math.max(1,Math.min(99,item.qty+Number(d.delta)));saveCart();render()}
 else if('checkout'in d)send()
});
cart=cart.filter(i=>i&&typeof i.id==='string'&&Number.isSafeInteger(i.qty)&&i.qty>0&&i.qty<=99);
await load();
const shared=new URLSearchParams(location.search).get('modelo');if(shared){const p=products.find(x=>x.id===shared);if(p){category=p.category||'streetwear';color=p.color_slug;query=code(p);render()}}
if('serviceWorker'in navigator)navigator.serviceWorker.register(import.meta.env.BASE_URL+'sw.js').catch(()=>{});
