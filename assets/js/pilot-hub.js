'use strict';

const endpoint = 'https://eqbaezhcwnjlcnvtfxho.supabase.co';
const apiKey = 'sb_publishable__JTXMIQDaruQdmjEmf9t6w_T23MXelW';
const form = document.querySelector('#pilot-login');
const gate = document.querySelector('#pilot-gate');
const hub = document.querySelector('#pilot-resources');
const status = document.querySelector('#login-status');
const heading = document.querySelector('#hub-title');
let accessToken;
let expiryTimer;
let documentUrl;

function closeDocument() {
    if (!documentUrl) return;
    document.querySelector('#pilot-document').hidden = true;
    document.querySelector('#pilot-document-frame').removeAttribute('src');
    document.querySelector('#pilot-document-save').removeAttribute('href');
    document.querySelector('#pilot-document-open').removeAttribute('href');
    URL.revokeObjectURL(documentUrl);
    documentUrl = undefined;
}

async function request(path, options = {}, token) {
    return fetch(endpoint + path, {
        ...options,
        cache: 'no-store',
        signal: AbortSignal.timeout(15000),
        headers: {
            apikey: apiKey,
            ...(token ? {Authorization: `Bearer ${token}`} : {}),
            ...(options.body ? {'Content-Type': 'application/json'} : {})
        }
    });
}

function lock(message) {
    clearTimeout(expiryTimer);
    const previousToken = accessToken;
    accessToken = undefined;
    closeDocument();
    form.reset();
    hub.hidden = true;
    resetDashboard();
    closeCrewMenu();
    resetCrewBriefing();
    gate.hidden = false;
    status.textContent = message;
    document.querySelector('#download-status').textContent = '';
    form.elements.pilot.focus();
    if (previousToken) request('/auth/v1/logout?scope=local', {method: 'POST'}, previousToken).catch(() => {});
}

form.addEventListener('submit', async event => {
    event.preventDefault();
    const pilot = form.elements.pilot.value.trim().toLowerCase();
    const password = form.elements.password.value;
    if (!/^[a-z0-9]+$/.test(pilot) || !password) {
        status.textContent = 'Enter your BMAcars pilot ID and password.';
        return;
    }
    const submit = form.querySelector('button');
    submit.disabled = true;
    status.textContent = 'Signing in…';
    try {
        const response = await request('/auth/v1/token?grant_type=password', {
            method: 'POST',
            body: JSON.stringify({email: `${pilot}@auth.britishmidlandvirtual.internal`, password})
        });
        if (!response.ok) {
            status.textContent = response.status === 429 ? 'Too many attempts. Wait a moment and try again.' :
                response.status >= 500 ? 'Sign-in is temporarily unavailable.' : 'Check your pilot ID and password and try again.';
            return;
        }
        const session = await response.json();
        accessToken = session.access_token;
        const query = new URLSearchParams({select: 'pilot_id,nickname,status', id: `eq.${session.user.id}`, limit: '1'});
        const profileResponse = await request(`/rest/v1/pilots?${query}`, {}, accessToken);
        if (!profileResponse.ok) throw Error('Profile unavailable');
        const [profile] = await profileResponse.json();
        if (profile?.pilot_id?.toLowerCase() !== pilot || profile?.status?.toLowerCase() !== 'active') {
            lock('An active British Midland pilot account is required. Contact the team for account help.');
            return;
        }
        heading.textContent = profile.nickname ? `Welcome, ${profile.nickname}` : `Welcome, ${profile.pilot_id}`;
        gate.hidden = true;
        hub.hidden = false;
        document.querySelector("#crew-pilot-id").textContent = profile.pilot_id;
        loadCrewBriefing(accessToken);
        startDashboard(session.user.id, accessToken);
        form.reset();
        expiryTimer = setTimeout(() => lock('Your session expired. Sign in again to continue.'), Number(session.expires_in || 3600) * 1000);
        heading.focus();
    } catch {
        lock('We couldn’t verify your pilot account. Please try again.');
    } finally {
        submit.disabled = false;
    }
});

document.querySelector('#pilot-signout').addEventListener('click', () => lock('You’re signed out.'));
form.querySelector('button').disabled = false;

