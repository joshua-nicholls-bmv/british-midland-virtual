export async function mount(ctx50){
ctx50.local.innerHTML="<div id=\"authGate\" class=\"auth-gate\"><div class=\"auth-gate-inner\"><div class=\"auth-mark\">BM</div><span>TECHNICAL OPERATIONS</span><small id=\"authMessage\">VERIFYING MANAGEMENT ACCESS</small><p><a href=\"./\">Return to sign in</a></p></div></div>\n<main id=\"dispatchApp\" class=\"dispatch hidden\"><div hidden><span id=\"managementName\"></span><span id=\"managerName\"></span><span id=\"managementRole\"></span><button id=\"signOutButton\"></button></div>\n<div id=\"message\" role=\"status\" aria-live=\"polite\"></div>\n<section id=\"eng40\" aria-label=\"British Midland Engineering\"><button id=\"refresh\">Refresh</button></section>\n<div id=\"jobs41\"><section class=\"panel\"><div class=\"panel-header\"><div><span class=\"panel-kicker\">TECHNICAL RESPONSE</span><h3>Mobile and return flights</h3></div></div><form id=\"createForm\" class=\"dispatch-form\">\n<label>Grounded aircraft<select id=\"grounded\" required=\"\"></select></label><label>Support aircraft<select id=\"support\" required=\"\"></select></label><label>Departure (IATA or ICAO)<input id=\"departure\" required=\"\" pattern=\"[A-Za-z]{3,4}\" maxlength=\"4\"></label>\n<label class=\"wide\">Pilot briefing<textarea id=\"briefing\" required=\"\" maxlength=\"1500\" rows=\"3\" placeholder=\"Describe the response required. Pilots will see this briefing in ACARS.\"></textarea></label>\n<p class=\"wide muted\">Destination comes from the grounded aircraft’s recorded location. Support aircraft must be CURRENT, AVAILABLE and in the TECH_OPS fleet. Open jobs reserve the support aircraft within this job board.</p>\n<button type=\"submit\">CREATE JOB</button></form></section>\n<section class=\"panel\"><div class=\"panel-header\"><div><span class=\"panel-kicker\">BMA100S–BMA199S</span><h3>Dispatch jobs</h3></div></div><div id=\"jobs\" class=\"job-list\"></div></section>\n<p class=\"muted\">Active pilots can claim available engineering flights in ACARS.</p><p class=\"muted\">The team must arrive before work begins. Automatic release depends on the work order and final checks.</p></div></main>";
'use strict';
ctx50.startEngineering=function(client,jobsNow){
 const host=ctx50.byId('eng40');
 const el=(p,t,v='',cls='')=>{const n=document.createElement(t);n.textContent=v??'—';n.className=cls;p.append(n);return n};
 const div=(p,c='')=>el(p,'div','',c);
 const btn=(p,text,click,c='')=>{const b=el(p,'button',text,c);b.type='button';b.onclick=click;return b};
 const link=(p,text,url)=>{const a=el(p,'a',text);a.href=url;return a};
 const fmt=v=>v?new Date(v).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'UTC'})+' UTC':'—';
 const hours=m=>Math.floor(m/60)+'h '+m%60+'m';
 const ref=d=>'ATL-'+String(d.id).padStart(5,'0');
 const text=v=>String(v||'').replaceAll('_',' ');
 const rpc=async(action,data={})=>{const r=await client.rpc('bmg_engineering_console',{p_action:action,p_data:data});if(r.error)throw r.error;return r.data};
 const style84=el(host,'style',"#eng40 .hub84{container-type:inline-size;--border84:var(--line,#ccd9e5);--card84:var(--panel,#fff);--dim84:var(--muted,#47627b);--link84:var(--link,#11496f);color:var(--ink,#082744)}\n#eng40 .hub84 :is(.inspectionAlerts58,.progress84,.feed84){background:var(--card84);border:1px solid var(--border84);border-radius:14px;overflow:hidden;margin:16px 0;padding:0;scroll-margin-top:100px}\n#eng40 .hub84 .head84{display:flex;align-items:center;justify-content:space-between;gap:8px;background:#092947;color:white;border-left:5px solid #d82941;padding:13px 18px}\n#eng40 .hub84 .progress84 .head84{border-color:#3798bd}\n#eng40 .hub84 .feed84 .head84{border-color:#26a084}\n#eng40 .hub84 .head84 h3{color:white;font-size:1.1rem;margin:0}\n#eng40 .hub84 .head84 span{border-radius:20px;background:#ffffff21;padding:3px 12px;font-weight:700}\n#eng40 .hub84 .head84 button{color:#092947;background:white;border-radius:9px;padding:8px 14px}\n#eng40 .entry84,#eng40 .event84{display:grid;align-items:center;grid-template-columns:minmax(125px,1fr) minmax(0,2.8fr) minmax(142px,auto);gap:15px;padding:17px;border-bottom:1px solid var(--border84);overflow-wrap:anywhere}\n#eng40 .entry84:last-child,#eng40 .event84:last-child{border:0}\n#eng40 .entry84 small,#eng40 .event84 small{display:block;color:var(--dim84);font-size:.9rem;margin-top:4px;line-height:1.45}\n#eng40 .entry84 .reg45{color:var(--link84);font-size:1rem;font-weight:750}\n#eng40 .entry84 .engPrimary{width:100%;min-height:44px;border-radius:9px;background:#103b60;color:#fff}\n#eng40 .entry84 .engPrimary:hover{background:#185786}\n#eng40 .event84{grid-template-columns:minmax(135px,1fr) minmax(85px,.6fr) 2fr;padding-block:12px}\n#eng40 .hub84 :is(.progress84,.inspectionAlerts58,.feed84)>p{padding:14px 18px;margin:0}\n#eng40 .entry84 summary{cursor:pointer;margin:8px 0;color:var(--link84);font-weight:650}\n.steps84{display:grid;gap:6px;padding:10px 12px;border-left:3px solid #457da7;margin:12px 0}\n.steps84 span[data-step=now]{font-weight:750;color:var(--link,#0d4776)}\n.steps84 span[data-step=done]{color:var(--ink,#163c50)}\n.steps84 span[data-step=later]{color:var(--muted,#536c84)}\n.eta84{display:flex;gap:6px 14px;flex-wrap:wrap;font-variant-numeric:tabular-nums}\n#eng40>.engTabs{display:flex;flex-wrap:wrap;gap:6px}\n#eng40>.engTabs button{flex:1 1 125px;min-height:44px;white-space:normal}\n@container(max-width:670px){\n #eng40 .entry84,#eng40 .event84{grid-template-columns:1fr;gap:8px;padding:14px}\n #eng40 .entry84>div:first-child{display:flex;align-items:center;gap:12px;flex-wrap:wrap}\n #eng40 .entry84 small{margin:0}\n}\n");
 const head=div(host,'engHead'),brand=div(head);
 head.classList.add('summary57');
 const tools=div(head,'engRow'),mode=el(tools,'span','Checking','engBadge');
 tools.append(ctx50.byId('refresh'));
 const info=el(host,'p','Loading technical records…','engInfo'),overview=div(host,'engOverview'),tabs=div(host,'engRow engTabs'),main=div(host);
 brand.append(info);host.insertBefore(tabs,head);
 const dialog=el(host,'dialog','','record57');dialog.setAttribute('aria-label','Engineering details');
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
  for(const [name,v,detail] of items){const item=div(group);el(item,'small',name);const ac=name==='Aircraft'&&data?.fleet?.find(f=>f.reg===v);if(ac)btn(item,v,()=>record(ac),'reg45');else el(item,'strong',v);if(detail)el(item,'span',detail)}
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
  try{if(!await crew53.ask('Confirm '+action+' for '+(payload.reg||'this engineering record')+'?')||!ctx50.valid())return;await rpc(action,{...payload,note:note.value.trim()});dialog.close();await load(true)}
  catch(e){notice.textContent=e.message||'Save unconfirmed. Refresh before retrying.'}
  finally{busy=false;dialog.querySelectorAll('button').forEach(b=>b.disabled=false)}
 }
 function table(){
  main.replaceChildren();
  const filters=div(main,'engRow'),q=field(filters,'Find aircraft','search',search);q.placeholder='Registration, type or station';
  const opt=select(filters,'Show',[['','All aircraft'],['available','Serviceable'],['open','Open defects'],['active','Current fleet'],['grounded','Grounded'],['held','Hold or awaiting release']],filter);
  const box=div(main);
  function show(){
   box.replaceChildren();
   const rows=data.fleet.filter(f=>(f.reg+' '+f.model+' '+f.station+' '+f.class_name).toLowerCase().includes(search.toLowerCase().trim())&&(!filter||filter==='available'&&f.lifecycle==='CURRENT'&&f.availability==='AVAILABLE'||filter==='open'&&f.outstanding||filter==='active'&&f.lifecycle==='CURRENT'||filter==='grounded'&&grounded48(f)||filter==='held'&&['TECH_HOLD','AWAITING_RELEASE'].includes(f.availability)));
   el(box,'p',rows.length+' aircraft · Hours from eligible ACARS reports');
   const slice=rows.slice(offset,offset+6);
   for(const f of slice)row(box,[['Aircraft',f.reg,f.model],['Station',f.station,f.lifecycle==='CURRENT'?status45(f):text(f.lifecycle)],['Airborne',hours(f.airborne),f.cycles+' cycles'],['Open defects',f.outstanding]],()=>record(f),'Technical log');
   pager(box,offset,slice.length,offset+6<rows.length?6:7,i=>{offset=i;show()})
  }
  q.oninput=()=>{search=q.value;offset=0;show()};opt.onchange=()=>{filter=opt.value;offset=0;show()};show()
 }
 async function record(f,start=0){
  const id=open(f.reg+' · '+(f.model||'Type unassigned'));
  const next=div(body,'summary42');next.textContent='Checking inspection and assignment…';aircraft45(f,next);
  const links=div(body,'engRow');btn(links,'Reliability',()=>reliability64(f.reg));btn(links,'Report defect',()=>manual(f,false));btn(links,'Record maintenance',()=>manual(f,true));
  btn(links,'Audit history',()=>history({reg:f.reg}));
  link(links,'Fleet controls','/connect/manage/fleet/?aircraft='+encodeURIComponent(f.reg));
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
  el(body,'small',(d.code==='crew60'?'PILOT REPORT':d.code==='crew60'?'REPORTED DEFECT':d.report?'AUTOMATED SIMULATION':'MANUAL REPORT')+' / '+d.state);
  el(body,'h3','ATA '+l.ata+' · '+l.title);
  metrics(body,[['Station',d.station],['Flight',d.flight],['Category',l.severity],['Fleet status',text(f?.availability)]]);
  el(body,'p',fmt(d.opened));el(body,'p',d.details);el(body,'strong','Suggested review');el(body,'p',l.recommendation);
  const links=div(body,'engRow');btn(links,'Audit trail',()=>history({id:d.id}));
  if(f)btn(links,'Aircraft record',()=>record(f));
  if(d.report)link(links,'Source PIREP','/connect/manage/report/?id='+encodeURIComponent(d.report));
  link(links,'Fleet controls','/connect/manage/fleet/?aircraft='+encodeURIComponent(d.reg));
  if(['Dismissed','Resolved'].includes(d.state))return;
  const actions=[['','Choose an action']];
  const minor=['Minor','Deferred'].includes(l.severity)
  const canGround=d.report&&d.code!=='crew60'&&f?.lifecycle==='CURRENT'&&f.availability==='AVAILABLE'&&f.station
  const advice=grounded48(f||{})?'Already grounded. Check the active work order before changing this defect.':minor?'Review operating limits before continuing in service.':canGround?'Consider grounding for inspection. Engineering will arrange cover.':'Review the technical log and escalate if further checks are needed.'
  if(d.state==='New'&&minor&&f?.availability==='AVAILABLE')actions.push(['Acknowledged','Continue in service'])
  if(minor&&d.state!=='Escalated'&&f?.availability==='AVAILABLE')actions.push(['defer','Defer defect'])

  if(d.report&&d.code!=='crew60'&&f?.lifecycle==='CURRENT'&&f.availability==='AVAILABLE'&&f.station)actions.push(['ground83','Ground for inspection']);
  if(d.state==='New'&&!actions.some(([id])=>id==='Acknowledged'))actions.push(['Acknowledged','Acknowledge report']);
  if(d.state!=='Escalated')actions.push(['Escalated','Escalate for management review']);
  actions.push(['Dismissed','Dismiss defect'],['Resolved','Resolve and record completed maintenance']);
  const choice=select(body,'Management decision',actions),note=field(body,'Decision or completed work','textarea');
  const hint=el(body,'p',advice);
  const submit=btn(body,'Save decision',async()=>{
   if(busy)return;
   if(!choice.value){notice.textContent='Select an action.';return}
   if(choice.value==='defer')return defer64(d);
   if(choice.value!=='ground83')return save('review',{id:d.id,version:d.version,state:choice.value},note)
   const reason=note.value.trim(),ticket=serial;
   if(reason.length<3||reason.length>1000){notice.textContent='Enter a reason of 3 to 1000 characters.';note.focus();return}
   const prompt='Ground '+d.reg+' at '+f.station+' for inspection? The aircraft will be unavailable until released. Engineering will arrange local or mobile support.';
   busy=true;submit.disabled=choice.disabled=note.disabled=true;
   try{
    if(!await crew53.ask(prompt)||!ctx50.valid()||ticket!==serial||!dialog.open)return;
    notice.textContent='Creating inspection order…';
    const {data:result,error}=await client.rpc('bmg_ground_defect83',{p_id:d.id,p_version:d.version,p_station:f.station,p_note:reason});
    if(error||!result?.hold){
     if(ticket===serial)notice.textContent=error?.code==='P0001'?error.message:'Grounding unconfirmed. Refresh Engineering before retrying.';
     return
    }
    if(ticket!==serial||!ctx50.valid())return;
    dialog.close();await load(true);
    info.textContent=d.reg+' grounded at '+result.station+' · Order '+result.hold+' · '+(result.job?'Mobile job created':result.stage==='Under repair'?'Inspection started':result.detail||result.stage)+' · '+info.textContent
   }catch{if(ticket===serial)notice.textContent='Refresh Engineering to check the hold before retrying.'}
   finally{busy=false;submit.disabled=choice.disabled=note.disabled=false}
  },'engPrimary')
  choice.onchange=async()=>{
   const ground=choice.value==='ground83'
   note.parentElement.hidden=choice.value==='defer'
   submit.textContent=ground?'Ground for inspection':choice.value==='defer'?'Set operating limits':'Save decision'
   hint.textContent=ground?'Checking engineering cover at '+f.station+'…':({Acknowledged:'Acknowledge the report without changing aircraft availability.',Dismissed:'Close an invalid report. Explain the reason below.',defer:'Set a time limit, a cycle limit and instructions for pilots.',Resolved:'Only record maintenance that has been completed.',Escalated:'Request a management review without grounding the aircraft.'})[choice.value]||advice
   if(!ground)return
   let bases
   try{bases=(await client.rpc('bmg_engineering_planning',{p_action:'read',p_data:{}})).data?.bases}catch{}
   if(choice.value!=='ground83')return
   const local=Array.isArray(bases)&&bases.some(b=>b.icao===f.station&&(b.classes?.includes('*')||b.classes?.includes(f.class_name)))
   hint.textContent=d.reg+' · '+f.station+' · '+(local?'Local inspection. No dispatch flight needed.':'Engineering checks local cover first. If a mobile team is needed, dispatch waits for an available aircraft in range.')+' Enter the reason below before confirming.'
   note.parentElement.before(hint)
  }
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
 async function timed46(action='read',payload={}){
  const r=await client.rpc('bmg_local_inspection',{p_action:action,p_data:payload});
  if(r.error)throw r.error;return r.data
 }
 async function getTimers46(){
  const [timers,board]=await Promise.all([inspectionTimers72(),client.rpc('bmg_orders64',{action64:'board',p:{}}).then(r=>r.error?null:r.data).catch(()=>null)])
  return {...timers,orders:board?.orders,policy:board?.policy}
 }
 function repairClock72(parent,a){
  if(!a.due72)return
  const n=el(parent,'strong','')
  function update(){
   if(!n.isConnected)return
   const m=Math.ceil((Date.parse(a.due72)-Date.now())/60000)
   n.textContent=m>0?Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m remaining':'Timer elapsed · refresh for release status'
   if(m>0)setTimeout(update,15000)
  }
  setTimeout(update,0)
 }
 function inspectionTimers72(){return timed46().catch(e=>({active:[],options:[],error:['PGRST202','42883'].includes(e.code)?'Install the inspection programme SQL to enable automatic grounding and release.':'Timer status unavailable. Refresh before starting work.'}))}
 async function send46(action,payload){
  if(busy)return;
  const id=serial;busy=true;notice.textContent='Checking current aircraft status…';
  const buttons=dialog.querySelectorAll('button,select');buttons.forEach(b=>b.disabled=true);
  try{
   let warning=''
   if(action==='start'){
    try{
     const r=await client.rpc('bmg_capacity60',{p_enabled:null})
     const q=r.data?.queue?.find(f=>f.reg===payload.reg)
     if(!q)warning='Availability limits could not be checked. '
     else warning=(q.reason?q.reason+'. ':'')+q.ready+' of '+q.total+' in this class currently available. '
    }catch{warning='Availability limits could not be checked. '}
   }
   if(id!==serial||!ctx50.valid()||!await crew53.ask(warning+(action==='start'?'Manually start':'Stop')+' timed inspection for '+payload.reg+'?')||!ctx50.valid()||id!==serial)return;const result=await timed46(action,payload);
   if(id===serial){
    open(result.reg+' · '+(action==='start'?'Inspection started':'Timer stopped'));
    el(body,'p',action==='start'?'Grounded for '+(result.kind==='Routine'?'a line check':'extended service')+' at '+result.station+'. Expected release '+fmt(result.release_at)+'. You can close this page.':'Automatic release cancelled. Fleet status and counters are unchanged. Review the aircraft in Fleet.');
    btn(body,'Done',()=>dialog.close(),'engPrimary')
   }
   await load()
  }catch(e){if(id===serial)notice.textContent=e.message||'Update not confirmed. Refresh the aircraft record.'}
  finally{buttons.forEach(b=>b.disabled=false);busy=false}
 }
 function clock51(root,j){
 const n=el(root,'strong','','clock51');n.dataset.end=j.release_at;n.dataset.problem=j.problem||'';tick51(n)
 }
 function tick51(n){
 const ms=Date.parse(n.dataset.end)-Date.now(),m=Math.ceil(ms/60000);
 const text=n.dataset.problem?'Release delayed':!Number.isFinite(ms)?'Time unavailable':ms<=0?'Awaiting release check':Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m remaining';
 if(n.textContent!==text)n.textContent=text
 }
 ctx50.interval(()=>ctx50.local.querySelectorAll('.clock51').forEach(tick51),15000);
 function showTimer46(j){
  const box=div(body,'summary42');
  el(box,'small',j.problem?'RELEASE DELAYED':'TIMED INSPECTION');
  el(box,'h3',(j.kind==='Routine'?'Line check':'Extended service')+' · '+j.station);
  el(box,'p','Started '+fmt(j.started)+' · Expected release '+fmt(j.release_at));
  clock51(box,j);if(j.problem)el(box,'p',j.problem);
  el(box,'p','Release checks run every minute. Refresh for the latest status.');
  btn(body,'Stop timer for manual review',()=>{
   open('Stop automatic release for '+j.reg+'?');
   el(body,'p','This stops the timer without releasing the aircraft or resetting its inspection interval. Management must review its status manually.');
   btn(body,'Confirm stop',()=>send46('stop',{id:j.id,reg:j.reg}))
  })
 }
 function timedForm46(p,timers){
  const o=timers.options.find(x=>x.reg===p.reg);
  if(timers.error||!o||o.blocked||p.availability!=='AVAILABLE'){
   el(body,'p',timers.error||o?.blocked||'Aircraft unavailable. Refresh and check Fleet.','summary42');return
  }
  const box=div(body,'summary42');
  el(box,'small','LOCAL INSPECTION · '+o.station);
  el(box,'h3',o.model);
  const light=o.family==='Light aircraft';
  const longName=light?'Extended service':'Overnight inspection';
  const threshold=light?'100 airborne hours':'500 airborne hours or 250 cycles';
  const kind=select(box,'Work package',[['Routine','Line check · '+hours(o.routine)],['Extended',longName+' · '+hours(o.extended)]],o.suggest_extended?'Extended':'Routine');
  if(o.extended_cycles!=null){
   el(box,'p',(o.last_extended?'Since extended service on '+fmt(o.last_extended):'Available flight history')+' · '+hours(o.extended_minutes_used)+' airborne · '+o.extended_cycles+' cycles.');
   el(box,'p','Recommended · '+(o.suggest_extended?longName:'Line check')+'. Extended service is suggested at '+threshold+' under the virtual programme.');
  }
  const scope=el(box,'p');
  const eta=el(box,'p');
  const minutes=()=>kind.value==='Routine'?o.routine:o.extended;
  const offset=Date.parse(timers.asof)-Date.now();
  const update=()=>{scope.textContent=kind.value==='Routine'?'Visual inspection, fluid levels and technical log review. Extended service usage carries forward.':'Includes the line check, additional system checks and a review of recurring defects. Both usage counters restart on completion.';eta.textContent='Ground time '+hours(minutes())+' · Estimated release '+fmt(new Date(Date.now()+offset+minutes()*60000))};
  kind.onchange=update;update();
  el(box,'p','Starting immediately removes this aircraft from service. At expiry Engineering checks for conflicts, records the inspection and returns the aircraft to service if clear. Other holds stay in force.');
  btn(box,'Start inspection and ground '+p.reg,()=>{
   const {reg,revision,version,station,model}=o;
   send46('start',{reg,revision,version,station,model,kind:kind.value,minutes:minutes()})
  },'engPrimary')
 }

 async function planning42(reg45,edit45=false){
  const direct=reg45||edit45;const requestId=direct?open(edit45?'Inspection intervals':reg45+' · Inspection'):null;const root=div(direct?body:main,'plan42');
  root.textContent='Checking inspection records…';
  const request=async(p_action,p_data={})=>{
   const r=await client.rpc('bmg_engineering_planning',{p_action,p_data});
   if(r.error)throw r.error;return r.data
  };
  let result,moves,timers;
  try{[result,moves,timers]=await Promise.all([request('read'),moves44().catch(()=>null),getTimers46()])}catch(e){
   root.textContent=['PGRST202','42883'].includes(e.code)?'Run the Stage 1.5 SQL in Supabase, then refresh. Other Engineering tabs remain available.':'Inspection records unavailable. Check your management session and refresh.';
   btn(root,'Retry',()=>{if(direct)body.replaceChildren();else main.replaceChildren();planning42(reg45,edit45)});return
  }
  if(!root.isConnected||direct&&(requestId!==serial||!dialog.open))return;
  root.replaceChildren();
  const {plans,rules,bases,stats:s,workload:w}=displayPlan48(result,timers);
  due58(plans);
  const due=p=>['Due','Overdue'].includes(p.stage),near=p=>p.stage==='Approaching';
  const upcoming=plans.filter(p=>!p.timer&&p.availability==='AVAILABLE'&&!p.paused&&p.forecast_days!=null&&p.forecast_days<=7);
  const heading=div(root,'engHead');
  el(heading,'h2',page==='scheduled'?'Inspections':'Engineering insights');
  el(heading,'small','Inspection status · '+fmt(result.asof));
  const forecast=p=>p.timer?(p.timer.problem||'Expected release '+fmt(p.timer.release_at)):p.paused|| (due(p)?(p.due_since?'Due since '+fmt(p.due_since):'Due now'):p.forecast_days==null?'No recent usage':'Est. '+p.forecast_days+' days to inspection');
  function submit(action,values){
   const note=field(body,action==='complete'?'Inspection notes':'Reason for change','textarea');
   const save=btn(body,action==='complete'?'Confirm inspection':'Save interval',async()=>{
    if(busy)return;
    const payload=values();
    if(!payload)return;
    if(note.value.trim().length<3){notice.textContent='Enter at least three characters.';note.focus();return}
    const id=serial;busy=true;save.disabled=true;
    try{if(!await crew53.ask('Confirm inspection change: '+action+'?')||!ctx50.valid())return;await request(action,{...payload,note:note.value.trim()});if(id===serial)dialog.close();await load(true)}
    catch(e){if(id===serial)notice.textContent=e.message||'Unable to save. Please refresh.'}
    finally{busy=false;save.disabled=false}
   })
  }
  function intervals(){
   open('Fleet inspection intervals');
   el(body,'p','Changes apply to every aircraft in the class immediately. Existing usage and the first inspection stagger are retained.');
   const group=select(body,'Fleet class',rules.map(r=>[r.class_name,text(r.class_name)]),rules[0].class_name);
   const amount=field(body,'Interval (whole units)','number'),unit=select(body,'Measure',[['cycles','Cycles'],['hours','Airborne hours']]);
   const rule=()=>rules.find(r=>r.class_name===group.value);
   group.onchange=()=>{unit.value=rule().unit;amount.value=rule().amount};group.onchange();
   submit('interval',()=>{
    const n=amount.valueAsNumber;
    if(!Number.isInteger(n)||n<1||n>10000){notice.textContent='Choose a whole number from 1 to 10,000.';return}
    return {...rule(),amount:n,unit:unit.value}
   })
  }
  function detail(p){
   open(p.reg+' · '+p.stage);
   el(body,'p',text(p.class_name)+' · '+(p.station||'Station unknown')+' · '+p.availability);
   metrics(body,[['Inspection cycles',p.used_cycles],['Airborne',hours(p.used_minutes)],['Open defects',p.outstanding],['Repeat codes · 90d',p.recurring]]);
   el(body,'p',(p.basis||'Inspection period')+' · '+fmt(p.basis_date||p.started)+'. '+forecast(p)+'.');
   el(body,'p',(p.last_service?'Since maintenance on '+fmt(p.last_service):'Recorded history · no maintenance logged')+' · '+p.since_service+' cycles · '+hours(p.minutes_since_service));
   el(body,'p','Inspections completed · '+p.completed_count+'   /   '+(p.local_base?'Local engineering at '+p.local_base:'Coordinate via '+p.home_base));
   const f=data.fleet.find(v=>v.reg===p.reg);
   if(f)btn(body,'Technical log',()=>record(f));
   const running=timers.active.find(j=>j.reg===p.reg);if(running){showTimer46(running);return}
   if(near(p)||due(p)){
    const job=moves?.jobs.find(j=>j.reg===p.reg);
    if(job&&job.state!=='Awaiting inspection'){el(body,'p',job.number+' · '+job.state);btn(body,'Review assignment',()=>change('dispatch'));return}
    if(p.local_base){timedForm46(p,timers);return}
    const constraint=moves?.options.find(o=>o.reg===p.reg)?.blocked;if(constraint==='Active flight'){el(body,'p','Flight active. Recheck on arrival.');return}if(!constraint&&moves&&!p.local_base&&p.availability==='AVAILABLE'&&!p.assigned)btn(body,'Schedule inspection',()=>schedule44(p.reg));
    el(body,'h3','Inspection sign-off');
    el(body,'p','Only confirm after the work is complete. This resets the interval and starts the maintenance cooldown. Open defects, jobs and aircraft status stay unchanged.');
    const {reg,revision,version,class_name}=p;
    submit('complete',()=>({reg,revision,version,class_name}))
   }
  }
  if(edit45)return intervals();if(reg45){const p=plans.find(v=>v.reg===reg45);if(p)return detail(p);root.textContent='No current inspection record.';return}
  if(page==='intelligence'){btn(root,'Back to overview',()=>change('overview'));
   metrics(root,[['Flights · 28 days',s.flights],['Active aircraft',s.aircraft],['Cycles',s.cycles],['Airborne',hours(s.minutes)],['Flights · 7 days',s.week]]);
   el(root,'h3','Engineering workload');
   metrics(root,[['Participating · 28d',w.participating+' / '+w.members],['Open',w.waiting],['Claimed',w.claimed],['Completed · 28d',w.completed],['Mean completion',w.hours==null?'—':w.hours+'h']]);
   const jobs=jobsNow().filter(j=>['OPEN','CLAIMED'].includes(j.status));
   const spare=plans.filter(p=>p.class_name==='TECH_OPS'&&p.availability==='AVAILABLE'&&!p.assigned&&!due(p)&&!jobs.some(j=>j.support_registration===p.reg)).length;
   const eligible=upcoming.filter(p=>p.station&&p.availability==='AVAILABLE'&&!p.assigned);
   const remote=eligible.filter(p=>!p.local_base);
   const limit=Math.max(0,Math.min(4,spare,w.members,w.participating||1,w.demand-w.waiting-w.claimed,remote.length));
   const box=div(root,'summary42');
   el(box,'h3',limit+' remote visits suggested · '+eligible.filter(p=>p.local_base).length+' local checks');
   el(box,'p',upcoming.length+' due now or forecast within seven days. Estimated demand is '+w.demand+' missions per week based on '+Math.ceil(s.flights/4)+' flights per week. '+spare+' support aircraft free.');
   el(box,'p','Remote suggestions are capped at four, allowing for existing jobs, aircraft and participating pilots. With rostered pilots but no recent participation, only one is suggested. No jobs are created.');
   btn(box,'View schedule',()=>change('scheduled'));
   for(const p of eligible.filter(p=>p.local_base||remote.indexOf(p)<limit))row(root,[['Aircraft',p.reg,p.station],['Inspection',p.stage,forecast(p)],['Suggested action',p.local_base?'Local check':'Review remote visit',p.local_base||p.home_base]],()=>detail(p));
   el(root,'h3','Engineering bases');
   const grid=div(root,'bases42');
   for(const b of bases){const c=div(grid);el(c,'small',b.icao);el(c,'strong',b.station_name);el(c,'p',b.capability);el(c,'span',upcoming.filter(p=>(p.local_base||p.home_base)===b.icao).length+' due or expected this week')}
   return
  }
  el(root,'p','Select a registration for its aircraft record or open Details for usage, forecasts and inspection sign-off.');
  const bar=div(root,'engRow'),q=field(bar,'Aircraft or station','search'),stage=select(bar,'Status',[['','All statuses'],['due45','Due and overdue'],...pairs([...new Set(plans.map(p=>p.stage))])]),group=select(bar,'Fleet class',[['','All classes'],...pairs(rules.map(r=>r.class_name))]);
  btn(bar,'Edit intervals',intervals);
  const list=div(root);
  function draw(){
   list.replaceChildren();
   const matches=plans.filter(p=>(!stage.value||stage.value==='due45'&&due(p)||p.stage===stage.value)&&(!group.value||group.value===p.class_name)&&[p.reg,p.station,p.model,text(p.class_name)].join(' ').toUpperCase().includes(q.value.trim().toUpperCase()));
   el(list,'small',matches.length+' aircraft');
   for(const p of matches){
    const card=div(list,'check42'),f=data.fleet.find(v=>v.reg===p.reg)||p;
    const a=next45(f,{plan:result,moves,timers});
    row(card,[['Aircraft',p.reg,p.model],['Station',p.station||'Unknown',status45(f)],['Inspection',inspection45(p),a.label?a.reason:forecast(p)]],()=>detail(p),'Details');
    if(a.label&&a.label!=='View details')action45(card,a);
   }
  }
  if(dueOnly45)stage.value='due45';dueOnly45=false;q.value=focus44;focus44='';q.oninput=stage.onchange=group.onchange=draw;draw()
 }

 function addDays48(date,days){return new Date(Date.parse(date)+days*86400000).toISOString().slice(0,10)}
 function monday48(date){return addDays48(date,-((new Date(date).getUTCDay()+6)%7))}
 function week48(date){
  const start=monday48(date),fmt=d=>new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  return fmt(start)+' – '+fmt(addDays48(start,6))
 }
 async function moves44(action='board',payload={}){
  const r=await client.rpc('bmg_engineering_moves',{p_action:action,p_data:payload});
  if(r.error)throw r.error;return r.data
 }
 async function save44(action,values){
  if(busy)return;
  const id=serial;busy=true;notice.textContent='Saving…';
  try{
   if(!await crew53.ask('Confirm assignment change: '+action+'?')||!ctx50.valid())return;await moves44(action,values);
   if(serial===id)dialog.close();
   change('dispatch')
  }catch(e){if(serial===id)notice.textContent=e.message||'Could not save. Refresh and try again.'}
  finally{busy=false}
 }
 async function schedule44(reg){
  const id=open('Schedule inspection · '+reg);
  notice.textContent='Checking fleet and services…';
  try{
   const b=await moves44();
   if(serial!==id)return;
   notice.textContent='';
   const job=b.jobs.find(v=>v.reg===reg),opts=b.options.filter(v=>v.reg===reg);
   if(job||!opts.length||opts.every(o=>o.blocked)){
    el(body,'p',job?job.number+' · '+job.state:opts[0]?.blocked||'Refresh the inspection schedule.');
    btn(body,'View Dispatch',()=>change(job?'dispatch':'mobile'));return
   }
   const p=opts[0];
   el(body,'small',p.model+' · '+p.stage+' · '+p.dep);
   const weeks=[],limit=addDays48(b.today,30);
   for(let w=monday48(b.today);w<=limit;w=addDays48(w,7))weeks.push([w,week48(w)]);
   const day=select(body,'Planned week (UTC)',weeks,weeks[0][0]);
   const route=select(body,'Engineering base and movement',[]),summary=div(body,'summary42');
   const instructions=field(body,'Pilot instructions','textarea','Return '+reg+' for scheduled inspection. Report to Engineering on stand.');
   instructions.maxLength=800;
   const actions=div(body,'engRow');
   const send=act=>{
    const option=opts[Number(route.value)];
    if(route.selectedIndex<0||!option||!day.value||!day.reportValidity()||instructions.value.trim().length<3){notice.textContent='Choose a week and include instructions.';return}
    const {reg,revision,dep,dest,purpose,number}=option;
    save44(act,{reg,revision,dep,dest,purpose,number,planned:day.value,notes:instructions.value.trim()})
   };
   btn(actions,'Approve movement',()=>send('approve'));
   btn(actions,'Dismiss recommendation',()=>send('dismiss'));
   route.onchange=()=>{
    const o=opts[Number(route.value)];
    summary.textContent=o?o.dep+' → '+o.dest+' · '+(o.number?o.number+' · '+hours(o.mins)+' planned block':'Empty ferry · number allocated on approval')+' · '+(o.stage==='Overdue'?'High priority':'Routine'):'No eligible services this week.'
   };
   day.onchange=()=>{
    route.replaceChildren();
    const first=day.value<b.today?b.today:day.value,last=[limit,addDays48(day.value,6)].sort()[0];
    const valid=opts.filter(o=>!o.blocked&&(!o.effective_from||o.effective_from<=last)&&(!o.effective_to||o.effective_to>=first));
    valid.sort((a,b)=>Number(!!b.number)-Number(!!a.number)||Number(b.preferred)-Number(a.preferred));
    for(const o of valid)route.add(new Option(o.dest+' · '+o.station_name+' · '+(o.number||'Empty ferry'),String(opts.indexOf(o))));
    route.onchange()
   };
   day.onchange();
   el(body,'p','Advisory only. Approval lists this movement for all active pilots in ACARS. Claims open during the selected week on eligible service dates. It does not reserve the aircraft or start a flight. Dismissal records this decision and leaves the inspection due.')
  }catch(e){if(serial===id)notice.textContent=e.code==='PGRST202'?'Install the Engineering Movements SQL first.':'Could not check movements. Refresh and try again.'}
 }
 function assignment58(j){
     open(j.reg+' · '+j.number);el(body,'p',j.dep+' → '+j.dest+' · '+week48(j.planned)+' UTC · '+j.state);
     el(body,'p',j.notes);
     if(j.state==='Awaiting inspection')btn(body,'Review inspection',()=>{dialog.close();focus44=j.reg;change('scheduled')});
     if(j.state==='Verify arrival')el(body,'p','Matching report received. Check the fleet location, eligibility and open support jobs before sign-off.');
     if(j.state==='Review required')el(body,'p','Recheck location, availability, inspection status and schedule. Wait for any pending report before replacing this movement.');
     if(!['In transit','Aircraft in use'].includes(j.state))btn(body,'Cancel movement',()=>{
      open('Cancel '+j.number+'?');el(body,'p','This removes the assignment only. It leaves aircraft status and inspection counters unchanged.');btn(body,'Confirm cancellation',()=>save44('cancel',{id:j.id}))
     })
 }
 async function dispatch44(){
  const root=div(main,'plan42'),bar=div(root,'engHead');
  el(bar,'h2','Positioning assignments');
  btn(bar,'Schedule inspection',()=>change('scheduled'));
  el(root,'p','Scheduled returns and empty ferry flights.');
  try{
   const b=await moves44();if(!root.isConnected)return;
   metrics(root,['Awaiting positioning','Assigned','In transit','Awaiting inspection'].map(s=>[s,b.jobs.filter(j=>j.state===s).length]));
   if(!b.jobs.length)el(root,'p','No open assignments. Select Schedule inspection to plan a return.');
   for(const j of b.jobs){
    row(root,[['Movement',j.number,j.purpose==='SCHEDULED'?'Scheduled return':'Empty ferry'],['Aircraft',j.reg,j.dep+' → '+j.dest],['Planned week (UTC)',week48(j.planned),j.pilot_id||'Unassigned'],['Status',j.state,j.notes]],()=>{
     assignment58(j)
    },'Review')
   }
   const recent=el(root,'details');el(recent,'summary','Recent decisions · '+b.recent.length);
   for(const j of b.recent)el(recent,'p',fmt(j.closed_at)+' · '+j.reg+' · '+j.dep+' – '+j.dest+' · '+j.closed)
  }catch(e){el(root,'p',e.code==='PGRST202'?'Install the Engineering Movements SQL, then refresh.':'Movement list unavailable. Refresh to retry.')}
 }
 let focus44='',dueOnly45=false;

 const jobsPanel=ctx50.byId('jobs41');
 const names={overview:'Overview',scheduled:'Maintenance',dispatch:'Dispatch',records:'Fleet records',settings:'Settings'};
 const subgroups={
  scheduled:{scheduled:'Inspections',defects:'Defects',orders:'Work orders',calendar:'Calendar',maintenance:'Workshop',intelligence:'Engineering insights'},
  dispatch:{dispatch:'Ferry flights',mobile:'Mobile and return flights',support:'Support aircraft'}
 };
 const secondary=div(host,'engRow sub45');host.insertBefore(secondary,overview);
 const params=new URLSearchParams(ctx50.query);
 let available=null,first=true;
 const initialTab=params.get('tab');
 page=params.has('aircraft')?'records':params.has('incident')?'defects':
  [...Object.keys(names),'orders','calendar','records','intelligence','maintenance','mobile','support','defects','audit'].includes(initialTab)?initialTab:'overview';
 const change=n=>{
  if(dialog.open)dialog.close();
  if(n==='audit'){history();return}
  page=n;ctx50.tab('?tab='+n);render()
 };
 async function orders64(action64='board',p={}){
  const r=await client.rpc('bmg_orders64',{action64,p})
  if(r.error)throw r.error
  return r.data
 }
 async function change64(action,p,prompt,target){
  if(busy||!await crew53.ask(prompt)||!ctx50.valid()||!target.isConnected)return
  busy=true
  try{
   await orders64(action,p)
   if(!ctx50.valid())return
   if(dialog.open)dialog.close()
   await load(true)
  }catch(e){
   if(target.isConnected)el(target,'p',e.code==='PGRST202'?'Install the Engineering work order update first.':e.message||'Refresh to check the order.')
  }finally{busy=false}
 }
 function defer64(d){
  open(d.reg+' · Defer defect')
  el(body,'p','Describe the operating limit for pilots. The first limit reached triggers a technical hold when the aircraft is clear of flight activity and work order automation is on.')
  const kind=select(body,'Dispatch status',pairs(['Deferred','Restricted']),'Deferred')
  const days=field(body,'Maximum days (1–30)','number','3'),cycles=field(body,'Maximum cycles (1–50)','number','5')
  const note=field(body,'Instructions shown to pilots','textarea')
  note.maxLength=300
  btn(body,'Save deferral',()=>change64('defer',{id:d.id,version:d.version,days:Number(days.value),cycles:Number(cycles.value),category:kind.value,note:note.value.trim()},'Apply these limits to '+d.reg+'?',body))
 }
 function workDetails64(w){
  open('WO-'+w.hold+' · '+w.reg);timeline84(body,w,null)
  el(body,'h3',w.stage+' · '+w.station)
  el(body,'p',w.reason)
  el(body,'p',w.detail)
  const trail=el(body,'ol','')
  for(const [at,label] of [[w.opened,'Hold opened'],[w.started,'Repair started'],[w.finished,'Released']])if(at)el(trail,'li',fmt(at)+' · '+label)
  client.rpc('bmg_pilot_engineering66',{p_reg:w.reg}).then(({data})=>{
   const events=data?.records?.find(x=>x.hold===w.hold)?.events
   if(!events?.length||!trail.isConnected||!ctx50.valid())return
   trail.replaceChildren()
   for(const [at,label] of [[w.opened,'Hold opened'],...(w.started&&!events.some(x=>x[1]==='Under repair')?[[w.started,'Repair started']]:[]),...events,...(w.finished&&!events.some(x=>x[1]==='Completed')?[[w.finished,'Released']]:[])].sort((a,b)=>Date.parse(a[0])-Date.parse(b[0])))el(trail,'li',fmt(at)+' · '+label)
  }).catch(()=>{})
  metrics(body,[['Work',w.category],['Repair time',hours(w.minutes)],['Parts delay',hours(w.parts)],['Estimated cost',w.price?'£'+Number(w.price).toFixed(2):'Pending']])
  if(w.support)el(body,'p','Support · '+w.support+' · '+(w.job_status||'Onsite')+(w.return_status?' · Recovery to '+w.return_to+' · '+w.return_status:''))
  if(w.due)el(body,'p','Estimated completion · '+fmt(w.due))
  if(!w.finished){
   el(body,'p',w.auto_release?'Automatic release subject to final checks.':'Manual release required in Fleet.')
   if(w.auto_release)btn(body,'Require manual release',()=>change64('pause',{hold:w.hold,reg:w.reg},'Disable automatic release for '+w.reg+'?',body))
   if(w.stage==='Awaiting release'&&!w.started){
    const kind=select(body,'Work package',pairs(['Inspection','Light','Tyre','Avionics','Hydraulics','APU','Engine']),w.category)
    btn(body,'Queue for manual sign-off',()=>change64('restart',{hold:w.hold,reg:w.reg,category:kind.value,parts:w.parts,automatic:false},'Restart work on '+w.reg+'?',body))
   }
   link(body,'Fleet controls',fleetUrl(w))
  }
  if(w.attempts)el(body,'p','Discord update pending · '+w.attempts+' attempts')
  btn(body,'Aircraft history',()=>reliability64(w.reg))
 }
 async function reliability64(reg){
  const id=open(reg+' · Reliability')
  try{
   const h=await orders64('history',{reg})
   if(id!==serial||!dialog.open)return
   const down=h.orders.reduce((n,w)=>n+Math.max(0,(Date.parse(w.finished||new Date().toISOString())-Date.parse(w.opened))/60000),0)
   metrics(body,[['Defect-free reports · 90 days',h.flights?Math.max(0,100*(1-h.affected/h.flights)).toFixed(1)+'%':'No reports'],['Technical hold time',hours(Math.round(down))],['Repair estimates','£'+h.orders.reduce((n,w)=>n+Number(w.price||0),0).toFixed(2)]])
   el(body,'p','Reliability uses flight reports with linked defects. Simulated estimates include £150 per labour hour and £450 per mobile callout.')
   for(const d of h.defects)el(body,'p','Repeat · '+(lookup(d.code).title||d.code)+' · '+d.count+' in 90 days')
   for(const w of h.orders)row(body,[['WO-'+w.hold,w.category,w.station],['Opened',fmt(w.opened),w.stage],['Returned',fmt(w.finished),w.support||'Local']],()=>workDetails64(w),'Details')
  }catch{if(id===serial)notice.textContent='Reliability history unavailable. Refresh and retry.'}
 }
 let queue64='All'
 async function workBoard64(){
  const root=div(main,'work64')
  root.textContent='Checking work orders…'
  let b
  try{b=await orders64()}catch{root.textContent='Work orders unavailable. Check the Engineering database update and refresh.';return}
  if(!ctx50.valid()||!root.isConnected)return
  root.replaceChildren()
  const policy=b.policy,head=div(root,'engRow')
  el(head,'h3','Engineering work orders')
  btn(head,policy.enabled?'Pause automation':'Enable automation',()=>change64('policy',{enabled:!policy.enabled,recovery:policy.recovery},policy.enabled?'Pause dispatch, deferral expiry and repair processing?':'Enable automatic dispatch, deferred defect expiry and approved releases? Existing holds stay manual.',root))
  btn(head,policy.recovery?'Pause recovery offers':'Enable recovery offers',()=>change64('policy',{enabled:policy.enabled,recovery:!policy.recovery},'Change automatic return offers to '+policy.base+'?',root))
  el(root,'p',(policy.enabled?'Active':'Automation paused')+' · Last check '+fmt(policy.last_run)+(policy.issue?' · '+policy.issue:''))
  const filters=div(root,'engRow')
  for(const stage of ['All','Awaiting dispatch','Engineers en route','Under repair','Awaiting release','Completed']){
   const n=b.orders.filter(w=>stage==='All'||stage===w.stage).length
   const button=btn(filters,stage+' · '+n,()=>{queue64=stage;render()})
   button.setAttribute('aria-pressed',String(queue64===stage))
   button.style.cssText='white-space:normal;height:auto;padding:10px 12px;'+(stage===queue64?'background:#154977;color:white':'')
  }
  const list=div(root)
  for(const w of b.orders.filter(w=>queue64==='All'||queue64===w.stage).sort((a,b)=>Number(!!a.finished)-Number(!!b.finished)||(a.finished?Date.parse(b.finished)-Date.parse(a.finished):Date.parse(a.opened)-Date.parse(b.opened)))){
   row(list,[['Aircraft',w.reg,w.station+' · WO-'+w.hold],['Work package',w.category,w.stage],['Progress',(!w.finished&&w.stage==='Awaiting dispatch'?'Waiting '+Math.max(0,Math.floor((Date.now()-Date.parse(w.opened))/3600000))+'h · ':'')+w.detail,w.finished?fmt(w.finished):w.due?'Due '+fmt(w.due):w.support||fmt(w.opened)]],()=>workDetails64(w),'Review')
  }
  if(!list.children.length)el(list,'p','No work orders in this queue.')
  if(b.limits.length)el(root,'h3','Deferred defects · simulation')
  for(const m of b.limits)row(root,[['Aircraft',m.reg,m.classification],['Limit',m.restriction,fmt(m.deadline)],['Cycles left',Math.max(0,m.max_cycles-m.used),ref({id:m.defect})]],()=>change('defects'),'Review defects')
 }

 let week60=0;
 async function calendar60(){
  const root=div(main,'calendar60')
  root.textContent='Checking fleet availability…'
  const [snapshot,policy]=await Promise.all([snapshot45(),client.rpc('bmg_capacity60',{p_enabled:null}).then(r=>r.data).catch(()=>null)])
  if(!root.isConnected||!ctx50.valid())return
  root.replaceChildren()
  const {plan,moves,timers}=snapshot
  if(!plan){el(root,'p','Inspection schedule unavailable. Refresh to try again.');return}
  const now=new Date().toISOString().slice(0,10),start=addDays48(monday48(now),week60*7),end=addDays48(start,6)
  const pretty=d=>new Date(d+'T00:00:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'})
  const rail=div(root,'engRow')
  el(rail,'h3','Maintenance calendar')
  const go=n=>{week60=n;render()}
  btn(rail,'This week',()=>go(0));btn(rail,'Previous',()=>go(week60-1)).disabled=week60<=0
  btn(rail,'Next week',()=>go(week60+1)).disabled=week60>=12
  el(root,'p',pretty(start)+' – '+pretty(end)+' · UTC. Forecasts follow recent utilisation and can move as aircraft fly.')
  if(!moves||timers.error)el(root,'p','Some assignments or timers are unavailable. Refresh before scheduling.','summary42')
  const days=div(root)
  days.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,135px),1fr));gap:8px;margin:14px 0'
  const dates=new Map()
  for(let i=0;i<7;i++){
   const day=addDays48(start,i),cell=div(days)
   cell.style.cssText='padding:10px;min-width:0;overflow-wrap:anywhere;border:1px solid #9bb2c780;border-radius:10px;border-top:3px solid '+(day===now?'#cf1637':'#4381ac')
   el(cell,'strong',day===now?'Today · '+pretty(day):pretty(day));dates.set(day,cell)
  }
  const card=(day,reg,label,action)=>{
   const target=dates.get(day);if(!target)return
   const b=btn(target,'',action)
   b.style.cssText='display:block;width:100%;height:auto;white-space:normal;text-align:left;margin-top:8px;padding:9px'
   el(b,'strong',reg);el(b,'div',label)
  }
  const scheduled=moves?.jobs||[],active=new Set(timers.active.map(t=>t.reg))
  for(const t of timers.active){
   const release=t.release_at.slice(0,10)
   for(const day of dates.keys())if(day>=t.started.slice(0,10)&&day<=(release<now?now:release))
    card(day,t.reg,t.problem||release<now?'Review release':day===release?'Release '+new Date(t.release_at).toISOString().slice(11,16):t.kind+' · '+t.station,()=>{open('Inspection · '+t.reg);showTimer46(t)})
  }
  const queue=policy?.queue||[],limits=new Map(queue.map(q=>[q.reg,q]))
  const drafts=[],unplanned=[]
  for(const p of plan.plans){
   if(active.has(p.reg)||p.availability!=='AVAILABLE'||p.paused)continue
   const due=['Due','Overdue'].includes(p.stage),q=limits.get(p.reg)
   if(!due&&!scheduled.some(j=>j.reg===p.reg)&&p.forecast_days!=null&&p.forecast_days>=0&&p.forecast_days<92)
    card(addDays48(now,p.forecast_days),p.reg,'Forecast · '+p.station,()=>planning42(p.reg))
   if(week60!==0||!due||scheduled.some(j=>j.reg===p.reg))continue
   const option=!p.local_base&&moves?.options?.filter(o=>o.reg===p.reg&&!o.blocked&&o.dep===p.station&&o.dep!==o.dest&&(!o.effective_from||o.effective_from<=addDays48(monday48(now),6))&&(!o.effective_to||o.effective_to>=now))
    .sort((a,b)=>Number(!!b.number)-Number(!!a.number)||Number(b.preferred)-Number(a.preferred))[0]
   if(option)drafts.push(option)
   else unplanned.push({p,q})
  }
  for(const cell of dates.values())if(cell.children.length===1)el(cell,'div','—')
  const flights=scheduled.filter(j=>j.planned&&monday48(j.planned)===start)
  if(flights.length)el(root,'h3','Positioning this week')
  for(const j of flights)row(root,[['Aircraft',j.reg,j.number],['Route',j.dep+' → '+j.dest,j.state]],()=>change('dispatch'),'Dispatch')
  if(policy?.settings){
   const enabled=policy.settings.enabled
   const panel=div(root,'summary42')
   el(panel,'strong','Automatic inspections · '+(enabled&&policy.master?'On':'Paused'))
   el(panel,'p','Due aircraft at an eligible base only. One new start every five minutes at most. Keep 75% of each class available and at least one aircraft of each family. Manual starts remain available.')
   if(policy.settings.last_issue)el(panel,'p',policy.settings.last_issue)
   if(!policy.master)el(panel,'p','Engineering is disabled in Settings.')
   if(policy.settings.last_tick)el(panel,'small','Last check · '+fmt(policy.settings.last_tick))
   const toggle=btn(panel,enabled?'Pause automatic starts':'Enable automatic starts',async()=>{
    if(!await crew53.ask(enabled?'Pause new starts? Existing inspections will continue.':'Enable automatic grounding for eligible due aircraft?')||!ctx50.valid()||!root.isConnected)return
    toggle.disabled=true
    try{
     const r=await client.rpc('bmg_capacity60',{p_enabled:!enabled})
     if(r.error)throw r.error
     if(root.isConnected&&ctx50.valid())render()
    }catch{el(panel,'p','Could not confirm the change. Refresh to check.');toggle.disabled=false}
   })
   toggle.disabled=!policy.master&&!enabled
  }else el(root,'p','Automatic start controls unavailable. Check the Engineering update and refresh.','summary42')
  if(week60===0&&!drafts.length&&!unplanned.length)el(root,'p','No unscheduled inspections due.');if(drafts.length){
   el(root,'h3','Positioning drafts · this week')
   el(root,'p','Review each suggested route before offering it to pilots.')
   for(const o of drafts)row(root,[['Aircraft',o.reg,o.model],['Proposed route',o.dep+' → '+o.dest,o.number||'Empty ferry']],()=>schedule44(o.reg),'Review draft')
  }
  if(unplanned.length)el(root,'h3','Due now')
  for(const {p,q} of unplanned)row(root,[['Aircraft',p.reg,p.station],['Inspection',p.stage,p.target?(p.unit==='hours'?hours(p.used)+' / '+hours(p.target):p.used+' / '+p.target+' cycles'):''],['Automatic start',q?.reason||(q&&policy.master&&policy.settings.enabled?'Eligible':'Manual review'),q?q.ready+' of '+q.total+' available · '+q.class_name:'']],()=>planning42(p.reg),'Review')
 }


 function navigation45(){
  const section=Object.keys(subgroups).find(k=>Object.hasOwn(subgroups[k],page))||(page==='intelligence'?'overview':page);
  tabs.replaceChildren();secondary.replaceChildren();overview.replaceChildren();main.replaceChildren();
  for(const [key,title] of Object.entries(names)){
   const b=btn(tabs,title,()=>{if(key==='records'){search=filter='';offset=0}change(key)});b.dataset.tab=key;b.setAttribute('aria-pressed',String(section===key))
  }
  secondary.hidden=!subgroups[section];
  if(!secondary.hidden){
   const picker=select(secondary,'View',Object.entries(subgroups[section]),page);
   picker.onchange=()=>{search=filter='';offset=0;change(picker.value)};
   if(section==='scheduled')btn(secondary,'Maintenance history',()=>history());
   else el(secondary,'span','Mobile jobs · '+jobsNow().filter(j=>['OPEN','CLAIMED'].includes(j.status)).length,'muted')
  }
  jobsPanel.hidden=page!=='mobile';
  overview.hidden=page!=='overview';main.hidden=page==='mobile'
 }
 function fleetUrl(f){return '/connect/manage/fleet/?aircraft='+encodeURIComponent(f.reg)}
 function grounded48(f){
  return f.lifecycle==='CURRENT'&&['TECH_HOLD','MAINTENANCE','AWAITING_RELEASE'].includes(f.availability)
 }
 function due58(plans){
  const due=plans.filter(p=>p.availability==='AVAILABLE'&&['Due','Overdue'].includes(p.stage));
  
  return due
 }
 function displayPlan48(plan,timers){
  if(!plan)return plan;
  const active=new Map(timers.active.map(t=>[t.reg,t]));
  return {...plan,plans:plan.plans.map(p=>{
   const timer=active.get(p.reg);
   if(timer)return {...p,stage:timer.problem?'Release delayed':'Inspection in progress',timer};
   return p.availability==='AVAILABLE'?p:{...p,stage:'Unavailable'}
  })}
 }
 function status45(f){
  return ({AVAILABLE:'Serviceable',TECH_HOLD:'Grounded',MAINTENANCE:'Grounded - maintenance',AWAITING_RELEASE:'Awaiting release'})[f.availability]||text(f.availability)
 }
 function inspection45(p){
  return ({Approaching:'Inspection approaching',Due:'Inspection required',Overdue:'Inspection overdue','On track':'On track'})[p.stage]||p.stage
 }
 let pendingSnapshot;
 function snapshot45(){
  if(!pendingSnapshot)pendingSnapshot=readSnapshot57().finally(()=>{pendingSnapshot=null});
  return pendingSnapshot
 }
 async function readSnapshot57(){
  const [plan,moves,timers]=await Promise.all([
   client.rpc('bmg_engineering_planning',{p_action:'read',p_data:{}}).then(r=>r.error?null:r.data).catch(()=>null),
   moves44().catch(()=>null),getTimers46()
  ]);
  return {plan:displayPlan48(plan,timers),moves,timers}
 }
 function mobile45(f){
  const a=ctx50.byId('grounded'),note=ctx50.byId('briefing');
  change('mobile');
  if(!a||!note)return;
  if((a.value&&a.value!==f.reg)||(!a.value&&note.value.trim())){a.focus();return}
  if(!Array.from(a.options).some(o=>o.value===f.reg)){a.focus();return}
  a.value=f.reg;a.dispatchEvent(new Event('change',{bubbles:true}));
  if(!note.value.trim())note.value='Attend '+f.reg+' at '+f.station+'. Coordinate with Engineering before starting work. Report findings and completed work.';
  ctx50.byId('support').focus()
 }
 function next45(f,s){
  const reg=f.reg,p=s.plan?.plans.find(v=>v.reg===reg),job=s.moves?.jobs.find(v=>v.reg===reg);
  const mobile=jobsNow().find(j=>['OPEN','CLAIMED'].includes(j.status)&&[j.grounded_registration,j.support_registration].includes(reg));
  const defects=data.cases.filter(d=>d.reg===reg);
  const priority=defects.find(d=>d.state==='Escalated'||lookup(d.code).severity==='Priority');
  const inspect=()=>planning42(reg),fleet=()=>ctx50.navigate(fleetUrl(f));
  const item=(rank,headline,reason,label,run)=>({f,p,job,mobile,defects,rank,headline,reason,label,run});
  const options=s.moves?.options.filter(o=>o.reg===reg)||[];
  const local=p?.local_base||s.plan?.bases.find(b=>b.icao===f.station&&(b.classes.includes('*')||b.classes.includes(f.class_name)))?.icao;
  const m=mobile&&mobile.departure+' → '+mobile.destination+' · '+text(mobile.status);
  const trip=job&&job.number+' · '+job.dep+' → '+job.dest+' · '+job.state;
  const running=s.timers?.active.find(t=>t.reg===reg);
  if(running)return item(running.problem?0:2,running.problem?'Grounded - release delayed':'Grounded - '+(running.kind==='Routine'?'Line check':'Extended service')+' in progress',running.problem||'Expected release '+fmt(running.release_at),'View timer',inspect);
  const w=s.timers?.orders?.find(o=>o.reg===reg&&!o.finished)
  if(w){
   const review=()=>workDetails64(w)
   if(w.stage==='Awaiting release')return item(0,'Awaiting release',w.detail||'Review the hold','Review release',fleet)
   if(w.started){
    const label=w.support?'Engineers on site · '+w.support:'Local work in progress'
    const note=(w.due?'Expected completion '+fmt(w.due)+' · ':'')+(w.auto_release?'Automatic after checks':'Manual sign-off required')
    return {...item(2,label,note,'Review work',review),due72:w.due}
   }
   if(w.job_status==='COMPLETED'||w.report)return item(1,'Checking arrival',w.detail||'Review the flight report','Review work',review)
   if(w.job||w.stage==='Engineers en route')return item(1,w.stage,w.detail||'Support assigned','View support job',()=>change('mobile'))
  }
  if(f.availability==='TECH_HOLD'&&!s.timers?.orders)return item(0,'Grounded','Work orders unavailable · refresh before dispatch','Review hold',fleet)
  if(mobile)return item(1,mobile.support_registration===reg?'Support aircraft assigned':status45(f),m,'View support job',()=>change('mobile'));
  if(f.availability==='TECH_HOLD'){
   if(job)return item(0,'Grounded',trip,'Review assignment',()=>change('dispatch'));
   if(!local&&f.station&&s.plan&&s.moves)return item(0,'Grounded','Support required at '+f.station,'Dispatch team',()=>mobile45(f));
   return item(0,'Grounded',local?'Review local work at '+local:'Check location and open jobs','Review hold',fleet)
  }
  if(f.availability==='AWAITING_RELEASE')return item(1,'Awaiting release','Check completed work and outstanding defects.','Review release',fleet);
  if(f.availability==='MAINTENANCE')return item(2,'Maintenance','Check completed work before release.','Review hold',fleet);
  if(priority)return item(1,'Priority defect',lookup(priority.code).title,'Review defect',()=>review(priority));
  if(job){
   if(job.state==='Awaiting inspection'&&p){
    const issue=s.timers.error||s.timers.options.find(t=>t.reg===reg)?.blocked;
    return item(2,'Awaiting inspection',issue||'Arrived at '+p.local_base,issue?'View details':'Begin inspection',inspect)
   }
   return item(job.state.includes('Review')||job.state.includes('Verify')?2:6,job.state,trip,'View assignment',()=>change('dispatch'))
  }
  if(p&&['Due','Overdue','Approaching'].includes(p.stage)){
   const rank=p.stage==='Overdue'?3:p.stage==='Due'?4:7,title=inspection45(p);
   if(['Active flight','Assigned support aircraft'].includes(options[0]?.blocked))return item(6,title,'Flight active. Recheck on arrival.','View details',inspect);
   if(p.local_base){
    const issue=s.timers?.error||s.timers?.options.find(t=>t.reg===reg)?.blocked;
    return item(rank,title,issue||'Local inspection at '+p.local_base,issue?'View details':'Begin inspection',inspect)
   }
   if(!s.moves||p.assigned||!options.length||options[0].blocked)return item(rank,title,options[0]?.blocked||'Check assignment and location before scheduling.','View details',inspect);
   const o=options.find(o=>o.number&&(!o.effective_from||o.effective_from<=s.moves.today)&&(!o.effective_to||o.effective_to>=s.moves.today))||options.find(o=>!o.number);
   if(o)return item(rank,title,'Return to '+o.station_name+' ('+o.dest+')'+(o.number?' on '+o.number:' by empty ferry'),o.number?'Schedule return':'Plan ferry',()=>schedule44(reg))
  }
  if(defects.length)return item(5,'Reported defect',lookup(defects[0].code).title,'Review defect',()=>review(defects[0]));
  return item(9,status45(f),'No outstanding action recorded.',null,null)
 }
 function action45(parent,a){
  if(a.label)btn(parent,a.label,()=>{if(dialog.open)dialog.close();a.run()},'engPrimary')
 }
 async function aircraft45(f,root){
  const snap=await snapshot45();if(!root.isConnected||!data)return;
  const a=triage84(f,snap),p=a.p;
  root.replaceChildren();el(root,'small','RECOMMENDED ACTION');el(root,'h3',a.headline);el(root,'p',a.reason);timeline84(root,a.w,a.t);
  if(!snap.moves||!snap.plan)el(root,'p','Some planning data is unavailable. Check Dispatch before acting.');
  if(p)el(root,'p',inspection45(p)+' · '+(p.target?(p.unit==='hours'?hours(p.used)+' of '+hours(p.target):p.used+' of '+p.target+' cycles'):'No interval')+(p.forecast_days>0?' · Estimated in '+p.forecast_days+' days':''));
  if(a.job)el(root,'p',a.job.number+' · '+a.job.state+' · '+(a.job.pilot_id||'Unassigned'));
  if(a.mobile)el(root,'p','Support aircraft '+a.mobile.support_registration+' · '+text(a.mobile.status));
  const bar=div(root,'engRow');
  action45(bar,a);
  if(p&&!['Begin inspection','Review inspection','View details'].includes(a.label))btn(bar,'Inspection details',()=>planning42(f.reg));
  for(const d of a.defects)btn(bar,ref(d)+' · '+lookup(d.code).title,()=>review(d))
 }
 function triage84(f,s){
  const a=next45(f,s),reg=f.reg
  const w=s.timers.orders?.find(x=>x.reg===reg&&!x.finished),t=s.timers.active?.find(x=>x.reg===reg)
  const unresolved=a.defects.filter(d=>d.state!=='Acknowledged'&&String(d.id)!==String(w?.linked_defect))
  const urgent=unresolved.find(d=>d.state==='Escalated'||lookup(d.code).severity==='Priority')||unresolved[0]
  const result={...a,w,t,needed:false,progress:false}
  const set=(needed,headline,reason,label,run)=>Object.assign(result,{needed,progress:!needed,headline,reason,label,run})
  if(t?.problem||w?.stage==='Awaiting release'||f.availability==='AWAITING_RELEASE'){
   result.needed=true
  }else if(w&&!w.started&&!w.job&&!w.report){
   const blocked=/waiting for available|management|check station|review/i.test(w.detail||'')||s.timers.policy?.enabled===false
   set(blocked,blocked?'Review dispatch':'Arranging inspection',s.timers.policy?.enabled===false?'Work order automation is off':w.detail||'Checking local cover',blocked?'Review work':'View order',()=>workDetails64(w))
  }else if(w||t){
   result.progress=true
   if(w?.started){result.headline=w.support?'Mobile team on site':'Local '+(w.category==='Inspection'?'inspection':'repair');result.label='View order';result.run=()=>workDetails64(w)}
  }else if(a.mobile){
   const j=a.mobile,returning=j.briefing?.startsWith('Recovery · ')||s.timers.orders?.some(o=>o.recovery===j.id&&j.id)
   if(reg===j.support_registration)
    set(false,returning?'Return to base':'Mobile engineering',j.departure+' → '+j.destination+' · '+text(j.status),'View job',()=>change('mobile'))
  }else if(grounded48(f))result.needed=true
  else if(a.job){
   result.needed=/awaiting inspection|review|verify|blocked|failed/i.test(a.job.state)
   result.progress=!result.needed
  }else if(a.rank===3||a.rank===4)result.needed=true
  if(w&&w.job&&!w.started&&!w.report&&w.job_status==='CANCELLED'){
   set(true,'Dispatch cancelled','Review the work order before reassigning.','Review work',()=>workDetails64(w))
  }
  if(urgent&&!result.needed){
   result.progress=!!(t||w||a.job||a.mobile)
   result.needed=true;result.headline=urgent.state==='Escalated'?'Escalated defect':'Review defect'
   result.reason=lookup(urgent.code).title;result.run=()=>review(urgent);result.label='Review defect'
  }
  if(result.needed&&result.label==='Dispatch team'&&w){result.run=()=>workDetails64(w);result.label='Review work'}
  return result
 }
 function timeline84(root,w,t){
  if(!w&&!t)return
  const line=div(root,'steps84')
  const step=(label,done,current)=>{const n=el(line,'span',(done?'✓ ':current?'● ':'○ ')+label);n.dataset.step=done?'done':current?'now':'later'}
  const done=!!w?.finished,started=!!(w?.started||t?.started),mobile=w?.job||w?.support
  if(w?.linked_defect)step('Defect recorded',true)
  step('Aircraft grounded',true)
  if(mobile){
   step('Team dispatched',started||['CLAIMED','COMPLETED'].includes(w.job_status),!started&&w.job_status==='OPEN')
   step('Engineers on site',started||!!w.report,!started&&w.job_status==='CLAIMED')
  }else if(w&&!started&&!done)step('Arrange cover',false,true)
  const release=w?.stage==='Awaiting release'||t?.problem
  step(w&&w.category!=='Inspection'?'Repair':'Inspection',started&&(done||!!release&&!!w?.due&&Date.parse(w.due)<=Date.now()),started&&!done&&!release)
  step(done?'Returned to service':release?'Review release':'Return to service',done,!!release&&!done)
  const due=t?.release_at||w?.due
  if(due&&!done&&!release){
   const eta=div(root,'eta84')
   el(eta,'span',(w?.auto_release===false?'Sign-off due ':'Expected release ')+fmt(due))
   repairClock72(eta,{due72:due})
  }
  if(!done&&(t?.problem||release||w?.auto_release===false))el(root,'p',t?.problem||w?.detail&&release&&w.detail||'Manual sign-off required.')
 }
 function badge84(items){
  const count=items.filter(a=>a.needed).length
  const badge=ctx50.byId('incidentCount41')
  if(badge){badge.hidden=!count;badge.textContent=count;badge.title=count+' aircraft need a decision'}
  ctx50.badge('engineering',count)
 }
 async function home45(aircraft,activeJobs){
  const root=div(main,'home45 hub84');root.textContent='Checking work orders…'
  const s=await snapshot45();if(!root.isConnected||!data)return
  root.replaceChildren()
  const all=aircraft.map(f=>triage84(f,s)).sort((a,b)=>a.rank-b.rank||a.f.reg.localeCompare(b.f.reg))
  const actions=all.filter(a=>a.needed),progress=all.filter(a=>a.progress)
  badge84(all)
  const complete=s.moves&&s.plan&&s.timers.orders&&!s.timers.error
  if(!complete)el(root,'p','Some records are unavailable. Refresh before making a dispatch decision.','summary42')
  if(s.timers.policy&&(!s.timers.policy.enabled||!s.timers.policy.recovery)){
   const warning=div(root,'engRow')
   el(warning,'span',!s.timers.policy.enabled?'Work order automation is off.':'Automatic team returns are off.')
   btn(warning,'Review settings',()=>change('settings'))
  }
  const cards=div(overview,'cards45')
  const jump=key=>{const section=root.querySelector('.'+key);section.scrollIntoView({block:'center'});section.focus({preventScroll:true})}
  for(const [label,total,run] of [
   ['Needs a decision',actions.length,()=>jump('inspectionAlerts58')],
   ['In progress',progress.length,()=>jump('progress84')],
   ['Grounded',aircraft.filter(grounded48).length,()=>{filter='grounded';search='';offset=0;change('records')}],
   ['Active jobs',s.moves?activeJobs.length+s.moves.jobs.length:null,()=>change(activeJobs.length?'mobile':'dispatch')]
  ]){const b=btn(cards,'',run);el(b,'span',label);el(b,'strong',total??'—')}
  function group(label,items,progress){
   const part=div(root,progress?'progress84':'inspectionAlerts58')
   part.tabIndex=-1;part.setAttribute('aria-label',label);part.setAttribute('role','region')
   const top=div(part,'head84');el(top,'h3',label);el(top,'span',String(items.length))
   if(!items.length){el(part,'p',!complete?'No matching items in the available records.':progress?'No work in progress.':'No decisions needed.');return}
   const rows=div(part)
   function draw(limit){
    rows.replaceChildren()
    for(const a of items.slice(0,limit)){
     const x=progress&&a.needed?next45(a.f,s):a
     const r=div(rows,'entry84'),ac=div(r),task=div(r),bar=div(r,'engRow')
     btn(ac,a.f.reg,()=>record(a.f),'reg45')
     el(ac,'small',[a.f.model,a.f.station].filter(Boolean).join(' · '))
     el(task,'strong',x.headline);el(task,'small',x.reason)
     if(progress&&(a.w||a.t)){
      const details=el(task,'details','')
      el(details,'summary','Maintenance timeline')
      timeline84(details,a.w,a.t)
     }
     action45(bar,x)
    }
    if(items.length>limit)btn(rows,'Show all '+items.length,()=>draw(items.length))
   }
   draw(6)
  }
  group('Action centre',actions,false);group('In progress',progress,true)
  if(params.get('focus')==='due'){params.delete('focus');jump('inspectionAlerts58')}
  const feed=div(root,'feed84'),top=div(feed,'head84')
  el(top,'h3','Recent activity');btn(top,'Full history',()=>history())
  const foot=div(root,'engRow');btn(foot,'Engineering insights',()=>change('intelligence'))
  btn(foot,'Work orders',()=>change('orders'));btn(foot,'Maintenance calendar',()=>change('calendar'))
  try{
   const logs=await rpc('audit',{offset:0})||[];if(!root.isConnected)return
   const events=logs.slice()
   function add(at_time,reg,action){if(at_time&&Number.isFinite(Date.parse(at_time)))events.push({at_time,reg,action})}
   for(const w of s.timers.orders||[]){
    if(w.started)add(w.started,w.reg,(w.category==='Inspection'?'Inspection':'Repair')+' started at '+w.station)
    if(w.finished&&!logs.some(r=>r.reg===w.reg&&Math.abs(Date.parse(r.at_time)-Date.parse(w.finished))<3000))add(w.finished,w.reg,'Returned to service')
   }
   for(const j of jobsNow()){
    const route=(j.briefing?.startsWith('Recovery · ')?'Return':'Mobile')+' · '+j.departure+' → '+j.destination
    add(j.created_at,j.support_registration,route+' · Job opened')
    add(j.claimed_at,j.support_registration,route+' · Claimed')
    if(j.status==='COMPLETED'||j.status==='CANCELLED')add(j.closed_at,j.support_registration,route+(j.status==='COMPLETED'?' · Completed':' · Cancelled'))
   }
   events.sort((a,b)=>Date.parse(b.at_time)-Date.parse(a.at_time))
   for(const r of events.slice(0,6)){
    const entry=div(feed,'event84')
    el(entry,'small',fmt(r.at_time));el(entry,'strong',r.reg||'Engineering');el(entry,'span',r.action)
   }
   if(!events.length)el(feed,'p','No activity recorded yet.')
  }catch{el(feed,'p','Activity unavailable. Refresh to try again.')}
 }
 function config45(){
  el(main,'h3','Engineering settings');
  for(const [label,hint,run] of [
   ['Advisory rules','Manage simulated defects, exclusions and cooldowns.',settings],
   ['Inspection intervals','Set cycles or flying hours by fleet class.',()=>planning42(null,true)],
   ['Audit log','Review management decisions and recorded changes.',()=>history()]
  ]){const line=div(main,'config45');el(line,'p',hint);btn(line,label,run)}
  el(main,'p',data.assessed+' assessed · '+data.historical+' historical records · Last check '+fmt(data.settings.last_run))
 }

 function render(){
  const aircraft=data.fleet.filter(f=>f.lifecycle==='CURRENT');
  const held=f=>['TECH_HOLD','AWAITING_RELEASE'].includes(f.availability);
  const activeJobs=jobsNow().filter(j=>['OPEN','CLAIMED'].includes(j.status));
  const priority=d=>d.state==='Escalated'||lookup(d.code).severity==='Priority';
  if(page!=='overview'){
   const ticket=loadId,tab=page
   snapshot45().then(s=>{if(ticket===loadId&&tab===page&&host.isConnected&&data)badge84(aircraft.map(f=>triage84(f,s)))}).catch(()=>{})
  }
  navigation45();
  if(page==='mobile')return;
  if(page==='orders')return workBoard64();if(page==='calendar')return calendar60();if(page==='settings')return config45();
  if(page==='overview')return home45(aircraft,activeJobs);
  if(page==='dispatch')return dispatch44();
  if(['intelligence','scheduled'].includes(page))return planning42();
  if(page==='records')return table();
  if(page==='defects')return incidents();
  const support=page==='support';
  const list=aircraft.filter(f=>support?f.class_name==='TECH_OPS':held(f)||f.availability==='MAINTENANCE'||data.cases.some(d=>d.reg===f.reg&&lookup(d.code).severity==='Inspection'));
  el(main,'h3',support?'Support aircraft':'Workshop');
  el(main,'p',support?'A mission reservation is shown alongside the recorded fleet status.':'Check the work order for the release time or any required sign-off.');
  if(!list.length)el(main,'p','No matching aircraft.');
  if(!support){
   const section=div(main,'summary42');
   getTimers46().then(t=>{
    if(!section.isConnected)return;
    el(section,'h3','Timed inspections');
    if(!t.active.length)el(section,'p',t.error||'No active inspection timers.');
    for(const j of t.active)row(section,[['Aircraft',j.reg,j.station],['Inspection',j.kind],['Expected release',fmt(j.release_at),j.problem||'Automatic release pending']],()=>planning42(j.reg),'View timer')
   })
  }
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
   mode.textContent=s.enabled?'Engineering active':'Disabled';
   info.textContent=(saved?'Saved. ':'')+'Last check '+fmt(s.last_run)+(Date.now()-Date.parse(s.last_run)>300000?' · Check scheduled worker':'');
   if(page==='audit'){page='scheduled';history()}
   render();
   if(first){
    first=false;const d=data.cases.find(v=>String(v.id)===params.get('incident')),f=data.fleet.find(v=>v.reg===params.get('aircraft'));
    if(d)review(d);else if(f)record(f);else if(params.has('aircraft')||params.has('incident'))info.textContent+=' · Requested record unavailable or already closed.'
   }
 
  }catch(e){
   if(id!==loadId)return;secondary.hidden=true;data=null;mode.textContent='Offline';overview.replaceChildren();tabs.replaceChildren();main.replaceChildren();jobsPanel.hidden=false;
   info.textContent='Engineering records unavailable. Existing manual dispatch controls remain available.'
  }
 }
 async function rpcCount(){
  try{const r=await client.rpc('bmg_engineering_availability',{});return !r.error&&Number.isInteger(r.data)?r.data:null}catch{return null}
 }
 ctx50.local.addEventListener('jobs41',()=>{if(data)load()});
 ctx50.local.addEventListener('jobsError57',()=>{if(data)load()});


 client.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'){loadId++;serial++;dialog.close();host.replaceChildren();data=null}});
 load()
};

