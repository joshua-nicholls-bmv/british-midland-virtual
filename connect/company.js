'use strict';
// The captain's summary uses only the imported release. Never infer live conditions.
function companyBrief(row){
    const box=$('kBrief');
    box.replaceChildren();
    box.hidden=!row;
    $('dispatchReady').hidden=!row;$('releaseFold').hidden=!row;$('releaseFold').open=false;write('releaseOrigin',row?'ACARS import · '+new Date(row.issued_at).toISOString().slice(0,16).replace('T',' ')+' UTC · Reimport any SimBrief revision in ACARS and EFBx separately.':'');
    if(!row)return;
    const b=row.briefing;
    const clean=v=>v!=null&&!/^(?:unavailable|unknown|n\/a|—|-|not provided)/i.test(String(v).trim())?String(v).trim():'';
    const executive=/executive/i.test(b.Purpose)||/^G-BME[XJABC]$/i.test(b.Registration);
    const photo=new Image();
    photo.alt='';
    photo.src=executive?'executive-karlos.png':'dispatcher-karl.png';
    const intro=add('kBrief','div','');
    intro.className='companyIntro';
    intro.append(photo);
    const node=(parent,tag,value)=>{
        const n=document.createElement(tag);
        n.textContent=value;
        parent.append(n);
        return n;
    };
    const issued=new Date(row.issued_at).toISOString().slice(0,16).replace('T',' ')+' UTC';
    node(intro,'small','Dispatcher Karlos · Company briefing');
    node(intro,'h2',b.Flight+' · '+b.Departure+' → '+b.Arrival);
    const wx=Array.isArray(b.Weather)?b.Weather:[];
    const station=icao=>wx.find(w=>w.Icao===icao);
    const name=icao=>clean(station(icao)?.Name)||icao;
    const aircraft=[clean(b.Aircraft),clean(b.Registration)].filter(Boolean).join(' · ');
    const details=[clean(b.Block)&&'a block time of '+b.Block,clean(b.Distance)&&'a distance of '+b.Distance].filter(Boolean);
    node(intro,'p','Captain, we’re taking '+(aircraft||'today’s flight')+' from '+name(b.Departure)+' to '+name(b.Arrival)+'. '+(details.length?'SimBrief gives us '+details.join(' and ')+'.':''));
    const metrics=add('kBrief','div','');
    metrics.className='companyMetrics';
    for(const [key,value] of [['Callsign',b.AtcCallsign],['Network',b.AtcProvider],['Cruise',b.Cruise],['Passengers',b.Passengers]]){
        const item=node(metrics,'div','');
        node(item,'small',key);node(item,'strong',clean(value)||'—');
    }
    function section(title,body){
        const item=add('kBrief','div','');
        item.className='companyItem';
        node(item,'h3',title);
        if(body)node(item,'p',body);
        return item;
    }
    const route=section('Routing',clean(b.Route)||'No routing supplied. Check the flight plan in ACARS.');
    const alt=clean(b.NotamAlternate)||clean(wx.find(w=>w.Role==='Alternate')?.Icao);
    const runway=clean(b.ArrivalPlan?.runway);
    if(alt||runway)node(route,'p',[runway&&'Planned arrival runway '+runway,alt&&'Alternate '+alt].filter(Boolean).join(' · '));
    const fuel={};
    for(const line of (b.FuelPlan||'').split('\n')){
        const [key,...value]=line.split(':');
        fuel[key.trim()]=clean(value.join(':'));
    }
    const block=fuel['Block / ramp']||clean(b.Fuel);
    section('Fuel plan',[
        block&&'We’re planning '+block+' on stand.',
        fuel.Trip&&'Trip burn is '+fuel.Trip+'.',
        fuel.Alternate&&'Alternate fuel is '+fuel.Alternate+'.',
        fuel['Final reserve']&&'Final reserve is '+fuel['Final reserve']+'.'
    ].filter(Boolean).join(' ')||'Check fuel figures in the original release.');
    const weather=section('Weather at release');
    for(const code of new Set([b.Departure,b.Arrival,alt].filter(Boolean))){
        const w=station(code);
        node(weather,'strong',[code,clean(w?.Category)].filter(Boolean).join(' · '));
        const raw=clean(w?.Metar);
        const decoded=raw?decodeMetar(raw).split('\n').filter(line=>/^(Wind|Visibility|QNH|Altimeter)/.test(line)).join(' · '):'';
        if(decoded)node(weather,'p',decoded);
        if(!decoded)node(weather,'p',raw||'No METAR supplied.');
    }
    const notices=b.Notams?.length;
    const ops=section('Company notes',b.NotamsOmitted?'The NOTAM list is too large for Connect. Review it in desktop ACARS.':notices?'Review the '+notices+' imported NOTAM'+(notices===1?'':'s')+' below and check for updates before departure.':'No NOTAMs included. Check current notices before departure.');
    if(clean(b.CharterDetails))node(ops,'p',b.CharterDetails);
    if(current?.noticeText)node(ops,'p',current.noticeText);
    node(ops,'p',executive?'I’ll leave the VIP welcome to you, Captain.':parseInt(b.Block,10)>=4?'A longer sector today, Captain. I’d make that coffee a large one.':'Have a good sector, Captain. I’ll be here if you need me.');
}

