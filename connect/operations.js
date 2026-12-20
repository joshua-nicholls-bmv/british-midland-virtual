'use strict';
const link=async(s,action,value='',id=null)=>{
    if(!s||s!==current)throw Error('Sign in again.');
    const response=await api('/rest/v1/rpc/connect_link',s.token,{p_action:action,p_value:value,p_id:id});
    return response.json();
};
// The paired desktop has one request slot. Only wait on reads, never queue a control command.
async function desktop(s,action,value=''){
    const background=action==='progress_read'||action==='taf';
    if(s.pendingRead&&(background||action==='status')){
        if(action==='progress_read')throw Error('Desktop busy');
        await s.pendingRead;
        if(current!==s)throw Error('View closed');
    }
    const task=desktopRequest(s,action,value);
    if(background){
        const done=task.catch(()=>{});
        s.pendingRead=done;
        done.then(()=>{if(s.pendingRead===done)s.pendingRead=null;});
    }
    return task;
}
async function desktopRequest(s,action,value){
    const job=await link(s,action,value);
    if(job.state==='busy')throw Error('Another request is pending. Try again shortly.');
    if(!job.id)throw Error('Pair in Devices and keep ACARS running.');
    const until=Date.now()+30000;
    while(Date.now()<until){
        await new Promise(r=>setTimeout(r,2500));
        const result=await link(s,'result','',job.id);
        if(result.state==='delivered')return result.reply;
        if(result.state!=='pending')break;
    }
    throw Error('Desktop request expired. Please retry.');
}
async function deviceAction(action){
    const s=current;
    if(!s||s.linking)return;
    s.linking=true;
    write('pairStatus','Contacting desktop…');
    try{
        let message;
        if(action==='status')message=await desktop(s,'status');
        else{
            const state=action==="pair"?await hub.pair(s): (await link(s,action)).state;
            message=action==='disconnect'?'Disconnected.':state==='temporary'?'Paired temporarily. Install the device SQL for saved pairing.':state==='paired'?'Paired. This browser is remembered.':'Code invalid or expired. Generate a new one on desktop.';
        }
        if(s===current){write('pairStatus',message);hub.list();}
    }catch(e){if(s===current)write('pairStatus',/^\d+$/.test(e.message)?'Pairing unavailable. Check desktop and database setup.':e.message);}
    finally{if(s===current)$('pairCode').value='';s.linking=false;}
}
$('pairForm').onsubmit=e=>{e.preventDefault();deviceAction('pair');};
$('ping').onclick=()=>deviceAction('status');
$('unpair').onclick=()=>deviceAction('disconnect');
let wake;
async function keepAwake(){
    try{
        if(wake)await wake.release();
        if(!$('awake').checked||!current){write('wakeStatus','');return;}
        if(document.hidden)return;
        wake=await navigator.wakeLock.request('screen');
        if(!$('awake').checked||!current){await wake.release();return;}
        write('wakeStatus','Screen wake lock active');
        wake.onrelease=()=>{if($('awake').checked)write('wakeStatus','Wake lock paused');};
    }catch{write('wakeStatus','Wake lock unavailable on this device.');}
}
$('awake').onchange=keepAwake;
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&$('awake').checked)keepAwake();});
const timeLabel=ms=>new Date(ms).toISOString().slice(11,16)+'Z';
function observationTime(text){
    const match=text.match(/\b(\d\d)(\d\d)(\d\d)Z\b/);
    if(!match)return null;
    const now=new Date();
    return [-1,0,1].map(n=>Date.UTC(now.getUTCFullYear(),now.getUTCMonth()+n,+match[1],+match[2],+match[3]))
        .sort((a,b)=>Math.abs(a-now)-Math.abs(b-now))[0];
}
function decodeMetar(raw){
    const fields=[];
    raw=raw.split(/\s(?:TEMPO|BECMG|RMK|NOSIG)\b/)[0];
    const visibility=raw.match(/\s(\d{4}|CAVOK|(?:\d+ )?[PM]?\d+(?:\/\d+)?SM)(?=\s|$)/);
    if(visibility){
        const v=visibility[1];
        fields.push('Visibility '+(v==='CAVOK'?'10 km or more · CAVOK':v==='9999'?'10 km or more':v.endsWith('SM')?v:Number(v)+' m'));
    }
    const cover={FEW:'Few',SCT:'Scattered',BKN:'Broken',OVC:'Overcast',VV:'Vertical visibility'};
    for(const m of raw.matchAll(/\b(FEW|SCT|BKN|OVC|VV)(\d{3})(CB|TCU)?\b/g))
        fields.push(cover[m[1]]+' · '+(+m[2]*100).toLocaleString('en-GB')+' ft '+(m[3]||''));

    const wind=raw.match(/\b(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?(KT|MPS)\b/);
    if(wind)fields.unshift('Wind '+wind[1]+(wind[1]==='VRB'?'':'°')+' '+wind[2]+(wind[3]?' gusting '+wind[3]:'')+' '+wind[4]);
    const temp=raw.match(/\b(M?\d\d)\/(M?\d\d)\b/);
    if(temp)fields.push('Temp '+temp[1].replace('M','−')+'°C · Dew point '+temp[2].replace('M','−')+'°C');
    const pressure=raw.match(/\b([QA])(\d{4})\b/);
    if(pressure)fields.push(pressure[1]==='Q'?'QNH '+pressure[2]+' hPa':'Altimeter '+(+pressure[2]/100).toFixed(2)+' inHg');
    return fields.join('\n');
}
async function fetchWx(s,id,type){
    if(type==='atis')return radioPanel.atis(id);
    const key=id+type;
    s.cache??=new Map();
    const previous=s.cache.get(key);
    if(previous&&Date.now()-previous.time<60000)return previous.promise;
    const promise=(async()=>{
        try{
            let raw;
            if(type==='metar'){
                const res=await fetch('https://metar.vatsim.net/'+id,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000)});
                if(!res.ok)throw Error();
                raw=(await res.text()).trim().replace(/^(METAR|SPECI)\s+/,'');
                if(!raw.startsWith(id+' ')||!observationTime(raw))throw Error();
            }else{
                raw=await desktop(s,'taf',id);
                if(!new RegExp('^TAF\\s+(?:(?:AMD|COR)\\s+)?'+id+'\\s').test(raw))throw Error();
            }
            return {type,raw};
        }catch{
            s.cache.delete(key);
            return {type,error:type==='metar'?'No current VATSIM report returned.':'No NOAA forecast received. Check the desktop link in Devices and try again.'};
        }
    })();
    s.cache.set(key,{time:Date.now(),promise});
    return promise;
}
function reportText(item){
    if(item.type==='atis')return item.text;
    if(item.error)return item.type.toUpperCase()+' · '+item.error;
    const when=observationTime(item.raw);
    const age=Math.round((Date.now()-when)/60000);
    const old=when&&(age< -10||age>(item.type==='taf'?720:90));
    return [item.type==='metar'?'VATSIM METAR':'NOAA TAF',when?new Date(when).toISOString().slice(0,16).replace('T',' ')+' UTC':'Timestamp unavailable',
        old?'⚠ Check report age':null,item.raw,item.type==='metar'?decodeMetar(item.raw):null].filter(Boolean).join('\n');
}
function stations(s){
    write('dlFlight',[s.pilot,s.live?.flight_number||s.release?.briefing?.Flight||s.plan?.flight_number,...(s.airports||[]).filter(Boolean)].filter(Boolean).join('  /  '));
    const b=s.release?.briefing;
    const [dep,arr]=s.airports?.[0]?s.airports:[b?.Departure,b?.Arrival];
    const alt=b&&b.Departure===dep&&b.Arrival===arr?b.NotamAlternate:null;
    for(const box of document.querySelectorAll('.stations')){
        box.replaceChildren();
        const input=$(box.closest('section').id==='telex'?'destination':'station');
        for(const [label,id] of [['Departure',dep],['Arrival',arr],['Alternate',alt]]){
            if(!/^[A-Z]{4}$/.test(id||''))continue;
            const btn=document.createElement('button');btn.textContent=label+' · '+id;
            btn.onclick=()=>{input.value=id;input.dataset.manual='1';if(input.id==='station')requestWeather(false);};
            box.append(btn);
        }
        if(!input.dataset.manual&&document.activeElement!==input)input.value=arr||dep||'';
        input.oninput=()=>input.dataset.manual='1';
    }
}
function mailbox(s){
    datalink.update(s);
    const air=[...(s.airMail||[]),...(s.crewMessages||[]).map(m=>({...m,acknowledged:m.ack}))];
    const messages=[...(s.messages||[]).filter(m=>s.sent?!m.auto:m.kind!=='management'),...air.filter(m=>m.out===!!s.sent)].sort((a,b)=>Number(!!(b.priority&&!b.out&&!b.ack))-Number(!!(a.priority&&!a.out&&!a.ack))||b.time-a.time);
    s.dispatchSoundIds??=new Set();
    crewAlerts.notify(s,'dispatchSoundIds',(s.messages||[]).filter(m=>m.auto).map(m=>({id:m.seq,seen:m.read,priority:m.warning})));
    const unread=(s.messages||[]).filter(m=>m.reports&&!m.read).length+air.filter(m=>!m.out&&!m.acknowledged).length;
    write('dlUnread',unread+' unread');$('unread').hidden=!unread;write('unread',unread);

    $('mailAlert').hidden=!unread;
    write('mailAlert',unread?(air.some(m=>m.priority&&!m.out&&!m.ack)?'PRIORITY · ':(s.messages||[]).some(m=>m.warning&&!m.read)?'DISPATCH ALERT · ':'TELEX · ')+unread+' unread':'');
    $('inboxTab').setAttribute('aria-pressed',String(!s.sent));
    $('sentTab').setAttribute('aria-pressed',String(!!s.sent));
    write('mail','');
    for(const m of messages){
        const card=add('mail','article','');
        if(m.kind==='crew'){crewMail.card(card,m);continue;}if(m.kind==='air'){flightMail.card(card,m);continue;}
        const title=document.createElement('small');
        title.textContent=(s.sent?'TO BMA DISPATCH':'FROM BMA DISPATCH')+(m.kind==='atis'?' / ATIS ':' / WX ')+m.id+' / '+timeLabel(s.sent?m.time:m.received||m.time);
        const body=document.createElement('p');
        body.textContent=m.kind==='dispatch'?m.text:m.auto?'DESTINATION METAR UPDATE\n'+m.changes.join('\n')+'\n\n'+m.reports.map(reportText).join('\n'):s.sent?'REQ '+m.kind.toUpperCase()+' '+m.id:m.reports?m.reports.map(reportText).join('\n\n'):'Awaiting response…';
        if(m.kind==='dispatch'){
            title.textContent='BMA DISPATCH / '+m.flight+' / '+m.id+' · '+timeLabel(m.time);
            body.textContent=m.title+'\n'+m.text;
        }
        if(m.warning){card.classList.add('urgent');if(m.kind==='metar')body.textContent='WEATHER ALERT\n'+body.textContent}
        if(m.kind==='management'){title.textContent='TO BMA MANAGEMENT / '+timeLabel(m.time);body.textContent=m.text;}
        const ref=document.createElement('div');ref.className='dlLine';
        ref.textContent=(s.sent?'DOWNLINK':m.reports?'UPLINK':'PENDING')+' / '+String(m.seq||1).padStart(3,'0');
        card.append(ref,title,body);
        if(!s.sent&&m.reports){
            
            const ack=document.createElement('button');
            ack.textContent=m.read?'Acknowledged':m.auto?'ROGER':'Acknowledge';ack.disabled=m.read;
            ack.onclick=()=>{m.read=true;mailbox(s);};card.append(ack);
            if(m.trip&&m.trip===arrivalDesk.snapshot()?.key){
                const open=document.createElement('button');open.textContent='Arrival desk';
                open.onclick=()=>{view('flight');progressPanelUI.arrival()};card.append(open)
            }
            if(m.auto&&m.kind==='metar'){
                const taf=document.createElement('button');taf.textContent='REQUEST TAF';
                taf.onclick=()=>{taf.disabled=true;requestWeather(true,'taf',m.id);};
                card.append(taf);
            }
        }
    }
    crewAlerts.observe(s);
    if(!messages.length&&(s.sent||(!s.release&&!s.noticeText)))add('mail','p',s.sent?'No downlinks sent this session.':'No messages received yet.');
}
async function requestWeather(telex,report='metar',station){
    const s=current;
    if(!s)return;
    const id=station||$(telex?'destination':'station').value.trim().toUpperCase();
    if(!/^[A-Z]{4}$/.test(id))return;
    const kind=telex&&!station?$('kind').value:report;
    if(!telex)s.wxRequest=(s.wxRequest||0)+1;
    const serial=s.wxRequest;
    const msg={time:Date.now(),id,kind};if(telex)msg.seq=s.seq=(s.seq||0)+1;
    const btn=$(telex?'sendWx':'weatherForm').querySelector('button');
    btn.disabled=true;
    if(telex){
        s.sent=false;s.messages=[msg,...(s.messages||[])].slice(0,20);mailbox(s);
    }else write('reports','Requesting '+id+'…');
    const reports=[];
    await Promise.all((kind==='both'?['metar','taf']:[kind]).map(async type=>{
        const item=await fetchWx(s,id,type);
        if(s!==current)return;
        reports.push(item);
        if(!telex&&serial===s.wxRequest){
            write('reports','');
            for(const r of reports)add('reports','article',reportText(r));
            if(!$('wx').hidden&&innerWidth<=740)$('reports').scrollIntoView({block:'start'});
            if(kind==='both'&&reports.length<2)add('reports','p','Waiting for the other report…');
            
        }
    }));
    if(current!==s)return;
    if(telex||serial===s.wxRequest)btn.disabled=false;
    if(telex){msg.reports=reports;msg.received=Date.now();mailbox(s);if(!s.sent&&!$("telex").hidden&&!$("wxPanel").hidden)datalink.compose(false);if(!$('telex').hidden&&innerWidth<=990&&!s.sent)$('mail').scrollIntoView({block:'start'});}
}
$('forecast').onclick=()=>{if($('weatherForm').reportValidity())requestWeather(false,'taf');};
$('weatherForm').onsubmit=e=>{e.preventDefault();requestWeather(false);};
$('sendWx').onsubmit=e=>{e.preventDefault();requestWeather(true);};
$('inboxTab').onclick=()=>{current.sent=false;mailbox(current);};
$('sentTab').onclick=()=>{current.sent=true;mailbox(current);};
function resetOps(){
    $('awake').checked=false;keepAwake();
    for(const form of ['weatherForm','sendWx','pairForm']){$(form).reset();$(form).querySelector('button').disabled=false;}
    for(const id of ['station','destination'])delete $(id).dataset.manual;
    for(const id of ['reports','mail','pairStatus','wakeStatus','unread'])write(id,'');
    for(const box of document.querySelectorAll('.stations'))box.replaceChildren();
    $('unread').hidden=true;
}
$('menu').onclick=()=>document.body.classList.toggle('compact');
