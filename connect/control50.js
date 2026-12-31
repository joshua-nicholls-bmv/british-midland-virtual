'use strict';
const control50=(()=>{
 const pages={admin:'Company tools',dashboard:'Dashboard',applications:'Applications',pilots:'Pilot directory',badges:'Awards',pireps:'Flight reports',reviews:'Review centre','live-operations':'Live operations',fleet:'Fleet',engineering:'Engineering',dispatch:'Inspection dispatch',vaa:'VATSIM Activity',pilot:'Pilot record',pirep:'Flight report',report:'Flight review'};
 const parentPage={admin:'dashboard',pilot:'pilots',pirep:'pireps',report:'reviews'};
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
  const css=node(root,'link');css.rel='stylesheet';css.href='/connect/control50.css?v=82';
  const top=node(root,'div','','tools');
  const title=node(top,'div');node(title,'small','British Midland Group');const heading=node(title,'h1','Management');
  function button(to,label,action){const b=node(to,'button',label);b.type='button';b.onclick=action;return b}
  button(top,'Company tools',()=>show('admin'));button(top,'Pilot TELEX',()=>{view('telex');if($('crewForm').hidden)$('crewKey').click()});
  let refreshTarget;
  const reload=button(top,'Refresh',()=>{
   if(refreshTarget?.isConnected){if(!refreshTarget.disabled)refreshTarget.click();return}
   show(path)
  });
  const groups=[["Dashboard",["dashboard"]],["Fleet and Engineering",["fleet","engineering"]],["Flight Operations",["live-operations","pireps","reviews"]],["Pilots",["pilots","applications","badges"]],["VATSIM Activity",["vaa"]]];
  const rail=node(root,'nav','','groups52 tabs');rail.setAttribute('aria-label','Management sections');
  const chooser=node(root,'select');chooser.setAttribute('aria-label','Management section');
  const nav=node(root,'nav','','children52 tabs');nav.setAttribute('aria-label','Management tools');
  const buttons={},heads={},options={};
  for(const [label,keys] of groups){
   const id=keys[0];
   heads[id]=button(rail,label,e=>{
    if(id==='fleet'&&e.target.closest('.count51')){openDue();return}
    if(path!==id)show(id)
   });
   options[id]=new Option(label,id);chooser.add(options[id]);
   for(const key of keys)buttons[key]=button(nav,pages[key],e=>{
    if(key==='engineering'&&e.target.closest('.count51')){openDue();return}
    if(path!==key)show(key)
   })
  }
  chooser.onchange=()=>show(chooser.value);
  function sync52(key){
   const [label,keys]=groups.find(g=>g[1].includes(key));
   chooser.value=keys[0];nav.hidden=keys.length===1;
   nav.setAttribute('aria-label',label+' tools');
   for(const [name,b] of Object.entries(heads)){
    if(name===keys[0])b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')
   }
   for(const [name,b] of Object.entries(buttons)){
    b.hidden=!keys.includes(name);
    if(name===key)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')
   }
  }
  function openDue(){
   const list=surface.querySelector('.inspectionAlerts58');
   if(list){list.scrollIntoView({block:'center'});list.focus({preventScroll:true})}
   else show('engineering?tab=overview&focus=due')
  }
  function counts52(){
   for(const [label,keys] of groups){
    const id=keys[0],h=heads[id];
    h.querySelector('i')?.remove();
    const n=keys.map(k=>buttons[k].querySelector('i')?.textContent).find(Boolean);
    if(n)node(h,'i',n,'count51').setAttribute('aria-hidden','true');
    if(id==='fleet'){
     for(const b of [h,buttons.engineering]){
      const chip=b.querySelector('i.count51');
      if(chip){
       chip.textContent=parseInt(n)+' due';
       chip.removeAttribute('aria-hidden');
       chip.title='Show aircraft due or overdue for inspection';
      }
     }
    }
    options[id].textContent=label+(n?' ('+parseInt(n)+(id==='fleet'?(parseInt(n)===1?' inspection due':' inspections due'):'')+')':'')
   }
  }
  function link53(){if(owner===current&&owner)history.replaceState(null,'','#manage/'+path)}
  const surface=node(root,'div','','workspace');
  let path='dashboard',owner=null,dispose=()=>{},ticket=0;
  const clear=()=>{ticket++;for(const b of Object.values(buttons))b.querySelector("i")?.remove();counts52();dispose();dispose=()=>{};owner=null;surface.replaceChildren();path='dashboard'};
  async function show(target){
   const s=current;if(!s||s!==owner)return;
   const url=new URL(target,'https://connect.invalid/');
   let key=url.pathname.split('/').filter(Boolean).pop()||'dashboard';
   if(!Object.hasOwn(pages,key))return;
   if(key==='dispatch'){key='engineering';url.searchParams.set('tab','dispatch')}
   const tab=key;
   path=key+url.search;link53();
   sync52(parentPage[tab]||tab);
   if(host.getBoundingClientRect().top<0)host.scrollIntoView({block:'start'});
   const id=++ticket;dispose();
   const off=new AbortController(),timers=new Set(),cleanups=[];
   const valid=()=>ticket===id&&s===current&&s===owner;
   dispose=()=>{off.abort();for(const timer of timers)clearInterval(timer);for(const f of cleanups)f()};
   refreshTarget=null;reload.hidden=false;
   heading.textContent=key==='dashboard'?'Management':pages[tab];
   for(const [name,b] of Object.entries(buttons)){
    if(name===(parentPage[tab]||tab))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')
   }
   const detail=['pilot','report','pirep'].includes(key);
   const backdrop=detail?surface.querySelector(':scope > .module'):null;
   if(backdrop)backdrop.inert=true;
   else surface.replaceChildren();
   const waiting=node(surface,'p','Loading '+pages[tab].toLowerCase()+'…','loading');
   waiting.role='status';reload.disabled=true;
   function deny(){if(valid()){surface.replaceChildren();node(surface,'p','Management access could not be confirmed. Refresh or sign in again.','notice');reload.disabled=false}}
   try{
    const [lib,module,access]=await Promise.all([clientLibrary(),import('./tools50/'+key+'.js?v=81'),api('/rest/v1/management_users?select=active&user_id=eq.'+encodeURIComponent(s.uid)+'&active=eq.true&limit=1',s.token).then(r=>r.json())]);
    if(!valid())return;
    if(access[0]?.active!==true)return deny();
    const authKey='connect-control-'+crypto.randomUUID();
    const db=lib.createClient(endpoint,apiKey,{auth:{autoRefreshToken:false,detectSessionInUrl:false,storageKey:authKey,storage:{
     getItem:k=>valid()&&k===authKey?JSON.stringify(s.session49):null,setItem(){},removeItem(){}
    }},global:{fetch:(...args)=>valid()?fetch(...args):Promise.reject(Error('Management view closed'))}});
    cleanups.push(()=>{db.removeAllChannels();db.auth.stopAutoRefresh()});
    waiting.remove();
    let targetRoot=surface;
    if(['pilot','report','pirep'].includes(key)){
     const drawer=node(surface,'dialog','','record57');
     drawer.setAttribute('aria-label',pages[key]);
     const strip=node(drawer,'div','','drawerTop');
     node(strip,'h2',pages[key]);
     const back=()=>show(parentPage[key]);
     button(strip,'Close',back);
     drawer.oncancel=e=>{e.preventDefault();back()};
     cleanups.push(()=>drawer.close());
     drawer.showModal();targetRoot=drawer
    }
    const panel=node(targetRoot,'div','','module '+key);
    if(key==='live-operations'){const l=node(panel,'link');l.rel='stylesheet';l.href='/connect/leaflet.css'}
    const local=node(panel,'div','','content');
    // Keep the header associated with each cell when rows stack on tablets.
    const decorate=()=>{
     for(const table of local.querySelectorAll('.vaa-table table')){
      const columns=[...table.querySelectorAll('thead th')].map(h=>h.textContent.trim());
      if(!columns.length)continue;
      for(const row of table.querySelectorAll('tbody tr:not([data-vlabels])')){
       if(row.cells.length!==columns.length)continue;
       [...row.cells].forEach((cell,i)=>cell.dataset.label=columns[i]);
       row.dataset.vlabels='1'
      }
     }
     for(const list of local.querySelectorAll('[class$="-table-wrap"]')){
      const headers=[...list.querySelector('[class$="-table-header"]')?.children||[]].map(c=>c.textContent.trim());
      if(!headers.length)continue;
      for(const row of list.querySelectorAll('.pilot-row:not([data-labelled]),.review-row:not([data-labelled]),.pirep-row:not([data-labelled]),.flight-row:not([data-labelled]),.active-flight-row:not([data-labelled])')){
       [...row.children].forEach((cell,i)=>cell.dataset.label=headers[i]||'');
       row.dataset.labelled='1'
      }
     }
    };
    const observer=new MutationObserver(changes=>{
     // Ignore map tiles, clocks and unrelated updates. Label only refreshed tables.
     for(const change of changes){
      if(change.target.closest?.('#liveMap'))continue;
      if(change.target.closest?.('[class$="-table-wrap"],.vaa-table')||
         [...change.addedNodes].some(n=>n.nodeType===1&&(n.matches('[class$="-table-wrap"],.vaa-table')||n.querySelector('[class$="-table-wrap"],.vaa-table')))){
       decorate();break
      }
     }
    });
    observer.observe(local,{childList:true,subtree:true});cleanups.push(()=>observer.disconnect());
    const navigate=link=>{if(!valid())return;const u=new URL(link,location.origin);if(u.pathname==='/connect/manage/')return deny();if(u.origin===location.origin&&u.pathname.startsWith('/connect/manage/'))show(u.pathname+u.search)};
    local.addEventListener('click',e=>{
     const a=e.target.closest('a[href]');if(!a||a.origin!==location.origin)return;
     if(a.pathname.startsWith('/connect/manage/')){e.preventDefault();navigate(a.href)}
     if(a.pathname.startsWith('/pilot-hub/')){e.preventDefault();view('resources')}
    });
    const context={badge(key,n){if(!valid())return;const b=buttons[key];b.querySelector('i')?.remove();if(parseInt(n)>0){const chip=node(b,'i',String(n),'count51');chip.setAttribute('aria-hidden','true')}counts52()},db,local,valid,navigate,deny,signal:off.signal,query:url.search,
     interval(fn,ms){if(!valid())return;let running=false;const t=setInterval(async()=>{
      if(running||!valid()||document.hidden||!host.getClientRects().length)return;
      running=true;try{await fn()}catch(e){if(valid())console.warn('Management refresh failed',key)}finally{running=false}
     },ms);timers.add(t);return t},
     dispose:f=>valid()?cleanups.push(f):f(),reload:()=>valid()&&show(path),
     tab(t){if(!valid())return;path='engineering'+t;link53();sync52('engineering');heading.textContent=pages.engineering},
     byId:id=>local.querySelector('#'+CSS.escape(id)),pilot:s.pilot,firstName:s.firstName,show:key=>valid()&&show(key)};
    reload.disabled=false;
    await module.mount(context);decorate();
    if(valid()&&!detail){
     refreshTarget=[...local.querySelectorAll('button')].find(b=>!b.closest('dialog')&&/^refresh( |$)/i.test(b.textContent.trim())&&(!b.closest('[hidden]')||b.id==='refresh'));
     if(refreshTarget){
      refreshTarget.hidden=true;
      const update=()=>{if(valid())reload.disabled=refreshTarget.disabled};
      const state=new MutationObserver(update);state.observe(refreshTarget,{attributes:true,attributeFilter:['disabled']});cleanups.push(()=>state.disconnect());update()
     }
    }
    if(valid()&&['pilot','pirep','report'].includes(key)){
     const copy=button(local,'Copy record link',async()=>{try{await navigator.clipboard.writeText(location.href);copy.textContent='Link copied'}catch{copy.textContent='Copy the address from your browser'}});targetRoot.querySelector('.drawerTop').insertBefore(copy,targetRoot.querySelector('.drawerTop button'))
    }
   }catch(e){if(valid()){surface.replaceChildren();node(surface,'p','Unable to load this page. Check your connection and select Refresh data.','notice');reload.disabled=false;console.error('Management tool',key,e.message)}}
  }
  return {goto53:show,open(s){if(!s)return;if(s!==owner){clear();owner=s;show('dashboard')}},clear}
 }
 return {create,clientLibrary}
})();