const search = document.querySelector('#livery-search');
const aircraft = document.querySelector('#livery-type');
const cards = [...document.querySelectorAll('[data-aircraft]')];
const aircraftSections = new Map();
const libraryGrid = cards[0]?.parentElement;
if (libraryGrid) {
    libraryGrid.classList.remove('pilot-grid');
    for (const card of cards) {
        const type = card.dataset.aircraft;
        let group = aircraftSections.get(type);
        if (!group) {
            const section = document.createElement('details');
            section.className='aircraft-group';
            const heading = document.createElement('summary');
            heading.textContent = type;
            const grid = document.createElement('div');
            grid.className = 'pilot-grid';
            section.open = !aircraftSections.size;
            section.append(heading, grid);
            libraryGrid.append(section);
            group = { section, grid };
            aircraftSections.set(type, group);
        }
        group.grid.append(card);
    }
}
function filterLiveries() {
    const words = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let count = 0;
    for (const card of cards) {
        card.hidden = Boolean((document.getElementById('crew-maker')?.value && document.getElementById('crew-maker').value!==card.dataset.maker) || (aircraft.value && aircraft.value !== card.dataset.aircraft) ||
            !words.every(word => card.textContent.toLowerCase().includes(word)));
        if (!card.hidden) count++;
    }
    for (const [type, group] of aircraftSections) {
        if (words.length || document.getElementById('crew-maker')?.value || aircraft.value) group.section.open = true;
        group.section.hidden = !cards.some(card => card.dataset.aircraft === type && !card.hidden);
    }
    document.querySelector('#livery-count').textContent = count ? `${count} ${count === 1 ? 'livery' : 'liveries'}` : 'No liveries match your filters.';
}
search.addEventListener('input', filterLiveries);
aircraft.addEventListener('change', filterLiveries);
filterLiveries();
document.querySelector('#pilot-document-close')?.addEventListener('click', closeDocument);

for (const button of document.querySelectorAll('[data-pilot-download]')) {
    button.addEventListener('click', async () => {
        const token = accessToken;
        if (!token) return;
        const filename = button.dataset.pilotDownload;
        const status = document.querySelector('#download-status');
        button.disabled = true;
        status.textContent = 'Preparing your download…';
        try {
            const object = filename.split('/').map(encodeURIComponent).join('/');
            const response = await request(`/storage/v1/object/authenticated/pilot-resources/${object}`, {}, token);
            if (!response.ok) throw Error('Download unavailable');
            if(accessToken===token)fileDate(button,response);const blob = await response.blob();
            if (token !== accessToken) return;
            closeDocument();
            documentUrl = URL.createObjectURL(new Blob([blob], {type: 'application/pdf'}));
            const link = document.querySelector('#pilot-document-save');
            link.href = documentUrl;
            document.querySelector('#pilot-document-open').href = documentUrl;
            link.download = filename.split('/').at(-1);
            document.querySelector('#pilot-document-frame').src = documentUrl;
            document.querySelector('#pilot-document').hidden = false;
            const title = document.querySelector('#pilot-document-title');
            title.textContent = button.firstElementChild?.textContent ?? button.textContent;
            title.focus();
            status.textContent = '';
        } catch {
            if (token === accessToken) status.textContent = 'This download is unavailable. Please try again or contact the team.';
        } finally {
            button.disabled = false;
        }
    });
}

