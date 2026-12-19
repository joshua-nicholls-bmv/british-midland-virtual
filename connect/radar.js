'use strict';
const radar=(()=>{
    const colors={DEL:'#2C5AD9',GND:'#4A9C25',TWR:'#D32C00',ATIS:'#F0BC01',APP:'#FF861D',DEP:'#FF861D',CTR:'#2EA78F',FSS:'#2EA78F',FIR:'#3B7E1C',UIR:'#8141CA',WX:'#68d8ff'};
    const layers={areas:true,stations:true,traffic:true,route:true,track:true,weather:false};
    const wrap=x=>x-360*Math.round(x/360),rad=Math.PI/180;
    const type=c=>c.atis?'ATIS':c.call.endsWith('_DEP')?'DEP':['','ATIS','DEL','GND','TWR','APP','CTR','FSS'][c.facility]||'CTR';
    let db,loading,failed=false,source,areas=[],groups=[],hits=[],shapes=[],selected=null,drag=null,wxId=0,nextKey='',spoken=false;
    const callsign=v=>String(v||'').toUpperCase().replace(/\s+/g,'');
    let planes=[],fleet=[],checked=0,loadingFlights=null,failedFlights=false;
    async function refreshFlights(directory=false){
        const s=current;
        if(!s||document.hidden||(!directory&&(!layers.traffic||$('flight').hidden||$('mapPanel').hidden))||loadingFlights||Date.now()-checked<30000)return;
        checked=Date.now();loadingFlights=s;
        try{
            const response=await api('/rest/v1/public_live_operations?select=flight_id,flight_number,departure,arrival,registration,aircraft,atc_callsign,latitude,longitude,heading,pilot_id,pilot_name,flight_phase,altitude,ground_speed,updated_at&flight_number=ilike.BMA*&order=flight_number',s.token);
            const data=await response.json();if(s!==current)return;
            fleet=data.filter(f=>callsign(f.flight_number).startsWith('BMA')).map(f=>({id:f.flight_id,flight:f.flight_number,pilot:[f.pilot_name,f.pilot_id].filter(Boolean).join(' · '),route:f.departure+' → '+f.arrival,type:[f.aircraft,f.registration].filter(Boolean).join(' · '),alt:f.altitude,speed:f.ground_speed,phase:f.flight_phase,label:[f.flight_number,f.departure+' – '+f.arrival,f.registration].filter(Boolean).join(' · '),call:callsign(f.atc_callsign)||callsign(f.flight_number),lat:f.latitude,lon:f.longitude,heading:f.heading,time:Date.parse(f.updated_at)}));
            failedFlights=false;
        }catch{if(current===s){fleet=[];failedFlights=true;}}
        finally{if(loadingFlights===s){loadingFlights=null;flightMail.directory();updateDesk();movingMap.draw();}}
    }
    function traffic(){
        return fleet.filter(p=>p.id!==current?.live?.id&&Math.abs(Date.now()-p.time)<120000);
    }
    let aircraftView=null;
    function trafficDesk(id=''){
        close();
        $('radarTools').hidden=true;
        $('layerKey').setAttribute('aria-expanded','false');
        aircraftView=id;
        $('stationDesk').hidden=false;
        $('stationDesk').scrollTop=0;
        refreshFlights(true);
        updateDesk();
    }
    function updateDesk(){
        const rows=traffic();
        write('fleetKey',failedFlights?'Traffic offline':'BMA traffic · '+rows.length);
        if(aircraftView===null)return;
        const p=rows.find(f=>f.id===aircraftView);
        write('stationBody','');
        write('stationTitle',p?p.flight:'Other BMA flights');
        write('mapRadio',p?p.route:failedFlights?'Company traffic unavailable.':loadingFlights?'Updating…':rows.length?'Select a flight for details.':'No other live BMA flights.');
        if(!p){
            for(const row of rows){
                const btn=add('stationBody','button',row.label);
                btn.className='fleetRow';
                btn.onclick=()=>trafficDesk(row.id);
            }
            return;
        }
        const canSend=/^BMA/i.test(current.live?.flight_number||'')&&Math.abs(Date.now()-Date.parse(current.live.last_heartbeat))<120000;
        if(canSend)add('stationBody','button','Message flight').onclick=()=>{
            if(!traffic().some(row=>row.id===p.id))return updateDesk();
            expand(false);close();flightMail.compose(p.id);
        };
        else add('stationBody','p','Track a BMA flight to send a message.');
        add('stationBody','button','All flights').onclick=()=>trafficDesk();
        for(const [caption,value] of [['Pilot',p.pilot],['Callsign',p.call],['Aircraft',p.type],['Phase',p.phase],['Altitude',number(p.alt,'ft')],['Speed',number(p.speed,'kt')],['Updated',timeLabel(p.time)]]){
            const line=add('stationBody','div','');
            line.className='opLine';
            const tag=document.createElement('small');tag.textContent=caption;
            const detail=document.createElement('strong');detail.textContent=value||'—';
            line.append(tag,detail);
        }
    }
    $('fleetKey').onclick=()=>trafficDesk();



    function load(){
        if(db||loading)return;
        failed=false;
        loading=fetch('airspace.json?v=14').then(r=>r.json()).then(d=>{if(!d.zones)throw Error();db=d;source=null;})
            .catch(()=>{failed=true;}).finally(()=>{loading=null;movingMap.draw();});
    }
    function index(feed){
        if(feed===source)return;
        source=feed;areas=[];nextKey='';
        const byId=new Map(),polys=new Map();
        for(const c of feed.rows){
            const base=c.call.split('_')[0],prefix=c.call.replace(/_[^_]+$/,'');
            const airport=db?.airports[base]?base:db?.aliases[base]||base;
            const entry=db?.airports[airport];
            const point=entry?{lat:entry[1],lon:entry[2]}:c.sites[0];
            if(point){
                if(!byId.has(airport))byId.set(airport,{...point,id:airport,name:entry?.[0],rows:[]});
                byId.get(airport).rows.push(c);
            }
            if(!db||c.atis||c.facility<5)continue;
            const app=c.facility===5;
            const alias=prefix.replace(/_[0-9]+$/,'');
            const upper=!app&&(db.upper[prefix]||db.upper[alias]);
            const ids=app?(db.approach[prefix]||db.approach[alias]||db.approach[base]):upper?upper.flatMap(x=>db.fir[x]||[x]):db.fir[prefix]||db.fir[alias];
            const shade=app?'#EE7901':upper?colors.UIR:colors.FIR;
            for(const id of new Set(ids||[])){
                if(!db.zones[id])continue;
                const key=shade+id;
                if(!polys.has(key)){
                    const rows=[];polys.set(key,rows);
                    for(const polygon of db.zones[id]){
                        const first=polygon[0]?.[0]?.[0];if(first==null)continue;
                        let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
                        const rings=polygon.map(r=>r.map(([lon,lat])=>{
                            const x=first+wrap(lon-first);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,lat);y1=Math.max(y1,lat);
                            return [x,lat];
                        }));
                        areas.push({id,shade,rows,rings,x0,y0,x1,y1,first});
                    }
                }
                polys.get(key).push(c);
            }
        }
        groups=Array.from(byId.values());
        if(selected){
            const calls=new Set(selected.rows.map(c=>c.call));
            selected.rows=feed.rows.filter(c=>calls.has(c.call));list(selected);
        }
    }
    function inside(a,p){
        const x=a.first+wrap(p.lon-a.first),y=p.lat;
        if(x<a.x0||x>a.x1||y<a.y0||y>a.y1)return false;
        let yes=false;
        for(const r of a.rings)for(let i=0,j=r.length-1;i<r.length;j=i++){
            const [u,v]=r[i],[z,w]=r[j];
            if((v>y)!==(w>y)&&x<(z-u)*(y-v)/(w-v)+u)yes=!yes;
        }
        return yes;
    }
    // Project onto the closest planned segment, then sample the next 300 NM.
    function upcoming(plane,points,planned){
        const speed=current.live?.ground_speed;
        const key=[plane?.time,current.live?.id,speed,planned,current.release?.revision,layers.areas].join('/');
        if(key===nextKey)return;
        nextKey=key;const box=$('sectorNext');box.hidden=true;box.replaceChildren();
        if(!layers.areas||!plane||!planned||!(speed>=60)||!areas.length)return;
        const cos=Math.cos(plane.lat*rad);
        let best=Infinity,start=0;
        for(let i=1;i<points.length;i++){
            const a=points[i-1],b=points[i],dx=wrap(b.lon-a.lon)*cos,dy=b.lat-a.lat;
            const x=wrap(plane.lon-a.lon)*cos,y=plane.lat-a.lat;
            const t=Math.max(0,Math.min(1,(x*dx+y*dy)/(dx*dx+dy*dy||1)));
            const error=Math.hypot(x-t*dx,y-t*dy)*60;
            if(error<best){best=error;start=i;}
        }
        if(best>30)return;
        const occupied=new Set(areas.filter(a=>inside(a,plane)).flatMap(a=>a.rows));
        const sectors=areas.filter(a=>a.rows.some(c=>!occupied.has(c)));
        let nm=0,a=plane;
        for(const b of points.slice(start)){
            const dx=wrap(b.lon-a.lon),dy=b.lat-a.lat;
            const len=60*Math.hypot(dx*Math.cos((a.lat+b.lat)*rad/2),dy);
            const count=Math.ceil(len/2);
            for(let i=1;i<=count;i++){
                const distance=nm+len*i/count;
                if(distance>300)return;
                const p={lon:a.lon+dx*i/count,lat:a.lat+dy*i/count};
                const candidates=sectors.filter(s=>inside(s,p));
                if(!candidates.length)continue;
                const rows=[...new Set(candidates.flatMap(s=>s.rows).filter(c=>!occupied.has(c)))],c=rows[0];
                box.hidden=false;
                const btn=add('sectorNext','button','Upcoming ATC · ~'+Math.max(1,Math.round(distance*60/speed))+' min');
                const sub=document.createElement('strong');sub.textContent=c.call+' · '+radioPanel.fmt(c.freq)+(rows.length>1?' +'+(rows.length-1):'');
                btn.append(sub);btn.onclick=()=>open({id:'Upcoming · approximate 2D entry',rows});
                return;
            }
            nm+=len;a=b;
        }
    }
    function paint(ctx,screen,scale,cx,cy,plane,points,planned){
        hits=[];shapes=[];planes=[];refreshFlights(aircraftView!==null);if(aircraftView!==null&&!loadingFlights&&!traffic().some(p=>p.id===aircraftView)&&aircraftView!=='')updateDesk();
        if(!radioPanel.enabled()){write('mapAtc',layers.traffic?(failedFlights?'BMA traffic unavailable':'Live BMA flights · Select an aircraft for details'):'');return;}
        const feed=radioPanel.live();
        if(!feed){
            $('sectorNext').hidden=true;nextKey='';write('mapAtc','Waiting for current VATSIM data.');if(selected)close();return;
        }
        index(feed);upcoming(plane,points,planned);
        const w=$('chart').clientWidth,h=$('chart').clientHeight;
        write('mapAtc','VATSIM · '+timeLabel(feed.time)+(layers.traffic?(failedFlights?' · BMA feed unavailable':' · BMA traffic only'):'')+' · '+(failed?'Boundaries unavailable':!db?'Loading boundaries…':'Tap a station or shaded area · Coverage is approximate'));
        if(!layers.areas)return;
        ctx.save();
        for(const a of areas){
            const shift=360*Math.round((cx-(a.x0+a.x1)/2)/360);
            if(a.x0+shift>cx+w/2/scale||a.x1+shift<cx-w/2/scale)continue;
            if(screen({lat:a.y1,lon:cx})[1]>h||screen({lat:a.y0,lon:cx})[1]<0)continue;
            const path=new Path2D();
            for(const ring of a.rings){
                let first=true;
                for(const [x,lat] of ring){
                    const sx=w/2+(x+shift-cx)*scale,sy=screen({lat,lon:cx})[1];
                    if(first)path.moveTo(sx,sy);else path.lineTo(sx,sy);first=false;
                }
                path.closePath();
            }
            ctx.fillStyle=a.shade+'2b';ctx.strokeStyle=a.shade+'cc';ctx.lineWidth=1.45;
            ctx.fill(path,'evenodd');ctx.stroke(path);shapes.push({path,rows:a.rows});
        }
        ctx.restore();
    }
    function markers(ctx,screen,plane,points){
        const feed=radioPanel.live();
        
        const w=$('chart').clientWidth,h=$('chart').clientHeight;
        ctx.save();ctx.font='bold 11px system-ui';ctx.textAlign='left';
        if(layers.traffic)for(const p of traffic()){
            if(!Number.isFinite(p.lat)||!Number.isFinite(p.lon)||Math.abs(p.lat)>90||Math.abs(p.lon)>180)continue;
            const [x,y]=screen(p);
            if(x<0||y<0||x>w||y>h)continue;
            planes.push({p,x,y});ctx.save();ctx.translate(x,y);ctx.rotate((p.heading||0)*rad);
            ctx.fillStyle='#ff5965';ctx.strokeStyle='#10243b';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(5,6);ctx.lineTo(0,3);ctx.lineTo(-5,6);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
            {ctx.lineWidth=3;ctx.strokeStyle='#071a30';ctx.strokeText(p.call,x+6,y);ctx.fillStyle='#ff7f84';ctx.fillText(p.call,x+6,y);}
        }
        if(!radioPanel.enabled()||!feed){ctx.restore();return;}
        const ends=[points[0]?.name,points.at(-1)?.name,...(current.airports||[])];
        const candidates=layers.stations?[...groups]:[];
        if(layers.weather&&db){
            for(const id of new Set([...ends,...groups.filter(g=>g.rows.some(c=>c.atis)).map(g=>g.id)])){
                const row=db.airports[id];if(!row||candidates.some(g=>g.id===id))continue;
                candidates.push({id,name:row[0],lat:row[1],lon:row[2],rows:[]});
            }
        }
        candidates.sort((a,b)=>Number(ends.includes(b.id))-Number(ends.includes(a.id))||b.rows.length-a.rows.length);
        for(const g of candidates){
            const [x,y]=screen(g);if(x<0||x>w||y<0||y>h)continue;
            const kinds=[...new Set(g.rows.map(type))];
            if(layers.weather&&db?.airports[g.id]&&(ends.includes(g.id)||kinds.includes('ATIS')||!kinds.length))kinds.push('WX');
            const width=Math.max(46,g.id.length*8+10,10+kinds.length*12);
            const left=Math.max(1,Math.min(w-width-1,x-width/2));
            let top=y>60?y-56:y+12;
            if(!$('sectorNext').hidden&&left<200&&top<82)top=82;
            if(planes.some(p=>p.x>left-10&&p.x<left+width+10&&p.y>top-10&&p.y<top+44))continue;
            if(hits.some(b=>left<b.left+b.width+3&&left+width+3>b.left&&Math.abs(top-b.top)<39))continue;
            ctx.fillStyle='#06192ff2';ctx.strokeStyle='#8caabe';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(left+width/2,top+(top<y?34:0));ctx.stroke();
            ctx.beginPath();ctx.roundRect(left,top,width,34,6);ctx.fill();ctx.stroke();
            ctx.fillStyle='white';ctx.textAlign='center';ctx.fillText(g.id,left+width/2,top+13);
            kinds.forEach((k,i)=>{ctx.fillStyle=colors[k];ctx.fillRect(left+(width-kinds.length*12)/2+i*12,top+19,10,10);});
            hits.push({left,top,width,g});
        }
        ctx.restore();
    }
    function list(group){
        write('stationTitle',[group.id,group.name].filter(Boolean).join(' · '));
        write('stationBody','');
        if(db?.airports[group.id]){
            const btn=add('stationBody','button','Request METAR');const report=add('stationBody','p','');
            btn.onclick=async()=>{
                const ticket=++wxId;btn.disabled=true;report.textContent='Checking…';
                const result=await fetchWx(current,group.id,'metar');
                if(ticket===wxId){report.textContent=reportText(result);btn.disabled=false;}
            };
        }
        for(const c of [...group.rows].sort((a,b)=>a.facility-b.facility)){
            const item=add('stationBody','div','');item.style.borderLeft='4px solid '+colors[type(c)];
            const title=document.createElement('strong');title.textContent=c.call+' · '+radioPanel.fmt(c.freq);item.append(title);

            if(c.atis&&c.text){
                const text=document.createElement('p');text.textContent=c.text;item.append(text);
                if('speechSynthesis' in window){
                    const read=document.createElement('button');read.textContent='Read ATIS aloud';
                    read.onclick=()=>{speechSynthesis.cancel();if(spoken){spoken=false;read.textContent='Read ATIS aloud';return;}
                        const speech=new SpeechSynthesisUtterance(c.text);speech.lang='en-GB';spoken=true;read.textContent='Stop reading';
                        speech.onend=speech.onerror=()=>{read.textContent='Read ATIS aloud';spoken=false;};speechSynthesis.speak(speech);};
                    item.append(read);
                }
            }
        }
        if(!group.rows.length)write('mapRadio','No matched online stations.');
    }
    function close(){
        aircraftView=null;
        if(spoken)window.speechSynthesis?.cancel();spoken=false;wxId++;selected=null;$('stationDesk').hidden=true;
        write('stationBody','');write('stationTitle','');write('mapRadio','');
    }
    function open(g){
        if(!radioPanel.live())return;
        close();$('radarTools').hidden=true;$('layerKey').setAttribute('aria-expanded','false');
        selected={...g};$('stationDesk').hidden=false;list(selected);$('stationDesk').scrollTop=0;
        if(g.rows.length)radioPanel.enter();
    }
    $('closeStation').onclick=close;
    $('chart').addEventListener('pointerdown',e=>drag=[e.clientX,e.clientY]);
    $('chart').addEventListener('click',e=>{
        if(drag===false)return;
        const aircraft=planes.filter(b=>Math.hypot(e.offsetX-b.x,e.offsetY-b.y)<18||(e.offsetX>b.x&&e.offsetX<b.x+60&&Math.abs(e.offsetY-b.y)<12));
        if(aircraft.length){
            trafficDesk(aircraft.length===1?aircraft[0].p.id:'');return;
        }
        if(!radioPanel.enabled()||!radioPanel.live())return;
        const x=e.offsetX,y=e.offsetY,hit=hits.find(b=>x>=b.left-4&&x<=b.left+b.width+4&&y>=b.top-5&&y<=b.top+39);
        if(hit)return open(hit.g);
        const ctx=$('chart').getContext('2d'),d=ctx.getTransform().a;
        const rows=[...new Set(shapes.filter(a=>ctx.isPointInPath(a.path,x*d,y*d,'evenodd')).flatMap(a=>a.rows))];
        if(rows.length)open({id:'Sector frequencies',rows});else close();
    });
    function toggle(on){
        close();$('radarInfo').hidden=!on;$('sectorNext').hidden=true;nextKey='';write('mapAtc','');
        if(on)load();radioPanel.toggle(on);
    }
    $('vatsimMap').onclick=()=>toggle(!radioPanel.enabled());
    for(const [key,label] of Object.entries({areas:'ATC coverage',stations:'Airport stations',traffic:'Live BMA flights',weather:'Weather pins',route:'Flight plan',track:'Recorded track'})){
        const row=add('radarChecks','label',''),check=document.createElement('input');check.type='checkbox';check.checked=layers[key];check.id='layer-'+key;row.append(check,label);
        check.onchange=()=>{
            layers[key]=check.checked;
            if(!['track','route','traffic'].includes(key)&&!radioPanel.enabled())toggle(true);
            movingMap.draw();
        };
    }
    for(const [k,v] of Object.entries(colors)){
        const label=add('radarLegend','span',k);label.style.borderLeft='9px solid '+v;
    }
    $('layerKey').onclick=()=>{close();$('radarTools').hidden=!$('radarTools').hidden;$('layerKey').setAttribute('aria-expanded',String(!$('radarTools').hidden));};
    function expand(on){
        $('mapPanel').classList.toggle('expandedMap',on);document.body.classList.toggle('radarOpen',on);
        $('expandMap').setAttribute('aria-pressed',String(on));write('expandMap',on?'Exit full screen':'Full screen');requestAnimationFrame(movingMap.draw);
    }
    $('expandMap').onclick=()=>expand(!$('mapPanel').classList.contains('expandedMap'));
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&current){close();expand(false);}});
    function reset(){write('fleetKey','BMA traffic');fleet=[];checked=0;loadingFlights=null;failedFlights=false;close();expand(false);source=null;areas=[];groups=[];hits=[];shapes=[];nextKey='';$('radarTools').hidden=$('sectorNext').hidden=$('radarInfo').hidden=true;$('layerKey').setAttribute('aria-expanded','false');write('sectorNext','');}
    return {traffic,refreshFlights,paint,markers,layers,reset,close,dragged(e){if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])>6)drag=false;}};
})();
