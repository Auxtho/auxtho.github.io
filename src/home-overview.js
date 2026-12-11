(function () {
  'use strict';

  const ledgerScreen = {name:'ledger-s1-v2-hosted-en.jpg', hash:'97d5d6a94622009085c64a447c88c22de7e34af07e4bed1c8beaa15817d5e4f1', width:1108, height:695};

  const captures = [
    {
      name: 'app-original-review-chat.jpg', hash: 'c99f4b6a16c5f36519497257acfec3b8d1401e3b559803bb06d0264bf83e0f7d', width: 1379, height: 1185,
      en: ['Conversation', 'Review history', 'The blocked, pending and unavailable entries belong to earlier runs. The reviewer later approved saved version 2. Handoff shows the separate export status.', 'Open the report · Version 2'],
      ko: ['업무 대화', '검토 이력', '전체 대화에 보이는 차단·대기·사용 불가는 이전 실행의 기록입니다. 이후 담당자가 저장판 2의 검토를 승인했습니다. 파일 반출 여부는 인계 화면에서 따로 확인할 수 있습니다.', '저장판 2 보고서 열기']
    },
    {
      name: 'review-editor-v2.png', hash: '9bd39f21501eeb01c46d1f37c93ed8d98dc2b704e4e083d1749ca459eed58170', width: 1379, height: 1185,
      en: ['Report', 'August reconciliation · Version 2', 'The saved report shows £120,000 in each file. The difference is £0. Select S1 to inspect the calculation.', 'Open S1 · 12 rows'],
      ko: ['보고서', '8월 원장 대조 · 저장판 2', '저장된 보고서에서 두 파일의 합계가 각각 £120,000이고 차이는 £0입니다. S1을 눌러 계산에 쓰인 원장을 확인하세요.', 'S1 원장 12행 열기']
    },
    {
      ledger: true,
      en: ['Source rows', 'S1 · August ledger', 'Rows 01–12 total £120,000.00. The first entry contributes £10,000.00. The CSV header is excluded. Recalculate the total from the cited rows and reconcile it to the reported amount.', 'View reviewer handoff'],
      ko: ['원장 12행', 'S1 · 8월 원장', '거래 01~12의 합계는 £120,000.00입니다. 그중 첫 거래가 £10,000.00입니다. 열 제목은 합산에서 제외합니다. 인용된 원본 행을 다시 합산해 보고서 금액과 대사하세요.', '검토자 인계 보기']
    },
    {
      name: 'console-handoff-workspace.jpg', hash: 'a57da209b224b1f64ec7d6e2f87bf8d812ca6714023d4fbc34bf221140cfdbde', width: 1265, height: 712,
      en: ['Handoff', 'August reconciliation · Version 2', 'The operator can see the recorded release approval for this version. Export stayed blocked because the final check could not reconstruct the source pack.', 'Read the case record'],
      ko: ['검토자 인계', '8월 원장 대조 · 저장판 2', '운영자는 이 판본에 기록된 발행 승인을 확인할 수 있습니다. 최종 검사에서 원본 묶음을 재구성할 수 없어 파일 반출은 차단됐습니다.', '사례 기록 보기']
    }
  ];

  function imageUrl(screen) {
    return '/assets/product-access/' + screen.name + '?sha256=' + screen.hash;
  }

  function screenImage(screen, alt) {
    return `<img src="${imageUrl(screen)}" width="${screen.width}" height="${screen.height}" loading="lazy" alt="${alt}">`;
  }

  function productTitle(ko) {
    return ko ? '금융 문서 검토 | Auxtho' : 'Financial document review | Auxtho';
  }

  function trialEmail(ko) {
    const subject = ko ? 'Auxtho 체험 계정 신청' : 'Auxtho trial account request';
    return 'mailto:hello@auxtho.com?subject=' + encodeURIComponent(subject);
  }

  function reviewWalkthrough(ko) {
    const lang = ko ? 'ko' : 'en';
    const t = (k, e) => ko ? k : e;
    const details = '/products/auxtho/?lang=' + lang;
    const screens = captures.map(screen=>screen.ledger ? {...screen,...ledgerScreen} : screen);
    const tabs = screens.map((screen, index) =>
      `<a href="${imageUrl(screen)}" data-review-step="${index}" aria-controls="wf-screen-${index}"${index === 0 ? ' aria-current="step"' : ''}>${screen[lang][0]}</a>`
    ).join('');
    const frames = screens.map((screen, index) => {
      const [label, title, caption] = screen[lang];
      const url = imageUrl(screen);
      const product = screen.ledger ? t('운영 App · 영문 화면', 'Hosted App · English screen') :
        index === 3 ? t('Auxtho 내부 운영 Console', 'Auxtho internal operator Console') : 'Auxtho App';
      const zoom = index === 0 ? t('과거 이력을 포함한 전체 대화', 'Full conversation and history') : t('원본 크기로 보기', 'View full size');
      const evidence = index === 0 ? `<div class="wf-request-focus">
        <div class="wf-request-summary">
          <p class="wf-eyebrow">${t('직원이 요청한 내용', 'From the original request')}</p>
          <blockquote>${t('“인용한 합계가 일치하는지 밝혀주세요.”', '“State whether the cited totals reconcile.”')}</blockquote>
          <p>${t('직원은 8월 원장 12행과 요약표 1행을 대조하고 각 합계의 근거 행을 인용해 달라고 요청했습니다.', 'The employee asked Auxtho to compare 12 ledger rows with one summary row and cite the source of each total.')}</p>
          <p class="wf-recorded-status"><strong>${t('저장판 2', 'Saved version 2')}</strong> · ${t('담당자 검토 승인 기록됨', 'Reviewer approval recorded')}</p>
        </div>
        <a class="wf-request-piece" href="${url}" target="_blank" rel="noopener" aria-label="${zoom}">
          <img src="${url}" width="${screen.width}" height="${screen.height}" loading="lazy" alt="${t('실제 App 대화에서 발췌한 직원의 원래 요청', 'The employee’s original message in the saved App conversation')}">
        </a>
      </div>` : `<div class="wf-stage"><div class="wf-plane">
        <a class="wf-full-image" href="${url}" target="_blank" rel="noopener" aria-label="${zoom} · ${label}">${screenImage(screen,product+' · '+label+'. '+caption)}</a>
        ${index === 1 ? `<a class="wf-s1" href="${imageUrl(screens[2])}" data-review-next="2" aria-label="${t('원장 합계 근거 S1 열기', 'Open the S1 ledger calculation')}"></a>` : ''}
      </div></div>`;
      return `<figure id="wf-screen-${index}" data-review-frame="${index}"${index ? ' hidden' : ''}>
        ${evidence}
        <figcaption><strong>${product} <span aria-hidden="true">/</span> ${title}</strong><p>${caption}</p><a class="wf-zoom" href="${url}" target="_blank" rel="noopener">${zoom} ↗</a></figcaption>
      </figure>`;
    }).join('');
    const actions = screens.map((screen, index) => {
      const next = screens[index + 1];
      const href = next ? imageUrl(next) : details + '#gr-handoff-title';
      return `<a class="wf-next" data-review-action="${index}" ${index ? 'hidden ' : ''}href="${href}"${next ? ' data-review-next="' + (index + 1) + '"' : ''}>${screen[lang][3]} <span aria-hidden="true">→</span></a>`;
    }).join('');
    return `<section id="august-review" class="wf-case" aria-labelledby="wf-case-title"><div class="wf-case-inner">
      <p class="wf-eyebrow">${t('저장된 사례 · 합성 금융 문서', 'Saved case · Synthetic financial documents')}</p>
      <h2 id="wf-case-title">${t('8월 원장과 요약표는 일치할까요?', 'Do the August ledger and summary agree?')}</h2>
      <div class="wf-viewer" data-review-walkthrough>
        <nav class="wf-tabs" aria-label="${t('저장된 검토의 업무 단계', 'Steps in the saved review')}">${tabs}</nav>
        <div class="wf-frames" aria-live="polite">${frames}</div>
        <div class="wf-controls"><small>${t('저장판 2의 대화·보고서·원장과 내부 Console 인계 기록입니다.', 'Saved version 2 in the App, with its reviewer handoff in the operator Console.')}</small>${actions}</div>
      </div>
    </div></section>`;
  }

  function heroMarkup(ko) {
    const t = (k, e) => ko ? k : e;
    const draft = imageUrl({name:'draft-review-workspace.png', hash:'69dfd46b83dcfbd5bd42ee9de930e49b855c1491a4c46d6a836b0bdca0de2596'});
    return `<section class="pa-hero wf-hero" id="auxtho" aria-labelledby="pa-headline"><div class="wf-layout">
      <div class="wf-intro">
        <p class="pa-label">Auxtho <span aria-hidden="true">/</span> ${t('금융 문서 검토', 'Financial document review')}</p>
        <h1 id="pa-headline">${t('금융 문서에<br>물어보세요', 'Ask about your financial documents')}</h1>
        <p class="wf-lead">${t('검토 모드를 고르고 평소 쓰는 말로 요청하세요. 보고서에서 근거가 된 원문을 열고, 담당자가 어느 판본을 승인했는지 확인할 수 있습니다.', 'Choose a review mode and ask in plain language. Open the evidence behind a finding and see which version your reviewer approved.')}</p>
        <div class="pa-actions">
          <a class="pa-main-link" href="${trialEmail(ko)}">${t('체험 계정 신청', 'Request a trial account')} <span aria-hidden="true">↗</span></a>
          <div class="wf-secondary-actions">
            <a class="pa-film-link" href="#usage-film">${t('90초 영상 보기', 'Watch the 90-second film')}</a>
            <a class="pa-login" href="https://app.auxtho.com/">${t('기존 계정 로그인', 'Sign in to Auxtho')} <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </div>
      <figure class="wf-draft">
        <a class="wf-draft-image" href="${draft}" target="_blank" rel="noopener" aria-label="${t('새 업무의 App 화면을 원본 크기로 열기','Open the full-size App workspace')}"><img src="${draft}" width="1296" height="1220" fetchpriority="high" alt="${t('금융 민원 최종 답변 업무의 Draft 화면. 입력창에는 Standard Review가 선택돼 있고 High Assurance Review, Regulated Release Review와 Risk Officer Off가 표시됩니다.', 'Financial complaint final response in Draft. The message input shows Standard Review selected, High Assurance Review, Regulated Release Review and Risk Officer Off.')}"></a>
        <figcaption><div><strong>${t('금융 민원 최종 답변 · 새 초안', 'Draft · Financial complaint final response')}</strong>
          <span class="wf-modes-text" lang="en"><span>Standard Review</span> · <span>High Assurance Review</span> · <span>Regulated Release Review</span></span>
          <small class="wf-risk" lang="en">Risk Officer Off</small></div>
          <a href="${draft}" target="_blank" rel="noopener">${t('원본 크기로 보기', 'View full size')} ↗</a></figcaption>
      </figure>
    </div><a class="wf-case-link" href="#august-review">${t('저장된 8월 원장 검토 따라가기', 'Follow the saved August review')} <span aria-hidden="true">↓</span></a></section>
    ${reviewWalkthrough(ko)}`;
  }

  function reviewModes(ko) {
    const modes = ko ? [
      ['표준 검토', '선택한 원문을 근거로 일상적인 질문에 답하거나 작업 초안을 만듭니다.'],
      ['고신뢰 검토', '보고서의 주장을 하나씩 근거와 대조해 내부 검토자가 살펴볼 쟁점을 정리합니다.'],
      ['규제용 릴리스 검토', '대외 발행을 준비하는 판본에 대해 담당자의 검토와 별도 발행 승인 여부를 확인합니다.']
    ] : [
      ['Standard Review', 'Get a working answer grounded in the sources you selected.'],
      ['High Assurance Review', 'Check individual claims against the evidence and identify gaps for internal review.'],
      ['Regulated Release Review', 'Apply the required human review and file release checks to a version intended for external use.']
    ];
    return `<details class="gr-modes"><summary>${ko ? '세 가지 검토 모드 비교' : 'Compare the three review modes'}</summary>
      <dl>${modes.map(([name,description]) => `<div><dt>${name}</dt><dd>${description}</dd></div>`).join('')}</dl></details>`;
  }

  const reviewImages = {
    overviewQueue: {name:'overview-four-state.png', hash:'bee4d6d61f2564b234d8b808a7669cbe1bdeecf655b17ccf41438fe19785acd4', width:1280, height:154},
    boardPosture: {name:'board-control-queues.png', hash:'850f86894c2ca5246b6010edb4d63efda14fdb78ecb504c2930b32cbe7164bdb', width:1360, height:404},
    calculations: {name:'report-findings-v2-en.jpg', hash:'b31b9c248b33bf10cf752564516bf46c4398bd6a046abe8e29fc66df04de5419', width:870, height:190},
    handoff: {name:'reviewer-handoff-v2-en.png', hash:'e0bf5e19247856892be35984b1909d63b0282d09fe682dcfc6100e268e77348f', width:941, height:392},
    policy: {name:'policy-checks.png', hash:'40583306e4fb6b8f05b402aa4c91c1bc22e004dbe377bacfb5731a3703df64c6', width:323, height:470},
    help: {name:'ardamire-agent-help.jpg', hash:'4df75fbff16a22cd42d79c70a281600b6d0f4bb93b594d0fa869f444893495ef', width:389, height:207},
    entry: {name:'console-replay-entry.jpg', hash:'3911058acb6e6d1b6733a5dc85009157b34147ff6431ec935f86b122dc868a9a', width:1359, height:629},
    lab: {name:'console-replay-lab.jpg', hash:'d0078f339f23fa387eee092ea8bb78ec5c40a5935c3de94f636dd5b7a33ce1d2', width:1346, height:167},
    conditions: {name:'console-replay-conditions.jpg', hash:'87b3090366fc843d947bdc3ad4e1b9a1f6275316e6f132a1d02bb4670c7ad32a', width:551, height:96}
  };

  function reviewImage(key, alt, caption, ko) {
    const lang = ko ? 'ko' : 'en';
    const rows = key === 'rows';
    const screen = rows ? ledgerScreen : reviewImages[key];
    const url = imageUrl(screen);
    const label = ko ? '원본 크기로 보기' : 'View full size';
    return `<figure class="gr-image gr-${key}"${rows ? ' id="current-ledger"' : ''}><a href="${url}" target="_blank" rel="noopener" aria-label="${alt} — ${label}">
      ${screenImage(screen,alt)}</a>
      <figcaption>${rows ? (ko ? '운영 App · 영문 화면' : 'Hosted App · English screen') + ' · ' : ''}${caption} <a href="${url}" target="_blank" rel="noopener">${label} ↗</a></figcaption></figure>`;
  }

  function usageFilm(ko) {
    const t = (k, e) => ko ? k : e;
    const chapters = [
      ['0:05', t('원본 문서와 등록 상태를 확인합니다.', 'Check the source documents and their recorded status.')],
      ['0:12', t('원장 S1의 12행과 요약표 S2의 1행이 각각 £120,000입니다. 차이는 £0입니다.', 'Compare 12 ledger rows (S1) with one summary row (S2). Both total £120,000. The difference is £0.')],
      ['0:21', t('같은 판본의 발행 승인 기록과 반출이 잠긴 이유를 확인합니다.', 'Open the reviewer handoff for that version and see why export remains locked after a recorded release approval.')],
      ['0:33', t('Ardamire Agent에서 검토자의 다음 작업 안내를 읽습니다.', 'Read the next-step guidance in Ardamire Agent.')],
      ['0:40', t('App의 문서 17건과 Console의 별도 검사 22건을 봅니다. 검사 8건은 차단됐고, 검사를 통과한 3건은 품질 검토 표본으로 선정됐습니다.', 'See 17 document packets in the App and 22 separate runs in the Console. Eight checks stopped and three clean runs were selected for QA.')],
      ['0:46', t('10월 17일에 기록된 별도 Watch 사건의 담당자와 다음 조치를 봅니다. 화면은 12월 11일에 촬영했습니다.', 'See who owns a separate Watch case and what needs a human decision. The case was recorded on 17 October and the screen captured on 11 December.')],
      ['0:55', t('Replay Entry에서 사건을 찾고 Lab에서 실험 조건을 선택합니다.', 'Find a case in Replay Entry and select experiment settings in Replay Lab.')],
      ['1:02', t('10월 13일에 저장된 비교에서는 같은 입력과 정책으로 두 모델이 다른 답을 냈습니다.', 'In a separate 13 October comparison, two models gave different answers under the same recorded inputs and policy.')],
      ['1:14', t('별도의 10월 13일 보고서 기록에서 파일 생성과 관련 이벤트를 확인합니다.', 'Inspect file creation and its related events in a separate 13 October report record.')]
    ];
    return `<section class="gr-film" id="usage-film" aria-labelledby="gr-film-title"><p class="gr-meta">${t('90초 · 영어 화면 · 한영 자막 · 배경음악', '90 seconds · English on-screen text · EN/KO captions · music')}</p>
      <h3 id="gr-film-title">${t('£120,000의 근거와 검토자 인계', 'From a £120,000 finding to reviewer handoff')}</h3>
      <p>${t('실제 App과 Console에서 촬영한 합성 사례입니다. 원장과 요약표의 합계를 비교한 뒤, 같은 보고서의 승인 기록과 파일을 반출할 수 있는지 확인합니다. 이어서 별도의 로컬 운영 보드 시연과 날짜가 표시된 조사·Replay 사례를 보여줍니다.', 'Follow an August ledger comparison into the handoff for the same saved report. The recorded decision and the export check are visible together. This film uses edited product screens from synthetic cases. The Operator Board demonstration was run locally. The later investigations and Replay results carry their own dates.')}</p>
      <video width="1920" height="1080" controls playsinline preload="none" poster="/assets/product-access/review-film-v2-poster.jpg?sha256=553eb8ff271ebeaa691b8cab97e4af0c22d5bf1cefbfecd74078f1447a723959" aria-label="${t('Auxtho 금융 문서 검토 및 인계 영상', 'Auxtho financial document review and handoff film')}">
        <source src="/assets/product-access/review-film-v4.mp4?sha256=1143711d7a60353b2f74a3ab4a1f171b055aeff00e56a1113397cb306a542da5" type="video/mp4">
        <track kind="captions" src="/assets/product-access/review-film-v4.en.vtt?sha256=8064b0769ac7e4306105ea4c46a0ce17079683dafe91c8591c1afbd60e7ede87" srclang="en" label="English">
        <track kind="captions" src="/assets/product-access/review-film-v4.ko.vtt?sha256=08eaa5e25ccec1051d7d5683afd1d959431ace0293a0e5037dfb2735dabecd36" srclang="ko" label="한국어"${ko ? ' default' : ''}>
      </video>
      <details class="gr-chapters"><summary>${t('영상의 주요 장면', 'Scenes in the film')}</summary><ol>${chapters.map(([time, label])=>`<li><time>${time}</time><span>${label}</span></li>`).join('')}</ol></details>
    </section>`;
  }

  function consoleReplay(ko) {
    const t = (k, e) => ko ? k : e;
    return `<section class="gr-replay" id="console-replay" aria-labelledby="gr-replay-title"><p class="gr-meta">${t('Auxtho Console · 운영자 화면', 'Auxtho Console · Operator view')}</p>
      <h3 id="gr-replay-title">${t('검토 정책이 달랐다면 판단도 달라졌을까요?', 'Would a different review policy change the finding?')}</h3>
      <p class="gr-replay-lead">${t('보고서의 판단에 의문이 생기면 운영자는 당시의 근거부터 확인할 수 있습니다. 다른 조건의 결과가 궁금할 때는 공식 기록과 나란히 비교할 수 있습니다.', 'When a finding is challenged, an operator can revisit the evidence behind it and compare what happens under different review conditions.')}</p>
      <p class="gr-meta">${t('아래 화면은 사건 진입과 실험 설정을 보여줍니다. 영상에는 10월 13일에 저장된 별도 비교 결과도 담았습니다.', 'These screens show case entry and experiment setup. The film also shows a comparison saved on 13 October.')}</p>
      <div class="gr-proof-pair"><article class="gr-replay-card"><h4>Replay Entry</h4>
        <p>${t('앱의 보고서 이력에서 사건 참조를 가져옵니다. Console이 현재 열람 권한을 확인하고, 해당 업무에 기록된 근거·정책·결정·결과를 검토하거나 담당자에게 인계할 경로를 보여줍니다.', 'Start with the case reference from the report history in the App. The Console checks the operator’s current access and provides a route to the recorded evidence, policy, decisions and outcome for review or handoff.')}</p>
        ${reviewImage('entry',t('사건 참조 입력과 공식 검토·인계·Replay Lab 연결을 보여주는 Replay Entry', 'Replay Entry showing the case reference field and links to the original review, handoff and lab'),t('사건을 선택하기 전의 실제 화면입니다.', 'The entry screen before a case is selected.'),ko)}
      </article><article class="gr-replay-card"><h4>Replay Lab</h4>
        <p>${t('등록된 검토 정책 또는 지원하는 보고서 생성 모델을 선택해 별도 실험을 준비합니다. 저장된 결과와 각 실행의 입력을 비교할 수 있습니다. 원래 결정과 승인은 그대로 보존되고, 새 모델 출력은 달라질 수 있습니다.', 'Prepare a separate experiment with a registered review policy or a supported report model. Compare saved results and the inputs recorded for each run. The original decisions and approvals are preserved. Model output can vary between runs.')}</p>
        ${reviewImage('lab',t('원래 결과와 승인이 보존된다고 안내하는 Replay Lab 화면', 'Replay Lab explaining how experiments preserve the original result and approvals'),t('실제 Lab의 실험 안내입니다.', 'The experiment guidance in the hosted Console.'),ko)}
        ${reviewImage('conditions',t('등록된 검토 정책과 보고서 생성 모델 선택 항목', 'Registered review policy and report-generation model controls'),t('실험을 준비할 때 선택하는 조건입니다.', 'The two settings available when preparing a comparison.'),ko)}
      </article></div></section>`;
  }

  function operationsEvidence(ko) {
    const t=(k,e)=>ko?k:e;
    return `<section class="ops-evidence" aria-label="${t('문서 검토 대기열과 운영 관제','Document queue and operator results')}">
      <article id="workspace-overview"><p class="gr-meta">Auxtho App · Overview</p>
        <h3>${t('지금 어떤 문서에 담당자가 필요한가요?', 'Which packets need a reviewer?')}</h3>
        <p>${t('합성 문서 묶음 17건을 App에서 집계했습니다. 검토자는 지금 살펴볼 문서, 차단된 문서, 발행할 준비가 된 문서를 한 화면에서 찾을 수 있습니다.', 'The App counted 17 synthetic document packets. A reviewer can see which packets need attention, which are blocked and which are ready for release.')}</p>
        ${reviewImage('overviewQueue',t('검토 대기 3건, 차단 2건, 발행 준비 2건, 당일 발행 기록 9건','App Overview showing Priority 3, Risk 2, Release 2 and Today 9'),t('로컬 App 시연 · 2026년 12월 11일 UTC 기준','Local App demo · 11 December 2026 UTC'),ko)}
        <dl>
          <div id="app-priority"><dt>Priority · 3</dt><dd>${t('담당자의 검토를 기다리는 문서입니다.','Three packets are waiting for a reviewer.')}</dd></div>
          <div id="app-risk"><dt>Risk · 2</dt><dd>${t('현재 차단된 문서입니다.','Two packets are currently blocked.')}</dd></div>
          <div id="app-release"><dt>Release · 2</dt><dd>${t('발행할 준비가 된 문서입니다.','Two packets are ready for release.')}</dd></div>
          <div id="app-today"><dt>Today · 9</dt><dd>${t('발행 기록 10건 중 9건은 12월 11일, 다른 1건은 전날입니다. 이 칸은 UTC 기준 당일만 셉니다.','Of the ten recorded releases, nine are dated 11 December UTC. One is dated the previous day.')}</dd></div>
        </dl>
      </article>
      <article id="operator-demo"><p class="gr-meta">Auxtho Console · Operator Board · Exception posture</p>
        <h3>${t('운영자는 어떤 건부터 살펴보나요?', 'Which cases need an operator?')}</h3>
        <p>${t('처음 9건은 발행 조건을 검사했습니다. 조건을 하나씩 바꾼 8건은 멈췄고, 일치한 1건은 다음 검토로 넘어갔습니다. 이어진 13건에서는 재생 자료의 무결성, 보고서 주장의 근거, 검사를 통과한 건의 표본 선정 여부를 확인했습니다.', 'The first nine runs tested release eligibility. Eight stopped when one condition changed. The matching control was ready for review. In 13 further runs, we checked replay records, tested claims against their sources and selected clean runs for QA.')}</p>
        ${reviewImage('boardPosture',t('합성 검사 22건. 무결성 이상 2, 차단 8, 담당자 검토 4, 품질 검토 표본 3, 검토 준비 5.','22 synthetic runs. Integrity issue 2, Blocked 8, Needs review 4, Assurance sample 3 and Ready 5.'),t('2026년 12월 11일 · 다섯 분류를 시연하기 위해 선정한 합성 사례 · 품질 검토 표본 처리를 수정한 로컬 Console 판본','11 December 2026 · cases chosen to exercise all five queues on the local Console candidate with updated QA sampling'),ko)}
        <div class="ops-outcomes">
          <div id="blocked-checks"><h4>${t('차단된 8건','8 checks blocked')}</h4>
            <ol>
              <li><a href="/assets/product-access/board-missing-review-record.png?sha256=994f4d03ea0b2a52ea1904768dcb4c93e744feb4fcaffc6b9dbab856516dab58" target="_blank" rel="noopener">${t('해당 업무 공간의 검토 기록이 없었습니다.','The workspace review record was missing.')}</a></li>
              <li><a href="/assets/product-access/board-different-policy-version.png?sha256=d9bd31ee1be6b492756445003d65300f8fd7ddfc0ffee62fcd8b6d2c70f5c0e6" target="_blank" rel="noopener">${t('요청이 다른 정책 판본을 참조했습니다.','The request named a different policy version.')}</a></li>
              <li><a href="/assets/product-access/board-different-workspace.png?sha256=5fbc9496d06886c75957a76ab89ad0ba3c7fddd5c4209e0f26b2cbd5601bca46" target="_blank" rel="noopener">${t('요청의 업무 공간이 기록과 달랐습니다.','The request belonged to a different workspace.')}</a></li>
              <li><a href="/assets/product-access/board-different-workflow.png?sha256=a7ebfa3f5a5f7deb78ca0cf9fb09a45954c1f07c421ff4fdd7e7fb1b0a16f555" target="_blank" rel="noopener">${t('정책이 다른 업무 흐름에 연결돼 있었습니다.','The evidence was bound to a different workflow.')}</a></li>
              <li><a href="/assets/product-access/board-different-policy-family.png?sha256=e053498986b1fe7837824405a65db1d61dec85f3cfcee948dda8a9e73395bbb3" target="_blank" rel="noopener">${t('요청의 정책 종류가 달랐습니다.','The request named a different policy family.')}</a></li>
              <li><a href="/assets/product-access/board-inactive-evidence-pack.png?sha256=62db230c35e3d11a7c9f5d3c436ef0d9785fb7e051aa71147b32e8ea1129a47d" target="_blank" rel="noopener">${t('근거 자료 묶음이 비활성 상태였습니다.','The evidence pack was inactive.')}</a></li>
              <li><a href="/assets/product-access/board-evidence-rereview-pending.png?sha256=045975dd70002003928a52cc8e141ada5ce4a4ef1eb90256baf16670f5c916dd" target="_blank" rel="noopener">${t('근거 자료의 재검토가 진행 중이었습니다.','A re-review of the evidence was pending.')}</a></li>
              <li><a href="/assets/product-access/board-different-snapshot-digest.png?sha256=d0e1b760f0b1fbcbdeb47f99cb1962adabfe85b72d81160edd6ec6e78a9dfff7" target="_blank" rel="noopener">${t('저장된 기록의 지문이 참조된 판본과 달랐습니다.','The stored fingerprint differed from the referenced snapshot.')}</a></li>
            </ol>
          </div>
          <div><div id="integrity-case"><h4>${t('무결성 이상 2건','2 integrity issues')}</h4>
            <p>${t('한 건은 재생용 근거 사본의 지문이 달라졌고, 다른 한 건은 재생 색인의 지문이 달라졌습니다. 검사기가 두 불일치를 모두 찾았습니다.','One fingerprint changed in the evidence copy used for replay. A second changed in the replay index. Both checks detected the mismatch.')}</p></div>
          <div id="needs-review-case"><h4>${t('담당자 검토 4건','4 cases need review')}</h4>
            <p>${t('원장 거래의 유효성과 입금 귀속 기간은 근거가 부족했습니다. 또 두 건은 보고서의 수수료 귀속 월이나 검토 건수가 원문과 달랐습니다.','Two sources left questions open about transaction validity and the reporting period for receipts. Two other claims gave a fee month or review count that differed from the source.')}</p></div>
          <div id="assurance-case"><h4>${t('품질 검토 표본 3건','3 assurance samples')}</h4>
            <p>${t('검사를 통과한 세 건을 품질 검토 표본으로 선정했습니다. 그중 하나를 다시 선정해도 총수는 3건이었습니다.','Three distinct clean runs were selected for QA. Selecting one of them twice still counted it once.')}</p></div>
          <div id="ready-check"><h4>${t('검토 준비 5건','5 ready for review')}</h4>
            <p>${t('발행 조건이 일치한 대조 1건, 원문 근거가 확인된 주장 4건이 다음 검토로 넘어갔습니다. 파일의 발행과 반출에는 별도 승인이 필요합니다.', 'The matching release control and four source-supported claims were ready for the next review. File release and export require separate authorisation.')}</p>
          </div></div>
        </div>
      </article></section>`;
  }

  function detailStory(ko) {
    const t = (k, e) => ko ? k : e;
    const lang = ko ? 'ko' : 'en';
    const mas = 'https://www.mas.gov.sg/regulation/guidelines/guidelines-on-artificial-intelligence-risk-management-for-financial-institutions';
    return `<section id="review-example" class="gr-detail" aria-labelledby="gr-case-title"><div class="gr-wrap">
      <p class="gr-meta">${t('8월 합성 금융 문서 · 저장된 보고서 판본 2', 'August synthetic financial documents · Saved report version 2')}</p>
      <h2 id="gr-case-title">${t('보고서의 £120,000은 어디에서 왔을까요?', 'Where did the £120,000 in the report come from?')}</h2>
      <p class="gr-deck">${t('8월 원장 12행(S1)과 요약표 한 행(S2)의 합계는 각각 £120,000이었고 차이는 £0이었습니다. 검토자는 보고서의 문장을 열어 계산에 쓰인 원장 행을 직접 읽을 수 있습니다.', 'The August ledger has 12 entries (S1). The summary has one row (S2). Each source totals £120,000. The difference was £0. A reviewer could open the finding and read the ledger rows used in the calculation.')}</p>
      <div class="gr-proof-pair">
        ${reviewImage('calculations', t('요약표와 원장 합계 및 차이 £0', 'The two totals and the £0 difference'), t('계산 화면은 근거 자료의 합계가 일치한다고 표시합니다.', 'The calculation establishes that the two source totals agree.'), ko)}
        ${reviewImage('rows', t('8월 원장. 첫 거래 £10,000.00을 포함한 12행의 합계 £120,000.00', 'August ledger. Twelve entries total £120,000.00, including £10,000.00 from the first entry.'), t('원장 01~12행을 합산합니다. 각 거래의 타당성과 원장의 완전성은 별도 검토 대상입니다.', 'The calculation uses ledger entries 01–12. Reviewers assess transaction validity and ledger completeness separately.'), ko)}
      </div>
      <nav class="gr-links" aria-label="${t('사례와 체험', 'Walkthrough and trial access')}"><a href="#gr-handoff-title">${t('같은 판본의 발행 승인 기록과 반출 차단 사유 보기', 'See the release approval and export hold for this version')} ↓</a>
        <a href="#walkthrough">${t('10월 7일 별도 사례에서 승인본 저장 과정 보기', 'Watch the separate 7 October example of an approved file being saved')} ↗</a>
        <a href="${trialEmail(ko)}">${t('체험 계정 신청', 'Request a trial account')} ↗</a><a href="https://app.auxtho.com/">${t('기존 계정 로그인', 'Sign in to Auxtho')} ↗</a></nav>

      ${usageFilm(ko)}
      <section class="gr-film" aria-labelledby="gr-handoff-title">
        <p class="gr-meta">Reviewer Handoff · ${t('Auxtho 내부 운영 Console', 'Auxtho internal operator Console')}</p><h3 id="gr-handoff-title">${t('이 판본을 지금 내보낼 수 있을까요?', 'Can this version be exported?')}</h3>
        <p>${t('이 판본에는 발행 승인 기록이 있습니다. 기록의 무결성과 근거·정책의 일치도 확인됐습니다. 최종 반출 검사에 필요한 근거 묶음의 재구성 결과를 확인할 수 없어 이 판본의 반출은 차단됐습니다.', 'The handoff shows a recorded release approval for this version. The record passed its integrity check, and the evidence and policy matched. Export stayed locked because the evidence reconstruction required for the final check was unavailable.')}</p>
        ${reviewImage('handoff',t('같은 판본의 검토 기록과 반출 차단 사유', 'Reviewer handoff with the recorded decision and the reason export remains blocked'),t('영상에 등장하는 저장판 2의 운영 Console 화면입니다.', 'The hosted Console for saved version 2 shown in the film.'),ko)}
      </section>
      ${operationsEvidence(ko)}
      <div class="gr-controls" id="workflow-guidance">
        <article class="gr-control"><div><p class="gr-meta">Policy checks</p>
          <h3>${t('검토가 끝난 이 보고서, 지금 보낼 수 있을까요?', 'Is this reviewed report ready to send?')}</h3>
          <p>${t('이 별도 App 사례에서 완료된 단계는 Created와 Reviewed입니다. Release approved부터는 완료 표시가 없습니다. 담당자는 해당 판본의 발행 권한을 따로 확인할 수 있습니다.', 'In this separate App example, Created and Reviewed are complete. Release approved has no completion mark. The reviewer can see that file release still needs its own decision.')}</p>
          <p>${t('이후 단계에서는 서버의 발행·저장 확인, 브라우저의 PDF 검증과 다운로드 요청, 서버의 파일 해시 검증 기록을 각각 확인합니다.', 'Later entries distinguish server issuance and storage, the browser’s PDF check and download request, and the server’s record of file-hash verification.')}</p></div>
          ${reviewImage('policy', t('Created와 Reviewed 두 단계가 완료된 실제 Policy checks 패널', 'Policy checks with completion marks only for Created and Reviewed'), t('표시는 이 판본에서 기록된 상태를 나타냅니다.', 'Each mark reflects the state recorded for this version.'), ko)}
        </article>
        <article class="gr-control"><div><p class="gr-meta">Ardamire Agent</p>
          <h3>${t('권한은 담당자에게, 안내는 Agent에게', 'Guidance without delegated authority')}</h3>
          <p>${t('검토 모드를 고르거나, 작업본을 저장하거나, 편집을 동료에게 넘길 때 도움말을 열어보세요. 현재 화면을 기준으로 가능한 다음 단계와 사용할 버튼을 안내합니다.', 'Open the guide when choosing a review mode, saving a working copy or handing editing to a colleague. It explains the next step and points to the controls available on the current screen.')}</p>
          <p>${t('이 화면 안내는 AI 모델을 호출하지 않습니다. 버튼은 사용자가 누르고, 승인은 권한 있는 담당자가 결정합니다.', 'Screen guidance makes no model calls. You operate the controls, and the authorised reviewer makes the approval decision.')}</p></div>
          ${reviewImage('help', t('Ardamire Agent의 What next?와 Which mode? 도움말', 'Ardamire Agent with What next? and Which mode?'), t('앱에서 직접 연 사용자 도움말입니다.', 'The help panel as it appears in the app.'), ko)}
        </article>
      </div>

      ${reviewModes(ko)}
      ${consoleReplay(ko)}
      <details class="gr-disclosure" id="review-controls"><summary>${t('어떤 기능이 검토와 발행을 뒷받침하나요?', 'What supports the review behind the scenes?')}</summary>
        <dl>
          <div><dt>Evidence Repository</dt><dd>${t('검토자가 자료와 승인 상태를 확인하고 보고서에 인용된 원문을 찾아갑니다.', 'Reviewers can inspect source documents, their approval status and the material cited in a report.')}</dd></div>
          <div><dt>Release Core · Audit trail</dt><dd>${t('근거, 정확한 판본, 담당자의 결정, 허용된 작업과 기록된 결과를 연결해 이후에도 판단 경위를 확인할 수 있습니다.', 'The evidence, exact version, reviewer decision, authorised action and recorded outcome stay linked for later inspection.')}</dd></div>
          <div><dt>Budget control</dt><dd>${t('예산 통제가 적용된 AI 작업은 실행 전에 해당 요청에 승인된 사용 한도를 확인합니다.', 'For metered AI work under budget control, the system checks the spending authority for the request before execution.')}</dd></div>
          <div><dt>WhiteCell · Ardamire</dt><dd>${t('Auxtho 전용 보안 옵션입니다. WhiteCell은 위험 신호와 근거를 연결해 특정 대상에 조치를 요청하고, Ardamire는 현재 권한과 정책을 독립적으로 확인해 허용된 조치를 집행합니다.', 'Optional safeguards for Auxtho workflows. WhiteCell investigates signals and requests a targeted response. Ardamire independently checks authority and policy before enforcing the action.')} <a href="/whitecell/?lang=${lang}">${t('설계와 시험 기록', 'Design and test records')} ↗</a></dd></div>
        </dl>
      </details>
      <details class="gr-disclosure" id="handoff-verification"><summary>${t('문서를 동료나 다른 기관에 넘긴 뒤에는 어떻게 확인하나요?', 'What can a colleague or recipient check after a handoff?')}</summary>
        <p>${t('같은 작업 공간에서 담당자는 저장한 판본의 편집을 권한 있는 동료에게 인계할 수 있습니다. 기관을 건너는 문서 전달은 다음 개발 방향입니다. 발신자가 보낸 판본과 수신 확인을 연결하고, 수신자가 QR로 발급 기록을 찾아 자신이 받은 PDF의 파일 지문과 대조하는 흐름을 설계했습니다.', 'Within a workspace, an editor can hand a saved version to an authorised colleague. Our roadmap extends that history across organisations by linking the version sent with a recipient’s acknowledgement. A QR code would locate the issuance record so the recipient could compare the received PDF’s fingerprint with the issued copy.')} <a href="#auxtho-network">${t('기관 간 전달 설계 예시', 'See the planned inter-organisation workflow')} ↗</a></p>
      </details>
      <details class="gr-disclosure"><summary>${t('싱가포르 금융기관의 AI 감독 지침과 어떤 관련이 있나요?', 'How does this relate to MAS guidance on human oversight?')}</summary>
        <p>${t('싱가포르 통화청(MAS)의 금융기관 AI 위험관리 지침 5.9항은 위험 수준에 맞는 사람의 감독과 개입, 그 판단의 기록과 검토를 다룹니다. Auxtho에서는 검토자가 인용 근거를 확인하고 특정 판본에 내린 결정을 다시 볼 수 있습니다. 지침은 2027년 10월 7일 발효됩니다. 1.8항에 따르면 금융기관은 5.9항을 포함한 5절과 6절의 기대사항을 2028년 10월 7일까지 충족할 수 있습니다.', 'Paragraph 5.9 of the Monetary Authority of Singapore’s AI risk management guidelines covers human oversight proportionate to risk, intervention and the review of those decisions. In Auxtho, a reviewer can inspect the cited evidence and revisit the decision recorded on a specific version. The guidelines take effect on 7 October 2027. Under paragraph 1.8, financial institutions may meet the expectations in sections 5 and 6, including paragraph 5.9, by 7 October 2028.')} <a href="${mas}" target="_blank" rel="noopener">${t('MAS 공식 지침', 'Read the MAS guidelines')} ↗</a></p>
      </details>
    </div></section>`;
  }


  function homeNavigation(ko) {
    const lang = ko ? 'ko' : 'en';
    const sections = [
      ['auxtho', 'Auxtho', 'Auxtho'],
      ['software', '우리 제품', 'Our products'],
      ['technology', '기술·연구', 'Technology &amp; research'],
      ['company-resources', '회사·자료', 'Company &amp; resources'],
      ['contact', '연락처', 'Contact']
    ];
    return sections.map(([id, korean, english]) =>
      `<a href="/?lang=${lang}#${id}">${ko ? korean : english}</a>`
    ).join('');
  }

  function reviewResources(ko) {
    const t = (k, e) => ko ? k : e;
    const aux = '/products/auxtho/?lang=' + (ko ? 'ko' : 'en');
    return `<section id="auxtho-workflow" class="pa-products home-review" aria-label="${t('Auxtho 업무 흐름', 'The Auxtho workflow')}">
      ${usageFilm(ko)}
      <div class="gr-home-flow wf-more">
        <h2>${t('검토 과정을 더 보세요', 'Explore the review')}</h2>
        <nav class="pa-use-links" aria-label="${t('검토 영상과 사례', 'Film and case record')}">
          <a href="${aux}#review-example">${t('8월 원장 대조 기록', 'August reconciliation record')} ↗</a>
          <a href="${aux}#workflow-guidance">${t('Policy Checks와 Ardamire Agent', 'Policy Checks &amp; Ardamire Agent')} ↗</a>
          <a href="${aux}#console-replay">Replay Entry &amp; Lab ↗</a>
        </nav>
        <details class="wf-results"><summary>${t('운영 보드의 합성 시험 결과', 'Recorded operational checks')}</summary>
          <p><time datetime="2026-12-11">${t('2026년 12월 11일 UTC', '11 December 2026 UTC')}</time> · ${t('별도 로컬 합성 시험', 'Separate local synthetic tests')}</p>
          <nav class="pa-use-links"><a href="${aux}#app-today">App Overview · ${t('발행 기록 9건', '9 releases recorded')} ↗</a><a href="${aux}#blocked-checks">Operator Board · ${t('검사 8건 차단', '8 checks blocked')} ↗</a></nav>
        </details>
        <a id="auxtho-insurance" href="${aux}&amp;audience=insurance#auxtho-insurance">${t('보험 심사 예시', 'Insurance review example')} ↗</a>
      </div>
    </section>`;
  }

  function productsMarkup(ko) {
    const t = (k, e) => ko ? k : e;
    const lang = ko ? 'ko' : 'en';
    const journal = '/assets/portfolio-20261009/moirion-mac-write-20261009.jpg?sha256=8d35eb4ecc299b7064815f813be6a6be3a74443b6c0ff526d0a75b0029ac3e4c';
    return `<section id="software" class="pa-products home-catalogue" aria-labelledby="home-products-title">
      <span id="product" class="as-anchor" aria-hidden="true"></span>
      <h2 id="home-products-title">${t('우리 제품', 'Our products')}</h2>
      <article class="home-aux-entry">
        <h3><a href="/products/auxtho/?lang=${lang}">Auxtho ↗</a></h3>
        <p>${t('금융 문서를 검토하고, 담당자의 결정과 발행 기록을 확인합니다.', 'Review financial documents and follow each version through approval and release.')}</p>
      </article>
      <article class="pa-journal">
        <div><p class="pa-label">Moirion <span aria-hidden="true">/</span> ${t('개인을 위한 일기', 'Personal journal')}</p>
          <h3>${t('기억하고 싶은 날을 다시 펼쳐보세요', 'Come back to a day you want to remember')}</h3>
          <p>${t('날짜로 일기를 찾고, 원하는 기록 하나를 골라 AI와 이야기하세요. 대화하면서 내가 처음 쓴 글을 다시 읽을 수 있습니다.', 'Find an entry by date and choose one to talk through with AI. Your original words stay on hand as you read and reflect.')}</p>
          <a href="https://moirion.com/?lang=${lang}#iphone-beta">${t('Moirion 출시 안내', 'See Moirion release details')} ↗</a>
          <small>${t('iPhone은 한국·미국 무료 출시 예정으로 App Store 심사 중입니다. Mac은 출시 준비 중입니다.', 'A free iPhone launch is planned for South Korea and the US. The iPhone app is in App Store review. The Mac release is in preparation.')}</small>
        </div>
        <figure><a href="${journal}" target="_blank" rel="noopener"><img src="${journal}" width="1480" height="1024" loading="lazy" alt="${t('Moirion Mac 앱에서 일기를 쓰는 화면','Writing a journal entry in the Moirion Mac app')}"></a><figcaption>${t('실제 Moirion Mac 앱 화면','Actual Moirion Mac app screen')}</figcaption></figure>
      </article>
    </section>`;
  }

  function bindReviewWalkthrough(root) {
    const viewer = root.querySelector('[data-review-walkthrough]');
    if (!viewer) return;
    const steps = Array.from(viewer.querySelectorAll('[data-review-step]'));
    const frames = Array.from(viewer.querySelectorAll('[data-review-frame]'));
    const actions = Array.from(viewer.querySelectorAll('[data-review-action]'));
    const show = index => {
      for (const [i, tab] of steps.entries()) {
        if (i === index) tab.setAttribute('aria-current', 'step');
        else tab.removeAttribute('aria-current');
        frames[i].hidden = i !== index;
        actions[i].hidden = i !== index;
      }
    };
    const openLinkedFrame = () => {
      const index = frames.findIndex(frame => '#' + frame.id === location.hash);
      if (index < 0) return;
      show(index);
      frames[index].scrollIntoView({block:'start', behavior:'instant'});
    };
    openLinkedFrame();
    window.addEventListener('hashchange', openLinkedFrame);
    viewer.addEventListener('click', event => {
      const link = event.target.closest('[data-review-step], [data-review-next]');
      if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const index = Number(link.dataset.reviewStep ?? link.dataset.reviewNext);
      if (!steps[index]) return;
      event.preventDefault();
      show(index);
      steps[index].focus({preventScroll:true});
    });
    viewer.querySelector('.wf-tabs').addEventListener('keydown', event => {
      const current = steps.indexOf(event.target);
      if (current < 0) return;
      const last = steps.length - 1;
      const next = {ArrowRight:(current+1)%steps.length, ArrowLeft:(current+last)%steps.length, Home:0, End:last}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      show(next);
      steps[next].focus({preventScroll:true});
    });
  }

  function safeguards(ko) {
    const t = (k, e) => ko ? k : e;
    const lang = ko ? 'ko' : 'en';
    return `<section class="as-home as-connected" id="security" aria-labelledby="as-connected-title"><div class="as-wrap">
      <div class="as-section-head"><h2 id="as-connected-title">${t('Auxtho 보안 옵션', 'Security options for Auxtho')}</h2></div>
      <div class="as-defense-pair"><article class="as-defense-item"><h3 class="as-defense-name"><button type="button" data-as-toggle aria-expanded="false" aria-controls="as-defense-panel">Ardamire<span>Defense Layer</span><i aria-hidden="true">+</i></button></h3><div class="as-defense-panel" id="as-defense-panel" hidden><div class="as-defense-inner"><p class="as-row-headline">${t('AI가 할 수 있는 일과, 해도 되는 일은 다릅니다.','What AI can do isn’t always what it’s allowed to do.')}</p><p>${t('허용된 작업은 이어가고, 권한 밖 행동은 제한합니다. 문제가 생기면 기록된 근거를 따라갑니다.','Keep actions within authorised boundaries, let approved work continue, and follow the evidence when something goes wrong.')}</p><a class="as-secondary" href="/products/ardamire/?lang=${lang}">${t('Defense Layer 알아보기','Explore Defense Layer')} <svg class="as-link-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 13 13 3M3 3h10v10"/></svg></a><a href="/products/ardamire/?lang=${lang}"><img src="/assets/portfolio-20261009/ardamire-console-redacted.png?sha256=adfbb9d12f1f5c1b4d47ee158a0dee209bbe08546ee8bfb536ef21d79c3b794b" alt="${t('공개된 Ardamire Console 화면','Published Ardamire Console screen')}" loading="lazy"></a><p class="as-source-note">${t('Auxtho의 지정 처리 경로를 대상으로 한 자체 시험 화면','First-party test screen from identified Auxtho processing paths')}</p></div></div></article><article class="as-defense-item"><h3 class="as-defense-name"><button type="button" data-as-toggle aria-expanded="false" aria-controls="as-whitecell-panel">Ardamire<span>WhiteCell</span><i aria-hidden="true">+</i></button></h3><div class="as-defense-panel" id="as-whitecell-panel" hidden><div class="as-defense-inner"><p class="as-row-headline">${t('위험 신호는, 결론이 아닙니다.','A warning is not a verdict.')}</p><p>${t('위험 신호와 조사 근거를 연결하도록 설계한 AI 방어 구조입니다. 관찰한 사실과 추정을 구분하고, 사람의 대응 판단을 중심에 둡니다.','An AI defence architecture designed to connect risk signals with evidence for investigation. It distinguishes observations from inferences and puts human response decisions at the centre.')}</p><a class="as-secondary" href="/whitecell/?lang=${lang}">${t('WhiteCell 알아보기','Explore WhiteCell')} <svg class="as-link-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 13 13 3M3 3h10v10"/></svg></a><a class="as-workflow-visual as-defense-visual" href="/whitecell/?lang=${lang}"><span class="as-visual-caption">${t('구조 개요','ARCHITECTURE OVERVIEW')}</span><span class="as-record-step"><small>01</small><b>${t('위험 신호 관찰','Observe warning signs')}</b></span><span class="as-record-step"><small>02</small><b>${t('사실과 추정 구분','Separate observations from inferences')}</b></span><span class="as-record-step"><small>03</small><b>${t('조사와 대응 준비','Prepare investigation and response')}</b></span></a><p class="as-source-note">${t('방어 구조 설계 · 검증 범위는 상세에서 확인','Defence architecture design · see the test scope in detail')}</p></div></div></article></div>
    </div></section>`;
  }

  function fileVerification(ko) {
    const t = (k, e) => ko ? k : e;
    const lang = ko ? 'ko' : 'en';
    const poster='/assets/portfolio-20261009/video-poster.png?sha256=ab0a9da8695a942fb458aa79dfee4bea848600e77df50bfa7f3a9ca33ee1970d';
    const video='/assets/portfolio-20261009/walkthrough.mp4?sha256=2a2e109cc822ae0e5113b11104a3415363e4280fd58b3fe0e73b8ba871500492';
        return `<section class="as-home as-proof" id="practice" aria-label="${t('발행 파일 검증', 'Issued file verification')}"><details class="home-file-proof"><summary>${t('별도 사례 · 10월 7일 발행 파일 검증 보기', 'Separate case · Verify an issued file from 7 October')}</summary><div class="as-wrap as-proof-layout"><div><p class="as-kicker">${t('근거와 판단의 기록','EVIDENCE AND DECISIONS')}</p><h2 id="as-proof-title">${t('인용한 원문부터,<br> 승인한 파일까지','From the cited source<br> to the approved file')}</h2><p>${t('보고서의 문장과 인용한 원문을 나란히 확인하고, JSON과 PDF를 각각 승인해 저장한 자체 시험입니다.','In this recorded Auxtho test, reviewers inspect a report statement beside its cited source, then separately approve and save the JSON and PDF files.')}</p><a class="as-secondary" href="/products/auxtho/?lang=${lang}#verification">${t('실제 화면과 검증 범위 보기','See the screens and test scope')} <svg class="as-link-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 13 13 3M3 3h10v10"/></svg></a></div><div class="as-video" id="walkthrough"><video controls playsinline preload="none" poster="${poster}" aria-label="${t('2026년 10월 7일 자체 합성시험 영상','Synthetic test recorded on 7 October 2026')}"><source src="${video}" type="video/mp4"></video><p class="as-source-note">${t('2026-10-07 가상 자료를 사용한 자체 시험 · 약 30초·무음. 저장된 파일을 검증한 사례이며, 외부 수신자에게 전달됐는지는 검증하지 않았습니다.','7 October 2026 · Auxtho-controlled test using synthetic data · about 30 seconds, silent. Verifies saved files; delivery to an external recipient was not tested.')}</p></div></div></details></section>`;
  }

  function bindTrustFilm(root) {
    const button = root.querySelector('[data-trust-film-play]');
    const film = root.querySelector('#document-trust-film');
    if (!button || !film) return;
    const showPoster = () => { film.hidden = true; button.hidden = false; };
    button.addEventListener('click', () => {
      button.hidden = true;
      film.hidden = false;
      film.focus({preventScroll:true});
      film.play().catch(() => film.focus({preventScroll:true}));
    });
    film.addEventListener('ended', () => {
      const focused = document.activeElement === film;
      showPoster();
      if (focused) button.focus({preventScroll:true});
    });
    showPoster();
  }

  function documentHistory(ko) {
    const t = (k, e) => ko ? k : e;
    const lang = ko ? 'ko' : 'en';
    return `<section class="as-home as-direction" id="auxtho-network" aria-labelledby="as-direction-title">
      <div class="as-wrap as-direction-inner"><div>
        <p class="as-kicker">${t('개발 중 · 금융기관 간 문서 신뢰 인프라','In development · Inter-organizational Document Trust Infrastructure')}</p>
        <h2 id="as-direction-title">${t('조직 간 공유되는 문서 이력을 향하여','Towards a shared document history across organisations')}</h2>
        <p>${t('A은행이 AI를 활용해 보고서를 작성할 때, 문서를 만든 목적과 각 판본을 작성·수정한 사람, 검토하고 발행을 승인한 사람까지 기록으로 잇는 기능을 개발하고 있습니다. B은행은 QR 코드나 검증 코드로 받은 파일이 A은행이 발행한 판본과 일치하는지 확인할 수 있게 됩니다.','Bank A could prepare an AI-assisted report and record why it was needed, who wrote or revised each version, and who reviewed and approved it for issue. Bank B could scan a QR code or enter a verification code to check its copy against the version Bank A issued.')}</p>
        <p>${t('두 기관이 모두 Auxtho를 쓰면 누가 어느 판본을 보냈고 누가 수신을 확인했는지가 이어집니다. 권한이 있는 담당자는 문제가 생기기 전에도 문서가 누구를 거쳐 왔고 어느 기관이 마지막으로 수신을 확인했는지 살펴볼 수 있게 됩니다. 받은 문서를 검증하는 경험이 다음 기관의 참여로 이어지면, 은행·보험사·감독기관 간의 후속 전달도 같은 기록에 쌓여 문서가 쓰이는 동안 그 경로를 따라갈 수 있습니다.','If both institutions use Auxtho, each transfer would link the person who sent that version to the person who confirmed receipt. Before a decision is challenged, authorised staff could trace the document’s path to the last institution to acknowledge receipt. A document could introduce the next bank, insurer or regulator to Auxtho through verification. If they joined, their onward handoffs could extend that history over the life of the document.')}</p>
        <a href="/products/auxtho/?lang=${lang}#auxtho-network">${t('은행 A에서 B·C로 이어지는 가상 사례 보기','Explore the fictional bank-to-bank example')} <svg class="as-link-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 13 13 3M3 3h10v10"/></svg></a>
      </div>
      <figure class="trust-motion">
        <button type="button" class="trust-play" data-trust-film-play aria-controls="document-trust-film" hidden>
          <img src="/assets/product-access/trust-network-poster.png?sha256=15c6e60cb17e60a1e739615255e826e62e798ad9fb472ef34fd39e7a6d4f18c0" width="1200" height="900" loading="lazy" alt="">
          <span><b aria-hidden="true">▶</b> ${t('애니메이션 재생', 'Play animation')}</span>
        </button>
        <video id="document-trust-film" width="1200" height="900" controls playsinline muted preload="metadata" tabindex="0"
          poster="/assets/product-access/trust-network-poster.png?sha256=15c6e60cb17e60a1e739615255e826e62e798ad9fb472ef34fd39e7a6d4f18c0"
          aria-label="${t('가상 기관 간 문서 전달 과정. 24초 무음 애니메이션', 'Document handoffs between fictional institutions. Silent 24-second animation')}" aria-describedby="trust-motion-caption">
          <source src="/assets/product-access/trust-network-loop.mp4?sha256=163633bed8a0aea35e738c297fc54cfac276dea8135ae6b70fab3f871e9be4ca" type="video/mp4">
        </video>
        <figcaption id="trust-motion-caption">
          <strong>${t('가상 기관 간 전달 예시 · 24초', 'Illustrative handoffs · 24 seconds')}</strong>
          ${t('B은행의 파일 대조와 수신 확인을 따로 보여줍니다. 마지막에는 보험사 D가 판본 2를, 감독기관 E가 판본 1을 수신 확인합니다.', 'Bank B checks the file and then acknowledges receipt. The paths end with insurer D acknowledging version 2 and regulator E acknowledging version 1.')}
        </figcaption>
      </figure>
    </div></section>`;
  }

  function research(ko) {
    const t = (k, e) => ko ? k : e;
    const lang = ko ? 'ko' : 'en';
    return `<section class="as-home as-connected" id="technology" aria-labelledby="home-research-title"><div class="as-wrap">
      <div class="as-section-head"><h2 id="home-research-title">${t('기술·연구', 'Technology &amp; research')}</h2></div>
      <article class="as-product-row as-metdol-row"><h3 class="as-row-name"><button type="button" data-as-toggle aria-expanded="false" aria-controls="as-metdol-panel">Metdol<span aria-hidden="true">+</span></button></h3><div class="as-row-content" id="as-metdol-panel" hidden><div class="as-row-copy"><p class="as-kicker">${t('컴퓨터를 연결하는 AI 작업','AI WORK ACROSS COMPUTERS')}</p><p class="as-row-headline">${t('컴퓨터는 여러 대. 지시는 한곳에서.','Multiple computers. One place to direct the work.')}</p><p>${t('지시는 한곳에서, 작업은 연결된 컴퓨터에서. 사용할 모델과 도구를 정해 일을 맡기고, 돌아온 결과와 실행 기록을 확인합니다.','Direct the work from one place. Run it on a connected computer with the models and tools you choose, then inspect the result and execution record.')}</p><a class="as-secondary" href="/products/metdol/?lang=${lang}">${t('Metdol 알아보기','Explore Metdol')} <svg class="as-link-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 13 13 3M3 3h10v10"/></svg></a><small class="as-source-note">${t('핵심 실행은 터미널 기반 · 연결 시험 범위는 상세에서 확인','Core execution is terminal-based · see the connection test scope in detail')}</small></div><a class="as-row-visual" href="/products/metdol/?lang=${lang}"><img src="/assets/portfolio-20261009/metdol-phone.png?sha256=682fc33a3a82405e2858408306469b9bec91531a7a829b9007a4df1b47db8603" alt="${t('공개된 Metdol 모바일 화면','Published Metdol mobile screen')}" loading="lazy"></a></div></article>
      <article class="as-product-row as-agentrunner-row"><h3 class="as-row-name"><button type="button" data-as-toggle aria-expanded="false" aria-controls="as-agentrunner-panel">Agent Runner<small class="as-research-badge">${t('연구 제품','RESEARCH PRODUCT')}</small><span aria-hidden="true">+</span></button></h3><div class="as-row-content" id="as-agentrunner-panel" hidden><div class="as-row-copy"><p class="as-kicker">${t('AI 팀의 작업 공간','A WORKSPACE FOR AI TEAMS')}</p><p class="as-row-headline">${t('여러 AI의 작업을, 하나의 브리핑으로.','An AI team’s work. One briefing.')}</p><p>${t('AI에게 작업과 검토를 나눠 맡기고, 결과를 하나의 브리핑으로 모읍니다. 사람은 파일과 남은 쟁점을 확인해 다음 결정을 내립니다.','Assign work and reviews across an AI team, then bring the results into one briefing. People inspect the files and unresolved questions before deciding what happens next.')}</p><a class="as-secondary" href="/products/agent-runner/?lang=${lang}">${t('Agent Runner 알아보기','Explore Agent Runner')} <svg class="as-link-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 13 13 3M3 3h10v10"/></svg></a><small class="as-source-note">${t('Mac 로컬 개발본에서 확인한 작업·검토 기록','Work and review records from a Mac local development build')}</small><div data-as-record-slot></div></div><a class="as-row-visual" href="/products/agent-runner/?lang=${lang}"><img src="/assets/portfolio-20261009/agent-runner-office.png?sha256=7a492606d9777507db1b861ca853cb980efd88a2deb141fda651bb765f775cda" alt="${t('Agent Runner 연구 제품의 공개된 오피스 화면','Published office view of the Agent Runner research product')}" loading="lazy"></a></div></article>
    </div></section>`;
  }

  function companyResources(ko) {
    const lang = ko ? 'ko' : 'en';
    return `<section class="home-resources" id="company-resources" aria-labelledby="home-resources-title">
      <div class="as-wrap"><h2 id="home-resources-title">${ko ? '회사·자료' : 'Company &amp; resources'}</h2></div>
      <div data-as-charter-slot></div>
      <nav class="home-reading-links" aria-label="${ko ? '공개 자료' : 'Public resources'}">
        <a href="/charter/defense/?lang=${lang}">${ko ? '방어 구조 헌장' : 'Defense architecture charter'} ↗</a>
        <a href="/products/agent-runner/development-record-2026-10-18/?lang=${lang}">${ko ? 'Agent Runner 개발 기록' : 'Agent Runner development record'} ↗</a>
      </nav>
    </section>`;
  }

  function markup(ko) {
    return reviewResources(ko) + safeguards(ko) + fileVerification(ko) + documentHistory(ko)
      + productsMarkup(ko) + research(ko) + companyResources(ko);
  }
  if (typeof module === 'object' && module.exports) {
    module.exports = {markup, heroMarkup, homeNavigation, detailStory, productTitle};
    return;
  }
  const main = document.querySelector('#main');
  const contact = main?.querySelector(':scope > #contact');
  const route = location.pathname.replace(/\/index\.html$/, '/').replace(/\/$/, '') || '/';
  if (main && route === '/products/auxtho') {
    const ko = document.documentElement.lang.startsWith('ko');
    function foldRecords() {
      const filmLabel = main.querySelector('#walkthrough .eyebrow');
      if (filmLabel) filmLabel.textContent = ko ? '2026년 10월 7일 · JSON·PDF 승인 및 저장 시험' : '7 October 2026 · JSON and PDF approval and storage test';
      const fold = (first, children, label, id) => {
        if (!first || !children.length || document.getElementById(id)) return;
        const details = document.createElement('details');
        details.id = id;
        details.className = 'gr-disclosure product-history';
        const summary = document.createElement('summary');
        summary.textContent = label;
        first.before(details);
        details.append(summary, ...children);
      };
      const archive = main.querySelector('#actual-evidence');
      const gallery = archive?.querySelector('.workbench');
      if (gallery) {
        archive.querySelector(':scope > h2').textContent = ko ? '제품 검증 기록' : 'Product verification records';
        const intro = archive.querySelector(':scope > .detail-intro');
        intro.textContent = '';
        const current = document.createElement('a');
        current.href = '#current-ledger';
        current.textContent = ko ? '저장판 2의 최신 S1 원장 화면 보기' : 'View the current S1 ledger screen for saved version 2';
        intro.append(current);
        fold(gallery,[gallery],ko ? '10월 7일 검증 기록 열기 · 근거(S2)·버전·JSON·PDF' : '7 October verification record · Evidence (S2), version, JSON and PDF','october-screens');
      }
      const scenario = main.querySelector('.av-compliance-view');
      if (scenario) fold(scenario.firstElementChild,Array.from(scenario.children),
        ko ? '금융 규제 검토 예시 열기 · 싱가포르 MAS' : 'Explore a regulatory review example · Singapore MAS','mas-workflow-example');
      const openTarget = () => {
        const target = document.getElementById(location.hash.slice(1));
        const details = target?.closest('details.product-history');
        if (details) details.open = true;
      };
      openTarget();
      window.addEventListener('hashchange',openTarget);
    }
    const addStory = () => {
      foldRecords();
      document.title = productTitle(ko);
      for (const meta of document.querySelectorAll('meta[property="og:title"], meta[name="twitter:title"]')) {
        meta.content = document.title;
      }
      const intro = main.querySelector(':scope > .detail-hero');
      if (!intro || main.querySelector('#review-example')) return;
      intro.insertAdjacentHTML('afterend', detailStory(ko));
      const destinations = ['#review-example', '#usage-film', '#gr-handoff-title', '#workflow-guidance', '#console-replay', '#review-controls', '#handoff-verification', '#workspace-overview', '#operator-demo', '#blocked-checks', '#ready-check', '#app-priority', '#app-risk', '#app-release', '#app-today', '#integrity-case', '#needs-review-case', '#assurance-case'];
      if (destinations.includes(location.hash)) {
        const section = main.querySelector(location.hash);
        if (section.tagName === 'DETAILS') section.open = true;
        requestAnimationFrame(() => section.scrollIntoView());
      }
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addStory, {once:true});
    else addStory();
    return;
  }
  if (!main || !contact || route !== '/') return;
  const reading = main.querySelector('#publication-links');
  const record = main.querySelector('[data-research-record]');
  const ko = document.documentElement.lang.startsWith('ko');
  const fragment = document.createRange().createContextualFragment(heroMarkup(ko) + markup(ko));
  main.replaceChildren(fragment, contact);
  main.classList.add('as-home-page');
  for (const nav of document.querySelectorAll('.desktop-nav, #mobile-menu')) nav.innerHTML = homeNavigation(ko);
  bindReviewWalkthrough(main);
  bindTrustFilm(main);
  const readingSlot=main.querySelector('[data-as-charter-slot]'),recordSlot=main.querySelector('[data-as-record-slot]');
  if(reading)readingSlot.replaceWith(reading);else readingSlot.remove();
  if(record)recordSlot.replaceWith(record);else recordSlot.remove();
  const hoverPointer=matchMedia('(hover:hover) and (pointer:fine)');
  for(const toggle of main.querySelectorAll('[data-as-toggle]')){
    const row=toggle.closest('.as-product-row,.as-defense-item'),panel=document.getElementById(toggle.getAttribute('aria-controls'));
    panel.hidden=false;row.classList.add('as-row-interactive');
    const setOpen=expanded=>{toggle.setAttribute('aria-expanded',String(expanded));row.classList.toggle('as-row-open',expanded);panel.inert=!expanded;panel.setAttribute('aria-hidden',String(!expanded));};
    setOpen(false);
    row.addEventListener('pointerenter',()=>{if(hoverPointer.matches)setOpen(true);});
    row.addEventListener('pointerleave',()=>{if(hoverPointer.matches&&!row.contains(document.activeElement))setOpen(false);});
    row.addEventListener('focusin',()=>{if(hoverPointer.matches)setOpen(true);});
    row.addEventListener('focusout',()=>{requestAnimationFrame(()=>{if(!row.contains(document.activeElement)&&!row.matches(':hover'))setOpen(false);});});
    toggle.addEventListener('click',()=>setOpen(toggle.getAttribute('aria-expanded')!=='true'));
    row.addEventListener('keydown',e=>{if(e.key==='Escape'){toggle.focus();setOpen(false);}});
  }
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  if(!preference.matches&&'IntersectionObserver' in window){
    const targets=main.querySelectorAll('.as-catalog-intro,.as-product-row,.as-section-head,.as-defense-pair,.as-proof-layout,.as-direction-inner');
    const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('as-inview');observer.unobserve(entry.target);}}},{threshold:.08,rootMargin:'0px 0px -24px 0px'});
    for(const target of targets){target.classList.add('as-reveal');const r=target.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)target.classList.add('as-inview');else observer.observe(target);}
    main.classList.add('as-motion-ready');
    preference.addEventListener('change',e=>{if(e.matches){main.classList.remove('as-motion-ready');observer.disconnect();for(const target of targets)target.classList.add('as-inview');}});
  }

  if(location.hash)requestAnimationFrame(()=>document.querySelector(location.hash)?.scrollIntoView());
})();
