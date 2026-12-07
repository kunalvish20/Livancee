import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const source = fs.readFileSync('client/src/live-bridge.js', 'utf8')
  .replace("import {supabase,configured} from './supabase.js';", 'const {supabase,configured} = globalThis.bridgeTest;')
  .replace('export default bridge;', 'globalThis.bridge = bridge;');

async function bootstrapWith(role, failures = [], pathname = '/') {
  const events = [];
  const requests = [];
  const user = role && {id:'00000000-0000-0000-0000-000000000001',email:'test@example.com',name:'Test User',role};
  const context = {
    bridgeTest:{configured:true,supabase:{auth:{getSession:async()=>({data:{session:user?{access_token:'test-token'}:null}})}}},
    fetch:async(url)=>{
      const path = url.replace('/api/v2','');
      requests.push(path);
      if (failures.includes(path)) return {ok:false,status:503,json:async()=>({error:'Temporarily unavailable'})};
      if (path==='/session') return {ok:true,json:async()=>user};
      if (path==='/public-state' || path==='/admin/state') return {ok:true,json:async()=>({version:1,data:{users:[],leads:[],bookings:[]}})};
      return {ok:true,json:async()=>[]};
    },
    window:{location:{pathname},dispatchEvent:event=>events.push(event.detail)},
    CustomEvent:class {constructor(type,options){this.type=type;this.detail=options.detail}},
    AbortController,setTimeout,clearTimeout,structuredClone,Set,Number,Date,Error
  };
  vm.runInNewContext(source,context,{filename:'live-bridge.js'});
  const result = await context.bridge.bootstrap({users:[],leads:[],bookings:[]});
  return {result,events,requests};
}

const member = await bootstrapWith('member',['/my/booking-requests']);
assert.equal(member.result.identity.role,'member');
assert.equal(member.result.data.bookings.length,0);
assert.equal(member.events.length,1);

const publicOffline = await bootstrapWith(null,['/public-state']);
assert.equal(publicOffline.result.identity,null);
assert.equal(publicOffline.result.data.users.length,0);
assert.equal(publicOffline.events.length,1);

const staleSession = await bootstrapWith('member',['/session','/public-state']);
assert.equal(staleSession.result.identity,null);
assert.equal(staleSession.result.data.users.length,0);

const adminWithoutSession = await bootstrapWith(null,[],'/admin');
assert.equal(adminWithoutSession.result.identity,null);
assert.equal(adminWithoutSession.requests.length,0);

const admin = await bootstrapWith('admin',['/admin/enquiries','/admin/booking-requests']);
assert.equal(admin.result.identity.role,'admin');
assert.equal(admin.result.data.leads.length,0);
assert.equal(admin.events.length,2);

const previewContext={bridgeTest:{configured:false,supabase:{}},window:{location:{pathname:'/admin'}},structuredClone,Set,Number,Date,Error,setTimeout,clearTimeout};
vm.runInNewContext(source,previewContext,{filename:'live-bridge.js'});
const preview=await previewContext.bridge.bootstrap({users:[{email:'demo@example.com',password:'demo'}],bookings:[{id:1}],session:1});
assert.equal(preview.identity,null);
assert.equal(preview.data.users.length,0);
assert.equal(preview.data.bookings.length,0);
assert.equal(preview.data.session,null);
await assert.rejects(previewContext.bridge.signIn('demo@example.com','demo'),/not configured yet/);

console.log('✓ Dashboard opens when optional live requests fail');