;(()=>{
 const panel=document.getElementById('maintenance66')
 if(!panel)return
 const pick=panel.querySelector('select'),list=panel.querySelector('div'),status=panel.querySelector('p')
 let session,seq=0,last=0
 const add=(node,tag,text)=>{const n=document.createElement(tag);n.textContent=text;node.append(n);return n}
 const stamp=t=>new Date(t).toISOString().slice(0,16).replace('T',' ')+' UTC'
 function tick(){
  for(const n of list.querySelectorAll('[data-due]')){
   const mins=Math.ceil((Date.parse(n.dataset.due)-Date.now())/60000)
   n.textContent=mins>0?Math.floor(mins/60)+'h '+mins%60+'m to planned check · '+stamp(n.dataset.due):'Timer elapsed · awaiting confirmation'
  }
 }
 async function load(){
  if(!current||!panel.open||!panel.getClientRects().length)return
  const id=++seq,s=session=current,reg=pick.value
  last=Date.now();status.textContent='Checking Engineering…'
  try{
   const b=await (await api('/rest/v1/rpc/bmg_pilot_engineering66',s.token,{p_reg:reg||null})).json()
   if(id!==seq||s!==current)return
   list.replaceChildren()
   if(!b?.records)throw Error()
   pick.replaceChildren(new Option('Current work',''),...(b.registrations||[]).map(r=>new Option(r,r)))
   pick.value=reg
   const k=b.credits
   status.textContent=k+' verified engineering flights · '+(k>=10?'Engineering veteran':k>=5?'Hangar regular':k?'First callout':'First callout unlocks after one flight')
   if(!b.records.length)add(list,'p','No maintenance recorded for this selection.')
   for(const w of b.records){
    const card=add(list,'article','')
    add(card,'small',w.station+' · '+w.category+(w.hold?' · WO-'+w.hold:''))
    add(card,'h3',w.reg+' · '+w.stage)
    if(!w.finished&&w.due&&w.stage!=='Awaiting release'){
     add(card,'strong','').dataset.due=w.due
     if(!w.auto_release)add(card,'p','Manual release required')
    }
    const d=add(card,'details','');add(d,'summary','Maintenance timeline')
    const events=[[w.opened,w.hold?'Hold opened':'Inspection started'],...(w.events||[])]
    if(w.started&&w.hold&&!events.some(e=>e[1]==='Under repair'))events.push([w.started,'Repair started'])
    if(w.finished&&!events.some(e=>e[1]==='Completed'))events.push([w.finished,w.stage])
    for(const [t,label] of events.filter(e=>e[0]).sort((a,b)=>Date.parse(a[0])-Date.parse(b[0])))add(d,'p',stamp(t)+' · '+label)
   }
   tick()
  }catch{if(s===current&&id===seq){status.textContent='Maintenance unavailable. Refresh to retry.';list.replaceChildren()}}
 }
 pick.onchange=()=>{list.replaceChildren();load()}
 panel.ontoggle=()=>{if(panel.open)load()}
 panel.querySelector('button').onclick=load
 setInterval(()=>{
  if(session!==current){session=current;seq++;panel.open=false;pick.replaceChildren(new Option('Current work',''));list.replaceChildren();status.textContent=''}
  if(panel.open&&!document.hidden&&panel.getClientRects().length){tick();if(Date.now()-last>=60000)load()}
 },1000)
})()


