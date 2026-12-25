'use strict';
const shell49=(()=>{
 const rail=$('mainRail'),home=$('lounge'),management=$('goManagement'),nav=p=>document.querySelector('[data-page="'+p+'"]');
 const el=(root,tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;root.append(n);return n};
 const button=(root,text,fn)=>{const n=el(root,'button','',text);n.type='button';n.onclick=fn;return n};
 const mode=el(home,'div','modes49'),modeText=el(mode,'strong','', 'Crew home'),toggle=el(mode,'div','switch49');
 home.prepend(mode);
 let manual=null,session=null,frame=null,state='rest';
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
 const library=nav('resources');rail.insertBefore(library,nav('briefing'));
 nav('briefing').firstChild.textContent='Briefing';nav('crew').lastChild.textContent='Crew Room';
 nav('roster').remove();$('toRoster').hidden=true;
 for(const [label,p] of [['Pilot hub','lounge'],['Flight tools','briefing']]){
  const a=el(rail,'small','railLabel',label);rail.insertBefore(a,nav(p))
 }
 rail.insertBefore(nav('ledger'),nav('resources'));rail.insertBefore(nav('crew'),nav('resources'));
 management.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h18L12 3zM5 10v8m7-8v8m7-8v8M3 21h18"/></svg> Management';management.onclick=()=>view('manage');
 const mg=el($('app'),'section','management49');mg.hidden=true;
 const bar=el(mg,'div','bar49');el(bar,'h2','','Management');
 const pages=[['dashboard','Overview'],['applications','Applications'],['pilots','Pilots'],['pireps','Flight reports'],['reviews','Review centre'],['fleet','Fleet'],['engineering','Engineering'],['engineering/?tab=dispatch','Inspection dispatch'],['live-operations','Live operations'],['badges','Awards'],['vaa','VATSIM']];
 const picker=el(bar,'select');picker.setAttribute('aria-label','Management tool');
 for(const [p,label] of pages)picker.add(new Option(label,p));
 picker.onchange=()=>load(picker.value);
 button(bar,'Pilot TELEX',()=>{view('telex');$('crewKey').click()});
 button(bar,'Reload',()=>load(picker.value));
 const status=el(mg,'p');status.role='status';
 function load(p){
  if(!session||session!==current||!pages.some(([id])=>id===p))return;
  frame?.remove();frame=el(mg,'iframe');frame.title='British Midland management';status.textContent='Opening '+picker.selectedOptions[0].text+'…';
  frame.onload=()=>{
   if(!frame)return;
   
   try{
    const loc=frame.contentWindow.location,part=loc.pathname.split('/')[3];
    const key=({pilot:'pilots',report:'reviews',pirep:'pireps'})[part]||part;
    if(key)picker.value=key==='engineering'&&new URLSearchParams(loc.search).get('tab')==='dispatch'?pages[7][0]:key;
    status.textContent=part?'':'Management session unavailable. Sign in again.';
   }catch{status.textContent='Unable to open this tool.'}
  };
  frame.src='/connect/manage/'+p+(p.includes('?')?'':'/')
 }
 window.managementSession49=child=>session&&current===session&&frame?.contentWindow===child&&child.location.pathname.startsWith('/connect/manage/')?session.session49:null;
 async function signIn(s){
  try{
   const rows=await (await api('/rest/v1/management_users?select=active&user_id=eq.'+encodeURIComponent(s.uid)+'&active=eq.true&limit=1',s.token)).json();
   if(current===s&&rows[0]?.active===true){session=s;management.hidden=false}
  }catch{management.hidden=true}
 }
 function open(p){
  mg.hidden=p!=='manage'||!session||session!==current;
  if(!mg.hidden){
   if(!frame)load(picker.value);
   queueMicrotask(()=>management.setAttribute('aria-current','page'))
  }else management.removeAttribute('aria-current');
  rail.classList.remove('expanded');$('railMore').setAttribute('aria-expanded','false')
 }
 function reset(){session=null;manual=null;state='rest';management.hidden=true;mg.hidden=true;frame?.remove();frame=null;picker.selectedIndex=0;caption.textContent=title.textContent=info.textContent=''}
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
  title.textContent=!on?'Welcome, '+(s.firstName||s.pilot):l?l.departure+' → '+l.arrival:b?b.Departure+' → '+b.Arrival:state==='post'?'Flight complete':'Ready for departure?';
  info.textContent=!on?[s.pilot,l?'Tracking '+l.flight_number:b?'Briefing ready':'Off duty'].join('  ·  '):l?[l.flight_number,l.registration,l.flight_phase].filter(Boolean).join(' · '):b?[b.Flight,b.Registration,b.Block].filter(Boolean).join(' · '):state==='post'?'Your flight report is ready to review.':'Import a SimBrief plan in ACARS to see your briefing here.';
  main.textContent=!on?'My logbook →':l?'Live operations →':state==='post'?'Flight report →':'Open briefing →';
  main.onclick=()=>view(!on||state==='post'?'ledger':l?'flight':'briefing');
  second.textContent=on?'Messages':'Crew Room';second.onclick=()=>view(on?'telex':'crew')
 }
 return {paint,open,signIn,reset}
})();
