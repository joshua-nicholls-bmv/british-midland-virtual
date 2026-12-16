(()=>{
'use strict';
const $=id=>document.getElementById(id);
const topics={all:'All news',group:'Group',operations:'Operations',fleet:'Fleet',destinations:'Destinations',development:'ACARS & website',community:'Community',partnership:'Partnerships'};
const params=new URLSearchParams(location.search);
let topic=(params.get('category')||'all').toLowerCase(),limit=9,items=[];
if(!Object.hasOwn(topics,topic))topic='all';
$('searchNews').value=params.get('q')||'';
$('sortNews').value=params.get('sort')==='asc'?'asc':'desc';
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
function el(parent,t,c,text){
 const e=document.createElement(t);if(c)e.className=c;if(text)e.textContent=text;parent.append(e);return e;
}
function card(host,a,kind){
 const root=el(host,'article','story '+kind),link=el(root,'a');
 link.href='/article/?id='+a.id;
 const img=el(link,'img');img.alt='';if(kind==='regular')img.loading='lazy';img.src=a.image;
 const body=el(link,'div','story-copy'),by=el(body,'div','byline');
 el(by,'span','',kind==='lead'?'Featured':topics[a.section]||a.category);
 const date=el(by,'time','',a.date);date.dateTime=a.published;
 el(body,kind==='regular'?'h3':'h2','',a.title);
 el(body,'p','',a.summary);
 el(body,'span','read','Read story →');
}
function render(){
 const q=$('searchNews').value.trim(),words=q.split(/\s+/).map(clean),desc=$('sortNews').value==='desc';
 const rows=items.filter(a=>(topic==='all'||a.section===topic||a.category.toLowerCase()===topic)&&words.every(w=>a.index.includes(w))).sort((a,b)=>(desc?1:-1)*b.published.localeCompare(a.published));
 for(const b of $('topics').children)b.setAttribute('aria-pressed',b.dataset.category===topic);
 const home=topic==='all'&&!q&&desc;
 const leads=$('leads');leads.hidden=!home;leads.replaceChildren();
 if(home&&rows.length){
 const feature=rows.find(a=>a.featured)||rows[0];
 rows.splice(rows.indexOf(feature),1);card(leads,feature,'lead');
 if(rows.length)card(leads,rows.shift(),'second');
 }
 $('heading').textContent=q?'Search results':home?'Latest stories':topics[topic];
 $('count').textContent=rows.length?(home?'Browse all '+items.length+' stories across the newsroom':rows.length+' '+(rows.length===1?'story':'stories')):'No matching stories. Try another search or reset the filters.';
 $('clearNews').hidden=home;
 const host=$('stories');host.replaceChildren();
 rows.slice(0,limit).forEach(a=>card(host,a,'regular'));
 $('moreNews').hidden=limit>=rows.length;
 $('moreNews').textContent='Load more stories ('+Math.max(0,rows.length-limit)+' remaining)';
}
function refresh(){
 limit=9;const url=new URL(location.href);
 for(const [key,val] of [['category',topic==='all'?'':topic],['q',$('searchNews').value.trim()],['sort',$('sortNews').value==='asc'?'asc':'']])val?url.searchParams.set(key,val):url.searchParams.delete(key);
 history.replaceState(null,'',url);render();
}
async function init(){
 try{
 const response=await fetch('/assets/data/news.json?v=20261216b');if(!response.ok)throw Error();
 items=(await response.json()).filter(a=>!a.hidden).map(a=>{
 const text=new DOMParser().parseFromString(a.content.join(' '),'text/html').body.textContent;
 const section=a.tags?.includes('Destinations')?'destinations':a.category.toLowerCase();
 return {...a,section,date:new Date(a.published+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}),index:clean([a.title,a.summary,a.category,topics[section],...(a.tags||[]),text].join(' '))};
 });
 for(const [key,label] of Object.entries(topics)){
 const b=el($('topics'),'button','',label);b.dataset.category=key;b.onclick=()=>{topic=key;refresh()};
 }
 $('searchNews').oninput=refresh;$('sortNews').onchange=refresh;
 $('clearNews').onclick=()=>{topic='all';$('searchNews').value='';$('sortNews').value='desc';refresh()};
 $('moreNews').onclick=()=>{const first=limit;limit+=9;render();$('stories').children[first]?.querySelector('a').focus({preventScroll:true})};
 render()
 }catch{$('count').textContent='News is temporarily unavailable. Please reload this page.'}
}
init()
})();
