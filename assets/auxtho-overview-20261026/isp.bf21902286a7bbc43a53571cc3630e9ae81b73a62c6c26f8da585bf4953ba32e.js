(() => {
  const url = new URL(location.href);
  const ko = url.searchParams.get('lang') === 'ko';
  const toggle = document.getElementById('isp-locale');
  if (ko) {
    document.documentElement.lang = 'ko';
    document.title = '의도 동기화 프로토콜 (ISP) | Auxtho';
    document.querySelector('meta[name="description"]').content = '지시가 바뀌면 AI는 어떤 작업을 계속해야 할까요? iPhone과 PC에서 실제로 저장된 결과를 확인했습니다.';
    document.querySelectorAll('[data-ko]').forEach(e => {e.textContent = e.dataset.ko});
    document.querySelectorAll('[data-path-ko]').forEach(e => {e.href = e.dataset.pathKo});
    for (const e of document.querySelectorAll('a[href="/"]')) e.href = '/?lang=ko';
    toggle.lang = toggle.hreflang = 'en';
    toggle.textContent = 'EN';
  }
  function setLink() {
    const next = new URL(location.href);
    next.searchParams.set('lang',ko?'en':'ko');
    toggle.href = next.pathname+next.search+next.hash;
  }
  setLink();
  window.addEventListener('hashchange',setLink);
})();
