(() => {
  'use strict';
  const initial = new URL(location.href);
  const language = initial.searchParams.get('lang');
  const ko = language === 'ko' || (language !== 'en' && initial.hash.endsWith('-ko'));
  const lang = ko ? 'ko' : 'en';
  document.documentElement.lang = lang;
  document.addEventListener('DOMContentLoaded', () => {
    const view = document.querySelector('[data-edition="'+lang+'"]');
    document.title = view.dataset.title;
    document.querySelector('meta[name="description"]').content = view.dataset.description;
    const other = view.querySelector('[data-other]');
    const select = view.querySelector('select');
    const rows = Array.from(view.querySelectorAll('article[data-product]'));
    const rowMap = new Map(rows.map(row => [row.id,row]));
    const counter = view.querySelector('[data-count]');
    const mirror = id => ko ? id.replace(/-ko$/,'') : id+'-ko';
    const isShown = row => !select.value || row.dataset.product.split('|').includes(select.value);
    const topics = new Map([
      ['Auxtho',['/products/auxtho/?lang='+lang,ko?'Auxtho 제품 보기':'Explore Auxtho']],
      ['Ardamire',['/security/ardamire/?lang='+lang,ko?'Ardamire 소개':'Explore Ardamire']],
      ['WhiteCell',['/whitecell/?lang='+lang+'#whitecell',ko?'WhiteCell 소개':'Explore WhiteCell']],
      ['Metdol',['https://metdol.com/',ko?'Metdol 홈페이지':'Visit Metdol']],
      ['Moirion',['https://moirion.com/?lang='+lang,ko?'Moirion 홈페이지':'Visit Moirion']],
      ['ISP',['/lineage/isp/?lang='+lang,ko?'ISP 소개':'About ISP']],
      ['Agent Runner',['/products/agent-runner/?lang='+lang,ko?'Agent Runner 소개':'About Agent Runner']]
    ]);
    const back = document.createElement('a');
    back.className='topic-return';
    view.querySelector('.bar').after(back);
    select.closest('label').hidden = false;
    function urlFor(hash) {
      const url = new URL(location.href);
      url.searchParams.set('lang',lang);
      if(select.value)url.searchParams.set('product',select.value);
      else url.searchParams.delete('product');
      url.hash=hash;
      return url;
    }
    function languageLink() {
      const url=new URL(location.href),id=location.hash.slice(1);
      url.searchParams.set('lang',other.dataset.other);
      url.hash = rowMap.has(id) ? mirror(id) : id==='notes-'+lang ? 'notes-'+other.dataset.other : '';
      other.href=url.pathname+url.search+url.hash;
    }
    function remember(id) {
      const next=urlFor(id);
      if(next.href!==location.href)history.replaceState(history.state,'',next);
      languageLink();
    }
    function apply(){
      let count=0;
      for(const row of rows){
        row.hidden=!isShown(row);
        if(!row.hidden)count++;
      }
      counter.textContent=ko?count+'건':String(count);
      view.querySelector('.archive').hidden=!!select.value;
      const topic=topics.get(select.value);
      back.hidden=!topic;
      if(topic){back.href=topic[0];back.textContent=topic[1]+(topic[0].startsWith('https:')?' ↗':' →')}
      languageLink();
    }
    function restore(move) {
      const url = new URL(location.href), topic=url.searchParams.get('product');
      select.value=topics.has(topic)?topic:'';
      const id=url.hash.slice(1);
      const row=rowMap.get(id);
      if(row&&!isShown(row)){select.value='';remember(id)}
      apply();
      const target=row || (id==='notes-'+lang || id==='evidence-notes' ? view.querySelector('.list') : null);
      const detail=row?.querySelector('details');
      if(detail)detail.open=true;
      if(target&&move)requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
    }
    for(const row of rows){
      const details=row.querySelector('details');
      if(details)details.addEventListener('toggle',()=>{
        if(row.hidden)return;
        if(details.open)remember(row.id);
        else if(location.hash==='#'+row.id)remember('notes-'+lang);
      });
      const button=document.createElement('button');
      button.type='button';
      button.className='note-link';
      const label=ko?'링크 복사':'Copy link';
      button.textContent=label;
      button.setAttribute('aria-label',label+' · '+row.querySelector('h3').textContent);
      const status=document.createElement('span');
      status.className='note-status';
      status.setAttribute('role','status');
      let timer;
      button.addEventListener('click', async ()=>{
        const url=urlFor(row.id);
        try{
          await navigator.clipboard.writeText(url.href);
          status.textContent=ko?'복사됨':'Copied';
        }catch{
          window.prompt(ko?'이 글의 주소를 복사하세요.':'Copy this link.',url.href);
          return;
        }
        clearTimeout(timer);
        timer=setTimeout(()=>status.textContent='',2200);
      });
      const tools=document.createElement('div');
      tools.className='note-tools';tools.append(button,status);row.querySelector('.stamp').append(tools);
    }
    select.addEventListener('change',()=>{
      for(const row of rows){
        const d=row.querySelector('details');
        if(d&&!isShown(row))d.open=false;
      }
      remember('notes-'+lang);
      apply();
    });
    restore(true);
    window.addEventListener('hashchange',()=>restore(true));
    window.addEventListener('pageshow',e=>{if(e.persisted)restore(false)});
  });
})();
