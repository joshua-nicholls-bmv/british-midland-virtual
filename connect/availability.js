'use strict';
const watchBoard=(()=>{
 const toggle=$('dispatchDuty');
 const labels={all:'All',air:'Airborne',prep:'Preparing',ground:'Ground',online:'Online',dispatch:'Dispatch'};
 const phaseKey=p=>['TAKEOFF','CLIMB','CRUISE','DESCENT','APPROACH','GO-AROUND'].includes(p)?'air':p==='PREFLIGHT'?'prep':'ground';
 const group=p=>p.activity||(p.flying?phaseKey(p.flight_phase):'online');
 const matches=(p,k)=>k==='all'||(k==='dispatch'?p.dispatch:group(p)===k);
 function badge(box,label,tone){
    const tag=document.createElement('span');tag.className='watchTag '+tone;tag.textContent=label;box.append(tag)
 }
 function pilot(box,p){
    badge(box,labels[group(p)],group(p));
    if(p.dispatch)badge(box,'Available to dispatch','dispatch')
 }
 function clear(){
    toggle.hidden=true;toggle.disabled=false;toggle.setAttribute('aria-pressed','false');
    for(const id of ['watchSummary','watchAlerts','watchStaff','watchStatus'])write(id,'');
    $('deskFilter').value='all';$('requestFilter').value='all';$('flightSearch').value='';
 }
 function state(s){
    const data=s.watch;
    toggle.hidden=!s.opsDesk?.manager||!data?.manager;
    toggle.setAttribute('aria-pressed',String(!!data?.onDuty));
    toggle.textContent=data?.onDuty?'End dispatch duty':'Go on dispatch duty';
    const staff=data?.people.filter(p=>p.dispatch).map(p=>p.pilot_id);
    write('watchStaff',staff?.length?'Dispatch on duty · '+staff.join(' · '):data?'No dispatchers on duty':'Availability unavailable');
 }
 async function load(s,change=null){
    if(!s||s!==current)return null;
    if(s.watchPending)return s.watchPending;
    if(change===null&&s.watch&&Date.now()-s.watchTime<20000)return s.watch;
    toggle.disabled=true;
    const run=async()=>{
      const duty=change??(s.watch?.onDuty&&Date.now()-s.watchTime<90000&&s.opsDesk?.manager&&!document.hidden?true:null);
      try{
        const d=await (await api('/rest/v1/rpc/mc_availability',s.token,{p_duty:duty})).json();
        if(current!==s)return null;
        if(d.state!=='ok'||!Array.isArray(d.people))throw Error();
        s.watch=d;s.watchTime=Date.now();state(s);
        write('watchStatus',d.onDuty?'Visible to pilots. Keep Connect in the foreground to stay on duty.':'');
        if(change!==null)crewMail.sync(true);
        return d
      }catch{
        if(s===current){s.watch=null;state(s);write('watchStatus','Duty status unconfirmed. Refresh the desk to retry.')}
        return null
      }finally{if(current===s)toggle.disabled=false}
    };
    s.watchPending=run();
    try{return await s.watchPending}finally{s.watchPending=null}
 }
 toggle.onclick=async()=>{const s=current;if(!s?.watch?.manager)return;await load(s,!s.watch.onDuty);if(s===current){dispatchDesk.redraw();if(!document.getElementById('crew').hidden)crewRoom.update(true)}};
 function leave(s){if(s?.watch?.onDuty)api('/rest/v1/rpc/mc_availability',s.token,{p_duty:false}).catch(()=>{});clear()}
 function rank(q){return q.closed?9:q.type==='divert'?0:q.type==='support'?1:!q.handler?2:3}
 function age(q){return Math.max(0,Math.floor((Date.now()-Date.parse(q.time))/60000))}
 function request(card,q){
    const tone=q.closed?'muted':q.type==='divert'?'alarm':q.handler?'air':'wait';
    card.dataset.tone=tone;
    badge(card,q.closed?'Closed':(q.handler?'Claimed':'Unclaimed')+' · '+age(q)+' min',tone)
 }
 function flight(card,f){
    const tone=f.phase==='GO-AROUND'?'alarm':f.phase==='DESCENT'||f.phase==='APPROACH'?'dispatch':phaseKey(f.phase);
    const flags=companyOps.flags(f);card.dataset.tone=flags.length?'alarm':tone;badge(card,f.phase||'Tracking',tone);for(const flag of flags)badge(card,flag,'alarm')
 }
 function summary(s){
    state(s);
    const d=s.opsDesk,open=d.requests.filter(q=>!q.closed),unclaimed=open.filter(q=>!q.handler);
    const flights=d.flights.filter(f=>Math.abs(Date.now()-Date.parse(f.stamp))<120000);
    const alerts=[];for(const f of flights)for(const flag of companyOps.flags(f))alerts.push(f.flight+' · '+flag);
    for(const q of open){
       if(['divert','support','delay'].includes(q.type)||!q.handler&&age(q)>=5)
        alerts.push((q.flight||q.pilot)+' · '+({divert:'Diversion report',support:'Assistance requested',delay:'Delay reported'}[q.type]||'Waiting for dispatch')+' · '+(q.handler||'unclaimed')+' · '+age(q)+' min')
    }
    for(const f of flights)if(f.phase==='GO-AROUND')alerts.push(f.flight+' · Go-around at '+f.arr);
    write('deskKey','Dispatch desk · '+open.length+' open'+(alerts.length?' · '+alerts.length+' alerts':''));write('watchSummary','');
    for(const [n,label] of [[flights.length,'Tracking'],[flights.filter(f=>phaseKey(f.phase)==='air').length,'Airborne'],[open.length,'Open'],[unclaimed.length,'Unclaimed']]){
       const tile=add('watchSummary','div','');const v=document.createElement('strong');v.textContent=n;tile.append(v,document.createTextNode(label))
    }
    write('watchAlerts','');$('watchAlerts').hidden=!alerts.length;
    if(alerts.length){add('watchAlerts','strong','Operations alerts');for(const a of alerts)add('watchAlerts','div',a)}
    $('deskKey').classList.toggle('needsAttention',!!alerts.length);
    const query=$('flightSearch').value.trim().toUpperCase(),filter=$('deskFilter').value;
    const mode=$('requestFilter').value;
    return {
      flights:flights.filter(f=>(filter==='all'||phaseKey(f.phase)===filter)&&[f.flight,f.reg,f.pilot,f.dep,f.arr].join(' ').toUpperCase().includes(query)),
      requests:d.requests.filter(q=>q.closed?$('deskArchive').checked&&mode==='all':mode==='all'||(mode==='mine'?q.handler===s.pilot:!q.handler)).sort((a,b)=>rank(a)-rank(b)||Date.parse(a.time)-Date.parse(b.time))
    }
 }
 for(const id of ['flightSearch','deskFilter','requestFilter'])$(id).oninput=()=>dispatchDesk.redraw();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&current)dispatchDesk.sync(true)});
 return {load,leave,clear,summary,flight,request,labels,pilot,matches}
})();

