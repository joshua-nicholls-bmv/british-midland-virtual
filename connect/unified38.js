'use strict';
const unified38=(()=>{
 const {node,btn}=centre37,rail=$('mainRail'),start=$('lounge');
 const nav=p=>rail.querySelector('[data-page="'+p+'"]');
 const jump=(root,name,page)=>btn(root,name,()=>view(page));
 function section(id,where){
  const row=document.createElement('div');row.id=id;row.className='links38';$(where).prepend(row);return row
 }
 // Existing keyboard and action handlers stay with their original controls.
 const account=$('account38'),menu=$('panel38');
 const collapse=()=>{menu.hidden=true;account.setAttribute('aria-expanded','false')};
 account.onclick=()=>{if(!menu.hidden)return collapse();menu.hidden=false;account.setAttribute('aria-expanded','true')};
 document.addEventListener('click',e=>{if(!$('identity38').contains(e.target))collapse()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){collapse();account.focus()}});
 $('identity38').addEventListener('focusout',e=>{if(!$('identity38').contains(e.relatedTarget))collapse()});
 node(menu,'strong').id='pilot38';menu.append(nav('profile'),document.querySelector('[data-page="devices"]'));
 const company=section('company38','crew');
 company.append(nav('resources'));company.append($('directory37'));
 $('directory37').textContent='Directory & support';
 const dispatch=section('dispatch38','briefing');
 dispatch.append(document.querySelector('[data-page="wx"]'),document.querySelector('[data-page="library"]'));
 dispatch.append($('deskToolsPad'));
 jump(section('weather38','telex'),'Station weather','wx');
 btn($('weather38'),'Scratchpad',()=>$('notesButton').click());
 $('resourceTools').remove();$('tools').remove();
 const calendar=nav('home').querySelector('svg');
 nav('roster').prepend(calendar);nav('home').remove();nav('tools').remove();
 nav('ledger').insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 3h15v18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM3 17h17M8 7h8M8 11h6"/></svg>');
 nav('crew').lastChild.textContent='Company';
 rail.querySelectorAll('.railLabel').forEach(n=>n.remove());
 for(const p of ['lounge','briefing','flight','telex','roster','ledger','crew'])rail.insertBefore(nav(p),$('goManagement'));
 const spot=$('focus38'),duty=$('home');
 start.append(duty);duty.querySelector('#cockpit').before(deckActions);duty.querySelector('.dTitle h2').textContent='Duty details';
 $('dHome').textContent='← Home';
 const pages=['lounge','briefing','flight','telex','roster','ledger','crew','profile','devices','wx','library','resources'];
 let last='lounge',back='lounge';
 function show(page){
  collapse();
  const parent={resources:'crew',profile:'lounge',devices:'lounge',wx:'briefing',library:'briefing'}[page];
  if(page!==last){
   back=page==='wx'&&last==='telex'?'telex':page==='library'&&last==='resources'?'resources':page==='devices'&&last==='profile'?'profile':parent||'lounge';
   last=page
  }
  for(const id of pages)$(id).hidden=page!==id;
  duty.hidden=page!=='lounge';
  for(const b of document.querySelectorAll('[data-page]')){
   if(b.dataset.page===page||b.dataset.page===(parent?(back==='telex'?'telex':back==='resources'?'crew':parent):null))b.setAttribute('aria-current','page');
   else b.removeAttribute('aria-current')
  }
  const row=$('dBack');row.hidden=!parent;
  row.firstElementChild.textContent='← '+({lounge:'Home',crew:'Company',briefing:'Dispatch',profile:'My profile',telex:'Messages',resources:'Pilot resources'})[back];
  row.firstElementChild.onclick=()=>view(back)
 }
 const metrics=(root,data)=>{
  const box=node(root,'div');box.className='metrics38';
  for(const [key,val] of data){const cell=node(box,'div');node(cell,'small',key);node(cell,'strong',val??'—')}
 };
 const part=(root,title)=>{const card=node(root,'div');card.className='homePanel';node(card,'h2',title);return card};
 function trip(){
  if(!current||start.dataset.state!=='air'||!$('eta38'))return;
  const vals=[...$('tripValues').querySelectorAll('b')].map(b=>b.textContent);
  write('eta38','');metrics($('eta38'),[['Remaining',vals[0]],['Next fix',vals[1]],['ETA · UTC',vals[3]],['Fuel on board',$('fuelValues').querySelector('b')?.textContent]]);
  $('track38').value=$('routeBar').value;$('track38').hidden=$('routeBar').hidden||!$('progressNote').textContent.includes('%');
  write('hint38',$('progressNote').textContent||'Waiting for a current position.')
 }
 const observe=new MutationObserver(trip);
 for(const id of ['progressNote','tripValues','fuelValues'])observe.observe($(id),{childList:true,subtree:true});
 let signature='';
 function paint(s,state,r){
  const b=s.release?.briefing,l=s.live;
  write('pilot38',[s.firstName,s.pilot].filter(Boolean).join(' · '));write('avatar38',(s.firstName||s.pilot||'P').slice(0,1).toUpperCase());
  const stamp=JSON.stringify([state,l?.id,l?.last_heartbeat,s.release?.revision,s.release?.accepted_at,r?.id,s.nextDuty,s.liveError,!!l,s.loaded]);
  if(state==='rest'){
   write('openDuty',s.nextDuty?'View roster →':'Plan my week →');$('openDuty').onclick=()=>view('roster');
   if(s.loaded&&!s.nextDuty&&!s.rosterIssue)write('nextInfo','Choose your flying days and let Karlos suggest a route.');
  }else{
   const from=state==='air'?l.departure:state==='prep'?b.Departure:r.departure;
   const to=state==='air'?l.arrival:state==='prep'?b.Arrival:r.arrival;
   write('helloPilot',(from||'—')+' → '+(to||'—'));
   if(state==='prep')write('pilotLine',[b.Flight,b.Aircraft,b.Registration].filter(Boolean).join(' · '));
   if(state==='post')write('pilotLine',[r.flight_number,r.registration,'Flight report filed'].filter(Boolean).join(' · '));
  }
  $('signal38').hidden=state==='air'||(!l&&!s.liveError);
  write('signal38',s.liveError?'Live tracking unavailable. Refresh to reconnect.':'Tracking signal out of date. Check desktop ACARS.');
  if(signature===stamp)return;if(state==='rest'){if(start.lastElementChild!==duty)start.append(duty)}else if(spot.nextElementSibling!==duty)spot.after(duty);signature=stamp;
  spot.replaceChildren();spot.hidden=state==='rest';
  if(state==='prep'){
   const release=part(spot,'Dispatch release');
   metrics(release,[['Block time',b.Block],['Distance',b.Distance],['Cruise',b.Cruise],['Alternate',b.NotamAlternate]]);
   node(release,'p',b.Route||'See Dispatch for route details.').className='route38';
   const prep=part(spot,'Before departure');
   node(prep,'strong',s.release.accepted_at?'Briefing accepted':b.NotamsOmitted?'Review full NOTAMs in ACARS':'Briefing awaiting review');
   node(prep,'p',[b.AtcProvider,b.AtcCallsign].filter(Boolean).join(' · '));
   const wx=(b.Weather||[]).find(w=>w.Icao===b.Departure);
   if(wx?.Metar)node(prep,'p','Imported · '+wx.Metar).className='route38'
  }else if(state==='air'){
   const panel=part(spot,'Flight progress');
   const progress=node(panel,'progress');progress.id='track38';progress.max=100;progress.setAttribute('aria-label','Route completion');
   node(panel,'div').id='eta38';node(panel,'p').id='hint38';
   const data=part(spot,'Live aircraft');
   const unit=(n,u)=>Number.isFinite(n)?Math.round(n).toLocaleString('en-GB')+' '+u:'—';
   metrics(data,[['Altitude',unit(l.altitude,'ft')],['Ground speed',unit(l.ground_speed,'kt')],['Vertical speed',unit(l.vertical_speed,'ft/min')],['Heading',unit(l.heading,'°')]]);
   node(data,'p',[l.registration,l.atc_callsign].filter(Boolean).join(' · '));trip()
  }else if(state==='post'){
   const stats=part(spot,'Flight performance');
   metrics(stats,[['Score',r.flight_score==null?'—':r.flight_score+'/100'],['Grade',r.flight_grade],['Touchdown',r.landing_rate_fpm==null?'—':r.landing_rate_fpm+' fpm'],['Block time',r.block_minutes==null?'—':Math.floor(r.block_minutes/60)+'h '+r.block_minutes%60+'m']]);
   node(stats,'p',[r.requires_review?'Review requested':r.status,r.landing_assessment].filter(Boolean).join(' · '));
   const next=part(spot,'Next duty'),leg=s.nextDuty;
   node(next,'strong',leg?leg.Departure+' → '+leg.Arrival:'No upcoming duty');
   node(next,'p',leg?[leg.Flight,leg.Day,leg.Time+' UK'].join(' · '):s.rosterIssue||'Plan another flight with Karlos.')
  }
 }
 function clear(){collapse();signature='';last=back='lounge';spot.replaceChildren();write('avatar38','');write('pilot38','');$('signal38').hidden=true;duty.hidden=true}
 return {show,paint,clear}
})();

