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

  /* ---------- V7: living data - staged chart and timeline motion on first view ---------- */
  const liveEls = $$('[data-live]');
  if (liveEls.length) {
    if (reduceMotion.matches || !('IntersectionObserver' in window)) {
      liveEls.forEach((el) => el.classList.add('is-live'));
    } else {
      const liveObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-live');
          liveObserver.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
      liveEls.forEach((el) => liveObserver.observe(el));
    }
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
        cell.style.setProperty('--hm-c', String(Math.floor(i / 7)));
        cell.style.setProperty('--hm-r', String(i % 7));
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

    // V7: newly filtered cards enter with a short stagger (skipped under reduced motion).
    const staggerVisible = () => {
      if (reduceMotion.matches) return;
      items.forEach((item) => item.classList.remove('is-entering'));
      if (!explorer.getClientRects().length) return;
      let order = 0;
      items.forEach((item) => {
        if (item.hidden) return;
        item.style.setProperty('--ri', String(Math.min(order, 10)));
        order += 1;
      });
      void explorer.offsetWidth;
      items.forEach((item) => {
        if (!item.hidden) item.classList.add('is-entering');
      });
    };

    filters.forEach((button) => {
      button.addEventListener('click', () => {
        active = button.dataset.repoFilter || 'all';
        filters.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
        apply();
        staggerVisible();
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
        staggerVisible();
        if (search) search.focus();
      });
    }

    apply();
  }

  /* ---------- Upstream dispatches: sliding window for pull requests ---------- */
  const pullTrack = $('[data-pull-track]');
  if (pullTrack) {
    const pullItems = $$('.pull', pullTrack);
    const pullUi = $('[data-pull-ui]');
    const pullPrev = $('[data-pull-prev]', pullUi || pullTrack.parentElement);
    const pullNext = $('[data-pull-next]', pullUi || pullTrack.parentElement);
    const pullCurrent = $('[data-pull-current]');
    const pullThumb = $('[data-pull-thumb]');
    const pullCount = pullItems.length;
    const pad2 = (n) => String(n).padStart(2, '0');
    let pullFrame = 0;
    let pullLead = 0;

    const pullMetrics = () => {
      const origin = pullItems[0].offsetLeft;
      return pullItems.map((item) => ({
        start: item.offsetLeft - origin,
        end: item.offsetLeft - origin + item.offsetWidth,
      }));
    };

    const measurePull = () => {
      pullFrame = 0;
      if (reduceMotion.matches || !pullItems.length) return;
      const metrics = pullMetrics();
      const max = Math.max(0, pullTrack.scrollWidth - pullTrack.clientWidth);
      const left = Math.min(max, Math.max(0, pullTrack.scrollLeft));
      const trackStyle = window.getComputedStyle(pullTrack);
      const inset = (parseFloat(trackStyle.paddingLeft) || 0) + (parseFloat(trackStyle.paddingRight) || 0);
      const viewEnd = left + Math.max(0, pullTrack.clientWidth - inset);
      let first = pullCount - 1;
      let last = 0;
      metrics.forEach((m, i) => {
        if (m.end > left + 6) first = Math.min(first, i);
        if (m.start < viewEnd - 6) last = Math.max(last, i);
      });
      if (last < first) last = first;
      pullLead = first;
      if (pullCurrent) pullCurrent.textContent = last > first ? `${pad2(first + 1)}–${pad2(last + 1)}` : pad2(first + 1);
      if (pullPrev) pullPrev.disabled = left <= 12;
      if (pullNext) pullNext.disabled = left >= max - 8;
      if (pullThumb) {
        const total = pullTrack.scrollWidth || 1;
        const widthPct = Math.min(100, Math.max(12, (pullTrack.clientWidth / total) * 100));
        const leftPct = Math.min(100 - widthPct, (left / total) * 100);
        pullThumb.style.width = `${widthPct.toFixed(2)}%`;
        pullThumb.style.left = `${leftPct.toFixed(2)}%`;
      }
    };
    const requestPullState = () => {
      if (!pullFrame) pullFrame = window.requestAnimationFrame(measurePull);
    };
    const goToPull = (index) => {
      const target = pullItems[Math.min(pullCount - 1, Math.max(0, index))];
      if (!target) return;
      const metrics = pullMetrics();
      const max = Math.max(0, pullTrack.scrollWidth - pullTrack.clientWidth);
      const at = Math.min(max, Math.max(0, metrics[pullItems.indexOf(target)].start));
      pullTrack.scrollTo({ left: at, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    };

    if (pullPrev) pullPrev.addEventListener('click', () => goToPull(pullLead - 1));
    if (pullNext) pullNext.addEventListener('click', () => goToPull(pullLead + 1));
    pullTrack.addEventListener('scroll', requestPullState, { passive: true });
    pullTrack.addEventListener('keydown', (event) => {
      if (event.target !== pullTrack) return;
      let next = null;
      switch (event.key) {
        case 'ArrowRight': next = pullLead + 1; break;
        case 'ArrowLeft': next = pullLead - 1; break;
        case 'Home': next = 0; break;
        case 'End': next = pullCount - 1; break;
        default: return;
      }
      event.preventDefault();
      goToPull(next);
    });
    const resetPull = () => {
      if (reduceMotion.matches) {
        pullTrack.scrollLeft = 0;
        if (pullFrame) {
          window.cancelAnimationFrame(pullFrame);
          pullFrame = 0;
        }
        return;
      }
      requestPullState();
    };
    window.addEventListener('resize', requestPullState);
    if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', resetPull);
    measurePull();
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
      const card = event.target instanceof Element ? event.target.closest('.pcard, .repo-card, .vault-step, .glance dl > div') : null;
      if (card !== lit) {
        lit = card;
        if (!lit) return;
      }
      lastEvent = event;
      if (!frame) frame = window.requestAnimationFrame(paint);
    }, { passive: true });
  }

  /* ---------- Vault, hero deck and repository cards: scroll-linked and pointer motion ---------- */
  const heroDeck = $('.hero__deck');
  const vault = $('[data-vault]');
  const vaultVisual = vault ? $('.vault__visual', vault) : null;
  const vaultDoor = vault ? $('[data-vault-door]', vault) : null;
  const reposRoot = $('[data-repos]');
  const repoCards = reposRoot ? $$('.repo', reposRoot) : [];

  const updateBands = (y) => {
    if (reduceMotion.matches) {
      if (heroDeck) heroDeck.style.removeProperty('--hp');
      repoCards.forEach((card) => {
        card.style.removeProperty('--rx');
        card.style.removeProperty('--rdir');
      });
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
    if (reposRoot && repoCards.length) {
      const rect = reposRoot.getBoundingClientRect();
      if (rect.bottom > -260 && rect.top < vh + 260) {
        const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
        const phase = progress * 2 - 1;
        let visibleIndex = 0;
        repoCards.forEach((card) => {
          if (card.hidden) {
            card.style.removeProperty('--rx');
            return;
          }
          const dir = visibleIndex % 2 === 0 ? 1 : -1;
          const amp = 13 + (visibleIndex % 3) * 6;
          card.style.setProperty('--rx', (phase * amp * dir).toFixed(2) + 'px');
          card.style.setProperty('--rdir', String(dir));
          visibleIndex += 1;
        });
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

  /* ---------- V3/V5 Superconscious: dust canvas, cursor aura, hero tilt, magnetic buttons ---------- */
  const dustCanvas = $('[data-dust]');
  const dustCtx = dustCanvas && dustCanvas.getContext ? dustCanvas.getContext('2d') : null;
  if (dustCanvas && dustCtx) {
    const dustPalette = ['248, 245, 255', '224, 200, 255', '139, 92, 255', '124, 77, 255', '157, 183, 255'];
    let dustDpr = 1;
    let dustW = 0;
    let dustH = 0;
    let dustParticles = [];
    let dustRaf = 0;
    let dustLast = 0;
    let dustRunning = false;

    const seedDust = () => {
      const count = Math.max(24, Math.min(84, Math.round((dustW * dustH) / 26000)));
      dustParticles = Array.from({ length: count }, (_, index) => ({
        x: Math.random() * dustW,
        y: Math.random() * dustH,
        r: 0.7 + Math.random() * 2.1,
        vx: (Math.random() - 0.5) * 0.16,
        vy: -(0.08 + Math.random() * 0.22),
        a: 0.18 + Math.random() * 0.5,
        tw: Math.random() * Math.PI * 2,
        ts: 0.006 + Math.random() * 0.014,
        c: dustPalette[index % dustPalette.length]
      }));
    };

    const sizeDust = () => {
      dustDpr = Math.min(2, window.devicePixelRatio || 1);
      dustW = Math.max(1, window.innerWidth);
      dustH = Math.max(1, window.innerHeight);
      dustCanvas.width = Math.round(dustW * dustDpr);
      dustCanvas.height = Math.round(dustH * dustDpr);
      dustCtx.setTransform(dustDpr, 0, 0, dustDpr, 0, 0);
      seedDust();
    };

    const drawDust = (dt, still) => {
      dustCtx.clearRect(0, 0, dustW, dustH);
      for (const p of dustParticles) {
        if (!still) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.tw += p.ts * dt;
          if (p.y < -14) {
            p.y = dustH + 12;
            p.x = Math.random() * dustW;
          }
          if (p.x < -14) p.x = dustW + 12;
          else if (p.x > dustW + 14) p.x = -12;
        }
        const alpha = still ? p.a * 0.82 : p.a * (0.55 + 0.45 * Math.sin(p.tw));
        dustCtx.beginPath();
        dustCtx.fillStyle = `rgba(${p.c}, ${alpha.toFixed(3)})`;
        dustCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        dustCtx.fill();
        if (p.r > 1.7) {
          dustCtx.beginPath();
          dustCtx.fillStyle = `rgba(${p.c}, ${(alpha * 0.16).toFixed(3)})`;
          dustCtx.arc(p.x, p.y, p.r * 3.4, 0, Math.PI * 2);
          dustCtx.fill();
        }
      }
    };

    const dustTick = (ts) => {
      if (!dustRunning) return;
      const dt = Math.min(2.4, dustLast ? (ts - dustLast) / 16.667 : 1);
      dustLast = ts;
      drawDust(dt, false);
      dustRaf = window.requestAnimationFrame(dustTick);
    };

    const startDust = () => {
      if (dustRunning || reduceMotion.matches || document.hidden) return;
      dustRunning = true;
      dustLast = 0;
      dustRaf = window.requestAnimationFrame(dustTick);
    };

    const stopDust = () => {
      dustRunning = false;
      if (dustRaf) window.cancelAnimationFrame(dustRaf);
      dustRaf = 0;
    };

    sizeDust();
    if (reduceMotion.matches) drawDust(0, true);
    else startDust();

    let dustResizeTimer = 0;
    window.addEventListener('resize', () => {
      window.clearTimeout(dustResizeTimer);
      dustResizeTimer = window.setTimeout(() => {
        sizeDust();
        if (reduceMotion.matches) drawDust(0, true);
      }, 140);
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopDust();
      else if (!reduceMotion.matches) startDust();
    });
    if (reduceMotion.addEventListener) {
      reduceMotion.addEventListener('change', () => {
        stopDust();
        sizeDust();
        if (reduceMotion.matches) drawDust(0, true);
        else startDust();
      });
    }
  }

  const cursorAura = $('[data-cursor-aura]');
  if (cursorAura && finePointer.matches) {
    let auraX = window.innerWidth / 2;
    let auraY = window.innerHeight / 2;
    let auraTx = auraX;
    let auraTy = auraY;
    let auraRaf = 0;
    let auraOn = false;
    const paintAura = () => {
      auraRaf = 0;
      if (reduceMotion.matches) return;
      auraX += (auraTx - auraX) * 0.12;
      auraY += (auraTy - auraY) * 0.12;
      cursorAura.style.transform = `translate3d(${auraX.toFixed(1)}px, ${auraY.toFixed(1)}px, 0)`;
      if (Math.abs(auraTx - auraX) > 0.4 || Math.abs(auraTy - auraY) > 0.4) {
        auraRaf = window.requestAnimationFrame(paintAura);
      }
    };
    window.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch' || reduceMotion.matches) return;
      auraTx = event.clientX;
      auraTy = event.clientY;
      if (!auraOn) {
        auraOn = true;
        auraX = auraTx;
        auraY = auraTy;
        cursorAura.classList.add('is-on');
      }
      cursorAura.classList.add('is-visible');
      if (!auraRaf) auraRaf = window.requestAnimationFrame(paintAura);
    }, { passive: true });
    document.addEventListener('pointerleave', () => cursorAura.classList.remove('is-visible'));
    window.addEventListener('blur', () => cursorAura.classList.remove('is-visible'));
    if (reduceMotion.addEventListener) {
      reduceMotion.addEventListener('change', () => {
        if (reduceMotion.matches) {
          cursorAura.classList.remove('is-visible');
          cursorAura.style.removeProperty('transform');
        }
      });
    }
  }

  const heroWrap = $('.hero__wrap');
  const resetHeroTilt = () => {
    if (!heroDeck) return;
    heroDeck.style.removeProperty('--dx');
    heroDeck.style.removeProperty('--dy');
  };
  if (heroWrap && heroDeck && finePointer.matches) {
    let tiltRaf = 0;
    let tiltEvent = null;
    const paintTilt = () => {
      tiltRaf = 0;
      if (!tiltEvent) return;
      if (reduceMotion.matches) {
        resetHeroTilt();
        return;
      }
      const rect = heroWrap.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dx = Math.min(1, Math.max(-1, ((tiltEvent.clientX - rect.left) / rect.width - 0.5) * 2));
      const dy = Math.min(1, Math.max(-1, ((tiltEvent.clientY - rect.top) / rect.height - 0.5) * 2));
      heroDeck.style.setProperty('--dx', dx.toFixed(3));
      heroDeck.style.setProperty('--dy', dy.toFixed(3));
    };
    heroWrap.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch' || reduceMotion.matches) return;
      tiltEvent = event;
      if (!tiltRaf) tiltRaf = window.requestAnimationFrame(paintTilt);
    }, { passive: true });
    heroWrap.addEventListener('pointerleave', () => {
      tiltEvent = null;
      resetHeroTilt();
    });
    if (reduceMotion.addEventListener) {
      reduceMotion.addEventListener('change', () => {
        if (reduceMotion.matches) {
          tiltEvent = null;
          resetHeroTilt();
        }
      });
    }
  }

  const magneticEls = $$('.btn');
  if (magneticEls.length && finePointer.matches) {
    magneticEls.forEach((el) => {
      let magRaf = 0;
      let magEvent = null;
      const paintMag = () => {
        magRaf = 0;
        if (!magEvent) return;
        if (reduceMotion.matches) {
          el.style.removeProperty('--mag-x');
          el.style.removeProperty('--mag-y');
          return;
        }
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const dx = Math.min(1, Math.max(-1, ((magEvent.clientX - rect.left) / rect.width - 0.5) * 2));
        const dy = Math.min(1, Math.max(-1, ((magEvent.clientY - rect.top) / rect.height - 0.5) * 2));
        el.style.setProperty('--mag-x', `${(dx * 5).toFixed(1)}px`);
        el.style.setProperty('--mag-y', `${(dy * 4).toFixed(1)}px`);
      };
      el.addEventListener('pointermove', (event) => {
        if (reduceMotion.matches || event.pointerType === 'touch') return;
        magEvent = event;
        if (!magRaf) magRaf = window.requestAnimationFrame(paintMag);
      }, { passive: true });
      el.addEventListener('pointerleave', () => {
        magEvent = null;
        el.style.removeProperty('--mag-x');
        el.style.removeProperty('--mag-y');
      });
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

  /* ---------- V8: scroll lag on decorative 3D layers ---------- */
  const lagEls = $$('[data-lag]');
  let lagSmooth = window.scrollY || 0;
  let lagFrame = 0;
  const paintLag = () => {
    lagFrame = 0;
    if (!lagEls.length) return;
    if (reduceMotion.matches) {
      lagEls.forEach((el) => el.style.removeProperty('--lag-y'));
      return;
    }
    const y = window.scrollY || 0;
    const diff = y - lagSmooth;
    if (Math.abs(diff) < 0.05) {
      lagSmooth = y;
      lagEls.forEach((el) => el.style.setProperty('--lag-y', '0px'));
      return;
    }
    lagSmooth += diff * 0.085;
    const eased = Math.max(-160, Math.min(160, y - lagSmooth));
    lagEls.forEach((el) => {
      const speed = parseFloat(el.dataset.lag) || 0.18;
      el.style.setProperty('--lag-y', (eased * speed).toFixed(2) + 'px');
    });
    lagFrame = window.requestAnimationFrame(paintLag);
  };
  const onLagScroll = () => {
    if (reduceMotion.matches || !lagEls.length) return;
    if (!lagFrame) lagFrame = window.requestAnimationFrame(paintLag);
  };
  window.addEventListener('scroll', onLagScroll, { passive: true });
  if (reduceMotion.addEventListener) {
    reduceMotion.addEventListener('change', () => {
      if (reduceMotion.matches) {
        if (lagFrame) {
          window.cancelAnimationFrame(lagFrame);
          lagFrame = 0;
        }
        lagEls.forEach((el) => el.style.removeProperty('--lag-y'));
      } else {
        lagSmooth = window.scrollY || 0;
      }
    });
  }

  /* ---------- V8: Blender-style 3D objects rendered with WebGL (no libraries) ---------- */
  const b3dCanvases = $$('canvas[data-b3d]');
  if (b3dCanvases.length) {
    const v3 = {
      sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
      cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
      norm: (v) => {
        const l = Math.hypot(v[0], v[1], v[2]) || 1;
        return [v[0] / l, v[1] / l, v[2] / l];
      },
      unitMesh: (mesh) => {
        let max = 0;
        mesh.verts.forEach((v) => { max = Math.max(max, Math.hypot(v[0], v[1], v[2])); });
        if (max > 0) mesh.verts = mesh.verts.map((v) => [v[0] / max, v[1] / max, v[2] / max]);
        return mesh;
      }
    };

    const buildIco = () => {
      const p = (1 + Math.sqrt(5)) / 2;
      const verts = [
        [-1, p, 0], [1, p, 0], [-1, -p, 0], [1, -p, 0],
        [0, -1, p], [0, 1, p], [0, -1, -p], [0, 1, -p],
        [p, 0, -1], [p, 0, 1], [-p, 0, -1], [-p, 0, 1]
      ].map(v3.norm);
      const baseFaces = [
        [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
        [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
        [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
        [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]
      ];
      const cache = new Map();
      const midpoint = (a, b) => {
        const key = a < b ? `${a}|${b}` : `${b}|${a}`;
        const hit = cache.get(key);
        if (hit !== undefined) return hit;
        const m = v3.norm([
          (verts[a][0] + verts[b][0]) / 2,
          (verts[a][1] + verts[b][1]) / 2,
          (verts[a][2] + verts[b][2]) / 2
        ]);
        verts.push(m);
        cache.set(key, verts.length - 1);
        return verts.length - 1;
      };
      const faces = [];
      baseFaces.forEach(([a, b, c]) => {
        const ab = midpoint(a, b);
        const bc = midpoint(b, c);
        const ca = midpoint(c, a);
        faces.push([a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]);
      });
      return v3.unitMesh({ verts, normals: verts, faces });
    };

    const buildTorus = () => {
      const segU = 22;
      const segV = 8;
      const R = 1;
      const r = 0.36;
      const verts = [];
      const normals = [];
      const faces = [];
      for (let i = 0; i < segU; i += 1) {
        const u = (i / segU) * Math.PI * 2;
        for (let j = 0; j < segV; j += 1) {
          const v = (j / segV) * Math.PI * 2;
          const rr = R + r * Math.cos(v);
          verts.push([rr * Math.cos(u), rr * Math.sin(u), r * Math.sin(v)]);
          normals.push([Math.cos(v) * Math.cos(u), Math.cos(v) * Math.sin(u), Math.sin(v)]);
        }
      }
      for (let i = 0; i < segU; i += 1) {
        for (let j = 0; j < segV; j += 1) {
          const a = i * segV + j;
          const b = ((i + 1) % segU) * segV + j;
          const c = ((i + 1) % segU) * segV + ((j + 1) % segV);
          const d = i * segV + ((j + 1) % segV);
          faces.push([a, b, c], [a, c, d]);
        }
      }
      return v3.unitMesh({ verts, normals, faces });
    };

    const buildKnot = () => {
      const segU = 56;
      const segV = 5;
      const tube = 0.25;
      const verts = [];
      const normals = [];
      const faces = [];
      const curve = (t) => {
        const rr = 1 + 0.4 * Math.cos(3 * t);
        return [rr * Math.cos(2 * t), rr * Math.sin(2 * t), 0.55 * Math.sin(3 * t)];
      };
      for (let i = 0; i < segU; i += 1) {
        const t = (i / segU) * Math.PI * 2;
        const c0 = curve(t);
        const T = v3.norm(v3.sub(curve(t + 0.012), curve(t - 0.012)));
        let N = v3.norm(v3.cross(T, [0, 0, 1]));
        if (!Number.isFinite(N[0]) || Math.hypot(N[0], N[1], N[2]) < 0.02) N = v3.norm(v3.cross(T, [0, 1, 0]));
        const B = v3.cross(T, N);
        for (let j = 0; j < segV; j += 1) {
          const a = (j / segV) * Math.PI * 2;
          const ca = Math.cos(a);
          const sa = Math.sin(a);
          verts.push([
            c0[0] + ca * tube * N[0] + sa * tube * B[0],
            c0[1] + ca * tube * N[1] + sa * tube * B[1],
            c0[2] + ca * tube * N[2] + sa * tube * B[2]
          ]);
          normals.push([
            ca * N[0] + sa * B[0],
            ca * N[1] + sa * B[1],
            ca * N[2] + sa * B[2]
          ]);
        }
      }
      for (let i = 0; i < segU; i += 1) {
        for (let j = 0; j < segV; j += 1) {
          const a = i * segV + j;
          const b = ((i + 1) % segU) * segV + j;
          const c = ((i + 1) % segU) * segV + ((j + 1) % segV);
          const d = i * segV + ((j + 1) % segV);
          faces.push([a, b, c], [a, c, d]);
        }
      }
      return v3.unitMesh({ verts, normals, faces });
    };

    const b3dTones = {
      lilac: { base: [0.93, 0.85, 1.0], shadow: [0.24, 0.13, 0.62], rim: [0.82, 0.72, 1.0] },
      violet: { base: [0.62, 0.44, 1.0], shadow: [0.16, 0.08, 0.44], rim: [0.9, 0.82, 1.0] },
      peri: { base: [0.66, 0.76, 1.0], shadow: [0.18, 0.16, 0.58], rim: [0.84, 0.89, 1.0] }
    };
    const b3dMeshes = { knot: buildKnot(), torus: buildTorus(), ico: buildIco() };

    const VERT_SRC = [
      'attribute vec3 aPos;',
      'attribute vec3 aNormal;',
      'uniform vec3 uAng;',
      'varying vec3 vN;',
      'vec3 rot(vec3 v) {',
      '  float cx = cos(uAng.x), sx = sin(uAng.x);',
      '  float cy = cos(uAng.y), sy = sin(uAng.y);',
      '  float cz = cos(uAng.z), sz = sin(uAng.z);',
      '  vec3 a = vec3(v.x, v.y * cx - v.z * sx, v.y * sx + v.z * cx);',
      '  vec3 b = vec3(a.x * cy + a.z * sy, a.y, -a.x * sy + a.z * cy);',
      '  return vec3(b.x * cz - b.y * sz, b.x * sz + b.y * cz, b.z);',
      '}',
      'void main() {',
      '  vec3 p = rot(aPos);',
      '  vN = rot(aNormal);',
      '  float persp = 3.1 / (3.1 - p.z);',
      '  gl_Position = vec4(p.xy * persp * 0.86, -p.z * 0.4, 1.0);',
      '}'
    ].join('\n');
    const FRAG_SRC = [
      'precision mediump float;',
      'varying vec3 vN;',
      'uniform vec3 uBase;',
      'uniform vec3 uShadow;',
      'uniform vec3 uRim;',
      'void main() {',
      '  vec3 n = normalize(vN);',
      '  vec3 L = normalize(vec3(-0.42, 0.6, 0.72));',
      '  float d = max(dot(n, L), 0.0);',
      '  float rim = pow(1.0 - clamp(n.z, 0.0, 1.0), 2.2);',
      '  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));',
      '  float spec = pow(max(dot(n, H), 0.0), 42.0);',
      '  vec3 col = mix(uShadow, uBase, 0.22 + 0.78 * d);',
      '  col += uRim * rim * 0.5;',
      '  col += vec3(1.0) * spec * 0.78;',
      '  gl_FragColor = vec4(col, 1.0);',
      '}'
    ].join('\n');

    const compileShader = (gl, type, src) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const initB3d = (canvas, mesh, tone, index) => {
      const gl = canvas.getContext('webgl', { alpha: true, antialias: true }) || canvas.getContext('experimental-webgl');
      if (!gl) return null;
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
      if (!vs || !fs) return null;
      const program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
      gl.useProgram(program);

      const pos = new Float32Array(mesh.verts.length * 3);
      const nor = new Float32Array(mesh.normals.length * 3);
      mesh.verts.forEach((v, i) => { pos[i * 3] = v[0]; pos[i * 3 + 1] = v[1]; pos[i * 3 + 2] = v[2]; });
      mesh.normals.forEach((v, i) => { nor[i * 3] = v[0]; nor[i * 3 + 1] = v[1]; nor[i * 3 + 2] = v[2]; });
      const idx = new Uint16Array(mesh.faces.length * 3);
      mesh.faces.forEach((f, i) => { idx[i * 3] = f[0]; idx[i * 3 + 1] = f[1]; idx[i * 3 + 2] = f[2]; });

      const posBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW);
      const aPos = gl.getAttribLocation(program, 'aPos');
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

      const norBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, norBuf);
      gl.bufferData(gl.ARRAY_BUFFER, nor, gl.STATIC_DRAW);
      const aNormal = gl.getAttribLocation(program, 'aNormal');
      gl.enableVertexAttribArray(aNormal);
      gl.vertexAttribPointer(aNormal, 3, gl.FLOAT, false, 0, 0);

      const idxBuf = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);

      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.clearColor(0, 0, 0, 0);

      const uAng = gl.getUniformLocation(program, 'uAng');
      const uBase = gl.getUniformLocation(program, 'uBase');
      const uShadow = gl.getUniformLocation(program, 'uShadow');
      const uRim = gl.getUniformLocation(program, 'uRim');
      gl.uniform3fv(uBase, tone.base);
      gl.uniform3fv(uShadow, tone.shadow);
      gl.uniform3fv(uRim, tone.rim);

      return {
        canvas, gl, program, uAng, count: idx.length,
        seed: index * 2.13 + 0.7,
        speed: 0.4 + (index % 3) * 0.07,
        visible: false
      };
    };

    const b3dStates = b3dCanvases.map((canvas, index) => {
      const mesh = b3dMeshes[canvas.dataset.b3d] || b3dMeshes.ico;
      const tone = b3dTones[canvas.dataset.b3dTone] || b3dTones.lilac;
      try {
        return initB3d(canvas, mesh, tone, index);
      } catch (error) {
        return null;
      }
    }).filter(Boolean);

    const renderB3d = (state, time) => {
      const { canvas, gl } = state;
      const rect = canvas.getBoundingClientRect();
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.round(w * dpr);
      const ph = Math.round(h * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const rotX = -0.36 + Math.sin(time * 0.36 + state.seed) * 0.2;
      const rotY = time * state.speed + state.seed * 1.6;
      const rotZ = Math.sin(time * 0.26 + state.seed) * 0.16;
      gl.uniform3f(state.uAng, rotX, rotY, rotZ);
      gl.drawElements(gl.TRIANGLES, state.count, gl.UNSIGNED_SHORT, 0);
    };

    let b3dRaf = 0;
    let b3dLast = 0;
    const b3dStatic = () => {
      b3dStates.forEach((state, i) => renderB3d(state, 1.1 + i * 0.42));
    };
    const b3dTick = (now) => {
      b3dRaf = 0;
      if (reduceMotion.matches) return;
      let any = false;
      b3dStates.forEach((state) => { if (state.visible) any = true; });
      if (!any) return;
      b3dRaf = window.requestAnimationFrame(b3dTick);
      if (!document.hidden && now - b3dLast < 32) return;
      b3dLast = now;
      const time = now / 1000;
      b3dStates.forEach((state) => {
        if (!state.visible) return;
        renderB3d(state, time + 1.1 + state.seed * 0.2);
      });
    };

    if (b3dStates.length) {
      if (reduceMotion.matches) {
        b3dStatic();
      } else if ('IntersectionObserver' in window) {
        b3dStatic();
        const b3dObserver = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            const state = b3dStates.find((item) => item.canvas === entry.target);
            if (state) state.visible = entry.isIntersecting;
          });
          if (!b3dRaf) b3dRaf = window.requestAnimationFrame(b3dTick);
        }, { rootMargin: '140px 0px' });
        b3dStates.forEach((state) => b3dObserver.observe(state.canvas));
      } else {
        b3dStates.forEach((state) => { state.visible = true; });
        b3dRaf = window.requestAnimationFrame(b3dTick);
      }

      if (reduceMotion.addEventListener) {
        reduceMotion.addEventListener('change', () => {
          if (reduceMotion.matches) {
            if (b3dRaf) {
              window.cancelAnimationFrame(b3dRaf);
              b3dRaf = 0;
            }
            b3dStatic();
          } else {
            b3dStates.forEach((state) => { state.visible = true; });
            if (!b3dRaf) b3dRaf = window.requestAnimationFrame(b3dTick);
          }
        });
      }
      window.addEventListener('resize', () => {
        if (reduceMotion.matches) b3dStatic();
      });
    }
  }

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
    return currentId;
  };

  /* ---------- V3/V5 Superconscious: scroll-linked scene chapters ---------- */
  const scene = $('.v3-scene');
  const chapterMap = { work: 'work', stack: 'work', signal: 'signal', about: 'frames', contact: 'contact' };
  const updateV3Scene = (ratio, currentId) => {
    if (!scene) return;
    if (reduceMotion.matches) {
      scene.style.removeProperty('--scroll');
      scene.removeAttribute('data-chapter');
      return;
    }
    scene.style.setProperty('--scroll', ratio.toFixed(3));
    const chapter = chapterMap[currentId] || 'work';
    if (scene.dataset.chapter !== chapter) scene.dataset.chapter = chapter;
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
    const currentId = updateActiveNav(y);
    updateSheets();
    updateBands(y);
    updateV3Scene(ratio, currentId);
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
