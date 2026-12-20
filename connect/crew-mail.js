'use strict';
const crewAlerts=(()=>{
 let audio,enabled=false,observer,timer;
 const toggle=$('crewSound');
 try{enabled=localStorage.getItem('crewSound')==='yes'}catch{}
 function label(){toggle.textContent=enabled?'Sound on':'Sound off';toggle.setAttribute('aria-pressed',String(enabled))}
 label();
 function unlock(){
   if(!enabled)return;
   try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{enabled=false;label();toggle.textContent='Sound unavailable'}
 }
 function tone(priority){
   if(!enabled||!audio||document.hidden)return;
   const t=audio.currentTime;
   for(const [i,hz] of (priority?[660,880,1100]:[660,880]).entries()){
      const o=audio.createOscillator(),g=audio.createGain(),at=t+i*.16;
      o.frequency.value=hz;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.06,at+.015);g.gain.exponentialRampToValueAtTime(.0001,at+.28);
      o.connect(g);g.connect(audio.destination);o.start(at);o.stop(at+.3)
   }
 }
 document.addEventListener('pointerdown',unlock);
 document.addEventListener('keydown',unlock);
 toggle.onclick=()=>{enabled=!enabled;label();unlock();tone(false);try{localStorage.setItem('crewSound',enabled?'yes':'no')}catch{}};
 function notify(s,key,rows){
   const ids=s[key];
   const fresh=ids&&rows.filter(m=>!m.out&&!m.ack&&!m.acknowledged&&!m.seen&&!ids.has(m.id));
   s[key]=new Set(rows.map(m=>m.id));
   if(fresh?.length)tone(fresh.some(m=>m.priority))
 }
 function reset(){observer?.disconnect();clearTimeout(timer)}
 function observe(s){
   reset();
   if(s.sent||s.crewData?.version!==2||document.hidden||$('telex').hidden||!window.IntersectionObserver)return;
   const visible=new Set();
   observer=new IntersectionObserver(entries=>{
      for(const e of entries){
        if(e.intersectionRatio>=.5)visible.add(e.target);else visible.delete(e.target)
      }
      clearTimeout(timer);
      if(visible.size)timer=setTimeout(()=>{
         if(s!==current||s.sent||document.hidden||$('telex').hidden||s.crewWrite||s.crewReading)return;
         const ids=[...visible].filter(n=>n.isConnected&&n.offsetHeight).map(n=>n.dataset.unseen);
         if(ids.length)crewMail.sync(true,{p_seen:ids})
      },2000)
   },{threshold:.5});
   for(const el of document.querySelectorAll('#mail [data-unseen]'))observer.observe(el)
 }
 document.addEventListener('visibilitychange',()=>{if(current)observe(current)});
 return {notify,observe,reset}
})();

