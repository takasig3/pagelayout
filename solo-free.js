/* Personal projects use two private, bounded JSON slots. No paid or team data
 * moves to this bucket. The JSON includes thumbnails; original PDFs remain local. */
(function(g) {
  'use strict';
  const B='pagelayout-solo-v1', LIMIT=10000000, PAGE_MAX=32;
  const cache=new Map(), pending=new Map(), slots=new Map(), timers=new Map();
  let account=null, ready=false, loadedPromise=null;
  const report=(message)=>{const e=document.getElementById('soloSaveStatus'); if(e)e.textContent=message;};
  const own=p=>!!(currentUser&&p&&p.soloFree===true&&p.ownerId===currentUser.id);
  const draft=p=>!!(currentUser&&p&&!p.existsInCloud&&(p.soloFree===true||currentUserPlan==='free')&&(!p.ownerId||p.ownerId===currentUser.id));
  const isSolo=p=>own(p)||draft(p);
  function reset(){account=null;ready=false;loadedPromise=null;cache.clear();pending.clear();slots.clear();for(const t of timers.values())clearTimeout(t);timers.clear();}
  function normalize(p, uid, id, pages){
    if(!p||typeof p!=='object'||!Array.isArray(p.cards))throw Error('Invalid personal project');
    const n=JSON.parse(JSON.stringify(p));
    n.id=id;n.ownerId=uid;n.soloFree=true;n.existsInCloud=true;n.ownerPlanActive=true;
    n.totalPages=Math.max(2,Math.min(PAGE_MAX,Number(pages)||20));
    n.collaborators=[{email:'owner@co.com',name:'あなた (作成者)'}];
    delete n.soloSlot;
    return n;
  }
  function validateImages(p){
    const allowed=v=>!v||typeof v==='string'&&/^data:image\/(?:jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(v);
    if(!allowed(p.bgImage)||p.cards.some(c=>!allowed(c.thumbnail)||!Array.isArray(c.files||[])||(c.files||[]).some(v=>!allowed(v))))throw Error('個人プロジェクトには外部画像URLを保存できません。元ファイルを追加してください。');
  }
  async function load(client, uid){
    if(account!==uid){reset();account=uid;}
    if(loadedPromise)return loadedPromise;
    loadedPromise=(async()=>{
      const result=await client.from('solo_free_projects').select('slot,project_id,total_pages');
      if(result.error)throw result.error;
      const list=await Promise.all((result.data||[]).map(async r=>{
        slots.set(r.project_id,r.slot);
        const dl=await client.storage.from(B).download(uid+'/'+r.slot+'.json');
        if(dl.error){
          if(String(dl.error.statusCode)==='404'||String(dl.error.message).toLowerCase().includes('not found')){
            const p=normalize({title:'未保存の個人プロジェクト',cards:[],binding:'right',bgImage:'',bgColor:'',customStatuses:[]},uid,r.project_id,r.total_pages);
            cache.set(p.id,p);return p;
          }
          throw new Error('個人プロジェクトの読み込みに失敗しました。再読み込みしてください。');
        }
        const p=normalize(JSON.parse(await dl.data.text()),uid,r.project_id,r.total_pages);
        validateImages(p);cache.set(p.id,p);return p;
      }));
      ready=true;return list;
    })().catch(e=>{loadedPromise=null;ready=false;throw e;});
    return loadedPromise;
  }
  function projects(){return Array.from(cache.values());}
  function canCreate(){return ready&&slots.size<2;}
  function status(){return ready;}
  function prepare(p){if(!isSolo(p))return false;p.soloFree=true;p.ownerId=currentUser.id;p.collaborators=[{email:'owner@co.com',name:'あなた (作成者)'}];return true;}
  function save(client,p){
    if(!ready||!prepare(p))return Promise.resolve({success:false});
    const uid=currentUser.id,id=p.id;
    if(timers.has(id)){clearTimeout(timers.get(id));timers.delete(id);}
    let snapshot,body;
    try{
      if(!Number.isInteger(p.totalPages)||p.totalPages<2||p.totalPages>PAGE_MAX)throw Error('個人無料は32ページまでです。');
      snapshot=normalize(p,uid,id,p.totalPages);validateImages(snapshot);
      body=new Blob([JSON.stringify(snapshot)],{type:'application/json'});
      if(body.size>LIMIT)throw Error('個人無料は1案件10MB・合計20MBまでです。画像を減らして再保存してください。');
    }catch(e){report(e.message);return Promise.resolve({success:false,error:e});}
    const prior=pending.get(id)||Promise.resolve();
    report('保存中…');
    const work=prior.catch(()=>{}).then(async()=>{
      if(!currentUser||currentUser.id!==uid)throw Error('ログインし直してください。');
      const res=await client.rpc('solo_claim_project',{p_project_id:id,p_total_pages:snapshot.totalPages});
      if(res.error)throw res.error;
      slots.set(id,res.data);
      const up=await client.storage.from(B).upload(uid+'/'+res.data+'.json',body,{contentType:'application/json',upsert:true});
      if(up.error)throw up.error;
      if(!currentUser||currentUser.id!==uid||account!==uid)return {success:false};
      p.existsInCloud=true;cache.set(id,p);
      if(typeof renderProjectDropdown==='function')renderProjectDropdown();
      report('保存済み ・ '+(body.size/1000000).toFixed(2)+' / 10 MB（各案件）');
      return {success:true};
    }).catch(e=>{report('未保存：'+(e.message||'再試行してください'));return {success:false,error:e};});
    pending.set(id,work);work.finally(()=>{if(pending.get(id)===work)pending.delete(id);});return work;
  }
  function schedule(client,p){
    if(timers.has(p.id))clearTimeout(timers.get(p.id));
    report('保存待ち…');
    timers.set(p.id,setTimeout(()=>{timers.delete(p.id);save(client,p);},650));
  }
  async function remove(client,p){
    if(!own(p))throw Error('個人プロジェクトの所有者が必要です。');
    if(timers.has(p.id)){clearTimeout(timers.get(p.id));timers.delete(p.id);}
    await (pending.get(p.id)||Promise.resolve());
    const s=slots.get(p.id);
    if(s){const rm=await client.storage.from(B).remove([p.ownerId+'/'+s+'.json']);if(rm.error)throw rm.error;
      const r=await client.rpc('solo_release_project',{p_project_id:p.id});if(r.error)throw r.error;slots.delete(p.id);}
    cache.delete(p.id);return true;
  }
  function localImage(file){return new Promise(resolve=>processFileToFastThumbnail(file,1400,0.70,resolve));}
  g.PageLayoutSolo={own,draft,isSolo,prepare,load,projects,canCreate,status,save,schedule,remove,reset,localImage,normalize,validateImages,PAGE_MAX,LIMIT};
  if(typeof g.addEventListener==='function')g.addEventListener('beforeunload',e=>{if(pending.size||timers.size){e.preventDefault();e.returnValue='';}});
})(window);
