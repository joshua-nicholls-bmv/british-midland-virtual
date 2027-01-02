import {standardPassword} from './core.js';
// Only applications approved after this release receive automatic messages.
export const welcomeStart='2026-10-15T12:59:42Z';
export function welcomeMessage(a){
 if(a.application_source==='website'&&a.airline==='ECV')return {allowed_mentions:{parse:[]},content:`✈️ **WELCOME TO EUROPEAN CARGO VIRTUAL!**\nYour application has been approved and your account is ready.\n\n**Username:** ${a.pilot_id}\n**Initial password:** ||${standardPassword(a.pilot_id)}||\n\nOpen British Midland Group ACARS and sign in with these details. Keep them private. Contact ECV management if you need help.\n\n**Ready for your first flight?**\nDownload ACARS V2.0 at https://britishmidlandvirtual.co.uk/bmacars/ and sign in to Midland Connect BETA at https://britishmidlandvirtual.co.uk/connect/ for liveries, guides and your logbook. If you need help getting started, contact ECV management in Discord.\n\nWelcome aboard—we look forward to flying with you! ✈️`};
 if(a.application_source==='website')return {allowed_mentions:{parse:[]},content:`✈️ **WELCOME TO BRITISH MIDLAND VIRTUAL!**\nYour application has been approved and your account is ready.\n\n**Username:** ${a.pilot_id}\n**Initial password:** ||${standardPassword(a.pilot_id)}||\n\nOpen British Midland ACARS and sign in with these details. Keep them private. Contact management if you need help.\n\n**Ready for your first flight?**\nDownload ACARS V2.0 at https://britishmidlandvirtual.co.uk/bmacars/ and sign in to Midland Connect BETA at https://britishmidlandvirtual.co.uk/connect/ for liveries, guides and your logbook. If you need help getting started, contact management in Discord.\n\nWelcome aboard—we look forward to flying with you! ✈️`};
 if(a.kind==='link')return {content:`✈️ Your British Midland Virtual account **${a.pilot_id}** is now linked to Discord.\nYour existing password, flight history and account details are unchanged. Welcome aboard!`,allowed_mentions:{parse:[]}};
 if(!/^BMA\d{4}$/.test(a.pilot_id))throw new Error('Invalid welcome pilot ID');
 return {allowed_mentions:{parse:[]},content:`✈️ **WELCOME TO BRITISH MIDLAND VIRTUAL!**\nYour application has been approved and your account is ready.\n\n🔐 **YOUR ACARS LOGIN**\n**Username:** ${a.pilot_id}\n**Initial password:** ||${standardPassword(a.pilot_id)}||\n\nOpen British Midland ACARS and sign in with these details. Keep them private.\nYou can also retrieve your initial details privately with /registration-status.`,embeds:[{title:'🖥️ ACARS V2.0 & MIDLAND CONNECT BETA',color:6714,description:'Our custom-built British Midland ACARS is in full service, connecting pilots, aircraft and operations.',fields:[
 {name:'ACARS V2.0',value:'Dispatch, track and debrief your flight on Windows. https://britishmidlandvirtual.co.uk/bmacars/'},
 {name:'Midland Connect BETA',value:'Use your pilot ID for briefings, messages, resources, your logbook and authorised management tools. https://britishmidlandvirtual.co.uk/connect/'},
 {name:'SAYINTENTIONS — VA INTEGRATION',value:'10% discount code: **SIVAyT6nHEyL**\nOpen SayIntentions → Settings → Virtual Airline → British Midland for our custom announcements, branding and supported UI integrations.'},
 {name:'Plan. Brief. Fly. Track. Review.',value:'Any questions? Contact BMV management in Discord. Enjoy your flights and welcome aboard! ✈️'}
 ],footer:{text:'🇬🇧 British Midland Virtual • The Heart of Britain. Connected to the World'}}]};
}
export async function deliverWelcome(a,{tx,audit,discord}){
 // Commit the attempt before sending: a crash or ambiguous timeout must not resend credentials.
 const claimed=await tx(async db=>{
  await db.query('select pg_advisory_xact_lock(hashtextextended($1,3))',[a.id]);
  const {rows}=await db.query("select id from bmv_registration.applications a where id=$1 and state='complete' and reviewed_at>=$2 and not exists(select 1 from bmv_registration.audit e where e.application_id=a.id and e.event='welcome_dm_attempted')",[a.id,welcomeStart]);
  if(!rows.length)return false;
  await audit(db,a.id,'bot','welcome_dm_attempted');return true;
 });
 if(!claimed)return;
 try{
  const channel=await discord('users/@me/channels','POST',{recipient_id:a.discord_id});
  const message=await discord(`channels/${channel.id}/messages`,'POST',{...welcomeMessage(a),nonce:('w'+a.id.replaceAll('-','')).slice(0,25),enforce_nonce:true});
  await tx(db=>audit(db,a.id,'bot','welcome_dm_sent',{message_id:message.id}));
 }catch(e){
  // Never persist credentials or raw API error bodies. Status remains the private fallback.
  await tx(db=>audit(db,a.id,'bot','welcome_dm_unconfirmed',{status:Number.isInteger(e.status)?e.status:null,fallback:a.application_source==='website'?'website-management':'registration-status'}));
 }
}
