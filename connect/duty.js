'use strict';
const duty = (() => {
    const london = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/London',dateStyle:'short',timeStyle:'short'});
    const local = date => london.format(date).replace(',','');
    const dateLabel = new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',weekday:'long',day:'numeric',month:'long'});
    $('dBack').firstElementChild.onclick=()=>view('tools');
    $('dHome').onclick=()=>view('home');
    $('dPad').onclick=()=>$('notesButton').click();
    function reset(){
        for(const id of ['dToday','dNext','dCount','dFlown','dAction','dState'])write(id,'');
        $('dGo').onclick=null;
    }
    function row(parent,l,label){
        const line=add(parent,'div','');
        line.className='sector';
        for(const value of [label+l.Time,l.Departure+' → '+l.Arrival,[l.Flight,l.Registration||l.Reg,l.AircraftType].filter(Boolean).join(' · '),l.Status]){
            const span=document.createElement('span');
            span.textContent=value||'—';
            line.append(span);
        }
    }
    function countdown(l){
        const utc=Date.parse(l.Day+'T'+l.Time+'Z');
        const matches=[utc,utc-3600000].filter(t=>Number.isFinite(t)&&local(t)===when(l));
        if(matches.length!==1)return l.Time+' UK';
        const minutes=Math.ceil((matches[0]-Date.now())/60000);
        return minutes<=0?'Due now':(minutes>=60?Math.floor(minutes/60)+'h ':'')+minutes%60+'m to departure';
    }
    function render(s,fresh,plan,uk){
        reset();
        const legs=s.legs||[], day=uk.slice(0,10);
        const today=legs.filter(l=>l.Day===day);
        const flown=legs.filter(l=>l.Status==='Flown');
        const live=fresh?s.live:null;
        const candidates=today.filter(l=>l.Status!=='Flown'&&live&&l.Departure===live.departure&&l.Arrival===live.arrival&&(!l.Flight||l.Flight===live.flight_number));
        const active=candidates.length===1?candidates[0]:null;
        const next=legs.find(l=>l!==active&&l.Status!=='Flown'&&when(l)>=uk);
        const issue=s.rosterIssue||(!s.loaded?'Checking roster…':'');
        write('dDate',dateLabel.format(Date.now())+' · UK time');
        write('dCount',issue?'':today.filter(l=>l.Status==='Flown').length+' of '+today.length+' flown · UK time');
        for(const l of today)row('dToday',l===active?{...l,Status:'Tracking'}:l,'');
        if(!today.length)write('dToday',issue||'No sectors scheduled for today.');
        if(next)row('dNext',next,'Next · '+(next.Day===day?countdown(next)+' · ':next.Day+' '));
        $('dNext').hidden=!next;
        for(const l of flown.slice().reverse())row('dFlown',l,l.Day+' ');
        if(!flown.length)write('dFlown',issue||'No flown sectors in the synced roster.');
        function prompt(state,text,label,target,tab){
            write('dState',state);write('dAction',text);write('dGo',label);
            $('dGo').onclick=()=>{if(target==='refresh')return refresh(true);view(target);if(tab)$(tab).click();};
        }
        if(s.liveError||s.live&&!fresh)return prompt('Connection','Check the ACARS signal before continuing.','Refresh','refresh');
        if(live){
            const phase=live.flight_phase;
            if(['DESCENT','APPROACH','GO-AROUND'].includes(phase))return prompt('Inbound','Review your arrival at '+live.arrival,'Arrival briefing','flight','arrivalTab');
            if(['LANDED','TAXI IN','PARKED'].includes(phase))return prompt('On arrival','Complete your flight report in BMAcars.','Flight times','flight','progressTab');
            if(phase==='PREFLIGHT')return prompt('Preflight','Review the dispatch release.','Dispatch','briefing');
            return prompt('Tracking · '+phase,'Follow '+live.flight_number+' to '+live.arrival,'Progress & fuel','flight','progressTab');
        }
        if(s.release)return prompt(s.release.accepted_at?'Reviewed in Connect':'Company briefing ready',s.release.briefing.Flight+' · '+s.release.briefing.Departure+' → '+s.release.briefing.Arrival,'Dispatch','briefing');
        if(plan)return prompt('Last filed plan','Check the route and aircraft before departure.','Dispatch','briefing');
        if(next)return prompt('Next sector · '+next.Departure+' → '+next.Arrival,next.Day===day?countdown(next):next.Day+' at '+next.Time+' UK','My roster','roster');
        if(today.length&&today.every(l=>l.Status==='Flown'))return prompt('Duty complete','All scheduled sectors flown today.','Logbook','logbook');
        prompt('My roster',issue||'No upcoming sectors. Plan your next flight in BMAcars.','View roster','roster');
    }
    return {render,reset};
})();
const icons={
    crew:'M15 21v-2a6 6 0 0 0-12 0v2M13 7a4 4 0 1 1-8 0a4 4 0 1 1 8 0M17 4q6 3 0 6M18 14q4 1 4 7',
    logbook:'M12 6Q7 3 2 5v15q5-2 10 1q5-3 10-1V5q-5-2-10 1v15',
    tools:'M3 6h5m4 0h9M3 17h10m4 0h4M12 6a2 2 0 1 1-4 0a2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0a2 2 0 1 1 4 0'
};
for(const [page,path] of Object.entries(icons)){
    document.querySelector('nav [data-page='+page+']').insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>');
}
const smallScreen=matchMedia('(max-width:740px)');
function positionNotes(){
    if(smallScreen.matches)document.querySelector('nav').append($('notesButton'));
    else $('refresh').before($('notesButton'));
}
smallScreen.addListener(positionNotes);
positionNotes();
function consolidateActions(){
    const primary=$('dGo').textContent.toLowerCase();
    const labels=new Set([primary]);
    for(const b of [...$('deckActions').children,$('dispatchGo')]){
        const label=b.textContent.replace(/ →$/,'').toLowerCase();
        b.hidden=labels.has(label)||(primary==='dispatch'&&label==='briefing')||(primary==='my roster'&&label==='roster');
        labels.add(label);
    }
}
for(const el of [$('deckActions'),$('dispatchGo'),$('dGo')])
    new MutationObserver(consolidateActions).observe(el,{childList:true,subtree:true});