'use strict';
const crewMail=(()=>{
 const form=$('crewForm'),to=$('crewTo'),body=$('crewText'),send=$('crewSend');
 function close(){form.hidden=true;$('crewKey').setAttribute('aria-pressed','false')}
 function clear(){crewAlerts.reset();close();write('crewReceipt','');form.reset();to.replaceChildren();write('crewStatus','');send.disabled=body.disabled=to.disabled=false}
 function directory(s,target){
   const d=s.crewData;
   to.replaceChildren(new Option('Choose a pilot',''));
   if(d?.manager&&d.online.length)to.add(new Option('Broadcast · All online pilots ('+d.online.length+')','*'));
   for(const p of d?.online||[])to.add(new Option(p.pilot+' · '+p.name,p.pilot));
   for(const m of d?.messages||[])if(!m.out&&![...to.options].some(o=>o.value===m.sender))to.add(new Option(m.sender+' · Recent sender',m.sender));
   to.value=target||'';label()
 }
 function label(){
    $('priorityOption').hidden=to.value!=='*'||!current?.crewData?.manager||current.crewData.version!==2;
    if($('priorityOption').hidden)$('priorityCheck').checked=false;
    send.textContent=to.value==='*'?'Send broadcast':'Send message';
    write('crewHint',to.value==='*'?'All pilots signed into ACARS or flying now. Replies are private.':'Private TELEX · Messages available for 24 hours.');
 }
 to.onchange=()=>{if(to.value)current.crewTarget=null;body.value=current.crewDrafts?.get(to.value)||'';label();write('crewStatus','')};
 body.oninput=()=>{(current.crewDrafts??=new Map()).set(to.value,body.value)};
 function open(id){
    if(!current||current.crewWrite)return;write('crewReceipt','')
    view('telex');datalink.compose(true);
    for(const key of ['airForm','mgmtForm','wxPanel'])$(key).hidden=true;
    for(const key of ['flightKey','managementButton','wxKey'])$(key).setAttribute('aria-pressed','false');
    $('crewKey').setAttribute('aria-pressed','true');form.hidden=false;
    current.crewTarget=id||to.value;
    directory(current,current.crewTarget);to.onchange();if(to.value===current.crewTarget)current.crewTarget=null;
    if(!current.crewData)write('crewStatus','Checking crew directory…');
    sync(true);form.scrollIntoView({block:'nearest'})
 }
 $('crewKey').onclick=()=>open();
 async function sync(force=false,payload={}){
    const s=current,action=!!(payload.p_ack||payload.p_to);
    if(!s||s.crewWrite||(!action&&(s.crewReading||document.hidden||(!force&&Date.now()-s.crewTime<30000))))return;
    const ticket=s.crewSerial=(s.crewSerial||0)+1;
    s.crewTime=Date.now();s.crewReading=true;
    if(action){s.crewWrite=true;send.disabled=body.disabled=to.disabled=true}
    try{
      const d=await (await api('/rest/v1/rpc/mc_crew_mail'+(s.crewData?.version===2?'_v2':''),s.token,payload)).json();
      if(current!==s||s.crewSerial!==ticket)return;
      if(d.state!=='ok'){
        const msg=({slow:'Wait five seconds between messages.',unavailable:'Recipient no longer available.',invalid:'Check your recipient and message.'})[d.state]||'Crew mail unavailable.';
        write(payload.p_ack?'crewReceipt':'crewStatus',msg);return
      }
      const changed=JSON.stringify(d.messages)!==JSON.stringify(s.crewData?.messages);
      const refreshList=!s.crewData||changed||d.manager!==s.crewData.manager||JSON.stringify(d.online)!==JSON.stringify(s.crewData.online);
      crewAlerts.notify(s,'crewSoundIds',d.messages);s.crewData=d;
      const target=to.value||s.crewTarget||'';
      if(refreshList||s.crewTarget)directory(s,target);
      if((refreshList||s.crewTarget)&&(to.value!==target||s.crewTarget)){body.value=s.crewDrafts?.get(to.value)||'';s.crewTarget=null}
      if(payload.p_to){
        s.crewDrafts?.delete(payload.p_to);body.value='';s.sent=true;datalink.compose(false);to.value='';label();write('crewStatus','')
      }else if($('crewStatus').textContent.startsWith('Checking'))write('crewStatus','');
      if(changed||action){s.crewMessages=d.messages.map(m=>({...m,kind:'crew',time:Date.parse(m.sent)}));mailbox(s)}
      if(action)write('crewReceipt',payload.p_ack?'Acknowledged.':payload.p_to==='*'?'Broadcast sent.':'Message sent.')
    }catch{
      if(current===s&&ticket===s.crewSerial)write(payload.p_ack?'crewReceipt':'crewStatus',payload.p_to?'Delivery unconfirmed. Check Sent before retrying.':'Crew mail unavailable. Try again shortly.')
    }finally{
      if(current===s&&ticket===s.crewSerial){s.crewReading=s.crewWrite=false;send.disabled=body.disabled=to.disabled=false}
    }
 }
 form.onsubmit=e=>{
   e.preventDefault();if(!to.value||!body.value.trim())return;
   const urgent=to.value==='*'&&$('priorityCheck').checked;
   if(to.value==='*'&&!confirm((urgent?'PRIORITY · ':'')+'Send this broadcast to every online ACARS pilot except yourself?'))return;
   sync(true,{p_to:to.value,p_body:body.value.trim(),...(urgent?{p_priority:true}:{})})
 };
 function card(node,m){
   const line=(tag,t)=>{const el=document.createElement(tag);el.textContent=t;node.append(el);return el};
   const label=m.broadcast?(m.out?'TO ALL ONLINE PILOTS':'MANAGEMENT BROADCAST / '+m.sender):m.out?'TO '+m.recipient:'FROM '+m.sender;
   if(m.priority)node.classList.add('urgent');
   if(!m.out&&!m.seen&&!m.ack)node.dataset.unseen=m.id;
   line('div',(m.priority?'PRIORITY / ':'')+label+' · '+timeLabel(m.time)).className='dlLine';
   line('p',m.body);
   if(m.out)line('small',(m.views==null?'':m.views+' / '+m.total+' read · ')+m.confirmed+' / '+m.total+' acknowledged');
   else{
      if(m.ack)line('small','Acknowledged');
      else line('button','Acknowledge').onclick=()=>sync(true,{p_ack:m.id});
      line('button',m.broadcast?'Reply privately':'Reply').onclick=()=>open(m.sender)
   }
 }
 return {open,close,clear,sync,card}
})();
setInterval(()=>crewMail.sync(),30000);


