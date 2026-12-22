/* Desk Clock — Google Ad Manager integration.
 * Activation requires approved network/inventory/demand, declared 120 s refresh,
 * permitted hosting, applicable consent handling and a compliant visible placement.
 * No requests are made with the checked-in defaults. Do not use AdSense tags here.
 */
(function(){
'use strict';
const config=Object.freeze({enabled:false,deliveryApproved:false,refreshDeclared:false,unitPath:'',refreshMs:120000});
const host=document.getElementById('ad');
if(!host||!config.enabled||!config.deliveryApproved||!config.refreshDeclared||!/^\/\d+\/[A-Za-z0-9_\-/]+$/.test(config.unitPath)||config.refreshMs<30000||new URLSearchParams(location.search).get('window')==='small')return;
if(!('IntersectionObserver' in window))return;
let ratio=0,timer=null,slot=null,requested=false,loaded=false,viewed=false,empty=false,gptReady=false,requestPending=false,booted=false,failed=false;
const allowed=()=>{try{return typeof window.deskClockAdConsent==='function'&&window.deskClockAdConsent()===true}catch{return false}};
const eligible=()=>!failed&&allowed()&&!document.hidden&&document.hasFocus()&&ratio>=.5&&document.documentElement.clientWidth>=320;
function cancel(){if(timer!==null){clearTimeout(timer);timer=null}}
function request(){if(!gptReady||!slot||!eligible()||requestPending||empty)return;requestPending=true;viewed=false;window.googletag.pubads().refresh([slot]);requested=true}
function schedule(){cancel();if(!eligible()||!gptReady||requestPending||empty)return;if(!requested){request();return}if(!loaded||!viewed)return;timer=setTimeout(()=>{timer=null;if(eligible()&&viewed&&!requestPending&&!empty)request()},config.refreshMs)}
function boot(){
  if(booted||!eligible())return;booted=true;
  window.googletag=window.googletag||{cmd:[]};
  const placeholder=[...host.childNodes];const target=document.createElement('div');target.id='desk-clock-gam-slot';target.style.cssText='width:320px;height:50px';
  function fail(){failed=true;cancel();host.replaceChildren(...placeholder)}
  window.googletag.cmd.push(()=>{
    try{
      const g=window.googletag;slot=g.defineSlot(config.unitPath,[320,50],target.id);
      if(!slot){fail();return}
      slot.addService(g.pubads());g.setConfig({disableInitialLoad:true});
      g.pubads().addEventListener('slotRenderEnded',event=>{if(event.slot!==slot)return;requestPending=false;loaded=!event.isEmpty;empty=event.isEmpty;cancel();if(empty)host.replaceChildren(...placeholder)});
      g.pubads().addEventListener('impressionViewable',event=>{if(event.slot===slot&&!empty){viewed=true;schedule()}});
      g.enableServices();host.replaceChildren(target);g.display(target.id);gptReady=true;schedule();
    }catch{fail()}
  });
  const script=document.createElement('script');script.async=true;script.crossOrigin='anonymous';script.src='https://securepubads.g.doubleclick.net/tag/js/gpt.js';script.onerror=fail;document.head.append(script);
}
function reconsider(){if(!eligible()){cancel();return}if(!booted)boot();else schedule()}
new IntersectionObserver(entries=>{ratio=entries[0]?.intersectionRatio||0;reconsider()},{threshold:[0,.5,1]}).observe(host);
document.addEventListener('visibilitychange',reconsider);
window.addEventListener('focus',reconsider);window.addEventListener('blur',cancel);window.addEventListener('resize',reconsider);
// A future approved CMP must signal that consent state has changed; fail closed otherwise.
window.addEventListener('deskclock-ad-consent-changed',reconsider);
})();
