'use strict';
window.startEngineering=function(client,dispatch){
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
 el(brand,'small','BRITISH MIDLAND ENGINEERING');el(brand,'h2',dispatch?'Incident board':'Aircraft engineering');
 const tools=div(head,'engRow'),mode=el(tools,'span','Checking','engBadge');
 btn(tools,'Refresh',()=>load());
 const info=el(host,'p','Loading technical records…','engInfo'),overview=div(host,'engOverview'),tabs=div(host,'engRow engTabs'),main=div(host);
 const dialog=el(host,'dialog');dialog.setAttribute('aria-label','Engineering details');
 const top=div(dialog,'engHead'),title=el(top,'h2');btn(top,'Close',()=>dialog.close());
 const body=div(dialog,'engBody'),notice=el(dialog,'p','','engInfo');notice.role='status';
 let data,serial=0,loadId=0,busy=false,page=dispatch?'Incidents':'Register',search='',filter='',offset=0,caseFilter='',query='';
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
  if(dispatch)link(links,'Fleet controls','/management/fleet/?aircraft='+encodeURIComponent(f.reg));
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
  if(dispatch)link(links,'Fleet controls','/management/fleet/?aircraft='+encodeURIComponent(d.reg));
  else link(links,'Dispatch board','/management/dispatch/?incident='+d.id);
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
 function render(){
  overview.replaceChildren();
  const count=key=>data.cases.filter(d=>d.state===key).length;
  const severity=key=>data.cases.filter(d=>lookup(d.code).severity===key).length;
  metrics(overview,dispatch?[['New',count('New')],['Acknowledged',count('Acknowledged')],['Escalated',count('Escalated')],['Priority reports',severity('Priority')]]:[['Aircraft with defects',data.fleet.filter(f=>f.outstanding).length],['Inspections',severity('Inspection')],['Deferred reports',severity('Deferred')],['Under maintenance',data.fleet.filter(f=>f.lifecycle==='CURRENT'&&f.availability==='MAINTENANCE').length]]);
  tabs.replaceChildren();
  for(const n of dispatch?['Incidents','Register']:['Register','Incidents']){
   const b=btn(tabs,n==='Register'?'Technical records':'Open advisories · '+data.cases.length,()=>{page=n;render()});b.setAttribute('aria-pressed',String(page===n))
  }
  btn(tabs,'Audit trail',()=>history());if(!dispatch)btn(tabs,'Settings',settings);
  link(tabs,dispatch?'Fleet control →':'Dispatch →',dispatch?'/management/fleet/':'/management/dispatch/');
  if(page==='Register')table();else incidents()
 }
 let first=true;
 async function load(saved=false){
  const id=++loadId;info.textContent='Refreshing engineering records…';
  try{
   const result=await rpc('board');if(id!==loadId)return;
   data=result;data.cases??=[];data.fleet??=[];const s=data.settings;
   mode.textContent=s.enabled?'Advisory only':'Disabled';
   info.textContent=(saved?'Saved. ':'')+'Simulated defects only · '+data.assessed+' assessed · '+data.historical+' historical · Last check '+fmt(s.last_run)+(Date.now()-Date.parse(s.last_run)>300000?' · Check scheduled worker':'');
   render();
   if(first){
    first=false;const params=new URLSearchParams(location.search),d=data.cases.find(v=>String(v.id)===params.get('incident'));
    if(dispatch&&d)review(d);
    if(!dispatch&&params.get('aircraft')){
     const q=document.getElementById('searchInput');q.value=params.get('aircraft');q.dispatchEvent(new Event('input'));q.scrollIntoView({block:'center'})
    }
   }
  }catch(e){
   if(id!==loadId)return;data=null;mode.textContent='Offline';overview.replaceChildren();tabs.replaceChildren();main.replaceChildren();
   info.textContent=(saved?'Saved. ':'')+(['PGRST202','42883'].includes(e.code)?'Engineering setup pending. Existing controls remain available.':'Engineering unavailable. Check management access and refresh.')
  }
 }
 document.getElementById(dispatch?'refresh':'refreshButton').addEventListener('click',()=>load());
 document.getElementById('fleetList')?.addEventListener('click',e=>{const b=e.target.closest('[data-tech-record]');if(!b)return;const f=data?.fleet.find(v=>v.reg===b.dataset.techRecord);if(f)record(f);else{host.scrollIntoView();load()}});
 client.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'){loadId++;serial++;dialog.close();host.replaceChildren();data=null}});
 load()
};
