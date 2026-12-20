(() => {
  const root=document.documentElement;
  const lang=new URLSearchParams(location.search).get('lang')==='ko'?'ko':'en';
  root.lang=lang;
  root.classList.add('interactive');
  if(lang==='ko') document.title='Ardamire Defense Layer · 방어 사례와 시험 결과';
  // Retain shared links to the original test record.
  function followRecord(){
    const fragment=location.hash;
    if (fragment && !document.getElementById(fragment.slice(1)) && /^#[a-z][a-z0-9-]*$/i.test(fragment)) {
      const original=new URL('/security/ardamire/records/',location.origin);
      original.hash=fragment;
      location.replace(original.href);
    }
  }
  document.addEventListener('DOMContentLoaded',()=>{
    followRecord();
    const scene=document.querySelector('[data-edition="'+lang+'"] .scene');
    for(const button of scene.querySelectorAll('[data-risk]')){
      button.addEventListener('click',()=>{
        scene.dataset.scene=button.dataset.risk;
        for(const x of scene.querySelectorAll('[data-risk]')) x.setAttribute('aria-pressed',String(x===button));
      });
    }
    const panel=document.querySelector('[data-edition="'+lang+'"] .panel');
    panel.querySelectorAll('[data-lane]').forEach(button=>button.addEventListener('click',()=>{
      const pass=button.dataset.lane==='1';
      panel.classList.toggle('passed',pass);
      for(const b of panel.querySelectorAll('[data-lane]')) b.setAttribute('aria-pressed',String(b===button));
    }));
  });
  window.addEventListener('hashchange',followRecord);
})();
