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
            const section = document.createElement('section');
            const heading = document.createElement('h3');
            heading.textContent = type;
            heading.style.fontSize = '1.1rem';
            heading.style.margin = '0 0 1rem';
            heading.style.paddingBottom = '.6rem';
            heading.style.borderBottom = '1px solid #dce1e6';
            const grid = document.createElement('div');
            grid.className = 'pilot-grid';
            section.style.marginBottom = '2rem';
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
        card.hidden = Boolean((aircraft.value && aircraft.value !== card.dataset.aircraft) ||
            !words.every(word => card.textContent.toLowerCase().includes(word)));
        if (!card.hidden) count++;
    }
    for (const [type, group] of aircraftSections) {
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
            const blob = await response.blob();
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
            }
        } catch {
            if (accessToken === token) target.textContent = item.kind === 'event' ? 'Event information is temporarily unavailable.' : 'Operations notices are temporarily unavailable.';
        }
    }));
}
