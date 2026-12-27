(() => {
  'use strict';

  document.documentElement.classList.add('js');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  /* ---------- Footer year ---------- */
  $$('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- Tabs (project tracer + toolkit) ---------- */
  function initTabs(root) {
    const tabs = $$('[role="tab"]', root);
    if (!tabs.length) return;

    const activate = (tab, { focus = false, silent = false } = {}) => {
      tabs.forEach((item) => {
        const selected = item === tab;
        item.setAttribute('aria-selected', String(selected));
        item.tabIndex = selected ? 0 : -1;
        const panel = document.getElementById(item.getAttribute('aria-controls'));
        if (panel) panel.hidden = !selected;
      });
      if (focus) tab.focus();
      if (!silent) {
        root.dispatchEvent(new CustomEvent('tabs:change', { detail: { tab, id: tab.id } }));
      }
    };

    const initial = tabs.find((tab) => tab.getAttribute('aria-selected') === 'true') || tabs[0];
    activate(initial, { silent: true });

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', (event) => {
        const index = tabs.indexOf(tab);
        let next = null;
        switch (event.key) {
          case 'ArrowRight':
          case 'ArrowDown':
            next = tabs[(index + 1) % tabs.length];
            break;
          case 'ArrowLeft':
          case 'ArrowUp':
            next = tabs[(index - 1 + tabs.length) % tabs.length];
            break;
          case 'Home':
            next = tabs[0];
            break;
          case 'End':
            next = tabs[tabs.length - 1];
            break;
          default:
            return;
        }
        event.preventDefault();
        if (next) activate(next, { focus: true });
      });
    });
  }

  $$('[data-tabs]').forEach(initTabs);

  /* ---------- Hero tracer: one-shot signal beam ---------- */
  const tracer = $('[data-tracer]');
  if (tracer) {
    const beam = $('.tracer__beam span', tracer);
    if (beam) {
      tracer.addEventListener('tabs:change', () => {
        if (reduceMotion.matches) return;
        beam.classList.remove('is-running');
        void beam.offsetWidth;
        beam.classList.add('is-running');
      });
    }
  }

  /* ---------- TDL task-flow sketch ---------- */
  const board = $('[data-board]');
  if (board) {
    const order = ['backlog', 'in-progress', 'done'];
    const labels = { backlog: 'Backlog', 'in-progress': 'In progress', done: 'Done' };
    const live = $('[data-board-status]', board);

    const updateCounts = () => {
      order.forEach((status) => {
        const list = $(`[data-list="${status}"]`, board);
        const count = $(`[data-count="${status}"]`, board);
        const empty = $(`[data-empty="${status}"]`, board);
        const total = list ? list.children.length : 0;
        if (count) count.textContent = String(total);
        if (empty) empty.hidden = total > 0;
      });
    };

    // Task buttons read their visible title + tag first, then this hidden hint.
    // Keeping the description in the DOM text avoids an aria-label that would
    // drift from the button's visible label.
    const syncLabels = () => {
      $$('.task', board).forEach((task) => {
        const from = task.dataset.status;
        const next = order[(order.indexOf(from) + 1) % order.length];
        const hint = $('[data-task-hint]', task);
        if (hint) hint.textContent = ` — in ${labels[from]}. Move to ${labels[next]}.`;
      });
    };

    updateCounts();
    syncLabels();

    board.addEventListener('click', (event) => {
      const task = event.target.closest('.task');
      if (!task || !board.contains(task)) return;
      const from = task.dataset.status;
      const fromIndex = order.indexOf(from);
      if (fromIndex < 0) return;
      const to = order[(fromIndex + 1) % order.length];
      const list = $(`[data-list="${to}"]`, board);
      if (!list || !task.parentElement) return;

      task.dataset.status = to;
      list.appendChild(task.parentElement);
      updateCounts();
      syncLabels();
      live.textContent = `${$('.task__title', task).textContent.trim()} moved to ${labels[to]}.`;
      task.focus({ preventScroll: true });
    });
  }

  /* ---------- Hand gesture sketch ---------- */
  const gestureDemo = $('[data-gesture-demo]');
  if (gestureDemo) {
    const buttons = $$('.gesture-btn', gestureDemo);
    const stage = $('[data-gesture-stage]', gestureDemo);
    const readoutName = $('[data-gesture-name]', gestureDemo);
    const readoutAction = $('[data-gesture-action]', gestureDemo);
    const copy = {
      pinch: { name: 'Pinch', action: 'slice fruit' },
      swipe: { name: 'Swipe', action: 'steer the F1 car' },
      fist: { name: 'Fist', action: 'move the mouse' },
      peace: { name: 'Peace sign', action: 'draw on the canvas' }
    };

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        const key = button.dataset.gesture;
        const item = copy[key];
        if (!item || !stage) return;
        buttons.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
        if (readoutName) readoutName.textContent = item.name;
        if (readoutAction) readoutAction.textContent = item.action;
        // Reset then re-apply the mode so the CSS animation replays from the start.
        stage.dataset.mode = '';
        void stage.offsetWidth;
        stage.dataset.mode = key;
      });
    });
  }

  /* ---------- CIEverse RAG trace ---------- */
  const rag = $('[data-rag]');
  if (rag) {
    const runButton = $('[data-rag-run]', rag);
    const steps = $$('.rag-step', rag);
    const status = $('[data-rag-status]', rag);
    const stepText = [
      'Loading documents and splitting them into passages.',
      'Embedding the passages into vectors.',
      'Embedding the question and retrieving the closest passages from FAISS.',
      'Sending the question and retrieved context to Ollama for the answer.'
    ];
    const finalText = 'Done — the answer is drafted from the retrieved passages. That is the whole RAG loop.';
    let timers = [];

    const clearTimers = () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers = [];
    };

    const setStep = (activeIndex) => {
      steps.forEach((step, index) => {
        step.classList.toggle('is-done', index < activeIndex);
        step.classList.toggle('is-active', index === activeIndex);
      });
    };

    const finish = () => {
      steps.forEach((step) => {
        step.classList.remove('is-active');
        step.classList.add('is-done');
      });
      if (steps.length) steps[steps.length - 1].classList.add('is-active');
      if (status) status.textContent = finalText;
      if (runButton) runButton.textContent = 'Trace again';
    };

    if (runButton && steps.length) {
      runButton.addEventListener('click', () => {
        clearTimers();
        steps.forEach((step) => step.classList.remove('is-active', 'is-done'));
        runButton.textContent = 'Tracing…';

        if (reduceMotion.matches) {
          setStep(steps.length - 1);
          finish();
          return;
        }

        const delay = 620;
        steps.forEach((step, index) => {
          timers.push(window.setTimeout(() => {
            setStep(index);
            if (status) status.textContent = stepText[index] || '';
          }, index * delay));
        });
        timers.push(window.setTimeout(finish, steps.length * delay + 160));
      });
    }
  }

  /* ---------- Contact form: validation + mailto handoff ---------- */
  const form = $('#contact-form');
  if (form) {
    const summary = $('#form-summary');
    const summaryList = $('#form-summary-list');
    const status = $('#form-status');

    const fields = [
      {
        input: $('#cf-name'),
        error: $('#cf-name-error'),
        message: '',
        validate(value) {
          return value.trim() ? '' : 'Enter your name.';
        }
      },
      {
        input: $('#cf-email'),
        error: $('#cf-email-error'),
        message: '',
        validate(value) {
          const email = value.trim();
          if (!email) return 'Enter your email address.';
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
            return 'Enter an email address like name@example.com.';
          }
          return '';
        }
      },
      {
        input: $('#cf-message'),
        error: $('#cf-message-error'),
        message: '',
        validate(value) {
          return value.trim() ? '' : 'Write a short message.';
        }
      }
    ].filter((field) => field.input && field.error);

    const setError = (field, message) => {
      field.message = message;
      if (message) {
        field.input.setAttribute('aria-invalid', 'true');
        field.error.textContent = message;
        field.error.hidden = false;
      } else {
        field.input.removeAttribute('aria-invalid');
        field.error.textContent = '';
        field.error.hidden = true;
      }
    };

    const renderSummary = () => {
      if (!summary || !summaryList) return fields.filter((field) => field.message).length;
      const invalid = fields.filter((field) => field.message);
      summaryList.replaceChildren();

      invalid.forEach((field) => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = `#${field.input.id}`;
        link.textContent = field.message;
        link.addEventListener('click', (event) => {
          event.preventDefault();
          field.input.focus();
        });
        item.appendChild(link);
        summaryList.appendChild(item);
      });

      summary.hidden = invalid.length === 0;
      return invalid.length;
    };

    fields.forEach((field) => {
      field.input.addEventListener('input', () => {
        if (!field.message) return;
        if (!field.validate(field.input.value)) {
          setError(field, '');
          renderSummary();
        }
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (status) {
        status.hidden = true;
        status.textContent = '';
      }

      fields.forEach((field) => {
        setError(field, field.validate(field.input.value));
      });

      const invalidCount = renderSummary();
      if (invalidCount) {
        if (summary) summary.focus();
        return;
      }

      const name = fields[0] ? fields[0].input.value.trim() : '';
      const email = fields[1] ? fields[1].input.value.trim() : '';
      const message = fields[2] ? fields[2].input.value.trim() : '';
      const subject = `Hello Manikanta — portfolio enquiry from ${name}`;
      const body = `Hi Manikanta,\n\n${message}\n\n— ${name}\n${email}`;
      const mailto = `mailto:arigelamanikanta2005@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      if (summary) summary.hidden = true;
      window.location.href = mailto;

      if (status) {
        status.textContent = 'Your email app should now be open with the message ready to send. Nothing was sent from this page. If no draft appeared, email arigelamanikanta2005@gmail.com directly.';
        status.hidden = false;
      }
    });
  }

  /* ---------- Scroll reveal + count-up numbers ---------- */
  const revealEls = $$('[data-reveal]');
  const counters = $$('[data-count-to]');

  const countUp = (el) => {
    if (el.dataset.counted === 'true') return;
    el.dataset.counted = 'true';
    const target = Number(el.dataset.countTo);
    if (!Number.isFinite(target)) return;
    if (reduceMotion.matches) {
      el.textContent = String(target);
      return;
    }

    const duration = 1250;
    const started = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - started) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) {
        window.requestAnimationFrame(tick);
      } else {
        el.textContent = String(target);
      }
    };
    window.requestAnimationFrame(tick);
  };

  const runCountersIn = (root) => {
    counters.forEach((el) => {
      if (root.contains(el)) countUp(el);
    });
  };

  const revealNow = (el) => {
    el.classList.add('is-revealed');
    runCountersIn(el);
  };

  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    revealEls.forEach(revealNow);
  } else {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        revealNow(entry.target);
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- GitHub contribution heatmap ---------- */
  const heatmap = $('[data-heatmap]');
  if (heatmap) {
    const [startISO, countsStr] = (heatmap.dataset.heatmap || '').split('|');
    const counts = (countsStr || '').split(',').map(Number);
    const valid = Boolean(startISO) && counts.length === 371 && counts.every(Number.isFinite);

    if (valid) {
      const start = new Date(`${startISO}T00:00:00Z`);
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const levelFor = (n) => (n <= 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : n <= 9 ? 3 : 4);
      const formatDate = (d) => `${dayNames[d.getUTCDay()]} ${d.getUTCDate()} ${monthNames[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
      const dates = counts.map((_, i) => new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate() + i)));

      const months = document.createElement('div');
      months.className = 'heatmap__months';
      months.setAttribute('aria-hidden', 'true');
      let lastLabelCol = -10;
      dates.forEach((d, i) => {
        const col = Math.floor(i / 7) + 1;
        const isMonthStart = i === 0 || d.getUTCMonth() !== dates[i - 1].getUTCMonth();
        if (!isMonthStart || col - lastLabelCol < 3) return;
        const label = document.createElement('span');
        label.className = 'heatmap__month';
        label.textContent = monthNames[d.getUTCMonth()];
        label.style.gridColumn = `${col} / span 3`;
        months.appendChild(label);
        lastLabelCol = col;
      });

      const grid = document.createElement('div');
      grid.className = 'heatmap__grid';
      grid.setAttribute('aria-hidden', 'true');
      const cells = document.createDocumentFragment();
      counts.forEach((n, i) => {
        const cell = document.createElement('span');
        cell.className = 'hm-cell';
        cell.dataset.level = String(levelFor(n));
        cell.dataset.index = String(i);
        cells.appendChild(cell);
      });
      grid.appendChild(cells);
      heatmap.replaceChildren(months, grid);
      heatmap.classList.add('is-ready');

      const block = heatmap.closest('.heatmap-block');
      const tip = document.createElement('div');
      tip.className = 'heatmap__tip';
      tip.setAttribute('aria-hidden', 'true');
      if (block) block.appendChild(tip);

      const showTip = (cell) => {
        if (!block) return;
        const i = Number(cell.dataset.index);
        if (!Number.isInteger(i) || !dates[i]) return;
        const n = counts[i];
        tip.textContent = `${n === 0 ? 'No contributions' : `${n} contribution${n === 1 ? '' : 's'}`} · ${formatDate(dates[i])}`;
        const cellRect = cell.getBoundingClientRect();
        const blockRect = block.getBoundingClientRect();
        const tipWidth = tip.offsetWidth;
        let x = cellRect.left + cellRect.width / 2 - blockRect.left;
        x = Math.min(Math.max(x, tipWidth / 2 + 2), blockRect.width - tipWidth / 2 - 2);
        tip.style.left = `${Math.round(x)}px`;
        tip.style.top = `${Math.round(cellRect.bottom - blockRect.top + 8)}px`;
        tip.classList.add('is-visible');
      };
      const hideTip = () => tip.classList.remove('is-visible');

      grid.addEventListener('pointerover', (event) => {
        const cell = event.target.closest('.hm-cell');
        if (cell) showTip(cell);
      });
      grid.addEventListener('pointerout', (event) => {
        if (event.target.closest('.hm-cell')) hideTip();
      });
      grid.addEventListener('pointercancel', hideTip);
      const scroller = heatmap.closest('.heatmap-scroll');
      if (scroller) scroller.addEventListener('scroll', hideTip, { passive: true });
    }
  }

  /* ---------- Repository explorer: filter chips + search ---------- */
  const explorer = $('[data-repos]');
  if (explorer) {
    const items = $$('.repo', explorer);
    const filters = $$('[data-repo-filter]', explorer);
    const search = $('[data-repo-search]', explorer);
    const status = $('[data-repo-status]', explorer);
    const empty = $('[data-repo-empty]', explorer);
    const reset = $('[data-repo-reset]', explorer);
    const total = items.length;
    const categoryNames = {
      all: 'all categories',
      ai: 'AI & data',
      web: 'Web & apps',
      practice: 'Practice & foundations',
      fork: 'Working forks'
    };
    let active = 'all';
    let query = '';

    const apply = () => {
      const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
      let visible = 0;

      items.forEach((item) => {
        const categoryOk = active === 'all' || item.dataset.category === active;
        const haystack = item.dataset.search || '';
        const searchOk = terms.every((term) => haystack.includes(term));
        const show = categoryOk && searchOk;
        item.hidden = !show;
        if (show) visible += 1;
      });

      if (status) {
        const cleanQuery = query.trim().replace(/\s+/g, ' ');
        if (visible === 0) {
          status.textContent = cleanQuery
            ? `No repositories match “${cleanQuery}”. Try a broader word or clear the filters.`
            : 'No repositories match this filter.';
        } else if (active === 'all' && !cleanQuery) {
          status.textContent = `Showing ${visible} of ${total} repositories — 20 original and 5 working forks.`;
        } else {
          const categoryText = active === 'all' ? '' : ` in ${categoryNames[active] || active}`;
          const queryText = cleanQuery ? ` matching “${cleanQuery}”` : '';
          status.textContent = `Showing ${visible} of ${total} repositories${categoryText}${queryText}.`;
        }
      }
      if (empty) empty.hidden = visible > 0;
    };

    filters.forEach((button) => {
      button.addEventListener('click', () => {
        active = button.dataset.repoFilter || 'all';
        filters.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
        apply();
      });
    });

    if (search) {
      search.addEventListener('input', () => {
        query = search.value;
        apply();
      });
      search.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && search.value) {
          search.value = '';
          query = '';
          apply();
        }
      });
    }

    if (reset) {
      reset.addEventListener('click', () => {
        active = 'all';
        query = '';
        if (search) search.value = '';
        filters.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.repoFilter === 'all')));
        apply();
        if (search) search.focus();
      });
    }

    apply();
  }

  /* ---------- Pointer spotlight on cards (fine pointers only) ---------- */
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  if (finePointer.matches && !reduceMotion.matches) {
    let lit = null;
    let frame = 0;
    let lastEvent = null;
    const paint = () => {
      frame = 0;
      if (!lit || !lastEvent) return;
      const rect = lit.getBoundingClientRect();
      lit.style.setProperty('--mx', `${Math.round(lastEvent.clientX - rect.left)}px`);
      lit.style.setProperty('--my', `${Math.round(lastEvent.clientY - rect.top)}px`);
    };
    document.addEventListener('pointermove', (event) => {
      const card = event.target instanceof Element ? event.target.closest('.pcard, .repo-card, .vault-step, .poster') : null;
      if (card !== lit) {
        lit = card;
        if (!lit) return;
      }
      lastEvent = event;
      if (!frame) frame = window.requestAnimationFrame(paint);
    }, { passive: true });
  }

  /* ---------- Reel, vault and hero deck: scroll-linked and pointer motion ---------- */
  const heroDeck = $('.hero__deck');
  const reel = $('[data-reel]');
  const reelTilt = reel ? $('.reel__tilt', reel) : null;
  const vault = $('[data-vault]');
  const vaultVisual = vault ? $('.vault__visual', vault) : null;
  const vaultDoor = vault ? $('[data-vault-door]', vault) : null;

  const updateBands = (y) => {
    if (reduceMotion.matches) {
      if (heroDeck) heroDeck.style.removeProperty('--hp');
      if (reelTilt) reelTilt.style.removeProperty('--rp');
      if (vaultDoor) {
        vaultDoor.style.removeProperty('--vp');
        vaultDoor.style.removeProperty('--vx');
        vaultDoor.style.removeProperty('--vy');
      }
      return;
    }
    const vh = window.innerHeight || 1;
    if (heroDeck) {
      const hp = Math.min(1, Math.max(0, y / vh));
      heroDeck.style.setProperty('--hp', hp.toFixed(3));
    }
    if (reelTilt && reel) {
      const rect = reel.getBoundingClientRect();
      if (rect.bottom > -180 && rect.top < vh + 180) {
        const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
        reelTilt.style.setProperty('--rp', (progress - 0.5).toFixed(3));
      }
    }
    if (vaultDoor && vault) {
      const rect = vault.getBoundingClientRect();
      if (rect.bottom > -180 && rect.top < vh + 180) {
        const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
        vaultDoor.style.setProperty('--vp', progress.toFixed(3));
      }
    }
  };

  if (vaultVisual && vaultDoor && finePointer.matches) {
    let vaultFrame = 0;
    let vaultEvent = null;
    const paintVault = () => {
      vaultFrame = 0;
      if (!vaultEvent || reduceMotion.matches) return;
      const rect = vaultVisual.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = Math.min(1, Math.max(0, (vaultEvent.clientX - rect.left) / rect.width)) - 0.5;
      const py = Math.min(1, Math.max(0, (vaultEvent.clientY - rect.top) / rect.height)) - 0.5;
      vaultDoor.style.setProperty('--vx', px.toFixed(3));
      vaultDoor.style.setProperty('--vy', py.toFixed(3));
    };
    vaultVisual.addEventListener('pointermove', (event) => {
      if (reduceMotion.matches) return;
      vaultEvent = event;
      if (!vaultFrame) vaultFrame = window.requestAnimationFrame(paintVault);
    }, { passive: true });
    vaultVisual.addEventListener('pointerleave', () => {
      vaultDoor.style.setProperty('--vx', '0');
      vaultDoor.style.setProperty('--vy', '0');
    });
  }

  /* ---------- Stacked field sheets ---------- */
  const sheetStack = $('[data-sheets]');
  const sheetEls = sheetStack ? $$('.sheet', sheetStack) : [];
  const sheetsNarrow = window.matchMedia('(max-width: 680px)');
  const updateSheets = () => {
    if (!sheetStack || !sheetEls.length) return;
    if (reduceMotion.matches || sheetsNarrow.matches) {
      sheetEls.forEach((sheet) => sheet.style.setProperty('--p', '0'));
      return;
    }
    const stackRect = sheetStack.getBoundingClientRect();
    if (stackRect.bottom < -160 || stackRect.top > window.innerHeight + 160) return;
    for (let i = 0; i < sheetEls.length - 1; i += 1) {
      const gap = sheetEls[i + 1].getBoundingClientRect().top - sheetEls[i].getBoundingClientRect().top;
      const progress = Math.min(1, Math.max(0, 1 - (gap - 16) / 280));
      sheetEls[i].style.setProperty('--p', progress.toFixed(3));
    }
  };

  /* ---------- Scroll progress, scroll percentage, active nav, header state ---------- */
  const progressBar = $('[data-scroll-progress]');
  const progressPct = $('[data-scroll-pct]');
  const header = $('.site-header');
  const navLinks = $$('.site-nav a[href^="#"]');
  const navSections = navLinks
    .map((link) => ({ link, section: document.querySelector(link.getAttribute('href')) }))
    .filter((pair) => pair.section);

  const updateActiveNav = (y) => {
    if (!navSections.length) return;
    const doc = document.documentElement;
    const atBottom = window.innerHeight + y >= doc.scrollHeight - 2;
    const probe = y + (header ? header.offsetHeight : 0) + 80;
    let currentId = null;
    navSections.forEach(({ section }) => {
      const top = section.getBoundingClientRect().top + y;
      if (top <= probe) currentId = section.id;
    });
    if (atBottom && navSections.length) currentId = navSections[navSections.length - 1].section.id;
    navSections.forEach(({ link, section }) => {
      if (section.id === currentId) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  };

  let scrollFrame = 0;
  const updateScrollUI = () => {
    scrollFrame = 0;
    const doc = document.documentElement;
    const y = window.scrollY || doc.scrollTop || 0;
    const max = doc.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    if (progressBar) progressBar.style.transform = `scaleX(${ratio})`;
    if (progressPct) progressPct.textContent = `${Math.round(ratio * 100)}%`;
    if (header) header.classList.toggle('is-scrolled', y > 10);
    updateActiveNav(y);
    updateSheets();
    updateBands(y);
  };
  const requestScrollUI = () => {
    if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateScrollUI);
  };
  window.addEventListener('scroll', requestScrollUI, { passive: true });
  window.addEventListener('resize', requestScrollUI);
  window.addEventListener('load', requestScrollUI);
  window.addEventListener('hashchange', requestScrollUI);
  updateScrollUI();
})();
