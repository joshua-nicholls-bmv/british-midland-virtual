'use strict';
const centre37=(()=>{
 const node=(p,t,v='')=>{const n=document.createElement(t);n.textContent=v;p.append(n);return n};
 const btn=(p,v,fn)=>{const b=node(p,'button',v);b.onclick=fn;return b};
 const get=async(s,path,body)=>(await api('/rest/v1/'+path,s.token,body)).json();
 async function remove(s,path){
  const r=await fetch(endpoint+'/rest/v1/'+path,{method:'DELETE',headers:{apikey:apiKey,Authorization:'Bearer '+s.token,Prefer:'return=representation'},signal:AbortSignal.timeout(12000)});
  if(!r.ok||!(await r.json()).length)throw Error()
 }
 const uk=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',dateStyle:'medium',timeStyle:'short'});
 const dur=m=>m==null?'—':Math.floor(m/60)+'h '+m%60+'m';
 const eligible=r=>r.requires_review===false&&/^(submitted|completed)$/i.test(r.status);
 const label=r=>[r.flight_number,r.departure+' → '+r.arrival,r.registration].filter(Boolean).join(' · ');
 const fields='id,submitted_at,stand,landing,off_blocks,takeoff,flight_number,departure,arrival,aircraft,registration,status,requires_review,flight_purpose,atc_callsign,atc_provider,block_minutes,airborne_minutes,landings,go_arounds,landing_rate_fpm,flight_score,flight_grade,performance_rating,landing_assessment,score_deduction,fuel_used_kg,max_altitude_ft,max_ground_speed_kt';
 const stamp=t=>t?uk.format(new Date(t))+' UK':'—';
 function report(r){
  view('ledger');const root=$('report37');root.replaceChildren();root.hidden=false;$('records37').hidden=true;
  btn(root,'← Flight history',()=>{root.hidden=true;$('records37').hidden=false});
  node(root,'h2',label(r));node(root,'p',stamp(r.submitted_at)+' · '+r.status+(r.requires_review?' · Review requested':''));
  const grid=node(root,'div');grid.className='tiles37';
  for(const [name,value] of Object.entries({'Aircraft':r.aircraft,'Purpose':r.flight_purpose,'ATC':[r.atc_callsign,r.atc_provider].filter(Boolean).join(' · '),'Score / 100':r.flight_score,'Grade':r.flight_grade,'Performance':r.performance_rating,'Deductions':r.score_deduction,'Landing (fpm)':r.landing_rate_fpm,'Assessment':r.landing_assessment,'Landings':r.landings,'Go-arounds':r.go_arounds,'Fuel used (kg)':r.fuel_used_kg,'Peak altitude (ft)':r.max_altitude_ft,'Peak speed (kt)':r.max_ground_speed_kt,'Block time':dur(r.block_minutes),'Airborne':dur(r.airborne_minutes),'Out':stamp(r.off_blocks),'Off':stamp(r.takeoff),'On':stamp(r.landing),'In':stamp(r.stand)})){
   const tile=node(grid,'div');node(tile,'small',name);node(tile,'strong',value??'—')
  }
 }
 function draw(s){
  const root=$('rows37'),rs=s.reports37;
  root.replaceChildren();
  if(!rs){node(root,'p',s.issue37?'Flight history unavailable. Use Refresh to retry.':'Loading flight history…');return}
  const good=rs.filter(eligible),mode=$('tab37').value;
  $('search37').hidden=mode!=='Flights';
  if(s.issue37)node(root,'p','More reports could not be loaded. Use Refresh to retry.');
  if(mode==='Flights'){
   const matches=rs.filter(r=>(label(r)+' '+r.aircraft).toLowerCase().includes($('search37').value.toLowerCase().trim()));
   if(!matches.length)node(root,'p','No matching flights.');
   for(const r of matches.slice(0,s.limit37||25)){
    const b=btn(root,label(r),()=>report(r));node(b,'small',stamp(r.submitted_at)+' · '+dur(r.block_minutes)+' · '+(r.flight_score??'—')+'/100 · '+r.status)
   }
   if(matches.length>(s.limit37||25))btn(root,'Show more',()=>{s.limit37=(s.limit37||25)+25;draw(s)});
   if(s.more37)btn(root,'Load older reports',()=>history(s,true));return
  }
  if(s.more37){btn(root,'Load complete history for statistics',()=>history(s,true,true));return}
  const count=k=>new Set(good.map(r=>r[k]?.trim().toUpperCase()).filter(Boolean)).size;
  if(mode==='Achievements'){
   const grid=node(root,'div');grid.className='tiles37';
   for(const [name,n,steps] of [['First flight',good.length,[1]],['Long haul',good.reduce((v,r)=>Math.max(v,r.airborne_minutes/60),0),[6]],['Regular flyer',good.length,[10,50,100]],['Flight hours',good.reduce((v,r)=>v+r.block_minutes/60,0),[15,50,100]],['Network explorer',count('arrival'),[10,25,40]],['Fleet explorer',count('aircraft'),[3,5,8]],['Cargo crew',good.filter(r=>/^ECV/i.test(r.flight_number)).length,[10,25,50]]]){
    const tile=node(grid,'div'),tier=steps.filter(t=>n>=t).length;
    node(tile,'strong',name);node(tile,'p',(tier?(steps.length===1?'Earned':['Bronze','Silver','Gold'][tier-1]):'In progress')+' · '+Math.floor(n)+' / '+(steps[tier]||steps.at(-1)));
    const bar=node(tile,'progress');bar.max=steps[tier]||steps.at(-1);bar.value=n;bar.setAttribute('aria-label',name)
   }
   node(root,'h3','Event awards');for(const a of s.awards37||[])node(root,'p',a.event_name+' · '+(a.description||'')+' · '+stamp(a.awarded_at));
   if(!s.awards37?.length)node(root,'p',s.awards37?'No awards yet.':'Awards unavailable.');return
  }
  const groups=new Map();
  for(const r of good){
   const k=mode==='Monthly'?new Date(r.stand||r.landing||r.submitted_at).toLocaleDateString('sv-SE',{timeZone:'Europe/London'}).slice(0,7):r[mode==='Aircraft'?'aircraft':'arrival']||'Unknown';
   const item=groups.get(k)||[0,0,0];item[0]++;item[1]+=Number(r.block_minutes);item[2]+=Number(r.airborne_minutes);groups.set(k,item)
  }
  node(root,'p',good.length+' eligible flights · UK dates');
  for(const [k,[n,m,a]] of [...groups].sort((a,b)=>mode==='Monthly'?b[0].localeCompare(a[0]):b[1][0]-a[1][0]))node(root,'p',k+' · '+n+' flights · '+dur(m)+' block · '+dur(a)+' airborne')
 }
 async function history(s,more=false,all=false){
  if(s.loading37)return;s.loading37=true;s.issue37=false;
  try{
   let offset=more?s.reports37.length:0;
   do{
    const rows=await get(s,'pireps?select='+fields+'&pilot_id=eq.'+encodeURIComponent(s.uid)+'&order=submitted_at.desc,id.desc&limit=100&offset='+offset);
    if(current!==s)return;
    if(!offset)s.reports37=[];
    const seen=new Set(s.reports37.map(r=>r.id));
    s.reports37.push(...rows.filter(r=>!seen.has(r.id)));offset+=rows.length;s.more37=rows.length===100;
    if(s.more37&&rows.every(r=>seen.has(r.id)))throw Error()
   }while(all&&s.more37)
  }catch{s.issue37=true}
  finally{s.loading37=false}
  if(current!==s)return;
  write('recent37',s.reports37?.length?'':s.issue37?'History unavailable':'No reports yet.');
  for(const r of s.reports37?.slice(0,3)||[])btn($('recent37'),label(r)+' · '+(r.flight_score??'—')+'/100',()=>report(r));
  draw(s);phase(s)
 }
 $('search37').oninput=$('tab37').onchange=()=>draw(current);
 function phase(s){
  if(!s||current!==s)return;
  const r=s.reports37?.[0],age=Date.now()-Date.parse(r?.submitted_at);
  const flying=s.live&&Date.now()-Date.parse(s.live.last_heartbeat)>=-30000&&Date.now()-Date.parse(s.live.last_heartbeat)<120000;
  const post=!s.live&&!s.liveError&&!flying&&age>=0&&age<7200000&&(!s.release?.briefing||Date.parse(s.release.issued_at)<=Date.parse(r.submitted_at));
  const state=flying?'air':post?'post':s.release?.briefing?'prep':'rest';
  $('lounge').dataset.state=state;
  if(post){
   write('welcomeDate','Post flight · '+stamp(r.submitted_at));write('pilotLine',label(r));write('openDuty','Read debrief →');$('openDuty').onclick=()=>report(r);
   write('flightLabel','Latest flight');write('nextRoute',r.departure+' → '+r.arrival);write('nextInfo',dur(r.block_minutes)+' block · '+(r.flight_score??'—')+'/100')
  }
  unified38.paint(s,state,r);const actions=$('actions37');if(actions.childElementCount&&actions.dataset.mode===state)return;actions.dataset.mode=state;actions.replaceChildren();
  for(const [name,page] of ({air:[['Messages','telex'],['Station weather','wx'],['Dispatch','briefing']],post:[['My logbook','ledger'],['Next duty','roster']],prep:[['Station weather','wx'],['Messages','telex'],['Checklists','library']],rest:[['Plan my week','roster'],['My logbook','ledger'],['Company Centre','crew']]})[state])btn(actions,name,()=>view(page))
 }
 function rank(s){
  const r=s.rank37,g=s.goals37?.find(v=>v.rank===r);
  const next=g?.next_rank||({'Cadet':'First Officer','First Officer':'Senior First Officer','Senior First Officer':'Captain'})[r];
  const p=$('rank37');p.replaceChildren();node(p,'strong',r||'Rank unavailable');
  if(next)node(p,'span',' · Next rank · '+next+' · Management review');
  if(g&&s.minutes37!=null){const bar=node(p,'progress');bar.max=g.block_hours*60;bar.value=s.minutes37;bar.setAttribute('aria-label','Promotion hours');node(p,'small',dur(s.minutes37)+' of '+g.block_hours+'h')}
 }
 function notice(s){
  const p=$('notice37');p.replaceChildren();
  $('review37').hidden=!s.noticeText;if(!s.noticeText)return;
  node(p,'strong','Operations notice · Acknowledgement required');node(p,'p',s.noticeText);
  const seen=s.read37===s.published37;
  const b=btn(p,seen?'Acknowledged':'Acknowledge notice',async()=>{
   b.disabled=true;const published_at=s.published37;
   try{await api('/rest/v1/mc_notice_reads',s.token,{published_at});s.read37=published_at}
   catch(e){if(e.message==='409')s.read37=published_at;else{b.disabled=false;b.textContent='Not recorded · Retry';return}}
   if(s===current)notice(s)
  });b.disabled=seen
 }
 function events(s){
  if(!s||s!==current)return;
  for(const details of $('crewEvents').querySelectorAll('details[data-id]')){
   details.querySelector('.join37')?.remove();
   const id=details.dataset.id,yes=s.join37?.has(id);
   const b=btn(details,!s.join37?'Registration unavailable':yes?'Leave event':'Register for event',async()=>{
    b.disabled=true;
    try{
     if(yes)await remove(s,'acars_event_attendance?event_id=eq.'+encodeURIComponent(id)+'&pilot_id=eq.'+encodeURIComponent(s.uid));
     else await api('/rest/v1/acars_event_attendance',s.token,{event_id:id,pilot_id:s.uid});
     if(current!==s)return;
     if(yes)s.join37.delete(id);else s.join37.add(id);
     events(s)
    }catch{b.disabled=false;b.textContent='Change unconfirmed · Refresh'}
   });
   b.className='join37';b.disabled=!s.join37
  }
  write('joined37',!s.join37?'Checking registrations…':'');
  for(const e of s.events37||[])if(s.join37?.has(String(e.id))&&Date.parse(e.starts_at)>Date.now()&&!e.cancelled)add('joined37','p','Registered · '+e.title+' · '+stamp(e.starts_at))
 }
 function load(s,force=false){
  if(!s||s!==current||!force&&Date.now()-s.extra37<120000)return;s.extra37=Date.now();
  const own='&pilot_id=eq.'+encodeURIComponent(s.uid);
  const task=(path,done)=>get(s,path).then(rows=>{if(current===s)done(rows)}).catch(()=>{});
  task('acars_pilot_ranks?select=rank'+own,rows=>{s.rank37=rows[0]?.rank;rank(s)});
  task('mc_rank_goals?select=rank,next_rank,block_hours',rows=>{s.goals37=rows;rank(s)});
  task('pilot_event_awards?select=event_name,description,awarded_at'+own+'&order=awarded_at.desc',rows=>{s.awards37=rows;draw(s)});
  task('acars_event_attendance?select=event_id'+own,rows=>{s.join37=new Set(rows.map(r=>String(r.event_id)));events(s)});
  task('mc_notice_reads?select=published_at&order=published_at.desc&limit=1',rows=>{s.read37=rows[0]?.published_at;notice(s)});
  if(force||!s.reports37||$('ledger').hidden)history(s)
 }
 function clear(){
  for(const id of ['recent37','rank37','actions37','notice37','joined37','rows37','report37','online37'])write(id,'');
  $('tab37').selectedIndex=0;$('search37').value='';$('report37').hidden=true;$('records37').hidden=false;week37.clear()
 }
 $('toLog37').onclick=()=>view('ledger');$('directory37').onclick=()=>resourceDesk.support();
 $('mail37').onclick=()=>view('telex');$('online37').onclick=()=>view('crew');
 const unread=()=>write('mail37','Messages · '+($('unread').hidden?'No unread':$('unread').textContent+' unread'));
 new MutationObserver(unread).observe($('unread'),{childList:true,attributes:true,subtree:true});unread();
 return {clear,phase,rank,load,notice,events,get,remove,node,btn}
})();