const hubRoutes = {"overview":"/pilot-hub/","liveries":"/pilot-hub/liveries/","library":"/pilot-hub/library/","sayintentions":"/pilot-hub/sayintentions/","vatsim":"/pilot-hub/vatsim/","team":"/pilot-hub/management-team/","support":"/pilot-hub/support/","firstFlight":"/pilot-hub/first-flight/","bmacarsSetup":"/pilot-hub/bmacars-setup/"};
const hubTitles = {"overview":"Overview","liveries":"Liveries","library":"Flight Documents","sayintentions":"SayIntentions.AI Guide","vatsim":"VATSIM First Flight Guide","team":"Meet the Management Team","support":"Crew Support","firstFlight":"First Flight Support","bmacarsSetup":"Getting Started with BMAcars"};
function renderHubPage() {
    const path = location.pathname.replace(/(?:\/index\.html|\/?$)/, '/');
    const legacy = {'#liveries':'liveries','#pilot-library':'library','#manuals':'library','#sayintentions-guide':'sayintentions','#vatsim-guide':'vatsim'};
    const page = Object.keys(hubRoutes).find(key => key !== 'overview' && hubRoutes[key] === path) || legacy[location.hash] || 'overview';
    for (const panel of document.querySelectorAll('[data-hub-page]')) panel.hidden = panel.dataset.hubPage !== page;
    for (const link of document.querySelectorAll('.pilot-navigation a')) {
        if (link.dataset.hubLink === page) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
    }
    document.title = (page === 'overview' ? 'Pilot Portal' : hubTitles[page] + ' | Pilot Portal') + ' | British Midland Virtual';
}
for (const link of document.querySelectorAll('[data-hub-link]')) {
    link.addEventListener('click', event => {
        if (!accessToken || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        history.pushState(null, '', link.getAttribute('href'));
        renderHubPage();
        closeCrewMenu();
        const section = location.hash && document.getElementById(location.hash.slice(1));
        if (section) section.scrollIntoView();
        else heading.focus();
    });
}
addEventListener('popstate', renderHubPage);
renderHubPage();

const crewMenu = document.querySelector('.crew-menu-toggle');
function closeCrewMenu() { crewMenu.setAttribute('aria-expanded','false'); }
crewMenu.addEventListener('click', () => crewMenu.setAttribute('aria-expanded', String(crewMenu.getAttribute('aria-expanded') !== 'true')));
const briefingDate = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'UTC'});
function resetCrewBriefing() {
    for (const [kind,text] of [['notice','Checking for a current notice…'],['event','Checking the events calendar…']]) {
        document.querySelector('#briefing-' + kind).textContent = text;
        document.querySelector('#briefing-' + kind + '-date').hidden = true;
    }
}
async function loadCrewBriefing(token) {
    resetCrewBriefing();
    const eventQuery = new URLSearchParams({select:'title,starts_at',starts_at:'gte.' + new Date().toISOString(),cancelled:'eq.false',order:'starts_at.asc',limit:'1'});
    const items = [
        {kind:'notice', endpoint:'/rest/v1/acars_operations_notice?id=eq.1&select=body,published_at', key:token, field:'body', date:'published_at', empty:'No current operations notice.', stale:true},
        {kind:'event', endpoint:'/rest/v1/public_website_events?' + eventQuery, field:'title', date:'starts_at', empty:'No upcoming group flight is listed.'}
    ];
    await Promise.all(items.map(async item => {
        const target = document.querySelector('#briefing-' + item.kind);
        const dateElement = document.querySelector('#briefing-' + item.kind + '-date');
        try {
            const response = await request(item.endpoint, {}, item.key);
            if (!response.ok) throw Error('Briefing unavailable');
            const [row] = await response.json();
            if (accessToken !== token) return;
            const date = Date.parse(row?.[item.date]);
            const fresh = !item.stale || Number.isFinite(date) && Date.now()-date <= 14*86400000;
            const message = fresh && row?.[item.field]?.trim();
            target.textContent = message || item.empty;
            if (message && Number.isFinite(date)) {
                dateElement.dateTime = new Date(date).toISOString();
                dateElement.textContent = briefingDate.format(date) + ' UTC';
                dateElement.hidden = false;
                if (item.kind === 'notice') showNotice(row);
            }
        } catch {
            if (accessToken === token) target.textContent = item.kind === 'event' ? 'Event information is temporarily unavailable.' : 'Operations notices are temporarily unavailable.';
        }
    }));
}

