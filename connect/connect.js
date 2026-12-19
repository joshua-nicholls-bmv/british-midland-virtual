'use strict';
const endpoint = 'https://eqbaezhcwnjlcnvtfxho.supabase.co';
const apiKey = 'sb_publishable__JTXMIQDaruQdmjEmf9t6w_T23MXelW';
const documentsList=[["manuals/bmi-sop-v1.3.pdf","British Midland SOP v1.3"],["manuals/fleet-schedules-v1.2.pdf","Fleet Schedules v1.2"],["manuals/airbus-checklist.pdf","Airbus checklist"],["manuals/fokker-100-checklist.pdf","Fokker 100 checklist"]];
const $=id=>document.getElementById(id);
const write=(id,value)=>$(id).textContent=value;
function add(parent,tag,text){
    const n=document.createElement(tag);
    n.textContent=text;
    $(parent).append(n);
    return n;
}
const clock=()=>write('clock',new Date().toISOString().slice(11,16)+' UTC');
clock();
setInterval(clock,10000);
function mode(day){
    document.body.classList.toggle('day',day);
    write('mode',day?'Night mode':'Day mode');
    try{localStorage.setItem('connect.day',String(day));}catch{}
}
try{mode(localStorage.getItem('connect.day')==='true');}catch{}
$('mode').onclick=()=>mode(!document.body.classList.contains('day'));
function view(page){
    for(const button of document.querySelectorAll('[data-page]')){
        const active=button.dataset.page===page;
        $(button.dataset.page).hidden=!active;
        if(active) button.setAttribute('aria-current','page');
        else button.removeAttribute('aria-current');
    }
    const tool=['wx','radios','ground','library','devices'].includes(page);
    $('dBack').hidden=!tool;
    if(tool||page==='roster')document.querySelector('nav [data-page='+(tool?'tools':'home')+']').setAttribute('aria-current','page');
    if(page!=='flight')radar.close();hub.enter(page);radioPanel.enter();progressPanelUI.enter();arrivalDesk.enter();if(page==="home")flightDeck.render();
    if(page==='ground')groundPanel.run();else groundPanel.reset();
    if(page==='briefing')getRelease();
    if(page==='flight'){movingMap.update();if(!current.release)getRelease();}
    if(page==='telex'){datalink.compose(false);mailbox(current);flightMail.sync();}
    if(page==='wx'||page==='telex'){stations(current);if(!current.release)getRelease();}
    document.querySelector('nav [aria-current]').scrollIntoView({block:'nearest',inline:'nearest'});
    window.scrollTo(0,0);
}
for(const b of document.querySelectorAll('[data-page]')) b.onclick=()=>view(b.dataset.page);
let current,expiry,renew,docURL,docId=0;
async function api(path,token,body){
    const res=await fetch(endpoint+path,{
        method:body?'POST':'GET',cache:'no-store',signal:AbortSignal.timeout(12000),
        headers:{apikey:apiKey,...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},
        body:body?JSON.stringify(body):undefined
    });
    if(!res.ok)throw Error(String(res.status));
    return res;
}
// Keep credentials in memory only, including during long flights.
function scheduleSession(s,session){
    const ttl=1000*(session.expires_in||3600);
    clearTimeout(expiry);
    expiry=setTimeout(()=>{if(current===s)lock('Session expired. Sign in again.');},ttl);
    if(!session.refresh_token)return;
    renew=setTimeout(async()=>{
        if(current!==s)return;
        try{
            const updated=await (await api('/auth/v1/token?grant_type=refresh_token',null,{refresh_token:session.refresh_token})).json();
            if(current!==s||updated.user?.id!==s.uid||!updated.access_token)return;
            s.token=updated.access_token;
            scheduleSession(s,updated);
        }catch{/* Fall back to the existing expiry timer. */}
    },Math.max(10000,ttl-120000));
}
function closeDoc(){
    docId++;
    if(docURL)URL.revokeObjectURL(docURL);
    docURL=null;
    for(const id of ['save','open']){$(id).hidden=true;$(id).removeAttribute('href');}
    write('docStatus','');
}
function lock(message){
    const old=current;
    if(old)link(old,'disconnect').catch(()=>{});
    current=null;
    datalink.clear();flightMail.clear();hub.clear();groundPanel.reset();
    radioPanel.reset();progressPanelUI.reset();arrivalDesk.reset();flightDeck.reset();
    resetOps();
    $('menu').hidden=true;
    movingMap.clear();
    resetRelease();
    clearTimeout(expiry);clearTimeout(renew);
    closeDoc();
    $('app').hidden=$('exit').hidden=true;
    $('gate').hidden=false;
    $('login').reset();
    for(const id of ['who','route','airframe','details','weather','status','notice','strip','source','metrics','heartbeat','legs'])write(id,'');
    duty.reset();write('message',message);
    write('save','Download PDF');$('save').removeAttribute('download');
    if(old)api('/auth/v1/logout?scope=local',old.token,{}).catch(()=>{});
}
$('exit').onclick=()=>lock('Signed out.');
$('login').onsubmit=async e=>{
    e.preventDefault();
    const pilot=$('pilot').value.trim().toLowerCase();
    if(!/^[a-z0-9]+$/.test(pilot))return write('message','Check your pilot ID.');
    $('submit').disabled=true;
    write('message','Signing in…');
    try{
        const session=await (await api('/auth/v1/token?grant_type=password',null,{email:pilot+'@auth.britishmidlandvirtual.internal',password:$('password').value})).json();
        const token=session.access_token,uid=session.user.id;
        const [p]=await (await api('/rest/v1/pilots?select=pilot_id,nickname,status&id=eq.'+encodeURIComponent(uid)+'&limit=1',token)).json();
        if(p?.pilot_id?.toLowerCase()!==pilot||p.status?.toLowerCase()!=='active')throw Error();
        current={uid,token,pilot:p.pilot_id};
        scheduleSession(current,session);
        $('login').reset();
        $('gate').hidden=true;
        $('app').hidden=$('exit').hidden=$('menu').hidden=false;
        render(current);
        write('who',[p.nickname,p.pilot_id].filter(Boolean).join(' · '));
        view('home');
        await hub.resume(current);if(current?.uid===uid)refresh(true);
    }catch{lock('Could not sign in. Check your account and connection.');}
    finally{$('submit').disabled=false;}
};
$('submit').disabled=false;
const when=l=>l.Day+' '+l.Time;
function render(s){
    const now=Date.now();
    const live=s.live;
    const age=now-Date.parse(live?.last_heartbeat);
    const fresh=live&&age>=-30000&&age<120000;
    const uk=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/London',dateStyle:'short',timeStyle:'short'}).format(new Date()).replace(',','');
    const next=s.legs?.find(l=>l.Status!=='Flown'&&when(l)>=uk);
    const plan=s.plan&&now-Date.parse(s.plan.filed_at)<86400000?s.plan:null;
    const b=s.release?.briefing;
    const f=fresh?live:b?{departure:b.Departure,arrival:b.Arrival,flight_number:b.Flight,registration:b.Registration,aircraft:b.Aircraft}:plan;
    duty.render(s,fresh,plan,uk);
    const dep=f?.departure||next?.Departure,arr=f?.arrival||next?.Arrival;
    write('status',s.problem?'Some data unavailable':s.checked?'Checked '+s.checked+' UTC':'Checking ACARS…');
    write('source',fresh?'Live · '+live.flight_phase:b?'Company release · '+new Date(s.release.issued_at).toISOString().slice(11,16)+' UTC':plan?'Last filed plan · '+new Date(plan.filed_at).toISOString().slice(11,16)+' UTC':next?'Next rostered flight · '+when(next)+' UK':'Midland Connect');
    write('route',dep&&arr?dep+' – '+arr:'No flight selected');
    write('airframe',f?[f.flight_number,f.aircraft,f.registration].filter(Boolean).join('  ·  '):next?next.Flight:'Prepare a flight in BMAcars or check your roster.');
    const state=s.liveError?'Live data unavailable':fresh?'Last signal '+new Date(live.last_heartbeat).toISOString().slice(11,19)+' UTC':live?'Signal out of date':'No active flight reported';
    write('heartbeat',state);
    write('strip',fresh?[live.flight_number,live.flight_phase,number(live.altitude,'ft'),number(live.ground_speed,'kt')].join('   ·   '):state);
    write('metrics','');
    if(fresh)for(const [label,key,unit] of [['Altitude','altitude','ft'],['Ground speed','ground_speed','kt'],['Vertical speed','vertical_speed','ft/min'],['Heading','heading','°']]){
        const box=add('metrics','article','');
        for(const [tag,text] of [['small',label],['strong',number(live[key],unit)]]){
            const n=document.createElement(tag);n.textContent=text;box.append(n);
        }
    }
    write('details','');
    const minutes=plan?.expected_block_minutes;
    if(fresh)add('details','p',[live.atc_callsign,live.flight_purpose].filter(Boolean).join(' · ')||live.flight_phase);
    else if(b)add('details','p',[b.AtcCallsign,b.Block,b.Cruise].filter(Boolean).join(' · '));
    else if(plan)add('details','p',minutes?'Planned block '+Math.floor(minutes/60)+'h '+minutes%60+'m':'Block time unavailable');
    else add('details','p',next?next.Status:'No recent plan available.');
    add('details','p','Open Dispatch for your filed plan or shared dispatch.');
    s.airports=[dep,arr];stations(s);flightDeck.render();
    write('weather','');
    for(const code of new Set([dep,arr]))if(/^[A-Z0-9]{4}$/.test(code)){
        const btn=add('weather','button',code);
        btn.onclick=()=>{view('wx');$('station').value=code;$('station').dataset.manual='1';requestWeather(false);};
    }
    if(!$('weather').childElementCount)write('weather','Select a flight in ACARS for station links.');
}
function number(value,unit){return Number.isFinite(value)?Math.round(value).toLocaleString('en-GB')+' '+unit:'—';}
async function refresh(full=false){
    const s=current;
    if(!s||s.busy||document.hidden)return;

    s.busy=true;
    $('refresh').disabled=true;
    async function query(path){
        try{return await (await api('/rest/v1/'+path,s.token)).json();}
        catch(e){if(e.message==='401'&&s===current)lock('Session expired. Sign in again.');return null;}
    }
    const owner='&owner_id=eq.'+encodeURIComponent(s.uid);
    const tasks=[query('active_flights?select=id,latitude,longitude,flight_number,departure,arrival,aircraft,registration,flight_phase,last_heartbeat,altitude,ground_speed,vertical_speed,heading,atc_callsign,flight_purpose&status=eq.ACTIVE&pilot_id=eq.'+encodeURIComponent(s.pilot)+'&order=last_heartbeat.desc.nullslast&limit=1')];
    if(full||!s.loaded||Date.now()-s.loaded>=120000)tasks.push(
        query('acars_filed_flight_plans?select=flight_number,departure,arrival,aircraft,registration,expected_block_minutes,filed_at'+owner+'&order=filed_at.desc&limit=1'),
        query('acars_shared_rosters?select=legs,sharing_enabled'+owner+'&limit=1'),
        query('acars_operations_notice?id=eq.1&select=body,published_at'));
    const [active,plans,rosters,notices]=await Promise.all(tasks);
    if(s!==current)return;
    s.live=active?.[0];s.liveError=!active;
    if(tasks.length>1){
        s.loaded=Date.now();
        s.partial=!plans||!rosters||!notices;
        s.plan=plans?.[0];
        s.rosterIssue=!rosters?'Roster unavailable':rosters[0]?.sharing_enabled===false?'Roster sharing is off in ACARS.':'';
        s.legs=s.rosterIssue?[]:[...(rosters?.[0]?.legs||[])].sort((a,b)=>when(a).localeCompare(when(b)));
        write('legs',!rosters?'Roster unavailable':rosters[0]?.sharing_enabled===false?'Sharing is disabled in ACARS.':s.legs.length?'':'No synced flights.');
        for(const l of s.legs)add('legs','div',[when(l),l.Flight,l.Departure+' – '+l.Arrival,l.Status].join('   ·   ')).className='row';
        const n=notices?.[0];
        s.noticeText=n?.body&&Date.now()-Date.parse(n.published_at)<14*86400000?n.body:'';
        write('notice',!notices?'Notice unavailable':n?.body&&Date.now()-Date.parse(n.published_at)<14*86400000?n.body:'No current notice.');
    }
    s.problem=s.partial||s.liveError;
    s.checked=new Date().toISOString().slice(11,16);
    s.busy=false;
    $('refresh').disabled=false;
    render(s);hub.sync();flightMail.sync();
    movingMap.update();radioPanel.render();arrivalDesk.sync();progressPanelUI.render();if(!$("home").hidden&&s.live)progressPanelUI.enter();
    getRelease(true);
}
$('refresh').onclick=()=>refresh(true);
document.addEventListener('visibilitychange',()=>{if(current&&!document.hidden){render(current);refresh(true);}});
setInterval(()=>refresh(),30000);
for(const [file,name] of documentsList.filter(([file])=>file.includes('checklist'))){
    add('documents','button',name).onclick=async()=>{
        closeDoc();
        const s=current,id=docId;
        if(!s)return;
        write('docStatus','Loading…');
        try{
            const data=await (await api('/storage/v1/object/authenticated/pilot-resources/'+file,s.token)).blob();
            if(s!==current||id!==docId)return;
            docURL=URL.createObjectURL(new Blob([data],{type:'application/pdf'}));
            for(const key of ['open','save']){$(key).href=docURL;$(key).hidden=false;}
            $('save').download=file.split('/').pop();
            write('docStatus',name);
        }catch{if(id===docId)write('docStatus','Document unavailable. Try again.');}
    };
}



