'use strict';
const companyOps=(()=>{
 const local=t=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/London',dateStyle:'short',timeStyle:'short'}).format(t).replace(',','');
 const utc=t=>new Date(t).toISOString().slice(0,16).replace('T',' ')+' UTC';
 function departure(l){
    const t=Date.parse(l.Day+'T'+l.Time+'Z'),times=[t,t-3600000].filter(x=>Number.isFinite(x)&&local(x)===when(l));
    return times.length===1?times[0]:null
 }
 const duration=n=>Math.floor(n/60)+'h '+String(n%60).padStart(2,'0')+'m';
 function dutyLine(s){
    if(s.divFlight&&s.divFlight!==s.live?.id){s.divFlight=null;write('diversionResults','');write('diversionStatus','');$('diversionBox').open=false}
    const now=Date.now(),uk=local(now),today=(s.legs||[]).filter(l=>l.Day===uk.slice(0,10)),done=today.filter(l=>l.Status==='Flown'),next=s.nextDuty;
    const name=s.firstName||s.pilot;
    let text='Welcome, '+name+'. '+(today.length?today.length+' rostered sector'+(today.length===1?'':'s')+' today.':'No sectors rostered today.');
    if(s.rosterIssue)text='Welcome, '+name+'. '+s.rosterIssue;
    if(s.live)text=name+', '+s.live.flight_number+' · '+s.live.departure+' → '+s.live.arrival+' · '+s.live.flight_phase;
    else if(s.release&&!next)text=name+', your company briefing for '+s.release.briefing.Flight+' is ready.';
    else if(done.length&&done.length===today.length){
      const minutes=done.reduce((sum,l)=>sum+(Number(l.BlockMinutes)||0),0);
      text='That’s your duty complete, '+name+'. '+done.length+' of '+today.length+' flown'+(minutes?' · '+duration(minutes)+' scheduled block':'')+'. See you next time.'
    }else if(next&&departure(next)){
      const mins=Math.ceil((departure(next)-now)/60000);
      const r=s.opsDesk?.receipt;
      const turn=done.some(l=>l.Arrival===next.Departure&&when(l)<when(next))||r?.arr===next.Departure&&local(Date.parse(r.time)).slice(0,10)===next.Day;
      text=name+', '+(turn?'turnaround':'next departure')+' · '+next.Flight+' to '+next.Arrival+' · '+(mins>0?duration(mins)+' remaining':'due now')
    }
    write('companyWelcome',text)
 }
 function sample(s){
    const f=s.live,t=arrivalDesk.snapshot(),a=t?.stats;
    if(!f||!t?.fresh||t.flightId!==f.id||!a||Math.abs(Date.now()-Date.parse(f.last_heartbeat))>120000||!['CLIMB','CRUISE','DESCENT','APPROACH','GO-AROUND'].includes(f.flight_phase))return {};
    const block=a.match&&s.release?.briefing?.Block?.match(/^(\d+)h\s*(\d+)m$/);const planned=block?Number(block[1])*60+Number(block[2]):null;
    const legs=(s.legs||[]).filter(l=>l.Flight===f.flight_number&&l.Departure===f.departure&&l.Arrival===f.arrival&&l.Status!=='Flown'&&(l.BlockMinutes>0||planned>0)&&departure(l)&&Math.abs(departure(l)-Date.now())<18*3600000);
    const l=legs.length===1?legs[0]:null;
    const delay=l&&Number.isFinite(a.hours)?Math.floor((Date.now()+a.hours*3600000-departure(l))/60000-(l.BlockMinutes||planned)):null;
    return {flight:f.id,delay:delay>=15?delay:null,fuel:a.f?.air&&Math.abs(Date.now()-Date.parse(a.f.time))<45000&&Number.isFinite(a.projected)&&a.minimum>0?a.projected<a.minimum:null,weather:t.watch&&t.obs&&Date.now()-observationTime(t.obs)<5400000?t.wxRisk??null:null}
 }
 function flags(f){
    const r=current?.company?.signals?.find(a=>a.flight===f.id&&Math.abs(Date.now()-Date.parse(a.stamp))<90000);
    if(!r)return [];
    return [r.fuel?'Landing fuel estimate below plan':'',r.weather?'Arrival weather changed':'',r.delay?'ETA +'+r.delay+' min vs roster':''].filter(Boolean)
 }
 const form=$('postForm'),kind=$('postKind'),people=$('postPeople');
 function mode(){
    const group=kind.value==='group';
    $('postManager').hidden=group;$('postChoose').hidden=!group;
    if(group)directory()
 }
 kind.onchange=mode;
 function directory(){
    const selected=new Set([...people.querySelectorAll('input:checked')].map(n=>n.value));
    people.replaceChildren();
    for(const p of current?.crewData?.online||[]){
       const b=add('postPeople','label',''),input=document.createElement('input');
       input.type='checkbox';input.value=p.pilot;input.checked=selected.has(p.pilot);
       b.append(input,p.pilot+' · '+p.name)
    }
    if(!people.childElementCount)write('postPeople','No other pilots online.')
 }
 function line(box,tag,text){const el=document.createElement(tag);el.textContent=text;box.append(el);return el}
 function btn(box,text,fn){const b=line(box,'button',text);b.type='button';b.onclick=fn}
 function render(s,d){
    const posts=d.posts,grouped=new Map(),fresh=posts.filter(m=>!m.pending&&m.author!==s.pilot&&!s.companySeen.has(m.id));
    $('companyBoard').hidden=false;
    for(const opt of kind.options)opt.hidden=opt.value!=='group'&&!d.manager;
    if(!d.manager)kind.value='group';
    if(!$('postChoose').hidden)directory();
    crewAlerts.notify(s,'companyChime',posts.filter(m=>!m.pending).map(m=>({id:m.id,out:m.author===s.pilot,priority:m.urgent})));
    const top=fresh.find(m=>m.urgent)||fresh[0];
    $('companyFlag').hidden=!top;
    write('companyFlag',top?(top.urgent?'PRIORITY · ':'Company · ')+top.title+' · '+fresh.length+' new':'');
    write('boardCount',fresh.length?' · '+fresh.length+' new':'');
    if(JSON.stringify(posts)===s.companyHash)return;
    s.companyHash=JSON.stringify(posts);
    write('boardPosts','');
    for(const m of posts){
       const id=m.thread||m.id;
       if(!grouped.has(id))grouped.set(id,[]);
       grouped.get(id).push(m)
    }
    for(const rows of grouped.values()){
       const m=rows[0],card=add('boardPosts','article','');
       card.className=m.urgent?'urgent':'';
       line(card,'small',(m.pending?'Scheduled · ':'')+(m.urgent?'PRIORITY · ':'')+(m.thread?'Crew group':m.kind)+' · '+utc(m.published));
       line(card,'h3',m.title);
       if(m.thread)line(card,'small','Members · '+m.members.join(' · '));
       const history=line(card,'div','');history.className='groupHistory';
       for(const r of rows.slice().reverse()){
           line(history,'strong',r.author+' · '+utc(r.published));line(history,'p',r.body)
       }
       history.scrollTop=history.scrollHeight;
       if(m.thread){
          const box=line(card,'textarea','');box.rows=2;box.maxLength=800;box.placeholder='Reply to the whole group';box.value=s.groupDraft[m.thread]||'';
          box.oninput=()=>s.groupDraft[m.thread]=box.value;
          btn(card,'Reply to group',()=>{if(box.value.trim())sync({action:'reply',thread:m.thread,body:box.value.trim()})})
       }else if(d.manager)btn(card,'Withdraw',()=>{if(confirm('Withdraw this company post?'))sync({action:'withdraw',id:m.id})})
    }
    if(!posts.length)write('boardPosts','No company posts or group conversations.')
 }
 function mark(){
   const s=current;if(!s?.company)return;
   for(const m of s.company.posts)if(!m.pending)s.companySeen.add(m.id);
   try{sessionStorage.setItem('board:'+s.uid,JSON.stringify([...s.companySeen].slice(-350)))}catch{}
   render(s,s.company)
 }
 $('boardRead').onclick=mark;
 $('companyFlag').onclick=()=>{view('telex');$('companyBoard').open=true;$('companyBoard').scrollIntoView({block:'start'})};
 $('startPost').onclick=()=>{form.hidden=!form.hidden;mode()};
 $('showPost').onclick=()=>{view('telex');$('companyBoard').open=true;form.hidden=false;kind.value='advisory';mode();form.scrollIntoView({block:'center'})};
 form.onsubmit=e=>{
    e.preventDefault();const p={action:kind.value,title:$('postTitle').value.trim(),body:$('postBody').value.trim()};
    if(p.action==='group'){
      p.to=[...people.querySelectorAll('input:checked')].map(n=>n.value);
      if(p.to.length<2||p.to.length>12)return write('boardStatus','Choose 2 to 12 other pilots.')
    }else{
      p.urgent=$('postUrgent').checked;
      const date=$('postDate').value;
      if(date){
         const t=Date.parse(date+'Z');
         if(!Number.isFinite(t)||t<Date.now()-60000||t>Date.now()+30*86400000)return write('boardStatus','Choose a future UTC time within 30 days.');
         p.start=new Date(t).toISOString()
      }
      if(!confirm('Publish to all pilots '+(p.start?'at '+utc(p.start):'now')+'?'))return
    }
    sync(p)
 };
 async function sync(p=null){
    const s=current;if(!s||s.posting||(!p&&(document.hidden||s.companyBusy||Date.now()-s.companyTime<25000)))return;
    const ticket=s.companySeq=(s.companySeq||0)+1;
    s.companyBusy=true;s.companyTime=Date.now();
    if(p){s.posting=true;write('boardStatus','Sending…')}
    try{
      const d=await (await api('/rest/v1/rpc/mc_operations',s.token,{p:p||sample(s)})).json();
      if(s!==current||s.companySeq!==ticket)return;
      if(d.state!=='ok'){write('boardStatus',({slow:'Wait five seconds between posts.',unavailable:'A selected pilot is no longer online.',invalid:'Check the message and recipients.'})[d.state]||'Action unavailable. Refresh and try again.');return}
      if(!s.companySeen){
        s.groupDraft={};s.companySeen=new Set();
        try{s.companySeen=new Set(JSON.parse(sessionStorage.getItem('board:'+s.uid)||'[]'))}catch{}
      }
      if(p){
        if(p.thread)delete s.groupDraft[p.thread];
        else if(p.action!=='withdraw'){form.reset();form.hidden=true}
        write('boardStatus',p.action==='withdraw'?'Withdrawn.':p.start?'Scheduled.':'Sent.')
      }
      const changed=JSON.stringify(s.company?.signals)!==JSON.stringify(d.signals);
      s.company=d;pilotHome.paint(s);render(s,d);$('showPost').hidden=!d.manager;
      if(changed&&s.opsDesk?.manager)dispatchDesk.redraw();
    }catch(e){
      if(s===current&&ticket===s.companySeq){if(p)write('boardStatus','Delivery unconfirmed. Check the board before retrying.');else if(s.company)write('boardStatus','Company feed delayed.')}
    }finally{if(s===current&&ticket===s.companySeq)s.posting=s.companyBusy=false}
 }
 function tick(){if(current&&!document.hidden){dutyLine(current);sync()}}
 setInterval(tick,15000);
 document.addEventListener('visibilitychange',tick);
 function clear(){
   form.reset();form.hidden=true;$('companyBoard').open=false;
   for(const id of ['companyBoard','companyFlag','showPost'])$(id).hidden=true;
   for(const id of ['boardPosts','postPeople','boardStatus','companyWelcome','companyFlag','diversionResults','diversionStatus'])write(id,'');
   $('diversionBox').open=false
 }
 return {flags,dutyLine,clear,sync}
})();
(()=>{
 let fields;
 const result=$('diversionResults'),status=text=>write('diversionStatus',text);
 function distance(p,lat,lon){
   const rad=Math.PI/180;
   const a=Math.sin((lat-p.lat)*rad/2)**2+Math.cos(lat*rad)*Math.cos(p.lat*rad)*Math.sin((lon-p.lon)*rad/2)**2;
   return Math.round(6880.13*Math.asin(Math.min(1,Math.sqrt(a))))
 }
 async function report(s,id,code,declare){
   if(s!==current||s.live?.id!==id||!movingMap.chartData().plane)return status('Tracking changed. Refresh candidates.');
   const request=(declare?'DIVERSION DECLARED':'DIVERSION ASSISTANCE REQUEST')+' · '+s.live.flight_number+' · '+s.live.arrival+' to '+code;
   if(!confirm(request+'\nNotify company dispatch and Discord?'))return;
   if(s.reporting)return;s.reporting=true;
   try{
      const msg=await dispatchDesk.transmit(s,request,declare?'divert':'support');
      if(current===s)status(msg+' · '+code)
   }catch(e){if(s===current)status(e.message==='429'?'Please wait before sending another request.':'Delivery unconfirmed. Check your company requests.')}
   finally{s.reporting=false}
 }
 $('compareAirports').onclick=async()=>{
   const s=current,l=s?.live,id=l?.id,{plane,match}=movingMap.chartData();
   result.replaceChildren();if(s)s.divFlight=id;
   if(!id||!plane)return status('Start tracking and wait for a fresh ACARS position.');
   const token=s.divSeq=(s.divSeq||0)+1;
   const same=()=>s===current&&s.live?.id===id&&token===s.divSeq;
   const t=arrivalDesk.snapshot(),f=t?.flightId===id?t.stats?.f:null;
   status('Checking nearby airports…');
   try{
     fields??=await (await fetch('airfields.json?v=34')).json();
     if(!same())return;
     const alt=match?s.release.briefing.NotamAlternate:null,min=Number($('minimumRunway').value);
     const rows=fields.filter(a=>a[0]!==l.arrival&&(a[5]&&a[4]>=min||a[0]===alt)).map(([code,name,lat,lon,len])=>({code,name,len,nm:distance(plane,lat,lon)}));
     const choices=rows.filter(r=>r.code!==alt&&r.nm<=350).sort((a,b)=>a.nm-b.nm).slice(0,4);
     const filed=rows.find(r=>r.code===alt);if(filed)choices.unshift(filed);
     if(!choices.length)return status('No matches within 350 NM. Check the runway filter.');

     status('Snapshot · '+new Date().toISOString().slice(11,16)+' UTC'+(alt&&!filed?' · Filed alternate '+alt+' unavailable in this list.':''));
     for(const r of choices){
       const card=add('diversionResults','article','');
       const line=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;card.append(n);return n};
       line('strong',r.code+' · '+r.name);
       line('small',(r.code===alt?'Filed alternate · ':'')+r.nm+' NM · '+r.len.toLocaleString('en-GB')+' ft paved'+(r.len<min?' · Below filter':''));
       const hours=l.ground_speed>=60?r.nm/l.ground_speed:null;
       const burn=hours!=null&&f?.air&&f.rate>0&&Math.abs(Date.now()-Date.parse(f.time))<45000?Math.round(f.rate*hours):null;
       line('p',(hours!=null?Math.round(hours*60)+' min direct · ':'')+(burn!=null?burn+' kg estimated burn':'Fuel estimate unavailable'));
       const wx=line('p','Checking METAR…');
       fetchWx(s,r.code,'metar').then(w=>{if(same())wx.textContent=reportText(w)});
       line('button','Request assistance').onclick=()=>report(s,id,r.code,false);
       line('button','Declare diversion').onclick=()=>report(s,id,r.code,true)
     }
   }catch{if(same())status('Airport data unavailable. Retry shortly.')}
 };
})();

