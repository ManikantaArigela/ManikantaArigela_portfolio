import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const URL = process.env.SITE_URL || 'http://127.0.0.1:4173/';
const OUT = path.join(os.tmpdir(), 'manikanta-portfolio-qa');
await mkdir(OUT, { recursive: true });

const results = [];
function check(name, cond, detail = '') {
  results.push({ name, pass: !!cond, detail });
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);
}
function section(name) {
  console.log(`\n— ${name} —`);
}
const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
const sleep = (page, ms) => page.waitForTimeout(ms);
const selectedTab = (tabs) => tabs.find((tab) => tab.selected === 'true');
const shownPanels = (panels) => panels.filter((panel) => panel.shown);

const browser = await chromium.launch({ executablePath: CHROME, headless: true });

/* =====================================================================
   DESKTOP — content, interactions, form, navigation, resilience
   ===================================================================== */
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const consoleErrors = [];
const failedRequests = [];
const networkRequests = [];
page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
page.on('pageerror', (err) => consoleErrors.push('PAGEERROR ' + err.message));
page.on('requestfailed', (req) => {
  if (!req.url().startsWith('mailto:')) failedRequests.push(req.url() + ' :: ' + (req.failure()?.errorText || 'failed'));
});
page.on('request', (req) => networkRequests.push({ method: req.method(), url: req.url() }));

