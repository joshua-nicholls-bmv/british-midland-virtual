import {mountBoard} from './board59.js'
const board=document.getElementById('trafficBoard'),tab=document.getElementById('trafficTab')
let boardApi,loading=false
const shown=()=>board.getClientRects().length&&current
async function sync(){
 if(!shown()){
   if(boardApi){boardApi.destroy();boardApi=null;board.replaceChildren()}
   return
 }
 if(loading||boardApi)return
 loading=true
 try{
   const sdk=await control50.clientLibrary()
   if(!shown())return
   const db=sdk.createClient(endpoint,apiKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'connect-public-traffic'}})
   const host=document.createElement('div')
   board.replaceChildren(host)
   boardApi=mountBoard(host,db,()=>db.from('public_live_operations').select('*').order('flight_number'))
 }catch(e){console.error(e);board.textContent='Live Operations unavailable. Select Live Operations to retry.'}
 finally{loading=false}
}
for(const button of document.querySelectorAll('#opsTabs button,#opArrival')){
 button.addEventListener('click',()=>{
   const active=button===tab
   board.hidden=!active
   tab.setAttribute('aria-pressed',String(active))
   if(active){
     radar.close()
     for(const name of ['map','progress','arrival']){
       document.getElementById(name+'Panel').hidden=true
       document.getElementById(name+'Tab').setAttribute('aria-pressed','false')
     }
   }
   sync()
 })
}
new ResizeObserver(sync).observe(board)
sync()
