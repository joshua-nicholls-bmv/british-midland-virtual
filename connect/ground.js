'use strict';
const groundPanel=(()=>{
    let timer,active=false,request=0;
    const states={'gsx-state-requested':'Requested','gsx-state-performed':'In progress','gsx-state-completed':'Complete','gsx-state-waiting':'Waiting'};
    const visible=()=>current&&!document.hidden&&!$('ground').hidden;
    function reset(){
        clearTimeout(timer);
        request++;
        active=false;
        write('serviceKeys','');$('groundRefresh').disabled=false;
        $('groundOpen').hidden=true;
        for(const key of ['groundTitle','groundInfo','groundMenu','groundNotice','groundTime'])write(key,'');
    }
    function schedule(ms){
        clearTimeout(timer);
        timer=setTimeout(()=>{if(visible())run();},ms);
    }
    function render(result){
        arrivalDesk.ground(result);
        hub.services(result,run);
        write('groundTime','Updated '+new Date().toISOString().slice(11,19)+' UTC');
        write('groundTitle',result.title||'GSX Pro');
        write('groundInfo',result.status||'');
        $('groundOpen').hidden=result.shown||!result.controls;
        write('groundMenu','');
        if(result.message){
            write('groundNotice',result.message);
            if(result.message.startsWith('Sent to GSX'))schedule(1400);
            return;
        }
        const hint=!result.controls?'View only. Enable service requests in ACARS, connect MSFS and stop on the ground.':
            !result.shown?'Open the GSX menu to see available services.':'Select a service and confirm to send it to GSX.';
        write('groundNotice',hint+(result.more?' Use the simulator for the remaining options.':''));
        for(const item of result.options||[]){
            const button=add('groundMenu','button','');
            button.disabled=!item.choice;
            const label=document.createElement('strong');
            label.textContent=item.label;
            const status=document.createElement('span');
            status.textContent=states[item.state]||(item.choice?'Select ›':result.controls?'Unavailable':'View only');
            if(states[item.state])status.className=item.state;
            button.append(label,status);
            button.onclick=()=>{
                if(!active&&visible()&&item.choice&&confirm('Send to GSX?\n\n'+item.label+'\n\nCheck that your aircraft has not already requested this service.'))
                    run('gsx_pick',item.choice);
            };
        }
        schedule(12000);
    }
    async function run(action='gsx_read',value=''){
        if(active||!visible())return;
        clearTimeout(timer);
        const s=current,id=++request;
        active=true;
        write('serviceKeys','');$('groundRefresh').disabled=$('groundOpen').disabled=true;
        for(const b of $('groundMenu').children)b.disabled=true;
        write('groundNotice',action==='gsx_read'?'Reading GSX…':'Sending request…');
        try{
            const result=JSON.parse(await desktop(s,action,value));
            if(current===s&&id===request&&visible())render(result);
        }catch(e){
            if(current!==s||id!==request)return;
            write('groundMenu','');
            $('groundOpen').hidden=true;
            write('groundNotice',action==='gsx_read'?'No current GSX data. Check Devices, desktop pairing and GSX settings, then refresh.':'Delivery not confirmed. Check GSX in the simulator before trying again.');
            write('groundTime','');write('groundInfo','');
        }finally{
            if(id===request){
                active=false;
                $('groundRefresh').disabled=$('groundOpen').disabled=false;
            }
        }
    }
    $('groundRefresh').onclick=()=>run();
    $('groundOpen').onclick=()=>run('gsx_open');
    $('groundPair').onclick=()=>view('devices');
    $('groundShortcut').onclick=()=>view('ground');
    document.addEventListener('visibilitychange',()=>{if(visible())run();else reset();});
    return {reset,run};
})();
