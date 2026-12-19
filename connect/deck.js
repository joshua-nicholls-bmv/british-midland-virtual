'use strict';
// Karlos answers from this signed-in session only. No remote chat or simulator commands.
const flightDeck=(()=>{
    const labels={briefing:'Briefing',arrival:'Arrival briefing',map:'Moving map',progress:'Progress & fuel',ground:'Ground',radios:'Radios',wx:'Weather',devices:'Devices',roster:'Roster',refresh:'Refresh flight',telex:'Telex'};
    const kg=n=>Number.isFinite(n)?Math.round(n).toLocaleString('en-GB')+' kg':'—';
    const valid=id=>/^[A-Z]{4}$/.test(id||'');
    let lastPhase='',key='',topic='brief',selection='',actionKey='',report=null,serial=0;
    function reset(){
        serial++;key=actionKey=selection='';topic='brief';report=null;
        for(const id of ['dispatchReply','dispatchGo','deckData','deckActions'])write(id,'');
        $('deckData').hidden=true;$('karlos').removeAttribute('src');
    }
    function go(page){
        if(!current)return;
        if(page==='refresh')return refresh(true);
        if(page==='arrival')return $('openArrival').click();
        if(page==='progress'||page==='map'){
            view('flight');$(page==='map'?'mapTab':'progressTab').click();return;
        }
        view(page);
        if(page==='wx'&&valid(selection)){
            $('station').value=selection;$('station').dataset.manual='1';requestWeather(false);
        }
    }
    function weather(id,raw){
        if(!valid(id))return '';
        const stamp=raw&&observationTime(raw),age=Date.now()-stamp;
        if(!stamp||age< -600000||age>=5400000||!raw.startsWith(id+' '))return '';
        const fields=decodeMetar(raw).split('\n').filter(v=>/^(Wind|Visibility|QNH|Altimeter)/.test(v));
        return id+' at '+new Date(stamp).toISOString().slice(11,16)+' UTC · '+(fields.join(' · ')||raw);
    }
    function updateActions(actions){
        const signature=actions.join('/');
        if(actionKey===signature)return;
        actionKey=signature;write('deckActions','');
        for(const a of actions)add('deckActions','button',labels[a]).onclick=()=>go(a);
    }
    function metrics(rows){
        $('deckData').hidden=!rows.length;
        if($('deckData').children.length!==rows.length){
            write('deckData','');
            for(const row of rows){
                const n=add('deckData','div','');n.append(document.createElement('small'),document.createElement('strong'));
            }
        }
        rows.forEach(([label,value],i)=>{
            const n=$('deckData').children[i];n.firstChild.textContent=label;n.lastChild.textContent=value??'—';
        });
    }
    function render(){
        const s=current;
        if(!s||$('home').hidden||document.hidden)return;
        const l=s.live,age=Date.now()-Date.parse(l?.last_heartbeat);
        const live=!!l&&age>=-30000&&age<120000;
        const [dep,arr]=l?[l.departure,l.arrival]:s.airports||[];
        const identity=l?[l.id,dep,arr].join('/'):[s.plan?.filed_at,dep,arr].join('/');
        if(identity!==key){key=identity;topic='brief';serial++;report=null;}
        const snapshot=arrivalDesk.snapshot(),t=snapshot?.key===identity?snapshot:null;
        const d=live&&t?.fresh?t.stats||{}:{},phase=live?l.flight_phase:'';
        if(phase!==lastPhase){lastPhase=phase;topic='brief';report=null;serial++;}
        const ground=['PREFLIGHT','TAXI OUT','TAKEOFF'].includes(phase);
        const landed=['LANDED','TAXI IN','PARKED'].includes(phase);
        const inbound=['DESCENT','APPROACH','GO-AROUND'].includes(phase)||(!ground&&!landed&&live&&t?.near);
        const exec=live&&(/executive/i.test(l.flight_purpose)||/^G-BME[XJABC]$/.test(l.registration));
        const image=exec?'executive-karlos.png':'dispatcher-karl.png';
        if($('karlos').getAttribute('src')!==image)$('karlos').src=image;
        selection=ground||!live?dep:arr;
        const actions=!live?(l||s.liveError?['refresh','devices']:['briefing','roster','devices']):
            landed?['ground','radios','progress']:phase==='PREFLIGHT'?['briefing','ground','radios']:
            ground?['radios','map','wx']:inbound?['arrival','radios','map']:['progress','map','arrival'];
        updateActions(actions);
        const remaining=Number.isFinite(d.remaining)?Math.round(d.remaining)+' NM':'—';
        const fuel=d.f&&Date.now()-Date.parse(d.f.time)<45000?d.f:null;
        const projected=fuel&&!ground&&!landed?d.projected:null;
        const low=Number.isFinite(projected)&&Number.isFinite(d.minimum)&&projected<d.minimum;
        const eta=d.eta?d.eta+' UTC':'—';
        metrics(!live?[]:ground||landed?
            [['Callsign',l.atc_callsign||l.flight_number],['Aircraft',l.registration],['Ground speed',number(l.ground_speed,'kt')],['On board',kg(fuel?.kg)]]:
            [['Remaining',remaining],['ETA',eta],['On board',kg(fuel?.kg)],['Est. landing',kg(projected)]]);
        const station=selection;
        const raw=station===arr&&t?.report?t.report:report&&report.id===station?report.raw:null;
        const wx=weather(station,raw)||weather(station,report?.id===station?report?.raw:null);
        const rows=t&&Date.now()-t.atcStamp<150000?t.controllers:null;
        const app=rows?.find(c=>c.approach&&!/_DEP$/.test(c.call));
        let text='',target=actions[0];
        if(l&&!live||s.liveError){
            text='I’ve lost the live flight update, Captain. Refresh the flight or check your ACARS connection.';target='refresh';
        }else if(topic==='wx'){
            text=!valid(station)?'Send your plan from ACARS so I know which airport to check.':wx||(report?.loading?'Checking '+station+' for you, Captain…':'I haven’t got a current METAR for '+station+'. Try Weather for the full report.');
            target=valid(station)?'wx':'briefing';
        }else if(!live){
            if(!s.checked)text='Checking the flight board, Captain…';
            else if(topic!=='brief')text='Start tracking in ACARS and I’ll follow your flight here. Pair your desktop for live fuel readings.';
            else if(s.release)text='I’ve got the release for '+s.release.briefing.Flight+', Captain. Let’s review it in Dispatch.';
            else if(dep&&arr)text='Planning '+dep+' to '+arr+'? Import the SimBrief plan in ACARS to bring it into Dispatch.';
            else text='Welcome aboard, Captain. Have a look at your roster or import a SimBrief plan in ACARS.';
            target=dep&&arr?'briefing':'roster';
        }else if(topic==='fuel'||topic==='brief'&&low){
            if(!Number.isFinite(fuel?.kg)){text='No current fuel reading. Check your desktop pairing and simulator connection.';target='devices';}
            else{
                text=kg(fuel.kg)+' on board. '+(Number.isFinite(projected)?'Estimated landing fuel '+kg(projected)+'. '+(low?'That’s below alternate plus final reserve of '+kg(d.minimum)+'. Check the fuel monitor.':Number.isFinite(d.minimum)?'Estimated margin above alternate plus final reserve is '+kg(projected-d.minimum)+'.':''):Number.isFinite(fuel.used)?kg(fuel.used)+' used since engine start.':'I’m waiting for a burn trend.');
                target='progress';
            }
        }else if(topic==='atc'){
            text=!rows?'I can’t confirm current VATSIM coverage at '+arr+'.':!rows.length?'No local stations showing at '+arr+'. Check Radios for nearby coverage.':arr+' on VATSIM · '+rows.slice(0,4).map(c=>c.call+' '+c.freq).join(' · ')+(rows.length>4?' · More in Radios':'');
            target='radios';
        }else if(topic==='route'){
            text=landed?'Back on the ground at the end of the flight. Check your recorded times in Progress.':ground?'You’re in '+phase.toLowerCase()+'. I’ll show the estimate once you’re airborne.':
                [d.next?'Next fix '+d.next+'.':'',Number.isFinite(d.remaining)?remaining+' to '+arr+'.':'',d.eta?'Estimated arrival '+eta+'.':'',d.tod>0?'Planned descent in '+Math.round(d.tod)+' NM.':''].filter(Boolean).join(' ')||'I need a fresh position and route before I can estimate progress.';
            target='progress';
        }else if(landed)text=phase==='PARKED'?'Welcome back, Captain. Ground services and the flight times are here when you need them.':'Welcome back to the ground, Captain. Radios and ground services are ready to open.';
        else if(ground)text=phase==='PREFLIGHT'?'Good to see you, Captain. I’ve got '+l.flight_number+' on the board. '+(exec?'Your Executive briefing is here.':'Let’s review the release before departure.'):'Leaving '+dep+' today. I’ve put Radios and the map within reach.';
        else if(inbound)text=(phase==='GO-AROUND'?'Go-around recorded. ':'')+(wx||'The arrival briefing for '+arr+' is available.')+(app?' · '+app.call+' '+app.freq:'');
        else text=(phase==='CLIMB'?'Climbing out of '+dep+'. ':'')+(d.eta?'I make it '+eta+' into '+arr+' at this speed. ':'Tracking '+l.flight_number+' to '+arr+'. ')+(d.next?'Next fix is '+d.next+'.':'I’ll keep an eye on the arrival reports.');
        if($('dispatchReply').textContent!==text)write('dispatchReply',text);
        write('dispatchGo',labels[target]+' →');$('dispatchGo').onclick=()=>go(target);
        for(const b of $('topics').children)b.setAttribute('aria-pressed',String(b.dataset.ask===topic));
    }
    for(const b of $('topics').children)b.onclick=async()=>{
        topic=b.dataset.ask;const seq=++serial,s=current;
        report=null;render();
        if(topic!=='wx'||!valid(selection)||!s)return;
        const id=selection;
        report={id,loading:true};render();
        const item=await fetchWx(s,id,'metar');
        if(s!==current||seq!==serial)return;
        report={id,raw:item.raw};render();
    };
    document.addEventListener('visibilitychange',render);
    return {render,reset};
})();

