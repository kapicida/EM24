(() => {
  'use strict';

  const all = (element, selector) => Array.from(element.querySelectorAll(selector));
  const get = (element, selector) => element.querySelector(selector);
  const tabSelections = new Map();

  for (const tabs of all(document, '[data-tabs]')) {
    const strip = get(tabs, '[role="tablist"]');
    const buttons = all(strip, '[role="tab"]');
    const panels = all(tabs, '[data-panel]');
    function select(key, moveFocus = false) {
      for (const button of buttons) {
        const active = button.dataset.tab === key;
        button.setAttribute('aria-selected', String(active));
        button.tabIndex = active ? 0 : -1;
        if (moveFocus && active) button.focus();
      }
      for (const panel of panels) panel.hidden = panel.dataset.panel !== key;
    }
    for (const [index, button] of buttons.entries()) {
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', button.id);
      panel.tabIndex = 0;
      button.addEventListener('click', () => select(button.dataset.tab));
      button.addEventListener('keydown', event => {
        const next = {ArrowRight:(index + 1) % buttons.length,
          ArrowLeft:(index - 1 + buttons.length) % buttons.length, Home:0, End:buttons.length - 1}[event.key];
        if (next === undefined) return;
        event.preventDefault();
        select(buttons[next].dataset.tab, true);
      });
    }
    select(buttons[0].dataset.tab);
    tabs.dataset.ready = '';
    strip.hidden = false;
    tabSelections.set(tabs, select);
  }

  const cards = all(document, '.project-card[data-group]');
  const filters = all(document, '[data-filter]');
  for (const button of filters) {
    button.addEventListener('click', () => {
      filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      const group = button.dataset.filter;
      for (const card of cards) card.hidden = Boolean(group && card.dataset.group !== group);
      const count = cards.filter(card => !card.hidden).length;
      get(document, '#resultados').textContent = count === 1 ? 'Se muestra un proyecto.' : `Se muestran ${count} proyectos.`;
    });
  }

  for (const scope of all(document, '[data-scope]')) {
    const buttons = all(scope, '[data-mv]');
    const traces = all(scope, '[data-trace]');
    for (const button of buttons) {
      button.addEventListener('click', () => {
        const mv = button.dataset.mv;
        const selected = traces.find(trace => trace.dataset.trace === mv);
        for (const trace of traces) trace.classList.toggle('is-active', trace === selected);
        for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
        for (const key of ['power','thd','volts']) get(scope, `[data-${key}-read]`).textContent = selected.dataset[key];
        const description = `Entrada de ${mv} mV pico a 1 kHz. Potencia ${selected.dataset.power} W sobre 32 ohmios. Distorsión armónica total ${selected.dataset.thd} %. Fundamental ${selected.dataset.volts} V pico.`;
        get(scope, '[data-description]').textContent = description;
        get(scope, '[data-scope-status]').textContent = description;
      });
    }
  }

  for (const instrument of all(document, '[data-bode]')) {
    const samples = JSON.parse(get(instrument, '[data-bode-points]').textContent);
    const slider = get(instrument, 'input[type="range"]');
    const cursor = get(instrument, '[data-cursor]');
    const buttons = all(instrument, '[data-mode]');
    const readings = Object.fromEntries(all(instrument, '[data-reading]').map(node => [node.dataset.reading,node]));
    const frequencyFormat = new Intl.NumberFormat('es-AR', { maximumSignificantDigits: 4 });
    const dbFormat = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const phaseFormat = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    let activeMode = 'db';

    function updateReading() {
      const [frequency, db, phase] = samples[Number(slider.value)];
      const x = (Math.log10(frequency) + 2) * 25;
      const y = activeMode === 'db' ? -db : -phase / 180 * 100;
      cursor.style.left = `${x}%`;
      cursor.style.setProperty('--dot', `${y}%`);
      readings.omega.textContent = frequencyFormat.format(frequency);
      readings.db.textContent = dbFormat.format(db);
      readings.phase.textContent = phaseFormat.format(phase);
      slider.setAttribute('aria-valuetext', `${readings.omega.textContent} radianes por segundo, ${readings.db.textContent} decibeles y ${readings.phase.textContent} grados`);
    }

    for (const button of buttons) {
      button.addEventListener('click', () => {
        activeMode = button.dataset.mode;
        const isDb = activeMode === 'db';
        for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
        for (const curve of all(instrument, '[data-curve]')) curve.style.display = curve.dataset.curve === activeMode ? '' : 'none';
        const labels = isDb ? ['0','−25','−50','−75','−100'] : ['0°','−45°','−90°','−135°','−180°'];
        all(instrument, '[data-bode-axis] span').forEach((node, i) => { node.textContent = labels[i]; });
        get(instrument, '[data-mode-title]').textContent = isDb ? 'Módulo (dB)' : 'Fase (°)';
        get(instrument, '.bode-graph title').textContent = `${isDb ? 'Módulo' : 'Fase'} frente a frecuencia angular en escala logarítmica`;
        updateReading();
      });
    }
    slider.addEventListener('input', updateReading);
    updateReading();
  }

  const dialog = get(document, '.image-dialog');
  if (dialog && typeof dialog.showModal === 'function') {
    let opener;
    for (const link of all(document, '[data-zoom]')) {
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        opener = link;
        const img = get(link, 'img');
        const large = get(dialog, 'img');
        large.alt = img.alt;
        large.src = link.href;
        get(dialog, 'p').textContent = get(link.closest('figure'), 'figcaption').textContent;
        dialog.showModal();
        get(dialog, 'button').focus();
      });
    }
    get(dialog, '[data-close-dialog]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => opener?.focus({preventScroll:true}));
  }

  const pages = all(document, '[data-page]');
  function route(focusTarget) {
    let hash = location.hash.slice(1);
    try { hash = decodeURIComponent(hash); } catch { return; }
    const target = hash ? document.getElementById(hash) : null;
    const panel = target?.closest('[data-panel]');
    if (panel) tabSelections.get(panel.closest('[data-tabs]'))?.(panel.dataset.panel);
    if (!pages.length) return;
    const page = target?.closest('[data-page]') ?? pages[0];
    for (const item of pages) item.hidden = item !== page;
    document.title = page.dataset.title;
    if (focusTarget || target) {
      const destination = target || page;
      if (focusTarget) {
        if (!destination.hasAttribute('tabindex')) destination.tabIndex = -1;
        destination.focus({preventScroll:true});
      }
      destination.scrollIntoView({block:'start', behavior:'instant'});
    }
  }
  if (pages.length) {
    get(document, '.skip').addEventListener('click', event => {
      event.preventDefault();
      get(document, 'main').focus();
    });
  }
  for (const element of all(document, '[data-enhance]')) element.hidden = false;
  window.addEventListener('hashchange', () => route(true));
  route(false);
})();