// Dispatch is independent of the last filed plan. Never accept by route alone.
function resetRelease(){
    companyBrief(null);
    $('release').replaceChildren();
    write('releaseStatus','');
    write('releaseLabel','Refresh briefing');
    $('accept').hidden=true;
    $('accept').disabled=false;
    $('reviewed').checked=false;
    $('consent').hidden=true;
}
function planSummary(s){
    const b=s.plan;
    if(!b||Date.now()-Date.parse(b.filed_at)>86400000)return;
    add('release','small','Filed plan summary only · '+new Date(b.filed_at).toISOString().slice(0,16).replace('T',' ')+' UTC');
    add('release','h2',b.flight_number+' · '+b.departure+' – '+b.arrival);
    add('release','p',[b.aircraft,b.registration,b.expected_block_minutes?b.expected_block_minutes+' min planned block':''].filter(Boolean).join(' · '));
}
async function getRelease(background=false){
    const s=current;
    if(!s||s.reading||s.accepting)return;
    s.reading=true;
    if(background!==true)write('releaseStatus','Checking desktop dispatch…');
    const previous=s.release;
    const load=async fields=>{
        const response=await api('/rest/v1/midland_connect_dispatch?select='+fields+'&owner_id=eq.'+encodeURIComponent(s.uid)+'&limit=1',s.token);
        return (await response.json())[0];
    };
    try{
        let row=await load('revision,issued_at,accepted_at');
        if(current!==s)return;
        if(row){
            if(row.revision===previous?.revision)row.briefing=previous.briefing;
            else row=await load('revision,issued_at,accepted_at,briefing');
        }
        if(current!==s)return;
        const active=s.live&&Date.now()-Date.parse(s.live.last_heartbeat)<120000?s.live:null;
        const ref=active||(Date.parse(s.plan?.filed_at)>Date.parse(row?.issued_at)?s.plan:null);
        const b=row?.briefing;
        const mismatch=ref&&b&&[['departure','Departure'],['arrival','Arrival'],['registration','Registration'],['flight_number','Flight']].some(([k,h])=>ref[k]&&b[h]&&ref[k]!==b[h]);
        if(!row||mismatch||!(Date.now()-Date.parse(row.issued_at)<43200000)){
            resetRelease();
            s.release=null;
            planSummary(s);
            write('releaseStatus',mismatch?'This release does not match your current flight. Import the matching plan in ACARS.':s.plan?'Plan received. Waiting for the full release. Check the sync status in the ACARS briefing window.':'Import a SimBrief flight in ACARS. The briefing will appear here automatically.');
            return;
        }
        if(row.revision!==s.release?.revision){
            resetRelease();
            const b=row.briefing;
            add('release','small','SimBrief · '+new Date(row.issued_at).toISOString().slice(0,16).replace('T',' ')+' UTC');
            add('release','h2',b.Flight+' · '+b.Departure+' – '+b.Arrival);
            add('release','p',[b.Aircraft,b.Registration,b.Purpose,b.AtcCallsign,b.AtcProvider].filter(Boolean).join('  ·  '));
            const section=(label,text)=>{
                const card=add('release','details','');
                const heading=document.createElement('summary');
                heading.textContent=label;
                const data=document.createElement('p');
                data.textContent=text||'Not provided';
                card.append(heading,data);
            };
            section('Route',[b.Route,b.NotamAlternate?'Alternate · '+b.NotamAlternate:''].filter(Boolean).join('\n'));
            section('Flight plan',['Block · '+(b.Block||'—'),'Cruise · '+(b.Cruise||'—'),'Distance · '+(b.Distance||'—')].join('\n'));
            section('Planned loadsheet','Passengers · '+(b.Passengers||'—')+'\n'+(b.Weights||'Weights unavailable'));
            section('Planned fuel',b.FuelPlan);
            if(b.CharterDetails)section('Charter',b.CharterDetails);
            for(const w of b.Weather||[])section([w.Role,w.Icao,w.Name].filter(Boolean).join(' · ')+' / imported weather',[w.Metar,w.Taf].filter(Boolean).join('\n\n'));
            if(!b.Weather?.length)section('Imported weather','No reports supplied');
            section('Imported NOTAMs',b.NotamsOmitted?'Large NOTAM list. Review the full set in desktop ACARS.':b.Notams?.length?[b.NotamGenerated,...b.Notams.map(n=>[n.Airport,n.Identifier,n.Text].filter(Boolean).join(' '))].join('\n\n'):'No entries supplied. Check desktop ACARS.');
        }
        s.release=row;
        if(previous?.revision!==row.revision||s.lastBriefNotice!==s.noticeText){
            companyBrief(row);s.lastBriefNotice=s.noticeText;hub.sync();
        }
        $('dispatchReady').hidden=!!row.accepted_at;
        write('releaseStatus',row.briefing.NotamsOmitted?'Large release. Review NOTAMs and accept on desktop ACARS.':row.accepted_at?'Accepted in Connect. Check the desktop briefing window.':'Pair in Devices and keep the matching desktop briefing open while you review.');
        $('consent').hidden=$('accept').hidden=!!row.accepted_at||!!row.briefing.NotamsOmitted;
        $('accept').disabled=!$('reviewed').checked;
    }catch(e){
        if(current!==s)return;
        resetRelease();s.release=null;
        planSummary(s);
        write('releaseStatus',e.message==='404'?'Briefing sync is awaiting activation. Continue on desktop ACARS.':'Briefing unavailable. Refresh or use desktop ACARS.');
    }finally{
        s.reading=false;
        if(current===s)datalink.update(s);
        if(current===s&&(previous?.revision!==s.release?.revision||previous?.accepted_at!==s.release?.accepted_at)){
            render(s);movingMap.draw();progressPanelUI.render();
        }
    }
}
$('reviewed').onchange=()=>$('accept').disabled=!$('reviewed').checked;
$('releaseLabel').onclick=getRelease;
$('accept').onclick=async()=>{
    const s=current;
    if(!s?.release||s.release.briefing.NotamsOmitted||s.reading||s.accepting||!$('reviewed').checked)return;
    const revision=s.release.revision;
    s.accepting=true;
    $('accept').disabled=true;
    try{
        const ok=await (await api('/rest/v1/rpc/connect_accept',s.token,{p_revision:revision})).json();
        if(current!==s)return;
        $('accept').hidden=$('consent').hidden=true;
        if(ok===true){
            s.release.accepted_at=new Date().toISOString();$('dispatchReady').hidden=true;render(s);
            write('releaseStatus','Accepted. Allow up to 10 seconds for the open desktop briefing to update.');
        }else{
            resetRelease();s.release=null;
            write('releaseStatus','Pair in Devices and check the briefing is current. Refresh before accepting again.');
        }
    }catch{
        if(current===s)write('releaseStatus','Acceptance unconfirmed. Refresh to check or continue on desktop.');
    }finally{s.accepting=false;}
};




