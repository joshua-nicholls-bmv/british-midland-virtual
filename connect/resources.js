'use strict';
const resourceDesk=(()=>{
 const list=$('rdList'),reader=$('rdReader'),content=$('rdContent'),search=$('rdSearch'),type=$('rdType'),special=$('rdSpecial'),filter=$('rdFilter'),status=$('rdStatus');
 const guides={bmacarsSetup:'Getting started with ACARS',firstFlight:'First flight',vatsim:'VATSIM first flight',sayintentions:'SayIntentions.AI',support:'Crew support',team:'Management team'};
 const installer='https://github.com/joshua-nicholls-bmv/British-Midland-ACARS-Releases/releases/latest';
 const node=(root,tag,label='')=>{const n=document.createElement(tag);n.textContent=label;root.append(n);return n};
 function button(root,name,action){const b=node(root,'button',name);b.onclick=action;return b}
 function link(root,name,url){const a=node(root,'a',name);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
 let items=[],tab='Liveries',request,serial=0,url='',pins=[],loaded=0,originButton;
 const key=name=>'crew.'+current.uid+'.'+name;
 function read(name){try{const v=JSON.parse(localStorage.getItem(key(name)));if(Array.isArray(v))return v}catch{}return []}
 function save(name,v){try{localStorage.setItem(key(name),JSON.stringify(v))}catch{status.textContent='Browser storage unavailable. Changes last until you leave.'}}
 function close(){
  serial++;content.replaceChildren();if(url)URL.revokeObjectURL(url);url='';
  reader.hidden=true;list.hidden=filter.hidden=status.hidden=false;
 }
 function reset(){search.value='';type.value='';special.setAttribute('aria-pressed','false')}
 function team55(parent,source){
  const hero=node(parent,'div');hero.className='teamHero55';
  node(hero,'small','BRITISH MIDLAND GROUP');node(hero,'h2','Management team');node(hero,'p','Find the right person for your question.');
  const support=button(hero,'Crew support →',()=>{const item=items.find(i=>i.id==='support');if(item)open(item)});
  support.className='help55';
  for(const h of source.querySelectorAll('h3')){
   const group=node(parent,'section');group.className='teamSection55';
   node(group,'h3',h.textContent);
   const cards=node(group,'div');cards.className='people55';
   for(const person of h.nextElementSibling.querySelectorAll('article')){
    const card=node(cards,'article');card.id='rd-'+person.id;card.className='person55';
    const badge=node(card,'span',person.querySelector('.crew-avatar').textContent.trim());badge.className='avatar55';badge.setAttribute('aria-hidden','true');
    const about=node(card,'div');
    node(about,'h4',person.querySelector('h4').textContent);
    node(about,'strong',person.querySelector('strong').textContent);
    node(about,'p',person.querySelector('p:last-child').textContent)
   }
  }
 }


 let pendingGuide85;
 function guide85(id){pendingGuide85=id;const item=items.find(i=>i.tab==="Guides"&&i.id===id&&i.source);if(item&&tab==="Guides"&&!$("resources").hidden){pendingGuide85=null;open(item)}}
 function choose(name){pendingGuide85=null;close();tab=name;reset();render()}
 for(const name of ['Liveries','Documents','Guides','Management team','Support','Saved','Recent'])button($('rdTabs'),name,()=>choose(name));
 for(const [name,hint,page] of [['Download ACARS ↗','Latest Windows installer'],['Fleet liveries','Browse by aircraft','Liveries'],['SOPs & manuals','SOPs and checklists','Documents'],['Pilot guides','Setup and first flight','Guides']]){
  const root=$('quickResources'),a=page?button(root,'',()=>{choose(page);view('resources')}):link(root,'',installer);
  node(a,'strong',name);node(a,'span',hint)
 }
 $('rdChecks').onclick=()=>view('library');
 $('rdBack').onclick=()=>{close();if(tab==='Management team'){filter.hidden=status.hidden=true}else originButton?.focus()};
 $('resourceTools').onclick=()=>view('resources');
 search.oninput=type.onchange=()=>render();
 special.onclick=()=>{special.setAttribute('aria-pressed',String(special.getAttribute('aria-pressed')!=='true'));render()};
 function render(){
  for(const b of $('rdTabs').children)b.setAttribute('aria-pressed',String(b.textContent===tab));
  type.hidden=special.hidden=tab!=='Liveries';
  search.placeholder=tab==='Liveries'?'Search aircraft, registration or name':'Search '+tab.toLowerCase();
  if(!items.length)return;
  if(tab==='Management team'){list.replaceChildren();filter.hidden=status.hidden=true;const team=items.find(x=>x.id==='team');if(team)team55(list,team.source);else node(list,'p','Directory unavailable.');return}
  filter.hidden=status.hidden=false;
  const recent=read('recent53'); const q=search.value.trim().toLowerCase();
  const results=items.filter(i=>(tab==='Saved'?pins.includes(i.id):tab==='Recent'?recent.includes(i.id):i.tab===tab)&&(!type.value||i.group===type.value)&&(special.getAttribute('aria-pressed')==='false'||i.special)&&(i.group+' '+i.name+' '+(i.source?.textContent||'')).toLowerCase().includes(q));
  list.replaceChildren();status.textContent=results.length+' of '+items.filter(i=>tab==='Saved'?pins.includes(i.id):tab==='Recent'?recent.includes(i.id):i.tab===tab).length+' resources';
  if(!results.length){node(list,'p',tab==='Saved'&&!pins.length?'Use the star beside a resource to save it on this device.':tab==='Recent'&&!recent.length?'Open a document, guide or livery to find it here next time.':'No matches. Try another search.');button(list,'Clear filters',()=>choose(tab));return}
  if(tab==='Recent')results.sort((a,b)=>recent.indexOf(a.id)-recent.indexOf(b.id));for(const group of tab==='Recent'?['Recently opened']:[...new Set(results.map(i=>i.group))].sort()){
   const rows=tab==='Recent'?results:results.filter(i=>i.group===group);
   node(list,'h3',group+' · '+rows.length);
   const block=node(list,'div');block.className='rdBlock';
   for(const i of rows){
    const row=node(block,'div'),title=node(row,'div');
    node(title,'strong',i.name);if(i.special)node(title,'small','Special livery');
    if(i.href)link(row,i.id==='installer'?'Download ↗':'Flightsim.to ↗',i.href);
    else button(row,i.file?'Read PDF':'Open →',e=>{originButton=e.currentTarget;open(i)});
    row.children[1].addEventListener('click',()=>save('recent53',[i.id,...read('recent53').filter(x=>x!==i.id)].slice(0,12)));const star=button(row,'',()=>{pins=pins.includes(i.id)?pins.filter(k=>k!==i.id):[i.id,...pins];save('pins',pins);if(tab==='Saved')render();else paint()});
    function paint(){const on=pins.includes(i.id);star.textContent=on?'★':'☆';star.setAttribute('aria-label','Save '+i.name);star.setAttribute('aria-pressed',String(on))}
    paint()
   }
  }
 }
 async function enter(){
  if(!current)return;
  pins=read('pins');render();
  if(request||Date.now()-loaded<300000)return;
  close();items=[];list.replaceChildren();status.textContent='Loading pilot resources…';
  const controller=request=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
  try{
   const response=await fetch('/connect/catalog53.html?v=85',{credentials:'omit',cache:'no-cache',signal:controller.signal});
   if(!response.ok)throw Error();
   const html=await response.text();if(request!==controller)return;
   const template=document.createElement('template');template.innerHTML=html;
   const root=template.content,rows=[];
   for(const a of root.querySelectorAll('article[data-aircraft]')){
    const href=a.querySelector('a')?.getAttribute('href'),id=href?.match(/^https:\/\/flightsim\.to\/addon\/(\d+)\//)?.[1],name=a.querySelector('h3')?.textContent.trim();
    if(id&&name)rows.push({id,name,href,group:a.dataset.aircraft,tab:'Liveries',special:/Vixen|Noddy Holder|Polar Express|Lost in New York|Gateway to the Midlands/i.test(name)})
   }
   for(const b of root.querySelectorAll('[data-pilot-download]')){
    const file=b.dataset.pilotDownload;
    if(/^manuals\/[\w.-]+\.pdf$/i.test(file))rows.push({id:file,file,name:(b.querySelector('span')||b).textContent.trim(),group:'Flight documents',tab:'Documents'})
   }
   for(const [id,name] of Object.entries(guides)){
    const source=root.querySelector('[data-hub-page="'+id+'"]'),support=['team','support'].includes(id);
    if(source)rows.push({id,name,source,group:support?'Crew support':'Pilot guides',tab:support?'Support':'Guides'})
   }
   if(!rows.length)throw Error();
   rows.push({id:'installer',name:'ACARS for Windows',href:installer,tab:'Guides',group:'Software'});
   let overrides=[];
   try{overrides=await (await api('/rest/v1/mc_library?select=*',current.token)).json()}catch{}
   if(request!==controller)return;
   for(const r of overrides){
    const i=rows.findIndex(x=>x.id===r.resource_key);
    const pdf=/^manuals\/(connect\/)?[a-zA-Z0-9_.-]+\.pdf$/.test(r.destination);
    if(!pdf&&!/^https:\/\/flightsim\.to\/addon\/\d+\/[A-Za-z0-9_-]+\/?$/.test(r.destination))continue;
    if(i>=0)rows.splice(i,1);
    if(!r.archived)rows.push({id:r.resource_key,name:r.title,group:r.category,special:r.special,...(pdf?{file:r.destination,tab:'Documents'}:{href:r.destination,tab:'Liveries'})})
   }
   const old=type.value;type.replaceChildren(new Option('All aircraft',''));
   for(const g of [...new Set(rows.filter(i=>i.tab==='Liveries').map(i=>i.group))].sort())type.add(new Option(g,g));
   type.value=old;items=rows;loaded=Date.now();render();if(pendingGuide85)guide85(pendingGuide85)
  }catch{
   if(request===controller){status.textContent='The resource library is unavailable. ';button(status,'Retry',enter)}
  }finally{clearTimeout(timer);if(request===controller)request=null}
 }
 // Rebuild guide content without importing Portal scripts, styles or event handlers.
 function copy(source,parent){
  for(const n of source.childNodes){
   if(n.nodeType===3){parent.append(n.data);continue}
   if(n.nodeType!==1||n.matches('script,style,form,iframe,button,svg,template'))continue;
   let el;
   if(n.matches('a')){
    const href=n.getAttribute('href')||'',id=n.dataset.hubLink,hash=href.split('#')[1];
    if(href.startsWith('#')||items.some(i=>i.source&&i.id===id)){
     el=button(parent,'',()=>{
      if(id){const target=items.find(i=>i.id===id);if(target)open(target)}
      if(hash){const person=content.querySelector('#'+CSS.escape('rd-'+hash));person?.scrollIntoView({block:'center'});person?.classList.add('highlight55')}
     })
    }else{
     const dest=new URL(href,location.href);
     if(dest.protocol!=='https:')continue;
     el=link(parent,'',dest.href)
    }
   }else if(n.matches('img')){
    if(!n.getAttribute('src')?.startsWith('/assets/images/'))continue;
    el=node(parent,'img');el.src=n.getAttribute('src');el.alt=n.alt
   }else el=node(parent,n.matches('h2,h3,h4,p,ol,ul,li,details,summary,strong,b,em,br,hr,code,small,span,table,thead,tbody,tr,th,td,blockquote')?n.localName:'div');
   if(n.id)el.id='rd-'+n.id;
   copy(n,el)
  }
 }
 async function open(i){
  close();reader.hidden=false;list.hidden=status.hidden=filter.hidden=true;
  $('rdBack').focus();$('rdBack').scrollIntoView({block:'center'});
  if(i.id==='team'){team55(content,i.source);return}if(i.source){
   if(i.id==='firstFlight'){
    const steps=read('firstFlight');
    const box=node(content,'details');node(box,'summary','First flight checklist');
    ['Sign in to BMAcars','Check route and aircraft availability','Load the simulator at a stand','Prepare your flight in BMAcars','Confirm tracking before leaving the stand','Submit your report and check the logbook'].forEach((task,k)=>{
     const label=node(box,'label'),check=node(label,'input');check.type='checkbox';check.checked=!!steps[k];label.append(task);check.onchange=()=>{steps[k]=check.checked;save('firstFlight',steps)}
    })
   }
   copy(i.source,content);return
  }
  const ticket=serial;
  node(content,'h3',i.name);const msg=node(content,'p','Opening document…');msg.role='status';
  try{
   const blob=await (await api('/storage/v1/object/authenticated/pilot-resources/'+i.file,current.token)).blob();
   if(ticket!==serial)return;
   if(!(await blob.slice(0,5).text()).startsWith('%PDF-'))throw Error();
   if(ticket!==serial)return;
   url=URL.createObjectURL(blob.slice(0,blob.size,'application/pdf'));msg.remove();
   link(content,'Open separately ↗',url);link(content,'Download PDF',url).download=i.file.split('/')[1];
   const frame=node(content,'iframe');frame.title=i.name;frame.src=url
  }catch{if(ticket===serial){msg.textContent='Unable to open this document. Check your connection or sign in again.';button(content,'Retry',()=>open(i))}}
 }
 function clear(){
  pendingGuide85=null;request?.abort();request=null;close();reset();items=[];pins=[];loaded=0;originButton=null;tab='Liveries';
  list.replaceChildren();type.replaceChildren();status.replaceChildren()
 }
 return {guide85,catalogue:()=>items.slice(),enter,clear,choose,support:()=>{choose('Support');view('resources')}}
})();
