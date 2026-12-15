'use strict';
const checklists=[[{"name":"BEFORE START","items":["COCKPIT PREPERATION · COMPLETE","GEAR PINS AND COVERS · REMOVED","SIGNS · ON/ARMED OR AUTO","ADRIS · ALIGNED AND NAV","FUEL ONBOARD · KG CHECKED AND BALANCED","CREW SUPPLY · ON","T/O DATA · MCDU-PERF-T/O CHECKED","BARO/QNH · CHECKED AND SET PILOT/F.O","TRANSPONDER · SET SQUAWK CODE","WINDOWS AND DOORS · CLOSED AND ARMED","BEACON LIGHT · ON","THRUST LEVERS · IDLE","PARKING BRAKE · SET/ON","FIRE TEST · ENG 1, ENG 2 AND APU"]},{"name":"BEFORE PUSHBACK","items":["APU MASTER SWITCH · ON","APU START SWITCH ON · CONFIRM AVAILABLE","EXT POWER · DISCONNECT","APU BLEED · ON","PARKING BRAKE · OFF"]},{"name":"AFTER START","items":["APU MASTER SWITCH · OFF","ANTI ICE · AS REQUIRED","ECAM STATUS · CHECKED","PITCH TRIM · ECAM F/CTL SET","RUDDER TRIM · RESET/ZERO"]},{"name":"BEFORE TAXI","items":["TAXI LIGHT · ON","AUTOBRAKES · SET MAX","SPEEDBRAKES · ARMED","TO CONFIG · CHECKED/ECAM","PARKING BRAKE · OFF"]},{"name":"BEFORE TAKEOFF","items":["FLIGHT CONTROLS · CHECKED","FLIGHT INSTRUMENTS · CHECKED","TAKEOFF BRIEFING · CONFIRMED","FLAPS · CONFIRMED","FMA/TAKEOFF DATA (PFD) · READ AND CHECKED","TRANSPONDER/TCAS · SET TO TARA","WEATHER RADAR/PWS · ON","ECAM MEMO/T.O CONFIG · TAKEOFF NO BLUE","CABIN · SECURED","LANDING LIGHTS/STROBE LIGHTS · ON","PACKS · AS REQUIRED"]},{"name":"AFTER TAKEOFF","items":["LANDING GEAR · POSITIVE RATEUP","FLAPS · SPEEDCHECK - RETRACT","PACKS · ON","BARO/QNH · STANDARD AT TRANSTION ALTITUDE","LANDING LIGHTS · OFF AFTER FL100"]},{"name":"BEFORE DESCENT","items":["ATIS/WEATHER · AQUIRED","APPROACH DATA · MCDU/PERF/APPROACH - ENTERED","APPROACH BRIEFING · CONFIRMED"]},{"name":"DESCENT","items":["BARO/QNH · LOCAL AT TRANSTION ALTITUDE","LANDING LIGHTS · ON AT FL100"]},{"name":"APPROACH","items":["ECAM STATUS · CHECKED","SEAT BELT SIGNS · ON","BARO/QNH · CHECKED AN SET PILOT AND F.O","MDA/DH · SET/CHECKED","ENG MODE SELECT · AS REQUIRED"]},{"name":"LANDING","items":["CABIN · SECURED","AUTO THROTTLE · SPEED/OFF","GO AROUND ALTITUDE · FT - ENTERED INTO FCU","ECAM MEMO · LDG NO BLUE"]},{"name":"AFTER LANDING","items":["SPOILERS · DOWN","FLAPS · UP","LANDING/STROBE LIGHTS · OFF","TAXI LIGHTS · ON","APU MASTER SWITCH · ON","APU START SWITCH · CONFIRM AVAILABLE"]},{"name":"PARKING","items":["PARKING BRAKE/CHOCKS · ON AND SET","GPU · CONNECTED","EXT POWER · ON","APU/ APU BLEED · AS REQUIRED","TAXI LIGHTS · OFF","EXTERNAL LIGHTS · AS REQUIRED","Y ELEC PUMP · OFF","ENGINES · SHUTDOWN","TRANSPONDER · STANDBY/SET TO 2000","WEATHER RADAR/PWS · OFF","SEATBELT SIGNS · OFF"]},{"name":"SECURING","items":["ADRIS · OFF","CREW SUPPLY OXYGEN · OFF","APU BLEED · OFF","FUEL PUMPS · OFF","EMERGENGY EXIT LT · OFF","APU AND BAT · OFF"]}],[{"name":"BEFORE START","items":["COCKPIT PREPERATION · COMPLETE","GEAR PINS AND COVERS · REMOVED","IRS · NAV AND ALIGNED","SIGNS · ON/ARMED OR AUTO","MFD'S · ON","L/G SELECTOR · DOWN","WINDOW/PROBE HEAT · ON","FUEL ONBOARD · CHECKED AND BALANCED","T/O DATA · FMS-T/O CHECKED","BARO/QNH · CHECKED AND SET PILOT/F.O","TRANSPONDER · SET SQUAWK CODE","WINDOWS AND DOORS · CLOSED AND ARMED","BEACON LIGHT · ON","THRUST LEVERS · IDLE","PARKING BRAKE · SET/ON","FIRE TEST · ENG 1, ENG 2 AND APU"]},{"name":"BEFORE PUSHBACK","items":["APU MASTER SWITCH · ON","FLIGHT CONTROL LOCK · OFF","EXT POWER · DISCONNECT","PARKING BRAKE · OFF"]},{"name":"AFTER START","items":["APU MASTER SWITCH · AS REQUIRED","ANTI ICE · AS REQUIRED","ALERT LIGHTS · OUT","PITCH TRIM · F/CTL SET"]},{"name":"BEFORE TAXI","items":["TAXI LIGHT · ON","AUTOBRAKES · SET RTO","LIFT DUMPERS · ARMED","TO CONFIG · CHECKED","PARKING BRAKE · OFF"]},{"name":"BEFORE TAKEOFF","items":["FLIGHT CONTROLS · CHECKED","FLIGHT INSTRUMENTS · CHECKED","TAKEOFF BRIEFING · CONFIRMED","FLAPS · CONFIRMED","FMS/TAKEOFF DATA · READ AND CHECKED","TRANSPONDER/TCAS · SET TO TARA","WEATHER RADAR · ON","CABIN · SECURED","LANDING LIGHTS/STROBE LIGHTS · ON"]},{"name":"AFTER TAKEOFF","items":["LANDING GEAR · UP","FLAPS · SPEEDCHECK - RETRACT","BARO/QNH · STANDARD AT TRANSTION ALTITUDE","LANDING LIGHTS · OFF AT FL100"]},{"name":"BEFORE DESCENT","items":["ILS NAV AND COURSE · SET/ENTERED","ATIS/WEATHER · AQUIRED","APPROACH DATA · FMS/APPROACH - ENTERED","APPROACH BREIFING · CONFIRMED"]},{"name":"DESCENT","items":["BARO/QNH · LOCAL AT TRANSTION ALTITUDE","LANDING LIGHTS · ON AT FL100","LANDING · ALTITUDE SET"]},{"name":"APPROACH","items":["APPROACH SETTINGS · CHECKED","SEAT BELT SIGNS · ON","BARO/QNH · SET","MDA/DH · SET BOTH PILOT/F.O"]},{"name":"LANDING","items":["CABIN · SECURED","FLAPS · SET","GEAR · DOWN","MISSED APPROACH ALTITUDE · SET","LIFT DUMPERS · ARMED","AUTOBRAKES · ARMED"]},{"name":"AFTER LANDING","items":["FLIGHT CONTROLS · LOCKED","FLAPS · UP","LANDING/STROBE LIGHTS · OFF","TAXI LIGHTS · ON","APU MASTER SWITCH · ON","WEATHER RADAR · OFF"]},{"name":"PARKING","items":["PARKING BRAKE/CHECKS · ON AND SET","GPU · CONNECTED","EXT POWER · ON","APU · OFF","TAXI LIGHTS · OFF","EXTERNAL LIGHTS · AS REQUIRED","FUEL LEVERS · OFF","TRANSPONDER · STANDBY","WEATHER RADAR/PWS · OFF","SEATBELT SIGNS · OFF"]}]];
const hub=(()=>{
    const key=s=>'mc.device.'+s.uid;
    let storageKey='',data={},manual=false,generation=0;
    function local(s){try{return localStorage.getItem(key(s))}catch{return null}}
    async function resume(s){
        const token=local(s);
        if(!token)return;
        try{
            const r=await link(s,'remember',token);
            if(s===current)write('pairStatus',r.state==='paired'?'Remembered device connected.':'Pair again to connect this browser.');
        }catch{}
    }
    async function pair(s){
        const capabilities=await link(s,'devices');
        if(!Array.isArray(capabilities.devices)){
            const legacy=await link(s,'pair',$('pairCode').value.trim().toUpperCase());
            return legacy.state==='paired'?'temporary':legacy.state;
        }
        const token=local(s)||Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
        const name=$('deviceName').value.trim()||(/Android|Mobile|iPad/i.test(navigator.userAgent)?'Phone or tablet':'Desktop browser');
        const result=await link(s,'pair',token+':'+$('pairCode').value.trim()+':'+name);
        if(result.state==='paired'&&s===current){
            try{localStorage.setItem(key(s),token);}catch{throw Error('Paired for this session. Browser storage is unavailable.');}
        }
        return result.state;
    }
    async function list(){
        const s=current,id=++generation;
        if(!s)return;
        try{
            const {devices}=await link(s,'devices');
            if(id!==generation||s!==current)return;
            write('deviceList',!devices?'Device management needs the updated database.':devices.length?'':'No devices paired.');
            for(const d of devices||[]){
                const box=add('deviceList','div','');box.className='row';
                const name=document.createElement('input');name.maxLength=40;name.value=d.label;name.setAttribute('aria-label','Device name');
                box.append(name);
                if(d.here)box.append('This device');
                for(const action of ['rename','forget']){
                    const b=document.createElement('button');box.append(b);
                    b.textContent=action==='rename'?'Save name':'Unpair';
                    b.onclick=async()=>{
                        if(action==='forget'&&!confirm('Unpair '+d.label+' and revoke control?'))return;
                        if(action==='rename'&&!name.value.trim()){name.focus();return;}
                        b.disabled=true;
                        try{
                            const res=await link(s,action,name.value,d.id);
                            if(current!==s)return;
                            if(!res.removed&&!res.renamed)throw Error();
                            if(res.removed&&d.here)localStorage.removeItem(key(s));
                            write('pairStatus',res.removed?'Device unpaired.':'Device renamed.');list();
                        }catch{if(current===s)write('pairStatus','Device update unconfirmed. Refresh the list.');}
                        finally{b.disabled=false;}
                    };
                }
            }
        }catch{if(current===s)write('deviceList','Device list unavailable.');}
    }
    $('listDevices').onclick=list;
    function services(result,run){
        write('serviceKeys','');
        if(!result.controls)return;
        for(const label of ['Boarding','Deboarding','Refuelling','Catering','Pushback']){
            const id=label.toLowerCase();
            const match=(result.options||[]).find(item=>new RegExp('\\b'+({pushback:'push ?back',refuelling:'refuel+ing',deboarding:'de-?boarding'}[id]||id)+'\\b','i').test(item.label)&&!(id==='boarding'&&/de-?boarding/i.test(item.label)));
            const b=add('serviceKeys','button',label);
            const status={'gsx-state-requested':'Requested','gsx-state-performed':'In progress','gsx-state-completed':'Complete','gsx-state-waiting':'Waiting'}[match?.state];
            if(status)b.append(' · '+status);
            b.disabled=!!status||result.shown&&!match?.choice;
            b.onclick=()=>{if(current&&!$('ground').hidden&&confirm('Request '+label.toLowerCase()+' from GSX?'))run('gsx_service',id);};
        }
    }
    const fields=['Clearance / readback','Taxi instructions','Departure clearance','ATIS','General notes'];
    for(const label of fields){
        const row=add('padFields','label',label),area=document.createElement('textarea');
        row.append(area);area.rows=3;area.maxLength=4000;
        area.oninput=()=>{data.notes[label]=area.value;save();};
    }
    function save(){
        if(!current||!storageKey)return;
        try{sessionStorage.setItem(storageKey,JSON.stringify(data));write('notesState','Saved in this tab for this flight.');}
        catch{write('notesState','Browser storage unavailable. Keep this page open.');}
    }
    function checks(){
        write('checks','');const type=$('checkType').value;
        if(type===''){write('checkStatus','Select the applicable aircraft.');return;}
        const counts=[];
        for(const [i,group] of checklists[type].entries()){
            const part=add('checks','details',''),header=document.createElement('summary');part.append(header);
            const boxes=[];
            const update=()=>{header.textContent=group.name+' · '+boxes.filter(b=>b.checked).length+' / '+boxes.length;
                write('checkStatus',counts.filter(b=>b.checked).length+' of '+counts.length+' items checked');};
            for(const [j,line] of group.items.entries()){
                const id=[type,i,j].join('/'),label=document.createElement('label'),box=document.createElement('input');
                box.type='checkbox';box.checked=!!data.done[id];boxes.push(box);counts.push(box);
                label.append(box,line);part.append(label);
                box.onchange=()=>{data.done[id]=box.checked;save();update();};
            }
            update();
        }
        const first=Array.from($('checks').children).find(n=>n.querySelector('input:not(:checked)'));
        if(first)first.open=true;
    }
    function sync(){
        const s=current;if(!s||!s.checked)return;
        const flight=s.live,plan=s.plan;
        if(s.liveError&&storageKey)return;
        const prefix='mc.pad.'+s.uid+'.';
        const k=prefix+(flight?.id||'plan.'+(plan?.filed_at||'pending'));
        if(k!==storageKey){
            const prev=storageKey,old=data;
            storageKey=k;manual=false;data={notes:{},done:{}};
            try{
                const existing=sessionStorage.getItem(k);
                if(existing)data=JSON.parse(existing);
                else if(flight&&prev.startsWith(prefix+'plan.')&&(!old.route||old.route===flight.departure+flight.arrival)){
                    data=old;save();sessionStorage.removeItem(prev);
                }
            }catch{}
            for(const [i,a] of [...$('padFields').querySelectorAll('textarea')].entries())a.value=data.notes[fields[i]]||'';
            $('checkType').value=data.type||'';manual=!!data.type;checks();
            write('notesState',flight?'Notes for '+flight.flight_number+' · this tab':'Pre-flight notes · this tab');
        }
        data.route=flight?flight.departure+flight.arrival:plan?plan.departure+plan.arrival:'';
        const ac=flight?.aircraft||s.release?.briefing?.Aircraft||plan?.aircraft||'';
        const type=/Fokker\s*100|F100|F-100/i.test(ac)?'1':/Airbus|A(?:31[89]|32[01]|19N|20N|21N|33\d|34\d)/i.test(ac)?'0':'';
        if(!manual&&type!==$('checkType').value){$('checkType').value=type;checks();}
    }
    $('checkType').onchange=()=>{manual=true;data.type=$('checkType').value;save();checks();};
    $('resetChecks').onclick=()=>{
        if(!$('checkType').value||!confirm('Clear ticks for the selected checklist?'))return;
        for(const id of Object.keys(data.done))if(id.startsWith($('checkType').value+'/'))delete data.done[id];save();checks();
    };
    $('notesButton').onclick=()=>{sync();if(storageKey)$('scratch').showModal();};
    $('closePad').onclick=()=>$('scratch').close();
    $('clearPad').onclick=()=>{
        if(!confirm('Clear all notes for this flight?'))return;
        data.notes={};for(const a of $('padFields').querySelectorAll('textarea'))a.value='';save();
    };
    function brief(row){
        const box=$('kBrief');box.hidden=!row;box.replaceChildren();if(!row)return;
        const b=row.briefing;
        const img=document.createElement('img');img.src=/executive/i.test(b.Purpose)?'executive-karlos.png':'dispatcher-karl.png';img.alt='';box.append(img);
        add('kBrief','small','Dispatcher Karlos · SimBrief release');
        add('kBrief','h2',b.Flight+' · '+b.Departure+' – '+b.Arrival);
        add('kBrief','p','Captain, I’ve got '+[b.Registration,b.Aircraft].filter(Boolean).join(' · ')+' for you. '+[b.Block&&'Planned block '+b.Block,b.Cruise&&'Cruise '+b.Cruise,b.NotamAlternate&&'Alternate '+b.NotamAlternate].filter(Boolean).join(' · '));
        if(b.Route)add('kBrief','p','Route · '+b.Route);
        if(b.FuelPlan)add('kBrief','p',b.FuelPlan.split('\n').filter(l=>/block|trip|reserve|alternate/i.test(l)).join(' · '));
        const metar=b.Weather?.find(w=>w.Icao===b.Arrival)?.Metar;
        if(metar)add('kBrief','p','Arrival at release · '+metar);
        add('kBrief','p',(b.Notams?.length?b.Notams.length+' notices in the release. ':'')+'Check current weather and notices before departure. '+(Number.parseInt(b.Block)>=4?'Plenty of time for a second coffee on this one.':'I’ll keep an eye on the arrival board.'));
    }
    function mode(company){
        $('airForm').hidden=true;$('flightKey').setAttribute('aria-pressed','false');
        $('mgmtForm').hidden=!company;$('wxPanel').hidden=company;
        $('managementButton').setAttribute('aria-pressed',String(company));
        $('wxKey').setAttribute('aria-pressed',String(!company));
    }
    $('managementButton').onclick=()=>mode(true);
    $('wxKey').onclick=()=>mode(false);
    $('mgmtText').oninput=()=>{write('dlCount',$('mgmtText').value.length+' / 800');write('delivery','');};
    $('mgmtForm').onsubmit=async e=>{
        e.preventDefault();const s=current,body=$('mgmtText').value.trim(),button=$('mgmtForm').querySelector('button');
        if(!s||!body||button.disabled||!confirm('Send this company ACARS message to management on Discord?'))return;
        button.disabled=true;$('mgmtText').readOnly=true;write('delivery','Transmitting…');
        try{
            const r=await (await api('/functions/v1/connect-telex',s.token,{message:body})).json();
            if(current!==s)return;if(!r.delivered)throw Error();
            s.messages=[{kind:'management',seq:s.seq=(s.seq||0)+1,text:body,time:Date.now()},...(s.messages||[])].slice(0,20);s.sent=true;mailbox(s);
            write('dlCount','0 / 800');write('delivery','Delivered to management.');$('mgmtText').value='';
        }catch(e){if(s===current)write('delivery',e.message==='429'?'Wait a minute before sending another message.':'Delivery unconfirmed. Your draft is still here.');}
        finally{button.disabled=false;$('mgmtText').readOnly=false;}
    };
    function clear(){
        generation++;storageKey='';data={};manual=false;
        $('scratch').close();mode(false);write('dlCount','0 / 800');write('dlFlight','');write('dlUnread','');
        for(const a of document.querySelectorAll('#padFields textarea,#mgmtText,#squawk,#deviceName'))a.value='';
        for(const id of ['deviceList','checks','checkStatus','delivery','notesState'])write(id,'');
        $('checkType').value='';
    }
    return {sync,list,resume,pair,brief,services,clear,enter(page){if(page==='devices')list();if(page==='library')sync();}};
})();

