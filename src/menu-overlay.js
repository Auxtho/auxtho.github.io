(function(){
  'use strict';
  function markup(ko){
    const t=(k,e)=>ko?k:e,lang=ko?'ko':'en',product=id=>'/products/'+id+'/?lang='+lang;
    const items=[['Auxtho',product('auxtho')],['Moirion',product('moirion')],['Ardamire Defense Layer',product('ardamire')],['Ardamire WhiteCell','/whitecell/?lang='+lang],['Metdol',product('metdol')],['Agent Runner',product('agent-runner')]];
    return `<div class="am-header"><div class="am-brand-slot"></div><div class="am-head-actions"><a class="am-language" data-am-language>${ko?'EN':'한국어'}</a><a class="am-contact" href="/?lang=${lang}#contact">${t('문의하기','Contact')}</a><button type="button" class="am-close" aria-label="${t('전체 메뉴 닫기','Close full menu')}"><span aria-hidden="true">×</span></button></div></div><div class="am-grid"><nav class="am-navigation" aria-label="${t('전체 메뉴','Full navigation')}"><p class="am-eyebrow">${t('탐색','NAVIGATION')}</p><ol class="am-primary-list">${items.map(([name,url],i)=>`<li><a href="${url}">${name}${i===5?`<small>${t('연구 제품','RESEARCH PRODUCT')}</small>`:''}<span aria-hidden="true">↗</span></a></li>`).join('')}</ol><div class="am-nav-extra"><a href="#am-reading" data-am-reading>${t('개발 기록과 글','Development records & writing')} ↓</a><a href="/?lang=${lang}#contact">${t('업무 문의','Discuss your work')} ↗</a></div></nav><section class="am-reading" id="am-reading" aria-labelledby="am-reading-title"><div class="am-section-head"><h2 id="am-reading-title">${t('공개 개발 기록','PUBLIC DEVELOPMENT RECORDS')}</h2><span>${t('개발 과정과 확인한 범위','WHAT WE BUILT AND CHECKED')}</span></div><div class="am-cards"><article class="am-card"><a href="/products/agent-runner/development-record-2026-10-18/?lang=${lang}"><p class="am-card-date"><time datetime="2026-10-18">${t('2026.10.18','18 OCT 2026')}</time> / AGENT RUNNER</p><img src="/assets/publications-20261018/agentrunner-office-xo-briefing.jpg?sha256=18778aaf67e6b03a8fd1f43975b07019549695d190c65228b080f2f053e51ecb" alt="${t('AgentRunner 로컬 개발본의 XO 브리핑 화면','XO briefing in an AgentRunner local development build')}" width="640" height="360" loading="lazy"><h3>${t('여섯 AI 직원의 결과물을 XO 브리핑까지','From six AI employees’ results to an XO briefing')}</h3><p>${t('산출물과 검토 기록을 한 업무에서 연결한 개발 사례입니다.','A development case connecting outputs and review records within one task.')}</p><small>${t('Mac 로컬 소스 개발본의 기록','Recorded in the Mac local source development build')}</small><b>${t('개발 기록 읽기','Read the development record')} ↗</b></a></article><article class="am-card"><a href="https://metdol.com/engineering-note-2026-10-12"><p class="am-card-date"><time datetime="2026-10-12">${t('2026.10.12','12 OCT 2026')}</time> / METDOL</p><div class="am-note-cover" aria-hidden="true"><strong>Metdol</strong><span>AUTHORITY<br>EXECUTION<br>EVIDENCE</span></div><h3>${t('여러 컴퓨터에서 일하는 AI: 권한·실행·근거','Distributed AI work: authority, execution and evidence')}</h3><p>${t('어디까지 작업을 허용하고, 실행 결과를 어떻게 확인하는지 개발 기록을 바탕으로 살펴봅니다.','An engineering note on the permitted scope of work and how returned results can be checked, using dated development records.')}</p><small>${t('기술 설명 · 완료된 개발 사례와 다음 단계를 구분','Engineering note · completed cases and next steps distinguished')}</small><b>${t('엔지니어링 노트 읽기','Read the engineering note')} ↗</b></a></article></div></section><aside class="am-thoughts" aria-labelledby="am-thoughts-title"><div class="am-section-head"><h2 id="am-thoughts-title">${t('생각과 원칙','IDEAS & PRINCIPLES')}</h2></div><h3>${t('사람의 가능성을 넓히는 AI','AI that expands human possibility')}</h3><p>${t('Auxtho가 지향하는 방향과, 사람이 선택의 주체로 남기 위해 지켜갈 원칙을 소개합니다.','Our direction and the principles we aim to uphold so that people retain meaningful choice.')}</p><a class="am-thought-link" href="/charter/?lang=${lang}">${t('Auxtho AI 헌장','Auxtho AI Charter')} ↗</a><a class="am-thought-link" href="/charter/defense/?lang=${lang}">${t('Ardamire × WhiteCell 방어 설계 헌장','Ardamire × WhiteCell Defense Charter')} ↗</a><div class="am-quick"><p class="am-eyebrow">${t('바로가기','QUICK LINKS')}</p><a href="/evidence-notes.html">Evidence Notes ↗</a><a href="/?lang=${lang}#practice">${t('기록된 검증 사례','Recorded verification cases')} ↗</a><a href="/privacy.html">${t('개인정보 처리방침','Privacy')} ↗</a></div></aside></div><div class="am-footer"><span>Auxtho Inc.</span><span>${t('공개된 글과 기록을 소개합니다. 각 글에서 개발·검증 범위를 확인할 수 있습니다.','Selected public writing and records. Each article states its development and verification scope.')}</span></div>`;
  }
  if(typeof module==='object'&&module.exports){module.exports={markup};return;}
  const oldTrigger=document.querySelector('.site-header .menu-toggle');
  if(!oldTrigger)return;
  const trigger=oldTrigger.cloneNode(true);oldTrigger.replaceWith(trigger);trigger.classList.add('am-menu-trigger');
  const legacy=document.querySelector('.mobile-menu');if(legacy)legacy.hidden=true;
  const dialog=document.createElement('dialog');dialog.className='am-menu';dialog.id='am-full-menu';dialog.setAttribute('aria-label','Auxtho');document.body.append(dialog);
  trigger.setAttribute('aria-controls',dialog.id);trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-expanded','false');
  const isKo=()=>document.documentElement.lang.startsWith('ko');
  let savedScrollY=0;
  function syncLanguageLink(){
    const alternate=new URL(location.href);
    const language=isKo()?'en':'ko';
    alternate.searchParams.set('lang',language);
    const link=dialog.querySelector('[data-am-language]');
    link.href=alternate.pathname+alternate.search+alternate.hash;
    link.lang=language;
  }
  function close(restore=true){if(!dialog.open)return;dialog.close();document.body.classList.remove('am-menu-open');trigger.setAttribute('aria-expanded','false');if(restore){trigger.focus({preventScroll:true});window.scrollTo({top:savedScrollY,behavior:'instant'});requestAnimationFrame(()=>window.scrollTo({top:savedScrollY,behavior:'instant'}));}}
  function render(){
    const ko=isKo();dialog.innerHTML=markup(ko);trigger.setAttribute('aria-label',ko?'전체 메뉴 열기':'Open full menu');
    const brand=document.querySelector('.site-header .brand').cloneNode(true);brand.setAttribute('aria-label',ko?'Auxtho 회사 홈':'Auxtho company home');dialog.querySelector('.am-brand-slot').append(brand);
    syncLanguageLink();
    dialog.querySelector('.am-close').addEventListener('click',()=>close());
  }
  render();
  trigger.addEventListener('click',()=>{
    if(dialog.open){close();return;}
    syncLanguageLink();
    savedScrollY=window.scrollY;
    dialog.showModal();
    document.body.classList.add('am-menu-open');
    trigger.setAttribute('aria-expanded','true');
    requestAnimationFrame(()=>dialog.querySelector('.am-primary-list a').focus({preventScroll:true}));
  });
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  dialog.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;if(a.hasAttribute('data-am-reading')){e.preventDefault();dialog.querySelector('#am-reading').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'});return;}close(false);});
  dialog.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const focusable=[...dialog.querySelectorAll('a[href],button:not([disabled])')].filter(n=>n.getClientRects().length);const first=focusable[0],last=focusable.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}});
  let renderedLanguage=isKo();
  new MutationObserver(()=>{if(renderedLanguage===isKo())return;renderedLanguage=isKo();close(false);render();}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
