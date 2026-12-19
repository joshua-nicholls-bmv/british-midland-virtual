'use strict';
const flightMail=(()=>{
    let identity='',target='',serial=0,polled=0,busy=false,signature='';
    const active=()=>{
        const l=current?.live;
        return l&&/^BMA/i.test(l.flight_number)&&Math.abs(Date.now()-Date.parse(l.last_heartbeat))<120000?l:null;
    };
    function clear(){
        identity=target=signature='';serial++;busy=false;polled=0;
        $('mailAlert').hidden=true;$('airText').value='';$('airText').readOnly=false;
        for(const id of ['mailAlert','airTo','airFrom','airStatus'])write(id,'');
    }
    function directory(){
        if(!current)return;
        const me=active(),rows=radar.traffic(),select=$('airTo');
        write('airFrom',me?'FROM / '+me.flight_number:'Start tracking a BMA flight to send messages.');
        const available=rows.some(p=>p.id===target);
        const items=[new Option(rows.length?'Select a live flight':'No other live BMA flights',''),...rows.map(p=>new Option(p.label,p.id))];
        if(target&&!available)items.push(new Option('Flight no longer available',target));
        select.replaceChildren(...items);select.value=target;
        $('airSend').disabled=!me||busy||!available;
    }
    async function exchange(payload={}){
        const s=current,flight=active(),writeOp=payload.p_ack||payload.p_to;
        if(!flight||flight.id!==identity||busy)return;
        const ticket=++serial;polled=Date.now();
        if(writeOp)busy=true;
        $('airText').readOnly=busy;$('airTo').disabled=busy;directory();
        try{
            const r=await (await api('/rest/v1/rpc/mc_flight_mail',s.token,{p_flight:flight.id,...payload})).json();
            if(ticket!==serial||s!==current||active()?.id!==flight.id)return;
            if(r.state!=='ok'){
                write('airStatus',({slow:'Wait five seconds between messages.',unavailable:'That flight is no longer active.',offline:'Waiting for live BMA tracking.'})[r.state]||'Message unavailable. Refresh the flight list.');
                return;
            }
            if(payload.p_to){datalink.compose(false);s.sent=true;$('airText').value='';write('airStatus','Sent · awaiting acknowledgement.');}
            const hash=JSON.stringify(r.messages);
            if(hash===signature&&!writeOp)return;
            signature=hash;
            s.airMail=r.messages.map(m=>({...m,kind:'air',time:Date.parse(m.sent),out:m.sender===flight.id}));
            const unread=s.airMail.filter(m=>!m.out&&!m.acknowledged);
            $('mailAlert').hidden=!unread.length;
            write('mailAlert',unread.length?'TELEX · '+unread.length+' unread · From '+unread[0].sender_label:'');
            mailbox(s);
        }catch{
            if(ticket!==serial)return;
            write('airStatus',writeOp?'Delivery unconfirmed. Check the message log before retrying.':'Flight messaging unavailable. Check the database setup.');
            if(payload.p_ack)mailbox(s);
        }finally{
            if(ticket===serial){busy=false;$('airText').readOnly=false;$('airTo').disabled=false;directory();}
        }
    }
    function sync(){
        const s=current;if(!s||document.hidden)return;
        const id=active()?.id||'';
        if(id!==identity){
            clear();identity=id;s.airMail=[];mailbox(s);
        }
        if(!$('telex').hidden&&!$('airForm').hidden){radar.refreshFlights(true);directory();}
        if(id&&Date.now()-polled>=15000)exchange();
    }
    function compose(id){
        if(busy)return;
        if(target!==id&&$('airText').value.trim()&&!confirm('Discard the current draft and change recipient?'))return;
        if(target!==id)$('airText').value='';
        view('telex');datalink.compose(true);target=id;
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
        addLine('button',m.out?'Write again':'Reply').onclick=()=>compose(m.out?m.recipient:m.sender);
    }
    $('flightKey').onclick=()=>compose(target);
    $('airTo').onchange=()=>{target=$('airTo').value;write('airStatus','');directory();};
    $('airForm').onsubmit=e=>{
        e.preventDefault();const message=$('airText').value.trim(),p=radar.traffic().find(a=>a.id===target);
        if(p&&message&&active()&&confirm('Send flight TELEX to '+p.label+'?'))exchange({p_to:target,p_body:message});
    };
    $('mailAlert').onclick=()=>{current.sent=false;view('telex');$('mail').scrollIntoView({block:'center'});};
    setInterval(sync,15000);document.addEventListener('visibilitychange',sync);
    return {clear,sync,directory,compose,card};
})();
