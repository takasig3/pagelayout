const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const user='u1', state=new Map(), objects=new Map();let nextFailure=false;
const ctx={window:{},currentUser:{id:user,email:'u1@example.invalid'},currentUserPlan:'free',document:{getElementById:()=>({textContent:''})},setTimeout,clearTimeout,Blob,console,processFileToFastThumbnail:(f,m,q,cb)=>cb('data:image/jpeg;base64,AAAA')};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname+'/solo-free.js','utf8'),ctx);
const solo=ctx.window.PageLayoutSolo;
const client={
 from(table){assert.equal(table,'solo_free_projects');return {select:async()=>({data:[...state.values()]})};},
 rpc:async(name,args)=>{
  if(name==='solo_claim_project'){
   let p=state.get(args.p_project_id);
   if(!p){if(state.size===2)return {error:{message:'limit'}};const slot=[1,2].find(x=>![...state.values()].some(y=>y.slot===x));p={slot,project_id:args.p_project_id,total_pages:args.p_total_pages};state.set(p.project_id,p);}
   p.total_pages=args.p_total_pages;return {data:p.slot};
  }
  if(name==='solo_release_project'){state.delete(args.p_project_id);return{data:true};}
  throw Error(name);
 },
 storage:{from(bucket){assert.equal(bucket,'pagelayout-solo-v1');return {
  download:async path=>objects.has(path)?{data:objects.get(path)}:{error:{statusCode:'404',message:'not found'}},
  upload:async(path,blob,opts)=>{assert.equal(opts.contentType,'application/json');if(nextFailure){nextFailure=false;return{error:{message:'test network failure'}};}objects.set(path,blob);return{data:{path}};},
  remove:async(paths)=>{paths.forEach(x=>objects.delete(x));return{data:[]};}
 };}}
};
const make=(id,pages=20)=>({id,title:'test',totalPages:pages,cards:[{id:'c1',thumbnail:'data:image/jpeg;base64,AAAA',files:[]}],collaborators:[{email:'other@example.invalid'}],bgImage:''});
(async()=>{
 assert.equal(solo.status(),false);assert.equal(solo.canCreate(),false);
 await solo.load(client,user);assert.equal(solo.status(),true);assert.equal(solo.canCreate(),true);
 const a=make('a');assert.equal((await solo.save(client,a)).success,true);assert.equal(a.existsInCloud,true);assert.equal(a.collaborators.length,1);assert.equal(objects.size,1);
 assert.equal((await solo.save(client,make('bad',33))).success,false);assert.equal(objects.size,1);
 const bad=make('external');bad.cards[0].thumbnail='https://external.example/secret.jpg';assert.equal((await solo.save(client,bad)).success,false);
 const big=make('big');big.cards[0].memo='x'.repeat(10_000_000);assert.equal((await solo.save(client,big)).success,false);
 const b=make('b',32);assert.equal((await solo.save(client,b)).success,true);assert.equal(solo.canCreate(),false);
 assert.equal((await solo.save(client,make('c'))).success,false);
 const orig=await objects.get(user+'/1.json').text();a.title='changed';nextFailure=true;assert.equal((await solo.save(client,a)).success,false);assert.equal(await objects.get(user+'/1.json').text(),orig);
 solo.reset();await solo.load(client,user);assert.equal(solo.projects().length,2);assert.equal(solo.projects().find(p=>p.id==='a').cards[0].thumbnail,'data:image/jpeg;base64,AAAA');
 const reloaded=solo.projects().find(p=>p.id==='a');assert.equal(reloaded.collaborators[0].email,'owner@co.com');
 await solo.remove(client,reloaded);assert.equal(solo.canCreate(),true);assert.equal(objects.size,1);assert.equal((await solo.save(client,make('c'))).success,true);
 ctx.currentUserPlan='standard';assert.equal(solo.isSolo({id:'new',cards:[]}),false);assert.equal(solo.isSolo({ownerId:user,soloFree:true,existsInCloud:true}),true);
 assert.equal(solo.isSolo({ownerId:'other',soloFree:false,existsInCloud:true}),false);
 console.log('Personal save/reload/quotas/failed save/restore/delete/paid isolation: PASS');
})().catch(e=>{console.error(e);process.exitCode=1;});
