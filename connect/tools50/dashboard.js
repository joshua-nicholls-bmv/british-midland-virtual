export async function mount(ctx50){
const supabaseClient=ctx50.db,SUPABASE_URL=endpoint,SUPABASE_PUBLISHABLE_KEY=apiKey;
const create=(parent,tag,label,cls)=>{const n=document.createElement(tag);if(label)n.textContent=label;if(cls)n.className=cls;parent.append(n);return n};
const page=ctx50.local;
const banner=create(page,'div','','hero');
create(banner,'small','Operations control');
create(banner,'h2','Welcome, '+(ctx50.firstName||ctx50.pilot));
create(banner,'div','Today · UK time').id='dailyPeriod';
function tiles(parent,items){
 const grid=create(parent,'div','','tiles');
 for(const [name,key,link,detail] of items){
  const b=create(grid,'button');b.onclick=()=>ctx50.show(link);
  create(b,'span',name);create(b,'strong','…').id=key;
  if(detail)create(b,'div','').id=key+'Detail';
 }
}
tiles(page,[['Awaiting review','reviewCount','reviews'],['Grounded','grounded','engineering'],['Active pilots','activePilots','pilots'],['Reports today','dailyFlights','pireps']]);
const feed=create(page,'div','','feeds');
function queue(name,link){
 const box=create(feed,'section','','panel'),h=create(box,'div','','split');
 create(h,'h3',name);create(h,'button','View all →').onclick=()=>ctx50.show(link);
 return create(box,'div','Loading…')
}
const flagged=queue('Review queue','reviews'),recent=queue('Latest flights','pireps');
create(page,'h3','Today’s activity');
tiles(page,[['Pilots flown','dailyPilots','pilots'],['New applications','dailyRecruitment','applications'],['Technical changes','dailyTech','fleet',true],['All flight reports','totalFlights','pireps']]);
const more=create(page,'details','','panel');create(more,'summary','Flying insights');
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
 let total=0;
 for(let offset=0;ctx50.valid();offset+=500){
  const {data,error}=await supabaseClient.from('pireps').select('block_minutes').order('id').range(offset,offset+499);
  if(error){ctx50.byId('flightHours').textContent='Unavailable';return}
  for(const r of data)total+=Number(r.block_minutes)||0;
  if(data.length<500)break;
 }
 ctx50.byId('flightHours').textContent=formatFlightTime(total)
};
await Promise.allSettled([reports(flagged,true),reports(recent,false),loadDailyActivity(),
 count('reviewCount','pireps',q=>q.eq('requires_review',true)),count('totalFlights','pireps'),
 count('activePilots','pilots',q=>q.eq('status','Active')),
 count('grounded','fleet',q=>q.eq('lifecycle_status','CURRENT').in('operational_status',['TECH_HOLD','MAINTENANCE','AWAITING_RELEASE']))]);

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