const coords37={"BIKF":[63.99,-22.62],"EBBR":[50.9,4.48],"EDDB":[52.37,13.5],"EDDF":[50.04,8.57],"EDDH":[53.63,9.99],"EDDL":[51.29,6.77],"EDDM":[48.35,11.79],"EETN":[59.41,24.83],"EFHK":[60.32,24.96],"EFRO":[66.56,25.83],"EGAA":[54.66,-6.22],"EGAC":[54.62,-5.87],"EGBB":[52.45,-1.75],"EGCC":[53.35,-2.27],"EGJB":[49.43,-2.6],"EGLL":[51.47,-0.45],"EGNT":[55.04,-1.69],"EGNX":[52.83,-1.33],"EGPD":[57.2,-2.2],"EGPE":[57.54,-4.05],"EGPF":[55.87,-4.43],"EGPH":[55.95,-3.36],"EHAM":[52.31,4.77],"EHRD":[51.96,4.44],"EICK":[51.84,-8.49],"EIDW":[53.42,-6.27],"EKCH":[55.62,12.66],"ELLX":[49.63,6.21],"ENGM":[60.2,11.1],"ENTC":[69.68,18.92],"EPGD":[54.38,18.47],"EPKK":[50.08,19.79],"EPWA":[52.17,20.97],"ESSA":[59.65,17.92],"EVRA":[56.92,23.97],"GCFV":[28.45,-13.86],"GCLA":[28.63,-17.76],"GCLP":[27.93,-15.39],"GCRR":[28.95,-13.61],"GCTS":[28.04,-16.57],"GMAD":[30.33,-9.41],"GMMX":[31.61,-8.04],"LBSF":[42.7,23.41],"LCLK":[34.88,33.62],"LCPH":[34.72,32.49],"LDDU":[42.56,18.27],"LDSP":[43.54,16.3],"LEAL":[38.28,-0.56],"LEBB":[43.3,-2.91],"LEBL":[41.3,2.08],"LEIB":[38.87,1.37],"LEMD":[40.47,-3.56],"LEMG":[36.67,-4.5],"LEPA":[39.55,2.74],"LEVC":[39.49,-0.48],"LEZL":[37.42,-5.89],"LFBO":[43.63,1.36],"LFLB":[45.64,5.88],"LFLL":[45.73,5.08],"LFMN":[43.66,7.21],"LFPG":[49.01,2.55],"LGAV":[37.94,23.94],"LGIR":[35.34,25.18],"LGKR":[39.6,19.91],"LGRP":[36.41,28.09],"LHBP":[47.44,19.26],"LIMC":[45.63,8.72],"LIMF":[45.2,7.65],"LIML":[45.45,9.28],"LIPZ":[45.51,12.35],"LIRF":[41.8,12.24],"LIRN":[40.89,14.29],"LKPR":[50.1,14.26],"LMML":[35.86,14.48],"LOWI":[47.26,11.34],"LOWS":[47.79,13],"LOWW":[48.11,16.57],"LPFR":[37.01,-7.97],"LPMA":[32.7,-16.77],"LPPR":[41.24,-8.68],"LPPT":[38.78,-9.14],"LSGG":[46.24,6.11],"LSZH":[47.46,8.55],"LTAI":[36.9,30.8],"LTFM":[41.28,28.75],"LXGB":[36.15,-5.35],"EGNS":[54.08,-4.62],"EGHI":[50.95,-1.36],"EGTE":[50.73,-3.41],"EGFF":[51.4,-3.34],"EGHQ":[50.44,-5],"EGJJ":[49.21,-2.2]};
function range37(d,a){const x=coords37[d],y=coords37[a],k=Math.PI/180;if(!x||!y)return false;return 3440.065*2*Math.asin(Math.sqrt(Math.sin((x[0]-y[0])*k/2)**2+Math.cos(x[0]*k)*Math.cos(y[0]*k)*Math.sin((x[1]-y[1])*k/2)**2))<=2400}
'use strict';
const week37=(()=>{
 const {get,remove,node,btn}=centre37;
 const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/London',dateStyle:'short',timeStyle:'short'});
 const iso=t=>new Date(t).toISOString(),key=l=>[l.Day,l.Time,l.Flight,l.Registration].join('|');
 const at=l=>Date.parse(l.Day+'T'+l.Time+':00Z'),end=l=>at(l)+60000*l.BlockMinutes;
 const when=t=>({Day:iso(t).slice(0,10),Time:iso(t).slice(11,16)});
 const type=t=>String(t).toUpperCase().replace(/BOEING |AIRBUS |-/g,'').replace('737800','B738');
 const cls=t=>String(t).toUpperCase().replace(/[ _]CLASS$/,'').replaceAll(' ','_');
 let days=[],services=[],fleet=[],original=[],draft=[],pending,ready=false,version=0;
 const note=v=>write('k37',v);
 function clear(){
  version++;services=[];fleet=[];days=[];original=[];draft=[];ready=false;pending=null;
  for(const id of ['days37','air37','edit37','grid37','count37','sync37'])write(id,'');
  for(const id of ['to37','from37'])$(id).value='';
  $('time37').value='19:00';$('back37').checked=false;$('max37').value=4;$('max37').oninput();$('cancel37').hidden=true;note('Choose your flying days and I’ll find a service.')
 }
 function compatible(a,l){
  const c=cls(a.fleet_class),d=cls(l.fleet_class),t=type(a.aircraft_type),r=a.registration;
  if(t==='B738')return c===d&&d==='BEATING_HEART'&&range37(l.Departure,l.Arrival);
  if(c!==d&&!(r==='G-BMFW'&&t==='A332'&&c==='PIONEER'&&d==='BEATING_HEART')&&!(r==='G-BMLY'&&t==='A333'&&['PIONEER','BEATING_HEART'].includes(c)&&['PIONEER','BEATING_HEART'].includes(d)))return false;
  return !l.aircraft_type||type(l.aircraft_type)===t||(r==='G-BMLY'&&l.aircraft_type==='A35K')
 }
 function valid(l,others){
  const start=at(l),clock=fmt.format(Date.now());
  if(!days.includes(l.Day)||l.Day+' '+l.Time<=clock||!(l.BlockMinutes>0))return false;
  if([start,start-3600000].filter(t=>fmt.format(t)===l.Day+' '+l.Time).length!==1)return false;
  if(l.effective_from&&l.Day<l.effective_from||l.effective_to&&l.Day>l.effective_to)return false;
  if(others.some(o=>start<end(o)+2700000&&at(o)<end(l)+2700000))return false;
  return !(current.weekEvents37||current.events37||[]).some(e=>{
   if(e.cancelled||!current.join37?.has(String(e.id)))return false;
   const day=fmt.format(Date.parse(e.starts_at)).slice(0,10);
   return l.Day<=day&&iso(end(l)).slice(0,10)>=day
  })
 }
 function match(l){return services.find(v=>v.Flight===l.Flight&&v.Departure===l.Departure&&v.Arrival===l.Arrival)}
 function delta(){return {additions:draft.filter(l=>!original.some(o=>key(o)===key(l))),removals:original.filter(o=>!draft.some(l=>key(o)===key(l)))}}
 function paint(){
  const grid=$('grid37');grid.replaceChildren();write('edit37','');
  for(const d of days){
   const day=node(grid,'div');node(day,'strong',new Date(d+'T12:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric'}));
   for(const e of current.weekEvents37||current.events37||[])if(!e.cancelled&&current.join37?.has(String(e.id))&&fmt.format(Date.parse(e.starts_at)).startsWith(d))node(day,'p','Event · '+e.title);
   for(const l of draft.filter(l=>l.Day===d).sort((a,b)=>at(a)-at(b))){
    const b=btn(day,l.Time+' · '+l.Flight,()=>edit(l));node(b,'strong',l.Departure+' → '+l.Arrival);node(b,'small',l.Registration+' · '+(l.Status||'Draft'));
    b.disabled=!!pending||!ready||l.Status&&l.Status!=='Planned'||d+' '+l.Time<=fmt.format(Date.now())
   }
  }
  const n=delta();write('count37',draft.length+' legs · '+draft.reduce((v,l)=>v+l.BlockMinutes,0)+' min planned · '+n.additions.length+' additions · '+n.removals.length+' removals');
  $('planner37').hidden=!!pending;$('cancel37').hidden=!pending;
  $('send37').disabled=!ready||!n.additions.length&&!n.removals.length;
  $('make37').disabled=!services.length||!fleet.length||!current.join37||!current.weekEvents37;
 }
 function edit(l){
  const root=$('edit37');root.replaceChildren();
  const group=l.PairId?draft.filter(v=>v.PairId===l.PairId).sort((a,b)=>at(a)-at(b)):[l],others=draft.filter(v=>!group.includes(v));
  node(root,'h3',group.length>1?'Edit return pair':'Edit '+l.Flight);
  const control=(label,tag)=>node(node(root,'label',label),tag);
  const date=control('Day','select'),clock=control('UK time','input'),reg=control('Registration','select');
  for(const d of days)date.add(new Option(d,d));date.value=group[0].Day;clock.type='time';clock.value=group[0].Time;
  for(const a of fleet.filter(a=>group.every(v=>match(v)&&compatible(a,match(v)))))reg.add(new Option(a.registration,a.registration));
  reg.value=l.Registration;
  btn(root,'Apply',()=>{
   if(!clock.value||!reg.value)return note('Select an eligible aircraft and time.');
   const shift=at({Day:date.value,Time:clock.value})-at(group[0]);
   const moved=group.map(v=>({...v,...when(at(v)+shift),Registration:reg.value,Status:null}));
   if(!moved.every(v=>valid(v,others)))return note('Check the dates, schedule, joined events and 45-minute turnaround.');
   draft=others.concat(moved);paint();note('Changes staged. Send them when you’re ready.')
  });
  btn(root,'Remove from draft',()=>{draft=others;paint();note('Removal staged. Your desktop roster is unchanged.')});
  btn(root,'Cancel',()=>root.replaceChildren());root.scrollIntoView({block:'center'})
 }
 $('max37').oninput=()=>write('length37',$('max37').value+' hours');
 $('undo37').onclick=()=>{draft=original.slice();paint();note('Local changes discarded.')};
 $('make37').onclick=()=>{
  const time=$('time37').value,selected=[...$('days37').querySelectorAll(':checked')],max=$('max37').value*60;
  if(!time||!selected.length)return note('Choose a time and at least one flying day.');
  let total=0;
  for(const box of selected){
   const pool=[];
   for(const l of services){
    if(l.BlockMinutes>max||$('from37').value&&l.Departure!==$('from37').value.trim().toUpperCase()||$('to37').value&&l.Arrival!==$('to37').value.trim().toUpperCase())continue;
    const legs=[{...l,Day:box.value,Time:time}];
    if($('back37').checked)legs.push({...services[l.reverse],...when(end(legs[0])+2700000)});
    if(!legs.every(v=>v.BlockMinutes<=max&&valid(v,draft)))continue;
    const choices=fleet.filter(a=>(!$('air37').value||$('air37').value===a.registration)&&legs.every(v=>compatible(a,v)));
    if(choices.length)pool.push({legs,choices})
   }
   const pick=a=>a[Math.floor(Math.random()*a.length)];
   if(!pool.length)continue;
   const {legs,choices}=pick(pool),a=pick(choices),pair=legs.length>1?crypto.randomUUID():null;
   legs.forEach((l,j)=>draft.push({...l,Registration:a.registration,PairId:pair,ReturnLeg:!!j}));total++
  }
  paint();note('I found '+total+' of '+selected.length+' days.'+(total<selected.length?' Try another time or route. Joined event days stay clear.':' Check the week below before sending.'))
 };
 async function enter(force=false){
  if(days.length&&!force&&!pending&&(delta().additions.length||delta().removals.length))return;
  clear();const s=current,id=version;
  const start=Date.parse(fmt.format(Date.now()).slice(0,10)+'T00:00Z');
  days=Array.from({length:7},(_,i)=>iso(start+86400000*i).slice(0,10));
  for(const d of days){const label=node($('days37'),'label'),b=node(label,'input');b.type='checkbox';b.value=d;label.append(new Date(d+'T12:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric'}))}
  paint();write('sync37','Checking ACARS…');
  const [pairs,planes,queue,snap,attendance,events]=await Promise.all(['rpc/acars_schedule_catalog','rpc/acars_fleet_directory','mc_week_proposals?select=revision,additions,removals','acars_shared_rosters?select=legs,sharing_enabled&owner_id=eq.'+encodeURIComponent(s.uid),'acars_event_attendance?select=event_id&pilot_id=eq.'+encodeURIComponent(s.uid),'acars_events?select=id,title,starts_at,cancelled&starts_at=gte.'+encodeURIComponent(new Date().toISOString())+'&starts_at=lt.'+encodeURIComponent(iso(Date.now()+8*86400000))].map(p=>get(s,p,p.startsWith('rpc')?{}:undefined).catch(()=>null)));
  if(id!==version||s!==current)return;
  if(attendance&&events){s.join37=new Set(attendance.map(r=>String(r.event_id)));s.weekEvents37=events}else s.weekEvents37=null;
  for(const p of pairs||[])if(p.enabled&&p.outbound_minutes>0&&p.return_minutes>0){
   const i=services.length;
   services.push({...p,Flight:p.prefix+p.outbound_number,Departure:p.departure,Arrival:p.arrival,BlockMinutes:+p.outbound_minutes,reverse:i+1},{...p,Flight:p.prefix+(+p.outbound_number+1),Departure:p.arrival,Arrival:p.departure,BlockMinutes:+p.return_minutes,reverse:i})
  }
  fleet=(planes||[]).filter(a=>a.lifecycle_status==='CURRENT'&&a.operational_status==='AVAILABLE'&&!['G-BMRK','G-BMEX'].includes(a.registration)&&cls(a.fleet_class)!=='TECH_OPS');
  $('air37').add(new Option('Surprise me',''));for(const a of fleet)$('air37').add(new Option(a.registration+' · '+a.aircraft_type,a.registration));
  original=(snap?.[0]?.legs||[]).filter(l=>days.includes(l.Day)).map(l=>({...match(l),...l,BlockMinutes:match(l)?.BlockMinutes||l.BlockMinutes||1}));
  pending=queue?.[0];ready=!!queue&&!!snap&&!!services.length&&!!fleet.length&&!!s.join37&&!!s.weekEvents37;
  draft=pending?original.filter(l=>!pending.removals.some(v=>key(l)===key(v))).concat(pending.additions.map(l=>({...match(l),...l}))):original.slice();
  paint();write('sync37',pending?'Awaiting review in ACARS → My Roster → Review Connect.':!queue?'Private sync unavailable. Preview only.':!ready?'Schedule, fleet or attendance unavailable. Refresh to retry.':snap?.[0]?.sharing_enabled===false?'Sharing is off. Desktop checks private flights before import.':'Desktop approval required. Joined event days are reserved.')
 }
 $('cancel37').onclick=async()=>{
  const s=current;$('cancel37').disabled=true;
  try{await remove(s,'mc_week_proposals?revision=eq.'+encodeURIComponent(pending.revision));if(current===s)enter(true)}
  catch{if(current===s)note('Could not confirm withdrawal. Refresh to check.')}
  finally{$('cancel37').disabled=false}
 };
 $('send37').onclick=async()=>{
  const s=current,n=delta();
  if(n.additions.some(l=>!valid(l,draft.filter(o=>o!==l))))return note('Check for passed departures, events or overlaps before sending.');
  const slim=({Day,Time,Flight,Departure,Arrival,Registration,PairId,ReturnLeg})=>({Day,Time,Flight,Departure,Arrival,Registration,PairId,ReturnLeg});
  $('send37').disabled=true;
  try{await api('/rest/v1/mc_week_proposals',s.token,{additions:n.additions.map(slim),removals:n.removals.map(slim)});if(current===s)enter(true)}
  catch{if(current===s){note('Delivery unconfirmed. Refresh to check for a pending request.');$('send37').disabled=false}}
 };
 return {enter,clear,canRefresh:()=>pending||(!delta().additions.length&&!delta().removals.length)}
})();

$('dRoster37').onclick=()=>view('roster');
$('review37').onclick=()=>{view('crew');$('notice37').scrollIntoView({block:'center'})};