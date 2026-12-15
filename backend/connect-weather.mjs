// Static assets retain their normal routing. Only this fixed path calls NOAA.
const pending=new Map();
export default {
 async fetch(request,env,ctx){
    const url=new URL(request.url);
    if(url.pathname!=='/connect/api/weather')return env.ASSETS.fetch(request);
    if(request.method!=='GET')return new Response(null,{status:405});
    const id=url.searchParams.get('station'),kind=url.searchParams.get('report');
    if(!/^[A-Z]{4}$/.test(id||'')||!['metar','taf'].includes(kind))return new Response(null,{status:400});
    const key=new Request(url.origin+'/connect/api/weather?station='+id+'&report='+kind);
    const cached=await caches.default.match(key);
    if(cached)return cached;
    if(!pending.has(key.url))pending.set(key.url,(async()=>{
        const upstream=await fetch('https://aviationweather.gov/api/data/'+kind+'?ids='+id+'&format=json',{
            headers:{'User-Agent':'MidlandConnect/1.0 (https://britishmidlandvirtual.co.uk/)','Accept':'application/json'},
            signal:AbortSignal.timeout(9000),redirect:'error'
        });
        if(!upstream.ok)throw Error();
        const rows=upstream.status===204?[]:await upstream.json();
        const row=rows.find(r=>r.icaoId===id);
        const fields=kind==='taf'?['icaoId','rawTAF','issueTime','validTimeTo']:['icaoId','rawOb','obsTime','wdir','wspd','wgst','visib','temp','dewp','altim','fltCat','clouds','wxString'];
        const data=row?Object.fromEntries(fields.map(k=>[k,row[k]])):null;
        const res=Response.json({data},{headers:{'Cache-Control':'public, max-age=60','X-Content-Type-Options':'nosniff'}});
        ctx.waitUntil(caches.default.put(key,res.clone()));
        return res;
    })().finally(()=>pending.delete(key.url)));
    try{return (await pending.get(key.url)).clone();}
    catch{return Response.json({error:'Weather unavailable'},{status:502});}
 }
};
