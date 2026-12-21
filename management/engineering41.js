'use strict';
window.startEngineering=function(client,jobsNow){
 const host=document.getElementById('eng40');
 const el=(p,t,v='',cls='')=>{const n=document.createElement(t);n.textContent=v??'—';n.className=cls;p.append(n);return n};
 const div=(p,c='')=>el(p,'div','',c);
 const btn=(p,text,click,c='')=>{const b=el(p,'button',text,c);b.type='button';b.onclick=click;return b};
 const link=(p,text,url)=>{const a=el(p,'a',text);a.href=url;return a};
 const fmt=v=>v?new Date(v).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'UTC'})+' UTC':'—';
 const hours=m=>Math.floor(m/60)+'h '+m%60+'m';
 const ref=d=>'ATL-'+String(d.id).padStart(5,'0');
 const text=v=>String(v||'').replaceAll('_',' ');
 const rpc=async(action,data={})=>{const r=await client.rpc('bmg_engineering_console',{p_action:action,p_data:data});if(r.error)throw r.error;return r.data};
 const head=div(host,'engHead'),brand=div(head);
 el(brand,'small','BRITISH MIDLAND ENGINEERING');el(brand,'h2','Engineering control');
 const tools=div(head,'engRow'),mode=el(tools,'span','Checking','engBadge');
 tools.append(document.getElementById('refresh'));link(tools,'Fleet control →','/management/fleet/');
 const info=el(host,'p','Loading technical records…','engInfo'),overview=div(host,'engOverview'),tabs=div(host,'engRow engTabs'),main=div(host);
 const dialog=el(host,'dialog');dialog.setAttribute('aria-label','Engineering details');
 const top=div(dialog,'engHead'),title=el(top,'h2');btn(top,'Close',()=>dialog.close());
 const body=div(dialog,'engBody'),notice=el(dialog,'p','','engInfo');notice.role='status';
 let data,serial=0,loadId=0,busy=false,page='overview',search='',filter='',offset=0,caseFilter='',query='';
 const lookup=code=>data.library.find(v=>v.code===code)||{};
 function open(name){serial++;title.textContent=name;body.replaceChildren();notice.textContent='';if(!dialog.open)dialog.showModal();dialog.scrollTop=0;return serial}
 dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
 function field(root,label,kind,value=''){
  const box=el(root,'label',label),input=el(box,kind==='select'||kind==='textarea'?kind:'input');
  if(input.tagName==='INPUT')input.type=kind;
  if(kind==='textarea'){input.rows=3;input.maxLength=1500}
  input.value=value;return input
 }
 function select(p,label,values,value=''){
  const b=field(p,label,'select');for(const [id,name] of values)b.add(new Option(name,id));b.value=value;return b
 }
 const pairs=arr=>arr.map(v=>[v,text(v)]);
 function metrics(p,list){const box=div(p,'engMetrics');for(const [name,v] of list){const b=div(box);el(b,'small',name);el(b,'strong',v)}}
 function row(root,items,action,label='View'){
  const group=div(root,'engItem');
  for(const [name,v,detail] of items){const item=div(group);el(item,'small',name);el(item,'strong',v);if(detail)el(item,'span',detail)}
  if(action)btn(group,label,action)
 }
 function pager(p,start,n,size,go){
  const bar=div(p,'engRow');
  if(start>0)btn(bar,'← Previous',()=>go(Math.max(0,start-size)));
  if(n)el(bar,'span',(start+1)+'–'+(start+n));
  if(n===size)btn(bar,'Next →',()=>go(start+size))
 }
 async function save(action,payload,note){
  if(busy)return;
  if(note.value.trim().length<3){notice.textContent='Add a note of at least three characters.';note.focus();return}
  busy=true;dialog.querySelectorAll('button').forEach(b=>b.disabled=true);notice.textContent='Saving…';
  try{await rpc(action,{...payload,note:note.value.trim()});dialog.close();await load(true)}
  catch(e){notice.textContent=e.message||'Save unconfirmed. Refresh before retrying.'}
  finally{busy=false;dialog.querySelectorAll('button').forEach(b=>b.disabled=false)}
 }
 function table(){
  main.replaceChildren();
  const filters=div(main,'engRow'),q=field(filters,'Find aircraft','search',search);q.placeholder='Registration, type or station';
  const opt=select(filters,'Show',[['','All aircraft'],['open','Open defects'],['active','Current fleet'],['held','Technical hold']],filter);
  const box=div(main);
  function show(){
   box.replaceChildren();
   const rows=data.fleet.filter(f=>(f.reg+' '+f.model+' '+f.station+' '+f.class_name).toLowerCase().includes(search.toLowerCase().trim())&&(!filter||filter==='open'&&f.outstanding||filter==='active'&&f.lifecycle==='CURRENT'||filter==='held'&&['TECH_HOLD','AWAITING_RELEASE'].includes(f.availability)));
   el(box,'p',rows.length+' aircraft · Hours from eligible ACARS reports');
   const slice=rows.slice(offset,offset+6);
   for(const f of slice)row(box,[['Aircraft',f.reg,f.model],['Station',f.station,text(f.lifecycle==='CURRENT'?f.availability:f.lifecycle)],['Airborne',hours(f.airborne),f.cycles+' cycles'],['Open defects',f.outstanding]],()=>record(f),'Technical log');
   pager(box,offset,slice.length,offset+6<rows.length?6:7,i=>{offset=i;show()})
  }
  q.oninput=()=>{search=q.value;offset=0;show()};opt.onchange=()=>{filter=opt.value;offset=0;show()};show()
 }
 async function record(f,start=0){
  const id=open(f.reg+' · '+(f.model||'Type unassigned'));
  const links=div(body,'engRow');btn(links,'Report defect',()=>manual(f,false));btn(links,'Record maintenance',()=>manual(f,true));
  btn(links,'Audit history',()=>history({reg:f.reg}));
  link(links,'Fleet controls','/management/fleet/?aircraft='+encodeURIComponent(f.reg));
  metrics(body,[['Block',hours(f.minutes)],['Airborne',hours(f.airborne)],['Cycles',f.cycles],['Reports',f.flights]]);
  el(body,'p',f.station+' · '+text(f.availability)+' · Last recorded maintenance '+fmt(f.last_service));
  el(body,'p',f.since_service+' cycles '+(f.last_service?'since maintenance':'on record')+' · Last flight '+fmt(f.last_flight));
  notice.textContent='Loading history…';
  try{
   const r=await rpc('record',{reg:f.reg,offset:start});if(serial!==id)return;notice.textContent='';
   const panels=div(body,'engRow engTabs'),content=div(body);
   function display(name){
    content.replaceChildren();for(const b of panels.children)b.setAttribute('aria-pressed',String(b.textContent===name));
    if(name==='Technical log')for(const d of r.log||[])incidentRow(content,d);
    if(name==='Maintenance'){
     for(const m of r.maintenance||[])row(content,[['Completed',fmt(m.completed)],['Work recorded',m.note,m.actor]]);
     for(const h of r.holds||[])row(content,[['Technical hold',fmt(h.placed_on_hold_at),h.location],['Reason',h.reason,text(h.status)],['Released',fmt(h.released_at)]])
    }
    if(name==='Utilisation'){
     for(const v of r.flights||[])row(content,[['Flight',v.flight_number,fmt(v.flown)],['Arrival',v.arrival,v.landing_rate_fpm==null?'—':v.landing_rate_fpm+' fpm'],['Airborne',hours(v.airborne),v.cycles+' cycles'],['Assessment',v.outcome||'Pending']]);
     pager(content,start,(r.flights||[]).length,25,n=>record(f,n))
    }
    if(!content.textContent)el(content,'p','No records in this section.')
   }
   for(const n of ['Technical log','Maintenance','Utilisation'])btn(panels,n,()=>display(n));display(start?'Utilisation':'Technical log')
  }catch{if(serial===id)notice.textContent='Could not load this record. Refresh and try again.'}
 }
 function manual(f,service){
  open(f.reg+' · '+(service?'Record completed maintenance':'Manual defect'));
  el(body,'p',service?'Records completed work and starts the advisory cooldown. Aircraft availability stays unchanged.':'Simulation only. This creates a new advisory for review.');
  const choices=data.library.filter(l=>l.family==='all'||l.family===f.family||l.family==='jet'&&['airbus','boeing'].includes(f.family)||l.family==='transport'&&['airbus','boeing','jet','atr'].includes(f.family)||l.family==='cargo'&&f.class_name==='EUROPEAN CARGO'||l.family==='prop'&&['piston','turboprop','atr'].includes(f.family));
  const code=service?null:select(body,'Defect',choices.map(l=>[l.code,'ATA '+l.ata+' · '+l.title]),choices[0]?.code);
  const note=field(body,service?'Work completed':'Observation','textarea');
  btn(body,service?'Record maintenance':'Submit advisory',()=>save(service?'service':'report',{reg:f.reg,code:code?.value},note),'engPrimary')
 }
 function incidentRow(p,d){
  const l=lookup(d.code);
  row(p,[['Reference',ref(d),d.reg+' · '+(d.station||'—')],['ATA '+l.ata,l.title,l.severity],['Status',d.state,fmt(d.opened)]],()=>review(d),'Review')
 }
 function incidents(){
  main.replaceChildren();const bar=div(main,'engRow'),q=field(bar,'Search incidents','search',query);
  q.placeholder='Aircraft, station, ATA or reference';
  const pick=select(bar,'Review status',[['','All open'],...pairs(['New','Acknowledged','Escalated'])],caseFilter);
  const box=div(main);
  function show(){
   box.replaceChildren();
   const priority=d=>d.state==='Escalated'?0:lookup(d.code).severity==='Priority'?1:2;
   for(const d of data.cases.filter(d=>(!caseFilter||caseFilter===d.state)&&[ref(d),d.reg,d.station,d.flight,lookup(d.code).ata,lookup(d.code).title].join(' ').toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>priority(a)-priority(b)))incidentRow(box,d);
   if(!box.children.length)el(box,'p',data.cases.length?'No matching incidents.':'No outstanding engineering advisories.')
  }
  q.oninput=()=>{query=q.value;show()};pick.onchange=()=>{caseFilter=pick.value;show()};show()
 }
 function review(d){
  const l=lookup(d.code),f=data.fleet.find(v=>v.reg===d.reg);
  open(ref(d)+' · '+d.reg);
  el(body,'small',(d.report?'AUTOMATED SIMULATION':'MANUAL REPORT')+' / '+d.state);
  el(body,'h3','ATA '+l.ata+' · '+l.title);
  metrics(body,[['Station',d.station],['Flight',d.flight],['Category',l.severity],['Fleet status',text(f?.availability)]]);
  el(body,'p',fmt(d.opened));el(body,'p',d.details);el(body,'strong','Suggested review');el(body,'p',l.recommendation);
  const links=div(body,'engRow');btn(links,'Audit trail',()=>history({id:d.id}));
  if(f)btn(links,'Aircraft record',()=>record(f));
  if(d.report)link(links,'Source PIREP','/management/report/?id='+encodeURIComponent(d.report));
  link(links,'Fleet controls','/management/fleet/?aircraft='+encodeURIComponent(d.reg));
  if(['Dismissed','Resolved'].includes(d.state))return;
  const actions=[['','Choose an action']];
  if(d.state==='New')actions.push(['Acknowledged','Acknowledge']);
  if(d.state!=='Escalated')actions.push(['Escalated','Escalate for management review']);
  actions.push(['Dismissed','Dismiss advisory'],['Resolved','Resolve and record completed maintenance']);
  const choice=select(body,'Management decision',actions),note=field(body,'Decision or completed work','textarea');
  el(body,'p','Escalation flags this report only. Holds, dispatch jobs and releases remain manual.');
  btn(body,'Save decision',()=>{if(!choice.value){notice.textContent='Select an action.';return}save('review',{id:d.id,version:d.version,state:choice.value},note)},'engPrimary')
 }
 async function history(scope={},start=0){
  const id=open('Engineering audit · '+(scope.reg||(scope.id?'ATL '+scope.id:'All aircraft')));notice.textContent='Loading…';
  try{
   const rows=await rpc('audit',{...scope,offset:start});if(id!==serial)return;
   notice.textContent=rows.length?'':'No further entries.';
   for(const r of rows){
    row(body,[['Recorded',fmt(r.at_time),r.actor],['Action',r.action,[r.reg,r.defect?'ATL '+r.defect:''].filter(Boolean).join(' · ')],['Notes',r.note]]);
    if(r.action==='Settings'&&r.data)el(body,'p',(r.data.enabled?'Advisory':'Disabled')+' · '+r.data.rate+'% · '+r.data.gap+' flights · '+r.data.cooldown+'h · Exclusions '+[...r.data.excluded_classes,...r.data.exempt].join(', '))
   }
   pager(body,start,rows.length,50,n=>history(scope,n))
  }catch{if(id===serial)notice.textContent='Unable to load audit trail.'}
 }
 function settings(){
  const c=data.settings;open('Engineering settings');
  el(body,'p','Simulation only. Disabling assessments skips new faults while continuing to record utilisation. No automatic grounding or release.');
  const form=el(body,'form'),grid=div(form,'engFields');
  const enabled=select(grid,'Mode',[['true','Advisory'],['false','Disabled']],String(c.enabled));
  function num(label,v,max,step=1){const n=field(grid,label,'number',v);n.min=0;n.max=max;n.step=step;n.required=true;return n}
  const rate=num('Base chance per flight (%)',c.rate,10,0.1),gap=num('Minimum intervening flights',c.gap,500),cool=num('Cooldown after maintenance (hours)',c.cooldown,720);
  el(form,'p','The base chance increases with recorded use, recent defects and simulated landing circumstances, up to 20%. An open defect prevents another automatic report.');
  const classes=div(form,'engRow');el(classes,'strong','Excluded classes');
  const boxes=[...new Set([...data.fleet.map(f=>f.class_name),...c.excluded_classes].filter(Boolean))].sort().map(v=>{
   const label=el(classes,'label',text(v)),box=el(label,'input');box.type='checkbox';box.value=v;box.checked=c.excluded_classes.includes(v);return box
  });
  const exempt=field(form,'Exempt registrations · comma separated','text',c.exempt.join(', ')),note=field(form,'Reason for change','textarea');
  el(form,'button','Save settings','engPrimary').type='submit';
  form.onsubmit=e=>{
   e.preventDefault();
   const regs=[...new Set(exempt.value.toUpperCase().split(/[,\s]+/).filter(Boolean))];
   if(regs.some(reg=>!data.fleet.some(f=>f.reg===reg)&&!c.exempt.includes(reg))){notice.textContent='Check the registration list against the fleet.';return}
   save('settings',{version:c.version,enabled:enabled.value==='true',rate:+rate.value,gap:+gap.value,cooldown:+cool.value,exempt:regs,excluded_classes:boxes.filter(b=>b.checked).map(b=>b.value)},note)
  }
 }
 host.insertBefore(tabs,overview);
 const jobsPanel=document.getElementById('jobs41');
 const names={overview:'Overview',defects:'Defect board',records:'Technical records',dispatch:'Dispatch',maintenance:'Maintenance',support:'Engineering fleet',settings:'Settings',audit:'Audit log'};
 const params=new URLSearchParams(location.search);
 let available=null,first=true;
 page=params.has('aircraft')?'records':params.has('incident')?'defects':Object.hasOwn(names,params.get('tab'))?params.get('tab'):'overview';
 jobsPanel.hidden=page!=='dispatch';
 const change=n=>{
  if(n==='audit'){history();return}
  if(n==='settings'){settings();return}
  page=n;window.history.replaceState(null,'','?tab='+n);render()
 };
 function render(){
  const aircraft=data.fleet.filter(f=>f.lifecycle==='CURRENT');
  const held=f=>['TECH_HOLD','AWAITING_RELEASE'].includes(f.availability);
  const activeJobs=jobsNow().filter(j=>['OPEN','CLAIMED'].includes(j.status));
  const priority=d=>d.state==='Escalated'||lookup(d.code).severity==='Priority';
  const badge=document.getElementById('incidentCount41');
  if(badge){badge.hidden=false;badge.textContent=data.cases.length;badge.title=data.cases.length+' open engineering advisories'}
  tabs.replaceChildren();main.replaceChildren();overview.replaceChildren();
  for(const [k,label] of Object.entries(names)){
   const b=btn(tabs,label,()=>change(k));b.dataset.tab=k;
   if(k==='audit'||k==='settings')b.setAttribute('aria-haspopup','dialog');
   else b.setAttribute('aria-pressed',String(page===k))
  }
  jobsPanel.hidden=page!=='dispatch';
  overview.hidden=page!=='overview';main.hidden=page==='dispatch';
  if(page==='dispatch')return;
  if(page==='records')return table();
  if(page==='defects')return incidents();
  if(page==='overview'){
   metrics(overview,[['Available aircraft',aircraft.filter(f=>f.availability==='AVAILABLE').length],['Deferred reports',data.cases.filter(d=>lookup(d.code).severity==='Deferred').length],['Technical hold',aircraft.filter(held).length],['Maintenance',aircraft.filter(f=>f.availability==='MAINTENANCE').length],['Open / claimed jobs',activeJobs.length],['Available Tech Ops pilots',available??'—']]);
   el(overview,'p',available==null?'Live Tech Ops pilot count unavailable.':'Online Tech Ops members with no current flight or claimed mission.','muted');
   const h=div(main,'engRow');el(h,'h3','Review queue');btn(h,'All advisories · '+data.cases.length,()=>change('defects'));
   const pending=[...data.cases].sort((a,b)=>Number(priority(b))-Number(priority(a)));
   for(const d of pending.slice(0,4))incidentRow(main,d);
   if(!pending.length)el(main,'p','No outstanding advisories.');
   const j=div(main,'engRow');el(j,'h3','Engineering missions');btn(j,'Open dispatch',()=>change('dispatch'));
   if(!activeJobs.length)el(main,'p','No open or claimed missions.');
   for(const m of activeJobs)row(main,[['Support',m.support_registration,m.departure+' → '+m.destination],['Grounded',m.grounded_registration],['Assignment',text(m.status),m.claimed_pilot_id||'Unassigned']],()=>change('dispatch'),'Dispatch');
   return
  }
  const support=page==='support';
  const list=aircraft.filter(f=>support?f.class_name==='TECH_OPS':held(f)||f.availability==='MAINTENANCE'||data.cases.some(d=>d.reg===f.reg&&lookup(d.code).severity==='Inspection'));
  el(main,'h3',support?'Support aircraft':'Maintenance and inspections');
  el(main,'p',support?'A mission reservation is shown alongside the recorded fleet status.':'An advisory inspection does not ground an aircraft. Holds and releases are managed in Fleet.');
  if(!list.length)el(main,'p','No matching aircraft.');
  for(const f of list){
   const j=activeJobs.find(m=>(support?m.support_registration:m.grounded_registration)===f.reg);
   row(main,[['Aircraft',f.reg,f.model],['Station',f.station,text(f.availability)],['Mission',j?text(j.status):'None',j?j.departure+' → '+j.destination:null],['Open reports',f.outstanding]],()=>record(f),'Technical log')
  }
 }
 async function load(saved=false){
  const id=++loadId;info.textContent='Refreshing engineering records…';
  try{
   const result=await rpc('board');if(id!==loadId)return;
   data=result;data.cases??=[];data.fleet??=[];const s=data.settings;
   mode.textContent=s.enabled?'Advisory only':'Disabled';
   info.textContent=(saved?'Saved. ':'')+'Simulated defects only · '+data.assessed+' assessed · '+data.historical+' historical · Last check '+fmt(s.last_run)+(Date.now()-Date.parse(s.last_run)>300000?' · Check scheduled worker':'');
   if(page==='settings'||page==='audit'){const initial=page;page='overview';change(initial)}
   render();
   if(first){
    first=false;const d=data.cases.find(v=>String(v.id)===params.get('incident')),f=data.fleet.find(v=>v.reg===params.get('aircraft'));
    if(d)review(d);else if(f)record(f);else if(params.has('aircraft')||params.has('incident'))info.textContent+=' · Requested record unavailable or already closed.'
   }
   rpcCount().then(n=>{if(id===loadId){available=n;if(page==='overview'&&data)render()}});
  }catch(e){
   if(id!==loadId)return;data=null;mode.textContent='Offline';overview.replaceChildren();tabs.replaceChildren();main.replaceChildren();jobsPanel.hidden=false;
   info.textContent='Engineering records unavailable. Existing manual dispatch controls remain available.'
  }
 }
 async function rpcCount(){
  try{const r=await client.rpc('bmg_engineering_availability',{});return !r.error&&Number.isInteger(r.data)?r.data:null}catch{return null}
 }
 document.getElementById('refresh').addEventListener('click',()=>load());
 document.addEventListener('jobs41',()=>{if(data&&['support','overview','maintenance'].includes(page))render()});


 client.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'){loadId++;serial++;dialog.close();host.replaceChildren();data=null}});
 load()
};
