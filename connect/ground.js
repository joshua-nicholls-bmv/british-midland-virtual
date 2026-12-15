'use strict';
const groundPanel=(()=>{
    let timer,active='',request=0,queued=null,menuKey='',canOpen=true,followUntil=0;
    const states={'gsx-state-requested':'Requested','gsx-state-performed':'In progress','gsx-state-completed':'Complete','gsx-state-waiting':'Waiting'};
    const visible=()=>current&&!document.hidden&&!$('ground').hidden;
    const notice=text=>write('groundNotice',text);
    function clearMenu(){
        menuKey='';
        write('groundMenu','');
    }
    function reset(){
        clearTimeout(timer);
        request++;
        active='';
        queued=null;
        canOpen=true;
        followUntil=0;
        clearMenu();
        $('groundRefresh').disabled=false;
        for(const key of ['groundTitle','groundInfo','groundNotice','groundTime'])write(key,'');
    }
    function schedule(ms){
        clearTimeout(timer);
        timer=setTimeout(()=>{if(visible())run();},ms);
    }
    const available=item=>item.choice&&!states[item.state];
    function select(item){
        if(!visible()||queued||!available(item))return;
        if(active==='gsx_read'){
            queued=item;
            notice('Checking '+item.label+'…');
        }else if(!active)run('gsx_pick',item.choice,item.label);
    }
    function render(result){
        arrivalDesk.ground(result);
        write('groundTime','Updated '+new Date().toISOString().slice(11,19)+' UTC');
        write('groundTitle',result.title||'GSX Pro');
        write('groundInfo',[...new Set([result.header,result.subtitle,result.status].filter(t=>t&&t!==result.title))].join(' · '));
        const options=result.shown?result.options||[]:[];
        const key=JSON.stringify([result.controls,options]);
        if(menuKey===key)return;
        clearMenu();
        menuKey=key;
        for(const item of options){
            const button=add('groundMenu','button','');
            button.disabled=!result.controls||!available(item);
            const label=document.createElement('strong');
            label.textContent=item.label;
            const status=document.createElement('span');
            status.textContent=states[item.state]||(!button.disabled?'Select ›':result.controls?'Unavailable':'View only');
            if(states[item.state])status.className=item.state;
            button.append(label,status);
            button.onclick=()=>select(item);
        }
    }
    async function run(action='gsx_read',value='',label=''){
        if(active||!visible())return;
        clearTimeout(timer);
        const s=current,id=++request;
        const valid=()=>current===s&&id===request&&visible();
        active=action;
        $('groundRefresh').disabled=true;
        if(action==='gsx_pick'){
            for(const button of $('groundMenu').children)button.disabled=true;
            menuKey='';
            notice('Sending '+label+'…');
            canOpen=false;
        }else if(!menuKey)notice('Reading GSX…');
        let next;
        try{
            let result=JSON.parse(await desktop(s,action,value));
            if(!valid())return;
            // A closed menu gets one open attempt per visit or selection.
            if(result.shown===false&&result.controls&&canOpen&&!queued&&!result.message){
                clearMenu();
                canOpen=false;
                active='gsx_open';
                notice('Loading available services…');
                result=JSON.parse(await desktop(s,'gsx_open'));
                if(!valid())return;
            }
            if(result.message){
                clearMenu();
                const sent=result.message.startsWith('Sent to GSX');
                if(sent&&action==='gsx_pick'){
                    followUntil=Date.now()+15000;
                    canOpen=true;
                }
                notice(sent&&label?label+' sent. Checking GSX…':result.message);
                schedule(sent?650:6000);
                return;
            }
            render(result);
            if(queued){
                const pick=queued;
                if(result.shown&&result.controls&&result.options?.some(i=>available(i)&&i.choice===pick.choice&&i.label===pick.label)){
                    next=()=>select(pick);
                    return;
                }
                notice('Menu changed. Select again from the current options.');
            }else if(!result.controls)notice('View only. Allow requests in ACARS and stop on the ground with MSFS connected.');
            else if(!result.shown)notice('GSX menu closed. Tap Refresh GSX to reopen.');
            else if(!result.options?.length)notice('Waiting for GSX options…');
            else notice(result.more?'Additional options are available in the simulator.':'Tap an option to send it directly to GSX.');
            schedule(Date.now()<followUntil?1200:4500);
        }catch(e){
            if(!valid())return;
            clearMenu();
            notice(active==='gsx_read'?'No current GSX data. Check Devices, desktop pairing and GSX settings.':'Delivery unconfirmed. Check service status before trying again.');
            write('groundTime','');write('groundInfo','');write('groundTitle','GSX Pro');
            schedule(8000);
        }finally{
            if(id===request){
                active='';
                queued=null;
                $('groundRefresh').disabled=false;
                if(valid()&&next)next();
            }
        }
    }
    $('groundRefresh').onclick=()=>{canOpen=true;run();};
    $('groundPair').onclick=()=>view('devices');
    $('groundShortcut').onclick=()=>view('ground');
    document.addEventListener('visibilitychange',()=>{if(visible())run();else reset();});
    return {reset,run};
})();