;
(() => {
 'use strict';
 const URL='https://eqbaezhcwnjlcnvtfxho.supabase.co';
 const KEY='sb_publishable__JTXMIQDaruQdmjEmf9t6w_T23MXelW';
 const client=ctx50.db;
 const $=id=>ctx50.byId(id);
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let busy=false,jobs=[],fleet=[],dispatchOrders72=null;
 function tell(text){$('message').textContent=text;}
 async function rpc(name,args){const {data,error}=await client.rpc(name,args);if(error)throw error;return data;}
 async function authorise(){const {data,error}=await client.auth.getUser();if(error||!data.user)throw new Error('Please sign in to Management.');$('managerName').textContent=await rpc('bmv_fleet_manager_identity',{});}
 async function edge(action,id){
  const {data,error}=await client.auth.getSession();if(error||!data.session)throw new Error('Please sign in again.');
  const response=await fetch(`${URL}/functions/v1/smooth-action/manage`,{method:'POST',headers:{Authorization:`Bearer ${data.session.access_token}`,apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({action,job_id:id}),signal:AbortSignal.timeout(45000)});
  const result=await response.json();if(!response.ok)throw new Error(result.error||'Discord request failed');return result;
 }
 function render(){
  const reserved=new Set(jobs.filter(j=>['OPEN','CLAIMED'].includes(j.status)).map(j=>j.support_registration));
  $('grounded').innerHTML='<option value="">Select aircraft</option>'+fleet.filter(r=>r.operational_status==='TECH_HOLD'&&dispatchOrders72&&!dispatchOrders72.some(w=>w.reg===r.registration&&!w.finished&&(w.job||w.started||w.report||w.stage==='Awaiting release'))&&!jobs.some(j=>j.grounded_registration===r.registration&&['OPEN','CLAIMED'].includes(j.status))).map(r=>`<option value="${esc(r.registration)}">${esc(r.registration)} · ${esc(r.current_location||'Location missing')}</option>`).join('');
  $('support').innerHTML='<option value="">Select support aircraft</option>'+fleet.filter(r=>r.fleet_class==='TECH_OPS'&&r.operational_status==='AVAILABLE'&&!reserved.has(r.registration)).map(r=>`<option value="${esc(r.registration)}">${esc(r.registration)} · ${esc(r.aircraft_type)}</option>`).join('');
  $('jobs').innerHTML=jobs.length?jobs.map(j=>`<article class="job"><span class="badge">${esc(j.status)}</span><h4>${j.briefing?.startsWith('Recovery · ')?'Return':'Mobile'} · ${esc(j.departure)} → ${esc(j.destination)} · ${j.flight_number?`BMA${esc(j.flight_number)}${esc(j.flight_suffix||'T')}`:'Flight number assigned on claim'}</h4><p>Support: <strong>${esc(j.support_registration)}</strong> · ${j.briefing?.startsWith('Recovery · ')?'Assisted':'Grounded'}: ${esc(j.grounded_registration)} · Pilot: ${esc(j.claimed_pilot_id||'Unassigned')}</p><p class="briefing">${esc(j.briefing)}</p>${j.completion_notes?`<p>Closing notes: ${esc(j.completion_notes)}</p>`:''}<p><small>Job ${esc(j.id)} · ${esc(new Date(j.created_at).toLocaleString('en-GB'))}</small></p><div class="job-actions">${j.discord_message_id?`<button data-action="sync" data-id="${esc(j.id)}">SYNC DISCORD</button>`:j.status==='OPEN'?`<button data-action="publish" data-id="${esc(j.id)}">${j.publish_started_at?'CHECK PUBLICATION':'PUBLISH TO DISCORD'}</button>`:''}${j.status==='CLAIMED'?`<button data-action="COMPLETED" data-id="${esc(j.id)}">COMPLETE JOB</button>`:''}${['OPEN','CLAIMED'].includes(j.status)?`<button data-action="CANCELLED" data-id="${esc(j.id)}">CANCEL JOB</button>`:''}</div></article>`).join(''):'<p class="muted">No jobs yet. If no support aircraft appear, activate an appropriate engineering aircraft through your fleet administration first.</p>';
 }
 async function load(){
  await authorise();
  const results=await Promise.all([client.from('tech_ops_jobs').select('*').order('created_at',{ascending:false}).limit(500),client.from('fleet').select('registration,aircraft_type,fleet_class,operational_status,current_location').eq('lifecycle_status','CURRENT'),Promise.resolve(client.rpc('bmg_orders64',{action64:'board',p:{}})).catch(()=>null)]);
  const board72=results.pop()
  dispatchOrders72=board72?.data?.orders||null
  for(const r of results)if(r.error)throw r.error;
  jobs=results[0].data||[];fleet=results[1].data||[];render();ctx50.local.dispatchEvent(new Event('jobs41'));
 }
 async function run(action){if(busy)return;busy=true;ctx50.local.querySelectorAll('#jobs41 button,#refresh,#signOutButton').forEach(b=>b.disabled=true);try{await action();}catch(e){tell(e.message||'Request failed. Refresh to check the latest job state.');}finally{busy=false;ctx50.local.querySelectorAll('#jobs41 button,#refresh,#signOutButton').forEach(b=>b.disabled=false);}}
 $('support').addEventListener('change',()=>{const r=fleet.find(r=>r.registration===$('support').value);$('departure').value=r?.current_location||'';});
 $('createForm').addEventListener('submit',e=>{e.preventDefault();run(async()=>{if(!await crew53.ask('Create this mobile engineering job?')||!ctx50.valid())return;await rpc('tech_ops_create_job',{p_grounded_registration:$('grounded').value,p_support_registration:$('support').value,p_departure:$('departure').value,p_briefing:$('briefing').value});$('createForm').reset();tell('Job available in My Flight → British Midland Engineering.');await load();});});
 $('jobs').addEventListener('click',e=>{const b=e.target.closest('button[data-action]');if(!b)return;run(async()=>{
  if(['publish','sync'].includes(b.dataset.action)){if(!await crew53.ask('Update this job on Discord?')||!ctx50.valid())return;await edge(b.dataset.action,b.dataset.id);tell('Discord message updated.');}
  else{const notes=window.prompt('Enter completion/cancellation notes. The grounded aircraft will remain on hold.');if(!notes?.trim())return;if(!await crew53.ask('Close the job and retain the aircraft hold?')||!ctx50.valid())return;await rpc('tech_ops_close_job',{p_job_id:b.dataset.id,p_status:b.dataset.action,p_notes:notes});tell('Job closed. Aircraft release remains a separate action.');try{await edge('sync',b.dataset.id);}catch{tell('Job closed, but Discord could not be updated. Use Sync Discord after checking the connection.');}}
  await load();
 });});
 $('refresh').addEventListener('click',()=>run(async()=>{try{await load()}catch(e){ctx50.local.dispatchEvent(new Event('jobsError57'));throw e}}));
 $('signOutButton').addEventListener('click',()=>run(async()=>{const {error}=await Promise.resolve({error:null});if(error)throw error;ctx50.navigate('/connect/manage/');}));
 client.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT')ctx50.navigate('/connect/manage/');});
 load().then(()=>{$('authGate').classList.add('hidden');$('dispatchApp').classList.remove('hidden');if(ctx50.startEngineering)queueMicrotask(()=>ctx50.startEngineering(client,()=>jobs));}).catch(e=>{$('authMessage').textContent=e.message;});
})();


}