// Personal data is scoped to the authenticated account. Only resource IDs and preferences persist.
const el = id => document.getElementById(id);
const make = (tag,text) => {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
};
function readPref(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function writePref(key,value) {
    try { localStorage.setItem(key,JSON.stringify(value)); } catch {}
}
function theme(dark) {
    document.body.classList.toggle('night',dark);
    el('theme').textContent = dark ? '☀  Light mode' : '☾  Dark mode';
}
theme(readPref('crew.dark',matchMedia('(prefers-color-scheme: dark)').matches));
el('theme').onclick = () => {
    theme(!document.body.classList.contains('night'));
    writePref('crew.dark',document.body.classList.contains('night'));
};

const nav = el('crew-navigation');
const navLinks = new Map([...nav.querySelectorAll('a')].map(a=>[a.dataset.hubLink,a]));
nav.replaceChildren();
for (const [title,items] of [
    ['Crew centre',[['overview','Overview'],['profile','My profile'],['record','My flying record'],['schedule','My roster']]],
    ['Flight operations',[['network','Route planning'],['vatsim','VATSIM'],['sayintentions','SayIntentions'],['liveries','Aircraft liveries']]],
    ['Resources',[['library','Flight documents'],['installer','ACARS downloads'],['bmacarsSetup','ACARS setup'],['firstFlight','First flight guide']]],
    ['Support',[['team','Management team'],['support','Crew support']]]
]) {
    const group = make('div','');
    group.className='crew-nav-group';
    group.append(make('p',title));
    for (const [key,name] of items) {
        const link = navLinks.get(key) || make('a','');
        link.textContent=name;
        if (key==='network') {
            link.href='/network/';
            link.target='_blank';
            link.rel='noopener';
        } else if (!navLinks.has(key)) {
            link.href='/pilot-hub/#'+key;
            link.onclick = event => {
                event.preventDefault();
                navLinks.get('overview').click();
                el(key).open=true;
                el(key).scrollIntoView({block:'center'});
                el(key).querySelector('summary').focus({preventScroll:true});
            };
        }
        group.append(link);
    }
    nav.append(group);
}
let account='', pinned=[], recent=[];
const resources = new Map();
function remember(key) {
    if (!account) return;
    recent=[key,...recent.filter(x=>x!==key)].slice(0,4);
    writePref(account+'recent',recent);
    renderSaved();
}
function resource(key,name,control,page) {
    resources.set(key,{name,control,page});
    control.addEventListener('click',()=>remember(key));
    if (!page) return;
    const star=make('button','☆');
    star.type='button';
    star.className='pin';
    star.setAttribute('aria-label','Favourite '+name);
    resources.get(key).star=star;
    star.onclick=()=>{
        pinned=pinned.includes(key)?pinned.filter(id=>id!==key):[key,...pinned];
        writePref(account+'pins',pinned);
        renderSaved();
    };
    control.parentElement.append(star);
}
for(const [page,link] of navLinks) resource(page,hubTitles[page],link);
for(const section of hub.querySelectorAll('[data-hub-page]')) {
    const page=section.dataset.hubPage;
    if(!navLinks.has(page)) continue;
    resources.get(page).keywords=[...section.querySelectorAll('h2,h3,h4')].map(h=>h.textContent).join(' ');
}
for(const button of hub.querySelectorAll('[data-pilot-download]'))
    resource(button.dataset.pilotDownload,button.firstElementChild.textContent,button,'library');
for(const card of cards) {
    const link=card.querySelector('a'), name=card.querySelector('h3').textContent;
    link.target='_blank';
    link.rel='noopener';
    resource(link.pathname.split('/')[2],name,link,'liveries');
    const developer=name.match(/^(PMDG|Fenix|FlyByWire|Headwind|iniBuilds|Aerosoft) /)?.[1];
    card.dataset.maker=developer||'Unspecified';if(developer)card.querySelector('p').append(' · '+developer);
    if(name.includes('(refreshed)'))card.querySelector('p').append(' · Updated');
    if (/Vixen|Noddy Holder|Polar Express|Lost in New York|Gateway to the Midlands/.test(name))
        card.querySelector('p').append(' · Special livery');
}
function resourceList(root,keys) {
    for(const key of keys) {
        const item=resources.get(key);
        if(!item) continue;
        const button=make('button',item.name);
        button.onclick=()=>{
            el('matches').hidden=true;
            el('find').value='';
            if(item.page==='library') navLinks.get('library').click();
            item.control.click();
        };
        root.append(button);
    }
}
function renderSaved(){
    for(const [key,{star}] of resources) if(star){
        star.textContent=pinned.includes(key)?'★':'☆';
        star.setAttribute('aria-pressed',String(pinned.includes(key)));
    }
    const root=el('saved');
    root.replaceChildren();
    for(const [title,ids] of [['Favourites',pinned],['Recently opened',recent.filter(id=>!pinned.includes(id)&&id!=='overview')]]){
        if(!ids.some(id=>resources.has(id))) continue;
        const section=make('details','');
        section.open=title==='Favourites';
        section.append(make('summary',title));
        resourceList(section,ids);
        root.append(section);
    }
    root.hidden=!root.childElementCount;
}
el('find').oninput=()=>{
    const words=el('find').value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const list=el('matches');
    list.replaceChildren();
    list.hidden=!words.length;
    if(!words.length)return;
    resourceList(list,[...resources].filter(([key,item])=>words.every(w=>(key+' '+item.name+' '+(item.page||'')+' '+(item.keywords||'')).toLowerCase().includes(w))).map(([key])=>key));
    if(!list.childElementCount) list.textContent='No matching resources';
};
el('find').onfocus=el('find').oninput;
document.addEventListener('click',e=>{if(!e.target.closest('.finder'))el('matches').hidden=true;});
document.addEventListener('keydown',e=>{if(e.key==='Escape')el('matches').hidden=true;});

function resetDashboard(){
    account='';
    reviewInbox.replaceChildren();reviewInbox.hidden=true;maker.value='';updateWelcome();restoreSteps();
    pinned=[];recent=[];
    renderSaved();
    el('find').value=el('noticeText').value=search.value=aircraft.value='';
    filterLiveries();
    el('editor').hidden=el('ack').hidden=el('matches').hidden=true;
    el('ack').onclick=null;
    for(const id of ['identity','months','legs','matches','publishStatus','crew-pilot-id','hub-title']) el(id).replaceChildren();
    for(const id of ['hours','flights','next']) el(id).textContent='Checking…';
    for(const d of hub.querySelectorAll('details'))d.open=false;
}
function showNotice(row){
    el('noticeText').value=row.body;
    const ack=el('ack');
    ack.hidden=false;
    ack.disabled=readPref(account+'read','')===row.published_at;
    ack.textContent=ack.disabled?'Read on this device':'Mark as read';
    ack.onclick=()=>{
        writePref(account+'read',row.published_at);
        ack.disabled=true;ack.textContent='Read on this device';
    };
}
el('publish').onclick=async()=>{
    const token=accessToken, body=el('noticeText').value.trim();
    if(!token||!body||!confirm('Replace the operations notice in all pilot briefings with this message?'))return;
    el('publish').disabled=true;
    try{
        const response=await request('/rest/v1/rpc/acars_publish_operations_notice',{method:'POST',body:JSON.stringify({notice_body:body})},token);
        if(!response.ok)throw Error();
        if(token!==accessToken)return;
        el('publishStatus').textContent='Published';
        await loadCrewBriefing(token);
    }catch{if(token===accessToken)el('publishStatus').textContent='Unable to confirm publication. Check ACARS before retrying.';}
    finally{el('publish').disabled=false;}
};
function startDashboard(uid,token){
    account='crew.'+uid+'.';loadFeedback(token);updateWelcome();restoreSteps();
    el('identity').textContent=heading.textContent.replace(/^Welcome, /,'')+' · '+el('crew-pilot-id').textContent+' · Active';
    const ids=key=>{const list=readPref(account+key,[]);return Array.isArray(list)?list.filter(id=>resources.has(id)):[];};
    pinned=ids('pins');recent=ids('recent');renderSaved();
    async function load(path,options,render,fail){
        try{
            const r=await request('/rest/v1/'+path,options,token);
            if(!r.ok)throw Error();
            const data=await r.json();
            if(accessToken===token)render(data);
        }catch{if(accessToken===token)fail();}
    }
    const fields=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(p=>[p.type,p.value]));
    const uk=fields.year+'-'+fields.month+'-'+fields.day+' '+fields.hour+':'+fields.minute;
    const duration=n=>Math.floor(n/60)+'h '+String(n%60).padStart(2,'0')+'m';
    load('rpc/acars_logbook_activity',{},rows=>{
        const months=rows.filter(r=>r.category==='month').sort((a,b)=>b.label.localeCompare(a.label));
        el('hours').textContent=duration(months.reduce((n,m)=>n+Number(m.block_minutes),0));
        el('flights').textContent=months.find(m=>m.label===uk.slice(0,7))?.flights??0;
        el('months').append(make('p','Eligible flights · UK months'));
        for(const m of months)el('months').append(make('p',m.label+' · '+m.flights+' flights · '+duration(+m.block_minutes)));
    },()=>{el('hours').textContent=el('flights').textContent='Unavailable';});
    load('acars_shared_rosters?select=legs,sharing_enabled&owner_id=eq.'+encodeURIComponent(uid)+'&limit=1',{},([row])=>{
        const when=l=>l.Day+' '+l.Time;
        const legs=[...(row?.legs||[])].sort((a,b)=>when(a).localeCompare(when(b)));
        const next=legs.find(l=>l.Status!=='Flown'&&when(l)>=uk);
        el('next').textContent=next?next.Departure+' – '+next.Arrival:'None scheduled';
        if(next)el('next').append(make('small',when(next)));
        el('legs').append(make('p',row?.sharing_enabled===false?'Roster sharing is off in ACARS.':legs.length?'Last saved ACARS roster':'No synced flights.'));
        for(const l of legs)el('legs').append(make('p',when(l)+' · '+l.Flight+' · '+l.Departure+' – '+l.Arrival+' · '+l.Status));
    },()=>el('next').textContent='Unavailable');
    load('rpc/acars_can_manage_events',{method:'POST',body:'{}'},allowed=>el('editor').hidden=allowed!==true,()=>{});
    fetch('https://api.github.com/repos/joshua-nicholls-bmv/British-Midland-ACARS-Releases/releases/latest',{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8000)})
        .then(r=>r.json()).then(release=>{if(release.tag_name)el('version').textContent=release.tag_name;}).catch(()=>{});
}

