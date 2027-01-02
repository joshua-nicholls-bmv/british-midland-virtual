export async function mount(ctx50){
ctx50.local.innerHTML="<div id=\"authGate\" class=\"auth-gate\"><div class=\"auth-gate-inner\">\n<div class=\"auth-mark\">BM</div><span>OPERATIONS CONTROL</span>\n<small id=\"authMessage\">AUTHENTICATING MANAGEMENT SESSION</small>\n<a href=\"./\" class=\"gate-link\">Return to sign in</a>\n</div></div>\n<div id=\"dashboardApp\" class=\"app hidden\">\n<main class=\"main\">\n<div hidden><span id=\"managementName\"></span><span id=\"managerName\"></span><span id=\"managementRole\"></span><button id=\"signOutButton\"></button></div>\n<a class=\"mobile-back\" href=\"/connect/manage/dashboard/\">← Operations dashboard</a>\n<section class=\"welcome\"><div><span class=\"eyebrow\">AIRCRAFT SERVICEABILITY</span><h2>Fleet Control</h2><p>Review the fleet, record technical holds and authorise return to service.</p></div><button id=\"refreshButton\" class=\"fleet-button\">REFRESH FLEET</button></section>\n<div id=\"pageMessage\" role=\"status\" aria-live=\"polite\"></div>\n<section class=\"stats-grid\" aria-label=\"Current fleet summary\">\n<article class=\"stat-card\"><span class=\"stat-label\">CURRENT AIRCRAFT</span><strong id=\"currentCount\">—</strong><small>In-service fleet</small></article>\n<article class=\"stat-card\"><span class=\"stat-label\">AVAILABLE</span><strong id=\"availableCount\">—</strong><small>In service</small></article>\n<article class=\"stat-card attention\"><span class=\"stat-label\">TECH HOLD / AWAITING RELEASE</span><strong id=\"holdCount\">—</strong><small>Awaiting technical release</small></article>\n<article class=\"stat-card\"><span class=\"stat-label\">OTHER UNAVAILABLE</span><strong id=\"otherCount\">—</strong><small>Other fleet statuses</small></article>\n</section>\n<section class=\"panel\">\n<div class=\"panel-header\"><div><span class=\"panel-kicker\">BRITISH MIDLAND ENGINEERING</span><h3>Aircraft register</h3></div><span id=\"updatedAt\" class=\"panel-note\">NOT YET LOADED</span></div>\n<div class=\"fleet-filters\">\n<label>Search aircraft<input id=\"searchInput\" type=\"search\" placeholder=\"Reg, name or airport\"></label>\n<label>Lifecycle<select id=\"lifecycleFilter\"><option value=\"CURRENT\">Current fleet</option><option value=\"\">All aircraft</option><option value=\"PLANNED\">Planned</option><option value=\"RETIRED\">Retired</option></select></label>\n<label>Operational status<select id=\"statusFilter\"><option value=\"\">All statuses</option><option value=\"AVAILABLE\">Available</option><option value=\"TECH_HOLD\">Tech hold</option><option value=\"AWAITING_RELEASE\">Awaiting release</option><option value=\"MAINTENANCE\">Maintenance</option><option value=\"NOT_IN_SERVICE\">Not in service</option></select></label>\n</div>\n<p id=\"resultCount\" class=\"result-count\" aria-live=\"polite\"></p>\n<div id=\"fleetList\" class=\"fleet-list\" aria-busy=\"true\"><p class=\"empty-state\">Loading fleet…</p></div>\n</section>\n</main>\n</div>\n<dialog id=\"actionDialog\" aria-labelledby=\"actionTitle\">\n<form id=\"actionForm\">\n<span class=\"eyebrow\">TECHNICAL OPERATIONS</span><h2 id=\"actionTitle\"></h2><p id=\"actionAircraft\"></p>\n<fieldset id=\"holdFields\"><legend>Technical hold details</legend>\n<label>Location (IATA or ICAO)<input id=\"holdLocation\" maxlength=\"4\" pattern=\"[A-Za-z]{3,4}\" autocomplete=\"off\" required=\"\"></label>\n<label>Reason<textarea id=\"holdReason\" rows=\"4\" maxlength=\"2000\" required=\"\"></textarea></label>\n<label>Repair package<select id=\"package64\"><option>Inspection</option><option>Light</option><option>Tyre</option><option>Avionics</option><option>Hydraulics</option><option>APU</option><option>Engine</option></select></label><label>Parts delay in hours<input id=\"parts64\" type=\"number\" min=\"0\" max=\"168\" step=\"1\" value=\"0\"></label><label>Release after repair<select id=\"release64\"><option value=\"manual\">Management sign-off</option><option value=\"auto\" selected>Automatic after final checks</option></select></label><p>Creates an Engineering work order. When automation is enabled, eligible bases handle repairs locally. Other stations request mobile support.</p><label>Associated PIREP ID (optional)<input id=\"holdPirep\" type=\"text\" maxlength=\"36\" autocomplete=\"off\" spellcheck=\"false\" aria-describedby=\"pirepHint\"></label>\n<small id=\"pirepHint\">Paste the full PIREP ID from its page URL (the value after id=), or leave blank.</small>\n</fieldset>\n<p id=\"releaseNote\" hidden=\"\">Confirm that the required checks are complete and this aircraft may return to service. Its current location will be retained.</p>\n<p id=\"actorNote\" class=\"muted\"></p><p id=\"actionError\" role=\"alert\"></p>\n<div class=\"dialog-actions\"><button type=\"button\" id=\"cancelAction\" class=\"fleet-button\">CANCEL</button><button type=\"submit\" id=\"confirmAction\" class=\"fleet-button primary\"></button></div>\n</form>\n</dialog>\n<dialog id=\"historyDialog\" aria-labelledby=\"historyTitle\"><h2 id=\"historyTitle\">Technical hold history</h2><div id=\"historyContent\"></div><div class=\"dialog-actions\"><button id=\"closeHistory\" class=\"fleet-button\">CLOSE</button></div></dialog>";
// BMV Phase 1: manual technical operations using the existing Supabase RPCs.
// Database authorisation is required; browser checks are only a UX gate.
(() => {
    'use strict';
    const client = ctx50.db;
    const $ = id => ctx50.byId(id);
    const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const label = value => ({TECH_OPS:'British Midland Engineering',BEATING_HEART:'Beating Heart',FOUNDRY:'Foundry',PIONEER:'Pioneer',EUROPEAN_CARGO:'European Cargo',TECH_HOLD:'Technical hold',AWAITING_RELEASE:'Awaiting release',AVAILABLE:'Available',MAINTENANCE:'Maintenance',CURRENT:'Current',PLANNED:'Planned',RETIRED:'Retired'})[value]||String(value || 'Unknown').replaceAll('_',' ');
    const date = value => value && Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleString('en-GB', {timeZone:'UTC'}) + ' UTC' : '—';
    const canHold = row => row.lifecycle_status === 'CURRENT' && row.operational_status === 'AVAILABLE';
    const canRelease = row => row.lifecycle_status === 'CURRENT' && ['TECH_HOLD','AWAITING_RELEASE'].includes(row.operational_status);
    let fleet = [], manager = null, selected = null, busy = false, loading = false, historyRequest = 0;
    const redirect = () => ctx50.navigate('/connect/manage/');
    function message(text, error = false) {
        $('pageMessage').textContent = text;
        $('pageMessage').className = error ? 'error' : '';
    }
    async function authorise() {
        const {data:auth, error:authError} = await client.auth.getUser();
        if (authError || !auth.user) throw new Error('Your session could not be verified. Please sign in again.');
        const {data, error} = await client.from('management_users').select('display_name, role, active').eq('user_id',auth.user.id).eq('active',true).maybeSingle();
        if (error) throw new Error('Unable to verify management access. Please try again.');
        if (!data) throw new Error('Active management access is required.');
        manager = {...data, userId:auth.user.id};
        $('managementName').textContent = data.display_name || auth.user.id;
        $('managementRole').textContent = data.role || 'Management';
        return manager;
    }
    function badge(value) {
        const style = ['AVAILABLE','TECH_HOLD','AWAITING_RELEASE'].includes(value) ? value.toLowerCase() : '';
        return `<span class="badge ${style}">${escape(label(value))}</span>`;
    }
    function pirepLink(id) {
        return id == null ? 'None' : `<a href="/connect/manage/pirep/?id=${encodeURIComponent(id)}">PIREP #${escape(id)}</a>`;
    }
    let defects41=[],has41=false;
    function engineeringLink(reg){
        const count=defects41.filter(d=>d.reg===reg).length;
        const a=document.createElement('a');a.href='/connect/manage/engineering/?aircraft='+encodeURIComponent(reg);
        a.className='fleet-button link41'+(count?' alerts41':'');a.textContent=count?count+' open '+(count===1?'advisory':'advisories')+' · Engineering →':'Engineering record →';
        if(!has41)a.title='Advisory status unavailable';
        return a.outerHTML
    }
    const filters=$('searchInput').closest('.fleet-filters');
    function filter57(title){
      const label=document.createElement('label'),select=document.createElement('select');
      label.append(title,select);filters.append(label);
      select.onchange=()=>render();return select
    }
    const operation=filter57('Operation'),type=filter57('Aircraft type');
    function options57(select,field,all){
      const value=select.value;select.replaceChildren(new Option(all,''));
      for(const s of [...new Set(fleet.map(r=>r[field]).filter(Boolean))].sort())select.add(new Option(label(s),s));
      if([...select.options].some(o=>o.value===value))select.value=value
    }
    const drawer=document.createElement('dialog');drawer.className='record57';
    drawer.setAttribute('aria-label','Aircraft record');
    ctx50.local.append(drawer);
    const close=document.createElement('button');close.type='button';close.textContent='Close';close.onclick=()=>drawer.close();
    const detail=document.createElement('div');
    drawer.append(close,detail);
    const openRecord=row=>{detail.innerHTML=card57(row);drawer.showModal();drawer.scrollTop=0};
    function render() {
        const current = fleet.filter(r => r.lifecycle_status === 'CURRENT');
        $('currentCount').textContent = current.length;
        $('availableCount').textContent = current.filter(canHold).length;
        $('holdCount').textContent = current.filter(canRelease).length;
        $('otherCount').textContent = current.filter(r => !canHold(r) && !canRelease(r)).length;
        const search = $('searchInput').value.trim().toLowerCase();
        const rows = fleet.filter(r => (!$('lifecycleFilter').value || r.lifecycle_status === $('lifecycleFilter').value)
            && (!operation.value||operation.value===r.fleet_class)&&(!type.value||type.value===r.aircraft_type)
            && (!$('statusFilter').value || r.operational_status === $('statusFilter').value)
            && [r.registration,r.aircraft_type,r.aircraft_name,r.current_location,r.fleet_class].some(v => String(v || '').toLowerCase().includes(search)));
        $('resultCount').textContent = `${rows.length} aircraft shown · ${fleet.length} in register`;
        const list=$('fleetList');list.classList.add('register57');
        list.replaceChildren();
        if(!rows.length){list.innerHTML='<p class="empty-state">No aircraft match these filters.</p>';return}
        const columns=['Registration','Aircraft','Operation','Station','Status'];
        const header=document.createElement('div');header.className='columns57';
        for(const name of columns){const el=document.createElement('span');el.textContent=name;header.append(el)}
        list.append(header);
        const fragment=document.createDocumentFragment();
        for(const row of rows){
          const b=document.createElement('button');b.type='button';b.className='columns57';b.dataset.reg=row.registration;b.dataset.action='record';
          const count=defects41.filter(d=>d.reg===row.registration).length;
          const values=[row.registration,row.aircraft_type||'Unassigned',label(row.fleet_class),row.current_location||'—',label(row.lifecycle_status==='CURRENT'?row.operational_status:row.lifecycle_status)];
          values.forEach((v,i)=>{
            const cell=document.createElement('span');cell.textContent=v;cell.dataset.column=columns[i];b.append(cell);
            if(i===1&&row.aircraft_name){const sub=document.createElement('span');sub.className='muted';sub.textContent=row.aircraft_name;cell.append(sub)}
            if(i===4){cell.className='status57';cell.dataset.status=row.lifecycle_status==='CURRENT'?row.operational_status:row.lifecycle_status;if(count)cell.append(' · '+count+' open')}
          });
          fragment.append(b)
        }
        list.append(fragment)
    }
    function card57(row){return `<article class="aircraft-card ${canRelease(row) ? 'on-hold' : ''}">
            <div class="aircraft-top"><div><h4>${escape(row.registration)} · ${escape(row.aircraft_type)}</h4><p>${escape(row.aircraft_name || 'Unnamed aircraft')}</p><p class="muted">${escape(label(row.fleet_class))} · Location: <strong>${escape(row.current_location || 'Not recorded')}</strong></p></div>
            <div class="badges">${badge(row.lifecycle_status)}${badge(row.operational_status)}</div></div>
            ${row.tech_hold_reason || canRelease(row) ? `<div class="tech-details"><p class="reason">${escape(row.tech_hold_reason || 'No technical hold reason recorded.')}</p><p>Placed: ${escape(date(row.tech_hold_at))} · By: ${escape(row.tech_hold_by || 'Not recorded')}</p><p>${pirepLink(row.tech_hold_pirep_id)}</p></div>` : ''}
            ${row.returned_to_service_at ? `<p class="muted">Last released: ${escape(date(row.returned_to_service_at))} · ${escape(row.returned_to_service_by || 'Not recorded')}</p>` : ''}
            <div class="aircraft-actions">${engineeringLink(row.registration)}${canHold(row) ? `<button class="fleet-button danger" data-action="hold" data-reg="${escape(row.registration)}">Place on technical hold</button>` : ''}
            ${canRelease(row) ? `<button class="fleet-button primary" data-action="release" data-reg="${escape(row.registration)}">Return to service</button>` : ''}
            <button class="fleet-button" data-action="history" data-reg="${escape(row.registration)}">Hold history</button></div></article>`}
    async function loadFleet() {
        if (loading) return false;
        loading = true;
        $('refreshButton').disabled = true;
        $('fleetList').setAttribute('aria-busy','true');
        try {
            await authorise();
            // Fetch all pages rather than silently truncating at the API row limit.
            const rows = [];
            for (let start = 0; ; start += 500) {
                const {data,error} = await client.from('fleet').select('*').order('registration').range(start,start + 499);
                if (error) throw error;
                rows.push(...(data || []));
                if (!data || data.length < 500) break;
            }
            fleet = rows;options57(operation,'fleet_class','All operations');options57(type,'aircraft_type','All types');
            has41=false;defects41=[];
            const indicator=$('incidentCount41');
            if(indicator)indicator.hidden=true;
            client.rpc('bmg_engineering_console',{p_action:'board',p_data:{}}).then(({data,error})=>{
                if(error||!data||fleet!==rows)return;
                has41=true;defects41=data.cases||[];
                if(indicator){
                  const pending=defects41.filter(d=>d.state==='New'||d.state==='Escalated')
                  if(pending.length)client.rpc('bmg_orders64',{action64:'board',p:{}}).then(({data:work,error})=>{
                   if(error||!work||fleet!==rows)return
                   const linked=new Set(work.orders.filter(w=>!w.finished).map(w=>String(w.linked_defect)))
                   const count=new Set(pending.filter(d=>!linked.has(String(d.id))).map(d=>d.reg)).size
                   indicator.textContent=count;indicator.hidden=!count;indicator.title='Aircraft with defects awaiting review'
                  }).catch(()=>{})
                }
                render()
            }).catch(()=>{});
            const reg=new URLSearchParams(ctx50.query).get('aircraft');
            if(reg&&!loadFleet.opened){loadFleet.opened=true;$('searchInput').value=reg;$('lifecycleFilter').value='';const match=rows.find(r=>r.registration===reg);if(match)openRecord(match)}

            render();
            $('updatedAt').textContent = `UPDATED ${date(new Date().toISOString())}`;
            return true;
        } catch (error) {
            fleet = [];
            $('fleetList').innerHTML = '<p class="empty-state">Fleet unavailable. Use Refresh Fleet to try again.</p>';
            ['currentCount','availableCount','holdCount','otherCount'].forEach(id => $(id).textContent = '—');
            $('resultCount').textContent = '';
            $('updatedAt').textContent = 'REFRESH REQUIRED';
            message(`Unable to load fleet. ${error.message || 'Check your connection and database permissions.'}`,true);
            return false;
        } finally {
            loading = false;
            $('refreshButton').disabled = false;
            $('fleetList').setAttribute('aria-busy','false');
        }
    }
    function openAction(action,row) {
        if (busy || loading || (action === 'hold' ? !canHold(row) : !canRelease(row))) return;
        selected = {action, registration:row.registration};
        $('actionForm').reset();
        $('actionError').textContent = '';
        const hold = action === 'hold';
        $('actionTitle').textContent = hold ? 'Place on Tech Hold' : 'Return to Service';
        $('actionAircraft').textContent = `${row.registration} · ${row.aircraft_type} · ${label(row.operational_status)}`;
        if(hold)$('release64').value='auto';$('holdFields').hidden = !hold;
        $('holdFields').disabled = !hold;
        $('releaseNote').hidden = hold;
        $('holdLocation').value = row.current_location || '';
        $('actorNote').textContent = `Recorded as ${manager.display_name || manager.userId}.`;
        $('confirmAction').textContent = hold ? 'PLACE ON TECH HOLD' : 'CONFIRM RETURN TO SERVICE';
        $('actionDialog').showModal();
        (hold ? $('holdLocation') : $('cancelAction')).focus();
    }
    async function submit(event) {
        event.preventDefault();
        if (busy || !selected) return;
        busy = true;
        $('confirmAction').disabled = $('cancelAction').disabled = true;
        $('actionError').textContent = '';
        let saved = false;
        try {
            const actor = await authorise();
            const {data:row,error:rowError} = await client.from('fleet').select('*').eq('registration',selected.registration).single();
            if (rowError) throw rowError;
            const hold = selected.action === 'hold';
            if (hold ? !canHold(row) : !canRelease(row)) throw new Error('This aircraft’s status has changed. Close this form and refresh the fleet.');
            let args = {p_registration:selected.registration};
            if (hold) {
                const location = $('holdLocation').value.trim().toUpperCase();
                const reason = $('holdReason').value.trim();
                const pirep = $('holdPirep').value.trim().toLowerCase();
                if (!/^[A-Z]{3,4}$/.test(location)) throw new Error('Enter a three-letter IATA or four-letter ICAO location.');
                if (!reason || reason.length > 2000) throw new Error('Enter a reason of up to 2,000 characters.');
                if (pirep && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(pirep)) throw new Error('Paste the full PIREP ID from its page URL, or leave it blank.');
                if (pirep) {
                    const {data:report,error} = await client.from('pireps').select('id, registration').eq('id',pirep).maybeSingle();
                    if (error) throw error;
                    if (!report || report.registration?.trim().toUpperCase() !== selected.registration) throw new Error('The PIREP must exist and belong to this aircraft.');
                }
                args = {...args,p_location:location,p_reason:reason,p_pirep_id:pirep || null,p_grounded_by:actor.display_name || actor.userId};
            } else args.p_released_by = actor.display_name || actor.userId;
            if(!await crew53.ask((hold?($('release64').value==='auto'?'Ground and authorise automatic release after repair for ':'Ground and require manual sign-off for '):'Release to service: ')+selected.registration+'?')||!ctx50.valid())return;const {error} = hold ? await client.rpc('bmg_orders64',{action64:'hold',p:{reg:args.p_registration,location:args.p_location,reason:args.p_reason,pirep:args.p_pirep_id,category:$('package64').value,parts:Number($('parts64').value)*60,automatic:$('release64').value==='auto'}}) : await client.rpc('return_aircraft_to_service',args);
            if (error) throw error;
            saved = true;
            $('actionDialog').close();
            const confirmation = `${selected.registration} ${hold ? 'grounded · work order created' : 'returned to service'}.`;
            message(confirmation);
            if (!await loadFleet()) message(`${confirmation} The change was saved, but the fleet could not be refreshed. Refresh before taking further action.`,true);
        } catch (error) {
            $('actionError').textContent = error.message || 'Unable to save the change. If the connection was interrupted, close and refresh to check whether it was saved before retrying.';
        } finally {
            busy = false;
            $('confirmAction').disabled = $('cancelAction').disabled = false;
            if (saved) selected = null;
        }
    }
    async function history(row) {
        const request = ++historyRequest;
        $('historyTitle').textContent = `${row.registration} · Hold history`;
        $('historyContent').textContent = 'Loading history…';
        $('historyDialog').showModal();
        try {
            const {data,error} = await client.from('tech_hold_history').select('*').eq('registration',row.registration).order('placed_on_hold_at',{ascending:false}).order('id',{ascending:false}).limit(50);
            if (error) throw error;
            if (request !== historyRequest) return;
            $('historyContent').innerHTML = data?.length ? '<p class="muted">Latest 50 records at most · All times UTC</p>' + data.map(h => `<article class="history-entry">${badge(h.status)}<p>${escape(h.location)} · ${pirepLink(h.pirep_id)}</p><p>${escape(h.reason)}</p><p class="muted">Placed: ${escape(date(h.placed_on_hold_at))}<br>By: ${escape(h.placed_on_hold_by || 'Not recorded')}</p>${h.released_at ? `<p class="muted">Released: ${escape(date(h.released_at))}<br>By: ${escape(h.released_by || 'Not recorded')}</p>` : ''}</article>`).join('') : '<p>No technical holds recorded.</p>';
        } catch (error) {
            if (request === historyRequest) $('historyContent').textContent = `History unavailable. ${error.message || 'Try again.'}`;
        }
    }
    ctx50.local.addEventListener('click',event => {
        const button = event.target.closest('button[data-action]');
        if (!button || busy || loading) return;
        const row = fleet.find(r => r.registration === button.dataset.reg);
        if (!row) return;
        if(button.dataset.action==='record'){openRecord(row);return}
        if(drawer.open)drawer.close();
        if (button.dataset.action === 'history') history(row);
        else openAction(button.dataset.action,row);
    });
    ['searchInput','lifecycleFilter','statusFilter'].forEach(id => $(id).addEventListener('input',() => { if (!loading && fleet.length) render(); }));
    $('refreshButton').addEventListener('click',() => { message(''); loadFleet(); });
    $('actionForm').addEventListener('submit',submit);
    $('cancelAction').addEventListener('click',() => { if (!busy) $('actionDialog').close(); });
    $('actionDialog').addEventListener('cancel',event => { if (busy) event.preventDefault(); });
    $('closeHistory').addEventListener('click',() => $('historyDialog').close());
    $('historyDialog').addEventListener('close',() => { historyRequest++; });
    $('signOutButton').addEventListener('click',async () => {
        if (busy) return;
        $('signOutButton').disabled = true;
        try { const {error} = await Promise.resolve({error:null}); if (error) throw error; redirect(); }
        catch { message('Unable to sign out. Please try again.',true); $('signOutButton').disabled = false; }
    });
    client.auth.onAuthStateChange(event => { if (event === 'SIGNED_OUT') redirect(); });
    (async () => {
        try {
            await authorise();
            $('authGate').classList.add('hidden');
            $('dashboardApp').classList.remove('hidden');
            await loadFleet();
        } catch (error) { $('authMessage').textContent = error.message || 'Unable to verify access. Please sign in again.'; }
    })();
})();

}
