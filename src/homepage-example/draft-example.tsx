import React, {useEffect, useRef, useState} from 'react';
import {flushSync} from 'react-dom';
import {createRoot} from 'react-dom/client';
import {FileText, Rocket, ShieldCheck, User, X} from 'lucide-react';
import ChatInputHub from './ChatInputHub';
import CsvCalculationEvidence from './CsvCalculationEvidence';
import fixture from './fixture.json';
import labels from './labels.json';

const lang = document.documentElement.lang === 'ko' ? 'ko' : 'en';
const ko = lang === 'ko';
const language = labels[lang] as Record<string, string>;
const questions = {ko: '8월 원장 합계와 요약표 합계가 일치하나요?', en: 'Does the August ledger total match the summary total?'};
const question = questions[lang];
const normalized = (text: string) => text.normalize('NFKC').toLowerCase().replace(/[\s.,?!]/gu, '');
const supported = new Set([
  ...Object.values(questions),
  '8월 원장과 요약표 합계가 맞나요?',
  '8월 원장과 요약표는 일치할까요?',
  'Do the August ledger and summary totals match?',
  'Do the August ledger and summary agree?',
].map(normalized));
const pounds = new Intl.NumberFormat('en-GB', {style: 'currency', currency: 'GBP'});
const noop = () => {};