el('forget').onclick=()=>{
    if(!account||!confirm('Clear your favourites, recent resources and notice acknowledgement and first-flight checklist on this browser?'))return;
    for(const key of ['pins','recent','read','firstFlight'])writePref(account+key,null);
    restoreSteps();pinned=[];recent=[];renderSaved();
    el('ack').disabled=false;
    el('ack').textContent='Mark as read';
};



const panelFor=key=>hub.querySelector('[data-hub-page="'+key+'"]');
const overview=panelFor('overview');
const shortcuts=overview.querySelector('.crew-actions');
el('snapshot').after(shortcuts,el('saved'));
const intro=make('div','');
intro.className='crew-welcome';
intro.innerHTML='<span>Flight deck · Pilot overview</span><h2></h2><p></p>';
overview.prepend(intro);
function updateWelcome(){
    intro.querySelector('h2').textContent=account?heading.textContent:'';
    intro.querySelector('p').textContent=account?el('crew-pilot-id').textContent+'  ·  '+new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'Europe/London'}).format(new Date()):'';
}
const maker=make('select','');
maker.id='crew-maker';
maker.add(new Option('All developers',''));
for(const name of [...new Set(cards.map(c=>c.dataset.maker))].sort())maker.add(new Option(name,name));
const makerLabel=make('label','Developer');
makerLabel.append(maker);
aircraft.parentElement.after(makerLabel);
maker.onchange=filterLiveries;
const docs=panelFor('library').querySelector('.pilot-downloads');
const descriptions=['Operating procedures for British Midland flights','Scheduled services and route reference','Airbus cockpit flow and checks','Fokker 100 cockpit flow and checks'];
docs.querySelectorAll('[data-pilot-download]').forEach((btn,i)=>{
    const item=btn.closest('li');
    const cover=make('div','');
    cover.className='pdf-cover';
    cover.append(make('small','BRITISH MIDLAND   /   PDF'),make('strong',btn.firstElementChild.textContent),make('span',descriptions[i]));
    item.prepend(cover);
    btn.setAttribute('aria-label','Preview '+btn.firstElementChild.textContent);
    btn.firstElementChild.textContent='Preview PDF';
    const stamp=make('small','');
    stamp.className='file-date';
    item.append(stamp);
});
function fileDate(button,response){
    const date=Date.parse(response.headers.get('last-modified'));
    if(Number.isFinite(date))button.closest('li').querySelector('.file-date').textContent='File updated '+new Date(date).toLocaleDateString('en-GB',{dateStyle:'medium'});
}
const drawings=[
'<rect x="14" y="12" width="92" height="62" rx="7"/><path d="M14 27H106M60 35V60M49 50L60 61L71 50M40 66H80"/>',
'<circle cx="40" cy="31" r="12"/><path d="M18 68Q40 30 62 68M65 42L75 52L99 24"/>',
'<path d="M13 29H107V65H13V29M32 29V65M48 40H93M48 52H76"/><circle cx="23" cy="47" r="3"/>',
'<path d="M30 53V41A30 30 0 0 1 90 41V61Q90 73 63 73M30 39H40V61H30ZM80 39H90V61H80Z"/>'
];
panelFor('sayintentions').querySelectorAll('.guide-setup>li').forEach((li,i)=>{
    const body=make('div','');
    body.append(...li.childNodes);
    const icon=make('div','');
    icon.className='crew-step-icon';
    icon.innerHTML='<svg aria-hidden="true" viewBox="0 0 120 86" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">'+drawings[i]+'</svg>';
    body.prepend(make('small','STEP 0'+(i+1)));
    li.append(icon,body);
});
function disclosure(title){
    const d=make('details','');d.className='crew-fold';d.append(make('summary',title));return d;
}
const radioGuide=panelFor('vatsim');
const phrases=disclosure('Radio quick reference');
phrases.append(make('p','Birmingham to Alicante · Example calls only. Substitute your own callsign, stand and current information.'));
for(const dt of radioGuide.querySelectorAll('dt')){
    phrases.append(make('strong',dt.textContent),make('p',dt.nextElementSibling.textContent));
}
radioGuide.querySelector('.guide-intro').after(phrases);
radioGuide.querySelectorAll('.guide-step').forEach((s,i)=>{
    const h=s.querySelector('h3'),d=disclosure(h.textContent);
    d.open=i===0;
    d.id=h.id;
    h.remove();s.replaceWith(d);d.append(s);
});
function revealTopic(){
    const target=el(location.hash.slice(1));
    if(target?.matches('#vatsim-guide .crew-fold'))target.open=true;
}
window.addEventListener('hashchange',revealTopic);
radioGuide.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if(a&&el(a.hash.slice(1))?.matches('details'))el(a.hash.slice(1)).open=true;
});
revealTopic();
for(const profile of panelFor('team').querySelectorAll('article')){
    const role=profile.querySelector('p strong');
    if(!role)continue;
    profile.classList.add('crew-person');
    const action=make('button','Contact through crew support');
    action.type='button';action.onclick=()=>navLinks.get('support').click();
    profile.append(action);
}
function questions(root,items){
    for(const [q,a] of items){
        const d=disclosure(q);d.append(make('p',a));root.append(d);
    }
}
const support=panelFor('support');
support.append(make('h3','Frequently asked questions'));
questions(support,[
['Which account should I use?','Use your BMAcars pilot credentials. If sign-in fails, include your pilot ID and the exact error when contacting the team. Never send a password.'],
['Why is a livery missing?','Set Aircraft type and Developer to All, then clear the search. Try a registration or aircraft model. Some downloads cover several aircraft.'],
['Where can I find a downloaded checklist?','Open Flight Documents, preview the checklist and save a copy from the reader. Look in your browser’s downloads list.'],
['What should I include in a flight report query?','Send your pilot ID, flight number, route, flight date and the submission message. Check your logbook before attempting another submission.']
]);
const ready=el('first-ready').parentElement;
const onboard=ready.querySelector('ol');
const tasks=['Sign in to BMAcars','Check the route and aircraft availability','Load the simulator at a stand','Prepare the flight in BMAcars','Confirm tracking before leaving the stand','Submit the report and check your logbook'];
const progress=make('div','');progress.className='crew-progress';
const statusLine=make('strong','');statusLine.role='status';
const meter=make('progress','');meter.max=tasks.length;meter.setAttribute('aria-label','First flight progress');
progress.append(statusLine,meter);
const checks=tasks.map(name=>{
    const label=make('label',''),box=make('input','');box.type='checkbox';
    label.append(box,make('span',name));progress.append(label);
    box.onchange=()=>saveSteps();return box;
});
function countSteps(){
    meter.value=checks.filter(c=>c.checked).length;
    statusLine.textContent=meter.value+' of '+tasks.length+' complete · This browser';
}
function saveSteps(){
    countSteps();
    if(account)writePref(account+'firstFlight',checks.map(c=>c.checked));
}
function restoreSteps(){
    const saved=account?readPref(account+'firstFlight',[]):[];
    checks.forEach((c,i)=>c.checked=saved?.[i]===true);countSteps();
}
const restart=make('button','Reset checklist');restart.type='button';
restart.onclick=()=>{checks.forEach(c=>c.checked=false);saveSteps()};
progress.append(restart);
onboard.before(progress);
const tips=disclosure('Detailed preflight instructions');onboard.replaceWith(tips);tips.append(onboard);
const setup=panelFor('bmacarsSetup');
const steps=setup.querySelector('.pilot-grid');steps.classList.add('walkthrough');
const install=make('a','Download BMAcars for Windows');
install.href=el('installer').querySelector('a').href;install.className='crew-install';
steps.before(install);
setup.append(make('h3','Installation and tracking help'));
questions(setup,[
['Which file should I download?','Choose BritishMidlandVirtual.ACARS-win-Setup.exe under Assets. If your browser blocks the download, check the official release page and contact support before proceeding.'],
['The installer won’t finish','Close BMAcars, check that the installer finished downloading and try again. Keep any error text and the version number for Crew Support.']
]);
for(const id of ['first-connect','first-simbrief','first-report']){
    const title=el(id),d=disclosure(title.textContent);
    for(const node of title.parentElement.children)if(node!==title)d.append(node.cloneNode(true));
    d.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));setup.append(d);
}


