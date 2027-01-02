(async()=>{
'use strict';
const root=document.getElementById('article-page');
const el=(p,t,c,text)=>{const e=document.createElement(t);if(c)e.className=c;if(text)e.textContent=text;p.append(e);return e};
const link=(p,url,c,text)=>{const a=el(p,'a',c,text);a.href=url;return a};
const photo=(p,a)=>{const img=el(p,'img');img.alt=a.id===38?'British Midland Boeing 737-800 G-BMFJ, The City of Hereford, in flight':'';img.src=a.image;return img};
const date=a=>new Date(a.published+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
const topic=a=>a.tags?.includes('Destinations')?'Destinations':a.category;
const pretty=a=>({Development:'ACARS & website',Partnership:'Partnerships'}[topic(a)]||topic(a));
const url=a=>'/article/?id='+a.id;
const id=Number(new URLSearchParams(location.search).get('id'));
const error=message=>{root.replaceChildren();const box=el(root,'div','container empty-story');el(box,'h1','',message);link(box,'/news/','back-news','← Back to the newsroom')};
try{
 const res=await fetch('/assets/data/news.json',{cache:'no-cache'});
 if(!res.ok)throw Error();
 const all=await res.json(),a=all.find(x=>x.id===id);
 if(!a)return error('Story not found');
 document.title=a.title+' | British Midland Group Newsroom';
 root.replaceChildren();
 const top=el(root,'div','container story-top');
 link(top,'/news/','back-news','← Newsroom');
 const tools=el(top,'div','share-tools');
 const copy=el(tools,'button','','Copy link');copy.type='button';
 copy.onclick=async()=>{const address=new URL(url(a),location.origin).href;
 try{await navigator.clipboard.writeText(address);copy.textContent='Copied ✓';setTimeout(()=>copy.textContent='Copy link',2200)}
 catch{const input=tools.querySelector('input')||el(tools,'input');input.setAttribute('aria-label','Article link');input.value=address;input.select()}};
 const article=el(root,'article','container');
 const hero=el(article,'header','story-head');
 const info=el(hero,'div','story-title');
 link(info,'/news/?category='+encodeURIComponent(topic(a).toLowerCase()),'section-label',pretty(a));
 el(info,'h1','',a.title);
 const meta=el(info,'div','story-meta');el(meta,'time','',date(a)).dateTime=a.published;
 const prose=el(article,'div','story-text');
 el(prose,'p','intro',a.summary);
 for(const paragraph of a.content){
 if((id===40||id===41) && /^<strong>[^<]+<\/strong>$/.test(paragraph)){
 const h=el(prose,'h2','',paragraph.slice(8,-9));h.style.cssText='margin:1.6em 0 .55em;font-size:1.3em;line-height:1.3';continue;
 }
 const p=el(prose,'p');p.innerHTML=paragraph;
 }
 const minutes=Math.max(1,Math.ceil(prose.textContent.trim().split(/\s+/).length/210));
 el(meta,'span','',minutes+' min read');
 const media=el(hero,'div','story-photo');const lead=photo(media,a);lead.fetchPriority='high';
 if(id===41){lead.alt="Midland Connect BETA off-duty home";lead.style.objectFit="contain";media.style.background="#071c34"}
 if(id===40){lead.style.objectFit='contain';lead.style.objectPosition='center';lead.alt='British Midland Engineering — Keeping the fleet flying. A support jet above the clouds.';media.style.background='#001127'}
 const by=el(prose,'div','story-by');el(by,'strong','',a.author);
 link(by,'/news/','back-news','All news →');
 const related=all.filter(x=>x.id!==id&&!x.hidden);
 const rank=x=>Number(topic(a)===topic(x))*4+Number(a.tags?.some(t=>t!=='Network'&&x.tags?.includes(t)))*2;
 related.sort((x,y)=>rank(y)-rank(x)||y.published.localeCompare(x.published));
 const more=el(root,'aside','container other-news');el(more,'h2','','More from the newsroom');
 const cards=el(more,'div','other-grid');
 for(const r of related.slice(0,3)){
 const card=link(cards,url(r),'more-card');photo(card,r).loading='lazy';
 const b=el(card,'div');el(b,'span','',pretty(r)+' · '+date(r));el(b,'h3','',r.title);
 }
}catch{error('We couldn’t load this story. Please refresh the page.')}
})();
