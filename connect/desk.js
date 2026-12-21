'use strict';
const dispatchDesk=(()=>{
 const call=async(s,body)=>(await api('/rest/v1/rpc/mc_dispatch_desk',s.token,body)).json();
 const clock=t=>new Date(t).toISOString().slice(11,16)+' UTC';
 const form=$('deskReply'),input=$('deskBody');
 function clear(){watchBoard.clear();
   for(const id of ['deskPanel','deskKey','deskRequests','deskArrival','deskReply'])$(id).hidden=true;
   for(const id of ['deskFleet','deskQueue','deskHistory','deskStatus','deskRecipient','deskArrival','deskKey','deskNotice'])write(id,'');
   input.readOnly=false;input.value='';$('deskSend').disabled=false;$('deskArchive').checked=false;
 }
 function el(box,tag,value){const n=document.createElement(tag);n.textContent=value;box.append(n);return n}
 function button(box,text,handler){const b=el(box,'button',text);b.type='button';b.onclick=handler;return b}
 function open(){
    view('flight');$('deskPanel').hidden=false;$('deskPanel').scrollIntoView({block:'start'});sync(true)
 }
 $('deskKey').onclick=open;
 $('deskHide').onclick=()=>$('deskPanel').hidden=true;
 $('deskRefresh').onclick=()=>sync(true);
 $('deskArchive').onchange=()=>draw(current);
 $('deskCancel').onclick=()=>{form.hidden=true;current.replyId=null};
 $('deskBroadcast').onclick=()=>crewMail.open('*');
 $('deskToolsPad').onclick=()=>$('notesButton').click();
 function arrival(s,r){
   const display=r&&!s.live&&!s.release;
   $('deskArrival').hidden=!display;
   if(!r)return;
   const text='Welcome to '+r.arr+', Captain. ACARS received the flight report for '+r.flight+' ('+r.dep+' → '+r.arr+') at '+clock(r.time)+'.'+(r.block!=null?' Block time '+r.block+' min.':'');
   write('deskArrival',text+' See My Logbook in ACARS for your debrief.');
   if(s.lastReceipt===r.id||s.live||s.release&&Date.parse(s.release.issued_at)>Date.parse(r.time))return;
   s.lastReceipt=r.id;
   const key='arrival:'+s.uid+':'+r.id;
   let read=false;
   try{read=!!sessionStorage.getItem(key)}catch{}
   const next=s.nextDuty;const nextLine=next?' Next duty · '+next.Flight+' · '+next.Departure+' → '+next.Arrival+' · '+next.Day+' '+next.Time+' UK.':'';
   const msg={kind:'dispatch',auto:true,flight:r.flight,id:r.arr,title:'COMPANY ARRIVAL',time:Date.parse(r.time),received:Date.parse(r.time),text:text+nextLine,read,reports:[],seq:s.seq=(s.seq||0)+1};
   Object.defineProperty(msg,'read',{get:()=>read,set:v=>{read=v;try{if(v)sessionStorage.setItem(key,'1')}catch{}}});
   s.messages=[msg,...(s.messages||[])].slice(0,20);mailbox(s)
 }
 function draw(s){
   const d=s.opsDesk;if(!d)return;
   arrival(s,d.receipt);
   const own=d.requests.filter(q=>q.pilot===s.pilot);
   $('deskRequests').hidden=!own.length;write('deskHistory','');
   for(const q of own){
     const item=add('deskHistory','p',q.id.slice(0,8)+' · '+clock(q.time)+' · '+(q.closed?'Closed':q.handler?'With '+q.handler:'Open'));
     el(item,'span',q.text);if(q.reply)el(item,'strong',q.reply)
   }
   $('deskKey').hidden=!d.manager;
   if(!d.manager){watchBoard.clear();$('deskPanel').hidden=form.hidden=true;write('deskFleet','');write('deskQueue','');return}
   const count=d.requests.filter(q=>!q.closed).length;
   write('deskKey','Dispatch desk · '+count+' open');
   write('deskStamp','Updated '+clock(s.opsTime));
   $('deskBroadcast').disabled=!s.crewData?.manager;
   const filtered=watchBoard.summary(s);write('deskFleet',filtered.flights.length?'':d.flights.length?'No matching flights.':'No active flights.');
   for(const f of filtered.flights){
      const card=add('deskFleet','article','');watchBoard.flight(card,f);
      el(card,'strong',f.flight+' · '+f.dep+' → '+f.arr);
      el(card,'p',[f.pilot,f.reg].filter(Boolean).join(' · '));
      el(card,'small',[f.alt!=null?Math.round(f.alt)+' ft':'',f.speed!=null?Math.round(f.speed)+' kt':'',clock(f.stamp)].filter(Boolean).join(' · '));
      if(f.pilot!==s.pilot)button(card,'Message pilot',()=>crewMail.open(f.pilot))
   }
   const queue=filtered.requests;
   write('deskQueue',queue.length?'':count?'No matching requests.':'No outstanding requests.');
   for(const q of queue){
      const card=add('deskQueue','article','');watchBoard.request(card,q);
      el(card,'strong',[q.type.toUpperCase(),q.pilot,q.flight].filter(Boolean).join(' · '));
      el(card,'small',q.id.slice(0,8)+' · '+clock(q.time)+' · '+(q.closed?'Closed':q.handler?'With '+q.handler:'Unclaimed'));
      el(card,'p',q.text);
      if(q.reply)el(card,'p','Reply · '+q.reply);
      if(q.closed||q.handler&&q.handler!==s.pilot)continue;
      const act=(name)=>sync(true,{p_action:name,p_id:q.id});
      if(!q.handler)button(card,'Claim',()=>act('claim'));
      else button(card,'Release',()=>act('release'));
      if(q.pilot!==s.pilot)button(card,'Reply',()=>{
        s.replyId=q.id;input.value=s.opsDrafts?.[q.id]||'';write('deskRecipient','Private reply to '+q.pilot+' · '+q.id.slice(0,8));
        form.hidden=false;input.focus()
      });
      button(card,'Close',()=>{if(confirm('Close this request without a reply?'))act('close')});
   }
 }
 input.oninput=()=>{(current.opsDrafts??={})[current.replyId]=input.value};
 form.onsubmit=e=>{e.preventDefault();if(input.value.trim()&&current.replyId)sync(true,{p_action:'reply',p_id:current.replyId,p_body:input.value.trim()})};
 async function sync(force=false,params={}){
   const s=current;if(!s||s.opsWrite||(!params.p_action&&(s.opsReading||document.hidden||!force&&Date.now()-s.opsTime<30000)))return;
   const seq=s.opsSeq=(s.opsSeq||0)+1;s.opsReading=true;
   if(params.p_action){input.readOnly=true;s.opsWrite=true;$('deskSend').disabled=true}
   try{
      const d=await call(s,params);if(d.manager&&s===current&&!params.p_action)await watchBoard.load(s);
      if(s!==current||seq!==s.opsSeq)return;
      if(d.state!=='ok'){
        if(['denied','offline'].includes(d.state)){clear();s.opsDesk=null}
        write('deskStatus',d.state==='busy'?'Already claimed or closed. Refresh the queue.':'Action unavailable. Refresh and try again.');return
      }
      s.noDesk=false;s.opsTime=Date.now();s.opsDesk=d;
      if(params.p_action){
        if(s.replyId===params.p_id){form.hidden=true;s.replyId=null}
        write('deskStatus',params.p_action==='reply'?'Reply sent and request closed.':'Request updated.');
        if(params.p_action==='reply')crewMail.sync(true)
      }else write('deskStatus','');
      draw(s)
   }catch(e){
      if(current!==s||seq!==s.opsSeq)return;
      s.opsTime=Date.now();s.opsDesk=null;watchBoard.clear();
      if(e.message==='404')s.noDesk=true;
      write('deskStatus','Dispatch unavailable. Refresh before retrying.');write('deskFleet','');write('deskQueue','')
   }finally{if(current===s&&seq===s.opsSeq){input.readOnly=false;s.opsReading=s.opsWrite=false;$('deskSend').disabled=false}}
 }
 async function transmit(s,body,category){
    let ref=null,discord=false;
    if(!s.noDesk){
      try{
        const d=await call(s,{p_action:'open',p_body:body,p_category:category||$('msgType').value||'company'});
        if(d.state!=='ok')throw Error(d.state==='slow'?'429':'failed');
        ref=d.reference;
      }catch(e){if(e.message!=='404')throw e}
    }
    if(current!==s)return;
    try{discord=(await (await api('/functions/v1/connect-telex',s.token,{message:body})).json()).delivered}catch(e){if(!ref)throw e}
    if(!ref&&!discord)throw Error();
    if(s!==current)return;
    if(ref)sync(true);
    const status=ref?'Dispatch '+ref.slice(0,8)+(discord?' · Discord delivered':' · Discord unconfirmed'):'Discord delivered · Desk unavailable';
    write('deskNotice',status);return status
 }
 return {sync,clear,transmit,arrival,redraw(){if(current?.opsDesk)draw(current)}}
})();

