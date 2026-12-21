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
 async function planning42(){
  const root=div(main,'plan42');
  root.textContent='Checking inspection records…';
  const request=async(p_action,p_data={})=>{
   const r=await client.rpc('bmg_engineering_planning',{p_action,p_data});
   if(r.error)throw r.error;return r.data
  };
  let result;
  try{result=await request('read')}catch(e){
   root.textContent=['PGRST202','42883'].includes(e.code)?'Run the Stage 1.5 SQL in Supabase, then refresh. Other Engineering tabs remain available.':'Inspection records unavailable. Check your management session and refresh.';
   btn(root,'Retry',render);return
  }
  if(!root.isConnected)return;
  root.replaceChildren();
  const {plans,rules,bases,stats:s,workload:w}=result;
  const due=p=>['Due','Overdue'].includes(p.stage),near=p=>p.stage==='Approaching';
  const upcoming=plans.filter(p=>!p.paused&&p.forecast_days!=null&&p.forecast_days<=7);
  const heading=div(root,'engHead');
  el(heading,'h2',page==='scheduled'?'Scheduled maintenance':'Engineering intelligence');
  el(heading,'small','Advisory only · '+fmt(result.asof));
  const forecast=p=>p.paused|| (due(p)?(p.due_since?'Due since '+fmt(p.due_since):'Due now'):p.forecast_days==null?'No recent usage':'Est. '+p.forecast_days+' days to inspection');
  function submit(action,values){
   const note=field(body,action==='complete'?'Inspection notes':'Reason for change','textarea');
   const save=btn(body,action==='complete'?'Confirm inspection':'Save interval',async()=>{
    if(busy)return;
    const payload=values();
    if(!payload)return;
    if(note.value.trim().length<3){notice.textContent='Enter at least three characters.';note.focus();return}
    const id=serial;busy=true;save.disabled=true;
    try{await request(action,{...payload,note:note.value.trim()});if(id===serial)dialog.close();await load(true)}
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
   if(near(p)||due(p)){if(!p.local_base)btn(body,p.availability==='AVAILABLE'?'Schedule inspection':'Review dispatch',()=>schedule44(p.reg));
    el(body,'h3','Record completed inspection');
    el(body,'p','Starts a full inspection interval and maintenance cooldown. Open defects, jobs and aircraft status stay unchanged.');
    const {reg,revision,version,class_name}=p;
    submit('complete',()=>({reg,revision,version,class_name}))
   }
  }
  if(page==='intelligence'){
   metrics(root,[['Flights · 28 days',s.flights],['Active aircraft',s.aircraft],['Cycles',s.cycles],['Airborne',hours(s.minutes)],['Flights · 7 days',s.week]]);
   el(root,'h3','Tech Ops workload');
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
  metrics(root,[['Current aircraft',plans.length],...['Approaching','Due','Overdue'].map(k=>[k,plans.filter(p=>p.stage===k).length]),['Due within 7d incl. late',upcoming.length]]);
  el(root,'p',''+(plans.some(p=>p.basis)?'Eligible PIREPs count from the last signed inspection, earlier recorded maintenance or the first flight. Historical usage uses a full interval.':'Historical usage pending SQL installation.')+' Review starts at 80%. Forecasts use the past 28 days of flying. Idle days add no usage.');
  const bar=div(root,'engRow'),q=field(bar,'Aircraft or station','search'),stage=select(bar,'Status',[['','All statuses'],...pairs([...new Set(plans.map(p=>p.stage))])]),group=select(bar,'Fleet class',[['','All classes'],...pairs(rules.map(r=>r.class_name))]);
  btn(bar,'Edit intervals',intervals);
  const list=div(root);
  function draw(){
   list.replaceChildren();
   const matches=plans.filter(p=>(!stage.value||p.stage===stage.value)&&(!group.value||group.value===p.class_name)&&[p.reg,p.station,p.model,text(p.class_name)].join(' ').toUpperCase().includes(q.value.trim().toUpperCase()));
   el(list,'small',matches.length+' aircraft');
   for(const p of matches){
    const val=n=>p.unit==='hours'?hours(n):n+' cycles';
    const card=div(list,'check42');card.dataset.stage=p.stage;
    row(card,[['Aircraft',p.reg,text(p.class_name)+' · '+(p.station||'Unknown')+' · '+(p.basis||'Initial interval')],['Inspection',p.stage,forecast(p)],['Usage',p.target?val(p.used)+' / '+val(p.target):'—',p.target?p.percent_used+'% · '+p.used_cycles+' cycles · '+hours(p.used_minutes):'No interval'],['Defects',p.outstanding+' open',p.recurring+' recurring · 90d']],()=>detail(p),'Details');
    if((near(p)||due(p))&&!p.local_base)btn(card,p.availability==='AVAILABLE'?'Schedule inspection':'Review dispatch',()=>schedule44(p.reg));if(p.target){const meter=el(card,'progress');meter.max=100;meter.value=Math.min(100,p.percent_used);meter.setAttribute('aria-label',p.reg+' inspection interval used')}
   }
  }
  q.value=focus44;focus44='';q.oninput=stage.onchange=group.onchange=draw;draw()
 }

 async function moves44(action='board',payload={}){
  const r=await client.rpc('bmg_engineering_moves',{p_action:action,p_data:payload});
  if(r.error)throw r.error;return r.data
 }
 async function save44(action,values){
  if(busy)return;
  const id=serial;busy=true;notice.textContent='Saving…';
  try{
   await moves44(action,values);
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
   if(job||!opts.length||opts[0].blocked){
    el(body,'p',job?job.number+' · '+job.state:opts[0]?.blocked||'Refresh the inspection schedule.');
    btn(body,'View Dispatch',()=>{dialog.close();change('dispatch')});return
   }
   const p=opts[0];
   el(body,'small',p.model+' · '+p.stage+' · '+p.dep);
   const day=field(body,'Planned date (UTC)','date',b.today);day.min=b.today;
   day.max=new Date(Date.parse(b.today)+30*86400000).toISOString().slice(0,10);
   const route=select(body,'Engineering base and movement',[]),summary=div(body,'summary42');
   const instructions=field(body,'Pilot instructions','textarea','Return '+reg+' for scheduled inspection. Report to Engineering on stand.');
   instructions.maxLength=800;
   const actions=div(body,'engRow');
   const send=act=>{
    const option=opts[Number(route.value)];
    if(!option||!day.value||!day.reportValidity()||instructions.value.trim().length<3){notice.textContent='Choose a date and include instructions.';return}
    const {reg,revision,dep,dest,purpose,number}=option;
    save44(act,{reg,revision,dep,dest,purpose,number,planned:day.value,notes:instructions.value.trim()})
   };
   btn(actions,'Approve movement',()=>send('approve'));
   btn(actions,'Dismiss recommendation',()=>send('dismiss'));
   route.onchange=()=>{
    const o=opts[Number(route.value)];
    summary.textContent=o?o.dep+' → '+o.dest+' · '+(o.number?o.number+' · '+hours(o.mins)+' planned block':'Empty ferry · number allocated on approval')+' · '+(o.stage==='Overdue'?'High priority':'Routine'):'Select a valid date.'
   };
   day.onchange=()=>{
    route.replaceChildren();
    const valid=opts.filter(o=>(!o.effective_from||o.effective_from<=day.value)&&(!o.effective_to||o.effective_to>=day.value));
    valid.sort((a,b)=>Number(!!b.number)-Number(!!a.number)||Number(b.preferred)-Number(a.preferred));
    for(const o of valid)route.add(new Option(o.dest+' · '+o.station_name+' · '+(o.number||'Empty ferry'),String(opts.indexOf(o))));
    route.onchange()
   };
   day.onchange();
   el(body,'p','Advisory only. Approval lists this movement for Tech Ops pilots. It does not reserve the aircraft or start a flight. Dismissal records this decision and leaves the inspection due.')
  }catch(e){if(serial===id)notice.textContent=e.code==='PGRST202'?'Install the Engineering Movements SQL first.':'Could not check movements. Refresh and try again.'}
 }
 async function dispatch44(){
  const root=div(main,'plan42'),bar=div(root,'engHead');
  el(bar,'h2','Engineering movements');
  btn(bar,'Schedule inspection',()=>change('scheduled'));
  el(root,'p','Scheduled returns and empty ferries · Advisory only · Refresh to check live flights and filed reports.');
  try{
   const b=await moves44();if(!root.isConnected)return;
   metrics(root,['Awaiting positioning','Assigned','In transit','Awaiting inspection'].map(s=>[s,b.jobs.filter(j=>j.state===s).length]));
   if(!b.jobs.length)el(root,'p','No approved movements. Choose an aircraft in Scheduled maintenance to review its options.');
   for(const j of b.jobs){
    row(root,[['Movement',j.number,j.purpose==='SCHEDULED'?'Scheduled return':'Empty ferry'],['Aircraft',j.reg,j.dep+' → '+j.dest],['Planned UTC',j.planned,j.pilot_id||'Unassigned'],['Status',j.state,j.notes]],()=>{
     open(j.reg+' · '+j.number);el(body,'p',j.dep+' → '+j.dest+' · '+j.planned+' · '+j.state);
     el(body,'p',j.notes);
     if(j.state==='Awaiting inspection')btn(body,'Review inspection',()=>{dialog.close();focus44=j.reg;change('scheduled')});
     if(j.state==='Verify arrival')el(body,'p','Matching report received. Check the fleet location, eligibility and open support jobs before sign-off.');
     if(j.state==='Review required')el(body,'p','Recheck location, availability, inspection status and schedule. Wait for any pending report before replacing this movement.');
     if(!['In transit','Aircraft in use'].includes(j.state))btn(body,'Cancel movement',()=>{
      open('Cancel '+j.number+'?');el(body,'p','This removes the assignment only. It leaves aircraft status and inspection counters unchanged.');btn(body,'Confirm cancellation',()=>save44('cancel',{id:j.id}))
     })
    },'Review')
   }
   const recent=el(root,'details');el(recent,'summary','Recent decisions · '+b.recent.length);
   for(const j of b.recent)el(recent,'p',fmt(j.closed_at)+' · '+j.reg+' · '+j.dep+' – '+j.dest+' · '+j.closed)
  }catch(e){el(root,'p',e.code==='PGRST202'?'Install the Engineering Movements SQL, then refresh.':'Movement list unavailable. Refresh to retry.')}
 }
 let focus44='';

 const jobsPanel=document.getElementById('jobs41');
 const names={overview:'Overview',intelligence:'Intelligence',scheduled:'Scheduled maintenance',defects:'Defect board',records:'Technical records',dispatch:'Dispatch',maintenance:'Maintenance',support:'Engineering fleet',settings:'Settings',audit:'Audit log'};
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
  overview.hidden=page!=='overview';main.hidden=false;
  if(page==='dispatch'){dispatch44();return} if(['intelligence','scheduled'].includes(page)){planning42();return}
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
