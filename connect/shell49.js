'use strict';
const shell49=(()=>{
 const rail=$('mainRail'),home=$('lounge'),management=$('goManagement'),nav=p=>document.querySelector('[data-page="'+p+'"]');
 const el=(root,tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;root.append(n);return n};
 const button=(root,text,fn)=>{const n=el(root,'button','',text);n.type='button';n.onclick=fn;return n};
 const mode=el(home,'div','modes49'),modeText=el(mode,'strong','', 'Crew home'),toggle=el(mode,'div','switch49');
 home.prepend(mode);
 let manual=null,session=null,state='rest';
 const choices=['Off duty','On duty'].map((name,i)=>button(toggle,name,()=>{manual=!!i;paint(current,state)}));
 const auto=button(mode,'Auto',()=>{manual=null;paint(current,state)});
 auto.title='Follow the ACARS briefing and flight status';
 const banner=el(home,'section','hero49'),caption=el(banner,'small'),title=el(banner,'h1'),info=el(banner,'p'),links=el(banner,'div','links49');
 mode.after(banner);
 const main=button(links,'',()=>{}),second=button(links,'',()=>{});
 const shortcut=home.querySelector('.shortcuts');
 banner.after(shortcut);
 const desk=el(home,'div','flight49');shortcut.after(desk);
 for(const [label,p] of [['Briefing','briefing'],['Weather','wx'],['TELEX','telex'],['Checklists','library'],['Live map','flight'],['Scratchpad',null]])button(desk,label,()=>p?view(p):$('notesButton').click());
 const strip51=el(home,'div','strip51'),wx51=el(home,'div','wx51');
 banner.after(strip51,wx51);
 const cards51=['Altitude','Ground speed','Vertical speed','Unread TELEX'].map((label,i)=>{
 const c=button(strip51,'',()=>{if(i===3)view('telex');else{view('flight');$('progressTab').click()}});
 el(c,'span','',label);return el(c,'strong','','—')
 });
 let key51='',time51=0;
 function draw51(s,l,b,on){
 const stations=[l?.departure||b?.Departure,l?.arrival||b?.Arrival].filter(v=>/^[A-Z]{4}$/.test(v||''));
 strip51.hidden=!on;wx51.hidden=!on||!stations.length;
 for(const [i,value] of [l?.altitude,l?.ground_speed,l?.vertical_speed].entries())cards51[i].textContent=value==null?'—':Math.round(value).toLocaleString('en-GB')+' '+['ft','kt','ft/min'][i];
 cards51[3].textContent=$('unread').hidden?'0':$('unread').textContent;
 const k=on&&stations.length?[l?.id||s.release?.issued_at,...stations].join('/'):'';
 if(k!==key51){key51=k;time51=0;wx51.replaceChildren()}
 if(!k||home.hidden||document.hidden||Date.now()-time51<300000)return;
 time51=Date.now();wx51.replaceChildren();
 for(const code of new Set(stations)){
 const btn=button(wx51,'',()=>{view('wx');$('station').value=code;$('station').dataset.manual='1';requestWeather(false)});
 el(btn,'small','',code+' · METAR');const report=el(btn,'span','','Checking weather…');
 fetchWx(s,code,'metar').then(r=>{if(s===current&&key51===k)report.textContent=r?.raw||'Report unavailable · Try weather'}).catch(()=>report.textContent='Report unavailable · Try weather')
 }
 }
 new MutationObserver(()=>{cards51[3].textContent=$('unread').hidden?'0':$('unread').textContent}).observe($('unread'),{attributes:true,childList:true,subtree:true});
 const homeNews=home.querySelector('.homeLower');shortcut.after(homeNews);
 $('toCrew').textContent='Crew Room →';
 const status51=el(home,'button','status51');banner.before(status51);
 status51.onclick=()=>{manual=null;paint(current,state)};
 const library=nav('resources');rail.insertBefore(library,nav('briefing'));
 nav('briefing').firstChild.textContent='Briefing';nav('crew').lastChild.textContent='Crew Room';
 nav('roster').remove();$('toRoster').hidden=true;
 for(const [label,p] of [['Pilot hub','lounge'],['Flight tools','briefing']]){
  const a=el(rail,'small','railLabel',label);rail.insertBefore(a,nav(p))
 }
 rail.insertBefore(nav('ledger'),nav('resources'));rail.insertBefore(nav('crew'),nav('resources'));
 management.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h18L12 3zM5 10v8m7-8v8m7-8v8M3 21h18"/></svg> Management';management.onclick=()=>view('manage');
 const mg=el($('app'),'section','management49');mg.hidden=true;
 const control=control50.create(mg);
 function route53(target){
   if(!current||session!==current||!target)return;
   view('manage');control.goto53(target)
 }
 addEventListener('hashchange',()=>{if(location.hash.startsWith('#manage/'))route53(location.hash.slice(8))});
 async function signIn(s){
  crew53.load(s);
  try{
   const rows=await (await api('/rest/v1/management_users?select=active&user_id=eq.'+encodeURIComponent(s.uid)+'&active=eq.true&limit=1',s.token)).json();
   if(current===s&&rows[0]?.active===true){session=s;management.hidden=false;s.manager53=true;if(location.hash.startsWith('#manage/'))route53(location.hash.slice(8))}
  }catch{management.hidden=true}
 }
 function open(p){if(p!=='manage'&&session&&location.hash.startsWith('#manage/'))history.replaceState(null,'',location.pathname);
  mg.hidden=p!=='manage'||!session||session!==current;
  if(!mg.hidden){
   control.open(session);
   queueMicrotask(()=>management.setAttribute('aria-current','page'))
  }else management.removeAttribute('aria-current');
  if(p==='lounge'&&current)paint(current,state);rail.classList.remove('expanded');$('railMore').setAttribute('aria-expanded','false')
 }
 function reset(){crew53.reset();if(location.hash.startsWith('#manage/'))history.replaceState(null,'',location.pathname);key51='';time51=0;wx51.replaceChildren();cards51.forEach(n=>n.textContent='—');status51.hidden=true;session=null;manual=null;state='rest';management.hidden=true;mg.hidden=true;control.clear();caption.textContent=title.textContent=info.textContent=''}
 function paint(s,next){
  if(!s||s!==current)return;
  state=next;
  const on=manual??(state==='air'||state==='prep');
  home.dataset.duty=on?'on':'off';
  choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(on===!!i)));
  auto.setAttribute('aria-pressed',String(manual===null));
  modeText.textContent=on?'Flight deck':'Crew home';
  caption.textContent='BRITISH MIDLAND GROUP   /   '+new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}).toUpperCase();
  const l=state==='air'?s.live:null,b=state==='prep'?s.release?.briefing:null;
  draw51(s,l,b,on);
  status51.hidden=on||!l;status51.textContent=l&&!on?'Tracking '+l.flight_number+' · Return to flight deck →':'';
  title.textContent=!on?'Welcome, '+(s.firstName||s.pilot):l?l.departure+' → '+l.arrival:b?b.Departure+' → '+b.Arrival:state==='post'?'Flight complete':'Ready for departure?';
  info.textContent=!on?[s.pilot,l?'Tracking '+l.flight_number:b?'Briefing ready':'Off duty'].join('  ·  '):l?[l.flight_number,l.registration,l.flight_phase].filter(Boolean).join(' · '):b?[b.Flight,b.Registration,b.Block].filter(Boolean).join(' · '):state==='post'?'Your flight report is ready to review.':'Import a SimBrief plan in ACARS to see your briefing here.';
  main.textContent=!on?'My logbook →':l?'Live operations →':state==='post'?'Flight report →':'Open briefing →';
  main.onclick=()=>view(!on||state==='post'?'ledger':l?'flight':'briefing');
  second.textContent=on?'Messages':'Crew Room';second.onclick=()=>view(on?'telex':'crew')
 }
 return {paint,open,signIn,reset,route53}
})();
