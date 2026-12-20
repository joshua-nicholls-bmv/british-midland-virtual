'use strict';
const arrivalDesk=(()=>{
    const phases={'PREFLIGHT':'Pre-flight','TAXI OUT':'Taxi out',TAKEOFF:'Take-off',CLIMB:'Climb',CRUISE:'Cruise',DESCENT:'Descent',APPROACH:'Approach','GO-AROUND':'Go-around',LANDED:'Landing','TAXI IN':'Taxi in',PARKED:'On stand'};
    const now=t=>new Date(t).toISOString().slice(11,16);
    const opened=()=>!$('flight').hidden&&!$('arrivalPanel').hidden;
    const quiet=()=>['devices','wx','telex'].every(id=>$(id).hidden);
    let trip=null;
    function reset(){
        trip=null;
        $('journey').hidden=$('flightAlert').hidden=true;
        $('updateArrival').disabled=false;
        for(const id of ['timeline','alertText','journeyNote','arrivalNumbers','arrivalTitle','arrivalHint','arrMetar','arrTaf','arrAtc','arrAtis','altTitle','altMetar','arrUpdates'])write(id,'');
    }
    function notice(t,key,text){
        if(t!==trip||t.keys.has(key))return;
        t.keys.add(key);
        t.log.unshift(now(Date.now())+' UTC · '+text);
        t.log.length=Math.min(12,t.log.length);
        write('arrUpdates','');for(const line of t.log)add('arrUpdates','p',line);
        write('alertText',text);$('flightAlert').hidden=false;
    }
    function timeline(t){
        const l=current.live;
        const fresh=Date.now()-Date.parse(l.last_heartbeat);
        const phase=fresh>=-30000&&fresh<120000?l.flight_phase:'';
        if(phase&&phases[phase])t.times[phase]??=l.last_heartbeat;
        const signature=JSON.stringify([phase,t.times]);
        if(t.signature===signature)return;
        t.signature=signature;
        write('timeline','');
        for(const [key,label] of Object.entries(phases)){
            if(key==='GO-AROUND'&&!t.times[key])continue;
            const n=add('timeline','li',label),stamp=document.createElement('span');
            stamp.textContent=t.times[key]?now(t.times[key]):'—';
            n.append(stamp);
            if(t.times[key])n.className='seen';
            if(phase===key)n.setAttribute('aria-current','step');
        }
        write('journeyNote',(phase?'First observed · UTC':'Tracking delayed · last observations in UTC'));
    }
    function sync(){
        const l=current?.live;
        if(!l||!l.id||!/^[A-Z]{4}$/.test(l.arrival)){
            reset();write('arrivalTitle','Awaiting active flight');$('updateArrival').disabled=true;return;
        }
        const key=[l.id,l.departure,l.arrival].join('/');
        if(trip?.key!==key){
            reset();
            trip={key,id:l.arrival,times:{},keys:new Set(),log:[],wx:0,atc:0,taf:0};
            $('journey').hidden=false;
            write('arrivalTitle',l.arrival+' · '+l.flight_number);
            write('arrUpdates','No updates yet.');
            write('arrMetar','Open Arrival for current weather. Automatic checks begin in the last hour.');write('arrAtc','Checking stations…');
            write('arrTaf','Forecast requested near arrival or when you open this page.');
            movingMap.load().then(progressPanelUI.render);
            getRelease();
        }
        timeline(trip);
    }
function weatherUpdate(t,obs){
    const s=current, stamp=observationTime(obs.raw)
    const prior=t.obs||s.release?.briefing?.Weather?.find(w=>w.Icao===t.id)?.Metar
    if(prior&&observationTime(prior)>=stamp){t.obs=prior;return}
    t.obs=obs.raw
    if(!prior||!t.watch||!t.fresh||!Number.isFinite(observationTime(prior)))return
    function parse(raw){
        const parts=raw.toUpperCase().split(/\s(?:TEMPO|BECMG|NOSIG|RMK)\b/)[0].trim().split(/\s+/)
        return {
            Wind:parts.find(v=>/^(?:VRB|\d{3})\d{2,3}(?:G\d{2,3})?(KT|MPS)$/.test(v)),
            Visibility:parts.find(v=>/^(CAVOK|\d{4}|[MP\d/]+SM)$/.test(v)),
            QNH:parts.find(v=>/^[QA]\d{4}$/.test(v)),
            Weather:parts.filter(v=>/^[-+]?(?:VC)?(?:MI|PR|BC|DR|BL|SH|TS|FZ)?(?:DZ|RA|SN|SG|PL|GR|GS|BR|FG|FU|VA|DU|SA|HZ|PO|SQ|FC|SS|DS|TS)+$/.test(v)).join(' ')||'none'
        }
    }
    const a=parse(prior),b=parse(obs.raw)
    const changes=Object.keys(b).filter(k=>a[k]&&b[k]&&a[k]!==b[k]).map(k=>k+' '+a[k]+' → '+b[k])
    if(!changes.length)return
    try{const key='bma-wx:'+s.uid+':'+t.key;if(Number(sessionStorage.getItem(key))>=stamp)return;sessionStorage.setItem(key,String(stamp))}catch{}
    const time=Date.now()
    s.messages=[{auto:true,kind:'metar',id:t.id,seq:s.seq=(s.seq||0)+1,time,received:time,reports:[obs],changes},...(s.messages||[])].slice(0,20)
    mailbox(s)
}
    async function weather(t){
        const alt=t.alt;
        const [obs,other]=await Promise.all([fetchWx(current,t.id,'metar'),alt&&fetchWx(current,alt,'metar')]);
        if(t!==trip)return;
        write('arrMetar',reportText(obs));t.report=obs.raw;flightDeck.render();
        if(alt&&alt===t.alt)write('altMetar',reportText(other));
        if(obs.raw){
            const age=Date.now()-observationTime(obs.raw);
            if(age>=-600000&&age<5400000){
                weatherUpdate(t,obs);
            }
        }
    }
    async function stations(t){
        const [rows,atis]=await Promise.all([radioPanel.destination(t.id),radioPanel.atis(t.id)]);
        if(t!==trip)return;
        write('arrAtc',rows?rows.map(c=>c.call+'   '+c.freq).join('\n')||'No local stations online.':'Controller data unavailable.');
        write('arrAtis',atis.text);t.controllers=rows;t.atcStamp=Date.now();flightDeck.render();
        if(rows){
            const app=rows.filter(c=>c.approach&& !/_DEP$/.test(c.call));
            if(t.app===false&&app.length)notice(t,'app'+t.atc,app[0].call+' online · '+app[0].freq);
            t.app=!!app.length;
        }
    }
    async function forecast(t){
        t.waiting=true;
        write('arrTaf','Requesting forecast from desktop…');
        try{
            const item=await fetchWx(current,t.id,'taf');
            if(t===trip)write('arrTaf',reportText(item));
            if(item.error)t.taf=Date.now()-780000;
        }finally{t.waiting=false;}
    }
    function monitor(t,manual=false){
        const time=Date.now();
        if(!t||document.hidden||(!t.fresh&&!opened()))return;
        if(manual||((t.watch||opened())&&time-t.wx>=300000)){t.wx=time;weather(t);}
        if(manual||time-t.atc>=120000){t.atc=time;stations(t);}
        if((opened()||t.near)&&quiet()&&!t.waiting&&(manual||time-t.taf>=900000)){
            t.taf=time;forecast(t);
        }
        $('updateArrival').disabled=time-(t.manual||0)<60000;
    }
    function update({remaining,next,pct,f,plane,match,hours,projected,eta,tod}){
        const t=trip,l=current?.live;
        if(!t||!l)return;
        const b=match?current.release.briefing:null,plan=b?.ArrivalPlan;
        t.fresh=!!plane;
        for(const [phase,time] of Object.entries(f?.phases||{})){
            if(Object.hasOwn(phases,phase)&&Number.isFinite(Date.parse(time)))t.times[phase]=time;
        }
        timeline(t);
        const alt=/^[A-Z]{4}$/.test(b?.NotamAlternate||'')?b.NotamAlternate:null;
        if(alt!==t.alt){
            t.alt=alt;t.wx=0;
            write('altTitle',alt?'Alternate · '+alt:'Alternate');
            write('altMetar',alt?'Checking weather…':'No alternate in the matching release.');
        }
        const runway=/^\d{1,2}[LCR]?$/.test(plan?.runway||'')?plan.runway:null;
        const display=n=>Number.isFinite(n)?Math.round(n).toLocaleString('en-GB')+' kg':'—';
        const minimum=Number.isFinite(plan?.reserve)&&Number.isFinite(plan?.alternate)?plan.reserve+plan.alternate:null;
        write('arrivalNumbers','');
        for(const [label,value] of [['Planned runway',runway],['ETA · UTC',eta],['Est. landing fuel',display(projected)],['Alternate + final',display(minimum)]]){
            const n=add('arrivalNumbers','div',label),v=document.createElement('b');v.textContent=value||'—';n.append(v);
        }
        write('arrivalHint',!plane?'Waiting for a fresh position.':!match?'Import a matching SimBrief plan from ACARS for plan details.':'Estimates use current speed and recent burn. Check the latest ATIS for runway changes.');
        const phase=l.flight_phase;

        const watching=!!plane&&(/^(DESCENT|APPROACH|GO-AROUND)$/.test(phase)||(/^(CLIMB|CRUISE)$/.test(phase)&&hours!=null&&hours<=1));
        if(watching&&!t.watch)t.wx=0;
        t.watch=watching;
        t.near=!!plane&&(['DESCENT','APPROACH','GO-AROUND'].includes(phase)||(['CLIMB','CRUISE'].includes(phase)&&((hours!=null&&hours<=.75)||(tod!=null&&tod>=0&&tod<=60))));
        if(t.near)notice(t,'arrival',t.id+' · Review your arrival briefing.');
        if(plane&&phase==='CRUISE'&&tod!=null&&tod>=0&&tod<=40)notice(t,'tod','Planned top of descent in '+Math.round(tod)+' NM.');
        if(projected!=null&&minimum!=null){
            if(projected<minimum)notice(t,'fuel','Estimated landing fuel below alternate plus final reserve. Check fuel on board.');
            else t.keys.delete('fuel');
        }
        t.stats={remaining,next,pct,f,eta,hours,projected,minimum,tod,runway,match};flightDeck.render();
        monitor(t);
    }
    function open(){view('flight');progressPanelUI.arrival();window.scrollTo(0,0);}
    $('alertOpen').onclick=$('openArrival').onclick=open;
    $('alertDismiss').onclick=()=>$('flightAlert').hidden=true;
    $('updateArrival').onclick=()=>{
        if(!trip)return;
        trip.manual=Date.now();getRelease();monitor(trip,true);
    };
    return {snapshot:()=>trip,sync,reset,update,enter(){if(opened())monitor(trip);},canRead:()=>$('stationDesk').hidden&&!!trip&&!current.pendingRead&&quiet()&&!trip.waiting&&trip.fresh};
})();
