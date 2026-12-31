// Keeps the workout log in this phone's own storage, behind the same small
// interface the page uses for its database.
{
const KEY='climb300-log',subs=[];
const read=()=>{const t=localStorage.getItem(KEY);return t?JSON.parse(t):{}};
const save=o=>localStorage.setItem(KEY,JSON.stringify(o));
const snap=()=>{const o=read();return{docs:Object.keys(o).map(id=>({id,data:()=>o[id]})),metadata:{fromCache:false}}};
const tell=()=>subs.forEach(f=>f(snap()));
const col={limit:()=>col,onSnapshot(f){subs.push(f);f(snap())},doc:k=>({
  async set(v){const o=read();o[k]=v;save(o);tell()},
  async delete(){const o=read();delete o[k];save(o);tell()}})};
window.claude={use:async n=>n==='db'?{collection:()=>col}:{id:async()=>'me'}};
addEventListener('storage',e=>{if(e.key===KEY)tell()});
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});

const valid=(k,v)=>{
  if(!/^2027-(0[1-9]|1[0-2])-([0-2]\d|3[01])$/.test(k)||!v||typeof v!=='object'||new Date(k+'T00:00:00Z').toISOString().slice(0,10)!==k)return null;
  const o={a:Array.isArray(v.a)?v.a.filter(x=>typeof x==='string'&&x).map(x=>x.slice(0,24)):[]};
  if(+v.m>=1&&+v.m<=1440)o.m=Math.round(+v.m);
  if(['Easy','Solid','Tough'].includes(v.e))o.e=v.e;
  if(typeof v.n==='string'&&v.n)o.n=v.n.slice(0,400);
  if(typeof v.at==='string')o.at=v.at;
  return o};
addEventListener('DOMContentLoaded',()=>{
  const $=i=>document.getElementById(i),say=t=>$('bk').textContent=t;
  const pl=n=>n+(n===1?" day":" days"),app=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
  $('hint').hidden=!!app;
  $('save').onclick=async()=>{
    const days=read(),n=Object.keys(days).length;if(!n)return say('There is nothing to back up yet.');
    const d=new Date(),name=`300-day-climb-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`;
    const file=new File([JSON.stringify({app:'climb300',days},null,1)],name,{type:'application/json'});
    if(navigator.canShare?.({files:[file]})){
      try{await navigator.share({files:[file]});say(`Backup of ${pl(n)} handed over.`)}catch(e){if(e.name!=='AbortError')say('The backup could not be shared. Try again.')}
      return}
    const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000);say(`Backup of ${pl(n)} downloaded.`)};
  $('pickf').onclick=()=>$('file').click();
  $('file').onchange=async()=>{const f=$('file').files[0];$('file').value='';if(!f)return;
    let days;try{const j=JSON.parse(await f.text());if(j.app!=='climb300'||!j.days)throw 0;days=j.days}catch{return say('That file is not a backup from this app.')}
    try{const o=read();let add=0,kept=0;
      for(const[k,v]of Object.entries(days)){const c=valid(k,v);if(!c)continue;if(o[k])kept++;else{o[k]=c;add++}}
      save(o);tell();say(`${pl(add)} restored.`+(kept?` ${pl(kept)} already in your log stayed as is.`:''))}
    catch{say('The backup could not be saved on this phone.')}}});
}