await page.goto(URL, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await sleep(page, 250);

section('Document & content foundations');
const basics = await page.evaluate(() => {
  const ids = [...document.querySelectorAll('[id]')].map((el) => el.id);
  const dupIds = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
  const badAnchors = [...document.querySelectorAll('a[href^="#"]')]
    .map((a) => a.getAttribute('href'))
    .filter((href) => href.length > 1 && !document.getElementById(href.slice(1)));
  const h1 = document.querySelector('h1');
  const lines = [...h1.querySelectorAll('.line')].map((el) => el.textContent.trim());
  const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')]
    .filter((el) => !el.closest('[hidden]'))
    .map((el) => `${el.tagName}:${el.textContent.trim().replace(/\s+/g, ' ').slice(0, 46)}`);
  const years = [...document.querySelectorAll('[data-year]')].map((el) => el.textContent.trim());
  const text = document.body.innerText;
  const raw = document.documentElement.textContent;
  const hrefs = [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'));
  const blankLinks = [...document.querySelectorAll('a[target="_blank"]')].map((a) => ({
    href: a.getAttribute('href'),
    rel: a.getAttribute('rel') || '',
  }));
  return {
    dupIds, badAnchors, lines, headings, years, hrefs, blankLinks,
    lang: document.documentElement.lang,
    title: document.title,
    description: document.querySelector('meta[name="description"]')?.getAttribute('content') || '',
    h1Count: document.querySelectorAll('h1').length,
    h1Text: h1.textContent.replace(/\s+/g, ' ').trim(),
    skipTarget: document.querySelector('.skip-link')?.getAttribute('href'),
    mainTabindex: document.getElementById('main')?.getAttribute('tabindex'),
    text,
    raw,
    bodyTextLength: document.body.innerText.length,
  };
});

check('unique element ids', basics.dupIds.length === 0, basics.dupIds.join(', '));
check('all in-page anchors resolve', basics.badAnchors.length === 0, basics.badAnchors.join(', '));
check('exactly one h1, built from three display lines',
  basics.h1Count === 1 && basics.lines.length === 3 && basics.lines[0] === 'Data in.' && basics.lines[1] === 'Useful' && basics.lines[2] === 'things out' && /^Data in\. Useful things out$/.test(basics.h1Text),
  JSON.stringify(basics.lines));
check('skip link points at focusable main', basics.skipTarget === '#main' && basics.mainTabindex === '-1');
check('document language, title and meta description set',
  basics.lang === 'en' && /Manikanta Arigela/.test(basics.title) && basics.description.length > 80,
  basics.title);
check('footer year is filled by script', basics.years.length === 1 && basics.years[0] === String(new Date().getFullYear()), basics.years.join(','));

const requiredCopy = [
  'Arigela Durga Sai Manikanta',
  'AI & Data Science',
  'Kakinada Institute of Engineering and Technology',
  'Bonam Venkata Chalamayya Institute of Technology & Science',
  'Zilla Parishad High School',
  '82.58%',
  'C4GT Hub @ KIET',
  'Junior Developer Intern',
  'C4GT Forge',
  'Bluestock',
  'Data Analyst Intern',
  'TDL',
  'C4GT Attendance Management Portal',
  'Hand Gesture Platform',
  'CIEverse',
  'Centre for Innovation and Entrepreneurship at IIIT Hyderabad',
  'AI Chatbot Application',
  'OpenCV',
  'MediaPipe',
  'FastAPI',
  'WebSockets',
  'Groq API',
  'LangChain',
  'FAISS',
  'Ollama',
  'Data Engineering Foundation',
  'LinkedIn Learning',
  'Scaler',
  'Cognitive Class',
  'GUVI',
  'CodeSignal',
  'Tata',
  'SRUJANA 2026',
  'X-FACTOR 2026',
  '100 Days Badge',
  '360',
  'English, Telugu',
  'DSA',
  'team collaboration',
  'arigelamanikanta2005@gmail.com',
  'Nothing is sent or stored from this page.',
  'One builder. Four public profiles.',
  'CodeChef',
  'LeetCode',
  '340',
  'Dispatches from other people’s codebases.',
  'The rest of the workbench.',
  'Four sheets, one working file.',
  'Start a conversation',
  'Five builds,',
  'running in a loop.',
  'Posters are typeset summaries, not screenshots',
  'One vault.',
  'Three moves.',
  'Bring the raw material in.',
  'Put the logic to work.',
  'Put an interface on it.',
];
const missingCopy = requiredCopy.filter((phrase) => !basics.text.includes(phrase));
check('identity, projects, experience, education, toolkit, signal and frame copy present', missingCopy.length === 0, missingCopy.join(' | '));

const expectedExternal = [
  'https://www.linkedin.com/in/arigelamanikanta/',
  'https://github.com/ManikantaArigela',
  'https://leetcode.com/u/ArigelaManikanta/',
  'https://www.codechef.com/users/arigela_mani',
  'https://github.com/ManikantaArigela/tdl-application',
  'https://github.com/regulanikhitha/RCTS-C4GT-TEAM-4',
  'https://github.com/ksri01437-crypto/opencv-proj',
  'https://github.com/Jayasreeyellapu/CIEverse',
  'https://github.com/ManikantaArigela/chatbot',
  'https://github.com/ckan/ckan/pull/9717',
  'https://github.com/DPGAlliance/dpg-standard/pull/218',
  'https://github.com/beckn/DEG/pull/507',
  'https://github.com/beckn/DEG/pull/504',
  'https://github.com/beckn/DEG/pull/503',
  'https://github.com/beckn/schemas/pull/81',
  'https://github.com/beckn/beckn-agents/pull/12',
  'https://github.com/ManikantaArigela/aws-hackthon',
  'https://github.com/ManikantaArigela/XFACTOR-HACKTHON-RAG',
  'https://github.com/ManikantaArigela/Buildathon-rozorPay',
  'https://github.com/ManikantaArigela/nifty100-analytics-platform',
  'https://github.com/ManikantaArigela/Retail-Customer-Analytics',
  'https://github.com/ManikantaArigela/tdl-application',
  'https://github.com/ManikantaArigela/note-making-app',
  'https://github.com/ManikantaArigela/Portfolio-ManikantaArigela',
  'https://github.com/ManikantaArigela/leetcode',
  'https://github.com/ManikantaArigela/C4GT-ML-classes',
  'https://github.com/ManikantaArigela/DSA-LEARNING',
  'https://github.com/ManikantaArigela/hackthon',
  'https://github.com/ManikantaArigela/Page-View-Time-Series-Visualizer',
  'https://github.com/ManikantaArigela/Sea-Level-Predictor',
  'https://github.com/ManikantaArigela/medical_data_visualizer',
  'https://github.com/ManikantaArigela/Demographic-Data-Analyzer',
  'https://github.com/ManikantaArigela/mean_std_var_project',
  'https://github.com/ManikantaArigela/Bank-Functional-Operations-in-Python',
  'https://github.com/ManikantaArigela/Mini-Projects',
  'https://github.com/ManikantaArigela/ckan',
  'https://github.com/ManikantaArigela/dpg-standard',
  'https://github.com/ManikantaArigela/DEG',
  'https://github.com/ManikantaArigela/schemas',
  'https://github.com/ManikantaArigela/beckn-agents',
];
const missingLinks = expectedExternal.filter((href) => !basics.hrefs.includes(href));
check('all profile, project, upstream PR and public repository links present', missingLinks.length === 0, missingLinks.join(' '));
check('direct email and phone links present',
  basics.hrefs.includes('mailto:arigelamanikanta2005@gmail.com') && basics.hrefs.includes('tel:+919515667677'));
const badBlank = basics.blankLinks.filter((link) => !/noopener/.test(link.rel) || !/noreferrer/.test(link.rel));
check('every new-tab link (70) uses rel="noopener noreferrer"', basics.blankLinks.length === 70 && badBlank.length === 0,
  `count=${basics.blankLinks.length} bad=${badBlank.map((link) => link.href).join(' | ')}`);
check('no leftover cartographer content in the page',
  !/Maren|Solberg|cartograph|Harbour loop|Fjordvegen|kestrel/i.test(basics.raw));
console.log('      heading outline: ' + basics.headings.join(' | '));
console.log('      loaded fonts: ' + await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family.replace(/"/g, '')} ${f.style}`).join(', ')));

const fonts = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family.replace(/"/g, '')}|${f.style}`));
const expectedFonts = ['Bricolage Grotesque|normal', 'Instrument Sans|normal', 'Instrument Sans|italic', 'JetBrains Mono|normal'];
const missingFonts = expectedFonts.filter((font) => !fonts.includes(font));
check('four self-hosted font faces load (display, body roman + italic, mono)', missingFonts.length === 0, missingFonts.join(', ') || fonts.join(', '));

/* ---------- Project tracer tabs ---------- */
section('Hero project tracer — tabs & keyboard');
const tracerState = () => page.evaluate(() => {
  const root = document.querySelector('[data-tracer]');
  const links = {};
  root.querySelectorAll('[role="tabpanel"]').forEach((panel) => {
    links[panel.id] = [...panel.querySelectorAll('a[href^="http"]')].map((a) => a.getAttribute('href'));
  });
  return {
    tabs: [...root.querySelectorAll('[role="tab"]')].map((tab) => ({
      id: tab.id,
      selected: tab.getAttribute('aria-selected'),
      tabIndex: tab.tabIndex,
      controls: tab.getAttribute('aria-controls'),
      label: tab.textContent.trim(),
    })),
    panels: [...root.querySelectorAll('[role="tabpanel"]')].map((panel) => ({
      id: panel.id,
      labelledby: panel.getAttribute('aria-labelledby'),
      hidden: panel.hidden,
      shown: !!(panel.offsetWidth || panel.offsetHeight || panel.getClientRects().length),
      text: panel.innerText,
    })),
    links,
    beam: root.querySelector('.tracer__beam span').classList.contains('is-running'),
    active: document.activeElement.id,
  };
});
const tracerOk = (state, id) => {
  const selected = state.tabs.filter((tab) => tab.selected === 'true');
  const shown = shownPanels(state.panels);
  const tab = state.tabs.find((item) => item.id === id);
  const panel = state.panels.find((item) => item.id === tab?.controls);
  const tabsValid = state.tabs.every((item) => (item.selected === 'true' ? item.tabIndex === 0 : item.tabIndex === -1));
  return {
    ok: selected.length === 1 && selected[0].id === id && shown.length === 1 && panel && shown[0].id === panel.id && panel.labelledby === id && !panel.hidden && tabsValid,
    selected: selected.map((item) => item.id).join(','),
    shown: shown.map((item) => item.id).join(','),
    tabIndexOk: tabsValid,
  };
};

let tr = await tracerState();
let verdict = tracerOk(tr, 'trace-tab-tdl');
check('tracer: five tabs with TDL selected and only its panel exposed on load',
  tr.tabs.length === 5 && tr.panels.length === 5 && verdict.ok, JSON.stringify(verdict));

const traceCases = [
  ['trace-tab-c4gt', 'trace-panel-c4gt', 'https://github.com/regulanikhitha/RCTS-C4GT-TEAM-4', 'student attendance'],
  ['trace-tab-gesture', 'trace-panel-gesture', 'https://github.com/ksri01437-crypto/opencv-proj', 'MediaPipe'],
  ['trace-tab-cieverse', 'trace-panel-cieverse', 'https://github.com/Jayasreeyellapu/CIEverse', 'IIIT Hyderabad'],
  ['trace-tab-chatbot', 'trace-panel-chatbot', 'https://github.com/ManikantaArigela/chatbot', 'Groq LLM API'],
  ['trace-tab-tdl', 'trace-panel-tdl', 'https://github.com/ManikantaArigela/tdl-application', 'MongoDB'],
];
for (const [tabId, panelId, repo, phrase] of traceCases) {
  await page.click('#' + tabId);
  await sleep(page, 40);
  tr = await tracerState();
  verdict = tracerOk(tr, tabId);
  const panel = tr.panels.find((item) => item.id === panelId);
  const linkOk = (tr.links[panelId] || []).includes(repo);
  check(`tracer: ${tabId.replace('trace-tab-', '')} tab reveals its panel, repo link and copy`,
    verdict.ok && linkOk && panel.text.includes(phrase) && tr.beam, `${JSON.stringify(verdict)} link=${linkOk} beam=${tr.beam}`);
}
verdict = tracerOk(tr, 'trace-tab-tdl');

// Keyboard model for a horizontal tablist.
await page.focus('#trace-tab-tdl');
const keySeq = [
  ['ArrowRight', 'trace-tab-c4gt'],
  ['ArrowRight', 'trace-tab-gesture'],
  ['End', 'trace-tab-chatbot'],
  ['ArrowRight', 'trace-tab-tdl'],
  ['ArrowLeft', 'trace-tab-chatbot'],
  ['Home', 'trace-tab-tdl'],
  ['ArrowDown', 'trace-tab-c4gt'],
  ['ArrowUp', 'trace-tab-tdl'],
];
const keyLog = [];
let keysOk = true;
for (const [key, expected] of keySeq) {
  await page.keyboard.press(key);
  const state = await tracerState();
  const v = tracerOk(state, expected);
  const good = v.ok && state.active === expected;
  keysOk = keysOk && good;
  keyLog.push(`${key}→${state.active}${good ? '' : ' (BAD)'}`);
}
check('tracer: Arrow keys, Home and End move focus, selection and panel together', keysOk, keyLog.join(' '));

/* ---------- Toolkit tabs ---------- */
section('Toolkit — vertical tabs');
const stackState = () => page.evaluate(() => {
  const root = document.querySelector('.stack-deck');
  return {
    tabs: [...root.querySelectorAll('[role="tab"]')].map((tab) => ({
      id: tab.id,
      selected: tab.getAttribute('aria-selected'),
      tabIndex: tab.tabIndex,
      controls: tab.getAttribute('aria-controls'),
      label: tab.querySelector('span')?.textContent.trim(),
      count: Number(tab.querySelector('.stack-tab__count')?.textContent.trim()),
    })),
    panels: [...root.querySelectorAll('[role="tabpanel"]')].map((panel) => ({
      id: panel.id,
      labelledby: panel.getAttribute('aria-labelledby'),
      hidden: panel.hidden,
      shown: !!(panel.offsetWidth || panel.offsetHeight || panel.getClientRects().length),
      skills: panel.querySelectorAll('.skill-list li').length,
    })),
    active: document.activeElement.id,
  };
});
const stackOk = (state, id) => {
  const selected = state.tabs.filter((tab) => tab.selected === 'true');
  const shown = shownPanels(state.panels);
  const tab = state.tabs.find((item) => item.id === id);
  const panel = state.panels.find((item) => item.id === tab?.controls);
  return {
    ok: selected.length === 1 && selected[0].id === id && shown.length === 1 && panel && shown[0].id === panel.id && panel.labelledby === id && state.tabs.every((item) => (item.selected === 'true' ? item.tabIndex === 0 : item.tabIndex === -1)),
    selected: selected.map((item) => item.id).join(','),
    shown: shown.map((item) => item.id).join(','),
  };
};

let ss = await stackState();
let sv = stackOk(ss, 'stack-tab-data');
const stackCountsMatch = ss.tabs.length === 6 && ss.tabs.every((tab) => {
  const panel = ss.panels.find((item) => item.id === tab.controls);
  return panel && panel.skills === tab.count && panel.labelledby === tab.id;
});
const stackCountsExpected = ss.tabs.map((tab) => `${tab.label}=${tab.count}`).join(', ');
check('toolkit: six groups, data selected on load, tab counts match real skill chips',
  sv.ok && stackCountsMatch && ss.tabs.map((tab) => tab.count).join(',') === '8,10,9,3,3,5', stackCountsExpected);

const stackCases = [
  ['stack-tab-ai', 'Machine learning', 'Ollama'],
  ['stack-tab-web', 'React.js', 'WebSockets'],
  ['stack-tab-languages', 'Python', 'SQL'],
  ['stack-tab-databases', 'MongoDB', 'SQLite'],
  ['stack-tab-tools', 'Git', 'Docker'],
  ['stack-tab-data', 'Apache Airflow', 'Power BI'],
];
for (const [tabId, phraseA, phraseB] of stackCases) {
  await page.click('#' + tabId);
  await sleep(page, 30);
  ss = await stackState();
  sv = stackOk(ss, tabId);
  const text = clean(await page.locator('#' + ss.tabs.find((t) => t.id === tabId).controls).innerText());
  check(`toolkit: ${tabId.replace('stack-tab-', '')} reveals its panel with real usage note`,
    sv.ok && text.includes(phraseA) && text.includes(phraseB) && text.length > 50, `${JSON.stringify(sv)} :: ${text.slice(0, 70)}…`);
}
const stackKeySeq = [
  ['ArrowRight', 'stack-tab-ai'],
  ['ArrowDown', 'stack-tab-web'],
  ['End', 'stack-tab-tools'],
  ['ArrowDown', 'stack-tab-data'],
  ['ArrowLeft', 'stack-tab-tools'],
  ['Home', 'stack-tab-data'],
];
const stackKeyLog = [];
let stackKeysOk = true;
await page.focus('#stack-tab-data');
for (const [key, expected] of stackKeySeq) {
  await page.keyboard.press(key);
  const state = await stackState();
  const v = stackOk(state, expected);
  const good = v.ok && state.active === expected;
  stackKeysOk = stackKeysOk && good;
  stackKeyLog.push(`${key}→${state.active}${good ? '' : ' (BAD)'}`);
}
check('toolkit: keyboard navigation wraps and tracks focus across all six tabs', stackKeysOk, stackKeyLog.join(' '));
await sleep(page, 260);
const stackSelectedStyle = await page.evaluate(() => {
  const cs = getComputedStyle(document.getElementById('stack-tab-data'));
  return { bg: cs.backgroundColor, color: cs.color };
});
check('toolkit: selected tab uses the amber-on-navy highlight', stackSelectedStyle.bg === 'rgb(240, 190, 79)' && stackSelectedStyle.color === 'rgb(15, 26, 46)', JSON.stringify(stackSelectedStyle));

/* ---------- TDL task-flow board ---------- */
section('TDL — interactive task-flow sketch');
const boardState = () => page.evaluate(() => {
  const board = document.querySelector('[data-board]');
  const cols = ['backlog', 'in-progress', 'done'].map((status) => {
    const list = board.querySelector(`[data-list="${status}"]`);
    return {
      status,
      count: board.querySelector(`[data-count="${status}"]`).textContent.trim(),
      titles: [...list.querySelectorAll('.task__title')].map((el) => el.textContent.trim()),
      items: list.children.length,
      emptyHidden: board.querySelector(`[data-empty="${status}"]`).hidden,
      emptyShown: !!board.querySelector(`[data-empty="${status}"]`).getClientRects().length,
    };
  });
  const active = document.activeElement;
  return {
    cols,
    status: board.querySelector('[data-board-status]').textContent,
    tasks: [...board.querySelectorAll('.task')].map((task) => ({
      title: task.querySelector('.task__title').textContent.trim(),
      status: task.dataset.status,
      label: task.querySelector('.task__title').textContent.trim() + (task.querySelector('[data-task-hint]')?.textContent || ''),
      hint: task.querySelector('[data-task-hint]')?.textContent || '',
    })),
    active: active?.classList?.contains('task') ? active.querySelector('.task__title')?.textContent.trim() : active?.tagName,
  };
});
const col = (state, status) => state.cols.find((item) => item.status === status);
const taskLabel = (state, title) => state.tasks.find((task) => task.title === title)?.label;

let bs = await boardState();
check('TDL board: starts with one task per column and counts in sync',
  bs.cols.map((c) => c.count).join('/') === '1/1/1' && bs.cols.every((c) => c.items === 1) && bs.cols.every((c) => c.emptyHidden && !c.emptyShown) && bs.status === '',
  bs.cols.map((c) => `${c.status}:${c.titles.join('+')}`).join(' | '));

const planTask = '[data-board] .task:has(.task__title:text-is("Plan the week"))';
const reviewTask = '[data-board] .task:has(.task__title:text-is("Review notes module"))';

await page.click(planTask);
await sleep(page, 50);
bs = await boardState();
check('TDL board: click moves "Plan the week" Backlog → In progress and announces it',
  col(bs, 'backlog').count === '0' && col(bs, 'backlog').titles.length === 0 && !col(bs, 'backlog').emptyHidden && col(bs, 'backlog').emptyShown &&
  col(bs, 'in-progress').count === '2' && col(bs, 'in-progress').titles.join('|') === 'Review notes module|Plan the week' &&
  col(bs, 'done').count === '1' && bs.status === 'Plan the week moved to In progress.' && bs.active === 'Plan the week' &&
  taskLabel(bs, 'Plan the week') === 'Plan the week — in In progress. Move to Done.',
  `${bs.cols.map((c) => `${c.status}:${c.count}:${c.titles.join('+')}`).join(' | ')} :: ${bs.status} :: ${taskLabel(bs, 'Plan the week')}`);

await page.click(planTask);
await sleep(page, 50);
bs = await boardState();
  const failedDetail = `${bs.cols.map((c) => `${c.status}:${c.count}`).join(' | ')} :: status=${bs.status} :: active=${bs.active} :: label=${taskLabel(bs, 'Plan the week')} :: done=${col(bs, 'done').titles.join('+')}`;
  check('TDL board: second click moves it to Done; focus stays on the task',
  col(bs, 'in-progress').count === '1' && col(bs, 'done').count === '2' && col(bs, 'done').titles.join('|') === 'Wire workspace view|Plan the week' &&
  bs.status === 'Plan the week moved to Done.' && bs.active === 'Plan the week' && taskLabel(bs, 'Plan the week') === 'Plan the week — in Done. Move to Backlog.',
  failedDetail);

await page.click(planTask);
await sleep(page, 50);
bs = await boardState();
check('TDL board: third click cycles back to Backlog and restores original counts',
  bs.cols.map((c) => c.count).join('/') === '1/1/1' && col(bs, 'backlog').titles.join('|') === 'Plan the week' &&
  bs.cols.every((c) => c.emptyHidden && !c.emptyShown) && bs.status === 'Plan the week moved to Backlog.' &&
  taskLabel(bs, 'Plan the week') === 'Plan the week — in Backlog. Move to In progress.', `${bs.status} :: ${taskLabel(bs, 'Plan the week')}`);

await page.focus(reviewTask);
await page.keyboard.press('Enter');
await sleep(page, 50);
bs = await boardState();
check('TDL board: Enter moves focused task In progress → Done (keyboard operable)',
  col(bs, 'in-progress').count === '0' && col(bs, 'in-progress').emptyShown && col(bs, 'done').titles.join('|') === 'Wire workspace view|Review notes module' &&
  bs.active === 'Review notes module' && bs.status === 'Review notes module moved to Done.', `${bs.status} :: ${col(bs, 'done').titles.join('|')}`);
await page.keyboard.press('Space');
await sleep(page, 50);
bs = await boardState();
check('TDL board: Space moves it again to Backlog and live region updates',
  col(bs, 'backlog').titles.join('|') === 'Plan the week|Review notes module' && col(bs, 'backlog').count === '2' && col(bs, 'done').count === '1' &&
  bs.active === 'Review notes module' && bs.status === 'Review notes module moved to Backlog.', `${bs.status} :: ${col(bs, 'backlog').titles.join('|')}`);

/* ---------- Gesture sketch ---------- */
section('Hand Gesture Platform — gesture-to-action sketch');
const gestureState = () => page.evaluate(() => {
  const root = document.querySelector('[data-gesture-demo]');
  const stage = root.querySelector('[data-gesture-stage]');
  const anim = (sel) => getComputedStyle(stage.querySelector(sel)).animationName;
  return {
    pressed: [...root.querySelectorAll('.gesture-btn')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.gesture),
    pressedCount: [...root.querySelectorAll('.gesture-btn')].filter((b) => b.getAttribute('aria-pressed') === 'true').length,
    mode: stage.dataset.mode,
    stageHidden: stage.getAttribute('aria-hidden'),
    name: root.querySelector('[data-gesture-name]').textContent,
    action: root.querySelector('[data-gesture-action]').textContent,
    readout: root.querySelector('.gesture-readout').textContent.replace(/\s+/g, ' ').trim(),
    live: root.querySelector('.gesture-readout').getAttribute('aria-live'),
    visibleViz: [...stage.querySelectorAll('.viz')].filter((s) => getComputedStyle(s).display !== 'none').map((s) => [...s.classList].find((c) => c.startsWith('viz--'))),
    anims: {
      fruit: anim('.viz--pinch .fruit__top'),
      car: anim('.viz--swipe .racecar'),
      cursor: anim('.viz--fist .cursor'),
      scribble: anim('.viz--peace .scribble'),
    },
    staticValues: {
      carTransform: getComputedStyle(stage.querySelector('.racecar')).transform,
      speedOpacity: getComputedStyle(stage.querySelector('.speed-lines')).opacity,
      scribbleOffset: parseFloat(getComputedStyle(stage.querySelector('.scribble')).strokeDashoffset),
      dotOpacity: getComputedStyle(stage.querySelector('.scribble-dot')).opacity,
    },
    note: root.querySelector('.gesture-note').textContent,
  };
});
let gs = await gestureState();
check('gesture sketch: Pinch is pressed on load, stage is a described decorative sketch',
  gs.pressed.join() === 'pinch' && gs.pressedCount === 1 && gs.mode === 'pinch' && gs.stageHidden === 'true' && gs.visibleViz.join() === 'viz--pinch' &&
  gs.readout === 'Pinch → slice fruit' && gs.live === 'polite' && gs.anims.fruit !== 'none' && /illustrative/i.test(gs.note),
  `${gs.readout} | visible=${gs.visibleViz.join()} | anim=${gs.anims.fruit}`);

const gestureCases = [
  ['swipe', 'Swipe', 'steer the F1 car', 'viz--swipe', 'car', 'car-in'],
  ['fist', 'Fist', 'move the mouse', 'viz--fist', 'cursor', 'cursor-move'],
  ['peace', 'Peace sign', 'draw on the canvas', 'viz--peace', 'scribble', 'draw-line'],
  ['pinch', 'Pinch', 'slice fruit', 'viz--pinch', 'fruit', 'fruit-top'],
];
for (const [key, name, action, viz, animKey, animName] of gestureCases) {
  if (key === 'peace') {
    // Keyboard activation for the last gesture button.
    await page.focus('.gesture-btn[data-gesture="peace"]');
    await page.keyboard.press('Enter');
  } else {
    await page.click(`.gesture-btn[data-gesture="${key}"]`);
  }
  await sleep(page, 60);
  gs = await gestureState();
  check(`gesture sketch: ${key} → ${action} with pressed state, readout, stage and animation`,
    gs.pressed.join() === key && gs.pressedCount === 1 && gs.mode === key && gs.visibleViz.join() === viz && gs.name === name && gs.action === action &&
    gs.readout === `${name} → ${action}` && gs.anims[animKey] === animName,
    `${gs.readout} | pressed=${gs.pressed.join()} | visible=${gs.visibleViz.join()} | anim=${gs.anims[animKey]}`);
}

/* ---------- CIEverse RAG trace ---------- */
section('CIEverse — RAG trace');
const ragState = () => page.evaluate(() => {
  const root = document.querySelector('[data-rag]');
  return {
    steps: [...root.querySelectorAll('.rag-step')].map((step) => ({
      title: step.querySelector('.rag-step__title').textContent.trim(),
      cls: step.className.replace('rag-step', '').trim(),
    })),
    status: root.querySelector('[data-rag-status]').textContent,
    statusRole: root.querySelector('[data-rag-status]').getAttribute('role'),
    button: root.querySelector('[data-rag-run]').textContent,
    stepCount: root.querySelectorAll('.rag-step').length,
  };
});
let rs = await ragState();
check('RAG: four labelled steps, idle button, instructional status',
  rs.stepCount === 4 && rs.steps.every((s) => s.cls === '') && rs.status.startsWith('Press') && rs.button === 'Trace a query' && rs.statusRole === 'status',
  rs.steps.map((s) => s.title).join(' → '));

await page.click('[data-rag-run]');
await sleep(page, 120);
rs = await ragState();
check('RAG: click starts the trace at step 1 with a busy button and status text',
  rs.steps[0].cls === 'is-active' && rs.steps.slice(1).every((s) => s.cls === '') && rs.status.startsWith('Loading documents') && /^Tracing/.test(rs.button),
  `${rs.steps.map((s) => s.cls || '-').join('|')} :: ${rs.status} :: ${rs.button}`);

await page.waitForFunction(() => document.querySelectorAll('[data-rag] .rag-step')[1]?.classList.contains('is-active'), null, { timeout: 3000 });
rs = await ragState();
check('RAG: animation advances sequentially — step 1 done, step 2 active',
  rs.steps[0].cls === 'is-done' && rs.steps[1].cls === 'is-active' && rs.steps[2].cls === '' && rs.steps[3].cls === '' && rs.status.startsWith('Embedding the passages'),
  `${rs.steps.map((s) => s.cls || '-').join('|')} :: ${rs.status}`);

await page.waitForFunction(() => document.querySelector('[data-rag-status]').textContent.startsWith('Done'), null, { timeout: 6000 });
await sleep(page, 80);
rs = await ragState();
check('RAG: trace completes with all steps done, final step highlighted and honest summary',
  rs.steps.slice(0, 3).every((s) => s.cls === 'is-done') && /is-active/.test(rs.steps[3].cls) && /is-done/.test(rs.steps[3].cls) &&
  rs.status.includes('drafted from the retrieved passages') && rs.button === 'Trace again',
  `${rs.steps.map((s) => s.cls || '-').join('|')} :: ${rs.status} :: ${rs.button}`);
await page.locator('[data-rag]').screenshot({ path: path.join(OUT, 'rag-done.png') });

/* ---------- Kinetic band ---------- */
section('Kinetic band — giant type, inline tiles, marquee');
await page.locator('.kinetic__stage').scrollIntoViewIfNeeded();
await sleep(page, 950);
const kinetic = await page.evaluate(() => {
  const root = document.querySelector('.kinetic');
  const stage = root.querySelector('.kinetic__stage');
  const tiles = [...root.querySelectorAll('.k-tile')];
  const track = root.querySelector('.ticker__track');
  const groups = [...root.querySelectorAll('.ticker__group')];
  return {
    revealed: stage.classList.contains('is-revealed'),
    letters: [...root.querySelectorAll('.k-letter')].map((el) => el.textContent).join(''),
    tiles: tiles.map((a) => ({
      href: a.getAttribute('href'),
      label: a.getAttribute('aria-label'),
      w: Math.round(a.getBoundingClientRect().width),
      h: Math.round(a.getBoundingClientRect().height),
      opacity: getComputedStyle(a).opacity,
    })),
    tileDecor: tiles.every((a) => a.querySelector('.k-tile__in')?.getAttribute('aria-hidden') === 'true'),
    tickerHidden: root.querySelector('.ticker').getAttribute('aria-hidden'),
    tickerGroups: groups.length,
    tickerItemsPerGroup: groups.map((g) => g.querySelectorAll('.ticker__item').length),
    tickerSameCopy: groups.length === 2 && groups[0].textContent === groups[1].textContent,
    tickerAnim: getComputedStyle(track).animationName,
    tickerIter: getComputedStyle(track).animationIterationCount,
    tileAnim: getComputedStyle(root.querySelector('.k-tile__in')).animationName,
    glowAnim: getComputedStyle(root.querySelector('.kinetic__glow')).animationName,
    dots: getComputedStyle(root, '::before').backgroundImage,
  };
});
check('kinetic band: four floating letters spell "more" around four real anchor tiles',
  kinetic.revealed && kinetic.letters === 'more' &&
  kinetic.tiles.map((t) => t.href).join() === '#about,#work,#signal,#stack' &&
  kinetic.tiles.every((t) => t.label && t.opacity === '1' && t.w >= 56 && t.h >= 56) && kinetic.tileDecor,
  JSON.stringify({ revealed: kinetic.revealed, letters: kinetic.letters, tiles: kinetic.tiles }));
check('kinetic band: looping marquee is decorative, duplicated for a seamless loop and animated (ticker, tile bob, glow drift)',
  kinetic.tickerHidden === 'true' && kinetic.tickerGroups === 2 && kinetic.tickerItemsPerGroup.join() === '12,12' && kinetic.tickerSameCopy &&
  kinetic.tickerAnim === 'ticker-scroll' && kinetic.tickerIter === 'infinite' && kinetic.tileAnim === 'tile-bob' && kinetic.glowAnim === 'glow-drift' && /radial-gradient/.test(kinetic.dots),
  JSON.stringify({ hidden: kinetic.tickerHidden, groups: kinetic.tickerGroups, items: kinetic.tickerItemsPerGroup, anim: kinetic.tickerAnim, tileAnim: kinetic.tileAnim, glow: kinetic.glowAnim }));

await page.click('.k-tile--stack');
await page.waitForFunction(() => {
  const top = document.querySelector('#stack').getBoundingClientRect().top;
  return location.hash === '#stack' && Math.abs(top - 88) <= 3;
}, null, { timeout: 4000 }).catch(() => {});
await sleep(page, 150);
const tileJump = await page.evaluate(() => ({
  hash: location.hash,
  stackTop: Math.round(document.getElementById('stack').getBoundingClientRect().top),
  headerBottom: Math.round(document.querySelector('.site-header').getBoundingClientRect().bottom),
}));
check('kinetic band: clicking the toolkit tile jumps to #stack below the sticky header',
  tileJump.hash === '#stack' && tileJump.stackTop >= tileJump.headerBottom && tileJump.stackTop - tileJump.headerBottom <= 40, JSON.stringify(tileJump));
await page.evaluate(() => history.replaceState(null, '', location.pathname + location.search));

/* ---------- The reel ---------- */
section('The reel — moving poster lanes, ribbons, pause and scroll motion');
const reelTop = await page.evaluate(() => {
  const root = document.querySelector('[data-reel]');
  return root.getBoundingClientRect().top + window.scrollY;
});
const scrollReelTo = async (y, wait = 280) => {
  await page.evaluate((yy) => window.scrollTo(0, yy), y);
  await sleep(page, wait);
};
await scrollReelTo(reelTop - 90, 1000);
const reel = await page.evaluate(() => {
  const root = document.querySelector('[data-reel]');
  const win = root.querySelector('.reel__window');
  const tracks = [...root.querySelectorAll('.reel__lane-track')];
  const ribbons = [...root.querySelectorAll('.reel__ribbon')];
  const links = [...root.querySelectorAll('a.poster')];
  const norm = (el) => el.textContent.replace(/\s+/g, ' ').trim();
  return {
    revealed: root.querySelector('.reel__head').classList.contains('is-revealed') && root.querySelector('.reel__foot').classList.contains('is-revealed'),
    head: root.querySelector('h2').innerText.replace(/\s+/g, ' ').trim(),
    eyebrow: norm(root.querySelector('.eyebrow')),
    lead: norm(root.querySelector('.reel__lead')),
    windowRole: win.getAttribute('role'), windowLabel: win.getAttribute('aria-label'), windowTab: win.getAttribute('tabindex'),
    links: links.map((a) => ({ href: a.getAttribute('href'), target: a.getAttribute('target'), rel: a.getAttribute('rel'), tab: a.getAttribute('tabindex'), ghost: !!a.closest('.reel__lane-group--ghost'), w: Math.round(a.getBoundingClientRect().width), h: Math.round(a.getBoundingClientRect().height), label: norm(a) })),
    lanes: tracks.map((t) => {
      const groups = [...t.querySelectorAll('.reel__lane-group')];
      const cs = getComputedStyle(t);
      return {
        anim: cs.animationName, dir: cs.animationDirection, dur: parseFloat(cs.animationDuration), iter: cs.animationIterationCount,
        groups: groups.length,
        posters: groups.map((g) => g.querySelectorAll('.poster').length),
        ghostsHidden: [...t.querySelectorAll('.reel__lane-group--ghost')].map((g) => g.getAttribute('aria-hidden')),
        ghostLinks: t.querySelectorAll('.reel__lane-group--ghost a').length,
        ghostTabs: [...t.querySelectorAll('.reel__lane-group--ghost a')].map((a) => a.getAttribute('tabindex')).join(','),
        leadLinks: t.querySelectorAll('.reel__lane-group:not(.reel__lane-group--ghost) a').length,
        leadTabs: [...t.querySelectorAll('.reel__lane-group:not(.reel__lane-group--ghost) a')].map((a) => a.getAttribute('tabindex')).join(','),
        ghostSameCopy: groups.length === 2 && norm(groups[0]) === norm(groups[1]) && groups.length === 2 &&
          [...groups[0].querySelectorAll('a.poster')].every((a, i) => a.getAttribute('href') === groups[1].querySelectorAll('a.poster')[i]?.getAttribute('href')),
      };
    }),
    ribbons: ribbons.map((r) => {
      const groups = [...r.querySelectorAll('.reel__ribbon-group')];
      const cs = getComputedStyle(r.querySelector('.reel__ribbon-track'));
      const rs = getComputedStyle(r);
      return {
        hidden: r.getAttribute('aria-hidden'),
        text: norm(r.querySelector('.reel__ribbon-item')),
        groups: groups.length,
        items: groups.map((g) => g.querySelectorAll('.reel__ribbon-item').length),
        sameCopy: groups.length === 2 && groups[0].textContent === groups[1].textContent,
        anim: cs.animationName, dir: cs.animationDirection, iter: cs.animationIterationCount,
        bg: rs.backgroundColor,
      };
    }),
    titles: [...root.querySelectorAll('.reel__lane--a .reel__lane-group:first-child .poster__title')].map((t) => t.textContent.replace(/\s+/g, ' ').trim()),
    shine: root.querySelectorAll('.poster__shine').length,
    footNote: norm(root.querySelector('.reel__note')),
    footLinks: [...root.querySelectorAll('.reel__foot-links a')].map((a) => ({ href: a.getAttribute('href'), text: norm(a), h: Math.round(a.getBoundingClientRect().height) })),
  };
});
const reelHrefs = [
  'https://github.com/ManikantaArigela/tdl-application',
  'https://github.com/ksri01437-crypto/opencv-proj',
  'https://github.com/Jayasreeyellapu/CIEverse',
  'https://github.com/regulanikhitha/RCTS-C4GT-TEAM-4',
  'https://github.com/ManikantaArigela/chatbot',
];
check('the reel: heading, honest footnote and links to the five real repositories as posters',
  reel.revealed && reel.head === 'Five builds, running in a loop.' && /pause it/.test(reel.lead) &&
  reel.links.length === 20 && reel.links.every((a) => a.target === '_blank' && a.rel === 'noopener noreferrer' && a.label.length > 20) &&
  reel.links.filter((a) => a.ghost && a.tab === '-1').length === 10 && reel.links.filter((a) => !a.ghost && a.tab === null).length === 10 &&
  new Set(reel.links.map((a) => a.href)).size === 5 && reelHrefs.every((h) => reel.links.some((a) => a.href === h)) &&
  reel.links.every((a) => a.w >= 230 && a.h >= 300) && reel.titles.join(' | ') === 'TDL | Hand Gesture | CIEverse | C4GT Attendance | AI Chatbot',
  JSON.stringify({ head: reel.head, links: reel.links.map((a) => `${a.href.split('/').pop()}${a.ghost ? '(ghost)' : ''}`), titles: reel.titles }));
check('the reel: two looping poster lanes with duplicated ghost copies (aria-hidden, not tabbable, same five real links, same copy) travelling opposite ways',
  reel.lanes.length === 2 && reel.lanes.every((l) => l.anim === 'reel-lane' && l.iter === 'infinite' && l.groups === 2 && l.posters.join() === '5,5' && l.ghostsHidden.join() === 'true' && l.ghostLinks === 5 && l.ghostTabs === '-1,-1,-1,-1,-1' && l.leadLinks === 5 && l.leadTabs === ',,,,' && l.ghostSameCopy) &&
  reel.lanes[0].dir === 'normal' && reel.lanes[1].dir === 'reverse' && reel.lanes[0].dur >= 30 && reel.lanes[1].dur > reel.lanes[0].dur && reel.shine === 20,
  JSON.stringify(reel.lanes));
check('the reel: three tilted marquee ribbons (chalk, amber, sapphire) run decorative, seamless and animated',
  reel.ribbons.length === 3 && reel.ribbons.every((r) => r.hidden === 'true' && r.groups === 2 && r.items.join() === '5,5' && r.sameCopy && r.anim === 'reel-marquee' && r.iter === 'infinite') &&
  reel.ribbons.map((r) => r.text).join(' | ') === 'selected builds · 2026 | data in · useful things out | five builds · one working method' &&
  reel.ribbons.map((r) => r.dir).join() === 'normal,reverse,normal' &&
  reel.ribbons.map((r) => r.bg).join(' ') === 'rgb(243, 240, 232) rgb(240, 190, 79) rgb(31, 63, 196)',
  JSON.stringify(reel.ribbons.map((r) => `${r.text}:${r.dir}:${r.bg}`)));
check('the reel: focusable group label, pause instructions and 44px footer links to work and toolkit',
  reel.windowRole === 'group' && /Project posters/.test(reel.windowLabel || '') && reel.windowTab === '0' &&
  reel.eyebrow.includes('the reel') && /typeset summaries, not screenshots/.test(reel.footNote) &&
  reel.footLinks.map((l) => `${l.text}:${l.href}`).join('|') === 'Read the case studies:#work|Open the toolkit:#stack' && reel.footLinks.every((l) => l.h >= 44),
  JSON.stringify({ role: reel.windowRole, label: reel.windowLabel, foot: reel.footLinks }));

const reelPlay = () => page.evaluate(() => ({
  lanes: [...document.querySelectorAll('.reel__lane-track')].map((t) => getComputedStyle(t).animationPlayState),
  ribbons: [...document.querySelectorAll('.reel__ribbon-track')].map((t) => getComputedStyle(t).animationPlayState),
}));
const idlePlay = await reelPlay();
const reelBox = await page.evaluate(() => {
  const r = document.querySelector('.reel__window').getBoundingClientRect();
  return { x: r.left + r.width / 2, y: Math.min(innerHeight - 40, Math.max(40, r.top + r.height / 2)) };
});
await page.mouse.move(reelBox.x, reelBox.y);
await sleep(page, 140);
const hoverPlay = await reelPlay();
await page.mouse.move(3, 3);
await sleep(page, 140);
await page.evaluate(() => document.querySelector('.reel__lane--a a.poster').focus());
await sleep(page, 140);
const focusPlay = await reelPlay();
const focusedPoster = await page.evaluate(() => ({ cls: String(document.activeElement.className), inside: !!document.activeElement.closest('.reel__window') }));
await page.evaluate(() => document.activeElement.blur());
await sleep(page, 140);
const resumedPlay = await reelPlay();
check('the reel pauses on hover and keyboard focus, then resumes when left',
  idlePlay.lanes.every((s) => s === 'running') && idlePlay.ribbons.every((s) => s === 'running') &&
  hoverPlay.lanes.every((s) => s === 'paused') && hoverPlay.ribbons.every((s) => s === 'paused') &&
  focusPlay.lanes.every((s) => s === 'paused') && focusPlay.ribbons.every((s) => s === 'paused') && focusedPoster.cls.startsWith('poster') && focusedPoster.inside &&
  resumedPlay.lanes.every((s) => s === 'running'),
  JSON.stringify({ idlePlay, hoverPlay, focusPlay, resumedPlay, focusedPoster }));

const reelTiltState = () => page.evaluate(() => {
  const t = document.querySelector('.reel__tilt');
  return { rp: parseFloat(t.style.getPropertyValue('--rp') || 'NaN'), raw: t.style.getPropertyValue('--rp'), transform: getComputedStyle(t).transform };
});
await scrollReelTo(reelTop - 420);
const tiltA = await reelTiltState();
await scrollReelTo(reelTop + 160);
const tiltB = await reelTiltState();
check('the reel tilts with scroll: --rp rises as it crosses the viewport and feeds the lane transform',
  Number.isFinite(tiltA.rp) && Number.isFinite(tiltB.rp) && tiltB.rp - tiltA.rp > 0.15 && tiltA.transform !== tiltB.transform && tiltA.transform !== 'none',
  JSON.stringify({ tiltA, tiltB }));

/* ---------- Field sheets ---------- */
section('Field sheets — sticky stacked dossier');
const frameInfo = await page.evaluate(() => {
  const root = document.querySelector('.frames');
  const stack = root.querySelector('[data-sheets]');
  return {
    stackTop: stack.getBoundingClientRect().top + window.scrollY,
    sheets: [...stack.querySelectorAll('.sheet')].map((sheet) => {
      const cs = getComputedStyle(sheet);
      const title = document.getElementById(sheet.getAttribute('aria-labelledby'));
      return {
        labelledby: sheet.getAttribute('aria-labelledby'),
        title: title ? title.innerText.replace(/\s+/g, ' ').trim() : '',
        position: cs.position,
        top: cs.top,
        z: cs.zIndex,
      };
    }),
    tickerHidden: root.querySelector('.ticker').getAttribute('aria-hidden'),
    tickerAnim: getComputedStyle(root.querySelector('.ticker__track')).animationName,
    tickerDir: getComputedStyle(root.querySelector('.ticker__track')).animationDirection,
    figures: [...root.querySelectorAll('.sheet__figures strong')].map((el) => el.textContent.trim()),
    figureLabels: [...root.querySelectorAll('.sheet__figures span')].map((el) => el.textContent.trim()),
    builds: [...root.querySelectorAll('.sheet__builds h4')].map((el) => el.textContent.trim()),
    words: [...root.querySelectorAll('.sheet__words li')].map((el) => el.textContent.trim()),
    cta: root.querySelector('.sheet--contact a[href="#contact"]')?.textContent.trim(),
    sketchNote: root.querySelector('.sheet--builds .sheet__foot')?.textContent.trim() || '',
    profileText: root.querySelector('.sheet--profile .sheet__body').innerText.replace(/\s+/g, ' ').trim(),
    flashed: [...root.querySelectorAll('h2, h3')].map((el) => el.textContent.trim().slice(0, 40)),
  };
});
check('field sheets: four colour-blocked sheets, each labelled by its own heading and stuck at a staggered top',
  frameInfo.sheets.length === 4 &&
  frameInfo.sheets.every((s, i) => s.position === 'sticky' && s.top === `${92 + i * 16}px` && s.z === String(i + 1) && s.title.length > 0 && s.labelledby === `sheet${i + 1}-title`) &&
  frameInfo.sheets.map((s) => s.title).join(' | ') === 'Manikanta Arigela | Six groups. One habit. | The data underneath, the logic between, the interface on top. | Numbers move. Here’s the snapshot.',
  JSON.stringify(frameInfo.sheets.map((s) => `${s.labelledby}:${s.position}:${s.top}:z${s.z}:${s.title.slice(0, 30)}`)));
check('field sheets: dossier copy is real (profile, 18 toolkit words, five builds, snapshot figures, illustration note)',
  frameInfo.tickerHidden === 'true' && frameInfo.tickerAnim === 'ticker-scroll' && frameInfo.tickerDir === 'reverse' &&
  frameInfo.profileText.includes('AI & Data Science undergraduate at KIET, Class of 2028') && frameInfo.profileText.includes('Junior Developer Intern · C4GT Hub @ KIET') && frameInfo.profileText.includes('82.58%') &&
  frameInfo.words.join() === 'Python,SQL,Pandas,NumPy,Apache Airflow,ETL,Streamlit,Scikit-learn,OpenCV,FAISS,Ollama,React.js,Flask,FastAPI,MongoDB,PostgreSQL,Git,Docker' &&
  frameInfo.builds.join() === 'TDL,Hand Gesture Platform,CIEverse,C4GT Attendance Portal,AI Chatbot' &&
  frameInfo.figures.join() === '134,360,7,340' && frameInfo.figureLabels.join() === 'LeetCode solved,CodeChef solved,open upstream PRs,GitHub contributions in a year' &&
  frameInfo.cta === 'Start a conversation' && frameInfo.sketchNote.includes('illustrations, not screenshots') && frameInfo.sheets[3].title.includes('Numbers move'),
  JSON.stringify({ words: frameInfo.words.length, builds: frameInfo.builds.join(' | '), figures: frameInfo.figures.join(',') }));

const sheetState = () => page.evaluate(() => ({
  p: [...document.querySelectorAll('.sheet')].map((s) => Number(s.style.getPropertyValue('--p') || '0')),
  tops: [...document.querySelectorAll('.sheet')].map((s) => Math.round(s.getBoundingClientRect().top)),
  vh: window.innerHeight,
}));
const scrollToY = async (y) => { await page.evaluate((yy) => window.scrollTo(0, yy), y); await sleep(page, 220); };
await scrollToY(frameInfo.stackTop + 700);
const shA = await sheetState();
await scrollToY(frameInfo.stackTop + 1100);
const shB = await sheetState();
await scrollToY(frameInfo.stackTop + 1500);
const shC = await sheetState();
check('field sheets: the first sheet sticks and dims once the second has settled over it',
  shA.p[0] > 0.9 && shA.p[1] === 0 && shA.p[2] === 0 && shA.tops[0] >= 60 && shA.tops[0] <= 110 && shA.tops[1] <= 120 && shA.tops[2] > 200,
  JSON.stringify(shA));
check('field sheets: second sheet caps the stack while the first stays pinned; third sheet approaches from below',
  shB.p[0] > 0.9 && shB.p[1] > 0.9 && shB.p[2] === 0 && shB.tops[1] <= 120 && shB.tops[2] <= 130 && shB.tops[3] > 300 && Math.abs(shB.tops[0] - shA.tops[0]) <= 2, JSON.stringify(shB));
check('field sheets: third sheet dims mid-stack and the fourth stays face-up until it arrives',
  shC.p[2] > 0.1 && shC.p[2] < 1 && shC.p[3] === 0 && shC.tops[2] <= 160 && shC.tops[3] > 0 && shC.tops[3] < shC.vh && Math.abs(shC.tops[0] - shA.tops[0]) <= 2,
  JSON.stringify(shC));

/* ---------- The working vault ---------- */
section('The working vault — mechanical door, glass chips, three moves');
const vaultTop = await page.evaluate(() => document.querySelector('[data-vault]').getBoundingClientRect().top + window.scrollY);
const scrollVaultTo = async (y, wait = 280) => {
  await page.evaluate((yy) => window.scrollTo(0, yy), y);
  await sleep(page, wait);
};
await scrollVaultTo(vaultTop + 190, 1400);
const vault = await page.evaluate(() => {
  const root = document.querySelector('[data-vault]');
  const norm = (el) => el.textContent.replace(/\s+/g, ' ').trim();
  const visual = root.querySelector('.vault__visual');
  const door = root.querySelector('[data-vault-door]');
  const ds = getComputedStyle(door);
  const vr = visual.getBoundingClientRect();
  return {
    headRevealed: root.querySelector('.vault__head').classList.contains('is-revealed'),
    eyebrow: norm(root.querySelector('.eyebrow')),
    title: root.querySelector('#vault-title').innerText.replace(/\s+/g, ' ').trim(),
    accent: getComputedStyle(root.querySelector('.vault__accent')).color,
    lead: norm(root.querySelector('.vault__lead')),
    visualRevealed: visual.classList.contains('is-revealed'),
    visual: { w: Math.round(vr.width), h: Math.round(vr.height) },
    doorAnim: ds.animationName,
    rings: [...root.querySelectorAll('.vault__ring')].map((r) => {
      const s = getComputedStyle(r.querySelector('svg'));
      return {
        cls: [...r.classList].find((c) => c.startsWith('vault__ring--')),
        hidden: r.getAttribute('aria-hidden'),
        circles: r.querySelectorAll('circle').length,
        anim: s.animationName, dur: parseFloat(s.animationDuration), iter: s.animationIterationCount,
      };
    }),
    core: norm(root.querySelector('.vault__core')),
    mark: norm(root.querySelector('.vault__core-mark')),
    markDot: root.querySelector('.vault__core-mark span')?.textContent,
    chips: [...root.querySelectorAll('.vault__chip')].map((c) => ({ text: norm(c), hidden: c.getAttribute('aria-hidden'), display: getComputedStyle(c).display, anim: getComputedStyle(c).animationName, dots: c.querySelectorAll('i').length })),
    steps: [...root.querySelectorAll('.vault-step')].map((s) => ({
      revealed: s.classList.contains('is-revealed'),
      num: norm(s.querySelector('.vault-step__num')),
      k: norm(s.querySelector('.vault-step__k')),
      h: norm(s.querySelector('h3')),
      text: norm(s.querySelector('.vault-step__text')),
      tags: [...s.querySelectorAll('.vault-step__tags li')].map((l) => norm(l)),
    })),
    footRevealed: root.querySelector('.vault__foot').classList.contains('is-revealed'),
    footNote: norm(root.querySelector('.vault__foot-note')),
    footLinks: [...root.querySelectorAll('.vault__foot-links a')].map((a) => ({ href: a.getAttribute('href'), text: norm(a), h: Math.round(a.getBoundingClientRect().height) })),
    columns: getComputedStyle(root.querySelector('.vault__stage')).gridTemplateColumns.split(' ').length,
    listRole: root.querySelector('.vault__steps').getAttribute('role'),
  };
});
check('the vault: heading, explanation and a two-column stage with the visual revealed',
  vault.headRevealed && /the working vault/.test(vault.eyebrow) && vault.title === 'One vault. Three moves.' && vault.accent === 'rgb(240, 190, 79)' &&
  /raw material goes in/.test(vault.lead) && vault.visualRevealed && vault.columns === 2 && vault.visual.w >= 420 && Math.abs(vault.visual.w - vault.visual.h) <= 2,
  JSON.stringify({ head: vault.headRevealed, title: vault.title, visual: vault.visual, columns: vault.columns }));
check('the vault: three concentric mechanical rings spin (outer, counter-rotating mid, inner) around the "M." core',
  vault.rings.length === 3 && vault.rings.map((r) => r.cls).join() === 'vault__ring--outer,vault__ring--mid,vault__ring--inner' &&
  vault.rings.every((r) => r.hidden === 'true' && r.circles >= 5 && r.iter === 'infinite') &&
  vault.rings.map((r) => r.anim).join() === 'vault-spin,vault-spin-rev,vault-spin' &&
  vault.rings[0].dur > vault.rings[1].dur && vault.rings[1].dur > vault.rings[2].dur &&
  vault.core === 'data in M. useful out' && vault.mark === 'M.' && vault.markDot === '.',
  JSON.stringify({ rings: vault.rings, core: vault.core, mark: vault.mark }));
check('the vault: four floating glass chips carry real toolkit and project tech, hidden from assistive tech',
  vault.chips.map((c) => c.text).join(' | ') === 'Python · SQL | Apache Airflow | FAISS + RAG | React · FastAPI' &&
  vault.chips.every((c) => c.hidden === 'true' && c.display !== 'none' && c.anim === 'vault-chip-float' && c.dots === 1),
  JSON.stringify(vault.chips));
check('the vault: three "moves" (ingest, reason, ship) are real, ordered, revealed and list their tools',
  vault.listRole === 'list' && vault.steps.length === 3 && vault.steps.every((s) => s.revealed && s.text.length > 50) &&
  vault.steps.map((s) => `${s.num}:${s.k}:${s.h}`).join(' | ') === '01:ingest:Bring the raw material in. | 02:reason:Put the logic to work. | 03:ship:Put an interface on it.' &&
  vault.steps[0].tags.join() === 'Python,SQL,Pandas,MongoDB' && vault.steps[1].tags.join() === 'FAISS,Ollama,Scikit-learn,FastAPI' && vault.steps[2].tags.join() === 'React.js,Flask,Streamlit,Docker' &&
  /Bluestock/.test(vault.steps[0].text) && /Attendance Portal/.test(vault.steps[2].text),
  JSON.stringify(vault.steps.map((s) => `${s.num} ${s.tags.join('/')}`)));
await scrollVaultTo(vaultTop + 520, 900);
const vaultFoot = await page.evaluate(() => ({
  revealed: document.querySelector('.vault__foot').classList.contains('is-revealed'),
  note: document.querySelector('.vault__foot-note').textContent.replace(/\s+/g, ' ').trim(),
  links: [...document.querySelectorAll('.vault__foot-links a')].map((a) => ({ href: a.getAttribute('href'), text: a.textContent.replace(/\s+/g, ' ').trim(), h: Math.round(a.getBoundingClientRect().height) })),
}));
check('the vault: footnote lists the five builds and footer buttons jump to work and toolkit',
  vaultFoot.revealed && /TDL · Hand Gesture Platform · CIEverse · C4GT Attendance Portal · AI Chatbot/.test(vaultFoot.note) &&
  vaultFoot.links.map((l) => `${l.text}:${l.href}`).join('|') === 'Trace a build:#work|See the toolkit:#stack' && vaultFoot.links.every((l) => l.h >= 44),
  JSON.stringify(vaultFoot));

const doorState = () => page.evaluate(() => {
  const d = document.querySelector('[data-vault-door]');
  return { vp: parseFloat(d.style.getPropertyValue('--vp') || 'NaN'), vx: d.style.getPropertyValue('--vx'), vy: d.style.getPropertyValue('--vy'), transform: getComputedStyle(d).transform };
});
await scrollVaultTo(vaultTop + 190);
const doorA = await doorState();
await scrollVaultTo(vaultTop + 520);
const doorB = await doorState();
check('the vault door turns with scroll: --vp advances through the section and rotates the door',
  Number.isFinite(doorA.vp) && Number.isFinite(doorB.vp) && doorB.vp - doorA.vp > 0.08 && doorA.transform !== doorB.transform && /matrix3d/.test(doorB.transform),
  JSON.stringify({ doorA, doorB }));

const visualBox = await page.evaluate(() => {
  const r = document.querySelector('.vault__visual').getBoundingClientRect();
  return { left: r.left, top: r.top, w: r.width, h: r.height, vw: innerWidth, vh: innerHeight };
});
const pointerX = Math.round(visualBox.left + visualBox.w * 0.78);
const pointerY = Math.round(Math.min(visualBox.vh - 70, Math.max(110, visualBox.top + visualBox.h * 0.35)));
await page.mouse.move(pointerX, pointerY);
await sleep(page, 200);
const doorTilt = await doorState();
await page.mouse.move(3, 3);
await sleep(page, 200);
const doorRest = await doorState();
check('the vault door leans toward a fine pointer and settles back on leave',
  parseFloat(doorTilt.vx) > 0.1 && doorTilt.vy !== '0' && doorTilt.vy !== '' && doorRest.vx === '0' && doorRest.vy === '0' && doorTilt.transform !== doorRest.transform,
  JSON.stringify({ pointerX, pointerY, doorTilt, doorRest }));

/* ---------- Public signal ---------- */
section('Public signal — counters, GitHub heatmap, LeetCode ring, CodeChef chart, LinkedIn');
await page.locator('.signal-stats').scrollIntoViewIfNeeded();
await sleep(page, 1500);
await page.locator('.pcard--gh').scrollIntoViewIfNeeded();
await sleep(page, 2100);
const signalState = await page.evaluate(() => {
  const card = document.querySelector('.pcard--gh');
  const cells = [...card.querySelectorAll('.hm-cell')];
  const months = [...card.querySelectorAll('.gh-month')];
  const grid = card.querySelector('.heatmap__grid');
  const gs = getComputedStyle(grid);
  const bars = months.map((m) => m.querySelector('.gh-month__bar'));
  return {
    stats: [...document.querySelectorAll('.signal-stats [data-count-to]')].map((el) => ({ target: el.dataset.countTo, text: el.textContent.trim() })),
    statLabels: [...document.querySelectorAll('.signal-stats .signal-stat')].map((li) => li.innerText.replace(/\s+/g, ' ').trim()),
    ghRevealed: card.classList.contains('is-revealed'),
    ghBig: card.querySelector('[data-count-to]').textContent.trim(),
    ghFacts: [...card.querySelectorAll('.gh-facts li')].map((li) => li.innerText.replace(/\s+/g, ' ').trim()),
    ready: card.querySelector('[data-heatmap]').classList.contains('is-ready'),
    cells: cells.length,
    activeCells: cells.filter((c) => c.dataset.level !== '0').length,
    levels: [...new Set(cells.map((c) => c.dataset.level))].sort().join(','),
    cols: gs.gridTemplateColumns.split(' ').length,
    rows: gs.gridTemplateRows.split(' ').length,
    cellSize: (() => { const r = cells[0].getBoundingClientRect(); return `${Math.round(r.width)}x${Math.round(r.height)}`; })(),
    monthLabels: [...card.querySelectorAll('.heatmap__month')].map((m) => m.textContent).join(' '),
    pulseCount: months.length,
    zeroMonths: card.querySelectorAll('.gh-month--zero').length,
    maxMonth: card.querySelector('.gh-month--max .gh-month__label')?.textContent.trim(),
    maxTitle: card.querySelector('.gh-month--max')?.getAttribute('title') || '',
    pulseTitles: months.map((m) => m.getAttribute('title') || ''),
    pulseLabels: months.map((m) => m.querySelector('.gh-month__label').textContent.trim()).join(''),
    pulseHidden: card.querySelector('.gh-months').getAttribute('aria-hidden'),
    barsUp: bars.every((b) => ['none', 'matrix(1, 0, 0, 1, 0, 0)'].includes(getComputedStyle(b).transform)),
    srPulse: card.querySelector('.gh-months-head + .sr-only')?.textContent.trim() || '',
  };
});
check('signal stats: all four counters animate to the snapshot numbers with readable labels',
  signalState.stats.map((s) => `${s.target}=${s.text}`).join(' ') === '27=27 7=7 134=134 360=360' &&
  signalState.statLabels.length === 4 && signalState.statLabels[0].includes('public GitHub repos') && signalState.statLabels[0].includes('22 original · 5 working forks') &&
  signalState.statLabels[1].includes('open pull requests upstream') && signalState.statLabels[2].includes('problems solved on LeetCode') && signalState.statLabels[2].includes('86 easy · 39 medium · 9 hard') &&
  signalState.statLabels[3].includes('problems solved on CodeChef') && signalState.statLabels[3].includes('25-day streak'),
  signalState.statLabels.join(' || '));
check('GitHub card: 340 contribution counter, facts and 371-cell heatmap (53 weeks × 7 days, 81 active days, levels 0–4)',
  signalState.ghRevealed && signalState.ghBig === '340' && signalState.ready &&
  signalState.ghFacts.join(' | ') === '27 public repos | 4 stars earned | 5 followers' &&
  signalState.cells === 371 && signalState.activeCells === 81 && signalState.levels === '0,1,2,3,4' &&
  signalState.cols === 53 && signalState.rows === 7 && signalState.cellSize === '10x10' && signalState.monthLabels.startsWith('Dec') && signalState.monthLabels.endsWith('Dec'),
  JSON.stringify({ big: signalState.ghBig, cells: signalState.cells, active: signalState.activeCells, levels: signalState.levels, grid: `${signalState.cols}x${signalState.rows}`, months: signalState.monthLabels }));
const expectedPulse = [0, 6, 0, 0, 22, 1, 14, 5, 71, 125, 17, 78];
check('GitHub monthly pulse: 12 bars for 2026, three empty months, October peak at 125, bars grown in',
  signalState.pulseHidden === 'true' && signalState.pulseCount === 12 && signalState.zeroMonths === 3 &&
  signalState.pulseLabels === 'JanFebMarAprMayJunJulAugSepOctNovDec' &&
  expectedPulse.every((n, i) => signalState.pulseTitles[i].includes(`${n} contribution`)) &&
  signalState.maxMonth === 'Oct' && signalState.maxTitle.includes('125 contributions') && signalState.barsUp &&
  /busiest was October with 125 contributions/.test(signalState.srPulse),
  JSON.stringify({ labels: signalState.pulseLabels, zero: signalState.zeroMonths, max: signalState.maxTitle, sr: signalState.srPulse.slice(0, 60) }));

const liveCell = page.locator('.pcard--gh .hm-cell:not([data-level="0"])').first();
await liveCell.scrollIntoViewIfNeeded();
await liveCell.hover();
await sleep(page, 140);
const tip = await page.evaluate(() => {
  const el = document.querySelector('.heatmap__tip');
  const r = el.getBoundingClientRect();
  const block = el.closest('.heatmap-block').getBoundingClientRect();
  return {
    visible: el.classList.contains('is-visible'),
    opacity: getComputedStyle(el).opacity,
    text: el.textContent,
    inside: r.left >= block.left - 1 && r.right <= block.right + 1 && r.top >= block.top - 1 && r.bottom <= block.bottom + 40,
    hidden: el.getAttribute('aria-hidden'),
  };
});
await page.mouse.move(4, 4);
await sleep(page, 140);
const tipAfter = await page.evaluate(() => document.querySelector('.heatmap__tip').className);
check('GitHub heatmap tooltip: hovering an active square shows the real day and count inside the card, then hides on leave',
  tip.visible && tip.opacity === '1' && /^\d+ contributions? · (Sun|Mon|Tue|Wed|Thu|Fri|Sat) \d{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) 202[56]$/.test(tip.text) && tip.inside && tip.hidden === 'true' && !/is-visible/.test(tipAfter),
  `${tip.text} :: inside=${tip.inside} :: after=${tipAfter}`);

await page.locator('.pcard--lc').scrollIntoViewIfNeeded();
await sleep(page, 1550);
await page.locator('.pcard--cc').scrollIntoViewIfNeeded();
await sleep(page, 1400);
await page.locator('.pcard--li').scrollIntoViewIfNeeded();
await sleep(page, 900);
const cards = await page.evaluate(() => {
  const lc = document.querySelector('.pcard--lc');
  const segs = [...lc.querySelectorAll('.lc-ring__seg')];
  const cc = document.querySelector('.pcard--cc');
  const bars = [...cc.querySelectorAll('.cc-bars > span')];
  const li = document.querySelector('.pcard--li');
  const img = li.querySelector('.li-photo');
  return {
    lc: {
      revealed: lc.classList.contains('is-revealed'),
      center: lc.querySelector('.lc-ring__center').innerText.replace(/\s+/g, ' ').trim(),
      dash: segs.map((s) => getComputedStyle(s).strokeDasharray),
      dashVars: segs.map((s) => parseFloat(s.style.getPropertyValue('--dash'))),
      offsetVars: segs.map((s) => parseFloat(s.style.getPropertyValue('--off'))),
      legend: [...lc.querySelectorAll('.lc-legend li')].map((x) => x.innerText.replace(/\s+/g, ' ').trim()),
      badges: [...lc.querySelectorAll('.lc-chips li')].map((x) => x.textContent.trim()),
      langs: [...lc.querySelectorAll('.lc-lang-list li')].map((x) => x.innerText.replace(/\s+/g, ' ').trim()),
      langBars: [...lc.querySelectorAll('.lc-lang-list__bar > span')].map((x) => x.style.getPropertyValue('--w')),
      sol: lc.querySelector('.lc-legend__note, .lc-note')?.textContent.trim() || lc.innerText.replace(/\s+/g, ' ').match(/\d+ accepted submissions[^.]*\./)?.[0] || '',
    },
    cc: {
      revealed: cc.classList.contains('is-revealed'),
      big: cc.querySelector('.cc-big').innerText.replace(/\s+/g, ' ').trim(),
      badges: [...cc.querySelectorAll('.cc-badges li')].map((x) => x.innerText.replace(/\s+/g, ' ').trim()),
      bars: bars.length,
      up: bars.every((b) => ['none', 'matrix(1, 0, 0, 1, 0, 0)'].includes(getComputedStyle(b).transform)),
      delays: [parseFloat(getComputedStyle(bars[0]).transitionDelay), parseFloat(getComputedStyle(bars[bars.length - 1]).transitionDelay)],
      activeBars: bars.filter((b) => !/: 0 submissions$/.test(b.title)).length,
      maxTitle: bars.map((b) => b.title).find((t) => t.includes('63 submissions')) || '',
      summary: cc.querySelector('.cc-summary').innerText.replace(/\s+/g, ' ').trim(),
    },
    li: {
      revealed: li.classList.contains('is-revealed'),
      photo: { src: img.getAttribute('src'), alt: img.getAttribute('alt'), loaded: img.complete && img.naturalWidth === 200, w: Math.round(img.getBoundingClientRect().width) },
      name: li.querySelector('.li-name').textContent.trim(),
      headline: li.querySelector('.li-headline').textContent.trim(),
      quote: li.querySelector('.li-quote p').textContent.trim(),
      source: li.querySelector('.li-quote footer').textContent.trim(),
      skills: [...li.querySelectorAll('.li-skills li')].map((x) => x.textContent.trim()),
      facts: [...li.querySelectorAll('.li-facts div')].map((d) => `${d.querySelector('dt')?.textContent.trim() || ''} ${d.querySelector('dd')?.textContent.replace(/\s+/g, ' ').trim() || ''}`),
      bg: getComputedStyle(li).backgroundColor,
    },
  };
});
const lcDash = cards.lc.dash.map((d) => parseFloat(d));
check('LeetCode card: ring draws three difficulty arcs from real counts (86/39/9 of 134) with legend, badges and language bars',
  cards.lc.revealed && /134\s+solved/i.test(cards.lc.center) &&
  lcDash.length === 3 && lcDash.every((v, i) => Math.abs(v - cards.lc.dashVars[i]) < 0.05) && Math.abs(lcDash.reduce((a, b) => a + b, 0) - 100) < 0.05 &&
  cards.lc.dashVars.map((v) => v.toFixed(2)).join() === '64.18,29.10,6.72' && cards.lc.offsetVars.join() === '0,-64.18,-93.28' &&
  cards.lc.legend.join(' | ') === 'Easy 86 | Medium 39 | Hard 9' &&
  cards.lc.badges.join(' | ') === '100 Days Badge 2026 | 50 Days Badge 2026 | Top SQL 50 | Introduction to Pandas' &&
  cards.lc.langs.join(' | ') === 'MySQL 56 | Python3 55 | Pandas 16 | Python 5 | JavaScript 4' && cards.lc.langBars[0] === '100%' && /298 accepted submissions out of 324 total/.test(cards.lc.sol),
  JSON.stringify({ center: cards.lc.center, dash: cards.lc.dash, vars: cards.lc.dashVars, legend: cards.lc.legend, sol: cards.lc.sol.slice(0, 50) }));
check('CodeChef card: 360 solved, two silver badges, 91-day submission chart with 57 active bars and staggered grow-in',
  cards.cc.revealed && cards.cc.big === '360 problems solved' &&
  cards.cc.badges.join(' | ') === 'Problem Solver — Silver badge for 250 problems | Daily Streak — Silver badge for a 25-day streak' &&
  cards.cc.bars === 91 && cards.cc.up && cards.cc.activeBars === 57 && cards.cc.maxTitle.includes('63 submissions') &&
  cards.cc.delays[0] < cards.cc.delays[1] && cards.cc.summary.includes('731 submissions across') && cards.cc.summary.includes('57 active days') && cards.cc.summary.includes('No contests were listed on the profile at snapshot.'),
  JSON.stringify({ big: cards.cc.big, bars: cards.cc.bars, active: cards.cc.activeBars, delays: cards.cc.delays, max: cards.cc.maxTitle }));
const liFactsOk = cards.li.facts.length === 3 &&
  cards.li.facts[0] === 'experience Data Analyst Intern · Bluestock · Jun–Aug 2026' &&
  cards.li.facts[1] === 'education B.Tech, Computer Science (AI & Data Science) · KIET · 2025–2028' &&
  cards.li.facts[2].startsWith('hands-on GenAI analytics, Java full stack, and UI/UX design with Figma');
check('LinkedIn card: real portrait, exported headline and summary quote, top skills and profile facts on an ink panel',
  cards.li.revealed && cards.li.photo.src === 'assets/img/manikanta-portrait.png' && cards.li.photo.alt === 'Manikanta Arigela' && cards.li.photo.loaded && cards.li.photo.w >= 60 &&
  cards.li.name === 'Arigela Durga Sai Manikanta' && cards.li.headline.startsWith('Aspiring Data Professional | Python & SQL Developer') && cards.li.headline.includes('Apache Airflow') &&
  cards.li.quote.includes('As a passionate B.Tech Computer Science (AI & Data Science) student at KIET') && cards.li.source.includes('exported 21 Dec 2026') &&
  cards.li.skills.join(', ') === 'Apache Airflow, Databases, Computer Simulations' && liFactsOk && /rgb\(15, 26, 46\)/.test(cards.li.bg),
  JSON.stringify({ photo: cards.li.photo, skills: cards.li.skills, facts: cards.li.facts, bg: cards.li.bg }));

/* ---------- Upstream dispatches ---------- */
section('Upstream dispatches — seven open pull requests');
const pulls = await page.evaluate(() => [...document.querySelectorAll('.dispatch .pull')].map((li) => ({
  href: li.querySelector('a.pull__link')?.getAttribute('href'),
  target: li.querySelector('a.pull__link')?.getAttribute('target'),
  rel: li.querySelector('a.pull__link')?.getAttribute('rel'),
  repo: li.querySelector('.pull__repo')?.childNodes[0]?.textContent.trim(),
  num: li.querySelector('.pull__num')?.textContent.trim(),
  title: li.querySelector('.pull__title')?.textContent.trim(),
  meta: li.querySelector('.pull__meta')?.innerText.replace(/\s+/g, ' ').trim(),
})));
const expectedPulls = [
  ['https://github.com/ckan/ckan/pull/9717', 'ckan/ckan', '#9717', 'Fix markdown_extract', '24 Dec 2026'],
  ['https://github.com/DPGAlliance/dpg-standard/pull/218', 'DPGAlliance/dpg-standard', '#218', 'criterion A4', '23 Dec 2026'],
  ['https://github.com/beckn/DEG/pull/507', 'beckn/DEG', '#507', 'MaintenanceService', '18 Dec 2026'],
  ['https://github.com/beckn/DEG/pull/504', 'beckn/DEG', '#504', 'registry and schema config', '13 Dec 2026'],
  ['https://github.com/beckn/DEG/pull/503', 'beckn/DEG', '#503', 'DeDi rotation', '13 Dec 2026'],
  ['https://github.com/beckn/schemas/pull/81', 'beckn/schemas', '#81', 'Credential/v2.0', '12 Dec 2026'],
  ['https://github.com/beckn/beckn-agents/pull/12', 'beckn/beckn-agents', '#12', 'adapters drift', '12 Dec 2026'],
];
check('dispatches: all seven upstream pull requests listed in order with real repo, number, title, date and safe new-tab link',
  pulls.length === 7 && expectedPulls.every(([href, repo, num, phrase, date], i) => pulls[i].href === href && pulls[i].repo === repo && pulls[i].num === num &&
    pulls[i].title.includes(phrase) && pulls[i].meta.includes('opened ' + date) && pulls[i].target === '_blank' && pulls[i].rel === 'noopener noreferrer'),
  JSON.stringify(pulls.map((p) => `${p.repo}${p.num} ${p.meta}`)));

/* ---------- Repository explorer ---------- */
section('Repository explorer — filters, search, empty state and reset');
await page.locator('.repos').scrollIntoViewIfNeeded();
await sleep(page, 800);
const repoState = () => page.evaluate(() => {
  const root = document.querySelector('[data-repos]');
  const items = [...root.querySelectorAll('.repo')];
  const active = document.activeElement;
  return {
    revealed: root.classList.contains('is-revealed'),
    total: items.length,
    visible: items.filter((li) => !li.hidden).length,
    visibleNames: items.filter((li) => !li.hidden).map((li) => li.querySelector('.repo-card__name a').textContent.trim()),
    categories: items.map((li) => li.dataset.category),
    filters: [...root.querySelectorAll('[data-repo-filter]')].map((b) => ({ key: b.dataset.repoFilter, pressed: b.getAttribute('aria-pressed'), label: b.innerText.replace(/\s+/g, ' ').trim() })),
    status: root.querySelector('[data-repo-status]').textContent,
    statusRole: root.querySelector('[data-repo-status]').getAttribute('role'),
    emptyHidden: root.querySelector('[data-repo-empty]').hidden,
    emptyShown: !!root.querySelector('[data-repo-empty]').getClientRects().length,
    query: root.querySelector('[data-repo-search]').value,
    focus: root.contains(active) ? (active.hasAttribute('data-repo-search') ? 'search' : active.dataset.repoFilter || active.tagName) : null,
    repoLinks: items.filter((li) => !li.hidden).every((li) => {
      const a = li.querySelector('.repo-card__name a');
      return a && a.target === '_blank' && /noopener noreferrer/.test(a.rel) && a.href.startsWith('https://github.com/ManikantaArigela/');
    }),
  };
});
let rp = await repoState();
const catCount = (cats) => cats.reduce((acc, c) => { acc[c] = (acc[c] || 0) + 1; return acc; }, {});
const initCats = catCount(rp.categories);
check('repo explorer: 25 repos revealed with counts 6 AI / 3 web / 11 practice / 5 forks and matching filter chips',
  rp.revealed && rp.total === 25 && rp.visible === 25 && initCats.ai === 6 && initCats.web === 3 && initCats.practice === 11 && initCats.fork === 5 &&
  rp.filters.map((f) => f.label).join(' | ') === 'All 25 | AI & data 6 | Web & apps 3 | Practice & foundations 11 | Working forks 5' &&
  rp.filters.map((f) => `${f.key}:${f.pressed}`).join() === 'all:true,ai:false,web:false,practice:false,fork:false' &&
  rp.status === 'Showing 25 of 25 repositories — 20 original and 5 working forks.' && rp.statusRole === 'status' && rp.emptyHidden && !rp.emptyShown && rp.repoLinks,
  JSON.stringify({ cats: initCats, filters: rp.filters.map((f) => f.label), status: rp.status }));

await page.click('[data-repo-filter="ai"]');
await sleep(page, 60);
rp = await repoState();
check('repo explorer: AI & data chip is a pressed toggle that narrows the grid to six repos and announces it',
  rp.visible === 6 && rp.visibleNames.join() === 'aws-hackthon,XFACTOR-HACKTHON-RAG,Buildathon-rozorPay,nifty100-analytics-platform,Retail-Customer-Analytics,chatbot' &&
  rp.filters.find((f) => f.key === 'ai').pressed === 'true' && rp.filters.filter((f) => f.pressed === 'true').length === 1 &&
  rp.status === 'Showing 6 of 25 repositories in AI & data.' && rp.emptyHidden,
  `${rp.visible} :: ${rp.status}`);

await page.fill('#repo-search', 'chatbot');
await sleep(page, 60);
rp = await repoState();
check('repo explorer: search composes with the active chip (chatbot in AI & data → one repo)',
  rp.visible === 1 && rp.visibleNames.join() === 'chatbot' && rp.status === 'Showing 1 of 25 repositories in AI & data matching “chatbot”.' && rp.query === 'chatbot' && rp.emptyHidden,
  `${rp.visible} :: ${rp.status}`);

await page.click('[data-repo-filter="web"]');
await sleep(page, 60);
rp = await repoState();
check('repo explorer: a filter with no search match shows the empty state with a clear-filters button and honest status',
  rp.visible === 0 && !rp.emptyHidden && rp.emptyShown && rp.status === 'No repositories match “chatbot”. Try a broader word or clear the filters.' &&
  rp.filters.find((f) => f.key === 'web').pressed === 'true',
  `visible=${rp.visible} empty=${rp.emptyShown} :: ${rp.status}`);
await page.locator('.repo-empty').screenshot({ path: path.join(OUT, 'repo-empty.png') });

await page.click('[data-repo-reset]');
await sleep(page, 80);
rp = await repoState();
check('repo explorer: clear filters resets chip, query and grid, hides the empty state and returns focus to search',
  rp.visible === 25 && rp.query === '' && rp.emptyHidden && !rp.emptyShown && rp.filters.every((f) => f.pressed === String(f.key === 'all')) &&
  rp.status === 'Showing 25 of 25 repositories — 20 original and 5 working forks.' && rp.focus === 'search',
  JSON.stringify({ visible: rp.visible, query: rp.query, focus: rp.focus, status: rp.status }));

await page.fill('#repo-search', 'MERN');
await sleep(page, 60);
rp = await repoState();
check('repo explorer: search is case-insensitive across name, language and README topics (MERN → tdl-application + note-making-app)',
  rp.visible === 2 && rp.visibleNames.join() === 'tdl-application,note-making-app' && rp.status === 'Showing 2 of 25 repositories matching “MERN”.', `${rp.visible} :: ${rp.visibleNames.join()} :: ${rp.status}`);

await page.focus('#repo-search');
await page.keyboard.press('Escape');
await sleep(page, 60);
rp = await repoState();
check('repo explorer: Escape clears the query in place and restores the full grid',
  rp.query === '' && rp.visible === 25 && rp.focus === 'search' && rp.status === 'Showing 25 of 25 repositories — 20 original and 5 working forks.', `${rp.visible} :: ${rp.focus} :: ${rp.query}`);

await page.focus('[data-repo-filter="practice"]');
await page.keyboard.press('Enter');
await sleep(page, 60);
rp = await repoState();
check('repo explorer: filter chips are keyboard operable (focus Practice, press Enter → 11 practice repos)',
  rp.visible === 11 && rp.visibleNames.length === 11 && rp.categories.length === 25 &&
  rp.filters.find((f) => f.key === 'practice').pressed === 'true' && rp.status === 'Showing 11 of 25 repositories in Practice & foundations.',
  `${rp.visible} :: ${rp.status}`);
const practiceOnly = await page.evaluate(() => [...document.querySelectorAll('.repo')].filter((li) => !li.hidden).every((li) => li.dataset.category === 'practice'));
check('repo explorer: every visible repo after the practice filter belongs to the practice category', practiceOnly);

await page.fill('#repo-search', 'no-such-repo-xyz');
await sleep(page, 60);
rp = await repoState();
check('repo explorer: an unmatched search inside a category reports zero results and explains how to recover',
  rp.visible === 0 && rp.emptyShown && rp.status === 'No repositories match “no-such-repo-xyz”. Try a broader word or clear the filters.', rp.status);
await page.click('[data-repo-reset]');
await sleep(page, 60);
rp = await repoState();
check('repo explorer: second reset returns to all 25 with every chip back to its default',
  rp.visible === 25 && rp.query === '' && rp.filters.every((f) => f.pressed === String(f.key === 'all')), `${rp.visible} :: ${rp.query}`);

/* ---------- Scroll UI, reveals, active navigation ---------- */
section('Scroll progress, active navigation, reveals and counters');
await page.evaluate(() => window.scrollTo(0, 0));
await sleep(page, 500);
const scrollTopState = await page.evaluate(() => ({
  pct: document.querySelector('[data-scroll-pct]').textContent,
  bar: document.querySelector('[data-scroll-progress]').style.transform,
  headerClass: document.querySelector('.site-header').className,
  current: [...document.querySelectorAll('.site-nav a[aria-current]')].map((a) => a.getAttribute('href')),
  navOrder: [...document.querySelectorAll('.site-nav a')].map((a) => a.getAttribute('href')),
  footOrder: [...document.querySelectorAll('.footer__nav a')].map((a) => a.getAttribute('href')),
  pctHidden: document.querySelector('[data-scroll-pct]').getAttribute('aria-hidden'),
  barWidth: Math.round(document.querySelector('[data-scroll-progress]').getBoundingClientRect().width),
}));
check('scroll UI at top: 0% pill, zero-progress bar, plain header and no aria-current link yet',
  scrollTopState.pct === '0%' && scrollTopState.bar === 'scaleX(0)' && scrollTopState.headerClass === 'site-header' && scrollTopState.current.length === 0 && scrollTopState.pctHidden === 'true',
  JSON.stringify(scrollTopState));
check('navigation order matches the page journey (Work, Toolkit, Signal, About, Contact) in header and footer',
  scrollTopState.navOrder.join() === '#work,#stack,#signal,#about,#contact' && scrollTopState.footOrder.join() === '#work,#stack,#signal,#about,#contact',
  `${scrollTopState.navOrder.join()} :: ${scrollTopState.footOrder.join()}`);

const topChrome = await page.evaluate(() => {
  const header = document.querySelector('.site-header');
  const hs = getComputedStyle(header);
  const hr = header.getBoundingClientRect();
  const deck = document.querySelector('.hero__deck');
  const ds = getComputedStyle(deck);
  const heroMeta = document.querySelector('.hero__meta').getBoundingClientRect();
  const dRect = deck.getBoundingClientRect();
  const hero = document.querySelector('.hero').getBoundingClientRect();
  return {
    headerPos: hs.position, headerTop: parseFloat(hs.top), headerRadius: hs.borderTopLeftRadius,
    headerBackdrop: hs.backdropFilter || hs.webkitBackdropFilter || '',
    headerLeft: Math.round(hr.left), headerRight: Math.round(hr.right), headerBottom: Math.round(hr.bottom), headerH: Math.round(hr.height), vw: innerWidth,
    headerBg: hs.backgroundColor,
    heroMetaTop: Math.round(heroMeta.top),
    deckDisplay: ds.display, deckHidden: deck.getAttribute('aria-hidden'), deckKids: deck.children.length,
    deckInsideHero: dRect.left >= hero.left && dRect.right <= hero.right && dRect.top >= hero.top - 1,
    deckLabels: [...deck.querySelectorAll('.hero__tile')].map((t) => t.textContent.trim()),
    deckAlt: deck.querySelector('.hero__tile--portrait img')?.getAttribute('alt'),
    tiles: [...deck.querySelectorAll('.hero__tile')].map((t) => { const r = t.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; }),
    deckOrbitAnim: getComputedStyle(deck.querySelector('.hero__orbit')).animationName,
    deckTileAnim: getComputedStyle(deck.querySelector('.hero__tile')).animationName,
    hp: deck.style.getPropertyValue('--hp'), deckM42: new DOMMatrixReadOnly(ds.transform).m42,
  };
});
check('desktop header becomes a floating frosted pill: fixed, centred, rounded, clear of the hero meta row',
  topChrome.headerPos === 'fixed' && topChrome.headerTop === 14 && /^999px$/.test(topChrome.headerRadius) && /blur/.test(topChrome.headerBackdrop) &&
  topChrome.headerH <= 72 && Math.abs(topChrome.headerLeft - (topChrome.vw - topChrome.headerRight)) <= 2 && topChrome.headerLeft >= 10 &&
  topChrome.heroMetaTop - topChrome.headerBottom >= 16,
  JSON.stringify({ pos: topChrome.headerPos, radius: topChrome.headerRadius, backdrop: topChrome.headerBackdrop, left: topChrome.headerLeft, right: topChrome.headerRight, vw: topChrome.vw, headerH: topChrome.headerH, metaTop: topChrome.heroMetaTop, bottom: topChrome.headerBottom }));
check('hero deck: seven decorative floating pieces orbit the headline, clear of the copy, with parallax starting at zero',
  topChrome.deckDisplay === 'block' && topChrome.deckHidden === 'true' && topChrome.deckKids === 7 && topChrome.deckInsideHero && topChrome.deckAlt === '' &&
  topChrome.tiles.length === 5 && topChrome.tiles.every((t) => t.w >= 56 && t.h >= 50) && topChrome.deckLabels[0] === 'SQL' && topChrome.deckLabels[4] === 'RAG' &&
  topChrome.deckOrbitAnim === 'hero-orbit-spin' && topChrome.deckTileAnim === 'hero-tile-float' &&
  topChrome.hp === '0.000' && Math.abs(topChrome.deckM42) < 0.01,
  JSON.stringify({ display: topChrome.deckDisplay, kids: topChrome.deckKids, tiles: topChrome.tiles, hp: topChrome.hp, m42: topChrome.deckM42, labels: topChrome.deckLabels }));

const scrollSections = await page.evaluate(() => Object.fromEntries(['work', 'stack', 'signal', 'about', 'contact'].map((id) => [id, document.getElementById(id).getBoundingClientRect().top + window.scrollY])));
const scrollProbe = async (id) => {
  await page.evaluate((y) => window.scrollTo(0, y), scrollSections[id]);
  await sleep(page, 260);
  return page.evaluate(() => ({
    current: [...document.querySelectorAll('.site-nav a[aria-current]')].map((a) => a.getAttribute('href')),
    headerClass: document.querySelector('.site-header').className,
    pct: document.querySelector('[data-scroll-pct]').textContent,
    pctNum: parseInt(document.querySelector('[data-scroll-pct]').textContent, 10),
    bar: document.querySelector('[data-scroll-progress]').style.transform,
    y: Math.round(window.scrollY),
  }));
};
const navLog = [];
let navOk = true;
for (const [id, expected] of [['signal', '#signal'], ['stack', '#stack'], ['about', '#about']]) {
  const st = await scrollProbe(id);
  const good = st.current.join() === expected && /is-scrolled/.test(st.headerClass);
  navOk = navOk && good;
  navLog.push(`${id}→${st.current.join()} pct=${st.pct} bar=${st.bar}`);
}
const atSignal = await scrollProbe('signal');
check('scrolling updates the scroll pill, progress bar and header shadow, and aria-current follows the section in view',
  navOk && atSignal.pct.endsWith('%') && atSignal.pctNum > 30 && /^scaleX\(0\.\d+\)$/.test(atSignal.bar) && atSignal.headerClass === 'site-header is-scrolled',
  navLog.join(' | ') + ` :: y=${atSignal.y}`);
await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
await sleep(page, 300);
const atBottom = await page.evaluate(() => ({
  pct: document.querySelector('[data-scroll-pct]').textContent,
  bar: document.querySelector('[data-scroll-progress]').style.transform,
  current: [...document.querySelectorAll('.site-nav a[aria-current]')].map((a) => a.getAttribute('href')),
  unrevealed: [...document.querySelectorAll('[data-reveal]:not(.is-revealed)')].length,
  revealTotal: document.querySelectorAll('[data-reveal]').length,
  counters: [...document.querySelectorAll('[data-count-to]')].map((el) => el.dataset.countTo === el.textContent.trim()),
}));
check('bottom of page: pill reads 100%, bar completes, Contact is current, and every reveal element has appeared',
  atBottom.pct === '100%' && atBottom.bar === 'scaleX(1)' && atBottom.current.join() === '#contact' && atBottom.unrevealed === 0 && atBottom.revealTotal === 19,
  JSON.stringify(atBottom));
check('all five animated counters land on their real snapshot values after being revealed',
  atBottom.counters.length === 5 && atBottom.counters.every(Boolean), JSON.stringify(atBottom.counters));

const finale = await page.evaluate(() => {
  const contact = document.querySelector('#contact');
  const cs = getComputedStyle(contact);
  const pill = document.querySelector('.contact__pill');
  const ps = getComputedStyle(pill);
  const orbit = document.querySelector('.contact__orbit');
  const os = getComputedStyle(orbit);
  const form = document.getElementById('contact-form');
  const fs = getComputedStyle(form);
  const h2 = document.getElementById('contact-title');
  const deck = document.querySelector('.hero__deck');
  const ds = getComputedStyle(deck);
  const ring = orbit.getBoundingClientRect();
  const cr = contact.getBoundingClientRect();
  return {
    bg: cs.backgroundColor, bgImage: cs.backgroundImage, overflow: cs.overflowX,
    h2Text: h2.innerText.replace(/\s+/g, ' ').trim(), h2Ends: h2.innerText.trim().endsWith('useful.'),
    pillText: pill.textContent.trim(), pillBg: ps.backgroundColor, pillColor: ps.color, pillAnim: ps.animationName, pillDisplay: ps.display,
    orbitHidden: orbit.getAttribute('aria-hidden'), orbitPos: os.position, orbitDisplay: os.display,
    orbitSpans: [...orbit.children].map((s) => ({ anim: getComputedStyle(s).animationName, iter: getComputedStyle(s).animationIterationCount })),
    orbitOverlapsContact: ring.top < cr.bottom && ring.bottom > cr.top && ring.right > cr.left,
    formShadow: fs.boxShadow, formBg: fs.backgroundColor,
    deckHp: deck.style.getPropertyValue('--hp'), deckM42: new DOMMatrixReadOnly(ds.transform).m42,
  };
});
check('contact finale: deep navy night grid with the amber "useful." tile inline in the heading',
  finale.bg === 'rgb(7, 12, 27)' && /radial-gradient/.test(finale.bgImage) && /linear-gradient/.test(finale.bgImage) && finale.overflow !== 'visible' &&
  finale.h2Text === 'Let’s turn your data into something useful.' && finale.h2Ends &&
  finale.pillText === 'useful.' && finale.pillBg === 'rgb(240, 190, 79)' && finale.pillColor === 'rgb(15, 26, 46)' && finale.pillAnim === 'contact-pill' && finale.pillDisplay !== 'none',
  JSON.stringify({ bg: finale.bg, h2: finale.h2Text, pill: [finale.pillText, finale.pillBg, finale.pillColor, finale.pillAnim] }));
check('contact finale: three decorative orbit rings spin behind the form card, which keeps its sapphire offset shadow',
  finale.orbitHidden === 'true' && finale.orbitPos === 'absolute' && finale.orbitDisplay !== 'none' && finale.orbitOverlapsContact &&
  finale.orbitSpans.map((s) => s.anim).join() === 'contact-spin,contact-spin-rev,contact-spin' && finale.orbitSpans.every((s) => s.iter === 'infinite') &&
  finale.formBg === 'rgb(251, 249, 244)' && /rgb\(31, 63, 196\) 10px 10px 0px 0px/.test(finale.formShadow),
  JSON.stringify({ orbit: finale.orbitSpans, shadow: finale.formShadow }));
check('hero deck parallax: at the bottom of the page the deck has drifted up by its full 34px',
  finale.deckHp === '1.000' && Math.abs(finale.deckM42 + 34) <= 1.5,
  JSON.stringify({ hp: finale.deckHp, m42: finale.deckM42 }));

/* ---------- Contact form ---------- */
section('Contact form — validation, mailto handoff and honesty');
const formMeta = await page.evaluate(() => {
  const form = document.getElementById('contact-form');
  return {
    novalidate: form.hasAttribute('novalidate'),
    required: [...form.querySelectorAll('[required]')].map((el) => el.id),
    method: (form.getAttribute('method') || 'get').toLowerCase(),
    action: form.getAttribute('action'),
    statusRole: document.getElementById('form-status').getAttribute('role'),
    summaryRole: document.getElementById('form-summary').getAttribute('role'),
    summaryTabindex: document.getElementById('form-summary').getAttribute('tabindex'),
    described: ['cf-name', 'cf-email', 'cf-message'].map((id) => document.getElementById(id).getAttribute('aria-describedby')),
  };
});
check('form: client-side only (no action, novalidate), required fields and described errors',
  formMeta.novalidate && formMeta.required.join() === 'cf-name,cf-email,cf-message' && !formMeta.action && formMeta.statusRole === 'status' && formMeta.summaryRole === 'alert' && formMeta.summaryTabindex === '-1' &&
  formMeta.described.join('|') === 'cf-name-error|cf-email-error|cf-message-hint cf-message-error',
  JSON.stringify(formMeta));

const fieldState = () => page.evaluate(() => {
  const read = (id) => {
    const input = document.getElementById(id);
    const error = document.getElementById(id + '-error');
    return {
      value: input.value,
      invalid: input.getAttribute('aria-invalid'),
      errorText: error.textContent,
      errorHidden: error.hidden,
      errorShown: !!error.getClientRects().length,
    };
  };
  const summary = document.getElementById('form-summary');
  const status = document.getElementById('form-status');
  return {
    name: read('cf-name'),
    email: read('cf-email'),
    message: read('cf-message'),
    summaryHidden: summary.hidden,
    summaryShown: !!summary.getClientRects().length,
    summaryFocused: document.activeElement === summary,
    summaryLinks: [...summary.querySelectorAll('a')].map((a) => ({ text: a.textContent, href: a.getAttribute('href'), height: Math.round(a.getBoundingClientRect().height) })),
    statusHidden: status.hidden,
    statusShown: !!status.getClientRects().length,
    status: status.textContent,
    mailContact: document.getElementById('contact-form').getAttribute('action'),
  };
});

await page.click('#contact-form button[type="submit"]');
await sleep(page, 120);
let fs = await fieldState();
check('form: empty submit shows focused error summary listing all three fields',
  !fs.summaryHidden && fs.summaryShown && fs.summaryFocused && fs.summaryLinks.length === 3 &&
  fs.summaryLinks.map((l) => l.href).join() === '#cf-name,#cf-email,#cf-message' &&
  fs.summaryLinks.map((l) => l.text).join(' | ') === 'Enter your name. | Enter your email address. | Write a short message.',
  fs.summaryLinks.map((l) => l.text).join(' | '));
check('form: empty submit marks fields invalid, shows inline errors and keeps honest status hidden',
  [fs.name, fs.email, fs.message].every((f) => f.invalid === 'true' && f.errorText && !f.errorHidden && f.errorShown) && fs.statusHidden && !fs.statusShown,
  `${fs.name.errorText} / ${fs.email.errorText} / ${fs.message.errorText}`);
check('form: error-summary links meet the 44px touch target', fs.summaryLinks.every((l) => l.height >= 44), fs.summaryLinks.map((l) => l.height).join(','));
await page.locator('#contact-form').screenshot({ path: path.join(OUT, 'form-errors.png') });

await page.click('#form-summary-list a[href="#cf-name"]');
let activeAfterSummary = await page.evaluate(() => ({ id: document.activeElement.id, hash: location.hash }));
check('form: summary link moves focus to its field without changing the hash', activeAfterSummary.id === 'cf-name' && activeAfterSummary.hash === '', JSON.stringify(activeAfterSummary));

await page.fill('#cf-name', 'Ada Lovelace');
await sleep(page, 50);
fs = await fieldState();
check('form: fixing the name clears its error and prunes the summary to two items',
  fs.name.invalid === null && fs.name.errorText === '' && fs.name.errorHidden && fs.summaryLinks.length === 2 && !fs.summaryHidden && fs.name.value === 'Ada Lovelace',
  JSON.stringify({ invalid: fs.name.invalid, links: fs.summaryLinks.map((l) => l.text) }));

await page.fill('#cf-email', 'ada@');
await page.fill('#cf-message', 'Hello & <welcome>\nLine two');
await page.click('#contact-form button[type="submit"]');
await sleep(page, 120);
fs = await fieldState();
check('form: invalid email alone is rejected — one summary item, summary focused, values preserved',
  fs.email.invalid === 'true' && /email address like name@example\.com/.test(fs.email.errorText) && !fs.email.errorHidden &&
  fs.summaryFocused && fs.summaryLinks.length === 1 && fs.summaryLinks[0].href === '#cf-email' &&
  fs.name.invalid === null && fs.message.invalid === null && fs.name.value === 'Ada Lovelace' && fs.email.value === 'ada@' && fs.message.value === 'Hello & <welcome>\nLine two' && fs.statusHidden,
  `${fs.email.errorText} | links=${fs.summaryLinks.length} | focused=${fs.summaryFocused}`);

await page.click('#form-summary-list a[href="#cf-email"]');
activeAfterSummary = await page.evaluate(() => ({ id: document.activeElement.id, hash: location.hash }));
check('form: clicking the remaining summary link focuses the email field', activeAfterSummary.id === 'cf-email' && activeAfterSummary.hash === '', JSON.stringify(activeAfterSummary));

await page.fill('#cf-email', 'ada@example.no');
await sleep(page, 50);
fs = await fieldState();
check('form: valid email clears the last error and hides the summary before submit',
  fs.email.invalid === null && fs.email.errorText === '' && fs.email.errorHidden && fs.summaryHidden && fs.summaryLinks.length === 0 && !fs.summaryShown,
  JSON.stringify({ invalid: fs.email.invalid, summaryHidden: fs.summaryHidden }));

const postsBefore = networkRequests.filter((r) => r.method !== 'GET').length;
const mailtoPromise = page.waitForEvent('request', { predicate: (r) => r.url().startsWith('mailto:'), timeout: 3000 }).catch(() => null);
await page.click('#contact-form button[type="submit"]');
const mailtoReq = await mailtoPromise;
await sleep(page, 350);
fs = await fieldState();
const postsAfter = networkRequests.filter((r) => r.method !== 'GET').length;

let mail = null;
if (mailtoReq) {
  const parsed = new globalThis.URL(mailtoReq.url());
  mail = { to: decodeURIComponent(parsed.pathname), subject: parsed.searchParams.get('subject'), body: parsed.searchParams.get('body') };
}
check('form: valid submit requests a mailto draft addressed to Manikanta',
  !!mail && mail.to === 'arigelamanikanta2005@gmail.com' && mail.subject.includes('Ada Lovelace') && mail.body.includes('Hello & <welcome>') &&
  mail.body.includes('Line two') && mail.body.includes('ada@example.no') && mail.body.includes('Ada Lovelace'),
  mail ? `${mail.to} :: ${mail.subject} :: body ${mail.body.length} chars` : 'no mailto request observed');
check('form: valid submit shows honest "nothing sent" status, clears errors and never navigates or POSTs',
  !fs.statusHidden && fs.statusShown && fs.status.startsWith('Your email app should now be open') && fs.status.includes('Nothing was sent from this page.') && fs.status.includes('arigelamanikanta2005@gmail.com') &&
  fs.summaryHidden && fs.name.invalid === null && fs.email.invalid === null && fs.message.invalid === null && fs.name.errorHidden && fs.email.errorHidden && fs.message.errorHidden &&
  postsBefore === 0 && postsAfter === 0,
  `${fs.status} | posts=${postsAfter}`);
check('form: draft values remain in the fields after handoff',
  fs.name.value === 'Ada Lovelace' && fs.email.value === 'ada@example.no' && fs.message.value === 'Hello & <welcome>\nLine two');
await page.locator('#contact-form').screenshot({ path: path.join(OUT, 'form-valid.png') });

/* ---------- Skip link, in-page navigation ---------- */
section('Skip link and in-page navigation');
await page.goto(URL, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.keyboard.press('Tab');
await sleep(page, 260);
const skip = await page.evaluate(() => {
  const el = document.querySelector('.skip-link');
  const rect = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  return {
    focused: document.activeElement === el,
    top: Math.round(rect.top), left: Math.round(rect.left), height: Math.round(rect.height), width: Math.round(rect.width),
    outlineStyle: cs.outlineStyle, outlineWidth: cs.outlineWidth, outlineColor: cs.outlineColor, text: el.textContent.trim(),
  };
});
check('skip link is the first tab stop and slides into view with a visible focus ring',
  skip.focused && skip.top >= 0 && skip.height >= 44 && skip.outlineStyle === 'solid' && skip.outlineWidth === '3px',
  JSON.stringify(skip));
await page.screenshot({ path: path.join(OUT, 'skip-link.png') });
await page.keyboard.press('Enter');
await sleep(page, 350);
const afterSkip = await page.evaluate(() => ({
  hash: location.hash,
  activeTag: document.activeElement.tagName,
  activeId: document.activeElement.id,
  onMain: document.activeElement === document.getElementById('main'),
  mainTabindex: document.getElementById('main').getAttribute('tabindex'),
}));
check('skip link activates main and lands keyboard focus on it', afterSkip.hash === '#main' && afterSkip.onMain && afterSkip.activeId === 'main', JSON.stringify(afterSkip));
await page.keyboard.press('Tab');
const afterSkipTab = await page.evaluate(() => ({
  tag: document.activeElement.tagName,
  inMain: document.getElementById('main').contains(document.activeElement),
  text: document.activeElement.textContent.trim().slice(0, 32),
}));
check('next Tab after skip lands on the first link inside main', afterSkipTab.tag === 'A' && afterSkipTab.inMain && afterSkipTab.text === 'See the work', JSON.stringify(afterSkipTab));

await page.evaluate(() => window.scrollTo(0, 0));
await page.click('.site-nav a[href="#work"]');
await page.waitForFunction(() => {
  const top = document.querySelector('#work').getBoundingClientRect().top;
  return Math.abs(top - 88) <= 3;
}, null, { timeout: 4000 }).catch(() => {});
await sleep(page, 120);
const anchorPos = await page.evaluate(() => {
  const section = document.getElementById('work');
  const header = document.querySelector('.site-header').getBoundingClientRect();
  return {
    hash: location.hash,
    sectionTop: Math.round(section.getBoundingClientRect().top),
    headerBottom: Math.round(header.bottom),
    headingTop: Math.round(document.getElementById('work-title').getBoundingClientRect().top),
    scrollY: Math.round(scrollY),
  };
});
check('in-page nav jump to #work clears the sticky header',
  anchorPos.hash === '#work' && anchorPos.sectionTop >= anchorPos.headerBottom && anchorPos.sectionTop - anchorPos.headerBottom <= 40 && anchorPos.scrollY > 100,
  JSON.stringify(anchorPos));

const realConsoleErrors = consoleErrors.filter((text) => !/mailto|ERR_ABORTED/i.test(text));
check('no console errors or uncaught exceptions during the full desktop journey', realConsoleErrors.length === 0, realConsoleErrors.join(' | '));
check('no failed network requests (fonts and local assets load cleanly)', failedRequests.length === 0, failedRequests.join(' | '));
await page.screenshot({ path: path.join(OUT, 'desktop-1440-full.png'), fullPage: true });

/* ---------- Touch targets ---------- */
section('Touch targets');
async function targetAudit(width, height, errors = false) {
  const c = await browser.newContext({ viewport: { width, height } });
  const p = await c.newPage();
  await p.goto(URL, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  if (errors) {
    await p.click('#contact-form button[type="submit"]');
    await p.waitForTimeout(120);
  }
  const small = await p.evaluate(() => {
    const selector = 'a[href], button, input, select, textarea, [tabindex="0"], [role="tab"], summary';
    const out = [];
    for (const el of document.querySelectorAll(selector)) {
      if (el.classList.contains('skip-link')) continue;
      if (el.closest('[hidden]')) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) continue;
      if (rect.height < 43.5 || rect.width < 43.5) {
        out.push(`${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}.${String(el.className).split(' ')[0]} ${Math.round(rect.width)}x${Math.round(rect.height)} "${el.textContent.trim().slice(0, 24)}"`);
      }
    }
    return out;
  });
  await c.close();
  return small;
}
for (const [w, h, errors, label] of [[1440, 900, false, '1440 default'], [768, 1024, false, '768 default'], [390, 844, false, '390 default'], [320, 700, true, '320 with error summary open']]) {
  const small = await targetAudit(w, h, errors);
  check(`interactive targets ≥ 44px at ${label}`, small.length === 0, small.join(' ; '));
}

/* ---------- Horizontal overflow across 20 widths ---------- */
section('Responsive overflow audit');
const widths = [320, 340, 360, 375, 390, 414, 480, 560, 600, 640, 700, 720, 768, 820, 900, 960, 1024, 1180, 1280, 1440, 1920];
const overflow = [];
const h1Problems = [];
for (const w of widths) {
  await page.setViewportSize({ width: w, height: 900 });
  await sleep(page, 90);
  const m = await page.evaluate(() => {
    const h1 = document.querySelector('.hero__title');
    const headerInner = document.querySelector('.header__inner');
    return {
      sw: document.documentElement.scrollWidth,
      bsw: document.body.scrollWidth,
      iw: innerWidth,
      h1Scroll: h1.scrollWidth,
      h1Client: h1.clientWidth,
      h1Right: Math.round(h1.getBoundingClientRect().right),
      headerScroll: headerInner.scrollWidth,
      headerClient: headerInner.clientWidth,
    };
  });
  if (m.sw > m.iw || m.bsw > m.iw) overflow.push(`${w}: doc ${m.sw}/body ${m.bsw} > viewport ${m.iw}`);
  if (m.h1Scroll > m.h1Client + 1 || m.h1Right > m.iw + 1) h1Problems.push(`${w}: h1 scroll ${m.h1Scroll} client ${m.h1Client} right ${m.h1Right}`);
}
check(`no horizontal page overflow at ${widths.length} widths from 320 to 1920`, overflow.length === 0, overflow.join(' ; '));
check('hero headline never clips or spills at any audited width', h1Problems.length === 0, h1Problems.join(' ; '));

/* =====================================================================
   MOBILE — compact layout, fonts, motion defaults, form flow
   ===================================================================== */
section('Mobile 390 — layout & interaction sanity');
const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
const mpage = await mctx.newPage();
const mobileErrors = [];
mpage.on('console', (msg) => { if (msg.type() === 'error') mobileErrors.push(msg.text()); });
mpage.on('pageerror', (err) => mobileErrors.push('PAGEERROR ' + err.message));
await mpage.goto(URL, { waitUntil: 'networkidle' });
await mpage.evaluate(() => document.fonts.ready);
await sleep(mpage, 250);
const mobileLayout = await mpage.evaluate(() => {
  const nav = document.querySelector('.site-nav');
  const h1 = document.querySelector('.hero__title');
  const header = document.querySelector('.site-header').getBoundingClientRect();
  const brand = document.querySelector('.brand').getBoundingClientRect();
  const cta = document.querySelector('.btn--header').getBoundingClientRect();
  const sheets = [...document.querySelectorAll('.sheet')];
  return {
    overflow: document.documentElement.scrollWidth > innerWidth,
    viewportMeta: document.querySelector('meta[name="viewport"]')?.getAttribute('content'),
    navHidden: getComputedStyle(nav).display === 'none',
    h1Size: parseFloat(getComputedStyle(h1).fontSize),
    h1Lines: h1.querySelectorAll('.line').length,
    headerFits: brand.left >= 0 && cta.right <= innerWidth && brand.right < cta.left,
    ctaHeight: Math.round(cta.height),
    headerHeight: Math.round(header.height),
    footerNavVisible: document.querySelector('.footer__nav').getClientRects().length > 0,
    scrollPctHidden: getComputedStyle(document.querySelector('[data-scroll-pct]')).display === 'none',
    kTileMin: Math.min(...[...document.querySelectorAll('.k-tile')].map((t) => Math.round(t.getBoundingClientRect().height))),
    sheetPositions: [...new Set(sheets.map((s) => getComputedStyle(s).position))].join(','),
    sheetGap: parseFloat(getComputedStyle(document.querySelector('.sheets')).rowGap),
    sheetAfter: getComputedStyle(sheets[0], '::after').display,
    ghostTickerWidth: Math.round(document.querySelector('.ticker--ghost').getBoundingClientRect().width),
  };
});
check('mobile 390: no overflow, sticky header fits, single H1 lines scale down and footer nav persists',
  !mobileLayout.overflow && mobileLayout.navHidden && mobileLayout.headerFits && mobileLayout.footerNavVisible && mobileLayout.h1Lines === 3 && mobileLayout.h1Size < 60 && mobileLayout.ctaHeight >= 44,
  JSON.stringify(mobileLayout));
check('mobile 390: scroll pill hides, kinetic tiles stay ≥ 56px, and field sheets unstack into normal flow',
  mobileLayout.scrollPctHidden && mobileLayout.kTileMin >= 56 && mobileLayout.sheetPositions === 'relative' && mobileLayout.sheetGap === 0 && mobileLayout.sheetAfter === 'none',
  JSON.stringify({ pill: mobileLayout.scrollPctHidden, tile: mobileLayout.kTileMin, sheets: mobileLayout.sheetPositions, gap: mobileLayout.sheetGap }));
await mpage.locator('.sheets').scrollIntoViewIfNeeded();
await sleep(mpage, 250);
const mobileSheets = await mpage.evaluate(() => [...document.querySelectorAll('.sheet')].map((s) => ({
  p: s.style.getPropertyValue('--p') || '',
  transform: getComputedStyle(s).transform,
  left: Math.round(s.getBoundingClientRect().left),
  right: Math.round(s.getBoundingClientRect().right),
})));
check('mobile 390: scrolling the sheets sets no scroll-driven dimming and every sheet stays inside the viewport',
  mobileSheets.every((s) => (s.p === '' || s.p === '0') && s.left >= 0 && s.right <= 390 && s.transform !== 'none'),
  JSON.stringify(mobileSheets));
check('mobile 390: viewport meta allows zoom (no maximum-scale / user-scalable=no)', !/maximum-scale|user-scalable\s*=\s*no/i.test(mobileLayout.viewportMeta || ''), mobileLayout.viewportMeta);

await mpage.evaluate(() => { const w = document.querySelector('.reel__window'); window.scrollTo({ top: w.getBoundingClientRect().top + scrollY - 90, behavior: 'instant' }); });
await sleep(mpage, 900);
const mobileReel = await mpage.evaluate(() => {
  const win = document.querySelector('.reel__window');
  const wr = win.getBoundingClientRect();
  const ws = getComputedStyle(win);
  const hs = getComputedStyle(document.querySelector('.site-header'));
  const posters = [...win.querySelectorAll('a.poster')].filter((p) => { const r = p.getBoundingClientRect(); return r.right > 0 && r.left < innerWidth; });
  return {
    headerPos: hs.position, headerRadius: hs.borderTopLeftRadius,
    deckDisplay: getComputedStyle(document.querySelector('.hero__deck')).display,
    winOverflow: ws.overflowX, winLeft: Math.round(wr.left), winRight: Math.round(wr.right),
    laneA: getComputedStyle(document.querySelector('.reel__lane--a .reel__lane-track')).animationName,
    laneB: getComputedStyle(document.querySelector('.reel__lane--b .reel__lane-track')).animationName,
    posterW: Math.round(Math.min(...posters.map((p) => p.getBoundingClientRect().width))),
    posterH: Math.round(Math.min(...posters.map((p) => p.getBoundingClientRect().height))),
    footHeights: [...document.querySelectorAll('.reel__foot-links a')].map((a) => Math.round(a.getBoundingClientRect().height)),
    overflow: document.documentElement.scrollWidth > innerWidth,
  };
});
check('mobile 390: sticky header returns, hero deck hides, and the reel keeps both lanes moving inside a clipped window with 44px footer links',
  mobileReel.headerPos === 'sticky' && mobileReel.headerRadius === '0px' && mobileReel.deckDisplay === 'none' &&
  mobileReel.winOverflow === 'hidden' && mobileReel.winLeft >= 0 && mobileReel.winRight <= 390 &&
  mobileReel.laneA === 'reel-lane' && mobileReel.laneB === 'reel-lane' && mobileReel.posterW >= 230 && mobileReel.posterH >= 300 &&
  mobileReel.footHeights.length === 2 && mobileReel.footHeights.every((h) => h >= 44) && !mobileReel.overflow && mobileErrors.length === 0,
  JSON.stringify(mobileReel));

await mpage.evaluate(() => { const s = document.querySelector('.vault__steps'); window.scrollTo({ top: s.getBoundingClientRect().top + scrollY - 80, behavior: 'instant' }); });
await sleep(mpage, 1400);
const mobileVault = await mpage.evaluate(() => {
  const steps = document.querySelector('.vault__steps');
  const visual = document.querySelector('.vault__visual').getBoundingClientRect();
  return {
    columns: getComputedStyle(steps).gridTemplateColumns.split(' ').length,
    stepsRevealed: [...document.querySelectorAll('.vault-step')].every((s) => s.classList.contains('is-revealed')),
    visualW: Math.round(visual.width), visualL: Math.round(visual.left), visualR: Math.round(visual.right),
    chips: [...document.querySelectorAll('.vault__chip')].map((c) => getComputedStyle(c).display),
    ringAnims: [...document.querySelectorAll('.vault__ring svg')].map((s) => getComputedStyle(s).animationName).join(','),
    buttonHeights: [...document.querySelectorAll('.vault__foot-links a')].map((a) => Math.round(a.getBoundingClientRect().height)),
    stepBoxes: [...document.querySelectorAll('.vault-step')].map((s) => { const r = s.getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right) }; }),
    overflow: document.documentElement.scrollWidth > innerWidth,
  };
});
check('mobile 390: vault drops to a single column, hides the floating chips, keeps the rings spinning and all controls inside the viewport',
  mobileVault.columns === 1 && mobileVault.stepsRevealed && mobileVault.visualW >= 300 && mobileVault.visualW <= 390 && mobileVault.visualL >= 0 && mobileVault.visualR <= 390 &&
  mobileVault.chips.every((d) => d === 'none') && mobileVault.ringAnims === 'vault-spin,vault-spin-rev,vault-spin' &&
  mobileVault.buttonHeights.length === 2 && mobileVault.buttonHeights.every((h) => h >= 44) &&
  mobileVault.stepBoxes.every((b) => b.l >= 0 && b.r <= 390) && !mobileVault.overflow && mobileErrors.length === 0,
  JSON.stringify(mobileVault));

await mpage.locator('#gesture').scrollIntoViewIfNeeded();
await mpage.locator('.gesture-btn[data-gesture="peace"]').click();
await sleep(mpage, 80);
const mobileGesture = await mpage.evaluate(() => ({
  pressed: [...document.querySelectorAll('.gesture-btn')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.gesture),
  readout: document.querySelector('.gesture-readout').textContent.replace(/\s+/g, ' ').trim(),
  stage: document.querySelector('[data-gesture-stage]').dataset.mode,
  stageBox: (() => { const r = document.querySelector('[data-gesture-stage]').getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), left: Math.round(r.left) }; })(),
  vizShown: getComputedStyle(document.querySelector('.viz--peace')).display,
}));
check('mobile 390: gesture control works by tap and keeps the stage inside the viewport',
  mobileGesture.pressed.join() === 'peace' && mobileGesture.stage === 'peace' && mobileGesture.readout === 'Peace sign → draw on the canvas' && mobileGesture.vizShown === 'block' &&
  mobileGesture.stageBox.left >= 0 && mobileGesture.stageBox.right <= 390 && mobileGesture.stageBox.h >= 220,
  JSON.stringify(mobileGesture));

await mpage.locator('#contact').scrollIntoViewIfNeeded();
await mpage.click('#contact-form button[type="submit"]');
await sleep(mpage, 100);
const mobileErrorsState = await mpage.evaluate(() => {
  const sum = document.getElementById('form-summary');
  const r = sum.getBoundingClientRect();
  return {
    summaryFocused: document.activeElement === sum,
    summaryInViewport: r.left >= 0 && r.right <= innerWidth,
    links: [...sum.querySelectorAll('a')].map((a) => ({ h: Math.round(a.getBoundingClientRect().height), w: Math.round(a.getBoundingClientRect().width) })),
    overflow: document.documentElement.scrollWidth > innerWidth,
  };
});
check('mobile 390: invalid submit keeps summary, error links and page within the viewport',
  mobileErrorsState.summaryFocused && mobileErrorsState.summaryInViewport && mobileErrorsState.links.length === 3 && mobileErrorsState.links.every((l) => l.h >= 44 && l.w >= 44) && !mobileErrorsState.overflow,
  JSON.stringify(mobileErrorsState));
await mpage.screenshot({ path: path.join(OUT, 'mobile-390-full.png'), fullPage: true });
check('mobile 390: no console errors', mobileErrors.length === 0, mobileErrors.join(' | '));
await mctx.close();

/* =====================================================================
   REDUCED MOTION
   ===================================================================== */
section('Reduced motion');
const rmctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
const rmpage = await rmctx.newPage();
const rmErrors = [];
rmpage.on('console', (msg) => { if (msg.type() === 'error') rmErrors.push(msg.text()); });
rmpage.on('pageerror', (err) => rmErrors.push('PAGEERROR ' + err.message));
await rmpage.goto(URL, { waitUntil: 'networkidle' });
await rmpage.evaluate(() => document.fonts.ready);
await sleep(rmpage, 200);

const rmBase = await rmpage.evaluate(() => ({
  scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
  bodyScrollBehavior: getComputedStyle(document.body).scrollBehavior,
}));
check('reduced motion: smooth scrolling is disabled', rmBase.scrollBehavior === 'auto' && rmBase.bodyScrollBehavior === 'auto', JSON.stringify(rmBase));

const rmStatic = await rmpage.evaluate(() => {
  const anim = (sel) => {
    const cs = getComputedStyle(document.querySelector(sel));
    return { name: cs.animationName, duration: parseFloat(cs.animationDuration), iterations: cs.animationIterationCount };
  };
  const up = (el) => ['none', 'matrix(1, 0, 0, 1, 0, 0)'].includes(getComputedStyle(el).transform);
  const tile = document.querySelector('.k-tile');
  const tileRect = tile.getBoundingClientRect();
  const sheet = document.querySelector('.sheet');
  return {
    revealTotal: document.querySelectorAll('[data-reveal]').length,
    unrevealed: document.querySelectorAll('[data-reveal]:not(.is-revealed)').length,
    stageRevealed: document.querySelector('.kinetic__stage').classList.contains('is-revealed'),
    counters: [...document.querySelectorAll('[data-count-to]')].map((el) => el.dataset.countTo === el.textContent.trim()),
    counterCount: document.querySelectorAll('[data-count-to]').length,
    tile: { opacity: getComputedStyle(tile).opacity, w: Math.round(tileRect.width), h: Math.round(tileRect.height), transition: getComputedStyle(tile).transitionDuration },
    ticker: anim('.kinetic .ticker__track'),
    ghostTicker: anim('.frames .ticker__track'),
    tileBob: anim('.k-tile__in'),
    glow: anim('.kinetic__glow'),
    sheetPositions: [...new Set([...document.querySelectorAll('.sheet')].map((s) => getComputedStyle(s).position))].join(','),
    sheetsTransform: [...new Set([...document.querySelectorAll('.sheet')].map((s) => getComputedStyle(s).transform))].join(','),
    sheetProgress: [...document.querySelectorAll('.sheet')].map((s) => s.style.getPropertyValue('--p')).join(','),
    sheetAfter: getComputedStyle(sheet, '::after').display,
    ringDash: getComputedStyle(document.querySelector('.lc-ring__seg--easy')).strokeDasharray,
    ringVars: document.querySelector('.lc-ring__seg--easy').style.getPropertyValue('--dash'),
    ccUp: [...document.querySelectorAll('.cc-bars > span')].every(up),
    ghUp: [...document.querySelectorAll('.gh-month__bar')].every(up),
  };
});
check('reduced motion: every reveal is visible at load with counters already at their final values',
  rmStatic.revealTotal === 19 && rmStatic.unrevealed === 0 && rmStatic.stageRevealed && rmStatic.counterCount === 5 && rmStatic.counters.every(Boolean) &&
  rmStatic.tile.opacity === '1' && rmStatic.tile.w >= 56 && rmStatic.tile.h >= 56,
  JSON.stringify({ reveals: rmStatic.revealTotal, unrevealed: rmStatic.unrevealed, counters: rmStatic.counters, tile: rmStatic.tile }));
const rmInstant = (a, name) => a.name === name && a.duration <= 0.001 && a.iterations === '1';
check('reduced motion: marquee, tile bob and glow animations collapse to a single instant frame',
  rmInstant(rmStatic.ticker, 'ticker-scroll') && rmInstant(rmStatic.ghostTicker, 'ticker-scroll') && rmInstant(rmStatic.tileBob, 'tile-bob') && rmInstant(rmStatic.glow, 'glow-drift') &&
  parseFloat(rmStatic.tile.transition) <= 0.001,
  JSON.stringify({ ticker: rmStatic.ticker, ghost: rmStatic.ghostTicker, bob: rmStatic.tileBob, glow: rmStatic.glow, transition: rmStatic.tile.transition }));
check('reduced motion: sheets unstack statically (relative, no rotation, no dim layer) and charts are already drawn',
  rmStatic.sheetPositions === 'relative' && rmStatic.sheetsTransform === 'none' && rmStatic.sheetProgress.split(',').every((v) => v === '' || v === '0') && rmStatic.sheetAfter === 'none' &&
  rmStatic.ccUp && rmStatic.ghUp && rmStatic.ringDash.startsWith(parseFloat(rmStatic.ringVars).toFixed(2)),
  JSON.stringify({ pos: rmStatic.sheetPositions, tf: rmStatic.sheetsTransform, p: rmStatic.sheetProgress, ring: rmStatic.ringDash, ringVar: rmStatic.ringVars, cc: rmStatic.ccUp, gh: rmStatic.ghUp }));
await rmpage.locator('.sheets').scrollIntoViewIfNeeded();
await sleep(rmpage, 180);
const rmSheets = await rmpage.evaluate(() => [...document.querySelectorAll('.sheet')].map((s) => ({
  p: s.style.getPropertyValue('--p') || '',
  transform: getComputedStyle(s).transform,
  top: Math.round(s.getBoundingClientRect().top),
})));
check('reduced motion: scrolling the sheet stack never applies scroll-driven transforms or dimming',
  rmSheets.every((s) => (s.p === '' || s.p === '0') && s.transform === 'none') && rmSheets.every((s, i) => i === 0 || s.top > rmSheets[i - 1].top),
  JSON.stringify(rmSheets));

const rmScrollTo = async (sel) => {
  await rmpage.evaluate((s) => { const el = document.querySelector(s); window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 100, behavior: 'instant' }); }, sel);
  await sleep(rmpage, 260);
};
await rmScrollTo('.reel__window');
const rmReel = await rmpage.evaluate(() => {
  const root = document.querySelector('[data-reel]');
  const win = root.querySelector('.reel__window');
  const visible = [...root.querySelectorAll('.reel__window .poster')].filter((p) => p.getClientRects().length && p.getBoundingClientRect().width > 0);
  return {
    ribbon: getComputedStyle(root.querySelector('.reel__ribbon')).display,
    laneB: getComputedStyle(root.querySelector('.reel__lane--b')).display,
    ghost: getComputedStyle(root.querySelector('.reel__lane-group--ghost')).display,
    trackAnim: getComputedStyle(root.querySelector('.reel__lane--a .reel__lane-track')).animationName,
    tiltTransform: getComputedStyle(root.querySelector('.reel__tilt')).transform,
    rp: root.querySelector('.reel__tilt').style.getPropertyValue('--rp'),
    winOverflow: getComputedStyle(win).overflowX,
    visible: visible.length,
    visibleLinks: visible.every((p) => p.tagName === 'A' && /^https:\/\/github\.com\//.test(p.getAttribute('href') || '')),
    staticFits: visible.every((p) => { const r = p.getBoundingClientRect(); return r.left >= 0 && r.top >= 0; }) && root.querySelector('.reel__window').scrollWidth > root.querySelector('.reel__window').clientWidth,
  };
});
check('reduced motion: the reel becomes a swipeable static strip — one lane, five real poster links, no ribbons, ghost copies or track motion',
  rmReel.ribbon === 'none' && rmReel.laneB === 'none' && rmReel.ghost === 'none' && rmReel.trackAnim === 'none' && rmReel.tiltTransform === 'none' && rmReel.rp === '' &&
  rmReel.winOverflow === 'auto' && rmReel.visible === 5 && rmReel.visibleLinks && rmReel.staticFits,
  JSON.stringify(rmReel));

await rmScrollTo('.vault__stage');
const rmVault = await rmpage.evaluate(() => {
  const door = document.querySelector('[data-vault-door]');
  const ds = getComputedStyle(door);
  return {
    ringAnims: [...document.querySelectorAll('.vault__ring svg')].map((s) => getComputedStyle(s).animationName).join(','),
    doorAnim: ds.animationName, doorTransform: ds.transform,
    doorVars: ['--vp', '--vx', '--vy'].map((p) => door.style.getPropertyValue(p)).join('|'),
    chipsDisplay: [...document.querySelectorAll('.vault__chip')].map((c) => getComputedStyle(c).display).join(','),
    chipsAnim: [...document.querySelectorAll('.vault__chip')].map((c) => getComputedStyle(c).animationName).join(','),
    auraAnim: getComputedStyle(document.querySelector('.vault__aura')).animationName,
    beforeAnim: getComputedStyle(door, '::before').animationName,
    visualTransform: getComputedStyle(document.querySelector('.vault__visual')).transform,
    coreVisible: document.querySelector('.vault__core').getClientRects().length > 0 && /data in\s*M\.\s*useful out/.test(document.querySelector('.vault__core').textContent.replace(/\s+/g, ' ')),
    stepsShown: [...document.querySelectorAll('.vault-step')].every((s) => s.getClientRects().length > 0 && getComputedStyle(s).opacity === '1'),
  };
});
check('reduced motion: the vault door rests upright (no ring, chip or aura motion, no scroll or pointer variables) with the core and all three steps visible',
  rmVault.ringAnims === 'none,none,none' && rmVault.doorAnim === 'none' && !/matrix3d/.test(rmVault.doorTransform) && /^matrix\(1, 0, 0, 1,/.test(rmVault.doorTransform) &&
  rmVault.doorVars === '||' && rmVault.chipsAnim === 'none,none,none,none' && /(flex|grid)/.test(rmVault.chipsDisplay) && rmVault.auraAnim === 'none' && rmVault.beforeAnim === 'none' &&
  (rmVault.visualTransform === 'none' || rmVault.visualTransform === 'matrix(1, 0, 0, 1, 0, 0)') && rmVault.coreVisible && rmVault.stepsShown,
  JSON.stringify(rmVault));

await rmScrollTo('#contact');
const rmContact = await rmpage.evaluate(() => {
  const pill = document.querySelector('.contact__pill');
  const ps = getComputedStyle(pill);
  const deck = document.querySelector('.hero__deck');
  return {
    orbitAnims: [...document.querySelectorAll('.contact__orbit span')].map((s) => getComputedStyle(s).animationName).join(','),
    orbitOpacity: getComputedStyle(document.querySelector('.contact__orbit')).opacity,
    pillAnim: ps.animationName, pillBg: ps.backgroundColor, pillText: pill.textContent.trim(),
    ambientAnims: [...document.querySelectorAll('.hero__orbit, .hero__tile, .hero__pill')].map((e) => getComputedStyle(e).animationName).join(','),
    ambientCount: document.querySelectorAll('.hero__orbit, .hero__tile, .hero__pill').length,
    deckHp: deck.style.getPropertyValue('--hp'), deckTransform: getComputedStyle(deck).transform,
    overflow: document.documentElement.scrollWidth > innerWidth,
  };
});
check('reduced motion: the contact finale keeps its amber tile and static orbit with the hero deck ambient pieces frozen, and no band variables are written',
  rmContact.orbitAnims === 'none,none,none' && parseFloat(rmContact.orbitOpacity) > 0 && rmContact.pillAnim === 'none' && rmContact.pillBg === 'rgb(240, 190, 79)' && rmContact.pillText === 'useful.' &&
  rmContact.ambientAnims.split(',').every((a) => a === 'none') && rmContact.ambientCount >= 6 && rmContact.deckHp === '' && rmContact.deckTransform === 'none' && !rmContact.overflow,
  JSON.stringify(rmContact));

await rmpage.click('#trace-tab-c4gt');
await sleep(rmpage, 60);
const rmTracer = await rmpage.evaluate(() => ({
  selected: document.getElementById('trace-tab-c4gt').getAttribute('aria-selected'),
  shown: !document.getElementById('trace-panel-c4gt').hidden && document.getElementById('trace-panel-tdl').hidden,
  beam: document.querySelector('.tracer__beam span').classList.contains('is-running'),
}));
check('reduced motion: tracer still switches tabs but skips the signal-beam animation', rmTracer.selected === 'true' && rmTracer.shown && rmTracer.beam === false, JSON.stringify(rmTracer));

await rmpage.locator('.gesture-btn[data-gesture="swipe"]').scrollIntoViewIfNeeded();
await rmpage.click('.gesture-btn[data-gesture="swipe"]');
await sleep(rmpage, 80);
const rmGestureState = () => rmpage.evaluate(() => {
  const stage = document.querySelector('[data-gesture-stage]');
  const cs = (sel) => getComputedStyle(stage.querySelector(sel));
  return {
    mode: stage.dataset.mode,
    pressed: [...document.querySelectorAll('.gesture-btn')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.gesture),
    readout: document.querySelector('.gesture-readout').textContent.replace(/\s+/g, ' ').trim(),
    visible: [...stage.querySelectorAll('.viz')].filter((s) => getComputedStyle(s).display !== 'none').map((s) => [...s.classList].find((c) => c.startsWith('viz--'))),
    anims: {
      fruit: cs('.viz--pinch .fruit__top').animationName,
      car: cs('.viz--swipe .racecar').animationName,
      speed: cs('.viz--swipe .speed-lines').animationName,
      cursor: cs('.viz--fist .cursor').animationName,
      scribble: cs('.viz--peace .scribble').animationName,
    },
    values: {
      carTransform: cs('.viz--swipe .racecar').transform,
      speedOpacity: cs('.viz--swipe .speed-lines').opacity,
      fruitTransform: cs('.viz--pinch .fruit__top').transform,
      scribbleOffset: parseFloat(cs('.viz--peace .scribble').strokeDashoffset),
      dotOpacity: cs('.viz--peace .scribble-dot').opacity,
    },
  };
});
let rgs = await rmGestureState();
check('reduced motion: Swipe still changes mode/readout and lands instantly at the rest state without animation',
  rgs.mode === 'swipe' && rgs.pressed.join() === 'swipe' && rgs.readout === 'Swipe → steer the F1 car' && rgs.visible.join() === 'viz--swipe' &&
  Object.values(rgs.anims).every((name) => name === 'none') && rgs.values.carTransform === 'matrix(1, 0, 0, 1, 0, 0)' && rgs.values.speedOpacity === '0',
  JSON.stringify(rgs.values) + ' :: ' + JSON.stringify(rgs.anims));

await rmpage.click('.gesture-btn[data-gesture="peace"]');
await sleep(rmpage, 80);
rgs = await rmGestureState();
check('reduced motion: Peace lands with the finished drawing visible (stroke complete, dot shown) and no animation',
  rgs.mode === 'peace' && rgs.pressed.join() === 'peace' && rgs.visible.join() === 'viz--peace' && rgs.anims.scribble === 'none' &&
  rgs.values.scribbleOffset === 0 && rgs.values.dotOpacity === '1' &&
  Object.values(rgs.anims).every((name) => name === 'none'),
  JSON.stringify(rgs.values) + ' :: scribble=' + rgs.anims.scribble);

await rmpage.locator('#cieverse').scrollIntoViewIfNeeded();
await rmpage.click('[data-rag-run]');
await sleep(rmpage, 90);
const rmRag = await rmpage.evaluate(() => ({
  steps: [...document.querySelectorAll('[data-rag] .rag-step')].map((s) => s.className.replace('rag-step', '').trim()),
  status: document.querySelector('[data-rag-status]').textContent,
  button: document.querySelector('[data-rag-run]').textContent,
}));
check('reduced motion: RAG trace jumps straight to the finished, fully highlighted state',
  rmRag.steps.slice(0, 3).every((c) => c === 'is-done') && /is-active/.test(rmRag.steps[3]) && /is-done/.test(rmRag.steps[3]) &&
  rmRag.status.startsWith('Done') && rmRag.button === 'Trace again', JSON.stringify(rmRag));

const rmBoard = await rmpage.evaluate(() => {
  const t = document.querySelector('[data-board] .task');
  t.click();
  return {
    status: document.querySelector('[data-board-status]').textContent,
    inProgress: document.querySelector('[data-count="in-progress"]').textContent,
    focusIsTask: document.activeElement === t,
  };
});
check('reduced motion: task board still updates functionally (motion was never required)', rmBoard.status === 'Plan the week moved to In progress.' && rmBoard.inProgress === '2' && rmBoard.focusIsTask, JSON.stringify(rmBoard));
check('reduced motion: no console errors', rmErrors.length === 0, rmErrors.join(' | '));
await rmctx.close();

await ctx.close();
await browser.close();

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
if (failed.length) {
  console.log('FAILED:');
  failed.forEach((f) => console.log(' - ' + f.name + (f.detail ? ' :: ' + f.detail : '')));
  process.exitCode = 1;
}
