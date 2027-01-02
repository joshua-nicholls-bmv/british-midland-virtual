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
  $('feedbackPage87').textContent=document.querySelector('#mainRail [aria-current]')?.firstChild?.parentElement?.innerText.replace(/\d+$/,'').trim()||'Connect';
  if(!pending)resetForm();feedback.showModal()
 };
 $('cancel87').onclick=()=>feedback.close();
 const send=$('submit88'),msg=$('comment87');
 let pending=null;
 function resetForm(){
  pending=null;send.disabled=false;msg.disabled=false;msg.value='';$('response87').textContent='';
 }
 async function inbox(s,body){return (await api('/rest/v1/rpc/connect_feedback88',s.token,body)).json()}
 send.onclick=async()=>{
  const s=current,text=msg.value.trim(),page=$('feedbackPage87').textContent.trim().slice(0,80)||'Connect';
  if(!s||send.disabled)return;
  if(!text){$('response87').textContent='Describe what happened first.';msg.focus();return}
  if(!pending||pending.p_message!==text||pending.p_page!==page)pending={p_action:'send',p_id:crypto.randomUUID(),p_message:text,p_page:page};
  const request=pending;
  send.disabled=msg.disabled=true;
  $('response87').textContent='Sending to management…';
  try{
   const result=await inbox(s,request);
   if(current!==s||request!==pending)return;
   if(result.received!==request.p_id)throw Error();
   resetForm();$('response87').textContent='Feedback received by management. Thank you!';
   send.disabled=true;msg.disabled=true;
   if(s.manager53)s.review87=0;
  }catch{
   if(current!==s||request!==pending)return;
   send.disabled=msg.disabled=false;
   $('response87').textContent='Delivery unconfirmed. Your message is still here. Try sending it again.';
  }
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
    s.review87=Date.now();inbox(s,{p_action:'count'}).then(r=>{if(s===current){s.feedback88=r.open;management()}}).catch(()=>{});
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
   const queue=s.queue87||0,unread=s.feedback88||0;
   const actions=Array.from(document.querySelectorAll('#manage button i.count51'));
   const seen=new Set(actions.map(c=>c.parentNode.firstChild.textContent.trim()+' · '+c.textContent).filter(Boolean));
   const text=[unread?unread+' open feedback':'',queue?(queue>100?'100+':queue)+(queue===1?' report for review':' reports for review'):'',...seen].filter(Boolean).join(' · ');
   badge(mgr,text?(queue+unread>100?'100+':queue+unread||'!'):0,text);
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
   box.close();feedback.close();resetForm();$('welcomeName87').textContent='';status.textContent='';badge(mgr,0);badge(crew,0);mgr.title='Management'
 }
 return {start,signal,check,reset,events,presence,management}
})();for(const [name,tab] of [['★ Saved','Saved'],['Recently opened','Recent'],['Checklists','library']]){
 const btn=document.createElement('button');btn.textContent=name;
 btn.onclick=()=>{if(tab==='library')view(tab);else{resourceDesk.choose(tab);view('resources')}};
 $('short87').append(btn)
}
