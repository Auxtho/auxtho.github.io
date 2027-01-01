(() => {
  'use strict';

  const root = document.querySelector('[data-edition="' + document.documentElement.lang + '"] .isp-vision');
  if (!root) return;
  const get = selector => root.querySelector(selector);
  const frame = get('.isp-frame');
  const control = get('input[type="range"]');
  const toggle = get('.isp-toggle');
  const labels = get('.isp-stages');
  const [early, reset, late] = labels.querySelectorAll('button');
  const sceneButtons = Array.from(root.querySelectorAll('[data-scene]'));
  const shots = Array.from(frame.querySelectorAll('img'));
  const caption = get('figcaption');
  let scene = 0;
  let compare = true;

  function updateSplit() {
    const percent = Number(control.value);
    frame.style.setProperty('--split', percent + '%');
    early.setAttribute('aria-pressed', String(percent === 100));
    late.setAttribute('aria-pressed', String(percent === 0));
    control.setAttribute('aria-valuetext',
      early.textContent + ' ' + percent + '%, ' + late.textContent + ' ' + (100 - percent) + '%');
  }
  function setSplit(value) {
    control.value = String(Math.max(0, Math.min(100, value)));
    updateSplit();
  }
  function show() {
    for (const shot of shots) {
      shot.hidden = Number(shot.dataset.pair) !== scene || (!compare && shot.dataset.stage === 'early');
    }
    for (const button of sceneButtons) {
      button.setAttribute('aria-pressed', String(Number(button.dataset.scene) === scene));
    }
    get('.isp-switches').hidden = false;
    get('.isp-track').hidden = false;
    toggle.hidden = false;
    toggle.setAttribute('aria-pressed', String(compare));
    get('.isp-toggle span').textContent = compare ? toggle.dataset.single : toggle.dataset.compare;
    control.setAttribute('aria-label', toggle.dataset.compare + ' · ' + sceneButtons[scene].textContent);
    for (const el of [control, labels, get('.isp-divider'), get('.isp-grip'), get('.isp-track span')]) {
      el.hidden = !compare;
    }
    caption.hidden = compare;
    caption.textContent = compare ? '' : sceneButtons[scene].textContent + ' · ' + caption.dataset.later;
    setSplit(50);
  }

  toggle.addEventListener('click', () => { compare = !compare; show(); });
  early.addEventListener('click', () => setSplit(control.value === '100' ? 50 : 100));
  late.addEventListener('click', () => setSplit(control.value === '0' ? 50 : 0));
  reset.addEventListener('click', () => setSplit(50));
  sceneButtons.forEach(button => button.addEventListener('click', () => {
    scene = Number(button.dataset.scene);
    show();
  }));
  control.addEventListener('input', updateSplit);
  control.addEventListener('wheel', event => {
    if (!compare || event.ctrlKey || event.metaKey) return;
    if (!event.shiftKey && Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    const delta = event.deltaX || (event.shiftKey ? event.deltaY : 0);
    if (!delta) return;
    event.preventDefault();
    const step = Math.max(1, Math.round(Math.abs(delta) * 100 / frame.clientWidth));
    setSplit(Number(control.value) + Math.sign(delta) * step);
  }, { passive: false });
  show();
})();
