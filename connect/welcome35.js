'use strict';
const pilotHome=(()=>{
 const uk=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/London',dateStyle:'short',timeStyle:'short'});
 const day=new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'Europe/London'});
 const stamp=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Europe/London'});
 const date=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
 const duration=m=>Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m';
 const node=(root,tag,text)=>{const n=document.createElement(tag);n.textContent=text;root.append(n);return n};
 const links=[
 ['Download ACARS','Latest Windows installer','https://github.com/joshua-nicholls-bmv/British-Midland-ACARS-Releases/releases/latest'],
 ['Fleet liveries','Includes the PMDG 737-800 fleet pack','/pilot-hub/liveries/'],
 ['Flight documents','SOP v1.3 · Fleet Schedules v1.2','/pilot-hub/library/'],
 ['Pilot Portal','All crew resources','/pilot-hub/'],
 ['Getting started','Set up BMAcars','/pilot-hub/bmacars-setup/'],
 ['First flight','Planning and preparation','/pilot-hub/first-flight/'],
 ['VATSIM','First flight guide','/pilot-hub/vatsim/'],
 ['SayIntentions.AI','Setup guide','/pilot-hub/sayintentions/'],
 ['Crew support','Get help from the team','/pilot-hub/support/']];
 for(const [i,[title,hint,url]] of links.entries()){
   for(const id of i<4?['quickResources','portalLinks']:['portalLinks']){
     const a=add(id,'a','');a.href=url;a.target='_blank';a.rel='noopener';
     node(a,'strong',title+' ↗');node(a,'span',hint)
   }
 }
 function menu(on){
   const nav=$('mainRail');nav.classList.toggle('expanded',on);
   $('railMore').setAttribute('aria-expanded',String(on));$('railMore').lastChild.textContent=on?'Close':'More'
 }
 $('railMore').onclick=()=>menu(!$('mainRail').classList.contains('expanded'));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('mainRail').classList.contains('expanded')){menu(false);$('railMore').focus()}});
 document.addEventListener('click',e=>{if(!$('mainRail').contains(e.target))menu(false)});
 $('goManagement').onclick=()=>{menu(false);$('deskKey').click()};
 const manager=()=>{$('goManagement').hidden=$('deskKey').hidden};
 new MutationObserver(manager).observe($('deskKey'),{attributes:true,attributeFilter:['hidden']});manager();
 for(const [id,page] of Object.entries({toRoster:'roster',toProfile:'profile',toResources:'resources',toCrew:'crew',mySettings:'devices'}))$(id).onclick=()=>view(page);
 $('toEvents').onclick=()=>{view('crew');$('crewEvents').scrollIntoView({block:'center'})};
 $('toBoard').onclick=()=>{view('telex');if(!$('companyBoard').hidden)$('companyBoard').open=true};
 function clear(){
   menu(false);$('goManagement').hidden=true;
   for(const id of ['helloPilot','pilotLine','profileName','nextRoute','nextInfo','monthList','profileTotals','frontNews','frontEvents','bulletins','totalHours','monthly'])write(id,'');
   $('openDuty').onclick=null;
 }
 function paint(s){
   if(!s||s!==current)return;
   const now=Date.now(),live=s.live&&Math.abs(now-Date.parse(s.live.last_heartbeat))<120000?s.live:null,b=s.release?.briefing;
   const leg=s.nextDuty;
   write('welcomeDate',(live?'On duty':b?'Flight preparation':'Off duty')+'   /   '+day.format(now));
   write('helloPilot','Welcome back, '+(s.firstName||s.pilot));
   write('pilotLine',live?'Tracking '+live.flight_number+' · '+live.flight_phase:b?'Your ACARS briefing is ready to review.':leg?'Your next rostered flight is '+leg.Flight+'.':'British Midland Group · Crew home');
   write('openDuty',live?'Live operations →':b?'Review dispatch →':'Open My Duty →');
   $('openDuty').onclick=()=>view(live?'flight':b?'briefing':'home');
   write('flightLabel',live?'Active flight':b?'Prepared flight':'Next duty');
   const dep=live?.departure||b?.Departure||leg?.Departure,arr=live?.arrival||b?.Arrival||leg?.Arrival;
   write('nextRoute',dep&&arr?dep+' → '+arr:s.loaded?'No upcoming duty':'Checking roster…');
   write('nextInfo',live?[live.flight_number,live.registration,live.flight_phase].filter(Boolean).join(' · '):b?[b.Flight,b.Registration,b.Block].filter(Boolean).join(' · '):leg?[leg.Flight,stamp.format(Date.parse(leg.Day+'T12:00Z')).split(',')[0],leg.Time+' UK',leg.Registration].filter(Boolean).join(' · '):s.rosterIssue||'Plan your next sector in ACARS.');
   write('profileName',[$('who').textContent||s.pilot].join(''));
   const posts=s.company?.posts?.filter(m=>!m.pending&&!m.thread&&Date.parse(m.expires)>now).sort((a,b)=>Number(b.urgent)-Number(a.urgent))||[];
   const notes=[...posts.map(m=>(m.urgent?'Priority · ':'')+m.title),s.noticeText].filter(Boolean).slice(0,3);
   write('bulletins',notes.length?'':s.loaded?'No current notices.':'Checking notices…');
   for(const text of notes){const p=add('bulletins','p',text);p.title=text}
 }
 async function stats(s,force=false){
   if(!s||s.statPending||!force&&Date.now()-s.statTime<300000)return;
   s.statPending=true;
   try{
      const rows=await (await api('/rest/v1/rpc/acars_logbook_activity',s.token)).json();
      if(current!==s)return;
      const months=rows.filter(r=>r.category==='month').sort((a,b)=>b.label.localeCompare(a.label));
      const total=months.reduce((n,m)=>n+Number(m.block_minutes),0);
      const flights=months.reduce((n,m)=>n+Number(m.flights),0);
      write('totalHours',duration(total));write('monthly',months.find(m=>m.label===uk.format(new Date()).slice(0,7))?.flights??0);
      write('profileTotals',flights+' eligible flights · '+duration(total)+' block time');
      write('monthList',months.length?'':'No eligible flights yet.');
      for(const m of months)add('monthList','p',m.label+' · '+m.flights+' flights · '+duration(Number(m.block_minutes)));
      s.statTime=Date.now()
   }catch{if(current===s){for(const id of ['monthly','totalHours'])write(id,'—');write('monthList','');write('profileTotals','Activity unavailable. Tap Refresh to retry.')}}
   finally{s.statPending=false}
 }
 function stories(rows,open){
   write('frontNews',rows.length?'':'No published stories.');
   for(const a of rows.slice(0,3)){
      const b=add('frontNews','button',''),img=new Image();img.alt='';img.loading='lazy';
      img.src=/^\/assets\/images\//.test(a.image)?a.image:'/assets/images/home/hero-3.jpg';img.onerror=()=>img.hidden=true;b.append(img);
      const text=node(b,'span','');node(text,'small',date.format(Date.parse(a.published))+' · '+(a.category||'Company'));node(text,'strong',a.title);
      b.onclick=()=>{view('crew');open(a,b)}
   }
 }
 function events(rows){
   const upcoming=rows.filter(e=>!e.cancelled&&Date.parse(e.starts_at)>Date.now()).slice(0,2);
   write('frontEvents',upcoming.length?'':'No upcoming events scheduled.');
   for(const e of upcoming){const p=add('frontEvents','p','');node(p,'strong',e.title);node(p,'span',stamp.format(Date.parse(e.starts_at))+' UK · '+[e.departure,e.arrival].filter(Boolean).join(' → '))}
 }
 function enter(page){
   menu(false);$('railMore').classList.toggle('active',['resources','profile','tools','crew','devices','wx','library','briefing'].includes(page));
   if(page==='lounge'||page==='profile'){paint(current);stats(current);if(page==='lounge')crewRoom.update()}
 }
 return {paint,clear,events,stories,enter,stats}
})();

