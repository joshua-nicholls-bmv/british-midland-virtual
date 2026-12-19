'use strict';
const datalink=(()=>{
    const panel=$('telex');

    const compose=on=>{
        panel.classList.toggle('writing',on);
        $('newMessage').textContent=on?'Message log':'+ New message';
        $('newMessage').setAttribute('aria-expanded',String(on));
    };
    $('newMessage').onclick=()=>compose(!panel.classList.contains('writing'));
    $('msgType').onchange=()=>{
        const input=$('mgmtText');
        const b=current?.release?.briefing;
        const flight=current?.live?.flight_number||b?.Flight||current?.plan?.flight_number;
        const prefix=[flight,...(current?.airports||[]).filter(Boolean)].filter(Boolean).join(' ');
        const templates={
            delay:'DELAY REPORT\nNEW OFF-BLOCK TIME (UTC)  \nREASON  ',
            divert:'DIVERSION REPORT\nDIVERTING TO  \nREASON  \nETA (UTC)  ',
            support:'ASSISTANCE REQUEST\nDETAILS  '
        };
        const value=templates[$('msgType').value];
        $('msgType').value='';
        if(!value)return;
        if(input.value.trim()&&!confirm('Replace your current draft with a report template?'))return;
        input.value=(prefix?prefix+'\n':'')+value;
        input.dispatchEvent(new Event('input'));
        input.focus();
    };
    matchMedia('(max-width:990px)').addListener(()=>compose(false));
    function update(s){
        const r=s.release;
        $('releaseMsg').hidden=!!s.sent||!r;
        write('releaseMsg',r&&!s.sent?'DISPATCH  /  '+timeLabel(Date.parse(r.issued_at))+'\n'+r.briefing.Flight+' · '+r.briefing.Departure+' → '+r.briefing.Arrival+'   /   Open briefing →':'');
        $('opsMsg').hidden=!!s.sent||!s.noticeText;
        write('opsMsg',s.sent?'':s.noticeText||'');
    }
    $('releaseMsg').onclick=()=>view('briefing');
    function clear(){
        compose(false);
        update({});
        $('msgType').value='';
    }
    return {compose,update,clear};
})();

