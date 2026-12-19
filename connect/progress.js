'use strict';
const progressPanelUI=(()=>{
    const visible=()=>current&&!document.hidden&&(!$('progressPanel').hidden&&!$('flight').hidden||current.live||!$('flight').hidden&&!$('arrivalPanel').hidden);
    let sample,busy=false,last=0,message='';
    const rad=Math.PI/180,wrap=x=>x-360*Math.round(x/360);
    function nm(a,b){
        const h=Math.sin((b.lat-a.lat)*rad/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((b.lon-a.lon)*rad/2)**2;
        return 6880.13*Math.asin(Math.sqrt(Math.min(1,h)));
    }
    function route(points,p){
        if(points.length<2||!p)return null;
        let tod=null,total=0,best=Infinity,along=0,next;
        for(let i=1;i<points.length;i++){
            const a=points[i-1],b=points[i],len=nm(a,b);
            if(len<.01)continue;
            const c=Math.cos(rad*(a.lat+b.lat)/2),x=wrap(b.lon-a.lon)*c,y=b.lat-a.lat;
            const t=Math.max(0,Math.min(1,(wrap(p.lon-a.lon)*c*x+(p.lat-a.lat)*y)/(x*x+y*y)));
            const d=nm(p,{lat:a.lat+y*t,lon:a.lon+wrap(b.lon-a.lon)*t});
            if(d<best){best=d;along=total+t*len;next=points[i+(t>=.999?1:0)]?.name;}
            total+=len;if(/^T[ /]?O[ /]?D$/i.test(b.name))tod=total;
        }
        if(!total)return null;
        return {pct:Math.floor(along/total*100),tod:tod===null?null:tod-along,remaining:total-along,next,offset:best};
    }
    const utc=t=>new Date(t).toISOString().slice(11,16);
    const kg=v=>Number.isFinite(v)?Math.round(v).toLocaleString('en-GB')+' kg':'—';
    function values(id,rows){
        write(id,'');
        for(const [label,value] of rows){
            const n=add(id,'div',label),b=document.createElement('b');
            b.textContent=value||'—';n.append(b);
        }
    }
    function render(){
        if(!current?.live)$('opsSummary').hidden=true;
        if(!visible())return;
        const l=current.live,{plane,points,planned,from,to,match}=movingMap.chartData();
        const age=Date.now()-Date.parse(sample?.time);
        const f=l&&sample?.id===String(l.id)&&age>=-30000&&age<45000?sample:null;
        const track=route(points,plane),off=track&&track.offset>30;
        const remaining=off?nm(plane,points.at(-1)):track?.remaining;
        const speed=l?.ground_speed;
        const hours=track&&!off&&speed>=60&&f?.air!==false&&!/taxi|park|landed|boarding|ground/i.test(l.flight_phase)?remaining/speed:null;
        $('opsSummary').hidden=!plane;
        if(plane){
            write('opRoute',[l.flight_number,from+' → '+to,l.flight_phase].filter(Boolean).join(' · '));
            write('opDist',remaining!=null?Math.round(remaining)+' NM remaining':'');
            write('opEta',hours!=null?'ETA '+utc(plane.time+hours*3600000)+' UTC':'');
            $('opBar').hidden=!track||off;$('opBar').value=track?.pct||0;
            $('opArrival').hidden=!['DESCENT','APPROACH','GO-AROUND'].includes(l.flight_phase);
        }
        write('progressPhase',plane?l.flight_phase||'Tracking':l?'Position unavailable or stale':'Awaiting tracking');
        write('progressRoute',[from||'—',to||'—'].join('   –   '));
        $('routeBar').hidden=!track||off;
        $('routeBar').value=track?.pct||0;
        write('progressNote',!track?'Waiting for a current position and route coordinates.':off?'Away from route · Direct distance only':track.pct+'% · '+(planned?'SimBrief route':'Direct route')+' · Estimates at current ground speed');
        values('tripValues',[['Remaining',remaining!=null?Math.round(remaining)+' NM':null],['Next fix',!off&&track?.next],['Time left',hours!=null?Math.round(hours*60)+' min':null],['ETA · UTC',hours!=null?utc(plane.time+hours*3600000):null]]);
        write('fuelState',!l?'Start tracking in ACARS for live fuel.':f?'ACARS · '+utc(f.time)+' UTC':message||'Waiting for paired ACARS…');
        const projected=hours!=null&&f?.air&&f.rate>0&&Number.isFinite(f.kg)?f.kg-hours*f.rate:null;
        values('fuelValues',[['On board',kg(f?.kg)],['Used since start',kg(f?.used)],['Recent burn',f?.rate?kg(f.rate)+'/h':null],['Est. at arrival',projected<0?'Shortfall '+kg(-projected):kg(projected)]]);
        write('fuelHint',!f?'Pair in Devices and keep desktop ACARS connected.':!Number.isFinite(f.kg)?'No valid fuel reading.':!f.rate?'Burn trend needs at least 90 seconds of continuous airborne readings.':'Estimate uses up to five minutes of fuel readings and current ground speed. Assumes normal simulator speed and unchanged conditions.');
        arrivalDesk.update({remaining,next:!off&&track?.next,pct:!off?track?.pct:null,f,plane,match,hours,projected,eta:hours!=null?utc(plane.time+hours*3600000):null,tod:planned&&!off?track?.tod:null});
        const fuel=match&&current.release.briefing.FuelPlan;
        $('planFuel').hidden=!fuel;write('planValues',fuel||'');
        values('flightTimes',['OUT · Stand','OFF · Take-off','ON · Landing','IN · Stand'].map((label,i)=>{
            const time=Date.parse(f?.times?.[i]);return [label,Number.isFinite(time)?utc(time):null];
        }));
    }
    async function tick(){
        if(!visible())return;
        render();
        const s=current,id=s.live?.id;
        if(!id||busy||!arrivalDesk.canRead()||Date.now()-last<20000)return;
        busy=true;last=Date.now();
        try{
            const data=JSON.parse(await desktop(s,'progress_read'));
            if(current===s&&id===s.live?.id){
                sample=data;message='No current reading for this flight. Check the simulator connection.';
            }
        }catch{
            if(current===s&&id===s.live?.id){sample=null;message='Fuel unavailable. Check your desktop connection.';}
        }finally{busy=false;render();}
    }
    function show(on,arrival=false){if(on||arrival)radar.close();
        $('arrivalPanel').hidden=!arrival;$('arrivalTab').setAttribute('aria-pressed',String(arrival));
        $('progressPanel').hidden=!on;$('mapPanel').hidden=on||arrival;
        $('progressTab').setAttribute('aria-pressed',String(on));$('mapTab').setAttribute('aria-pressed',String(!on&&!arrival));
        if(arrival)arrivalDesk.enter();if(on||arrival)enter();else if(current)movingMap.update();
    }
    function enter(){if(visible()){movingMap.load().then(render);tick();}}
    $('opArrival').onclick=$('arrivalTab').onclick=()=>show(false,true);$('mapTab').onclick=()=>show(false);$('progressTab').onclick=()=>show(true);
    setInterval(tick,5000);document.addEventListener('visibilitychange',enter);
    return {enter,render,arrival:()=>show(false,true),reset(){$('opsSummary').hidden=true;sample=null;last=0;message='';show(false);for(const id of ['progressRoute','progressPhase','tripValues','fuelValues','flightTimes','fuelState','planValues','progressNote','fuelHint'])write(id,'');}};
})();
