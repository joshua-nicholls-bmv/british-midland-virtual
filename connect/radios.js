'use strict';
const radioPanel=(()=>{
    let reading=null,pending=false,epoch=0,timer,band='departure',hits=[],overlay=false,lastFetch=0,loading,feed,history=new Map();
    const names=['','ATIS','Delivery','Ground','Tower','Approach','Control','Oceanic'];
    const valid=n=>Number.isInteger(n)&&n>=118000&&n<=136990&&n%5===0&&n%25!==20;
    const fmt=n=>valid(n)?(n/1000).toFixed(3):'—';
    const parse=text=>{const t=text.trim().replace(',','.');return /^\d{3}(\.\d{1,3})?$/.test(t)?Math.round(Number(t)*1000):/^\d{6}$/.test(t)?Number(t):0;};
    const ready=n=>!pending&&reading?.token&&Date.now()-reading.time<45000&&valid(reading.active[n-1])&&valid(reading.standby[n-1]);
    const visible=()=>current&&!document.hidden&&!$('radios').hidden;
    function panel(){
        for(const n of [1,2]){
            write('a'+n,fmt(reading?.active[n-1]));
            write('s'+n,fmt(reading?.standby[n-1]));
            $('swap'+n).disabled=!ready(n);
            $('manualRadio').querySelector('button[value="'+n+'"]').disabled=!ready(n);
            for(const b of document.querySelectorAll('[data-com="'+n+'"]'))b.disabled=!ready(n);
        }
        $('radioRefresh').disabled=pending;$('setSquawk').disabled=pending||!reading?.token||Date.now()-reading.time>=45000;
        write('xpdr','Squawk '+(reading?.squawk||'—'));
        write('radioTime',reading?'Read '+timeLabel(reading.time):'');
    }
    async function request(action='radio_read',value=''){
        if(pending||!visible())return;
        const id=++epoch,s=current;
        clearTimeout(timer);pending=true;panel();
        write('radioNotice',action==='radio_read'?'Reading cockpit…':'Waiting for simulator readback…');
        try{
            const data=JSON.parse(await desktop(s,action,value));
            if(id!==epoch||current!==s)return;
            reading=data.active&&data.standby?{...data,time:Date.now()}:null;
            write('radioNotice',data.message||'Paired · Standby tuning enabled');
        }catch(e){
            if(id!==epoch)return;
            reading=null;
            write('radioNotice',action==='radio_read'?'No radio link. Pair in Devices and connect the updated desktop app to MSFS.':'Change unconfirmed. Check your cockpit before retrying.');
        }finally{
            if(id===epoch){
                pending=false;panel();
                if(reading&&visible())timer=setTimeout(()=>request(),12000);
            }
        }
    }
    function tune(n,khz,swap=false){
        if(!ready(n))return;
        if(!swap&&!valid(khz)){write('radioNotice','Enter a valid COM channel between 118.000 and 136.990 MHz.');return;}
        const target=swap?reading.standby[n-1]:khz;
        if(!swap&&!confirm('Set COM'+n+' standby to '+fmt(target)+' MHz?'))return;
        if(ready(n))request(swap?'radio_swap':'radio_set',reading.token+':'+n+(swap?'':':'+khz));
    }
    $('squawkForm').onsubmit=e=>{e.preventDefault();const code=$('squawk').value;if(!pending&&reading?.token&&Date.now()-reading.time<45000&&/^[0-7]{4}$/.test(code))request('radio_squawk',reading.token+':'+code);};
    $('manualRadio').onsubmit=e=>{e.preventDefault();if(e.submitter)tune(+e.submitter.value,parse($('manualFreq').value));};
    for(const n of [1,2])$('swap'+n).onclick=()=>tune(n,null,true);
    $('radioRefresh').onclick=()=>request();
    $('radioPair').onclick=()=>view('devices');
    const distance=(a,b)=>{
        if(!a||!b)return Infinity;
        const k=Math.PI/180,h=Math.sin((b.lat-a.lat)*k/2)**2+Math.cos(a.lat*k)*Math.cos(b.lat*k)*Math.sin((b.lon-a.lon)*k/2)**2;
        return Math.round(6880.13*Math.asin(Math.min(1,Math.sqrt(h))));
    };
    const usable=()=>feed&&Date.now()-feed.time<180000;
    const coords=t=>Number.isFinite(t.latDeg)&&Math.abs(t.latDeg)<=90&&Number.isFinite(t.lonDeg)&&Math.abs(t.lonDeg)<=180;
    async function load(){
        if(loading)return loading;
        if(Date.now()-lastFetch<60000)return;
        const pilot=current;
        lastFetch=Date.now();
        async function read(name){
            const response=await fetch('https://data.vatsim.net/v3/'+name+'.json',{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(14000)});
            if(!response.ok)throw Error('Feed unavailable');
            return response.json();
        }
        loading=(async()=>{
            try{
                const [d,tx]=await Promise.all([read('vatsim-data'),read('transceivers-data').catch(()=>[])]);
                if(current!==pilot)return;
                const time=Date.parse(d.general.update_timestamp);
                if(!Number.isFinite(time)||time>Date.now()+120000)throw Error();
                const sites=new Map(tx.map(x=>[x.callsign,x.transceivers]));
                const rows=[];
                for(const c of [...d.controllers,...d.atis]){
                    const freq=parse(c.frequency||'');
                    if(!valid(freq)||!c.callsign||!c.facility)continue;
                    const atis=c.facility===1||c.callsign.endsWith('_ATIS');
                    const text=(c.text_atis||[]).join('\n');
                    const prev=history.get(c.callsign);
                    const version=(c.atis_code||'')+text;
                    if(atis)history.set(c.callsign,version);
                    rows.push({call:c.callsign,freq,facility:c.facility,atis,text,code:c.atis_code,
                        changed:atis&&prev!==undefined&&prev!==version,
                        sites:(sites.get(c.callsign)||[]).filter(coords).map(t=>({lat:t.latDeg,lon:t.lonDeg}))});
                }
                const traffic=d.pilots.filter(p=>Number.isFinite(p.latitude)&&Number.isFinite(p.longitude)).map(p=>({lat:p.latitude,lon:p.longitude,call:p.callsign,heading:p.heading,alt:p.altitude}));
                feed={time,rows,traffic,sites:tx.length>0};
            }catch{if(current===pilot)feed=null;}
            finally{if(current===pilot){loading=null;render();if(overlay)movingMap.draw();}}
        })();
        return loading;
    }
    function sorted(){
        if(!usable())return [];
        const {plane,points}=movingMap.chartData();
        const near=plane||points[0];
        return feed.rows.map(c=>{
            let nm=Infinity,site=null;
            for(const p of c.sites){
                const range=distance(p,near);
                if(range<nm){nm=range;site=p;}
            }
            return {...c,nm,site};
        }).sort((a,b)=>a.nm-b.nm||a.call.localeCompare(b.call));
    }
    function routeDistance(p,points){
        let best=Infinity;
        for(let i=1;i<points.length;i++){
            const a=points[i-1],b=points[i],cos=Math.cos(p.lat*Math.PI/180);
            const x=(((a.lon-p.lon)+540)%360-180)*cos,y=a.lat-p.lat;
            const dx=(((b.lon-a.lon)+540)%360-180)*cos,dy=b.lat-a.lat;
            const t=Math.max(0,Math.min(1,-(x*dx+y*dy)/(dx*dx+dy*dy||1)));
            best=Math.min(best,60*Math.hypot(x+t*dx,y+t*dy));
        }
        return best;
    }
    function matches(c,icao){return icao&&(c.call.startsWith(icao+'_')||(/^K[A-Z]{3}$/.test(icao)&&c.call.startsWith(icao.slice(1)+'_')));}
    function render(){
        if(!visible())return;
        const {plane,points,from,to}=movingMap.chartData();
        const dep=from||current.airports?.[0],arr=to||current.airports?.[1];
        const q=$('findStation').value.trim().toUpperCase();
        for(const b of document.querySelectorAll('[data-band]'))b.setAttribute('aria-pressed',String(!q&&band===b.dataset.band));
        write('stationsOnline','');
        write('feedTime',usable()?'VATSIM · '+timeLabel(feed.time):'');
        if(!usable()){write('feedHint',loading?'Checking VATSIM…':'No fresh VATSIM feed. Retrying automatically.');return;}
        const rows=sorted().filter(c=>{
            if(q)return c.call.includes(q)||fmt(c.freq).includes(q);
            if(band==='departure')return matches(c,dep);
            if(band==='arrival')return matches(c,arr);
            if(band==='atis')return c.atis&&(matches(c,dep)||matches(c,arr)||c.nm<=100);
            if(band==='route')return c.facility>=5&&c.sites.some(p=>routeDistance(p,points)<=100);
            return c.nm<=150;
        });
        if(!q&&['departure','arrival'].includes(band))rows.sort((a,b)=>a.facility-b.facility);
        const hint=q?'Search results':band==='route'?'Within 100 NM of the plotted route':band==='nearby'?'Within 150 NM':band==='atis'?'Route airports and stations within 100 NM':(band==='departure'?dep:arr)||'No airport selected';
        write('feedHint',hint+' · '+(rows.length?('Showing '+Math.min(40,rows.length)+' of '+rows.length):'No matching stations')+
            (!feed.sites?' · Transceiver locations unavailable':plane?' · From aircraft':points.length?' · From departure':''));
        for(const c of rows.slice(0,40)){
            const card=add('stationsOnline','article','');
            const bar=document.createElement('div');bar.className='row';
            const title=document.createElement('strong');title.textContent=c.call+'  ·  '+fmt(c.freq);
            bar.append(title);
            for(const n of [1,2]){
                const b=document.createElement('button');b.textContent='COM'+n+' STBY';b.dataset.com=n;b.disabled=!ready(n);
                b.onclick=()=>{if(usable()&&feed.rows.some(x=>x.call===c.call&&x.freq===c.freq))tune(n,c.freq);};bar.append(b);
            }
            card.append(bar);
            const sub=document.createElement('small');
            sub.textContent=[names[c.facility]||'Station',c.code?'Info '+c.code:'',c.changed?'ATIS changed':'',c.site?c.nm+' NM':''].filter(Boolean).join(' · ');
            card.append(sub);
            if(c.atis&&c.text){const p=document.createElement('p');p.textContent=c.text;card.append(p);}
        }
    }
    async function atis(id){
        await load();
        const rows=usable()?feed.rows.filter(c=>c.atis&&matches(c,id)):[];
        return {type:'atis',text:rows.map(c=>[c.call+' · '+fmt(c.freq),c.code?'Information '+c.code:'',c.text||'No text available'].filter(Boolean).join('\n')).join('\n\n')||
            (usable()?'No online ATIS for '+id:'VATSIM data unavailable.')};
    }
    for(const b of document.querySelectorAll('[data-band]'))b.onclick=()=>{band=b.dataset.band;writeSearch('');};
    function writeSearch(q){$('findStation').value=q;render();}
    $('findStation').oninput=render;
    function plot(ctx,screen,plane){
        hits=[];
        if(!overlay||!usable())return;
        const origin=plane||movingMap.chartData().points[0];
        if(!origin)return;
        ctx.save();ctx.font='bold 11px system-ui';ctx.textAlign='left';
        const own=current.live?.atc_callsign||current.live?.flight_number;
        for(const p of feed.traffic){
            if(p.call===own||distance(p,origin)>100)continue;
            const [x,y]=screen(p);
            const company=/^(BMA|BMR|ECV)\d/.test(p.call);
            ctx.save();ctx.translate(x,y);ctx.rotate((p.heading||0)*Math.PI/180);
            ctx.fillStyle=company?'#ff5566':'#98b1cc';ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(4,5);ctx.lineTo(0,3);ctx.lineTo(-4,5);ctx.closePath();ctx.fill();ctx.restore();
            if(company){ctx.fillStyle='#ff5566';ctx.fillText(p.call,x+6,y);}
        }
        for(const c of sorted()){
            if(!c.site||c.nm>180)continue;
            const [x,y]=screen(c.site);
            if(x<0||y<0||x>$('chart').clientWidth||y>$('chart').clientHeight)continue;
            const group=hits.find(g=>Math.abs(g.x-x)<86&&Math.abs(g.y-y)<30);
            if(group)group.calls.push(c.call);else hits.push({x,y,calls:[c.call]});
        }
        for(const g of hits){
            ctx.fillStyle='#084d59';ctx.fillRect(g.x-5,g.y-12,83,24);ctx.fillStyle='#adf5da';
            ctx.fillText(g.calls.length>1?g.calls.length+' stations':g.calls[0],g.x,g.y+4,74);
        }
        ctx.restore();
    }
    $('vatsimMap').onclick=()=>{
        overlay=!overlay;$('vatsimMap').setAttribute('aria-pressed',String(overlay));
        write('mapAtc',overlay?'Tap a station label to view frequencies · Traffic within 100 NM · Red denotes BMA, BMR or ECV callsigns':'');
        if(overlay)load();movingMap.draw();
    };
    $('chart').addEventListener('click',e=>{
        if(!overlay||!usable())return;
        const hit=hits.find(g=>e.offsetX>=g.x-9&&e.offsetX<=g.x+82&&Math.abs(g.y-e.offsetY)<16);
        if(!hit)return;
        if(hit.calls.length===1){view('radios');writeSearch(hit.calls[0]);}
        else{
            write('mapAtc','');
            for(const call of hit.calls){const b=add('mapAtc','button',call);b.onclick=()=>{view('radios');writeSearch(call);};}
        }
    });
    function enter(){
        clearTimeout(timer);
        if(!visible()){epoch++;pending=false;reading=null;panel();return;}
        render();load();request();
    }
    setInterval(()=>{if(visible()||(!document.hidden&&overlay&&!$('flight').hidden)){load();render();}},15000);
    document.addEventListener('visibilitychange',enter);
    function reset(){
        epoch++;clearTimeout(timer);pending=false;reading=feed=loading=null;lastFetch=0;overlay=false;hits=[];history.clear();band='departure';
        $('vatsimMap').setAttribute('aria-pressed','false');$('findStation').value=$('manualFreq').value='';
        for(const id of ['stationsOnline','radioNotice','feedTime','mapAtc','feedHint'])write(id,'');
        panel();
    }
    async function destination(id){
        await load();
        if(!usable())return null;
        return feed.rows.filter(c=>matches(c,id)&&!c.atis).map(c=>({call:c.call,freq:fmt(c.freq),approach:c.facility===5}));
    }
    return {enter,render,reset,atis,plot,destination};
})();
