const escapeText=v=>String(v??'—').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const statuses={reply:'Pilot replied',clarification:'Waiting for pilot',training:'Training referral',cleared:'Accepted',advisory:'Advisory',rejected:'Rejected'}
function reason(r){
 const flags=[]
 if(+r.version===4){
  if(r.partial==='true')flags.push('Partial tracking')
  if(r.touchdown< -550)flags.push(r.touchdown+' fpm touchdown')
  if(r.score!=null&&r.score<65)flags.push('Score '+r.score+'/100')
 }
 return flags.join(' · ')|| (r.pending||r.decision?'Trigger unavailable':'—')
}
async function rows(db){
 const {data,error}=await db.rpc('bmv_review_index81')
 if(error||!Array.isArray(data))throw Error('Review index unavailable')
 return data
}
function style(root){
 const link=document.createElement('link')
 link.rel='stylesheet';link.href='/management/review81.css?v=1'
 root.prepend(link)
}
const status=r=>statuses[r.action]||statuses[r.decision]||(r.pending?'Awaiting review':'Filed')
const day=r=>r.filed?new Date(r.filed).toISOString().slice(0,10):'—'
export async function queue(db,el,go){
 const all=await rows(db),panel=el.closest('.review-queue-panel'),main=panel.parentElement
 const box=document.createElement('div')
 box.className='rc81'
 box.innerHTML='<div class="rc-bar"><h2>Review centre</h2><input type="search" aria-label="Search reports" placeholder="Flight, pilot, airport or reason"></div><div class="rc-bar" role="group" aria-label="Filter reports"></div><div class="rc-list"></div><div class="rc-bar"><button>Previous</button><span role="status"></span><button>Next</button></div>'
 const tabs=box.children[1],list=box.children[2],[back,count,next]=box.lastElementChild.children,search=box.querySelector('input')
 const groups=[all.filter(r=>r.pending),all.filter(r=>r.decision),all]
 let mode=0,page=0
 function draw(){
  const query=search.value.trim().toLowerCase()
  const filtered=groups[mode].filter(r=>[r.flight_number,r.nickname,r.number,r.registration,r.departure,r.arrival,reason(r),status(r)].join(' ').toLowerCase().includes(query))
  Array.from(tabs.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(mode===i)))
  const start=page*15
  list.replaceChildren()
  for(const r of filtered.slice(start,start+15)){
   const row=document.createElement('button')
   row.className='rc-row'
   const e=escapeText
   row.innerHTML='<span><b>'+e(r.flight_number)+'</b><small>'+day(r)+'</small></span><span>'+e(r.nickname)+'<small>'+e(r.number)+'</small></span><span>'+e(r.departure)+' → '+e(r.arrival)+'<small>'+e(r.registration)+'</small></span><span>'+e(reason(r))+'<small>'+e(status(r))+'</small></span><b>'+(r.pending?'Review':'View')+' →</b>'
   row.onclick=()=>go(r.id)
   list.append(row)
  }
  back.disabled=!page;next.disabled=start+15>=filtered.length
  count.textContent=filtered.length?(start+1)+'–'+Math.min(start+15,filtered.length)+' of '+filtered.length:'No matching reports'
 }
 ;['Awaiting review ('+groups[0].length+')','Reviewed','All reports'].forEach((label,i)=>{
  const button=document.createElement('button');button.textContent=label
  button.onclick=()=>{mode=i;page=0;draw()};tabs.append(button)
 })
 search.oninput=()=>{page=0;draw()}
 back.onclick=()=>{page--;draw()};next.onclick=()=>{page++;draw()}
 draw();style(box)
 main.querySelectorAll('.reviews-intro,.review-stats-grid').forEach(x=>x.style.setProperty('display','none','important'))
 panel.replaceChildren(box)
}
export async function report({db,root,f,pages,show,open,go,ask,table,title,msg,utc}){
 const all=await rows(db),current=all.find(r=>r.id===f.id)
 if(!current)throw Error('Report not indexed')
 const history=all.filter(r=>current.pilot_id&&r.pilot_id===current.pilot_id&&Date.parse(r.filed)<Date.parse(current.filed))
 const previous=history.slice(0,5)
 const rates=previous.map(r=>r.rate).filter(x=>x!=null&&Number.isFinite(+x))
 const historyTable=title('Previous five flights')+(rates.length?msg('Average touchdown across '+rates.length+' recorded landings · '+Math.round(rates.reduce((n,x)=>n+Number(x),0)/rates.length)+' fpm'):'')+
 table(['Filed','Flight','Route','Touchdown','Review'],previous.map(r=>[day(r),r.flight_number,r.departure+' → '+r.arrival,r.rate==null?'—':r.rate+' fpm',status(r)]))
 const nav=root.querySelector('nav'),panels=Array.from(root.querySelectorAll('[data-panel]')),action=root.querySelector('#fr-action')
 const stack=document.createElement('div'),side=document.createElement('div'),grid=document.createElement('div')
 grid.className='rc-grid';side.className='rc-side'
 const details=(label,body)=>'<details><summary>'+label+'</summary>'+body+'</details>'
 const facts=root.querySelector('.findings')
 const original=panels[0].innerHTML
 panels[0].replaceChildren(facts)
 side.append(action)
 panels[0].append(...panels[6].childNodes)
 panels[0].insertAdjacentHTML('beforeend',details('Flight and network details',original))
 panels[1].innerHTML=title('Departure')+msg('Off blocks · '+utc(f.off_blocks)+' / Takeoff · '+utc(f.takeoff))+details('Flight details',original)+pages[2]+pages[1]+details('Score breakdown',pages[5])
 const reviewed=history.filter(r=>r.decision).slice(0,5)
 panels[3].innerHTML=historyTable+title('Previous reviews')+(reviewed.length?table(['Filed','Flight','Outcome'],reviewed.map(r=>[day(r),r.flight_number,status(r)])):msg('No earlier decisions recorded.'))+pages[3]
 for(const i of [2,5,6]){panels[i].remove();nav.querySelector('[data-page="'+i+'"]').remove()}
 nav.querySelector('[data-page="1"]').textContent='Flight analysis'
 nav.append(nav.querySelector('[data-page="3"]'))
 stack.style.minWidth='0';stack.append(nav,panels[0],panels[1],panels[4],panels[3])
 grid.append(stack,side);root.append(grid)
 root.classList.add('rc81');style(root);show('0')
 const bar=document.createElement('div');bar.className='rc-bar'
 const pending=all.filter(r=>r.pending&&r.action!=='clarification'&&r.id!==f.id)
 const group=all.filter(r=>!!r.pending===!!current.pending&&!!r.decision===!!current.decision),idx=group.indexOf(current)
 for(const [label,item] of [['← Previous',group[idx-1]],['Next →',group[idx+1]]]){
  const b=document.createElement('button');b.textContent=label;b.disabled=!item
  b.onclick=async()=>{if(!Array.from(root.querySelectorAll('textarea')).some(x=>x.value.trim())||await ask('Discard unsaved notes and leave this report?'))go(item.id)}
  bar.append(b)
 }
 side.prepend(bar)
 const form=action.querySelector('form')
 if(open&&form){
  const select=form.elements.choice,feedback=form.elements.feedback,save=form.querySelector('button')
  select.querySelector('[value="cleared"]').textContent='Accept report'
  const templates=document.createElement('select')
  templates.setAttribute('aria-label','Insert feedback')
  templates.innerHTML='<option value="">Insert feedback…</option>'
  for(const [label,copy] of [['Clarification','Please describe the circumstances around the flagged event.'],['Tracking','Did ACARS disconnect or recover during the flight?'],['Landing','Please describe the approach, weather and touchdown conditions.']])templates.add(new Option(label,copy))
  templates.onchange=()=>{if(templates.value){feedback.value+=(feedback.value?' ':'')+templates.value;templates.value='';feedback.focus()}}
  feedback.closest('label').before(templates)
  if(pending.length){
   const b=document.createElement('button');b.type='submit';b.textContent='Accept & next';b.dataset.next=pending[0].id
   b.disabled=true;select.onchange=()=>b.disabled=select.value!=='cleared';save.after(b)
  }
 }
 const ref=document.createElement('div')
 ref.innerHTML=current.defect?msg('Engineering #'+current.defect+' · '+current.defect_state):details('Refer to Engineering','<label>Technical concern<textarea rows="3" maxlength="1200"></textarea></label><p>Creates an advisory defect. The flight decision stays separate.</p><button>Send referral</button><p role="status"></p>')
 side.append(ref)
 const send=ref.querySelector('button')
 if(send)send.onclick=async()=>{
  const reason=ref.querySelector('textarea').value.trim(),out=ref.querySelector('[role=status]')
  if(reason.length<5){out.textContent='Describe the concern in at least five characters.';return}
  if(send.disabled||!await ask('Send this concern to Engineering for '+f.registration+'?'))return
  send.disabled=true
  try{
   const {data,error}=await db.rpc('bmv_review_refer81',{report_id:f.id,reason})
   if(error||!data)throw error
   ref.textContent='Engineering referral #'+data+' recorded.'
  }catch(e){out.textContent=['No matching current fleet aircraft','Engineering record already exists. Refresh to check.'].includes(e?.message)?e.message:'Referral unconfirmed. Refresh to check.';send.disabled=false}
 }
}