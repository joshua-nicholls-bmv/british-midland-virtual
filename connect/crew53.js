'use strict';
const crew53=(()=>{
 const el=(p,t,v='',c='')=>{const n=document.createElement(t);n.textContent=v;n.className=c;p.append(n);return n};
 const btn=(p,label,fn)=>{const b=el(p,'button',label);b.type='button';b.onclick=fn;return b};
 const time=t=>new Date(t).toLocaleString('en-GB',{timeZone:'UTC',dateStyle:'medium',timeStyle:'short'})+' UTC';
 const dlg=el(document.body,'dialog','','mc53'),head=el(dlg,'div','','head53'),title=el(head,'h2','Notifications'),body=el(dlg,'div');
 dlg.setAttribute('aria-label','Pilot centre');btn(head,'Close',()=>dlg.close());
 const trigger=btn($('app'),'Alerts',()=>open());trigger.id='alerts53';$('refresh').before(trigger);
 const quick=el($('lounge'),'div','','quick53');$('lounge').querySelector('.hero49').after(quick);
 btn(quick,'My reviews',()=>open('reviews'));btn(quick,'Preferences',()=>open('prefs'));
 const tab=btn($('ledger'),'My reviews',()=>open('reviews'));$('ledger').prepend(tab);
 const ask=async(text,action='Confirm')=>{
 const d=el(document.body,'dialog','','mc53 confirm53');d.setAttribute('aria-label','Confirm action');
 el(d,'h2','Confirm action');el(d,'p',text);const row=el(d,'div','','quick53');
 return new Promise(resolve=>{btn(row,'Cancel',()=>d.close());btn(row,action,()=>d.close('yes'));d.onclose=()=>{d.remove();resolve(d.returnValue==='yes')};d.showModal()})
 };
 const get=(s,path,data)=>api('/rest/v1/'+path,s.token,data).then(r=>r.json());
 const read=s=>{try{return JSON.parse(localStorage.getItem('crew.'+s.uid+'.seen53'))||[]}catch{return []}};
 const waiting=s=>(s.review53||[]).filter(r=>r.can_reply);
 function events(s){
 const seen=read(s),rows=[];
 for(const r of s.review53||[])if(r.action!=='reply')rows.push({id:'r'+r.id,label:r.flight+' · '+r.action,date:r.date,go:()=>open('reviews',r.report)});
 for(const a of s.awards53||[])rows.push({id:'a'+a.id,label:'Award · '+a.event_name,date:a.awarded_at,go:()=>{dlg.close();view('ledger');$('tab37').value='Achievements';$('tab37').dispatchEvent(new Event('change'))}});
 if(s.noticeText)rows.push({id:'n'+s.published37,label:'Operations notice · '+s.noticeText,date:s.published37,go:()=>{dlg.close();$('review37').click()}});
 return rows.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).map(x=>({...x,unread:!seen.includes(x.id)}))
 }
 function count(s){
 if(!s||s!==current)return;
 const n=events(s).filter(x=>x.unread).length+($('unread').hidden?0:parseInt($('unread').textContent)||0);
 trigger.textContent='Alerts'+(n?' · '+n:'');trigger.classList.toggle('new53',n>0)
 }
 async function load(s){
 if(!s||current!==s)return;
 if(s.loading53)return s.loading53;
 return s.loading53=(async()=>{
 const [reviews,awards]=await Promise.allSettled([get(s,'rpc/bmv_review_inbox',{}),get(s,'pilot_event_awards?select=id,event_name,awarded_at&pilot_id=eq.'+encodeURIComponent(s.uid)+'&order=awarded_at.desc&limit=30')]);
 if(current!==s)return;
 s.review53=reviews.value;s.awards53=awards.value;
 count(s)
 })().finally(()=>s.loading53=null)
 }
 let serial=0;
 async function open(mode='alerts',report=''){
 const s=current;if(!s)return;
 const id=++serial;body.replaceChildren();
 title.textContent=mode==='reviews'?'My reviews':mode==='prefs'?'Preferences':'Notifications';
 if(!dlg.open)dlg.showModal();
 const nav=el(body,'div','','quick53');
 for(const [name,key] of [['Notifications','alerts'],['My reviews','reviews'],['Preferences','prefs']])btn(nav,name,()=>open(key)).setAttribute('aria-pressed',String(key===mode));
 if(mode==='prefs'){
 el(body,'p','Your saved resources, recent items and first flight checklist are stored on this device.');
 for(const t of ['Saved','Recent'])btn(body,t+' resources',()=>{dlg.close();view('resources');resourceDesk.choose(t)});
 btn(body,'Clear saved preferences',async()=>{
 if(!await ask('Clear saved resources, recent items, first flight progress and read flags on this device? Your flight records and scratchpad will stay intact.','Clear preferences')||current!==s)return;
 try{for(const k of ['pins','recent','recent53','firstFlight','read','seen53','pinned'])localStorage.removeItem('crew.'+s.uid+'.'+k);resourceDesk.clear();if(!$('resources').hidden)resourceDesk.enter();count(s);el(body,'p','Saved preferences cleared.')}catch{el(body,'p','Browser storage unavailable.')}
 });return
 }
 const status=el(body,'p','Checking for updates…');await load(s);
 if(id!==serial||s!==current||!dlg.open)return;
 status.textContent=s.review53?!waiting(s).length?'No replies needed.':waiting(s).length===1?'1 review needs your reply':waiting(s).length+' reviews need your reply':'Reviews unavailable. Reopen My reviews to retry.';
 if(mode==='alerts'){
 btn(body,$('mail37').textContent||'TELEX',()=>{dlg.close();view('telex')});
 if(!s.awards53)el(body,'p','Awards unavailable.');
 if(s.manager53){
 const queue=btn(body,'Management · Checking reviews…',()=>{dlg.close();shell49.route53('reviews')});
 get(s,'pireps?select=id&requires_review=eq.true&limit=101').then(rows=>queue.textContent='Management · '+(rows.length>100?'100+':rows.length)+' reports awaiting review').catch(()=>queue.textContent='Management · Review centre');
 const eng=btn(body,'Engineering · Checking holds…',()=>{dlg.close();shell49.route53('engineering')});
 get(s,'fleet?select=registration&lifecycle_status=eq.CURRENT&operational_status=in.(TECH_HOLD,MAINTENANCE,AWAITING_RELEASE)').then(rows=>eng.textContent='Engineering · '+rows.length+' grounded'+(rows.length?' · '+rows.map(a=>a.registration).join(', '):'')).catch(()=>eng.textContent='Engineering · Review holds')
 }
 const rows=events(s);
 if(rows.length)btn(body,'Mark these updates as read',()=>{try{localStorage.setItem('crew.'+s.uid+'.seen53',JSON.stringify(rows.map(x=>x.id)));count(s);open()}catch{status.textContent='Browser storage unavailable.'}});
 for(const x of rows)btn(body,(x.unread?'● ':'')+x.label+' · '+time(x.date),x.go).className='item53';
 return
 }
 if(!s.review53?.length){if(s.review53)el(body,'p','No flight reviews yet.');return}
 const grouped=new Map();
 for(const r of s.review53){if(!grouped.has(r.report))grouped.set(r.report,[]);grouped.get(r.report).push(r)}
 for(const [key,rows] of grouped){
 const r=rows[0],card=el(body,'details','','item53');card.open=key===report||r.can_reply;
 el(card,'summary',[r.flight,r.route,r.can_reply?'Reply needed':r.action==='reply'?'Awaiting management':r.action].join(' · '));
 for(const v of [...rows].reverse()){el(card,'small',time(v.date)+' · '+(v.action==='reply'?'Your reply':v.action));el(card,'p',v.message||'No comments.')}
 if(!r.can_reply)continue;
 const field=el(card,'textarea');field.maxLength=2000;field.placeholder='Reply to management';field.setAttribute('aria-label','Reply to management');
 const result=el(card,'p');result.role='status';
 const send=btn(card,'Send reply',async()=>{
 const message=field.value.trim();if(!message||!await ask('Send this reply for '+r.flight+'?\n\n'+message,'Send reply')||s!==current)return;
 send.disabled=true;
 try{await get(s,'rpc/bmv_review_update',{report:key,previous:r.id,choice:'reply',note:null,message});if(current===s&&serial===id)open('reviews',key)}
 catch{result.textContent='Reply unconfirmed. Reopen My reviews and check for a new decision before retrying.'}
 })
 }
 }
 function reset(){serial++;for(const d of document.querySelectorAll('dialog.mc53[open]'))d.close();body.replaceChildren();trigger.textContent='Alerts';trigger.classList.remove('new53')}
 new MutationObserver(()=>count(current)).observe($('unread'),{attributes:true,childList:true,subtree:true});
 setInterval(()=>{if(current&&!document.hidden)load(current)},180000);
 return {load,open,reset,ask}
})();

$('library53').onclick=()=>view('resources');
