'use strict';
const control50=(()=>{
 const pages={dashboard:'Overview',applications:'Applications',pilots:'Pilots',badges:'Awards',pireps:'Flight reports',reviews:'Review centre','live-operations':'Live operations',fleet:'Fleet',engineering:'Engineering',dispatch:'Inspection dispatch',vaa:'VATSIM',pilot:'Pilot record',pirep:'Flight report',report:'Flight review'};
 const parentPage={pilot:'pilots',pirep:'pireps',report:'reviews'};
 const node=(root,tag,text,cl)=>{const n=document.createElement(tag);if(cl)n.className=cl;if(text)n.textContent=text;root.append(n);return n};
 let sdk;
 function clientLibrary(){
  if(!sdk)sdk=new Promise((resolve,reject)=>{
   const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4';
   s.onload=()=>resolve(window.supabase);s.onerror=()=>{sdk=null;reject(Error('Connection unavailable'))};document.head.append(s)
  });
  return sdk
 }
 function create(host){
  const root=host.attachShadow({mode:'open'});
  const css=node(root,'link');css.rel='stylesheet';css.href='/connect/control50.css?v=51';
  const top=node(root,'div','','tools');
  const title=node(top,'div');node(title,'small','British Midland Group');const heading=node(title,'h1','Management');
  function button(to,label,action){const b=node(to,'button',label);b.type='button';b.onclick=action;return b}
  button(top,'Pilot TELEX',()=>{view('telex');if($('crewForm').hidden)$('crewKey').click()});
  const reload=button(top,'Refresh data',()=>show(path));
  const nav=node(root,'nav','','tabs');nav.setAttribute('aria-label','Management tools');
  const buttons={};
  for(const [key,label] of Object.entries(pages))if(!parentPage[key])buttons[key]=button(nav,label,()=>show(key));
  const picker=node(root,'select');picker.setAttribute('aria-label','Choose a management tool');
  for(const [key,b] of Object.entries(buttons))picker.add(new Option(b.textContent,key));
  picker.onchange=()=>show(picker.value);
  const surface=node(root,'div','','workspace');
  let path='dashboard',owner=null,dispose=()=>{},ticket=0;
  const clear=()=>{ticket++;for(const b of Object.values(buttons))b.querySelector("i")?.remove();for(const o of picker.options)o.textContent=pages[o.value];dispose();dispose=()=>{};owner=null;surface.replaceChildren();path='dashboard'};
  async function show(target){
   const s=current;if(!s||s!==owner)return;
   const url=new URL(target,'https://connect.invalid/');
   let key=url.pathname.split('/').filter(Boolean).pop()||'dashboard';
   if(!Object.hasOwn(pages,key))return;
   if(key==='dispatch'){key='engineering';url.searchParams.set('tab','dispatch')}
   const tab=key==='engineering'&&url.searchParams.get('tab')==='dispatch'?'dispatch':key;
   path=key+url.search;
   picker.value=parentPage[tab]||tab;
   if(host.getBoundingClientRect().top<0)host.scrollIntoView({block:'start'});
   const id=++ticket;dispose();
   const off=new AbortController(),timers=new Set(),cleanups=[];
   const valid=()=>ticket===id&&s===current&&s===owner;
   dispose=()=>{off.abort();for(const timer of timers)clearInterval(timer);for(const f of cleanups)f()};
   heading.textContent=key==='dashboard'?'Management':pages[tab];
   for(const [name,b] of Object.entries(buttons)){
    if(name===(parentPage[tab]||tab))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')
   }
   surface.replaceChildren();
   const waiting=node(surface,'p','Loading '+pages[tab].toLowerCase()+'…','loading');
   waiting.role='status';reload.disabled=true;
   function deny(){if(valid()){surface.replaceChildren();node(surface,'p','Management access could not be confirmed. Refresh or sign in again.','notice');reload.disabled=false}}
   try{
    const [lib,module,access]=await Promise.all([clientLibrary(),import('./tools50/'+key+'.js?v=51'),api('/rest/v1/management_users?select=active&user_id=eq.'+encodeURIComponent(s.uid)+'&active=eq.true&limit=1',s.token).then(r=>r.json())]);
    if(!valid())return;
    if(access[0]?.active!==true)return deny();
    const authKey='connect-control-'+crypto.randomUUID();
    const db=lib.createClient(endpoint,apiKey,{auth:{autoRefreshToken:false,detectSessionInUrl:false,storageKey:authKey,storage:{
     getItem:k=>valid()&&k===authKey?JSON.stringify(s.session49):null,setItem(){},removeItem(){}
    }},global:{fetch:(...args)=>valid()?fetch(...args):Promise.reject(Error('Management view closed'))}});
    cleanups.push(()=>{db.removeAllChannels();db.auth.stopAutoRefresh()});
    surface.replaceChildren();
    const panel=node(surface,'div','','module '+key);
    if(key==='live-operations'){const l=node(panel,'link');l.rel='stylesheet';l.href='/connect/leaflet.css'}
    const local=node(panel,'div','','content');
    // Keep the header associated with each cell when rows stack on tablets.
    const decorate=()=>{
     for(const list of local.querySelectorAll('[class$="-table-wrap"]')){
      const headers=[...list.querySelector('[class$="-table-header"]')?.children||[]].map(c=>c.textContent.trim());
      if(!headers.length)continue;
      for(const row of list.querySelectorAll('.pilot-row:not([data-labelled]),.review-row:not([data-labelled]),.pirep-row:not([data-labelled]),.flight-row:not([data-labelled]),.active-flight-row:not([data-labelled])')){
       [...row.children].forEach((cell,i)=>cell.dataset.label=headers[i]||'');
       row.dataset.labelled='1'
      }
     }
    };
    const observer=new MutationObserver(decorate);
    observer.observe(local,{childList:true,subtree:true});cleanups.push(()=>observer.disconnect());
    const navigate=link=>{if(!valid())return;const u=new URL(link,location.origin);if(u.pathname==='/connect/manage/')return deny();if(u.origin===location.origin&&u.pathname.startsWith('/connect/manage/'))show(u.pathname+u.search)};
    local.addEventListener('click',e=>{
     const a=e.target.closest('a[href]');if(!a||a.origin!==location.origin)return;
     if(a.pathname.startsWith('/connect/manage/')){e.preventDefault();navigate(a.href)}
     if(a.pathname.startsWith('/pilot-hub/')){e.preventDefault();view('resources')}
    });
    const context={badge(key,n){if(!valid())return;const b=buttons[key];b.querySelector('i')?.remove();if(parseInt(n)>0){const chip=node(b,'i',String(n),'count51');chip.setAttribute('aria-hidden','true')}picker.querySelector('option[value="'+key+'"]').textContent=pages[key]+(parseInt(n)>0?' ('+n+')':'')},db,local,valid,navigate,deny,signal:off.signal,query:url.search,
     interval(fn,ms){if(!valid())return;const t=setInterval(()=>{if(valid()&&!host.hidden&&!document.hidden)fn()},ms);timers.add(t);return t},
     dispose:f=>valid()?cleanups.push(f):f(),reload:()=>valid()&&show(path),
     tab(t){if(!valid())return;path='engineering'+t;const dispatch=t==='?tab=dispatch';picker.value=dispatch?'dispatch':'engineering';for(const k of ['engineering','dispatch']){if(k===(dispatch?'dispatch':'engineering'))buttons[k].setAttribute('aria-current','page');else buttons[k].removeAttribute('aria-current')}heading.textContent=pages[dispatch?'dispatch':'engineering']},
     byId:id=>local.querySelector('#'+CSS.escape(id)),pilot:s.pilot,firstName:s.firstName,show:key=>valid()&&show(key)};
    reload.disabled=false;
    await module.mount(context);decorate()
   }catch(e){if(valid()){surface.replaceChildren();node(surface,'p','Could not load this tool. Check your connection and try again.','notice');reload.disabled=false;console.error('Management tool',key,e.message)}}
  }
  return {open(s){if(!s)return;if(s!==owner){clear();owner=s;show('dashboard')}},clear}
 }
 return {create}
})();
