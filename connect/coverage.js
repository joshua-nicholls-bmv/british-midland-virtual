'use strict';
const radioPanel=(()=>{
    let overlay=false,lastFetch=0,loading,feed,history=new Map();
    const names=['','ATIS','Delivery','Ground','Tower','Approach','Control','Oceanic'];
    const valid=n=>Number.isInteger(n)&&n>=118000&&n<=136990&&n%5===0&&n%25!==20;
    const fmt=n=>valid(n)?(n/1000).toFixed(3):'—';
    const parse=text=>{const t=text.trim().replace(',','.');return /^\d{3}(\.\d{1,3})?$/.test(t)?Math.round(Number(t)*1000):/^\d{6}$/.test(t)?Number(t):0;};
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
                    if(!valid(freq)||!c.callsign||(!c.facility&&!c.callsign.endsWith('_ATIS')))continue;
                    const atis=c.facility===1||c.callsign.endsWith('_ATIS');
                    const text=(c.text_atis||[]).join('\n');
                    const prev=history.get(c.callsign);
                    const version=(c.atis_code||'')+text;
                    if(atis)history.set(c.callsign,version);
                    rows.push({call:c.callsign,freq,facility:c.facility,atis,text,code:c.atis_code,
                        changed:atis&&prev!==undefined&&prev!==version,
                        sites:(sites.get(c.callsign)||[]).filter(coords).map(t=>({lat:t.latDeg,lon:t.lonDeg}))});
                }
                feed={time,rows,sites:tx.length>0};
            }catch{if(current===pilot)feed=null;}
            finally{if(current===pilot){loading=null;if(overlay)movingMap.draw();}}
        })();
        return loading;
    }
    function matches(c,icao){return icao&&(c.call.startsWith(icao+'_')||(/^K[A-Z]{3}$/.test(icao)&&c.call.startsWith(icao.slice(1)+'_')));}
    async function atis(id){
        await load();
        const rows=usable()?feed.rows.filter(c=>c.atis&&matches(c,id)):[];
        return {type:'atis',text:rows.map(c=>[c.call+' · '+fmt(c.freq),c.code?'Information '+c.code:'',c.text||'No text available'].filter(Boolean).join('\n')).join('\n\n')||
            (usable()?'No online ATIS for '+id:'VATSIM data unavailable.')};
    }
    function enter(){if(current&&!document.hidden&&overlay&&!$('flight').hidden&&!$('mapPanel').hidden)load();}
    setInterval(enter,30000);document.addEventListener('visibilitychange',enter);
    function reset(){feed=loading=null;lastFetch=0;overlay=false;radar.reset();history.clear();$('vatsimMap').setAttribute('aria-pressed','false');write('mapAtc','');}
    async function destination(id){
        await load();
        if(!usable())return null;
        return feed.rows.filter(c=>matches(c,id)&&!c.atis).map(c=>({call:c.call,freq:fmt(c.freq),approach:c.facility===5}));
    }
    return {enter,reset,atis,destination,load,fmt,enabled:()=>overlay,live:()=>usable()?feed:null,
        toggle(on){overlay=on;$('vatsimMap').setAttribute('aria-pressed',String(on));if(on)load();movingMap.draw();}};
})();
