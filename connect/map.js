// North-up moving map. Keep positions in memory only.
const movingMap=(()=>{
    const canvas=$('chart'),ctx=canvas.getContext('2d'), panel=$('flight');
    const airports=new Map(),rad=Math.PI/180;
    let land=[],loading,mode='fit',scale=1,cx=0,cy=0,identity='',track=[],busy=false,latest='',historyError=false;
    const valid=p=>p&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&Math.abs(p.lat)<=90&&Math.abs(p.lon)<=180;
    const coords=r=>({lat:r.latitude,lon:r.longitude,time:Date.parse(r.recorded_at||r.last_heartbeat)});
    const wrap=x=>x-360*Math.round(x/360);
    const merc=lat=>Math.asinh(Math.tan(Math.min(85,Math.max(-85,lat))*rad))/rad;
    const project=(p,ref)=>[ref+wrap(p.lon-ref),merc(p.lat)];
    function clear(){
        if(base){base.remove();base=tiles=null;loaded=false;$('credit').hidden=true;}identity='';track=[];latest='';mode='fit';historyError=false;
        ctx.clearRect(0,0,canvas.width,canvas.height);
        write('mapInfo','');write('course','');
    }
    async function load(){
        if(loading)return loading;
        loading=Promise.allSettled(['network-land.geojson','network.json'].map(async file=>{
            const data=await (await fetch('/assets/data/'+file)).json();
            if(data.features){
                for(const {geometry:g} of data.features){
                    for(const poly of g.type==='Polygon'?[g.coordinates]:g.coordinates)
                        land.push(poly[0].map(([x,y])=>[x,merc(y)]));
                }
            }else{
                for(const a of [...data.routes,...data.cargoHubs,...Object.values(data.hubs)])
                    if(a.icao&&valid(a))airports.set(a.icao,{...a,name:a.icao});
            }
        })).then(draw);
        return loading;
    }
    function chartData(){
        const s=current,l=s.live,b=s.release?.briefing;
        const now=Date.now(),age=now-Date.parse(l?.last_heartbeat);
        const plane=l&&age>=-30000&&age<120000&&valid(coords(l))?coords(l):null;
        const plan=now-Date.parse(s.plan?.filed_at)<86400000?s.plan:null;
        const f=l||plan;
        const match=b&&(age<120000||now-Date.parse(s.release.issued_at)<10800000)&&(!f||(b.Flight===f.flight_number&&b.Departure===f.departure&&b.Arrival===f.arrival&&
            (!f.registration||b.Registration===f.registration)));
        const from=f?.departure||(match&&b.Departure),to=f?.arrival||(match&&b.Arrival);
        let points=match&&Array.isArray(b.Waypoints)?b.Waypoints.filter(valid):[];
        const planned=points.length>2;
        if(!planned)points=[airports.get(from)||points.find(p=>p.name===from),airports.get(to)||points.find(p=>p.name===to)].filter(Boolean);
        return {plane,points,planned,from,to,match};
    }
    // Live Operations tile layer under the Connect flight and VATSIM overlay.
    let base,tiles,detailed=true,loaded=false;
    function layer(){
        if(!window.L||!detailed){$('baseMap').hidden=$('credit').hidden=true;return false;}
        $('baseMap').hidden=false;
        if(!base){
            base=L.map('baseMap',{zoomControl:false,attributionControl:false,zoomSnap:0,zoomAnimation:false,fadeAnimation:false,keyboard:false,dragging:false,touchZoom:false,scrollWheelZoom:false,doubleClickZoom:false,boxZoom:false});
            tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18});
            tiles.on('tileload',()=>{if(!loaded){loaded=true;requestAnimationFrame(draw);}});
            tiles.on('tileerror',()=>{if(!detailed)return;detailed=false;$('detailMap').setAttribute('aria-pressed','false');requestAnimationFrame(draw);});
            tiles.addTo(base);
        }
        base.invalidateSize({pan:false});
        base.setView([Math.atan(Math.sinh(cy*rad))/rad,cx],Math.log2(scale*360/256),{animate:false});
        $('credit').hidden=!loaded;
        return loaded;
    }
    $('detailMap').onclick=()=>{detailed=!detailed;$('detailMap').setAttribute('aria-pressed',String(detailed));if(detailed&&tiles)tiles.redraw();draw();};
    function draw(){
        if(!current||panel.hidden||$('app').hidden)return;
        const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio||1,2);
        if(!w||!h)return;
        canvas.width=w*d;canvas.height=h*d;ctx.scale(d,d);
        const {plane,points,planned,from,to}=chartData();
        const ref=points[0]?.lon??plane?.lon??track[0]?.lon??0;
        const all=[...points,...track,plane].filter(Boolean).map(p=>project(p,ref));
        if(mode==='fit'||(mode==='follow'&&!plane)){
            if(all.length){
                const xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);
                const x=Math.min(...xs),X=Math.max(...xs),y=Math.min(...ys),Y=Math.max(...ys);
                cx=(x+X)/2;cy=(y+Y)/2;
                scale=Math.min((w-92)/Math.max(3,X-x),(h-88)/Math.max(3,Y-y),110);
            }else{cx=-2;cy=merc(52);scale=Math.min(w,h)/40;}
        }else if(mode==='follow'){[cx,cy]=project(plane,cx);}
        const day=document.body.classList.contains('day');
        const detailedBase=layer();if(!detailedBase){ctx.fillStyle=day?'#c6dfec':'#071d33';ctx.fillRect(0,0,w,h);}
        const pos=([x,y])=>[w/2+(x-cx)*scale,h/2-(y-cy)*scale];
        const line=(pts,colour,width,fill=false)=>{
            ctx.beginPath();
            for(const pt of pts)ctx.lineTo(...pos(pt));
            if(fill){ctx.closePath();ctx.fillStyle=day?'#ebf1e5':'#1d3b4d';ctx.fill();}
            ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.stroke();
        };
        if(!detailedBase){const step=scale>55?1:scale>12?5:20;
        for(let x=Math.floor((cx-w/2/scale)/step)*step;x<cx+w/2/scale;x+=step)
            line([[x,-180],[x,180]],'#659abb44',1);
        for(let y=-80;y<=80;y+=step)line([[cx-w/scale,merc(y)],[cx+w/scale,merc(y)]],'#659abb44',1);
        for(let copy=Math.floor((cx-w/2/scale+180)/360);copy<=Math.floor((cx+w/2/scale+180)/360);copy++)
            for(const ring of land)line(ring.map(([x,y])=>[x+copy*360,y]),day?'#91acaa':'#436176',1,true);
        }
        const path=rows=>{
            let x=cx;
            return rows.map(p=>{const xy=project(p,x);x=xy[0];return xy;});
        };
        const course=path(points);
        const screen=p=>pos(project(p,cx));
        radar.paint(ctx,screen,scale,cx,cy,plane,points,planned);
        ctx.setLineDash(planned?[]:[7,6]);
        if(radar.layers.route)line(course,day?'#a31178':'#ff83da',2.5);ctx.setLineDash([]);
        const colour=day?'#006d82':'#52d9ed';
        let part=[];
        for(const point of plane?[...track,plane]:track){
            const delta=point.time-part.at(-1)?.time;
            if(delta>120000||delta<0){
                if(radar.layers.track)line(path(part),colour,3);
                part=[];
            }
            part.push(point);
        }
        if(radar.layers.track)line(path(part),colour,3);
        ctx.font='bold 12px system-ui';ctx.textAlign='center';
        const labels=[];
        for(const i of [0,points.length-1,...points.map((_,i)=>i).slice(1,-1)]){
            if(!radar.layers.route||!points[i])continue;
            const [x,y]=pos(course[i]);
            if(x<0||x>w||y<0||y>h)continue;
            ctx.fillStyle='#f8fbff';ctx.strokeStyle='#142f48';ctx.lineWidth=2;
            ctx.beginPath();ctx.arc(x,y,i===0||i===points.length-1?5:2.5,0,Math.PI*2);ctx.fill();ctx.stroke();
            if(!points[i].name||labels.some(([a,b])=>Math.abs(x-a)<66&&Math.abs(y-b)<23))continue;
            labels.push([x,y]);ctx.lineWidth=4;
            ctx.strokeText(points[i].name,x,y-12);ctx.fillText(points[i].name,x,y-12);
        }
        radar.markers(ctx,screen,plane,points);
        if(plane){
            const [x,y]=pos(project(plane,cx));
            ctx.save();ctx.translate(x,y);ctx.rotate((current.live.heading||0)*rad);
            const jet=new Path2D('M0 -18 Q3 -18 3 -5 L17 4 L17 7 L3 3 L2 12 L7 16 L7 18 L0 16 L-7 18 L-7 16 L-2 12 L-3 3 L-17 7 L-17 4 L-3 -5 Q-3 -18 0 -18Z');
            ctx.fillStyle='#ffcb55';ctx.strokeStyle='#10283f';ctx.lineWidth=2;ctx.fill(jet);ctx.stroke(jet);ctx.restore();
        }
        $('follow').disabled=!plane;
        $('follow').setAttribute('aria-pressed',String(mode==='follow'&&!!plane));
        write('course',planned?'SimBrief waypoints':points.length===2?'Direct line only':'Route unavailable');
        const notes=[from&&to?from+' – '+to:'No route',plane?'Aircraft position received':'No current position'];
        if(plane&&points.length>1){
            const end=points.at(-1);
            const a=Math.sin((end.lat-plane.lat)*rad/2)**2+Math.cos(end.lat*rad)*Math.cos(plane.lat*rad)*Math.sin((end.lon-plane.lon)*rad/2)**2;
            notes.push(Math.round(6880.13*Math.asin(Math.min(1,Math.sqrt(a))))+' NM direct to '+to);
        }
        if(track.length===5000)notes.push('Most recent 5,000 points');
        if(historyError)notes.push('Track history unavailable');
        if(!land.length)notes.push('Coastlines unavailable');
        write('mapInfo',notes.join(' · '));
    }
    async function update(){
        if(!current||panel.hidden||document.hidden)return;
        load();
        const s=current,id=s.live?.id;
        if(identity!==(id||'')){clear();identity=id||'';}
        draw();
        if(!id||busy)return;
        busy=true;
        try{
            const query='flight_track_points?select=latitude,longitude,recorded_at&active_flight_id=eq.'+encodeURIComponent(id)+
                (latest?'&recorded_at=gt.'+encodeURIComponent(latest):'')+'&order=recorded_at.desc&limit=1000';
            const rows=await (await api('/rest/v1/'+query,s.token)).json();
            while(!latest&&rows.length<5000&&rows.length%1000===0&&rows.length&&s===current&&identity===id&&!panel.hidden){
                const cursor=rows.at(-1).recorded_at;
                if(!cursor)break;
                const earlier=await (await api('/rest/v1/'+query+'&recorded_at=lt.'+encodeURIComponent(cursor),s.token)).json();
                if(!earlier.length||earlier.at(-1).recorded_at===cursor)break;
                rows.push(...earlier);
            }
            if(s!==current||id!==identity)return;
            latest=rows[0]?.recorded_at||latest;
            track=track.concat(rows.reverse().map(coords).filter(valid)).slice(-5000);
            historyError=false;
        }catch{if(s===current&&identity===id)historyError=true;}
        finally{busy=false;draw();}
    }
    $('fit').onclick=()=>{mode='fit';draw();};
    $('follow').onclick=()=>{mode='follow';scale=Math.max(40,scale);draw();};
    function zoom(factor){if(mode==='fit')mode='manual';scale=Math.max(1,Math.min(8000,scale*factor));draw();}
    $('closer').onclick=()=>zoom(1.6);
    $('farther').onclick=()=>zoom(1/1.6);
    let drag;
    const pointers=new Map();
    const span=()=>{const [a,b]=pointers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);};
    canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);drag=e;};
    canvas.onpointermove=e=>{
        if(!pointers.has(e.pointerId))return;
        if(pointers.size===2){
            const was=span();pointers.set(e.pointerId,e);drag=null;radar.dragged(e);
            if(was>10&&span()>10)zoom(span()/was);
            return;
        }
        pointers.set(e.pointerId,e);
        if(drag?.pointerId!==e.pointerId)return;
        radar.dragged(e);mode='manual';cx-=(e.clientX-drag.clientX)/scale;cy=Math.min(180,Math.max(-180,cy+(e.clientY-drag.clientY)/scale));drag=e;draw();
    };
    canvas.onlostpointercapture=e=>{pointers.delete(e.pointerId);drag=null;};
    new ResizeObserver(draw).observe(canvas);
    $('mode').addEventListener('click',draw);
    return {update,clear,draw,chartData,load};
})();

