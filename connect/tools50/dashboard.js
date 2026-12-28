export async function mount(ctx50){
const supabaseClient=ctx50.db,SUPABASE_URL=endpoint,SUPABASE_PUBLISHABLE_KEY=apiKey;
const create=(parent,tag,label,cls)=>{const n=document.createElement(tag);if(label)n.textContent=label;if(cls)n.className=cls;parent.append(n);return n};
const page=ctx50.local;
const banner=create(page,'div','','hero');
create(banner,'small','Operations control');
create(banner,'h2','Welcome, '+(ctx50.firstName||ctx50.pilot));
create(banner,'div',new Intl.DateTimeFormat('en-GB',{dateStyle:'full',timeZone:'Europe/London'}).format(new Date())).id='dailyPeriod';
function tiles(parent,items){
 const grid=create(parent,'div','','tiles');
 for(const [name,key,link,detail] of items){
  const b=create(grid,'button');b.onclick=()=>ctx50.show(link);
  create(b,'span',name);create(b,'strong','…').id=key;
  if(detail)create(b,'div','').id=key+'Detail';
 }
}
const more=create(page,'details','','panel insights57');create(more,'summary','Activity and flying insights');
const feed=create(page,'div','','feeds');
function queue(name,link){
 const box=create(feed,'section','','panel'),h=create(box,'div','','split');
 create(h,'h3',name);create(h,'button','View all →').onclick=()=>ctx50.show(link);
 return create(box,'div','Loading…')
}
const flagged=queue('Review queue','reviews'),recent=queue('Latest flights','pireps');
create(more,'h3','Today’s activity');
tiles(more,[['Pilots flown','dailyPilots','pilots'],['New applications','dailyRecruitment','applications'],['Technical changes','dailyTech','fleet',true],['All flight reports','totalFlights','pireps']]);

tiles(more,[['Favourite route','favouriteRoute','pireps',true],['Busiest aircraft','busiestAircraft','fleet',true],['Most active pilot','mostActivePilot','pilots',true],['Average duration','averageFlightDuration','pireps',true]]);
const duration=create(more,'p','Total block time · ');create(duration,'strong','…').id='flightHours';
function formatFlightTime(m){return Math.floor(m/60)+'h '+Math.round(m%60)+'m'}
async function count(id,table,filter=q=>q){
 const result=await filter(supabaseClient.from(table).select('*',{count:'exact',head:true}));
 ctx50.byId(id).textContent=result.error||result.count==null?'—':result.count
}
async function reports(box,review){
 let q=supabaseClient.from('pireps').select('id,flight_number,departure,arrival,registration,submitted_at,flight_score').order('submitted_at',{ascending:false}).limit(5);
 if(review)q=q.eq('requires_review',true);
 const {data,error}=await q;
 box.textContent=error?'Reports unavailable':!data.length?(review?'No flights awaiting review.':'No reports yet.'):'';
 for(const r of data||[]){
  const b=create(box,'button','','sector');
  create(b,'strong',r.flight_number||'Flight');create(b,'span',[r.departure,r.arrival].join(' → '));
  create(b,'span',r.registration||'—');create(b,'span','›');
  b.onclick=()=>ctx50.show((review?'report':'pirep')+'/?id='+encodeURIComponent(r.id))
 }
}
more.ontoggle=async()=>{
 if(!more.open||more.dataset.loaded)return;more.dataset.loaded='1';
 loadFlyingInsights();
 Promise.allSettled([reports(flagged,true),reports(recent,false),loadDailyActivity(),count('totalFlights','pireps'),count('activePilots','pilots',q=>q.eq('status','Active'))]);
 let total=0;
 for(let offset=0;ctx50.valid();offset+=500){
  const {data,error}=await supabaseClient.from('pireps').select('block_minutes').order('id').range(offset,offset+499);
  if(error){ctx50.byId('flightHours').textContent='Unavailable';return}
  for(const r of data)total+=Number(r.block_minutes)||0;
  if(data.length<500)break;
 }
 ctx50.byId('flightHours').textContent=formatFlightTime(total)
};
// Queue counts and operational feeds use the signed-in manager's existing permissions.
const hub51=create(page,'section','','hub51');
banner.after(hub51);
tiles(hub51,[['Applications','pending51','applications'],['Flight reviews','reviewCount','reviews'],['Grounded incl. maintenance','grounded','engineering'],['Inspections due','due51','engineering?tab=scheduled']])
 tiles(more,[['Online pilots','online51','pilots'],['Active flights','flights51','live-operations'],['Active pilots','activePilots','pilots'],['Reports today','dailyFlights','pireps']]);
const activity51=create(page,'div','','feeds');
hub51.after(activity51);more.append(feed);page.append(more);
function box51(name){
 const panel=create(activity51,'section','','panel');
 create(panel,'h3',name);return create(panel,'div','Checking…')
}
const todo51=box51('Action required'),history51=box51('Recent management activity'),crew51=box51('Online crew'),air51=box51('Tracking now');
const live=create(activity51,'section','','panel live57');
 create(live,'h3','Live airline activity');
 live.append(air51.parentElement,crew51.parentElement);
 activity51.append(history51.parentElement);
 function line51(box,title,detail,go){
 const row=create(box,go?'button':'div','','line51');
 create(row,'strong',title);create(row,'span',detail);if(go)row.onclick=go;return row
}
function total51(id,n,key){
 ctx50.byId(id).textContent=n??'—';if(key)ctx50.badge(key,n)
}
const rpc51=async(name,args)=>{const r=await supabaseClient.rpc(name,args);if(r.error)throw r.error;return r.data};
async function refresh51(counts){if(!ctx50.valid())return;
 const [apps,people,flights,plan,audit,awards,timers]=await Promise.allSettled([
 (async()=>{
 let cursor=null,n=0,seen=new Set();
 do{
 if(!ctx50.valid())return;const res=await api('/functions/v1/bmv-website-management'+(cursor?'?before='+encodeURIComponent(cursor):''),current.token);
 const d=await res.json();n+=d.applications.filter(a=>a.state==='pending').length;
 cursor=d.next;if(cursor&&seen.has(cursor))throw Error();seen.add(cursor)
 }while(cursor&&ctx50.valid()&&seen.size<10);
 return cursor?n+'+':n
 })(),
 api('/rest/v1/rpc/connect_online_pilots',current.token).then(r=>r.json()),
 supabaseClient.from('live_operations').select('flight_number,departure,arrival,last_heartbeat').gte('last_heartbeat',new Date(Date.now()-120000).toISOString()).then(r=>r.data),
 rpc51('bmg_engineering_planning',{p_action:'read',p_data:{}}),
 rpc51('bmg_engineering_console',{p_action:'audit',p_data:{offset:0}}),
 supabaseClient.from('pilot_event_awards').select('event_name,awarded_at').order('awarded_at',{ascending:false}).limit(4).then(r=>r.data),
 rpc51('bmg_local_inspection',{p_action:'read',p_data:{}})
 ]).then(a=>a.map(x=>x.value));
 if(!ctx50.valid())return;
 const due=plan?.plans?.filter(p=>p.availability==='AVAILABLE'&&['Due','Overdue'].includes(p.stage)&&!timers?.active?.some(t=>t.reg===p.reg));
 ctx50.byId('online51').parentElement.onclick=()=>crew51.scrollIntoView({block:'center'});total51('pending51',apps,'applications');total51('online51',people?.length);total51('flights51',flights?.length);total51('due51',due?.length,'engineering');
 await counts;if(!ctx50.valid())return;
 const review=ctx50.byId('reviewCount').textContent;ctx50.badge('reviews',Number(review));
 todo51.replaceChildren();
 for(const [name,n,key] of [['Applications',apps,'applications'],['Flight reviews',review,'reviews'],['Grounded incl. maintenance',ctx50.byId('grounded').textContent,'engineering'],['Inspections due',due?.length,'engineering?tab=scheduled']]){
 if(String(n)!=='0')line51(todo51,name,n==null||n==='—'?'Check manually':String(n)+' →',()=>ctx50.show(key))
 }
 if(!todo51.children.length)todo51.textContent='No outstanding items.';
 const events=[...(Array.isArray(audit)?audit:[]).map(r=>[r.at_time,[r.action,r.reg,r.actor].filter(Boolean).join(' · '),'engineering?tab=audit']),...(awards||[]).map(a=>[a.awarded_at,'Award · '+a.event_name,'badges'])].sort((a,b)=>Date.parse(b[0])-Date.parse(a[0]));
 history51.textContent=events.length?'':Array.isArray(audit)&&awards?'No recent changes.':'Activity unavailable.';
 for(const [time,name,key] of events.slice(0,5))line51(history51,name,new Date(time).toLocaleString('en-GB',{timeZone:'UTC',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' UTC',()=>ctx50.show(key));
 crew51.textContent=people?.length?'':people?'No pilots online.':'Presence unavailable.';
 for(const p of people||[])line51(crew51,p.pilot_name||p.pilot_id,p.pilot_id+' →',()=>ctx50.show('pilot/?id='+encodeURIComponent(p.pilot_id)));
 air51.textContent=flights?.length?'':flights?'No active flights.':'Live data unavailable.';
 for(const f of flights||[])line51(air51,f.flight_number,f.departure+' → '+f.arrival,()=>ctx50.show('live-operations'))
}
function londonDayBounds(now = new Date()) {
    const dateKey = date => new Intl.DateTimeFormat('en-CA', {timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
    const today = dateKey(now);
    let start = new Date(now); start.setUTCHours(0,0,0,0);
    while (dateKey(start) === today) start = new Date(start.getTime()-3600000);
    while (dateKey(start) !== today) start = new Date(start.getTime()+3600000);
    let end = new Date(start.getTime()+23*3600000);
    while (dateKey(end) === today) end = new Date(end.getTime()+3600000);
    return {start:start.toISOString(),end:end.toISOString()};
}
async function dailyRows(table, columns, field, bounds) {
    const rows=[];
    for(let offset=0;;offset+=500){
        const {data,error}=await supabaseClient.from(table).select(columns).gte(field,bounds.start).lt(field,bounds.end).order('id').range(offset,offset+499);
        if(error)throw error;
        rows.push(...data);
        if(data.length<500)return rows;
    }
}
async function refreshDashboard(){
  const counts=Promise.allSettled([count('reviewCount','pireps',q=>q.eq('requires_review',true)),count('grounded','fleet',q=>q.eq('lifecycle_status','CURRENT').in('operational_status',['TECH_HOLD','MAINTENANCE','AWAITING_RELEASE']))]);
  if(more.open)Promise.allSettled([reports(flagged,true),reports(recent,false)]);
  await refresh51(counts).catch(()=>{todo51.textContent='Refresh to retry.'})
 }
 refreshDashboard();ctx50.interval(refreshDashboard,180000);
async function loadDailyActivity(){
    const bounds=londonDayBounds();
    ctx50.byId('dailyPeriod').textContent='Today · '+new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',dateStyle:'full'}).format(new Date())+' · UK time';
    await Promise.allSettled([
        (async()=>{try{const rows=await dailyRows('pireps','id,pilot_id','submitted_at',bounds);ctx50.byId('dailyFlights').textContent=rows.length;ctx50.byId('dailyPilots').textContent=new Set(rows.map(r=>r.pilot_id).filter(Boolean)).size;}catch{for(const id of ['dailyFlights','dailyPilots'])ctx50.byId(id).textContent='Unavailable';}})(),
        (async()=>{try{const {data:sessionData}=await supabaseClient.auth.getSession();if(!sessionData.session)throw Error('Please sign in.');const response=await fetch(SUPABASE_URL+'/functions/v1/bmv-website-management?summary=daily',{headers:{Authorization:'Bearer '+sessionData.session.access_token,apikey:SUPABASE_PUBLISHABLE_KEY},signal:AbortSignal.timeout(20000)});if(!response.ok)throw Error('Summary unavailable');const data=await response.json();if(!data.daily)throw Error('Invalid summary');ctx50.byId('dailyRecruitment').textContent=data.daily.applications;}catch{ctx50.byId('dailyRecruitment').textContent='Unavailable';}})(),
        (async()=>{try{const [holds,releases]=await Promise.all([dailyRows('tech_hold_history','id','placed_on_hold_at',bounds),dailyRows('tech_hold_history','id','released_at',bounds)]);ctx50.byId('dailyTech').textContent=holds.length+releases.length;ctx50.byId('dailyTechDetail').textContent=holds.length+' holds placed · '+releases.length+' returned to service';}catch{ctx50.byId('dailyTech').textContent='Unavailable';}})()
    ]);
}

// Count each direction separately, using submitted/completed reports only.
function summariseFavouriteRoute(rows) {
    const counts = new Map();
    for (const row of rows) {
        if (!['submitted', 'completed'].includes(String(row.status || '').trim().toLowerCase())) continue;
        const departure = String(row.departure || '').trim().toUpperCase();
        const arrival = String(row.arrival || '').trim().toUpperCase();
        if (!/^[A-Z]{4}$/.test(departure) || !/^[A-Z]{4}$/.test(arrival) || departure === arrival) continue;
        const route = `${departure} → ${arrival}`;
        counts.set(route, (counts.get(route) || 0) + 1);
    }
    const ranked = [...counts].sort((a,b) => b[1] - a[1] || a[0].localeCompare(b[0], 'en'));
    if (!ranked.length) return null;
    return {route: ranked[0][0], flights: ranked[0][1], ties: ranked.filter(item => item[1] === ranked[0][1]).length};
}
function rankInsightCounts(counts) {
    const ranked = [...counts].sort((a,b) => b[1] - a[1] || a[0].localeCompare(b[0], 'en'));
    return ranked.length ? {key: ranked[0][0], flights: ranked[0][1], ties: ranked.filter(item => item[1] === ranked[0][1]).length} : null;
}
function summariseFlyingInsights(rows) {
    const submitted = rows.filter(row => ['submitted','completed'].includes(String(row.status || '').trim().toLowerCase()));
    const aircraft = new Map(), pilots = new Map();
    let totalMinutes = 0, timedFlights = 0;
    for (const row of submitted) {
        const registration = String(row.registration || '').trim().toUpperCase();
        if (/^[A-Z0-9-]{2,12}$/.test(registration) && !['UNKNOWN','NONE','NIL'].includes(registration)) aircraft.set(registration, (aircraft.get(registration) || 0) + 1);
        if (row.pilot_id) pilots.set(row.pilot_id, (pilots.get(row.pilot_id) || 0) + 1);
        const minutes = Number(row.airborne_minutes);
        if (Number.isFinite(minutes) && minutes > 0) { totalMinutes += minutes; timedFlights++; }
    }
    return {route: summariseFavouriteRoute(submitted), aircraft: rankInsightCounts(aircraft), pilot: rankInsightCounts(pilots), averageMinutes: timedFlights ? Math.round(totalMinutes / timedFlights) : null, timedFlights};
}
async function loadFlyingInsights() {
    const set = (id, text) => { ctx50.byId(id).textContent = text; };
    const countText = result => `${result.flights} submitted flight${result.flights === 1 ? '' : 's'}${result.ties > 1 ? ` · tied with ${result.ties - 1} other${result.ties > 2 ? 's' : ''}` : ''}`;
    try {
        const now = new Date();
        const bounds = {start: new Date(now.getTime() - 30 * 86400000).toISOString(), end: now.toISOString()};
        // Page through the full period rather than relying on the API's default row limit.
        const rows = await dailyRows('pireps', 'id,departure,arrival,status,registration,pilot_id,airborne_minutes', 'submitted_at', bounds);
        const insights = summariseFlyingInsights(rows);
        set('favouriteRoute', insights.route ? insights.route.route : 'No routes yet');
        set('favouriteRouteDetail', insights.route ? `${countText(insights.route)} · direction counted separately` : 'No valid routes recorded');
        set('busiestAircraft', insights.aircraft ? insights.aircraft.key : 'No aircraft yet');
        set('busiestAircraftDetail', insights.aircraft ? countText(insights.aircraft) : 'No registrations recorded');
        set('averageFlightDuration', insights.averageMinutes === null ? 'No timings yet' : formatFlightTime(insights.averageMinutes));
        set('averageFlightDurationDetail', insights.timedFlights ? `Airborne time · ${insights.timedFlights} timed flight${insights.timedFlights === 1 ? '' : 's'} · missing durations excluded` : 'No positive airborne durations recorded');
        set('mostActivePilot', insights.pilot ? 'Unknown pilot' : 'No pilots yet');
        set('mostActivePilotDetail', insights.pilot ? countText(insights.pilot) : 'No pilot-linked submissions');
        if (insights.pilot) {
            try {
                const {data, error} = await supabaseClient.from('pilots').select('pilot_id,nickname').eq('id', insights.pilot.key).maybeSingle();
                if (error) throw error;
                set('mostActivePilot', data?.pilot_id || 'Unknown pilot');
                set('mostActivePilotDetail', `${data?.nickname ? data.nickname + ' · ' : ''}${countText(insights.pilot)}`);
            } catch {
                set('mostActivePilot', 'Name unavailable');
            }
        }
    } catch (error) {
        console.error('Unable to load flying insights:', error);
        for (const id of ['favouriteRoute','busiestAircraft','mostActivePilot','averageFlightDuration']) {
            set(id, 'Unavailable');
            set(id + 'Detail', 'Flight activity could not be loaded');
        }
    }
}

}
