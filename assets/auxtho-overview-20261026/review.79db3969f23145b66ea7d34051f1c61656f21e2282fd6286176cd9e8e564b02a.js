'use strict';
(() => {


const screens = {
  showChat: ["/assets/product-access/app-original-review-chat.jpg?sha256=c99f4b6a16c5f36519497257acfec3b8d1401e3b559803bb06d0264bf83e0f7d","Original request and earlier runs for version 2","버전 2의 요청과 이전 실행 기록"],
  entry: ["/assets/product-access/console-replay-entry.jpg?sha256=3911058acb6e6d1b6733a5dc85009157b34147ff6431ec935f86b122dc868a9a","Replay Entry · Before case selection","Replay Entry · 사건 선택 전"],
  settings: ["/assets/product-access/console-replay-conditions.jpg?sha256=87b3090366fc843d947bdc3ad4e1b9a1f6275316e6f132a1d02bb4670c7ad32a","Replay Lab · Policy and model","Replay Lab · 검토 정책과 모델"],
  repo: ["/assets/product-access/app-03-evidence-repository.jpg?sha256=cc5aed145995b1c849ee1d3a67ea258ab6ce98df75de78acb42578dac970d687","Evidence Repository","근거 자료 보관함"],
  guide: ["/assets/product-access/ardamire-agent-help.jpg?sha256=4df75fbff16a22cd42d79c70a281600b6d0f4bb93b594d0fa869f444893495ef","Ardamire Agent · Guidance","Ardamire Agent · 업무 안내"],
  overview: ["/assets/product-access/overview-seventeen-packets.png?sha256=8722bcf01e701a57f790adee9a744de5e7ab3078c6004657a3d0801455018800","App Overview · 17 synthetic packets","App Overview · 합성 자료로 구성한 검토 대상 17건"],
  board: ["/assets/product-access/board-control-queues.png?sha256=850f86894c2ca5246b6010edb4d63efda14fdb78ecb504c2930b32cbe7164bdb","Operator Board · 22 synthetic runs","Operator Board · 합성 실행 22건"],
  showReport: ["/assets/product-access/review-editor-v2.png?sha256=9bd39f21501eeb01c46d1f37c93ed8d98dc2b704e4e083d1749ca459eed58170", "Saved report, version 2", "저장된 보고서 버전 2"],
  showRows: ["/assets/product-access/ledger-s1-v2-hosted-en.jpg?sha256=97d5d6a94622009085c64a447c88c22de7e34af07e4bed1c8beaa15817d5e4f1", "S1 · 12 ledger entries", "S1 · 원장 12개 행"],
  showHandoff: ["/assets/product-access/console-handoff-workspace.jpg?sha256=a57da209b224b1f64ec7d6e2f87bf8d812ca6714023d4fbc34bf221140cfdbde", "Reviewer Handoff · Internal Console", "검토자 인계 · 내부 Console"],
  showNotice: ["/assets/proof/singapore-source-review/exact-source-page.png?sha256=7210f9c77a162aa0f720ed490b383f94c5bed35672f426ebfb47902956a5e6c7", "Cited MAS notice page", "MAS Notice FSM-N05 · 3쪽"],
  showReg: ["/assets/proof/singapore-source-review/frozen-demo.png?sha256=d4ce3a63f2e0f5e55be47c7854d2bf4d308abaeadd99448e89d50836fc75933e", "Singapore source review", "싱가포르 규정 검토"]
};
const language = document.getElementById('language');
const elements = Array.from(document.querySelectorAll('[data-ko]'));
for (const element of elements) element.dataset.en = element.textContent;
function render(lang) {
  const ko = lang === 'ko';
  document.documentElement.lang = lang;
  language.textContent = ko ? 'EN' : '한국어';
  for (const element of elements) element.textContent = element.dataset[lang];
  for (const link of document.querySelectorAll('[data-link]')) {
    const path = link.dataset.link.split('|');
    link.href = (path.length === 2 ? path[0] : '/') + '?lang=' + lang + path.at(-1);
    link.target = '_blank';
    link.rel = 'noopener';
  }
  for (const link of document.querySelectorAll('[data-notes]')) link.href = '/evidence-notes.html?lang=' + lang;
  document.getElementById('try-report').href = '/demo/singapore-source-review/?lang='+lang;
  document.getElementById('about-isp').href = '/lineage/isp/?lang='+lang;
  const subject = ko ? 'Auxtho 팀 체험 신청' : 'Auxtho guided trial request';
  const body = ko ? '담당 업무\n\n검토할 문서 종류\n\n' : 'My role\n\nType of document my team reviews\n\n';
  document.getElementById('mail').href = 'mailto:hello@auxtho.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  const frame = document.getElementById('chat');
  document.getElementById('menu').setAttribute('aria-label',ko?'메뉴':'Menu');
  document.querySelector('.switch').setAttribute('aria-label',ko?'사례 선택':'Examples');
  document.getElementById('moirion').href = 'https://moirion.com/?lang='+lang;
  document.querySelector('[data-release]').href = 'https://moirion.com/?lang='+lang+'#iphone-beta';
  for (const a of document.querySelectorAll('[data-catalog]')) a.href = '/evidence-notes.html?lang='+lang+'&product='+encodeURIComponent(a.dataset.catalog)+'#notes-'+lang;
  document.getElementById('reviewFilm').setAttribute('aria-label', ko?'보고서 검토와 인계 영상':'Report review and handoff');
  document.getElementById('savedFile').setAttribute('aria-label', ko?'10월 7일 파일 확인 영상':'Saved files on 7 October');
  document.getElementById('networkFilm').setAttribute('aria-label', ko?'가상의 기관 간 전달 예시':'Illustrative handoffs');
  for(const track of document.getElementById('reviewFilm').textTracks) track.mode = track.language===lang?'showing':'disabled';
  frame.title = ko ? '8월 원장 대사 체험' : 'August ledger example';

}
function choosePanel(ledger) {
  document.getElementById('financial').setAttribute('aria-pressed', String(ledger));
  document.getElementById('regulatory').setAttribute('aria-pressed', String(!ledger));
  document.getElementById('ledger').hidden = !ledger;
  document.getElementById('regulation').hidden = ledger;
  document.getElementById('financialRecord').hidden = !ledger;
  document.getElementById('regulatoryRecord').hidden = ledger;
}
language.onclick = () => {
  const next = new URL(location.href);
  if (!document.getElementById('regulation').hidden) next.searchParams.set('example','regulatory');
  else next.searchParams.delete('example');
  next.searchParams.set('lang', document.documentElement.lang === 'en' ? 'ko' : 'en');
  location.assign(next.href);
};
document.getElementById('financial').onclick = () => choosePanel(true);
document.getElementById('regulatory').onclick = () => choosePanel(false);
const dialog = document.getElementById('capture');
document.getElementById('showFindings').onclick = () => document.getElementById('showReg').click();
dialog.querySelector('button').onclick = () => dialog.close();
function enlarge(url,title){
  const img = dialog.querySelector('img');
  document.getElementById('imageTitle').textContent = title;
  dialog.classList.toggle('compact', title==='Policy Checks'||title==='단계별 확인 상태'||title.includes('Replay Lab')||title==='Metdol');
  img.src = url;
  img.alt = title;
  dialog.showModal();
  document.getElementById('imageCanvas').scrollTo(0,0);
}
for(const [id, screen] of Object.entries(screens)) {
  document.getElementById(id).onclick = () => enlarge(screen[0],screen[document.documentElement.lang==='ko'?2:1]);
}
for(const target of document.querySelectorAll('[data-zoom]')) {
  target.onclick = () => enlarge(target.querySelector('img').src,document.documentElement.lang==='ko'?target.dataset.labelKo:target.dataset.label);
}

// Expose all text without motion when JS animation APIs or motion preferences require it.

const portfolioRows=Array.from(document.querySelectorAll('.product-line'));
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !motionPreference.matches) {
  const reveal=(row,lag=0)=>{
    row.style.setProperty('--lag',lag+'ms');
    row.classList.add('arrived');
    row.classList.remove('waiting');
    observer.unobserve(row);
  };
  const observer=new IntersectionObserver(entries=>{
    let index=0;
    for (const item of entries) {
      if(item.isIntersecting && item.target.classList.contains('waiting'))reveal(item.target,100*index++);
    }
  },{threshold:.08,rootMargin:'0px 0px -12px 0px'});
  for(const row of portfolioRows) {
    row.classList.add('waiting');
    observer.observe(row);
    row.addEventListener('focusin',()=>{
      row.classList.remove('arrived','waiting');observer.unobserve(row);
    },{once:true});
  }
  motionPreference.addEventListener('change',()=>{
    observer.disconnect();
    for(const row of portfolioRows)row.classList.remove('arrived','waiting');
  },{once:true});
}

const film = document.getElementById('reviewFilm');
for (const target of document.querySelectorAll('[data-time]')){
  target.onclick = () => {
    film.scrollIntoView({block:'center'});
    film.focus({preventScroll:true});
    film.currentTime = Number(target.dataset.time) + 0.15;
    film.play().catch(()=>{film.controls=true});
  }
}
for (const v of document.querySelectorAll('video')){
 v.addEventListener('play',()=>document.querySelectorAll('video').forEach(other=>{if(other!==v)other.pause()}));
}
function viewAnchor(){
  const legacy = {top:'home', 'wf-screen-2':'showRows', 'auxtho-workflow':'case', 'review-example':'case', walkthrough:'usage-film', 'operator-demo':'overview'};
  const anchor = location.hash.slice(1);
  const dest = document.getElementById(Object.hasOwn(legacy,anchor) ? legacy[anchor] : anchor);
  if(!dest)return;
  if(dest.closest('details'))dest.closest('details').open=true;
  if(['august-review','showRows'].includes(dest.id))choosePanel(true);
  requestAnimationFrame(()=>dest.id==='home' ? window.scrollTo(0,0) : dest.scrollIntoView({block:'start'}));
}
for(const a of document.querySelectorAll('a[href^="#"]')){
 a.addEventListener('click',()=>{
  const dest=document.getElementById(a.hash.slice(1));
  if(dest?.tagName==='DETAILS')dest.open=true;
 });
}
window.addEventListener('hashchange',viewAnchor);
window.addEventListener('load',viewAnchor);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&e.target.closest('details[open]')&&!document.querySelector('dialog[open]')){const fold=e.target.closest('details');fold.open=false;fold.querySelector('summary').focus()}});
for(const fold of document.querySelectorAll('details'))fold.addEventListener('toggle',()=>{if(!fold.open)fold.querySelectorAll('video').forEach(el=>el.pause())});
render(new URLSearchParams(location.search).get('lang') === 'ko' ? 'ko' : 'en');
if (new URLSearchParams(location.search).get('example') === 'regulatory') choosePanel(false);

})();

// Keep the original sections as the fallback while the shared navigation mounts.
(() => {
  const bar=document.getElementById('home');
  const brand=bar.querySelector('.home-mark');
  const sections=document.getElementById('navlinks');
  const lookup=document.getElementById('find-pages');
  const fallback=document.getElementById('menu');
  bar.classList.add('site-header');
  brand.classList.add('brand');
  fallback.classList.add('menu-toggle');
  fallback.onclick=()=>fallback.setAttribute('aria-expanded',String(sections.classList.toggle('active')));
  brand.addEventListener('click',e=>{
    if(e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    requestAnimationFrame(()=>window.scrollTo({top:0,behavior:'instant'}));
  });
  document.addEventListener('DOMContentLoaded',()=>{
    if(document.getElementById('am-full-menu'))bar.classList.add('menu-ready');
    else lookup.hidden=true;
  });
})();
