'use strict';
const groundPanel=(()=>{
    let timer,active='',request=0,queued=null,menuKey='',followUntil=0;
    let paused=false,retryAfter=0,attempts=0;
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
        paused=false;
        attempts=retryAfter=0;
        $('returnGsx').hidden=true;
        $('groundRefresh').hidden=false;
        $('returnGsx').textContent='Return control to simulator';
        active='';
        queued=null;
        $('openInSim').hidden=true;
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
    function hold(){
        menuKey='';
        for(const b of $('groundMenu').children)b.disabled=true;
        write('groundTime',$('groundMenu').children.length?'Last menu · waiting for live options':'Waiting for GSX');
    }
    function render(result){
        $('openInSim').hidden=result.remoteCapable||result.shown!==false||!result.controls;
        if(!result.shown||!result.options?.length){
            hold();
            if(result.status)write('groundInfo',result.status);
            return;
        }
        attempts=retryAfter=0;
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
        if(active||!visible()||(paused&&value!=='release'))return;
        clearTimeout(timer);
        const s=current,id=++request;
        const valid=()=>current===s&&id===request&&visible();
        let next;
        active=action;
        $('returnGsx').disabled=true;
        if(action==='gsx_pick')retryAfter=Date.now()+8500;
        $('groundRefresh').disabled=true;
        if(action!=='gsx_read'){
            hold();
            $('openInSim').hidden=true;
            notice(value==='release'?'Returning control…':value==='remote-v1'?'Loading remote menu…':action==='gsx_open'?'Opening GSX in simulator…':'Sending '+label+'…');
            followUntil=Date.now()+18000;
        }else if(!$('groundMenu').children.length)notice('Reading GSX…');
        try{
            const result=JSON.parse(await desktop(s,action,action==='gsx_read'?'remote-v1':value));
            if(!valid())return;
            if(paused){
                clearMenu();
                notice(result.message||'Remote menu paused.');
                return;
            }
            if(result.remoteCapable&&result.controls){
                $('returnGsx').hidden=false;
                if(action==='gsx_read'&&!queued&&result.shown===false&&Date.now()>=retryAfter&&attempts<2){
                    attempts++;
                    retryAfter=Date.now()+10000;
                    next=()=>run('gsx_open','remote-v1');
                    return;
                }
            }
            if(!valid())return;
            if(result.message){
                hold();
                $('openInSim').hidden=true;
                const sent=result.message.startsWith('Sent to GSX');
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
            else if(!result.shown)notice(result.remoteCapable?(attempts>=2?'No remote menu yet. Tap Refresh GSX to retry.':'Waiting for GSX to supply the next choices…'):'GSX menu closed. Listening for new options automatically.');
            else if(!result.options?.length)notice('Waiting for GSX options…');
            else notice(result.more?'Additional options are available in the simulator.':'Tap an option to send it directly to GSX.');
            schedule(Date.now()<followUntil?1200:4500);
        }catch(e){
            if(!valid())return;
            hold();
            $('openInSim').hidden=true;
            notice(active==='gsx_read'?'No current GSX data. Check Devices, desktop pairing and GSX settings.':'Delivery unconfirmed. Check service status before trying again.');

            if(!paused)schedule(8000);
        }finally{
            if(id===request){
                $('returnGsx').disabled=false;
                active='';
                queued=null;
                $('groundRefresh').disabled=false;
                if(valid()&&next)next();
            }
        }
    }
    $('groundRefresh').onclick=()=>{
        if(paused)return;
        attempts=0;
        run();
    };
    $('returnGsx').onclick=()=>{
        if(active)return;
        paused=!paused;
        $('groundRefresh').hidden=paused;
        $('returnGsx').textContent=paused?'Resume remote menu':'Return control to simulator';
        attempts=retryAfter=0;
        if(paused)run('gsx_open','release');else run();
    };
    $('openInSim').onclick=()=>run('gsx_open');
    $('groundPair').onclick=()=>view('devices');
    $('groundShortcut').onclick=()=>view('ground');
    document.addEventListener('visibilitychange',()=>{if(visible())run();else reset();});
    return {reset,run};
})();