function DraftExample() {
  const [input, setInput] = useState('');
  const [turn, setTurn] = useState<{question: string; supported: boolean} | null>(null);
  const [showOriginal, setShowOriginal] = useState(true);
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const composerRef = useRef<HTMLDivElement>(null);
  const evidenceRef = useRef<HTMLDialogElement>(null);
  const evidenceScrollRef = useRef<HTMLDivElement>(null);
  const composing = useRef(false);
  const t = (key: string) => language[key] ?? key;

  useEffect(() => {
    const buttons = composerRef.current?.querySelectorAll<HTMLButtonElement>('[role="group"] button');
    buttons?.forEach(button => {
      const label = button.textContent?.trim() ?? '';
      button.setAttribute('aria-label', label);
      button.title = label;
      button.disabled = button.getAttribute('aria-pressed') === 'false';
    });
    const packet = composerRef.current?.querySelector<HTMLButtonElement>('[data-watch-target="packet-start"]');
    if (packet) packet.title = packet.textContent?.trim() ?? '';
  }, []);

  const submit = (event?: React.FormEvent) => {
    event?.preventDefault();
    const submitted = input.trim();
    if (!submitted || composing.current) return;
    setTurn({question: submitted, supported: supported.has(normalized(submitted))});
    setInput('');
  };
  const resetExample = () => {
    setTurn(null);
    setInput('');
    inputRef.current?.focus();
  };

  return <section className="draft-example" aria-label={ko ? 'Auxtho 업무 체험' : 'Try Auxtho'}>
    <dl className="draft-status">
      <div><dt>{ko ? '업무 영역' : 'Work area'}</dt><dd><ShieldCheck size={12} aria-hidden="true" />{t('governed_header.customer_review')}</dd></div>
      <div><dt>{t('governed_header.status')}</dt><dd><span>{t('governed_header.draft')}</span></dd></div>
      <div><dt>{t('governed_header.workflow')}</dt><dd>{ko ? '8월 원장 합계 대사' : 'August ledger total reconciliation'}</dd></div>
    </dl>
    <div className="draft-messages" role="log" aria-label={ko ? '예제 대화' : 'Example conversation'}>
      {turn === null ? <div className="draft-empty"><ShieldCheck size={38} aria-hidden="true" /><strong>{t('chat.enterprise_title')}</strong></div> :
        <div className="draft-turn">
          <div className="draft-message draft-user">
            <span className="draft-avatar" aria-hidden="true"><User size={16} /></span>
            <p className="draft-question" dir="auto"><span className="sr-only">{ko ? '나: ' : 'You: '}</span>{turn.question}</p>
          </div>
          <div className="draft-message draft-assistant">
            <span className="draft-avatar" aria-hidden="true"><Rocket size={17} /></span>
            <div className="draft-result">
              <span className="sr-only">Auxtho: </span>
              {turn.supported ? <>
                <strong>{ko ? '두 합계가 일치합니다.' : 'The totals match.'}</strong>
                <dl className="draft-totals">
                  <div><dt>{ko ? '원장' : 'Ledger'}</dt><dd>{pounds.format(fixture.ledger.totalCents / 100)}</dd></div>
                  <div><dt>{ko ? '요약표' : 'Summary'}</dt><dd>{pounds.format(fixture.summary.totalCents / 100)}</dd></div>
                  <div><dt>{ko ? '차이' : 'Difference'}</dt><dd>{pounds.format((fixture.ledger.totalCents - fixture.summary.totalCents) / 100)}</dd></div>
                </dl>
                <p className="draft-sources">
                  <span>{ko ? `8월 GBP 원장 ${fixture.ledger.rows}행` : `August GBP ledger: ${fixture.ledger.rows} rows`}{' '}
                    <button className="draft-source-token" type="button" aria-label={ko ? 'S1 근거 열기' : 'Open evidence S1'}
                      aria-haspopup="dialog" onClick={() => evidenceRef.current?.showModal()}>S1</button>
                  </span>
                  <span>{ko ? `요약표 ${fixture.summary.rows}행 [S2]` : `Summary: ${fixture.summary.rows} row [S2]`}</span>
                </p>
              </> : (ko ? '이 예제에서는 8월 원장과 요약표의 합계 일치 여부만 확인할 수 있습니다.'
                : 'This example only compares the totals in the August ledger and summary.')}
            </div>
          </div>
        </div>}
    </div>
    <div className="draft-prompt">
      <span>{ko ? '직접 입력하거나 아래 예제 질문을 선택하세요. 합성 자료를 사용하는 체험입니다.' : 'Type a question or choose the example below. This demo uses synthetic documents.'}</span>
      <button type="button" onClick={() => {setInput(question); inputRef.current?.focus();}}>{question}</button>
    </div>
    <div className="draft-composer" ref={composerRef}
      onCompositionStart={() => {composing.current = true;}}
      onCompositionEnd={() => {composing.current = false;}}>
      <ChatInputHub activeTier="tier2" isUltraStrict={false} effectiveRiskOfficer={false} riskOfficerEnabled={false}
        shouldShowNewPacketNudge nudgeLabel={ko ? '질문과 답변을 지우고 다시 시작합니다.' : 'Clear the question and answer to start again.'}
        startNewPacketLabel={ko ? '다시 시작' : 'Start again'} input={input}
        isStreaming={false} hasUser={true} placeholder={t('chat.placeholder_express')}
        createSessionPending={false} onTierChange={noop} onRiskOfficerToggle={noop} onStartNewPacket={resetExample}
        onSubmit={submit} onInputChange={setInput} onStop={noop} t={t} chatFormRef={formRef} chatInputRef={inputRef} />
    </div>
    <dialog ref={evidenceRef} className="draft-evidence" aria-labelledby="draft-evidence-title" onClose={() => setShowOriginal(true)}>
      <header>
        <div>
          <p>{ko ? '합성 근거 · 저장판 2' : 'Synthetic evidence · saved version 2'}</p>
          <h2 id="draft-evidence-title">ledger.csv <span>S1</span></h2>
        </div>
        <div className="draft-evidence-actions">
          <button type="button" className="draft-original-toggle" onClick={() => {
            setShowOriginal(current => !current);
            evidenceScrollRef.current?.scrollTo({top: 0});
          }}>
            <FileText size={16} aria-hidden="true" />
            <span>{showOriginal ? (ko ? '합계 보기' : 'View calculation') : (ko ? '원본 열기' : 'Open original')}</span>
          </button>
          <button type="button" onClick={() => evidenceRef.current?.close()}><X size={18} aria-hidden="true" /><span>{ko ? '닫기' : 'Close'}</span></button>
        </div>
      </header>
      <div ref={evidenceScrollRef} className="draft-evidence-body" tabIndex={0} role="region"
        aria-label={ko ? 'S1 원장 합계와 근거 행' : 'S1 ledger total and source rows'}>
        <CsvCalculationEvidence source={fixture.ledger.evidence} locale={lang} showOriginal={showOriginal} />
        {!showOriginal && <p className="draft-source-note">{ko ? '원본 CSV에서 월·통화·금액을 대조하세요.'
          : 'Check the period, currency and amounts against the original CSV.'}</p>}
      </div>
      <footer className="draft-evidence-footer">
        <a className="draft-recording" href="#wf-screen-2" onClick={() => {
          evidenceRef.current?.close();
          document.querySelector<HTMLElement>('#august-review [data-review-step="2"]')?.click();
        }}>
          {ko ? '저장된 사례에서 S1 보기' : 'View S1 in the saved case'}
        </a>
      </footer>
    </dialog>
  </section>;
}

const placeholder = document.querySelector<HTMLElement>('#auxtho [data-example-mount]');
const stylesheet = (document.currentScript as HTMLScriptElement | null)?.dataset.exampleStyles;
if (placeholder && stylesheet) {
  const host = document.createElement('div');
  host.className = 'homepage-example';
  host.hidden = true;
  const shadow = host.attachShadow({mode: 'open'});
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = stylesheet;
  const mount = document.createElement('div');
  style.addEventListener('load', () => {
    flushSync(() => createRoot(mount).render(<DraftExample />));
    placeholder.remove();
    host.hidden = false;
  }, {once: true});
  style.addEventListener('error', () => {
    host.remove();
    const status = placeholder.querySelector('[role="status"]');
    if (status) status.textContent = ko ? '체험 화면을 불러오지 못했습니다.' : 'The interactive demo could not load.';
  }, {once: true});
  shadow.append(style, mount);
  placeholder.before(host);
}
