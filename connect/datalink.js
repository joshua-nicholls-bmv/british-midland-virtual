'use strict';
const datalink=(()=>{
    const panel=$('telex');

    const compose=on=>{
        panel.classList.toggle('writing',on);
        $('newMessage').textContent=on?'Message log':'+ New message';
        $('newMessage').setAttribute('aria-expanded',String(on));
    };
    $('newMessage').onclick=()=>compose(!panel.classList.contains('writing'));
    let selected='';
    const drafts=new Map();
    function resetDrafts(){
        drafts.clear();selected='';$('msgType').value='';$('msgType').disabled=false;
    }
    $('msgType').onchange=()=>{
        const next=$('msgType').value;
        drafts.set(selected,$('mgmtText').value);
        selected=next;
        const input=$('mgmtText');
        const b=current?.release?.briefing;
        const flight=current?.live?.flight_number||b?.Flight||current?.plan?.flight_number;
        const prefix=[flight,...(current?.airports||[]).filter(Boolean)].filter(Boolean).join(' ');
        const templates={
            delay:'DELAY REPORT\nNEW OFF-BLOCK TIME (UTC)  \nREASON  ',
            divert:'DIVERSION REPORT\nDIVERTING TO  \nREASON  \nETA (UTC)  ',
            support:'ASSISTANCE REQUEST\nDETAILS  '
        };
        input.value=drafts.get(next)??(next?(prefix?prefix+'\n':'')+templates[next]:'');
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
        resetDrafts();compose(false);
        update({});
        $('msgType').value='';
    }
    return {compose,update,clear,sent(){drafts.delete(selected);selected='';$('msgType').value='';$('mgmtText').value=drafts.get('')||'';write('dlCount',$('mgmtText').value.length+' / 800');}};
})();

