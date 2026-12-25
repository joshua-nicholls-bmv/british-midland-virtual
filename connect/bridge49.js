'use strict';
function connectClient49(url,key,options={}){
 const scope=window.parent;
 if(scope===window||!scope.managementSession49?.(window))throw Error('Open Management from Midland Connect.');
 // Only Connect owns refresh. Never use the independent portal's stored session.
 const storageKey='connect-management-'+crypto.randomUUID();
 const storage={
  getItem(k){
   const session=k===storageKey&&scope.managementSession49(window);
   return session?JSON.stringify(session):null
  },
  setItem(){},removeItem(){}
 };
 return window.supabase.createClient(url,key,{...options,auth:{storage,storageKey,persistSession:true,autoRefreshToken:false,detectSessionInUrl:false}})
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href]');
 if(!link||link.origin!==location.origin)return;
 if(link.pathname.startsWith('/pilot-hub/')){e.preventDefault();parent.view('resources')}
 if(link.pathname.startsWith('/connect/manage/'))link.target='_self'
},true);
