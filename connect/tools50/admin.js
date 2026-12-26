export async function mount(ctx){
 const {local,db,valid}=ctx;
 const el=(p,t,v='',c='')=>{const n=document.createElement(t);n.textContent=v;n.className=c;p.append(n);return n};
 const btn=(p,text,fn)=>{const b=el(p,'button',text);b.type='button';b.onclick=fn;return b};
 const field=(p,label,type='text')=>{const l=el(p,'label',label);const x=el(l,type==='textarea'?'textarea':'input');if(type!=='textarea')x.type=type;return x};
 const status=el(local,'p','','notice');status.role='status';
 const box=el(local,'section','','panel admin53');
 const mode=new URLSearchParams(ctx.query).get('section')||'catalogue';
 const tabs=el(local,'div','','jump51');local.prepend(tabs);
 for(const [label,t] of [['Resources','catalogue'],['Operations notice','notice'],['Audit trail','audit']])btn(tabs,label,()=>ctx.show('admin?section='+t)).setAttribute('aria-pressed',String(t===mode));
 if(mode==='notice'){
 el(box,'h3','ACARS operations notice');
 const {data,error}=await db.from('acars_operations_notice').select('body,published_at').eq('id',1).maybeSingle();
 if(error){status.textContent='Cannot check the current notice.';return}
 const input=field(box,'Displayed in pilot briefings','textarea');input.maxLength=1000;input.value=data?.body||'';
 status.textContent=data?.published_at?'Last published '+new Date(data.published_at).toUTCString():'No current notice';
 const save=btn(box,'Publish notice',async()=>{
 const text=input.value.trim();if(!text||!await crew53.ask('Replace the current ACARS notice for all pilots?\n\n'+text,'Publish notice')||!valid())return;
 save.disabled=true;
 const r=await db.rpc('acars_publish_operations_notice',{notice_body:text});
 status.textContent=r.error?'Publication unconfirmed. Check access and refresh before retrying.':'Published to ACARS briefings.';
 if(!r.error&&valid())refresh(true);
 save.disabled=false
 });return
 }
 if(mode==='audit'){
 el(box,'h3','Management activity');
 const search=field(box,'Filter loaded activity','search'),list=el(box,'div');
 let rows=[],cursor=null;
 const draw=()=>{list.replaceChildren();for(const r of rows.filter(r=>[r.actor_name,r.area,r.event,r.subject].join(' ').toLowerCase().includes(search.value.toLowerCase()))){
 const line=el(list,'div','','line51');el(line,'strong',[r.area,r.event,r.subject].filter(Boolean).join(' · '));el(line,'span',r.actor_name+' · '+new Date(r.recorded_at).toUTCString())}
 if(!list.children.length)el(list,'p','No matching activity.')
 };
 search.oninput=draw;
 const more=btn(box,'Older activity',async()=>{
 more.disabled=true;
 let q=db.from('mc_action_log').select('*').order('id',{ascending:false}).limit(50);if(cursor)q=q.lt('id',cursor);
 const {data,error}=await q;
 if(error){status.textContent='Audit log unavailable. Check database installation and access.';return}
 rows.push(...data);cursor=rows.at(-1)?.id;more.hidden=data.length<50;more.disabled=false;draw()
 });
 status.textContent='Recorded since installation. Open Engineering for the technical history.';
 btn(box,'Engineering history',()=>ctx.show('engineering?tab=audit'));more.click();return
 }
 status.textContent='Loading catalogue…';
 await resourceDesk.enter();
 if(!valid())return;
 const {data,error}=await db.from('mc_library').select('*');
 if(error){status.textContent='Resource editing requires the Connect database update and management access.';return}
 const entries=new Map(resourceDesk.catalogue().filter(i=>i.file||i.tab==='Liveries').map(i=>[i.id,{resource_key:i.id,title:i.name,category:i.group,destination:i.file||i.href,special:!!i.special}]));
 for(const row of data)entries.set(row.resource_key,row);
 if(!entries.size){status.textContent='Catalogue unavailable. Refresh to retry.';return}
 status.textContent='Changes apply to Midland Connect. Archiving hides a resource without deleting its file.';
 const bar=el(box,'div','','jump51'),editor=el(box,'div','','panel');editor.hidden=true;
 const search=field(box,'Find an aircraft, document or registration','search'),list=el(box,'div');
 function draw(){
 list.replaceChildren();
 for(const row of entries.values()){
 if(![row.title,row.category].join(' ').toLowerCase().includes(search.value.toLowerCase()))continue;
 const line=el(list,'div','','line51');el(line,'strong',(row.archived?'Archived · ':'')+row.title);el(line,'span',row.category);btn(line,'Edit',()=>edit(row,row.destination.startsWith('manuals/')))
 }
 }
 search.oninput=draw;draw();
 btn(bar,'Add livery',()=>edit({},false));btn(bar,'Upload PDF',()=>edit({},true));
 function edit(r,pdf){
 editor.hidden=false;editor.replaceChildren();el(editor,'h3',pdf?'Flight document':'Fleet livery');
 const title=field(editor,'Title');title.value=r.title||'';title.maxLength=150;
 const category=field(editor,pdf?'Document group':'Aircraft type');category.value=r.category||(pdf?'Flight documents':'');category.maxLength=60;
 const dest=field(editor,pdf?'PDF · up to 10 MB'+(r.destination?' · leave empty to keep existing file':''):'Flightsim.to download page',pdf?'file':'url');
 if(pdf)dest.accept='application/pdf';else dest.value=r.destination||'';
 const special=field(editor,'Special livery','checkbox');special.checked=!!r.special;special.parentElement.hidden=pdf;
 const archive=field(editor,'Archive this item','checkbox');archive.checked=!!r.archived;archive.parentElement.hidden=!r.title;
 const msg=el(editor,'p');msg.role='status';
 const save=btn(editor,'Save changes',async()=>{
 const file=dest.files?.[0],url=dest.value.trim(),match=url.match(/^https:\/\/flightsim\.to\/addon\/(\d+)\/[A-Za-z0-9_-]+\/?$/);
 if(!title.value.trim()||!category.value.trim()||(!pdf&&!match)){msg.textContent='Check the title, group and download URL.';return}
 if(pdf&&!file&&!r.destination){msg.textContent='Choose a PDF.';return}
 if(file&&(file.size>10485760||await file.slice(0,5).text()!=='%PDF-')){msg.textContent='Select a PDF up to 10 MB.';return}
 const key=r.resource_key||(pdf?'pdf-'+crypto.randomUUID():match[1]);
 if(!r.resource_key&&entries.has(key)){msg.textContent='This download already exists. Edit the existing entry.';return}
 const row={resource_key:key,title:title.value.trim(),category:category.value.trim(),destination:pdf?(file?'manuals/connect/'+crypto.randomUUID()+'.pdf':r.destination):url,special:!pdf&&special.checked,archived:archive.checked,revision:(r.revision||0)+1};
 if(!await crew53.ask((row.archived?'Archive ':'Publish ')+row.title+' in Pilot Resources?')||!valid())return;
 save.disabled=true;
 try{
 if(file){const up=await db.storage.from('pilot-resources').upload(row.destination,file,{contentType:'application/pdf',upsert:false});if(up.error)throw up.error}
 if(!valid())return;
 const table=db.from('mc_library');
 const res=await (r.revision?table.update(row).eq('resource_key',key).eq('revision',r.revision):table.insert(row)).select('resource_key').single();
 if(res.error||!res.data)throw Error();
 if(valid()){resourceDesk.clear();ctx.reload()}
 }catch{msg.textContent='Save unconfirmed. Refresh the catalogue before retrying.';save.disabled=false}
 });
 btn(editor,'Cancel',()=>editor.hidden=true);title.focus()
 }
}
