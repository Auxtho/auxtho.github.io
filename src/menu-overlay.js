(function(){
  'use strict';
  // One bilingual product catalogue supplies every navigation panel and the search index.
  function catalogue(lang){
    const product=id=>'/products/'+id+'/?lang='+lang;
    return [
      ['Auxtho',product('auxtho'),'금융 AI','FINANCIAL AI','금융 문서 재무보고 보고서 audit compliance'],
      ['Moirion','https://moirion.com/?lang='+lang,'개인 AI 일기','PERSONAL AI JOURNAL','일기 diary'],
      ['Ardamire Defense Layer','/security/ardamire/?lang='+lang,'AI 방어','AI DEFENCE','보안 security defence layer'],
      ['Ardamire WhiteCell','/whitecell/?lang='+lang+'#whitecell','위협 탐지','THREAT DETECTION','화이트셀 화이트 셀 위협 감지 white cell'],
      ['Metdol','https://metdol.com/','기기 연결','CONNECTIVITY','맷돌 멧돌 mac pc windows'],
      ['ISP','/lineage/isp/?lang='+lang,'의도 동기화','INTENT SYNCHRONIZATION','Intent Synchronization Protocol intent synchronisation protocol 의도 동기화 프로토콜 사용자 의도 유지 아이에스피 on device'],
      ['Agent Runner',product('agent-runner'),'연구 제품','RESEARCH PRODUCT','에이전트 러너 장기 작업 AI teams']
    ];
  }
  function markup(ko,onHome=false){
    const t=(k,e)=>ko?k:e,lang=ko?'ko':'en',home=onHome?'':'/?lang='+lang;
    const items=catalogue(lang);
    const areas=[
      ['#case','검토 사례','Review cases'],['#replay','Replay','Replay'],
      ['#security','보안','Security'],['#software','제품','Products'],
      ['/evidence-notes.html?lang='+lang,'개발노트','Development notes'],
      ['#company-resources','회사 소개','Company'],['#trial','문의','Contact'],
      ['https://app.auxtho.com/','로그인','Sign in']
    ];
    const arrow='<svg class="am-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 13 13 3M3 3h10v10"/></svg>';
    const sections=areas.map(([path,k,e])=>{
      const url=path.startsWith('#')?home+path:path;
      return `<a href="${url}"${path.startsWith('/evidence-notes')?' data-am-reading':''}>${t(k,e)}${path.startsWith('https:')?arrow:''}</a>`;
    }).join('');
    const products=items.map(([name,url,k,e])=>`<li><a href="${url}">${name}<small>${t(k,e)}</small><span aria-hidden="true">${arrow}</span></a></li>`).join('');
    return `<div class="am-header"><div class="am-brand-slot"></div><div class="am-head-actions">
<a class="am-language" data-am-language>${ko?'EN':'한국어'}</a>
<a class="am-contact" href="${home}#trial">${t('팀 체험 신청','Request a trial')}</a>
<button type="button" class="menu-search" aria-label="${t('사이트 검색','Search Auxtho')}" aria-controls="site-finder" aria-expanded="false">
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="10.25" cy="10.25" r="6.75"/><path d="m15.25 15.25 5 5"/></svg>
<svg width="22" height="22" class="return-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M21 12H3m7-7-7 7 7 7"/></svg>
</button>
<button type="button" class="am-close" aria-label="${t('전체 메뉴 닫기','Close full menu')}"><span aria-hidden="true">×</span></button></div></div>
<div class="menu-index"><button type="button" aria-controls="am-products">${t('제품과 기술','Products')}</button><button type="button" aria-controls="am-reading">${t('개발노트','Development notes')}</button><button type="button" aria-controls="am-principles">${t('원칙','Principles')}</button></div>
<section id="site-finder" hidden>
<label for="site-query">${t('제품, 업무 사례, 개발노트 검색','Search products, cases and development notes')}</label>
<input id="site-query" type="search" autocomplete="off" spellcheck="false" placeholder="${t('예: 승인, 규제 팩, ISP','Try approval, Policy Pack or ISP')}" aria-controls="search-results">
<p role="status"></p><div class="find-results" id="search-results"></div>
</section>
<div class="am-grid"><nav class="am-navigation" id="am-products" aria-label="${t('전체 메뉴','Full navigation')}">
<p class="am-eyebrow">${t('제품과 기술','PRODUCTS & TECHNOLOGY')}</p>
<ol class="am-primary-list">${products}</ol>
<div class="am-nav-extra"><div class="home-sections" id="navlinks" role="group" aria-label="${t('홈페이지 바로가기','Homepage sections')}">${sections}</div></div></nav><section class="am-reading" id="am-reading" aria-labelledby="am-reading-title"><div class="am-section-head"><h2 id="am-reading-title">${t('개발노트','Development notes')}</h2><a href="/evidence-notes.html?lang=${lang}">${t('전체 보기','View all')} <svg data-ui-arrow="" width=".92em" height=".86em" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" pointer-events="none"><path d="M1.5 8h13m-5-5 5 5-5 5"/></svg></a></div>
<div class="am-cards">
<article class="am-card"><a href="/evidence-notes.html?lang=${lang}&amp;product=Metdol#connection-resume${ko?'-ko':''}">
<p class="am-card-date"><time datetime="2026-12-20">${t('2026.12.20','20 DEC 2026')}</time> &nbsp; / &nbsp; METDOL</p>
<h3>${t('연결이 끊긴 뒤에도 같은 작업을 이어갈 수 있을까?','Resuming a file transfer after a disconnect')}</h3>
<p>${t('Mac과 Windows PC 사이에서 파일을 전송하다가 연결을 끊고, 다시 연결한 뒤 진행 중이던 작업을 찾아봤습니다.','We interrupted a transfer between a Mac and a Windows PC. The original request still identified the job after we reconnected.')}</p>
<b>${t('글 읽기','Read note')} <svg data-ui-arrow="" width=".92em" height=".86em" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" pointer-events="none"><path d="M1.5 8h13m-5-5 5 5-5 5"/></svg></b></a></article>
<article class="am-card"><a href="/whitecell/development-note-2026-12-11/${ko?'#ko':''}">
<p class="am-card-date"><time datetime="2026-12-11">${t('2026.12.11','11 DEC 2026')}</time> &nbsp; / &nbsp; WHITECELL</p>
<h3>${t('잘못된 수신함에 문서가 도착했을까?','What reached the wrong inbox?')}</h3>
<p>${t('첫 검사에서 놓친 두 건을 수신 기록까지 추적했습니다.','We traced two missed warnings from the initial check to the test inboxes.')}</p>
<b>${t('글 읽기','Read note')} <svg data-ui-arrow="" width=".92em" height=".86em" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" pointer-events="none"><path d="M1.5 8h13m-5-5 5 5-5 5"/></svg></b></a></article>
</div>
</section><aside class="am-thoughts" id="am-principles" aria-labelledby="am-thoughts-title"><div class="am-section-head"><h2 id="am-thoughts-title">${t('생각과 원칙','IDEAS & PRINCIPLES')}</h2></div><h3>${t('사람의 가능성을 넓히는 AI','AI that expands human possibility')}</h3><p>${t('Auxtho가 지향하는 방향과, 사람이 선택의 주체로 남기 위해 지켜갈 원칙을 소개합니다.','Our direction and the principles we aim to uphold so that people retain meaningful choice.')}</p><a class="am-thought-link" href="/charter/?lang=${lang}">${t('Auxtho AI 헌장','Auxtho AI Charter')} <svg class="am-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 13 13 3M3 3h10v10"/></svg></a><a class="am-thought-link" href="/charter/defense/?lang=${lang}">${t('Ardamire × WhiteCell 방어 설계 헌장','Ardamire × WhiteCell Defense Charter')} <svg class="am-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 13 13 3M3 3h10v10"/></svg></a><div class="am-quick"><p class="am-eyebrow">${t('바로가기','QUICK LINKS')}</p><a href="/demo/singapore-source-review/?lang=${lang}">${t('보고서 검토 체험','Try the report review')} <svg class="am-arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h12M9 3l5 5-5 5"/></svg></a><a href="${home}#practice">${t('PDF 확인 사례','PDF verification example')} <svg class="am-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 13 13 3M3 3h10v10"/></svg></a><a href="/privacy.html">${t('개인정보 처리방침','Privacy')} <svg class="am-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 13 13 3M3 3h10v10"/></svg></a></div></aside></div><div class="am-footer"><span>Auxtho Inc.</span></div>`;
  }
  if(typeof module==='object'&&module.exports){module.exports={markup};return;}
  const oldTrigger=document.querySelector('.site-header .menu-toggle');
  if(!oldTrigger)return;
  const trigger=oldTrigger.cloneNode(true);oldTrigger.replaceWith(trigger);trigger.classList.add('am-menu-trigger');
  const legacy=document.querySelector('.mobile-menu');if(legacy)legacy.hidden=true;
  const dialog=document.createElement('dialog');dialog.className='am-menu';dialog.id='am-full-menu';dialog.setAttribute('aria-label','Auxtho');document.body.append(dialog);
  trigger.setAttribute('aria-controls',dialog.id);trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-expanded','false');
  const lookup=document.getElementById('find-pages');
  const onHome=!!(lookup&&document.getElementById('home'));
  if(onHome)document.querySelector('#home #navlinks')?.remove();
  let view;
  const isKo=()=>document.documentElement.lang.startsWith('ko');
  let savedScrollY=0;
  const returnStateKey='__auxthoMenuReturn';
  function rememberMenu(open,returnHref=null){
    const current=history.state&&typeof history.state==='object'?history.state:{};
    history.replaceState({...current,[returnStateKey]:open?{
      version:1,open:true,menuScrollTop:dialog.scrollTop,pageScrollY:savedScrollY,returnHref
    }:null},'');
  }
  function close(restore=true,keepReturnState=false){
    if(!dialog.open)return;
    if(!keepReturnState)rememberMenu(false);
    dialog.close();document.body.classList.remove('am-menu-open');trigger.setAttribute('aria-expanded','false');
    if(restore){trigger.focus({preventScroll:true});window.scrollTo({top:savedScrollY,behavior:'instant'});requestAnimationFrame(()=>window.scrollTo({top:savedScrollY,behavior:'instant'}));}
  }
  function syncLanguageLink(){
    const alternate=new URL(location.href);
    const language=isKo()?'en':'ko';
    alternate.searchParams.set('lang',language);
    const link=dialog.querySelector('[data-am-language]');
    link.href=alternate.pathname+alternate.search+alternate.hash;
    link.lang=language;
  }
  function open(returnState=null){
    syncLanguageLink();
    savedScrollY=returnState?returnState.pageScrollY:window.scrollY;
    dialog.classList.toggle('entering',!returnState);
    if(!dialog.open)dialog.showModal();
    document.body.classList.add('am-menu-open');trigger.setAttribute('aria-expanded','true');
    if(!returnState)rememberMenu(true);
    requestAnimationFrame(()=>{
      const previous=returnState&&[...dialog.querySelectorAll('a[href]')].find(a=>a.getAttribute('href')===returnState.returnHref&&a.getClientRects().length);
      (previous||dialog.querySelector('.am-primary-list a')).focus({preventScroll:true});
      dialog.scrollTop=returnState?returnState.menuScrollTop:0;
      if(returnState)window.scrollTo({top:savedScrollY,behavior:'instant'});
    });
  }
  function restoreFromHistory(){
    const state=history.state?.[returnStateKey];
    if(state?.version===1&&state.open&&Number.isFinite(state.pageScrollY)&&Number.isFinite(state.menuScrollTop))open(state);
    else if(dialog.open)close(false,true);
  }
  function render(){
    view?.abort();view=new AbortController();
    const ko=isKo();dialog.innerHTML=markup(ko,onHome);trigger.setAttribute('aria-label',ko?'전체 메뉴 열기':'Open full menu');
    const brand=document.querySelector('.site-header .brand').cloneNode(true);brand.setAttribute('aria-label',ko?'Auxtho 회사 홈':'Auxtho company home');dialog.querySelector('.am-brand-slot').append(brand);
    syncLanguageLink();
    setupPanel(ko,view.signal);
    dialog.querySelector('.am-close').addEventListener('click',()=>close());
  }

  // Keep search local. Normalise punctuation, Hangul spacing and UK/US spelling.
  const notes=[["iphone","ISP","“모자는 내가 고를게.” 나머지 두 가지는?","“I’ll handle the hat.” What about the other two?"],["connection-resume","Metdol","연결이 끊긴 뒤에도 같은 작업을 이어갈 수 있을까?","Resuming a file transfer after a disconnect"],["schedule-revision","Moirion · ISP","월요일로 다시 잡은 일정, 시간도 저녁 7시일까?","When we move a plan to Monday, is it still at 7 pm?"],["targeted-hold","Ardamire · WhiteCell","동시에 두 번 요청하면 두 번 실행될까?","What happens when the same request arrives twice?"],["continue","ISP","“계속해”라고 하면 어디까지 해야 할까?","What should “continue” mean?"],["metdol-room","Metdol","네 AI가 같은 질문에 차례로 답했습니다","Four AI conversations took turns in one room"],["metdol-12-14","Metdol","두 에이전트가 서로의 파일을 검토했습니다","Two agents checked each other’s files"],["replay-record-title","Auxtho · Replay","검토 기준일을 바꾸면 원래 결정은 그대로일까?","One document, two review dates"],["december-receivers-title","WhiteCell · Ardamire","잘못된 수신함에 문서가 도착했을까?","What reached the wrong inbox?"],["metdol-12-10","Metdol","연결된 컴퓨터의 작업 세션을 찾았습니다","Finding a session on a paired computer"],["whitecell-note-title","WhiteCell","기록에 남아 있던 경고","The warning was in the record"],["metdol-11-12","Metdol","작업 중인 창을 바꾸지 않고 다른 창을 확인했습니다","Checking a window without interrupting the foreground task"],["metdol-11-10","Metdol","같은 모델과 질문을 두 컴퓨터에서 비교했습니다","The same model and prompt on two computers"],["agent-runner-record-title","Agent Runner","여섯 AI의 검토 결과를 한 편의 브리핑으로","Six reviewed files, one briefing"],["metdol-original","Metdol","다른 컴퓨터에 맡긴 일은 어떻게 확인할까?","How do you check work on another computer?"],["workflow-record-title","Auxtho","문서 검토부터 파일 확인까지","From review to file verification"],["metdol-10-08","Metdol · Moirion","Mac의 기록에 대해 아이폰에서 질문했습니다","A selected Mac entry, revisited on iPhone."],["metdol-10-05","Metdol · Moirion","Mac의 AI 답변을 아이폰에서 받았습니다","An iPhone answer from its paired Mac."],["ardamire-record-title","Ardamire","Ardamire가 실행 직전에 확인하는 것","What Ardamire checks before an action"],["metdol-09-30","Metdol · Moirion","아이폰에서 Windows의 답변을 받았습니다","An iPhone answer from Windows."],["metdol-09-26","Metdol","접수 응답이 사라져도 완료된 결과를 복구했습니다","A lost acknowledgement, a recovered result."],["metdol-09-23","Metdol","Windows에서 작업 취소와 정리를 검증했습니다","Windows local cancellation and cleanup."],["metdol-09-21","Metdol · Agent Runner","Agent Runner의 작업 전달과 결과 검증","AgentRunner work delivered and verified."],["metdol-09-20","Metdol","자료·모델·도구로 보고서를 만들었습니다","Source, model and tool produce a brief."],["metdol-09-20-model","Metdol · Moirion","Moirion에서 Windows 모델의 답변을 받았습니다","Moirion receives a Windows model answer."],["metdol-09-19","Metdol","컴퓨터를 연결해 실제 AI 모델을 실행했습니다","Real model execution across computers."],["metdol-09-18","Metdol","작업에 맞는 자원을 평가합니다","Assessing resources for a task"]];
  const normal=value=>value.normalize('NFKC').toLowerCase()
    .replace(/synchronisation/g,'synchronization').replace(/defense/g,'defence')
    .replace(/[\s·.,:/_+–—\-]+/g,' ').trim();
  const compact=value=>normal(value).replaceAll(' ','');
  function buildIndex(lang,home){
    const t=(k,e)=>lang==='ko'?k:e;
    const products=t('제품과 기술','Products & technology'),work=t('업무 사례','Review cases');
    const entries=[],seen=new Set();
    function add(name,link,group,aliases='',priority=2){
      if(!name||!link||seen.has(link))return;
      const title=compact(name),keywords=compact(aliases),text=compact([name,aliases,group].join(' '));
      entries.push({name,link,group,title,keywords,text,priority});seen.add(link);
    }
    add('Replay',home+'#replay',work,'리플레이 기준일 재검토 감사 발행 승인 이력 audit history review approval Replay Entry Replay Lab');
    add(t('보고서 검토 체험','Try the report review'),'/demo/singapore-source-review/?lang='+lang,work,'규제 원문 금융 싱가포르 MAS approval demo controls regulatory review');
    add(t('원장 대사 및 반출 기록','Ledger reconciliation and export'),home+'#case',work,'승인 보고서 증빙 financial report ledger approval');
    add(t('방어 시험 사례','Defence test cases'),'/security/ardamire/cases/?lang='+lang,work,'보안 격리 수신처 권한 오용 WhiteCell Ardamire security');
    add(t('승인과 파일 검증','Approval and file checks'),home+'#practice',work,'release core pdf 발행 조회 검증');
    add(t('Policy Pack · 보고서에 적용한 검토 규칙','Policy Pack · Review rules for a report'),
        '/products/auxtho/?lang='+lang+'&audience=finance#af-demo',work,
        'Policy Packs 규제 팩 규정 팩 정책 팩 폴리시 팩 규제 규정 검토 규칙 묶음 내부 규정 review settings MAS compliance',1);
    add(t('규제 원문 묶음 · 영문','Regulatory Source Pack'),'/capabilities/regulatory-source-pack/#source-pack-screen',work,'Source Packs 원문 팩 출처 규제 원문');
    add(t('90초 제품 영상','90-second product film'),home+'#usage-film',work,'video walkthrough 90s 90-second product film 90초 제품 영상 동영상 무음 silent captions 자막');
    for(const [name,url,k,e,terms] of catalogue(lang))add(name,url,products+' · '+t(k,e),[k,e,terms].join(' '),0);
    for(const el of dialog.querySelectorAll('#navlinks a,.am-thought-link,.am-quick a'))add(el.textContent.trim(),el.getAttribute('href'),'Auxtho','',3);
    for(const [id,topic,k,e] of notes)add(t(k,e),'/evidence-notes.html?lang='+lang+'#'+id+(lang==='ko'?'-ko':''),t('개발노트','Development notes')+' · '+topic,k+' '+e,4);
    return entries;
  }
  function searchEntries(entries,value){
    const words=normal(value).split(' ').filter(Boolean);
    if(!words.length)return entries.slice(0,5);
    const all=words.join('');
    const rank=x=>x.title===all?0:x.priority===0&&(x.title.startsWith(all)||x.keywords.includes(all))?1:
      x.priority===0?2:x.title.startsWith(all)?3:x.priority+4;
    return entries.filter(x=>words.every(term=>x.text.includes(term))).sort((a,b)=>rank(a)-rank(b));
  }
  function setupPanel(ko,signal){
    const t=(k,e)=>ko?k:e,lang=t('ko','en');
    const $=q=>dialog.querySelector(q);
    const grid=$('.am-grid'),index=$('.menu-index'),footer=$('.am-footer'),search=$('.menu-search');
    const pane=$('#site-finder'),input=$('#site-query'),counts=$('[role=status]'),results=$('#search-results');
    const entries=buildIndex(lang,onHome?'':'/?lang='+lang);
    const find=()=>{
      const items=searchEntries(entries,input.value);
      results.replaceChildren();
      counts.textContent=normal(input.value)?(items.length?t('검색 결과 '+items.length+'건',items.length===1?'1 result':items.length+' results'):t('검색 결과가 없습니다. 다른 단어로 검색해 보세요.','No results. Try another term.')):t('주요 업무','Explore');
      for(const {link,name,group} of items){
        const a=document.createElement('a');a.href=link;
        const meta=document.createElement('small');meta.textContent=group;
        const strong=document.createElement('strong');strong.textContent=name;
        a.append(meta,strong);results.append(a);
      }
    };
    let menuScroll=0,fromLookup=false;
    function searchMode(on){
      dialog.classList.remove('entering');
      if(on&&pane.hidden)menuScroll=dialog.scrollTop;
      grid.hidden=index.hidden=footer.hidden=on;pane.hidden=!on;
      search.setAttribute('aria-expanded',String(on));
      search.setAttribute('aria-label',on?t('전체 메뉴로','Back to menu'):t('사이트 검색','Search Auxtho'));
      search.classList.toggle('from-search',on);
      if(on){
        find();dialog.scrollTop=0;
        requestAnimationFrame(()=>{if(dialog.open&&!pane.hidden)input.focus({preventScroll:true})});
      }else if(dialog.open){dialog.scrollTop=menuScroll;search.focus({preventScroll:true})}
    }
    for(const btn of index.querySelectorAll('button'))btn.onclick=()=>{
      const target=document.getElementById(btn.getAttribute('aria-controls'));
      target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'instant'});
    };
    input.oninput=find;
    input.onkeydown=e=>{
      if(e.isComposing||e.keyCode===229)return;
      if(e.key==='Enter'){e.preventDefault();results.querySelector('a')?.click()}
    };
    search.onclick=()=>searchMode(pane.hidden);
    trigger.addEventListener('click',()=>{fromLookup=false;menuScroll=0},{signal});
    if(lookup){
      lookup.setAttribute('aria-label',t('사이트 검색','Search Auxtho'));
      lookup.onclick=()=>{trigger.click();fromLookup=true;searchMode(true)};
    }
    dialog.addEventListener('keydown',e=>{
      dialog.classList.remove('entering');
      if(e.key!=='Escape'||pane.hidden||e.isComposing)return;
      e.preventDefault();
      if(fromLookup)close();else searchMode(false);
    },{signal});
    dialog.addEventListener('close',()=>{
      if(dialog.open)return;
      input.value='';searchMode(false);
      if(fromLookup)lookup.focus({preventScroll:true});
      fromLookup=false;
    },{signal});
    dialog.addEventListener('click',e=>{
      dialog.classList.remove('entering');
      const a=e.target.closest('a');
      if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button)return;
      if(a===$('.brand')&&onHome){requestAnimationFrame(()=>window.scrollTo({top:0,behavior:'instant'}));return}
      if(!a.hash||a.origin!==location.origin||a.pathname!==location.pathname||a.search!==location.search)return;
      const target=document.getElementById(a.hash.slice(1));
      if(target?.tagName==='DETAILS')target.open=true;
      if(onHome&&a.hash==='#case'&&!pane.hidden)document.getElementById('financial').click();
    },{capture:true,signal});
  }
  render();
  trigger.addEventListener('click',()=>{if(dialog.open)close();else open();});
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  dialog.addEventListener('click',e=>{
    const a=e.target.closest('a');if(!a||e.defaultPrevented)return;

    if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==='_blank'||a.hasAttribute('download'))return;
    const destination=new URL(a.href,location.href);
    const sameDocument=destination.origin===location.origin&&destination.pathname===location.pathname&&destination.search===location.search;
    let section=null;
    if(sameDocument&&destination.hash){try{section=document.getElementById(decodeURIComponent(destination.hash.slice(1)));}catch{}}
    if(section){
      e.preventDefault();
      if(destination.hash===location.hash){
        // Already at this section: close without duplicating this history entry.
        close(false);
      }else{
        // Back returns to the originating open menu; the destination stays closed.
        rememberMenu(true,a.getAttribute('href'));close(false,true);
        const current=history.state&&typeof history.state==='object'?history.state:{};
        history.pushState({...current,[returnStateKey]:null},'',destination.pathname+destination.search+destination.hash);
      }
      requestAnimationFrame(()=>section.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'}));
      return;
    }
    rememberMenu(true,a.getAttribute('href'));close(false,true);
  });
  // Restore both a reloaded history entry and Safari's cached document on Back.
  window.addEventListener('pageshow',e=>{if(e.persisted||performance.getEntriesByType('navigation')[0]?.type==='back_forward')restoreFromHistory();});
  window.addEventListener('popstate',restoreFromHistory);
  dialog.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const focusable=[...dialog.querySelectorAll('a[href],button:not([disabled]),input:not([disabled])')].filter(n=>n.getClientRects().length);const first=focusable[0],last=focusable.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}});
  let renderedLanguage=isKo();
  new MutationObserver(()=>{if(renderedLanguage===isKo())return;renderedLanguage=isKo();close(false);render();}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
