'use strict';
const flightMail=(()=>{
    let identity='',target='',serial=0,polled=0,busy=false,signature='';
    const tracked=()=>{
        const l=current?.live;
        return l&&/^BMA/i.test(l.flight_number)&&Math.abs(Date.now()-Date.parse(l.last_heartbeat))<120000?l:null;
    };
    const active=()=>tracked()||current?.desk;
    function recipients(){
        const rows=[...radar.traffic()];
        for(const m of current?.airMail||[]){
            if(!m.out&&m.sender_label?.startsWith('BMA MANAGEMENT / ')&&!rows.some(p=>p.id===m.sender))
                rows.push({id:m.sender,label:m.sender_label});
        }
        return rows;
    }
    async function checkDesk(s){
        if(s.deskPending||Date.now()-(s.deskCheck||0)<60000)return;
        s.deskPending=true;s.deskCheck=Date.now();
        try{
            const data=await (await api('/rest/v1/rpc/mc_flight_mail',s.token,{p_flight:null})).json();
            if(current!==s||tracked())return;
            if(data.state==='ok'&&data.mailbox){
                s.desk={id:data.mailbox,flight_number:'BMA MANAGEMENT / '+s.pilot,management:true};
                sync(data);
            }
        }catch{if(s===current)s.deskCheck=Date.now()-45000;}
        finally{ s.deskPending=false;if(current===s)directory(); }
    }
    function clear(){
        identity=target=signature='';serial++;busy=false;polled=0;
        $('mailAlert').hidden=true;$('airText').value='';$('airText').readOnly=false;
        for(const id of ['mailAlert','airTo','airFrom','airStatus'])write(id,'');
    }
    function directory(){
        if(!current)return;
        const me=active(),rows=recipients(),select=$('airTo');
        write('airFrom',me?'FROM / '+me.flight_number:current.deskPending?'Checking management access…':'Start tracking a BMA flight to send messages.');
        const available=rows.some(p=>p.id===target);
        const items=[new Option(rows.length?'Select a live flight':'No other live BMA flights',''),...rows.map(p=>new Option(p.label,p.id))];
        if(target&&!available)items.push(new Option('Flight no longer available',target));
        select.replaceChildren(...items);select.value=target;
        $('airSend').disabled=!me||busy||!available;
    }
    async function exchange(payload={},initial=null,quick=null){
        const s=current,flight=active(),writeOp=payload.p_ack||payload.p_to;
        if(!flight||flight.id!==identity||busy)return;
        const ticket=++serial;polled=Date.now();
        if(writeOp)busy=true;
        $('airText').readOnly=busy;$('airTo').disabled=busy;directory();
        try{
            let r=initial||await (await api('/rest/v1/rpc/mc_flight_mail',s.token,{p_flight:flight.management?null:flight.id,...payload})).json();
            if(ticket!==serial||s!==current||active()?.id!==flight.id)return;
            if(flight.management&&(r.state==='offline'||r.mailbox&&r.mailbox!==flight.id)){
                s.desk=null;s.deskCheck=Date.now();sync();directory();return;
            }
            if(r.state!=='ok'){
                if(quick)quick.textContent=r.state==='slow'?'Wait five seconds before replying.':'Reply unavailable.';
                write('airStatus',({slow:'Wait five seconds between messages.',unavailable:'That flight is no longer active.',offline:'Waiting for live BMA tracking.'})[r.state]||'Message unavailable. Refresh the flight list.');
                return;
            }
            if(quick){
                s.quickReplies??=new Map();s.quickReplies.set(quick.dataset.id,payload.p_body);
                if(!quick.dataset.read){
                    try{
                        const ack=await (await api('/rest/v1/rpc/mc_flight_mail',s.token,{p_flight:flight.management?null:flight.id,p_ack:quick.dataset.id})).json();
                        if(ack.state==='ok')r=ack;
                    }catch{}
                    if(ticket!==serial||s!==current||active()?.id!==flight.id)return;
                }
            }else if(payload.p_to){datalink.compose(false);s.sent=true;$('airText').value='';write('airStatus','Sent · awaiting acknowledgement.');}
            const hash=JSON.stringify(r.messages);
            if(hash===signature&&!writeOp)return;
            signature=hash;
            s.airMail=r.messages.map(m=>({...m,kind:'air',time:Date.parse(m.sent),out:m.sender===flight.id}));
            crewAlerts.notify(s,'airSoundIds',s.airMail);const unread=s.airMail.filter(m=>!m.out&&!m.acknowledged);
            $('mailAlert').hidden=!unread.length;
            write('mailAlert',unread.length?'TELEX · '+unread.length+' unread · From '+unread[0].sender_label:'');
            mailbox(s);
        }catch{
            if(ticket!==serial)return;
            if(quick)quick.textContent='Delivery unconfirmed. Check Sent.';
            write('airStatus',writeOp?'Delivery unconfirmed. Check the message log before retrying.':'Flight messaging unavailable. Check the database setup.');
            if(payload.p_ack)mailbox(s);
        }finally{
            if(ticket===serial){busy=false;$('airText').readOnly=false;$('airTo').disabled=false;directory();}
        }
    }
    function sync(initial=null){
        const s=current;if(!s||document.hidden)return;
        if(tracked()) {s.desk=null;s.deskCheck=0;}
        else if(!s.desk&&s.checked)checkDesk(s);
        const id=active()?.id||'';
        if(id!==identity){
            clear();identity=id;s.airMail=[];mailbox(s);
        }
        if(!$('telex').hidden&&!$('airForm').hidden){radar.refreshFlights(true);directory();}
        if(id&&Date.now()-polled>=15000)exchange({},initial?.mailbox?initial:null);
    }
    function compose(id){
        if(busy)return;
        if(target!==id&&$('airText').value.trim()&&!confirm('Discard the current draft and change recipient?'))return;
        if(target!==id)$('airText').value='';
        crewMail.close();view('telex');datalink.compose(true);target=id;
        for(const key of ['wxKey','managementButton','flightKey'])$(key).setAttribute('aria-pressed',String(key==='flightKey'));
        $('wxPanel').hidden=$('mgmtForm').hidden=true;$('airForm').hidden=false;
        write('airStatus','');radar.refreshFlights(true);directory();
    }
    function card(node,m){
        const addLine=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;node.append(el);return el;};
        addLine('div',(m.out?'TO '+m.recipient_label:'FROM '+m.sender_label)+' · '+timeLabel(m.time)).className='dlLine';
        addLine('p',m.body);
        addLine('small',m.acknowledged?'Acknowledged · '+timeLabel(Date.parse(m.acknowledged)):m.out?'Awaiting acknowledgement':'Unread');
        if(!m.out&&!m.acknowledged)addLine('button','Acknowledge').onclick=()=>exchange({p_ack:m.id});
        if(!m.out){
            const previous=current.quickReplies?.get(String(m.id));const status=addLine('small',previous?'Sent · '+previous:'');
            status.dataset.id=m.id;
            if(m.acknowledged)status.dataset.read='1';
            for(const text of (m.sender_label.startsWith('BMA MANAGEMENT /')?['WILCO','UNABLE','STANDBY']:['ROGER','STANDBY'])){
                const btn=addLine('button',text);
                btn.disabled=text===previous;btn.title='Send '+text+' to '+m.sender_label;
                btn.onclick=()=>{if(!busy){status.textContent='Sending…';exchange({p_to:m.sender,p_body:text},null,status);}};
            }
        }
        addLine('button',m.out?'Write again':'Reply').onclick=()=>compose(m.out?m.recipient:m.sender);
    }
    $('flightKey').onclick=()=>compose(target);
    $('airTo').onchange=()=>{target=$('airTo').value;write('airStatus','');directory();};
    $('airForm').onsubmit=e=>{
        e.preventDefault();const message=$('airText').value.trim(),p=recipients().find(a=>a.id===target);
        if(p&&message&&active()&&confirm('Send TELEX to '+p.label+'?'))exchange({p_to:target,p_body:message});
    };
    $('mailAlert').onclick=()=>{current.sent=false;view('telex');$('mail').scrollIntoView({block:'center'});};
    setInterval(sync,15000);document.addEventListener('visibilitychange',sync);
    return {clear,sync,directory,compose,card,available:()=>!!active()};
})();
