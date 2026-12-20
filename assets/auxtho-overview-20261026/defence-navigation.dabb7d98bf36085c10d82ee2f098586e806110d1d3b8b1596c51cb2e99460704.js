/* The existing Ardamire entry and WhiteCell share one presentation.
   Old links to the April evidence continue to open the relevant exhibit. */
(() => {
 const atEntry=location.pathname.startsWith('/security/ardamire/');
 function archive(){
  const h=location.hash.slice(1);
  if(!atEntry || !h || document.getElementById(h) || !/^[a-z][a-z0-9-]*$/i.test(h)) return;
  const moved=h.match(/^(cases|workflow)-(en|ko)$/);
  const dest=new URL(moved?'/security/ardamire/cases/':'/security/ardamire/records/',location.origin);
  if(moved)dest.searchParams.set('lang',moved[2]);
  dest.hash=h;
  location.replace(dest.href);
 }
 archive();
 window.addEventListener('hashchange',archive);
 function links(){
   const lang=document.documentElement.lang==='ko'?'ko':'en';
   document.title=atEntry ? (lang==='ko'?'Ardamire 방어 시스템 | Auxtho':'Ardamire Defense Layer | Auxtho') : (lang==='ko'?'WhiteCell · 이상 징후 탐지와 조사 | Ardamire':'WhiteCell · Detection and investigation | Ardamire');
   const topic=atEntry?'Ardamire':'WhiteCell';
   document.querySelectorAll('[data-case-link]').forEach(a=>{a.href='/security/ardamire/cases/?lang='+lang});
   document.querySelectorAll('[data-case-log]').forEach(a=>{a.href='/evidence-notes.html?lang='+lang+'&product='+topic+'#notes-'+lang});
 }
 // Direct first visits to WhiteCell begin at its own chapter of the shared presentation.
 if(!atEntry && !location.hash && performance.getEntriesByType('navigation')[0]?.type==='navigate') {
   const entry=document.getElementById('whitecell');
   if(entry && !window.scrollY) entry.scrollIntoView({block:'start',behavior:'instant'});
 }
 links();
 new MutationObserver(links).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
