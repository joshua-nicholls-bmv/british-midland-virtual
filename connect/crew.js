'use strict';
const crewRoom=(()=>{
    const state=new Map();
    const date=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
    const stamp=new Intl.DateTimeFormat('en-GB',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'UTC'});
    let articles=[],events=[],returnTo,limit=5;
    function el(parent,tag,text,cls){
        const n=document.createElement(tag);
        if(cls)n.className=cls;
        if(text)n.textContent=text;
        parent.append(n);
        return n;
    }
    function empty(id,msg){
        $(id).replaceChildren();
        el($(id),'p',msg,'crewEmpty');
    }
    function photo(parent,item){
        const img=el(parent,'img');
        img.alt='';
        img.loading='lazy';
        img.onerror=()=>{img.onerror=null;img.src='/assets/images/home/hero-3.jpg';};
        img.src=/^\/assets\/images\//.test(item.image)?item.image:'/assets/images/home/hero-3.jpg';
    }
    function story(article,button){
        returnTo=button;
        const box=$('crewArticle');
        box.replaceChildren();
        photo(box,article);
        el(box,'small',[article.category,date.format(new Date(article.published)),article.author].filter(Boolean).join(' · '));
        el(box,'h2',article.title);
        const paragraphs=Array.isArray(article.content)?article.content:[article.content||article.summary];
        for(const line of paragraphs){
            if(typeof line!=='string')continue;
            const p=el(box,'p');
            // Newsroom copy contains line breaks and emphasis. Only recreate these tags.
            const template=document.createElement('template');
            template.innerHTML=line;
            function copy(node,target){
                for(const child of node.childNodes){
                    if(child.nodeType===3)target.append(document.createTextNode(child.textContent));
                    else if(child.nodeName==="IMG"&&/^\/assets\/images\/news\/[a-z-]+\.png$/.test(child.getAttribute("src"))){const img=el(target,"img");img.alt=child.alt;img.loading="lazy";img.src=child.getAttribute("src");img.style.cssText="width:100%;height:auto;border-radius:10px"}
                    else if(['STRONG','EM','B','I','BR'].includes(child.nodeName))copy(child,el(target,child.localName));
                    else if(!['SCRIPT','STYLE'].includes(child.nodeName))copy(child,target);
                }
            }
            copy(template.content,p);
        }
        $('crewGrid').hidden=true;$('crewReader').hidden=false;
        $('crewBack').focus();window.scrollTo(0,0);
    }
    function back(){
        $('crewReader').hidden=true;$('crewGrid').hidden=false;
        if(returnTo?.isConnected)returnTo.focus();
        returnTo=null;
    }
    $('crewBack').onclick=back;
    function news(){pilotHome.stories(articles,story);
        const box=$('crewNews');box.replaceChildren();
        for(const item of articles.slice(0,limit)){
            const b=el(box,'button',null,'storyTile');
            photo(b,item);
            const caption=el(b,'span');
            el(caption,'small',[item.category,date.format(new Date(item.published))].filter(Boolean).join(' · '));
            el(caption,'strong',item.title);
            if(item===articles[0])el(caption,'span','Read story →','storyRead');
            b.onclick=()=>story(item,b);
        }
        if(!articles.length)empty('crewNews','Company news will appear here when published.');
        $('crewMore').hidden=limit>=articles.length;
    }
    $('crewMore').onclick=()=>{limit+=5;news();};
    function calendar(){launch87.events(events);pilotHome.events(events);
        const box=$('crewEvents');
        const open=new Set([...box.querySelectorAll('details[open]')].map(d=>d.dataset.id));
        const upcoming=events.filter(e=>!e.cancelled&&Date.parse(e.starts_at)>Date.now());
        box.replaceChildren();
        for(const e of upcoming){
            const details=el(box,'details');
            details.dataset.id=e.id;details.open=open.has(String(e.id));
            const summary=el(details,'summary');
            el(summary,'small',stamp.format(new Date(e.starts_at))+' UTC');
            el(summary,'strong',e.title);
            const route=[e.departure,e.arrival].filter(Boolean).join(' → ');
            el(summary,'span',[route,e.aircraft].filter(Boolean).join(' · '));
            el(details,'p',e.description||'No further details published.');
        }
        if(current){current.events37=upcoming;centre37.events(current)}if(!upcoming.length)empty('crewEvents','No events scheduled. The next group flight will appear here.');
    }
    let roster=[],filter='all',availability='';
    const key=f=>String(f.pilot_id||f.flight_id||'').trim().toUpperCase();
    async function online(force){
        const s=current,old=state.get('crewPilots');
        if(old?.busy||(!force&&old&&Date.now()-old.at<($('crew').hidden?59000:29000)))return;
        const entry={at:Date.now(),busy:true};
        state.set('crewPilots',entry);
        const rows=async path=>{
            const res=await api('/rest/v1/'+path,s.token);
            const data=await res.json();
            if(!Array.isArray(data))throw Error();
            return data;
        };
        const [presence,flights]=await Promise.allSettled([
            watchBoard.load(s).then(d=>d?d.people:rows('rpc/connect_online_pilots')),
            rows('public_live_operations?select=flight_id,pilot_id,pilot_name,flight_number,departure,arrival,registration,flight_phase,updated_at&order=updated_at.desc')
        ]);
        if(s!==current||state.get('crewPilots')!==entry)return;
        entry.busy=false;launch87.presence(s,presence.value);
        availability=presence.status==='rejected'?(flights.status==='rejected'?'Pilot list unavailable.':'Live flights only · Sign-in data unavailable.'):(flights.status==='rejected'?'Flight details unavailable.':'');
        const pilots=new Map();
        for(const f of flights.value||[]){
            if(!(Math.abs(Date.now()-Date.parse(f.updated_at))<120000)||!key(f)||pilots.has(key(f)))continue;
            pilots.set(key(f),{...f,flying:true});
        }
        for(const p of presence.value||[])if(key(p))pilots.set(key(p),{...pilots.get(key(p)),...p});
        roster=[...pilots.values()];write('online37',availability||roster.length+' online · '+roster.filter(p=>p.flying).length+' flying');
        if(availability)filter='all';
        drawBoard();
    }
    function drawBoard(){
        const box=$('crewPilots');box.replaceChildren();
        const flying=roster.filter(p=>p.flying).length;
        write('pilotTotal',availability&&!roster.length?'—':String(roster.length));
        write('pilotHint',availability);
        $('pilotHint').hidden=!availability;
        for(const b of document.querySelectorAll('[data-crew]')){
            b.setAttribute('aria-pressed',String(filter===b.dataset.crew));
            b.hidden=!!availability&&b.dataset.crew!=='all';
            const k=b.dataset.crew;b.textContent=watchBoard.labels[k]+' · '+roster.filter(p=>watchBoard.matches(p,k)).length;
        }
        for(const f of roster){
            if(!watchBoard.matches(f,filter))continue;
            const item=el(box,'div',null,'crewPilot');
            if(f.pilot_id&&key(f)!==String(current.pilot).toUpperCase()){const btn=el(item,'button','Message');btn.onclick=()=>crewMail.open(f.pilot_id);btn.style.order='3'}
            const name=f.pilot_name||f.pilot_id||'Pilot';
            el(item,'b',name.slice(0,2).toUpperCase());
            const body=el(item,'div');
            el(body,'strong',name+(key(f)===String(current.pilot).toUpperCase()?' · You':''));
            el(body,'span',f.flying?[f.flight_number,[f.departure,f.arrival].filter(Boolean).join(' → ')].filter(Boolean).join(' · '):f.pilot_id);
            if(f.flight_phase)el(body,'small',[f.registration,f.flight_phase].filter(Boolean).join(' · '));watchBoard.pilot(body,f);
        }
        if(!box.childElementCount)empty('crewPilots',availability?'No pilots to display.':filter==='all'?'No pilots online right now.':'No pilots in this group.');
    }
    for(const b of document.querySelectorAll('[data-crew]'))b.onclick=()=>{filter=b.dataset.crew;drawBoard();};


    async function load(id,period,path,render,force){
        const s=current,old=state.get(id);
        if(old?.busy||(!force&&old&&Date.now()-old.at<period))return;
        const entry={at:Date.now(),busy:true};
        state.set(id,entry);
        if(!old)empty(id,'Loading…');
        try{
            const res=path.startsWith('/rest/')?await api(path,s.token):await fetch(path,{cache:'no-cache',signal:AbortSignal.timeout(12000)});
            if(!res.ok)throw Error();
            const rows=await res.json();
            if(s!==current||state.get(id)!==entry)return;
            if(!Array.isArray(rows))throw Error();
            render(rows);
        }catch{
            if(s!==current||state.get(id)!==entry)return;
            if(id==='crewPilots')write('pilotTotal','—');
            if(id==='crewNews')$('crewMore').hidden=true;
            if(id==='crewEvents'){events=[];launch87.events([])}
            empty(id,'Unavailable right now. Tap Refresh to retry.');write(id==='crewNews'?'frontNews':'frontEvents','Unavailable right now. Tap Refresh to retry.');
            entry.at=0;
        }finally{entry.busy=false;}
    }
    function update(force=false){
        if(!current||document.hidden||($('crew').hidden&&$('lounge').hidden)||(!$('crew').hidden&&!$('crewReader').hidden))return;
        if(force||!$('crew').hidden||$('lounge').dataset.duty!=='on')online(force);
        if(events.some(e=>Date.parse(e.starts_at)<=Date.now())){
            events=events.filter(e=>Date.parse(e.starts_at)>Date.now());calendar();
        }
        load('crewEvents',120000,'/rest/v1/public_website_events?select=id,title,starts_at,departure,arrival,aircraft,description,cancelled&starts_at=gt.'+encodeURIComponent(new Date().toISOString())+'&order=starts_at.asc',rows=>{events=rows;calendar();},force);
        load('crewNews',300000,'/assets/data/news.json',rows=>{
            articles=rows.filter(a=>!a.hidden&&a.title&&Date.parse(a.published)<=Date.now()).sort((a,b)=>Date.parse(b.published)-Date.parse(a.published));
            news();
        },force);
    }
    function clear(){
        state.clear();roster=[];filter='all';availability='';drawBoard();events=[];articles=[];limit=5;returnTo=null;back();
        for(const id of ['crewPilots','crewNews','crewEvents','crewArticle','pilotTotal'])write(id,'');
        $('crewMore').hidden=true;
    }
    setInterval(update,15000);
    document.addEventListener('visibilitychange',()=>update());
    return {update,clear,enter(){back();if(current.watchTime>state.get('crewPilots')?.at)state.delete('crewPilots');update();}};
})();
