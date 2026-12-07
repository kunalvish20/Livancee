import {supabase,configured} from './supabase.js';
let version=0;
let lastError='';
const errString=e=>e?.message||'Unknown error';
async function deadline(promise,ms,label='The server'){let timer;try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(`${label} did not respond within ${Math.ceil(ms/1000)} seconds. Please try again.`)),ms)})])}finally{clearTimeout(timer)}}
async function request(path,{method='GET',body,authenticated=false,timeout=20000,session:knownSession}={}){
 const session=authenticated?(knownSession||await getSession(timeout)):null;
 if(authenticated&&!session?.access_token)throw Error('Please sign in first.');
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),timeout);
 let response;
 try{response=await fetch('/api/v2'+path,{method,signal:controller.signal,headers:{'Content-Type':'application/json',...(session?.access_token?{Authorization:'Bearer '+session.access_token}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})})}
 catch(error){if(error.name==='AbortError')throw Error(`API ${path} did not respond within ${Math.ceil(timeout/1000)} seconds. Please try again.`);throw error}
 finally{clearTimeout(timer)}
 const data=await response.json().catch(()=>({}));if(!response.ok)throw Error(data?.error||`Request failed (${response.status})`);return data;
}
async function getSession(timeout=5000){const {data,error}=await deadline(supabase.auth.getSession(),timeout,'Supabase session');if(error)throw Error(`Supabase session: ${error.message}`);return data?.session||null}
async function currentIdentity(){const session=await getSession();return session?.access_token?await request('/session',{authenticated:true,session,timeout:5000}):null;}
async function downloadBookingDocument(id,document){
 if(!/^[0-9a-f-]{36}$/i.test(String(id)))throw Error('Invalid booking reference');
 if(!['acknowledgement','test-receipt'].includes(document))throw Error('Invalid document');
 const session=await getSession();if(!session?.access_token)throw Error('Please sign in first.');
 const response=await fetch(`/api/v2/my/booking-requests/${encodeURIComponent(id)}/${document}`,{headers:{Authorization:'Bearer '+session.access_token}});
 if(!response.ok){const data=await response.json().catch(()=>({}));throw Error(data.error||'Could not download document.');}
 const url=URL.createObjectURL(await response.blob());
 const link=document.createElement('a');link.href=url;link.download=`livance-${document}-${id}.html`;document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),60000);
}
function numericId(uuid){return 10000000000+Number.parseInt(String(uuid).replace(/-/g,'').slice(0,12),16)}
function convertLead(x){return {id:numericId(x.id),external_id:x.id,name:x.name,email:x.email||'',phone:x.phone,company:x.company,solution:x.solution,voPlan:x.vo_plan,seats:x.seats,centre:x.centre,message:x.message,source:x.source,service:x.service||'',sourceService:x.source_service||'',sourceCentre:x.source_centre||'',timeline:x.timeline||'',budget:x.budget||'',kind:'new',stage:'new',ownerId:null,createdAt:Date.parse(x.created_at),updatedAt:Date.parse(x.created_at),lastActivityAt:Date.parse(x.created_at),tags:[],unsub:!x.marketing_opt_in,marketingOptIn:x.marketing_opt_in,utm:{}}}
function convertBooking(b){const params=b.parameters||{};return {id:numericId(b.id),external_id:b.id,orderId:null,userId:numericId(b.user_id),kind:b.kind,centre:b.centre,roomId:b.room_id&&/^\d+$/.test(b.room_id)?Number(b.room_id):b.room_id,date:b.booking_date,start:b.start_hour,end:b.end_hour,qty:b.quantity,status:b.status==='requested'?'pending':b.status,params,total:b.requested_total_paise,requested:true,createdAt:Date.parse(b.created_at)}}
function withoutDemoRecords(seed){const clean=structuredClone(seed);
 // Original source contains SAMPLE people, invoices, payments and staff. Never migrate them to production as real records.
 for(const t of ['coupons','users','bookings','orders','invoices','vos','leads','reservations','deskClients','acts','rems','props','camps','outbox','mails','tickets','tmsgs','ledger'])if(Array.isArray(clean[t]))clean[t]=[];
 clean.session=null; clean.zoho={orgId:'',taxIntra:'',taxInter:'',account:'',mode:'Bank Transfer'};
 // Seeding catalogue, articles, document templates and display settings is intentional.
 return clean;
}
const reportError=(error)=>{lastError=errString(error);window.dispatchEvent(new CustomEvent('livance-live-error',{detail:lastError}));return lastError};
const bridge={
 enabled:configured,
 get lastError(){return lastError},
 numericId,
 publicPreview:withoutDemoRecords,
 async bootstrap(seed){
  if(!configured)return {data:withoutDemoRecords(seed),identity:null,version:0};
  let identity=null;try{identity=await currentIdentity()}catch(e){reportError(e);if(window.location?.pathname.startsWith('/admin'))throw e}
  if(window.location?.pathname.startsWith('/admin')&&!identity)return {data:withoutDemoRecords(seed),identity:null,version:0};
  const admin=identity?.role==='admin';
  const [snap,leadsResult,bookingsResult]=await Promise.all([
   admin?request('/admin/state',{authenticated:true,timeout:5000}):request('/public-state',{timeout:5000}).catch(error=>{
    console.error('Livance public state unavailable:',error);
    reportError(new Error('Live forms and bookings are temporarily unavailable. Website browsing still works.'));
    return {version:0,data:null};
   }),
   admin?request('/admin/enquiries',{authenticated:true,timeout:5000}).then(data=>({data})).catch(error=>({data:[],error})):Promise.resolve({data:[]}),
   identity?request(admin?'/admin/booking-requests':'/my/booking-requests',{authenticated:true,timeout:5000}).then(data=>({data})).catch(error=>({data:[],error})):Promise.resolve({data:[]})
  ]);
  if(leadsResult.error)reportError(leadsResult.error);
  if(bookingsResult.error)reportError(bookingsResult.error);
  const leads=leadsResult.data,bookings=bookingsResult.data;
  version=Number(snap.version)||0;
  let data=admin?(snap.data||withoutDemoRecords(seed)):{...withoutDemoRecords(seed),...(snap.data||{})};
  // Admin records are merged by server UUID, so page reloads do not duplicate them.
  if(admin){let seen=new Set((data.leads||[]).map(x=>x.external_id));for(const row of leads){if(!seen.has(row.id))data.leads.push(convertLead(row))}seen=new Set((data.bookings||[]).map(x=>x.external_id));for(const row of bookings){if(!seen.has(row.id))data.bookings.push(convertBooking(row))}}
  if(!admin){data.bookings=bookings.map(convertBooking);data.orders=[];data.leads=[];data.users=[];data.invoices=[];data.mails=[];data.tickets=[];data.props=[];data.acts=[];data.rems=[];data.camps=[];data.outbox=[];data.vos=[];data.ledger=[];}
  // Initial setup: only a legitimately authenticated administrator can initialize the state.
  if(admin&&!snap.data){try{const saved=await request('/admin/state',{method:'PUT',authenticated:true,body:{version:0,data}});version=saved.version}catch(error){if(!/another session|already exists/i.test(error.message))throw error;const latest=await request('/admin/state',{authenticated:true});version=latest.version;data=latest.data||data}}
  return {data,identity,version};
 },
 async signIn(email,password){if(!configured)throw Error('Supabase login is not configured yet. Add the publishable key and restart the dev server.');const {error}=await deadline(supabase.auth.signInWithPassword({email,password}),12000,'Supabase sign-in');if(error)throw Error(error.message);return await currentIdentity()},
 async signUp({name,email,phone,password}){if(!configured)throw Error('Supabase login is not configured yet. Add the publishable key and restart the dev server.');const {data,error}=await supabase.auth.signUp({email,password,options:{data:{full_name:name,phone}}});if(error)throw Error(error.message);return {needsVerification:!data.session,identity:data.session?await currentIdentity():null}},
 async signOut(){const {error}=await supabase.auth.signOut();if(error)throw Error(error.message);version=0},
 async persist(data){if(!configured)return;const result=await request('/admin/state',{method:'PUT',authenticated:true,body:{version,data}});version=result.version;return version},
 submitLead:d=>request('/enquiries',{method:'POST',body:d}),
 submitBooking:d=>request('/booking-requests',{method:'POST',body:d,authenticated:true}),
 downloadBookingAcknowledgement:id=>downloadBookingDocument(id,'acknowledgement'),
 downloadTestReceipt:id=>downloadBookingDocument(id,'test-receipt'),
 sendEmail:d=>request('/admin/email',{method:'POST',body:d,authenticated:true}),
 bulkEmail:jobs=>request('/admin/bulk-email',{method:'POST',body:{jobs},authenticated:true}),
 async updateBooking(externalId,status){return request(`/admin/booking-requests/${encodeURIComponent(externalId)}`,{method:'PATCH',body:{status:status==='pending'?'requested':status},authenticated:true})}
};
export default bridge;
