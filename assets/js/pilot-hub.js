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
function filterLiveries() {
    const words = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let count = 0;
    for (const card of cards) {
        card.hidden = Boolean((aircraft.value && aircraft.value !== card.dataset.aircraft) ||
            !words.every(word => card.textContent.toLowerCase().includes(word)));
        if (!card.hidden) count++;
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
            link.download = filename.split('/').at(-1);
            document.querySelector('#pilot-document-frame').src = documentUrl;
            document.querySelector('#pilot-document').hidden = false;
            const title = document.querySelector('#pilot-document-title');
            title.textContent = button.textContent.replace(/^Read /, '');
            title.focus();
            status.textContent = '';
        } catch {
            if (token === accessToken) status.textContent = 'This download is unavailable. Please try again or contact the team.';
        } finally {
            button.disabled = false;
        }
    });
}

const hubRoutes = {"overview":"/pilot-hub/","liveries":"/pilot-hub/liveries/","library":"/pilot-hub/library/","sayintentions":"/pilot-hub/sayintentions/","vatsim":"/pilot-hub/vatsim/"};
const hubTitles = {"overview":"Overview","liveries":"Liveries","library":"Pilot Library","sayintentions":"SayIntentions.AI","vatsim":"VATSIM"};
function renderHubPage() {
    const path = location.pathname.replace(/(?:\/index\.html|\/?$)/, '/');
    const legacy = {'#liveries':'liveries','#pilot-library':'library','#manuals':'library','#sayintentions-guide':'sayintentions','#vatsim-guide':'vatsim'};
    const page = Object.keys(hubRoutes).find(key => key !== 'overview' && hubRoutes[key] === path) || legacy[location.hash] || 'overview';
    for (const panel of document.querySelectorAll('[data-hub-page]')) panel.hidden = panel.dataset.hubPage !== page;
    for (const link of document.querySelectorAll('.pilot-navigation a')) {
        if (link.dataset.hubLink === page) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
    }
    document.title = (page === 'overview' ? 'Pilot Hub' : hubTitles[page] + ' | Pilot Hub') + ' | British Midland Virtual';
}
for (const link of document.querySelectorAll('[data-hub-link]')) {
    link.addEventListener('click', event => {
        if (!accessToken || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        history.pushState(null, '', hubRoutes[link.dataset.hubLink]);
        renderHubPage();
        heading.focus();
    });
}
addEventListener('popstate', renderHubPage);
renderHubPage();

const vatsimSteps = [...document.querySelectorAll('[data-vatsim-step]')];
const vatsimProgress = document.querySelector('#vatsim-progress');
const vatsimCount = document.querySelector('#vatsim-count');
function updateVatsimProgress() {
    const completed = vatsimSteps.filter(step => step.checked).length;
    vatsimProgress.value = completed;
    vatsimCount.textContent = completed + ' of ' + vatsimSteps.length + ' complete';
}
for (const step of vatsimSteps) step.addEventListener('change', updateVatsimProgress);
document.querySelector('#vatsim-reset').addEventListener('click', () => {
    for (const step of vatsimSteps) step.checked = false;
    updateVatsimProgress();
});
updateVatsimProgress();