const reviewInbox=make('details','');
reviewInbox.className='crew-fold';
reviewInbox.hidden=true;
intro.after(reviewInbox);
async function loadFeedback(token){
 reviewInbox.hidden=true;reviewInbox.replaceChildren();
 try{
 const result=await request('/rest/v1/rpc/bmv_review_inbox',{method:'POST',body:'{}'},token);
 if(!result.ok)return;
 const rows=await result.json();
 if(accessToken!==token||!rows.length)return;
 const pending=rows.filter(r=>r.can_reply).length;
 reviewInbox.hidden=false;reviewInbox.open=pending>0;
 let outstanding=pending;reviewInbox.append(make('summary','Flight reviews · '+(pending?pending+' awaiting your reply':rows.length+' messages')));
 for(const row of rows){
 const article=make('article','');
 const text={reply:'Your reply',clarification:'Clarification requested',training:'Training referral',rejected:'Report rejected',advisory:'Advisory',cleared:'Report cleared'};
 article.append(make('h3',row.flight+' · '+row.route),make('strong',text[row.action]+' · '+new Date(row.date).toLocaleString('en-GB')),make('p',row.message||'No additional comments.'));
 if(row.can_reply){
 const box=make('textarea',''),send=make('button','Send reply to management'),status=make('p','');
 status.role='status';box.maxLength=2000;box.rows=4;box.style.width='100%';box.setAttribute('aria-label','Reply about '+row.flight);send.className='crew-install';send.type='button';
 send.onclick=async()=>{
 const message=box.value.trim();
 if(!message||token!==accessToken||send.disabled)return;
 send.disabled=true;
 try{
 const r=await request('/rest/v1/rpc/bmv_review_update',{method:'POST',body:JSON.stringify({report:row.report,previous:row.id,choice:'reply',message,note:null})},token);
 if(!r.ok)throw Error();
 if(token===accessToken){outstanding--;reviewInbox.querySelector('summary').textContent='Flight reviews · '+(outstanding?outstanding+' awaiting your reply':'All replies sent');box.remove();send.remove();status.textContent='Reply sent · '+message}
 }catch{status.textContent='Reply not confirmed. Sign back in to check the latest message.';send.disabled=false}
 };
 article.append(box,send,status);
 }
 reviewInbox.append(article,document.createElement('hr'));
 }
 }catch{}
}

