'use strict';
const launch87=(()=>{
 const box=$('welcome87'),status=document.createElement('div'),mgr=$('goManagement'),crew=document.querySelector('#mainRail [data-page="crew"]');
 const hero=document.querySelector('.hero49');
 status.id='signal87';hero.append(status);
 function badge(parent,n,label){
   let chip=parent.querySelector('.chip87');
   if(!n){chip?.remove();return}
   if(!chip){chip=document.createElement('span');chip.className='chip87';parent.append(chip)}
   chip.textContent=n;chip.title=label;chip.setAttribute('aria-label',label)
 }
 function events(rows){
   const n=rows.filter(r=>!r.cancelled&&Date.parse(r.starts_at)>Date.now()).length;
   badge(crew,n,n+' upcoming event'+(n===1?'':'s'))
 }
 function signal(s){
   if(!s||s!==current)return;
   const age=Date.now()-Date.parse(s.live?.last_heartbeat);
   const tracking=!s.liveError&&age>=-30000&&age<120000;
   const online=Date.now()-s.presenceAt87<120000?s.online87:null;
   const brief=!!s.release?.briefing;
   const text=tracking?'Tracking '+s.live.flight_number:s.liveError?'Tracking unavailable':s.live?'Flight signal delayed':online===true?'Connected':online===false?'Offline':s.presenceAt87?'Status unavailable':'Checking connection';
   status.dataset.on=tracking||(online===true&&!s.liveError&&!s.live)?'yes':'no';
   const next='ACARS · '+text+(tracking||s.liveError||s.live?'':brief?' · Briefing ready':online?' · Awaiting briefing':'');
   if(status.textContent!==next)status.textContent=next
 }
 function showWelcome(){
   if(!current||box.open)return;
   $('welcomeName87').textContent='Welcome, '+(current.firstName||current.pilot);
   box.showModal()
 }
 function dismiss(){
   if(current)try{localStorage.setItem('mc.intro87.'+current.uid,'seen')}catch{}
   box.close()
 }
 box.oncancel=e=>{e.preventDefault();dismiss()};
 $('enter87').onclick=dismiss;$('guide87').onclick=dismiss;
 $('tour87').onclick=showWelcome;
 const feedback=$('feedback87');
 $('send87').onclick=()=>{
  if($('railMore').getAttribute('aria-expanded')==='true')$('railMore').click();
  $('feedbackTime87').textContent=new Date().toISOString().slice(0,16).replace('T',' ')+' UTC';
  $('feedbackPage87').textContent=document.querySelector('#mainRail [aria-current]')?.textContent.trim()||'Connect';
  $('response87').textContent='';feedback.showModal()
 };
 $('cancel87').onclick=()=>feedback.close();
 function draft(){
   const msg=$('comment87').value.trim();
   if(!msg){$('response87').textContent='Describe what happened first.';$('comment87').focus();return}
   return ['Midland Connect BETA 1.1', $('feedbackPage87').textContent,$('feedbackTime87').textContent,msg].join('\n')
 }
 $('email87').onclick=()=>{
   const text=draft();if(!text)return;
   location.href='mailto:Contact.britishmidlandvirtual@gmail.com?subject=Midland%20Connect%20BETA%20feedback&body='+encodeURIComponent(text);
   $('response87').textContent='Send the draft in your email app. If it didn’t open, copy your feedback for Discord.'
 };
 $('copy87').onclick=async()=>{
   const text=draft();if(!text)return;
   try{await navigator.clipboard.writeText(text);$('response87').textContent='Copied. Paste into a private message to management on Discord.'}
   catch{$('comment87').select();$('response87').textContent='Copy the selected text manually.'}
 };
 async function check(s){
   if(!s||current!==s||document.hidden||s.check87||Date.now()-s.checked87<60000)return;
   s.checked87=Date.now();s.check87=true;
   try{
    if(!s.presenceAt87||Date.now()-s.presenceAt87>55000){
     const rows=await (await api('/rest/v1/rpc/connect_online_pilots',s.token)).json();
     if(current!==s)return;
     presence(s,rows)
    }
   }catch{if(current===s)presence(s,null)}
   finally{s.check87=false}
   if(s.manager53&&s===current&&(!s.review87||Date.now()-s.review87>119000)){
    s.review87=Date.now();
    try{
     const rows=await (await api('/rest/v1/pireps?select=id&requires_review=eq.true&limit=101',s.token)).json();
     if(current!==s||!s.manager53)return;
     s.queue87=rows.length;management()
    }catch{if(current===s){s.queue87=0;management()}}
   }
 }
 function management(){
   const s=current;
   if(!s?.manager53||mgr.hidden)return;
   const queue=s.queue87||0;
   const actions=Array.from(document.querySelectorAll('#manage button i.count51'));
   const seen=new Set(actions.map(c=>c.parentNode.firstChild.textContent.trim()+' · '+c.textContent).filter(Boolean));
   const text=[queue?(queue>100?'100+':queue)+(queue===1?' report for review':' reports for review'):'',...seen].filter(Boolean).join(' · ');
   badge(mgr,text?(queue?(queue>100?'100+':queue):'!'):0,text);
   mgr.title=text||'Management'
 }
 function presence(s,rows){
   if(s!==current)return;
   s.presenceAt87=Date.now();s.online87=Array.isArray(rows)?rows.some(p=>String(p.pilot_id).toUpperCase()===s.pilot.toUpperCase()):null;signal(s)
 }
 function start(s){
   signal(s);
   if(!location.hash||location.hash==='#'){let seen=false;try{seen=localStorage.getItem('mc.intro87.'+s.uid)}catch{}if(!seen)showWelcome()}
 }
 function reset(){
   box.close();feedback.close();$('comment87').value='';$('welcomeName87').textContent='';status.textContent='';badge(mgr,0);badge(crew,0);mgr.title='Management'
 }
 return {start,signal,check,reset,events,presence,management}
})();for(const [name,tab] of [['★ Saved','Saved'],['Recently opened','Recent'],['Checklists','library']]){
 const btn=document.createElement('button');btn.textContent=name;
 btn.onclick=()=>{if(tab==='library')view(tab);else{resourceDesk.choose(tab);view('resources')}};
 $('short87').append(btn)
}
