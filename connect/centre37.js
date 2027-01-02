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
 const book=$('ledger'),paper=$('records37'),picker=$('tab37'),search=$('search37'),detail=$('report37');
 const make=(p,t,c,v='')=>{const n=node(p,t,v);n.className=c;return n};
 const cover=make(book,'div','cover55'),frame=make(cover,'div','stamp55');
 const mark=make(frame,'img','brand55');mark.src='/assets/images/logo.png';mark.alt='British Midland Group';
 make(frame,'small','caps55','British Midland Group');
 make(frame,'h2','','PILOT’S LOG BOOK');
 const plaque=make(frame,'div','plaque55');
 make(plaque,'small','caps55','Issued to');const signature=make(plaque,'strong','ink55'),serial55=make(plaque,'span','');
 const open55=btn(frame,'Open logbook →',()=>section55('Flights'));
 const tabs=make(book,'div','tabs55');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Logbook sections');
 const names55={Flights:'Flights',Monthly:'Activity',Aircraft:'Aircraft',Destinations:'Destinations',Achievements:'Awards'};
 const controls55=Object.keys(names55).map(key=>btn(tabs,names55[key],()=>section55(key)));
 btn(tabs,'Close book',()=>flip55(()=>{cover.hidden=false;detail.hidden=paper.hidden=true;tabs.hidden=true;open55.focus({preventScroll:true})},true));
 const heading55=paper.querySelector('h2'),byline55=paper.querySelector('small');
 heading55.tabIndex=-1;picker.hidden=true;cover.hidden=false;tabs.hidden=paper.hidden=true;
 search.placeholder='Flight, airport, type or registration';
 const identity55=()=>{signature.textContent=current?.firstName||'Pilot';serial55.textContent=current?.pilot||''};
 let page55=0,leaf55=null;
 function flip55(change,back=false){
  book.querySelectorAll('.turn55').forEach(x=>x.remove());leaf55=null;
  const old=[cover,paper,detail].find(e=>!e.hidden);
  if(old&&old.offsetWidth&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&book.animate){
   const clone=old.cloneNode(true);
   clone.inert=true;clone.setAttribute('aria-hidden','true');
   clone.removeAttribute('id');clone.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
   clone.classList.add('turn55');
   clone.style.height=old.offsetHeight+'px';clone.style.top=old.offsetTop+'px';
   book.append(clone);leaf55=clone;
   const a=clone.animate([{transform:'perspective(1550px) rotateY(0)',filter:'brightness(1)'},{transform:'perspective(1550px) rotateY(-46deg)',filter:'brightness(.87)',offset:.56},{transform:'perspective(1550px) rotateY(-96deg)',filter:'brightness(.64)'}],{duration:460,easing:'cubic-bezier(.3,.12,.22,1)'});
   a.onfinish=()=>{clone.remove();if(leaf55===clone)leaf55=null};
   if(back){a.reverse();a.currentTime=460}
  }
  change();
  if(back&&leaf55){
   const target=[cover,paper,detail].find(e=>!e.hidden);
   if(target){const under=leaf55.cloneNode(true);under.classList.add('under55');book.append(under);leaf55.getAnimations()[0]?.finished.then(()=>under.remove(),()=>under.remove());setTimeout(()=>under.remove(),520);const copy=target.cloneNode(true);copy.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));leaf55.className=target.className+' turn55';leaf55.replaceChildren(...copy.childNodes);leaf55.style.height=target.offsetHeight+'px';leaf55.style.top=target.offsetTop+'px'}
  }
  if(book.getBoundingClientRect().top<0)book.scrollIntoView({block:'start'})
 }
 function section55(key){
  if(!current)return;
  const before=picker.selectedIndex;
  flip55(()=>{
   picker.value=key;page55=0;cover.hidden=detail.hidden=true;tabs.hidden=paper.hidden=false;
   draw(current);heading55.focus({preventScroll:true})
  },cover.hidden&&Object.keys(names55).indexOf(key)<before)
 }
 function dated55(value){
  return value?new Date(value).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'2-digit',timeZone:'Europe/London'}):'—'
 }
 function sheet55(s,root,rows,head,renderRow){
  const size=8,pages=Math.max(1,Math.ceil(rows.length/size));
  page55=Math.min(page55,pages-1);
  const grid=make(root,'div','grid55 '+(head.length===4?'stats55':''));
  const top=make(grid,'div','row55 labels55');for(const h of head)node(top,'span',h);
  const slice=rows.slice(page55*size,(page55+1)*size);
  for(const r of slice)renderRow(grid,r);
  if(!rows.length)make(grid,'p','empty55',search.value&&picker.value==='Flights'?'No matching entries. Try another flight or airport.':'Your first submitted ACARS report will appear here.');
  if(picker.value==='Flights'&&rows.length){
   const total=slice.reduce((n,r)=>n+(Number(r.block_minutes)||0),0);
   make(root,'p','total55','Page total · '+slice.length+' '+(slice.length===1?'flight':'flights')+' · '+dur(total)+' block')
  }
  const foot=make(root,'div','foot55');
  const turn=delta=>flip55(()=>{page55+=delta;draw(s);heading55.focus({preventScroll:true})},delta<0);
  btn(foot,'← Previous',()=>turn(-1)).disabled=page55===0;
  make(foot,'small','folio55','Page '+(page55+1)+' of '+pages).setAttribute('aria-live','polite');
  btn(foot,'Next →',()=>turn(1)).disabled=page55===pages-1;
  if(s.more37){
   const load=btn(root,'Load older flights',async()=>{load.disabled=true;load.textContent='Loading…';await history(s,true)});
   load.className='load55'
  }
 }
 function flights55(s,root,rs){
  const q=search.value.trim().toLowerCase();
  const matches=rs.filter(r=>[label(r),r.aircraft,r.atc_callsign,dated55(r.submitted_at)].join(' ').toLowerCase().includes(q));
  sheet55(s,root,matches,['Date · UK','Flight','Route','Aircraft','Block','Score'],(grid,r)=>{
   const b=btn(grid,'',()=>report(r));b.className='row55 ink55';b.title='Open flight report';
   const values=[dated55(r.submitted_at),r.flight_number||'—',[r.departure,r.arrival].join(' → '),r.registration||'—',dur(r.block_minutes),r.flight_score==null?'—':r.flight_score+'/100'];
   const cells=values.map(v=>node(b,'span',v));
   node(cells[3],'small',r.aircraft||'');
   node(cells[5],'small',r.requires_review?'In review':r.status||'');if(r.requires_review)cells[5].className='flag55';
  })
 }
 let start55;
 book.addEventListener('touchstart',e=>{start55=e.touches.length===1&&!e.target.closest('input,select,textarea,.tabs55')?e.touches[0]:null},{passive:true});
 book.addEventListener('touchend',e=>{
  if(!start55||!current)return;
  const p=e.changedTouches[0],dx=p.clientX-start55.clientX,dy=p.clientY-start55.clientY;start55=null;
  if(Math.abs(dx)<76||Math.abs(dx)<Math.abs(dy)*2)return;
  if(!cover.hidden&&dx<0)open55.click();
  else if(!detail.hidden&&dx>0)detail.querySelector('button')?.click();
  else if(!paper.hidden)paper.querySelectorAll('.foot55 button')[dx<0?1:0]?.click()
 },{passive:true});


 function report(r){
  const previous=picker.value;
  view('ledger');flip55(()=>render55(r,previous));
 }
 function render55(r,previous){
  cover.hidden=true;tabs.hidden=false;const root=$('report37');root.replaceChildren();root.hidden=false;$('records37').hidden=true;
  btn(root,'← Back to logbook',()=>flip55(()=>{root.hidden=true;paper.hidden=false;picker.value=previous;draw(current);heading55.focus({preventScroll:true})},true));
  make(root,'small','caps55','Flight report · '+current.pilot);
  node(root,'h2',label(r));node(root,'p',stamp(r.submitted_at)+' · '+r.status+(r.requires_review?' · Review requested':''));
  const grid=node(root,'div');grid.className='tiles37';
  for(const [name,value] of Object.entries({'Aircraft':r.aircraft,'Purpose':r.flight_purpose,'ATC':[r.atc_callsign,r.atc_provider].filter(Boolean).join(' · '),'Score / 100':r.flight_score,'Grade':r.flight_grade,'Performance':r.performance_rating,'Deductions':r.score_deduction,'Landing (fpm)':r.landing_rate_fpm,'Assessment':r.landing_assessment,'Landings':r.landings,'Go-arounds':r.go_arounds,'Fuel used (kg)':r.fuel_used_kg,'Peak altitude (ft)':r.max_altitude_ft,'Peak speed (kt)':r.max_ground_speed_kt,'Block time':dur(r.block_minutes),'Airborne':dur(r.airborne_minutes),'Out':stamp(r.off_blocks),'Off':stamp(r.takeoff),'On':stamp(r.landing),'In':stamp(r.stand)})){
   const tile=node(grid,'div');node(tile,'small',name);node(tile,'strong',value??'—')
  }
 }
 function draw(s){
  if(!s||s!==current)return;
  identity55();
  const root=$('rows37'),rs=s.reports37;
  heading55.textContent=({Flights:'Flight ledger',Monthly:'Monthly activity',Aircraft:'Aircraft record',Destinations:'Destinations',Achievements:'Achievements'})[picker.value];
  byline55.textContent='British Midland Group  /  '+s.pilot;
  controls55.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===picker.selectedIndex)));
  search.hidden=picker.value!=='Flights';
  root.replaceChildren();
  if(!rs){node(root,'p',s.issue37?'Flight history unavailable. Use Refresh to retry.':'Loading flight history…');return}
  const good=rs.filter(eligible),mode=$('tab37').value;
  $('search37').hidden=mode!=='Flights';
  if(s.issue37)node(root,'p','More reports could not be loaded. Use Refresh to retry.');
  if(mode==='Flights')return flights55(s,root,rs);
  if(s.more37){btn(root,'Load complete history for statistics',()=>history(s,true,true));return}
  const count=k=>new Set(good.map(r=>r[k]?.trim().toUpperCase()).filter(Boolean)).size;
  if(mode==='Achievements'){
   const grid=node(root,'div');grid.className='tiles37 awards55';
   for(const [name,n,steps] of [['First flight',good.length,[1]],['Long haul',good.reduce((v,r)=>Math.max(v,r.airborne_minutes/60),0),[6]],['Regular flyer',good.length,[10,50,100]],['Flight hours',good.reduce((v,r)=>v+r.block_minutes/60,0),[15,50,100]],['Network explorer',count('arrival'),[10,25,40]],['Fleet explorer',count('aircraft'),[3,5,8]],['Cargo crew',good.filter(r=>/^ECV/i.test(r.flight_number)).length,[10,25,50]]]){
    const tile=node(grid,'div'),tier=steps.filter(t=>n>=t).length;
    tile.dataset.level=tier;node(tile,'strong',name);node(tile,'p',(tier?(steps.length===1?'Earned':['Bronze','Silver','Gold'][tier-1]):'In progress')+' · '+Math.floor(n)+' / '+(steps[tier]||steps.at(-1)));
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
  const ordered=[...groups].sort((a,b)=>mode==='Monthly'?b[0].localeCompare(a[0]):b[1][0]-a[1][0]);
  sheet55(s,root,ordered,[{Monthly:'Month',Aircraft:'Aircraft',Destinations:'Airport'}[mode],'Flights','Block','Airborne'],(grid,[k,[n,m,a]])=>{
   const row=make(grid,'div','row55 ink55');
   const label=mode==='Monthly'?new Date(k+'-01T12:00:00Z').toLocaleDateString('en-GB',{month:'short',year:'numeric',timeZone:'UTC'}):k;
   for(const v of [label,n,dur(m),dur(a)])node(row,'span',v)
  })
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
  write('recent37',s.reports37?.length?'':s.issue37?'History unavailable':'File a flight in ACARS to see your latest results here.');
  for(const [i,r] of (s.reports37?.slice(0,3)||[]).entries()){
   const b=btn($('recent37'),label(r)+' · '+(r.flight_score??'—')+'/100',()=>report(r));
   if(!i){b.className='latest87';b.textContent='';node(b,'strong','Last flight · '+label(r));node(b,'span','Block '+dur(r.block_minutes)+' · Airborne '+dur(r.airborne_minutes)+' · Score '+(r.flight_score??'—')+'/100 →')}
  }
  draw(s);phase(s)
 }
 search.oninput=()=>{page55=0;draw(current)};picker.onchange=()=>section55(picker.value);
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
  unified38.paint(s,state,r);shell49.paint(s,state);const actions=$('actions37');if(actions.childElementCount&&actions.dataset.mode===state)return;actions.dataset.mode=state;actions.replaceChildren();
  for(const [name,page] of ({air:[['Messages','telex'],['Station weather','wx'],['Dispatch','briefing']],post:[['My logbook','ledger'],['Pilot resources','resources']],prep:[['Station weather','wx'],['Messages','telex'],['Checklists','library']],rest:[['Weather','wx'],['My logbook','ledger'],['Company Centre','crew']]})[state])btn(actions,name,()=>view(page))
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
 function load(s,force=false){if(s===current&&s)identity55();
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
  $('tab37').selectedIndex=0;$('search37').value='';book.querySelectorAll('.turn55').forEach(n=>n.remove());leaf55=null;page55=0;cover.hidden=false;tabs.hidden=detail.hidden=paper.hidden=true;signature.textContent=serial55.textContent=byline55.textContent='';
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
$('review37').onclick=()=>{view('crew');$('notice37').scrollIntoView({block:'center'})};