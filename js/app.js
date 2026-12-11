const cfg=window.WIKI_CONFIG||{API_URL:''};
const $=s=>document.querySelector(s);
let api=false;
async function getXml(url){
  const r=await fetch(url);
  if(!r.ok)throw new Error('No se pudo cargar '+url);
  const d=new DOMParser().parseFromString(await r.text(),'application/xml');
  if(d.querySelector('parsererror'))throw new Error('XML mal formado: '+url);
  return d;
}
async function render(){
  try{
    const [xml,xsl]=await Promise.all([getXml(api?cfg.API_URL+'/api/catalogo.xml':'../data/catalogo.xml'),getXml('../data/catalogo.xsl')]);
    const p=new XSLTProcessor();p.importStylesheet(xsl);
    $('#catalogo').replaceChildren(p.transformToFragment(xml,document));
    filtrar();
  }catch(e){$('#catalogo').textContent='Error: '+e.message}
}
function filtrar(){
  const q=$('#q').value.toLowerCase(),t=$('#tipo').value;let n=0;
  document.querySelectorAll('#catalogo .c').forEach(c=>{
    const ok=(!t||c.dataset.tipo===t)&&c.dataset.nombre.toLowerCase().includes(q);
    c.hidden=!ok;if(ok)n++;
  });
  $('#total').textContent=n+' personajes';
}
async function init(){
  try{const r=await fetch(cfg.API_URL+'/api/health',{cache:'no-store'});api=r.ok&&(await r.json()).ok}catch{api=false}
  document.body.classList.toggle('static',!api);
  $('#admin').hidden=!api;
  $('#modo').textContent=api?'Conectado al backend (SQLite)':'Modo estático (data/catalogo.xml)';
  await render();
}
['q','tipo'].forEach(i=>$('#'+i).addEventListener('input',filtrar));
init();

const msg=t=>{$('#msg').textContent=t};
async function call(metodo,url,cuerpo,token){
  const r=await fetch(cfg.API_URL+url,{method:metodo,headers:{'Content-Type':'application/json','x-admin-token':token},body:cuerpo?JSON.stringify(cuerpo):undefined});
  if(!r.ok)throw new Error((await r.json().catch(()=>({}))).error||r.status);
}
$('#form').addEventListener('submit',async e=>{
  e.preventDefault();
  const d=Object.fromEntries(new FormData(e.target)),t=d.token;delete d.token;
  try{await call('POST','/api/personajes',d,t);e.target.reset();msg('Personaje guardado');await render()}
  catch(x){msg('Error: '+x.message)}
});
$('#catalogo').addEventListener('click',async e=>{
  const b=e.target.closest('.del');
  if(!b||!confirm('¿Eliminar este personaje?'))return;
  const t=prompt('Token de administrador');if(!t)return;
  try{await call('DELETE','/api/personajes/'+b.dataset.id.slice(1),null,t);await render()}
  catch(x){alert('Error: '+x.message)}
});
