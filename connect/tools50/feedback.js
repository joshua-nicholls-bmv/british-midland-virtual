export async function mount({local,valid,feedback,updateFeedback}){
 let folder='open',offset=0,busy=false;
 function add(root,tag,text){const n=document.createElement(tag);n.textContent=text;root.append(n);return n}
 function button(root,text,fn){const b=add(root,'button',text);b.type='button';b.onclick=fn;return b}
 const bar=add(local,'div',''), note=add(local,'p',''),list=add(local,'div','');
 note.role='status';
 bar.style.cssText='display:flex;flex-wrap:wrap;gap:8px';
 const tabs=['open','resolved'].map(f=>button(bar,f==='open'?'Open':'Resolved',()=>{if(!busy){folder=f;offset=0;load()}}));
 button(bar,'Refresh',()=>load());
 function lock(flag){busy=flag;for(const b of local.querySelectorAll('button'))b.disabled=flag}
 async function load(action,id){
  if(!valid()||busy)return;
  lock(true);note.textContent=action?'Saving…':'Checking inbox…';
  let changed;
  try{
   if(action){changed=(await feedback({p_action:action,p_id:id})).changed;if(!valid())return;offset=0}
   const data=await feedback({p_action:folder,p_offset:offset});
   if(!valid())return;
   updateFeedback(data.open);
   tabs[0].textContent='Open ('+data.open+')';
   tabs.forEach((b,i)=>{b.setAttribute('aria-pressed',String((i===0)===(folder==='open')));b.style.borderBottom=b.getAttribute('aria-pressed')==='true'?'3px solid #dc2947':''});
   list.replaceChildren();
   note.textContent=changed===false?'Another manager already changed this item.':data.items.length?'Newest first · All times UTC':offset?'No more items.':folder==='open'?'No feedback awaiting review.':'No resolved feedback yet.';
   for(const r of data.items.slice(0,20)){
    const card=add(list,'article','');
    card.style.cssText='border:1px solid #789abb66;border-left:4px solid '+(r.resolved?'#258866':'#2879b9')+';border-radius:12px;padding:16px;margin:12px 0;overflow-wrap:anywhere';
    add(card,'strong',r.pilot+' · '+r.page);
    add(card,'div',new Date(r.submitted).toLocaleString('en-GB',{timeZone:'UTC'})+' UTC');
    add(card,'p',r.message).style.whiteSpace='pre-wrap';
    button(card,r.resolved?'Reopen':'Mark resolved',()=>load(r.resolved?'reopen':'resolve',r.id));
   }
   if(offset)button(list,'Previous',()=>{offset-=20;load()});
   if(data.items.length>20)button(list,'Next',()=>{offset+=20;load()});
  }catch(e){if(valid()){list.replaceChildren();note.textContent='Could not confirm the inbox. Refresh to check access and latest changes.';button(list,'Try again',()=>load())}}
  finally{if(valid())lock(false)}
 }
 await load()
}