(function(){
'use strict';
const nav=document.querySelector('.clinic-tabs'),host=document.getElementById('moduleHost'),status=document.getElementById('moduleStatus'),message=document.getElementById('moduleMessage'),retry=document.getElementById('moduleRetry');
const registry=new Map(),loaded=new Map(),pending=new Map(),buttons=new Map();
let manifest=null,active=null,sequence=0;
Object.defineProperty(window,'ClinicModule',{value:Object.freeze({register(id,init){if(typeof init!=='function'||registry.has(id))throw new Error('Invalid module registration');registry.set(id,init);}}),writable:false,configurable:false});
function showStatus(text,failed=false){message.textContent=text;status.hidden=false;retry.hidden=!failed;}
function fileURL(item,name){return 'modules/'+item.id+'/'+name+'?v='+encodeURIComponent(item.version);}
function validate(data){
 if(data.schema!==1||!Array.isArray(data.modules)||!data.modules.length)throw Error('Invalid manifest');
 const ids=new Set();
 for(const m of data.modules){
  if(!m||typeof m.id!=='string'||! /^[a-z][a-z0-9-]*$/.test(m.id)||ids.has(m.id)||typeof m.label!=='string'||!m.label.trim()||typeof m.description!=='string'||!m.description.trim()||typeof m.version!=='string'||!m.version.trim())throw Error('Invalid module entry');
  ids.add(m.id);
 }
 if(!ids.has(data.default))throw Error('Invalid default');
 return data;
}
function script(item){
 return new Promise((resolve,reject)=>{
  const el=document.createElement('script');el.src=fileURL(item,'logic.js');el.async=true;
  el.onload=()=>{el.remove();resolve();};el.onerror=()=>{el.remove();reject(Error('Script unavailable'));};document.head.append(el);
 });
}
async function ensure(item){
 if(loaded.has(item.id))return loaded.get(item.id);
 if(pending.has(item.id))return pending.get(item.id);
 const task=(async()=>{
  let page;
  try{
   const response=await fetch(fileURL(item,'view.html'),{cache:'no-store'});
   if(!response.ok)throw Error('View unavailable');
   const template=document.createElement('template');template.innerHTML=await response.text();
   if(template.content.children.length!==1||template.content.firstElementChild.tagName!=='MAIN'||template.content.querySelector('script,iframe,object,embed'))throw Error('Invalid view');
   page=template.content.firstElementChild;
   const ids=[page,...page.querySelectorAll('[id]')].map(e=>e.id).filter(Boolean);
   // The root and all fields must have distinct IDs, including across loaded modules.
   if(!page.id||new Set(ids).size!==ids.length||ids.some(id=>document.getElementById(id)))throw Error('Duplicate module ID');
   page.hidden=true;host.append(page);
   await script(item);
   const init=registry.get(item.id);if(!init)throw Error('Module registration missing');
   init();loaded.set(item.id,page);return page;
  }catch(e){if(page)page.remove();registry.delete(item.id);throw e;}
 })();
 pending.set(item.id,task);
 try{return await task;}finally{pending.delete(item.id);}
}
async function select(id){
 const item=manifest.modules.find(m=>m.id===id);if(!item)return;
 active=id;const token=++sequence;
 for(const [key,button] of buttons)button.setAttribute('aria-pressed',String(key===id));
 for(const page of loaded.values())page.hidden=true;
 showStatus(item.label+' 불러오는 중입니다.');
 try{const page=await ensure(item);if(token!==sequence)return;page.hidden=false;status.hidden=true;}
 catch(e){if(token!==sequence)return;showStatus(item.label+' 모듈을 불러오지 못했습니다. 잠시 후 다시 시도하십시오.',true);}
}
async function start(){
 retry.hidden=true;
 try{
  const response=await fetch('modules.json',{cache:'no-store'});if(!response.ok)throw Error('Manifest unavailable');
  manifest=validate(await response.json());
  nav.replaceChildren();buttons.clear();
  for(const m of manifest.modules){const b=document.createElement('button');b.type='button';b.id='tab'+m.id.split('-').map(s=>s[0].toUpperCase()+s.slice(1)).join('');const [short,...rest]=m.label.split(' · ');const code=document.createElement('span');code.className='tab-code';code.textContent=short;const desc=document.createElement('span');desc.className='tab-desc';desc.textContent=rest.join(' · ')||m.description;b.append(code,desc);b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>select(m.id));nav.append(b);buttons.set(m.id,b);}
  document.querySelector('header p').textContent=manifest.modules.map(m=>m.description).join(' · ')+' 급여 및 치료 의사결정 지원';
  document.title='Internal Medicine Clinic | '+manifest.modules.map(m=>m.label.split(' · ')[0]).join(' · ');
  await select(manifest.default);
 }catch(e){manifest=null;showStatus('진료 영역 목록을 불러오지 못했습니다. 잠시 후 다시 시도하십시오.',true);}
}
retry.addEventListener('click',()=>manifest&&active?select(active):start());
start();
})();
