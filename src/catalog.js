export const SETTINGS={brand:'LEGACY',subtitle:'Viste con identidad',whatsapp:import.meta.env.VITE_WHATSAPP_NUMBER||''};
export const COLOR_GROUPS=[
{color:'Negro',slug:'negro',hex:'#0A0707',models:[]},
{color:'Perla',slug:'blanco',hex:'#E1E5E7',models:[]},
{color:'Verde militar',slug:'verde-militar',hex:'#303831',models:[]},
{color:'Arena',slug:'arena',hex:'#D8D1C1',models:[]}];
export const SIZES=['S','M','L','XL','XXL'];
export const esc=(v='')=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const isNew=(p,now=Date.now())=>p.new_mode==='on'||(p.new_mode!=='off'&&Number.isFinite(Date.parse(p.created_at))&&now>=Date.parse(p.created_at)&&now-Date.parse(p.created_at)<14*86400000);
export function price(n){if(!Number.isSafeInteger(n)||n<0)throw Error('Cantidad inválida');return Math.floor(n/12)*288+Math.floor(n%12/4)*100+(n%4)*30}
export function safePhoto(v){try{const u=new URL(v,location.href);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}}

// Regla comercial: Anime exclusivamente sobre polos negros.
export const colorsForCategory=category=>category==='anime'?COLOR_GROUPS.filter(g=>g.slug==='negro'):COLOR_GROUPS;
export const allowedModel=(category,color)=>colorsForCategory(category).some(g=>g.slug===color);
