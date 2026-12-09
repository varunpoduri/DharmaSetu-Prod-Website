/* Launch Control — dashboard client (vanilla JS SPA). Live via SSE from server.js.
   On the website (window.LC_STATIC set by publish.js) it shows a read-only snapshot from data/*.json. */
(() => {
  const STATIC = window.LC_STATIC || null;
  const RO_MSG = 'This is the read-only copy on the website. Edit on the local dashboard (localhost:4322) and publish.';
  if (STATIC) document.documentElement.classList.add('static');
  // ---------- utils ----------
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  const today = () => new Date().toISOString().slice(0, 10);

  const ICON = {
    check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    dash: '<svg viewBox="0 0 24 24"><path d="M6 12h12"/></svg>',
    half: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6"/><path d="M12 6v12"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    alert: '<svg viewBox="0 0 24 24"><path d="M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>',
    git: '<svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="9" r="2.5"/><path d="M6 8.5v7M18 11.5c0 3-4 3.5-9.5 5"/></svg>',
    phone: '<svg viewBox="0 0 24 24"><rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18h2"/></svg>',
    globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    edit: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4"/></svg>',
    grid: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
    list: '<svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/></svg>',
    cal: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    note: '<svg viewBox="0 0 24 24"><path d="M5 4h14v16H5zM9 9h6M9 13h6"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    activity: '<svg viewBox="0 0 24 24"><path d="M3 12h4l3-8 4 16 3-8h4"/></svg>',
    pencil: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4z"/></svg>',
    text: '<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
  };

  const STAGES = [
    { id: 'early', label: 'Early', color: 'var(--na)' },
    { id: 'in-development', label: 'In development', color: 'var(--info)' },
    { id: 'near-mvp', label: 'Near MVP', color: 'var(--warn)' },
    { id: 'mvp-ready', label: 'MVP ready', color: 'var(--ok)' },
  ];
  const STAGE_LABEL = Object.fromEntries(STAGES.map((s) => [s.id, s.label]));
  const COLS = [
    { id: 'backlog', label: 'Backlog', color: 'var(--na)' },
    { id: 'todo', label: 'To do', color: 'var(--info)' },
    { id: 'in-progress', label: 'In progress', color: 'var(--warn)' },
    { id: 'blocked', label: 'Blocked', color: 'var(--bad)' },
    { id: 'done', label: 'Done', color: 'var(--ok)' },
  ];
  const COL_LABEL = Object.fromEntries(COLS.map((c) => [c.id, c.label]));
  const PRIOS = ['urgent', 'high', 'medium', 'low'];
  const PRIO_RANK = { urgent: 0, high: 1, medium: 2, low: 3 };
  const CATS = ['auth', 'payments', 'release', 'backend', 'security', 'ads', 'design', 'content', 'feature', 'quality', 'growth', 'ops'];
  const CAT_COLOR = { auth: '#6366f1', payments: '#2b6cf6', release: '#059669', backend: '#0891b2', security: '#dc2626', ads: '#d97706', design: '#db2777', content: '#7c3aed', feature: '#64748b', quality: '#16a34a', growth: '#ea580c', ops: '#475569' };
  const CHECK_ITEMS = [
    ['icon', 'Site icons + manifest', 'Favicon, PWA icons, one theme colour (L3)', false],
    ['splash', 'Splash screen', 'Native launch screen', true],
    ['bundleId', 'Final bundle ID / package', 'Can\'t change after first upload', true],
    ['easConfig', 'Native build config', 'eas.json profiles / signing', true],
    ['privacyPolicy', 'Privacy, refund + cancellation pages', 'Linked in the footer; Razorpay needs them (M4)', false],
    ['realAdIds', 'Production ad IDs', 'AdMob / AdSense live units', false],
    ['tests', 'Automated tests', 'Backend tests run in CI', false],
    ['seo', 'SEO pages, sitemap, robots.txt', 'One crawlable page per section, linked in the header (R12, H7)', false],
    ['domain', 'Custom domain + HTTPS', 'Own domain on Vercel instead of the vercel.app address', false],
    ['specsOffSite', 'Specifications off the public site', 'Docs & Architecture removed; read them here (R9)', false],
  ];
  const DEFAULT_APP = 'dharma-setu';
  const MODULE_STATUSES = ['Live', 'In progress', 'Coming soon', 'Moving to dashboard'];
  const MODULE_TONE = { Live: 'ok', 'In progress': 'warn', 'Coming soon': '', 'Moving to dashboard': 'info' };

  const state = {
    apps: [], lastSync: null, route: { view: 'app', id: DEFAULT_APP, tab: 'board' },
    board: { q: '', prio: '', cat: '' }, showAllDone: false, qadd: null,
    tasks: { app: '', status: 'open', prio: '', cat: '', q: '' },
    activityFilter: 'all', selfUntil: 0, drag: null,
    specs: { list: null, loading: false, error: null, phase: '', cur: null, docs: {} },
  };

  // ---------- data helpers ----------
  const appById = (id) => state.apps.find((a) => a.id === id);
  const tasksOf = (a) => a.tasks || [];
  function stats(a) {
    const s = { backlog: 0, todo: 0, 'in-progress': 0, blocked: 0, done: 0 };
    for (const t of tasksOf(a)) s[t.status] = (s[t.status] || 0) + 1;
    s.total = tasksOf(a).length; s.open = s.total - s.done;
    s.urgent = tasksOf(a).filter((t) => t.status !== 'done' && (t.priority === 'urgent' || t.priority === 'high')).length;
    return s;
  }
  const stageOf = (a) => (STAGE_LABEL[a.stage] ? a.stage : 'early');
  const isReady = (a) => a.onlyAuthAndPaywallLeft === true;
  const isWeb = (a) => a.type === 'web';
  const typeLabel = (a) => (a.type === 'mobile' ? 'Mobile app' : a.type === 'hybrid' ? 'Web + Android' : 'Website');
  const siblings = (a) => (a.product ? state.apps.filter((x) => x.product === a.product && x.id !== a.id) : []);
  const statusKey = (s) => (s === 'done' || s === 'partial' || s === 'missing' ? s : 'na');
  const progressColor = (p) => (p >= 85 ? 'var(--ok)' : p >= 65 ? 'var(--warn)' : p >= 40 ? 'var(--info)' : 'var(--na)');
  const isOverdue = (t) => t.due && t.status !== 'done' && t.due < today();
  function lastActivity(a) {
    const c = [a.lastActivity, a._signals?.git?.lastCommitAt, a._signals?.lastFileChangeAt].filter(Boolean).map((d) => new Date(d).getTime()).filter((n) => !isNaN(n));
    return c.length ? new Date(Math.max(...c)) : null;
  }
  function rel(d) {
    if (!d) return '—';
    const s = (Date.now() - new Date(d).getTime()) / 1000;
    if (s < 45) return 'just now';
    if (s < 3600) return `${Math.round(s / 60)} min ago`;
    if (s < 86400) return `${Math.round(s / 3600)}h ago`;
    if (s < 604800) return `${Math.round(s / 86400)}d ago`;
    if (s < 2629800) return `${Math.round(s / 604800)}w ago`;
    return `${Math.round(s / 2629800)}mo ago`;
  }
  const fmtDate = (d) => (d ? new Date(d.length === 10 ? d + 'T00:00:00' : d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '');
  const sortTasks = (a, b) => (a.order - b.order) || (PRIO_RANK[a.priority] - PRIO_RANK[b.priority]);

  // ---------- API ----------
  async function api(method, url, body) {
    if (STATIC) { render(); throw new Error(RO_MSG); }
    state.selfUntil = Date.now() + 2000;
    const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error || r.statusText);
    if (data.app) upsert(data.app, false);
    return data;
  }
  const patchApp = (id, body) => api('PATCH', `/api/apps/${id}`, body);
  const patchTask = (id, tid, body) => api('PATCH', `/api/apps/${id}/tasks/${tid}`, body);

  // ---------- routing ----------
  function parseRoute() {
    const h = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (h[0] === 'app' && h[1]) return { view: 'app', id: h[1], tab: h[2] || 'board' };
    if (h[0] === 'tasks') return { view: 'tasks' };
    return { view: 'app', id: DEFAULT_APP, tab: 'board' }; // one-project dashboard: the board is home
  }
  window.addEventListener('hashchange', () => { state.route = parseRoute(); state.qadd = null; closeSidebar(); render(); window.scrollTo(0, 0); });

  // ---------- render orchestration (preserves focused inputs across live updates) ----------
  function render() {
    const keep = document.activeElement?.dataset?.keep ? { k: document.activeElement.dataset.keep, v: document.activeElement.value, s: document.activeElement.selectionStart } : null;
    renderNav();
    renderTop();
    const v = state.route.view;
    const html = v === 'app' ? viewApp() : v === 'tasks' ? viewTasks() : viewHome();
    $('#view').innerHTML = html;
    if (keep) {
      const el = $(`[data-keep="${keep.k}"]`);
      if (el) { el.value = keep.v; el.focus(); try { el.setSelectionRange(keep.s, keep.s); } catch { /* */ } }
    }
    if (state.qadd) { const q = $(`[data-keep="qadd-${state.qadd}"]`); if (q && document.activeElement !== q) q.focus(); }
  }

  function renderNav() {
    const r = state.route;
    const open = state.apps.reduce((t, a) => t + stats(a).open, 0);
    $('#nav').innerHTML = `
      <a href="#/app/${DEFAULT_APP}/board" class="${r.view === 'app' && r.tab === 'board' ? 'active' : ''}">${ICON.grid}Launch board</a>
      <a href="#/app/${DEFAULT_APP}/modules" class="${r.view === 'app' && r.tab === 'modules' ? 'active' : ''}">${ICON.globe}Modules &amp; scope</a>
      <a href="#/app/${DEFAULT_APP}/specs" class="${r.view === 'app' && r.tab === 'specs' ? 'active' : ''}">${ICON.note}Specifications</a>
      <a href="#/tasks" class="${r.view === 'tasks' ? 'active' : ''}">${ICON.list}All tasks<span class="count">${open}</span></a>`;
    // keep a product's website and app next to each other, groups ordered by their best progress
    const groupBest = {};
    for (const a of state.apps) { const k = a.product || a.id; groupBest[k] = Math.max(groupBest[k] ?? 0, a.progress || 0); }
    const sorted = [...state.apps].sort((a, b) => {
      const ka = a.product || a.id; const kb = b.product || b.id;
      return (groupBest[kb] - groupBest[ka]) || ka.localeCompare(kb) || (b.progress || 0) - (a.progress || 0);
    });
    $('#appNav').innerHTML = sorted.map((a) => {
      const s = stats(a);
      const st = STAGES.find((x) => x.id === stageOf(a));
      return `<a href="#/app/${esc(a.id)}" class="${r.view === 'app' && r.id === a.id ? 'active' : ''}">
        <div class="ap">
          <div class="ap-name"><span class="sdot" style="background:${st.color}" title="${st.label}"></span><span>${esc(a.name)}</span><span class="ap-kind" title="${esc(typeLabel(a))}">${isWeb(a) ? ICON.globe : ICON.phone}</span></div>
          <div class="ap-meta"><span class="ap-bar"><i style="width:${a.progress || 0}%;background:${progressColor(a.progress || 0)}"></i></span>${a.progress || 0}% · ${s.open} open</div>
        </div></a>`;
    }).join('');
  }

  function renderTop() {
    const r = state.route;
    let crumbs = '<b>Dharma Setu</b>'; let acts = '';
    if (r.view === 'tasks') { crumbs = '<a href="#/">MVP launch</a><span>/</span><b>All tasks</b>'; acts = `<button class="btn primary" data-act="new-task">${ICON.plus}New task</button>`; }
    if (r.view === 'app') {
      const a = appById(r.id);
      crumbs = `<a href="#/">MVP launch</a><span>/</span><b>${esc(a?.name || r.id)}</b>`;
      acts = a ? `<button class="btn" data-act="edit-app">${ICON.edit}<span class="hide-sm">Edit details</span></button><button class="btn primary" data-act="new-task">${ICON.plus}New task</button>` : '';
    }
    if (STATIC) acts = `<span class="tag" title="${esc(RO_MSG)}">Read-only · published ${esc(rel(STATIC.publishedAt))}</span>`;
    $('#crumbs').innerHTML = crumbs;
    $('#topActions').innerHTML = acts;
  }

  // ======================================================================
  // HOME
  // ======================================================================
  function viewHome() {
    const apps = state.apps;
    if (!apps.length) return '<div class="empty">Loading apps…</div>';
    const n = apps.length;
    const avg = Math.round(apps.reduce((t, a) => t + (Number(a.progress) || 0), 0) / n);
    const all = apps.flatMap((a) => tasksOf(a).map((t) => ({ ...t, app: a })));
    const open = all.filter((t) => t.status !== 'done');
    const inprog = all.filter((t) => t.status === 'in-progress');
    const blockedT = all.filter((t) => t.status === 'blocked');
    const blockers = apps.reduce((t, a) => t + (a.blockers || []).length, 0);
    const doneWeek = all.filter((t) => t.completedAt && Date.now() - new Date(t.completedAt) < 7 * 864e5).length;
    const hot = open.filter((t) => t.priority === 'urgent' || t.priority === 'high').length;

    const kpis = [
      { label: 'Apps tracked', value: n, hint: `${apps.filter((a) => !isWeb(a)).length} mobile · ${apps.filter(isWeb).length} web-only` },
      { label: 'Store-ready', value: apps.filter(isReady).length, hint: 'only login + paywall left', cls: apps.some(isReady) ? 'accent' : '' },
      { label: 'Average progress', value: `${avg}<small>%</small>`, hint: `${apps.filter((a) => a.stage === 'near-mvp').length} near MVP` },
      { label: 'Open tasks', value: open.length, hint: `${hot} urgent / high priority` },
      { label: 'In progress', value: inprog.length, hint: `${blockedT.length} tasks blocked`, cls: blockedT.length ? '' : '' },
      { label: 'Done this week', value: doneWeek, hint: `${all.length - open.length} done in total` },
      { label: 'App blockers', value: blockers, hint: 'risks across all apps', cls: blockers ? 'alert' : '' },
    ];

    return `
      <section class="kpis">${kpis.map((k) => `<div class="kpi ${k.cls || ''}"><div class="label">${esc(k.label)}</div><div class="value">${k.value}</div><div class="hint">${esc(k.hint)}</div></div>`).join('')}</section>

      <section class="grid-2 wide-left">
        <div class="panel"><div class="panel-head"><div><h2>Ready for the App Store</h2><p class="muted">MVP complete — only login and paywall left to finish</p></div></div>${readyList()}</div>
        <div class="panel"><div class="panel-head"><div><h2>Pipeline</h2><p class="muted">Where every app sits today</p></div></div><div class="pipeline">${pipeline()}</div></div>
      </section>

      <section class="grid-2">
        <div class="panel">
          <div class="panel-head"><div><h2>Workload by app</h2><p class="muted">Every task on each app's board</p></div>
            <div class="legend">${COLS.map((c) => `<span><i class="sw c-${c.id}"></i>${c.label}</span>`).join('')}</div></div>
          <div class="wl">${workload()}</div>
        </div>
        <div class="panel">
          <div class="panel-head"><div><h2>Now in progress</h2><p class="muted">Across all apps · drag cards on each board to update</p></div><a class="btn sm" href="#/tasks">All tasks</a></div>
          ${focusList(inprog, blockedT, open)}
        </div>
      </section>

      <section class="panel">
        <div class="panel-head"><div><h2>Launch readiness matrix</h2><p class="muted">Auth, monetization and store-submission checklist per app</p></div>
          <div class="legend"><span><i class="sw" style="background:var(--ok)"></i>Done</span><span><i class="sw" style="background:var(--warn)"></i>Partial</span><span><i class="sw" style="background:var(--bad)"></i>Missing</span><span><i class="sw" style="background:var(--border-strong)"></i>N/A</span></div></div>
        <div class="table-wrap"><table class="tbl center">${matrix()}</table></div>
      </section>

      <section class="grid-2">
        <div class="panel"><div class="panel-head"><div><h2>Open work by category</h2><p class="muted">Where the remaining effort is, coloured by priority</p></div>
          <div class="legend">${PRIOS.map((p) => `<span><i class="sw prio-${p}" style="background:currentColor"></i>${p}</span>`).join('')}</div></div>${categoryBars(open)}</div>
        <div class="panel"><div class="panel-head"><div><h2>Recent activity</h2><p class="muted">Status changes and commits from every app</p></div></div>${feed()}</div>
      </section>

      <section>
        <div class="panel-head" style="margin-bottom:12px"><div><h2>All apps</h2></div></div>
        <div class="cards">${[...apps].sort((a, b) => (isReady(b) - isReady(a)) || (b.progress || 0) - (a.progress || 0)).map(appCard).join('')}</div>
      </section>`;
  }

  function readyList() {
    const ready = state.apps.filter(isReady);
    const near = state.apps.filter((a) => !isReady(a)).sort((a, b) => (b.progress || 0) - (a.progress || 0));
    let html = ready.length ? ready.map((a) => readyRow(a, true)).join('') : '<div class="empty">No app is at "only login + paywall left" yet.</div>';
    if (near.length) html += `<div class="subhead">Up next — closest to store-ready</div>` + near.slice(0, 3).map((a) => readyRow(a, false)).join('');
    return html;
  }
  function readyRow(a, ready) {
    const left = [];
    if (a.auth?.status !== 'done') left.push(`<span class="tag ${a.auth?.status === 'missing' ? 'bad' : 'warn'}">Login: ${esc(a.auth?.status || '?')}</span>`);
    if (a.paywall?.status !== 'done') left.push(`<span class="tag ${a.paywall?.status === 'missing' ? 'bad' : 'warn'}">Paywall: ${esc(a.paywall?.status || '?')}</span>`);
    const s = stats(a);
    left.push(`<span class="tag">${s.open} open tasks</span>`);
    if (!ready && s.urgent) left.push(`<span class="tag bad">${s.urgent} high-priority</span>`);
    return `<div class="ready-item">
      <div><div class="name">${typeIcon(a)} ${esc(a.name)} <span class="pill st-${stageOf(a)}">${STAGE_LABEL[stageOf(a)]} · ${a.progress || 0}%</span></div><div class="left">${left.join('')}</div></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">
        <a class="btn sm" href="#/app/${esc(a.id)}/payments">${(a.razorpaySteps || []).length && !(a.revenueCatSteps || []).length ? 'Razorpay steps' : 'Payment steps'}</a>
        <a class="btn sm ${ready ? 'primary' : ''}" href="#/app/${esc(a.id)}">Open board</a>
      </div></div>`;
  }
  const typeIcon = (a) => `<span title="${esc(typeLabel(a))}" style="color:var(--text-3);display:inline-flex">${isWeb(a) ? ICON.globe : ICON.phone}</span>`;

  function pipeline() {
    return STAGES.map((s) => {
      const apps = state.apps.filter((a) => stageOf(a) === s.id).sort((a, b) => (b.progress || 0) - (a.progress || 0));
      return `<div class="lane"><div class="lane-bar" style="background:${s.color}"></div>
        <div class="lane-head"><span>${s.label}</span><span class="count">${apps.length}</span></div>
        ${apps.map((a) => `<a class="chip" href="#/app/${esc(a.id)}">${esc(a.name)} <span class="p">${a.progress ?? 0}%</span></a>`).join('') || '<div style="font-size:12px;color:var(--text-3);padding:4px">—</div>'}</div>`;
    }).join('');
  }

  function workload() {
    const max = Math.max(1, ...state.apps.map((a) => stats(a).total));
    return [...state.apps].sort((a, b) => stats(b).open - stats(a).open).map((a) => {
      const s = stats(a);
      const segs = COLS.map((c) => s[c.id] ? `<i class="c-${c.id}" style="width:${(s[c.id] / max) * 100}%" title="${c.label}: ${s[c.id]}"></i>` : '').join('');
      return `<div class="wl-row"><a href="#/app/${esc(a.id)}">${esc(a.name)}</a><div class="stack">${segs}</div><span class="n">${s.done}/${s.total}</span></div>`;
    }).join('');
  }

  function focusList(inprog, blocked, open) {
    let list = [...blocked, ...inprog];
    let label = '';
    if (!list.length) {
      list = open.filter((t) => t.priority === 'urgent' || t.priority === 'high').sort((a, b) => PRIO_RANK[a.priority] - PRIO_RANK[b.priority]).slice(0, 8);
      label = '<div class="empty" style="margin-bottom:10px;padding:10px">Nothing is in progress yet — here are the top priorities to pick up.</div>';
    }
    return label + `<div class="tlist">${list.slice(0, 9).map((t) => `
      <div class="titem" data-open-task="${esc(t.app.id)}:${esc(t.id)}">
        <span class="prio prio-${t.priority}">${t.priority}</span>
        <div class="tt"><div>${esc(t.title)}</div><small>${esc(t.app.name)} · ${COL_LABEL[t.status]} · ${t.category}</small></div>
        ${t.status === 'blocked' ? '<span class="tag bad">Blocked</span>' : t.status === 'in-progress' ? '<span class="tag warn">In progress</span>' : ''}
      </div>`).join('')}</div>`;
  }

  const mark = (s, title) => {
    const k = statusKey(s);
    const ic = k === 'done' ? ICON.check : k === 'missing' ? ICON.x : k === 'partial' ? ICON.half : ICON.dash;
    return `<span class="cellmark ${k}" title="${esc(title || s || 'n/a')}">${ic}</span>`;
  };
  const boolMark = (b, label) => mark(b === true ? 'done' : b === false ? 'missing' : 'n/a', label);
  function matrix() {
    const cols = ['Progress', 'Login', 'Paywall', 'Ads', 'Icon', 'Splash', 'Bundle ID', 'Build cfg', 'Privacy', 'Ad IDs', 'Tests', 'Git'];
    const rows = [...state.apps].sort((a, b) => (b.progress || 0) - (a.progress || 0)).map((a) => {
      const c = a.storeChecklist || {}; const web = isWeb(a); const g = a._signals?.git || {};
      const gitS = g.repo ? (g.remote && !g.uncommitted ? 'done' : 'partial') : 'missing';
      const gitT = g.repo ? `${g.commits} commits on ${g.branch}${g.remote ? '' : ' · no remote'}${g.uncommitted ? ` · ${g.uncommitted} uncommitted` : ''}` : 'no git repo';
      return `<tr data-href="#/app/${esc(a.id)}">
        <td class="appcell">${esc(a.name)}<span>${esc(typeLabel(a))} · ${STAGE_LABEL[stageOf(a)]}</span></td>
        <td style="white-space:nowrap"><span class="minibar"><i style="width:${a.progress || 0}%;background:${progressColor(a.progress || 0)}"></i></span> <span class="mono" style="font-size:12px">${a.progress || 0}%</span></td>
        <td>${mark(a.auth?.status, a.auth?.provider)}</td><td>${mark(a.paywall?.status, a.paywall?.provider)}</td><td>${mark(a.ads?.status, a.ads?.notes)}</td>
        <td>${boolMark(c.icon, 'App icon')}</td><td>${web ? mark('n/a') : boolMark(c.splash, 'Splash')}</td><td>${web ? mark('n/a') : boolMark(c.bundleId, a.bundleId)}</td>
        <td>${web ? mark('n/a') : boolMark(c.easConfig, 'Native build config')}</td><td>${boolMark(c.privacyPolicy, 'Privacy policy')}</td>
        <td>${a.ads?.status === 'n/a' ? mark('n/a') : boolMark(c.realAdIds, 'Production ad IDs')}</td><td>${boolMark(c.tests, 'Automated tests')}</td><td>${mark(gitS, gitT)}</td></tr>`;
    }).join('');
    return `<thead><tr><th>App</th>${cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows}</tbody>`;
  }

  function categoryBars(open) {
    const by = {};
    for (const t of open) { by[t.category] ||= { total: 0 }; by[t.category].total++; by[t.category][t.priority] = (by[t.category][t.priority] || 0) + 1; }
    const max = Math.max(1, ...Object.values(by).map((x) => x.total));
    const prioColor = { urgent: 'var(--bad)', high: 'var(--orange)', medium: 'var(--info)', low: 'var(--na)' };
    return `<div class="catbars">${Object.entries(by).sort((a, b) => b[1].total - a[1].total).map(([cat, v]) => `
      <div class="catbar"><span class="cat"><i style="background:${CAT_COLOR[cat] || '#64748b'}"></i>${esc(cat)}</span>
      <div class="track">${PRIOS.map((p) => v[p] ? `<i style="width:${(v[p] / max) * 100}%;background:${prioColor[p]}" title="${p}: ${v[p]}"></i>` : '').join('')}</div><span class="n">${v.total}</span></div>`).join('') || '<div class="empty">No open tasks 🎉</div>'}</div>`;
  }

  function events(a) {
    const hist = (a.history || []).map((h) => ({ at: h.at, msg: h.note, by: h.by, kind: 'status', app: a }));
    const commits = (a._signals?.git?.recent || []).map((c) => ({ at: c.at, msg: c.msg, by: c.hash, kind: 'git', app: a }));
    return [...hist, ...commits];
  }
  function feed() {
    const all = state.apps.flatMap(events).sort((x, y) => new Date(y.at) - new Date(x.at)).slice(0, 12);
    return `<ul class="feed">${all.map((e) => `<li><span class="ic ${e.kind === 'git' ? 'git' : ''}">${e.kind === 'git' ? ICON.git : ICON.activity}</span>
      <div><div>${esc(e.msg)}</div><div class="meta"><a href="#/app/${esc(e.app.id)}">${esc(e.app.name)}</a> · ${e.kind === 'git' ? `commit ${esc(e.by)}` : esc(e.by || '')} · ${rel(e.at)}</div></div></li>`).join('') || '<li>No activity yet.</li>'}</ul>`;
  }

  function appCard(a) {
    const p = Number(a.progress) || 0; const s = stats(a);
    const next = tasksOf(a).filter((t) => t.status === 'in-progress')[0] || tasksOf(a).filter((t) => t.status === 'todo').sort((x, y) => PRIO_RANK[x.priority] - PRIO_RANK[y.priority] || x.order - y.order)[0];
    return `<a class="card" href="#/app/${esc(a.id)}">
      <div class="card-top"><div style="min-width:0"><h3>${esc(a.name)}</h3><p class="desc">${esc(a.description || '')}</p></div><span class="pill st-${stageOf(a)}">${STAGE_LABEL[stageOf(a)]}</span></div>
      <div class="tags"><span class="tag">${typeLabel(a)}</span>${shortStack(a).map((x) => `<span class="tag">${esc(x)}</span>`).join('')}${isReady(a) ? '<span class="tag ok">Auth + paywall left</span>' : ''}${a._missing ? '<span class="tag bad">No APP_STATUS.json</span>' : ''}</div>
      <div class="progress-row"><div class="bar"><i style="width:${p}%;background:${progressColor(p)}"></i></div><b>${p}%</b></div>
      <div class="stack" title="Task board">${COLS.map((c) => s[c.id] ? `<i class="c-${c.id}" style="width:${(s[c.id] / Math.max(1, s.total)) * 100}%"></i>` : '').join('')}</div>
      <div class="trio">${['auth', 'paywall', 'ads'].map((k) => `<div><div class="k">${k === 'auth' ? 'Login' : k === 'paywall' ? 'Paywall' : 'Ads'}</div><div class="v"><span class="dotc d-${statusKey(a[k]?.status)}"></span>${esc(a[k]?.status || '—')}</div></div>`).join('')}</div>
      ${next ? `<div style="font-size:12.5px;color:var(--text-2);display:flex;gap:8px"><span style="color:var(--accent)">${ICON.arrow}</span><span><b style="color:var(--text)">${next.status === 'in-progress' ? 'Working on' : 'Next'}:</b> ${esc(next.title)}</span></div>` : ''}
      <div class="card-foot"><div class="counts"><span><b>${s.done}</b> done</span><span><b>${s.open}</b> open</span><span><b style="color:${(a.blockers || []).length ? 'var(--bad)' : 'inherit'}">${(a.blockers || []).length}</b> blockers</span></div><span>${rel(lastActivity(a))}</span></div>
    </a>`;
  }
  function shortStack(a) {
    const p = a._signals?.packages || {}; const out = [];
    if (p.expo) out.push(`Expo ${p.expo.split('.')[0]}`); else if (p.next) out.push(`Next.js ${p.next.split('.')[0]}`); else if (p.vite) out.push('Vite');
    if (p.clerk) out.push('Clerk'); if (p.supabase) out.push('Supabase');
    if (p.revenuecat) out.push('RevenueCat'); if (p.razorpay || /razorpay/i.test(a.paymentStrategy || '')) out.push('Razorpay');
    return out.slice(0, 4);
  }

  // ======================================================================
  // ALL TASKS
  // ======================================================================
  function viewTasks() {
    const f = state.tasks;
    let rows = state.apps.flatMap((a) => tasksOf(a).map((t) => ({ ...t, app: a })));
    if (f.app) rows = rows.filter((t) => t.app.id === f.app);
    if (f.status === 'open') rows = rows.filter((t) => t.status !== 'done'); else if (f.status) rows = rows.filter((t) => t.status === f.status);
    if (f.prio) rows = rows.filter((t) => t.priority === f.prio);
    if (f.cat) rows = rows.filter((t) => t.category === f.cat);
    if (f.q) { const q = f.q.toLowerCase(); rows = rows.filter((t) => (t.title + ' ' + t.description + ' ' + t.app.name).toLowerCase().includes(q)); }
    const colRank = { blocked: 0, 'in-progress': 1, todo: 2, backlog: 3, done: 4 };
    rows.sort((a, b) => colRank[a.status] - colRank[b.status] || PRIO_RANK[a.priority] - PRIO_RANK[b.priority] || a.app.name.localeCompare(b.app.name));
    const sel = (key, opts, label) => `<select class="input sm" data-tfilter="${key}"><option value="">${label}</option>${opts.map(([v, l]) => `<option value="${esc(v)}" ${f[key] === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    return `
      <div class="board-bar">
        <label class="search">${ICON.search}<input data-keep="tasks-q" data-tfilter="q" placeholder="Search all tasks…" value="${esc(f.q)}" /></label>
        ${sel('app', state.apps.map((a) => [a.id, a.name]), 'All apps')}
        <select class="input sm" data-tfilter="status"><option value="" ${f.status === '' ? 'selected' : ''}>Any status</option><option value="open" ${f.status === 'open' ? 'selected' : ''}>Open (not done)</option>${COLS.map((c) => `<option value="${c.id}" ${f.status === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}</select>
        ${sel('prio', PRIOS.map((p) => [p, p[0].toUpperCase() + p.slice(1)]), 'Any priority')}
        ${sel('cat', CATS.map((c) => [c, c[0].toUpperCase() + c.slice(1)]), 'Any category')}
        <span class="spacer"></span><span class="muted mono" style="font-size:12px">${rows.length} tasks</span>
      </div>
      <div class="panel" style="padding:6px 10px"><div class="table-wrap"><table class="tbl">
        <thead><tr><th style="width:44%">Task</th><th>App</th><th>Status</th><th>Priority</th><th>Category</th><th>Due</th><th>Updated</th></tr></thead>
        <tbody>${rows.map((t) => `<tr data-open-task="${esc(t.app.id)}:${esc(t.id)}">
          <td><div style="font-weight:500">${esc(t.title)}</div>${t.description ? `<div class="muted" style="font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:560px">${esc(t.description.split('\n')[0])}</div>` : ''}</td>
          <td><a href="#/app/${esc(t.app.id)}" style="font-weight:500" data-stop>${esc(t.app.name)}</a></td>
          <td data-stop><select class="input sm" data-task-status="${esc(t.app.id)}:${esc(t.id)}">${COLS.map((c) => `<option value="${c.id}" ${t.status === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}</select></td>
          <td><span class="prio prio-${t.priority}">${t.priority}</span></td>
          <td><span class="cat"><i style="background:${CAT_COLOR[t.category]}"></i>${esc(t.category)}</span></td>
          <td class="mono" style="font-size:12px;${isOverdue(t) ? 'color:var(--bad)' : ''}">${t.due ? fmtDate(t.due) : '—'}</td>
          <td style="color:var(--text-3);font-size:12px;white-space:nowrap">${rel(t.updatedAt)}</td></tr>`).join('') || '<tr><td colspan="7"><div class="empty">No tasks match these filters.</div></td></tr>'}</tbody>
      </table></div></div>`;
  }

  // ======================================================================
  // APP PAGE
  // ======================================================================
  function viewApp() {
    const a = appById(state.route.id);
    if (!a) return state.apps.length ? '<div class="empty">Unknown app.</div>' : '<div class="empty">Loading…</div>';
    const s = stats(a); const g = a._signals?.git || {};
    const tab = state.route.tab;
    const p = a.progress || 0; const C = 2 * Math.PI * 19;
    const payN = (a.razorpaySteps || []).length + (a.revenueCatSteps || []).length;
    const payDone = [...(a.razorpaySteps || []), ...(a.revenueCatSteps || [])].filter((x) => x.done).length;
    const mvp = (a.modules || []).filter((m) => m.mvp);
    const specN = state.specs.list ? state.specs.list.length : null;
    const tabs = [['board', 'Board', s.open], ['overview', 'Overview'], ['modules', 'Modules & scope', mvp.length ? `${mvp.filter((m) => m.status === 'Live').length}/${mvp.length} live` : null], ['payments', 'Payments', payN ? `${payDone}/${payN}` : null], ['checklist', 'Launch checklist'], ['specs', 'Specifications', specN], ['activity', 'Activity']];
    const body = tab === 'overview' ? tabOverview(a) : tab === 'modules' ? tabModules(a) : tab === 'specs' ? tabSpecs(a) : tab === 'payments' ? tabPayments(a) : tab === 'checklist' ? tabChecklist(a) : tab === 'activity' ? tabActivity(a) : tabBoard(a);
    return `
      <section class="app-head">
        <div class="app-title">
          <div style="min-width:0">
            <h1>${esc(a.name)} <span class="pill st-${stageOf(a)}">${STAGE_LABEL[stageOf(a)]}</span>${isReady(a) ? '<span class="tag ok">Auth + paywall left</span>' : ''}</h1>
            <p class="desc">${esc(a.description || '')}</p>
            <div class="tags" style="margin-top:10px">
              <span class="tag">${isWeb(a) ? ICON.globe : ICON.phone}${typeLabel(a)}</span>
              ${a.version ? `<span class="tag">v${esc(String(a.version).split(' ')[0])}</span>` : ''}
              ${shortStack(a).map((x) => `<span class="tag">${esc(x)}</span>`).join('')}
              ${g.repo ? `<span class="tag">${ICON.git}${esc(g.branch)}</span>` : '<span class="tag bad">No git</span>'}
              <span class="tag mono" title="App folder">${esc(a.path)}</span>
            </div>
            ${siblings(a).length ? `<div class="pair">Also part of <b>${esc(a.product)}</b>:${siblings(a).map((x) => `<a class="tag info" href="#/app/${esc(x.id)}">${isWeb(x) ? ICON.globe : ICON.phone}${esc(x.name)} · ${x.progress || 0}% · ${stats(x).open} open</a>`).join('')}</div>` : ''}
          </div>
        </div>
        <div class="stats">
          <div class="stat" ${STATIC ? "" : `data-act="edit-app" style="cursor:pointer" title="Edit progress"`}><svg class="ring" viewBox="0 0 44 44"><circle class="bg" cx="22" cy="22" r="19"/><circle class="fg" cx="22" cy="22" r="19" stroke="${progressColor(p)}" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - p / 100)}"/></svg><div><div class="k">Progress</div><div class="v">${p}<small>%</small></div></div></div>
          <div class="stat"><div><div class="k">Tasks done</div><div class="v">${s.done}<small> / ${s.total}</small></div><div class="sub">${s.total ? Math.round((s.done / s.total) * 100) : 0}% of board complete</div></div></div>
          <div class="stat"><div><div class="k">In progress</div><div class="v" style="color:var(--warn)">${s['in-progress']}</div><div class="sub">${s.todo} to do · ${s.backlog} backlog</div></div></div>
          <div class="stat"><div><div class="k">Blocked / blockers</div><div class="v" style="color:${s.blocked || (a.blockers || []).length ? 'var(--bad)' : 'inherit'}">${s.blocked}<small> / ${(a.blockers || []).length}</small></div><div class="sub">tasks blocked / app risks</div></div></div>
          <div class="stat"><div style="min-width:0"><div class="k">Last commit</div><div class="v" style="font-size:15px">${g.lastCommitAt ? rel(g.lastCommitAt) : '—'}</div><div class="sub" title="${esc(g.lastCommit || '')}">${esc(g.lastCommit || 'no commits')}</div></div></div>
          ${STATIC ? `<div class="stat"><div style="min-width:0"><div class="k">Snapshot</div><div class="v" style="font-size:15px">${rel(STATIC.publishedAt)}</div><div class="sub">${esc(new Date(STATIC.publishedAt).toLocaleString())} · read-only</div></div></div>`
            : `<div class="stat"><div style="min-width:0"><div class="k">Working tree</div><div class="v" style="font-size:15px;color:${g.uncommitted ? 'var(--warn)' : 'inherit'}">${g.repo ? `${g.uncommitted} changed` : '—'}</div><div class="sub">${g.repo ? `${g.untracked} untracked${g.unpushed != null ? ` · ${g.unpushed} unpushed` : ' · no upstream'}` : ''}</div></div></div>`}
        </div>
        <nav class="tabs">${tabs.map(([k, l, n]) => `<a class="tab ${tab === k ? 'active' : ''}" href="#/app/${esc(a.id)}/${k}">${esc(l)}${n != null ? `<span class="n">${n}</span>` : ''}</a>`).join('')}</nav>
      </section>
      ${body}`;
  }

  // ---------- board ----------
  function tabBoard(a) {
    const f = state.board;
    const match = (t) => (!f.prio || t.priority === f.prio) && (!f.cat || t.category === f.cat) && (!f.q || (t.title + ' ' + t.description).toLowerCase().includes(f.q.toLowerCase()));
    const cats = [...new Set(tasksOf(a).map((t) => t.category))].sort();
    const cols = COLS.map((c) => {
      let list = tasksOf(a).filter((t) => t.status === c.id && match(t));
      if (c.id === 'done') list.sort((x, y) => (!!y.completedAt - !!x.completedAt) || new Date(y.completedAt || y.updatedAt) - new Date(x.completedAt || x.updatedAt));
      else list.sort(sortTasks);
      const total = list.length;
      if (c.id === 'done' && !state.showAllDone) list = list.slice(0, 8);
      return `<div class="col" data-col="${c.id}">
        <div class="col-head"><span class="sdot" style="background:${c.color}"></span>${c.label}<span class="count">${total}</span>
          <button class="btn sm icon ghost" data-qadd="${c.id}" title="Add a task to ${c.label}">${ICON.plus}</button></div>
        ${state.qadd === c.id ? `<div class="qadd"><input class="input" data-keep="qadd-${c.id}" data-qadd-input="${c.id}" placeholder="Task title — Enter to add, Esc to close" /></div>` : ''}
        <div class="col-body" data-drop="${c.id}">${list.map((t) => kcard(t)).join('')}
          ${c.id === 'done' && total > 8 ? `<button class="col-more" data-act="toggle-done">${state.showAllDone ? 'Show recent only' : `Show all ${total}`}</button>` : ''}
          ${!total ? `<div style="font-size:12px;color:var(--text-3);text-align:center;padding:16px 4px">Drop tasks here</div>` : ''}</div>
      </div>`;
    }).join('');
    return `
      <div class="board-bar">
        <label class="search">${ICON.search}<input data-keep="board-q" data-bfilter="q" placeholder="Filter this board…" value="${esc(f.q)}" /></label>
        <select class="input sm" data-bfilter="prio"><option value="">Any priority</option>${PRIOS.map((p) => `<option value="${p}" ${f.prio === p ? 'selected' : ''}>${p[0].toUpperCase() + p.slice(1)}</option>`).join('')}</select>
        <select class="input sm" data-bfilter="cat"><option value="">Any category</option>${cats.map((c) => `<option value="${c}" ${f.cat === c ? 'selected' : ''}>${c[0].toUpperCase() + c.slice(1)}</option>`).join('')}</select>
        <span class="spacer"></span>
        <span class="muted" style="font-size:12px">${STATIC ? 'Read-only snapshot · click a card for details' : 'Drag cards between columns · click to edit · press <code>N</code> for a new task'}</span>
      </div>
      <div class="board">${cols}</div>`;
  }
  function kcard(t) {
    const nextCol = { backlog: 'todo', todo: 'in-progress', 'in-progress': 'done', blocked: 'in-progress', done: null }[t.status];
    return `<div class="kcard ${t.status === 'done' ? 'done' : ''}" draggable="${STATIC ? 'false' : 'true'}" data-task="${esc(t.id)}" tabindex="0">
      <div class="quick">${nextCol ? `<button data-advance="${esc(t.id)}" title="Move to ${COL_LABEL[nextCol]}">${nextCol === 'done' ? ICON.check : ICON.arrow}</button>` : ''}<button class="del" data-del-task="${esc(t.id)}" title="Delete task">${ICON.trash}</button></div>
      <div class="kt">${esc(t.title)}</div>
      <div class="km">
        <span class="prio prio-${t.priority}">${t.priority}</span>
        <span class="cat"><i style="background:${CAT_COLOR[t.category] || '#64748b'}"></i>${esc(t.category)}</span>
        ${t.due ? `<span class="due ${isOverdue(t) ? 'over' : ''}" style="display:inline-flex;gap:3px;align-items:center">${ICON.cal}${fmtDate(t.due)}</span>` : ''}
        ${t.description ? `<span title="Has details" style="display:inline-flex">${ICON.text}</span>` : ''}
        ${t.status === 'done' && t.completedAt ? `<span style="margin-left:auto">${rel(t.completedAt)}</span>` : ''}
      </div></div>`;
  }

  // ---------- overview ----------
  function tabOverview(a) {
    const pk = a._signals?.packages || {}; const g = a._signals?.git || {};
    const statusSel = (k) => `<select class="input sm" data-status-field="${k}">${['done', 'partial', 'missing', 'n/a'].map((v) => `<option ${a[k]?.status === v ? 'selected' : ''}>${v}</option>`).join('')}</select>`;
    return `
      <div class="verdict ${isReady(a) ? 'ok' : ''}"><strong>${isReady(a) ? 'Ready for store submission once login + paywall are finished' : 'Assessment'}</strong>${fmt(a.readinessVerdict || '')}</div>
      <div class="sect"><h4>Monetization &amp; access <span class="muted" style="text-transform:none;letter-spacing:0;font-weight:400">— change a status from its dropdown</span></h4>
        <div class="status3">${['auth', 'paywall', 'ads'].map((k) => `<div>
          <div class="h"><span>${k === 'auth' ? 'Login / auth' : k === 'paywall' ? 'Paywall' : 'Ads'}</span>${statusSel(k)}</div>
          ${a[k]?.provider ? `<p style="margin-bottom:6px"><b style="color:var(--text)">${esc(a[k].provider)}</b></p>` : ''}<p>${fmt(a[k]?.notes || '')}</p></div>`).join('')}</div></div>
      <div class="grid-2">
        <div class="panel"><div class="sect"><h4>${ICON.alert} Blockers &amp; risks</h4>${listEditor(a, 'blockers', 'bad', 'Add a blocker…')}</div></div>
        <div class="panel"><div class="sect"><h4>${ICON.note} Notes</h4>${listEditor(a, 'notes', '', 'Add a note…')}</div></div>
      </div>
      <div class="grid-2">
        <div class="panel"><div class="sect"><h4>Project</h4><dl class="kv">
          <dt>Folder</dt><dd class="mono" style="font-size:12px">${esc(a.path)}${a.codeDir ? `\\${esc(a.codeDir)}` : ''}</dd>
          <dt>Stack</dt><dd>${esc(a.stack || '—')}</dd>
          <dt>Backend</dt><dd>${esc(a.backend || '—')}</dd>
          <dt>Payments</dt><dd>${esc(a.paymentStrategy || '—')}</dd>
          <dt>Bundle ID</dt><dd>${esc(a.bundleId || '—')}</dd>
          <dt>GitHub</dt><dd>${g.remote ? `<a href="${esc(g.remote.replace(/\.git$/, ''))}" target="_blank" rel="noopener">${esc(g.remote)}</a>` : esc(a.github || 'No remote')}</dd>
          <dt>Branches</dt><dd>${(g.branches || []).map((b) => `<span class="tag" style="margin:0 4px 4px 0">${esc(b)}</span>`).join('') || '—'}</dd>
          <dt>Last file change</dt><dd>${a._signals?.lastFileChangeAt ? `<span class="mono" style="font-size:12px">${esc(a._signals.lastFileChanged)}</span> · ${rel(a._signals.lastFileChangeAt)}` : '—'}</dd>
          <dt>Detected SDKs</dt><dd>${['revenuecat', 'razorpay', 'clerk', 'supabase', 'stripe', 'admob', 'capacitor', 'sentry'].filter((k) => pk[k]).map((k) => `<span class="tag" style="margin:0 4px 4px 0">${esc(pk[k])}</span>`).join('') || '—'}</dd>
          <dt>Status file</dt><dd class="mono" style="font-size:12px">APP_STATUS.json · updated ${rel(a._statusUpdatedAt)}${a.updatedBy ? ` by ${esc(a.updatedBy)}` : ''}</dd>
        </dl></div></div>
        <div class="panel"><div class="sect"><h4>Env vars still missing</h4>${listEditor(a, 'envMissing', '', 'Add an env var name (never the value)…', true)}</div></div>
      </div>`;
  }
  function listEditor(a, key, cls, placeholder, mono) {
    const items = a[key] || [];
    return `<ul class="elist">${items.map((b, i) => `<li class="${cls}">${cls === 'bad' ? ICON.alert : ICON.dash}<span class="${mono ? 'mono' : ''}" style="${mono ? 'font-size:12px' : ''}">${esc(b)}</span><button class="x" data-list-rm="${key}:${i}" title="Remove">${ICON.x}</button></li>`).join('') || '<li style="background:none;color:var(--text-3)">Nothing here.</li>'}</ul>
      <div class="addrow"><input class="input" data-keep="add-${key}" data-list-input="${key}" placeholder="${esc(placeholder)}" /><button class="btn" data-list-add="${key}">${ICON.plus}Add</button></div>`;
  }

  // ---------- modules & scope (Dharma Setu MVP) ----------
  function tabModules(a) {
    const mods = [...(a.modules || [])].sort((x, y) => (y.mvp - x.mvp) || ((x.rank ?? 0) - (y.rank ?? 0)));
    if (!mods.length) return '<div class="empty">No modules recorded in APP_STATUS.json.</div>';
    const open = (name) => tasksOf(a).filter((t) => t.status !== 'done' && new RegExp(`^Module: ${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'm').test(t.description || '')).length;
    const mvp = mods.filter((m) => m.mvp);
    const card = (m) => `<div class="panel">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><h3 style="margin:0;font-size:16px">${esc(m.name)}</h3><span class="tag ${MODULE_TONE[m.status] || ''}">${esc(m.status)}</span></div>
        <p class="muted" style="font-size:12.5px;margin:8px 0">${esc(m.note || '')}</p>
        <div class="muted" style="font-size:12px">${open(m.name)} open board tasks · <code>${esc(m.target || m.current || '—')}</code></div></div>`;
    const sel = (m) => `<select class="input sm" style="width:auto" data-module-status="${esc(m.id)}" aria-label="Status of ${esc(m.name)}">${MODULE_STATUSES.map((s) => `<option ${m.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select>`;
    return `
      <div class="callout"><b>MVP scope:</b> ${mvp.map((m) => esc(m.name)).join(', ')} must work at launch. Everything else shows a "Coming soon" page until temples and partners are onboarded.</div>
      <div class="grid-2" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">${mvp.map(card).join('')}</div>
      <div class="panel"><div class="panel-head"><div><h2>Every module</h2><p class="muted">Change a module's launch status from its dropdown; it's saved to APP_STATUS.json.</p></div></div>
        <div style="overflow-x:auto"><table class="tbl"><thead><tr><th>Module</th><th>MVP</th><th>Status</th><th>Current</th><th>Target</th><th>Open tasks</th><th>Notes</th></tr></thead>
        <tbody>${mods.map((m) => `<tr style="cursor:default"><td><b>${esc(m.name)}</b></td><td>${m.mvp ? '<span class="tag ok">MVP</span>' : '<span class="muted">—</span>'}</td><td>${sel(m)}</td>
          <td><code>${esc(m.current || '—')}</code></td><td><code>${esc(m.target || '—')}</code></td><td class="mono">${open(m.name)}</td><td class="muted" style="font-size:12.5px">${esc(m.note || '')}</td></tr>`).join('')}</tbody></table></div></div>`;
  }

  // ---------- specifications (moved off the public site, R9) ----------
  function mdInline(s) {
    const codes = [];
    let h = esc(s).replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(c) - 1}\u0000`); // keep code spans out of bold/italic/link rules
    h = h.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    h = h.replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>');
    h = h.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    h = h.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '$1');
    return h.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[i]}</code>`);
  }
  function mdToHtml(src) {
    const lines = String(src || '').replace(/\r/g, '').split('\n');
    const isTable = (l) => /^\s*\|.*\|\s*$/.test(l);
    const isList = (l) => /^\s*([-*+]|\d+[.)])\s+/.test(l);
    const isStart = (l) => /^(#{1,6}\s|\s*```|\s*>)/.test(l) || isList(l) || isTable(l);
    const cells = (r) => r.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
    const out = []; let i = 0;
    while (i < lines.length) {
      const l = lines[i];
      if (/^\s*```/.test(l)) { const b = []; i++; while (i < lines.length && !/^\s*```/.test(lines[i])) b.push(lines[i++]); i++; out.push(`<pre><code>${esc(b.join('\n'))}</code></pre>`); continue; }
      const h = l.match(/^(#{1,6})\s+(.*)$/);
      if (h) { const n = Math.min(6, h[1].length + 1); out.push(`<h${n}>${mdInline(h[2].replace(/\s#+\s*$/, ''))}</h${n}>`); i++; continue; }
      if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
      if (isTable(l) && i + 1 < lines.length && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1])) {
        const head = cells(l); i += 2; const rows = [];
        while (i < lines.length && isTable(lines[i])) rows.push(cells(lines[i++]));
        out.push(`<div class="md-table"><table><thead><tr>${head.map((c) => `<th>${mdInline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${mdInline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
        continue;
      }
      if (/^\s*>/.test(l)) { const b = []; while (i < lines.length && /^\s*>/.test(lines[i])) b.push(lines[i++].replace(/^\s*>\s?/, '')); out.push(`<blockquote>${mdInline(b.join(' '))}</blockquote>`); continue; }
      if (isList(l)) {
        const tag = /^\s*\d/.test(l) ? 'ol' : 'ul'; const items = [];
        while (i < lines.length && isList(lines[i])) { const sub = lines[i].match(/^\s*/)[0].length >= 2; items.push(`<li${sub ? ' class="sub"' : ''}>${mdInline(lines[i].replace(/^\s*([-*+]|\d+[.)])\s+/, '').replace(/^\[( |x|X)\]\s*/, ''))}</li>`); i++; }
        out.push(`<${tag}>${items.join('')}</${tag}>`); continue;
      }
      if (!l.trim()) { i++; continue; }
      const b = [lines[i++].trim()];
      while (i < lines.length && lines[i].trim() && !isStart(lines[i])) b.push(lines[i++].trim());
      out.push(`<p>${mdInline(b.join(' '))}</p>`);
    }
    return out.join('');
  }
  async function loadSpecs(appId) {
    const sp = state.specs;
    if (sp.list || sp.loading) return;
    sp.loading = true; sp.error = null;
    if (STATIC) {
      try { const r = await fetch(`${STATIC.base}data/specs.json`, { cache: 'no-cache' }); const d = await r.json(); if (!r.ok) throw new Error(r.statusText); sp.list = d.specs.map(({ markdown, modifiedAt, ...meta }) => meta); for (const doc of d.specs) sp.docs[doc.id] = doc; }
      catch (e) { sp.error = e.message; }
      sp.loading = false; return render();
    }
    try { const r = await fetch(`/api/apps/${appId}/specs`); const d = await r.json(); if (!r.ok) throw new Error(d.error || r.statusText); sp.list = d.specs; }
    catch (e) { sp.error = e.message; }
    sp.loading = false; render();
  }
  async function openSpec(appId, id) {
    const sp = state.specs; sp.cur = id; render();
    if (sp.docs[id]) return;
    try { const r = await fetch(`/api/apps/${appId}/specs/${encodeURIComponent(id)}`); const d = await r.json(); if (!r.ok) throw new Error(d.error || r.statusText); sp.docs[id] = d; }
    catch (e) { sp.docs[id] = { error: e.message }; }
    render();
    const rd = $('.spec-reader'); if (rd) rd.scrollTop = 0;
  }
  function tabSpecs(a) {
    const sp = state.specs;
    if (!sp.list) { if (!sp.loading && !sp.error) setTimeout(() => loadSpecs(a.id)); return sp.error ? `<div class="empty">Specifications failed to load: ${esc(sp.error)}</div>` : '<div class="empty">Loading specifications…</div>'; }
    if (!sp.list.length) return '<div class="empty">No specification documents found in this project.</div>';
    const phases = [...new Map(sp.list.map((d) => [d.phaseNum, d.phase])).entries()].sort((x, y) => x[0] - y[0]);
    const list = sp.list.filter((d) => !sp.phase || String(d.phaseNum) === sp.phase).sort((x, y) => (x.phaseNum - y.phaseNum) || x.id.localeCompare(y.id));
    const cur = list.find((d) => d.id === sp.cur) || list[0];
    if (cur && sp.cur !== cur.id) setTimeout(() => openSpec(a.id, cur.id));
    const doc = cur && sp.docs[cur.id];
    let phase = null;
    const items = list.map((d) => { const head = d.phase !== phase ? `<div class="spec-phase">${esc((phase = d.phase))}</div>` : ''; return `${head}<button class="spec-item ${cur && d.id === cur.id ? 'active' : ''}" data-spec="${esc(d.id)}"><b>${esc(d.title)}</b>${d.subtitle ? `<small>${esc(d.subtitle)}</small>` : ''}</button>`; }).join('');
    const words = doc && doc.markdown ? doc.markdown.split(/\s+/).filter(Boolean).length : 0;
    return `
      <div class="callout"><b>Internal only.</b> These ${sp.list.length} specifications were removed from the public pages of the site (requested change R9). ${STATIC ? 'This is the copy taken when the dashboard was last published.' : `They are read live from <code>${esc(a.path)}</code>, so edits to the files show here.`}</div>
      <div class="board-bar"><select class="input sm" style="width:auto" data-spec-phase><option value="">All phases</option>${phases.map(([n, p]) => `<option value="${n}" ${sp.phase === String(n) ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select><span class="spacer"></span><span class="muted" style="font-size:12px">${list.length} documents</span></div>
      <div class="specs">
        <div class="panel spec-list">${items || '<div class="empty">No documents in this phase.</div>'}</div>
        <article class="panel spec-reader">${!cur ? '' : !doc ? '<div class="empty">Loading…</div>' : doc.error ? `<div class="empty">Couldn't open this document: ${esc(doc.error)}</div>`
          : `<p class="muted" style="font-size:12px;margin:0 0 14px">${esc(doc.phase)} · ${words.toLocaleString()} words · <code>${esc(doc.path)}</code> · changed ${rel(doc.modifiedAt)}</p><div class="md">${mdToHtml(doc.markdown)}</div>`}</article>
      </div>`;
  }

  // ---------- payments ----------
  function tabPayments(a) {
    const sec = (key, label, logo, cls) => {
      const steps = a[key] || [];
      if (!steps.length) return '';
      const done = steps.filter((s) => s.done).length;
      return `<div class="panel">
        <div class="prov-head"><h3><span class="prov-logo ${cls}">${logo}</span>${label}</h3>
          <div style="display:flex;align-items:center;gap:10px;min-width:220px"><div class="bar"><i style="width:${(done / steps.length) * 100}%;background:var(--ok)"></i></div><span class="mono" style="font-size:12px">${done}/${steps.length}</span></div></div>
        <ol class="steps">${steps.map((s, i) => `<li class="${s.done ? 'done' : ''}"><button class="stepno" data-step="${key}:${i}:${s.done ? 0 : 1}" title="${s.done ? 'Mark as not done' : 'Mark as done'}"><span>${i + 1}</span>${ICON.check}</button>
          <div><b>${esc(String(s.title).replace(/^\d+\.\s*/, ''))}</b><p>${fmt(s.detail)}</p>${s.done && s.doneAt ? `<p class="muted" style="font-size:11.5px;margin-top:4px">Done ${rel(s.doneAt)}</p>` : ''}</div></li>`).join('')}</ol></div>`;
    };
    const rz = sec('razorpaySteps', a.type === 'hybrid' ? 'Razorpay — website' : 'Razorpay integration', 'R', 'rz');
    const rc = sec('revenueCatSteps', a.type === 'hybrid' ? 'RevenueCat — Android / iOS app' : 'RevenueCat integration', 'RC', 'rc');
    return `<div class="callout"><b>Payment strategy:</b> ${esc(a.paymentStrategy || 'Not decided')}. Tick each step as you finish it; progress is saved to APP_STATUS.json.</div>${rz}${rc}${!rz && !rc ? '<div class="empty">No payment steps recorded.</div>' : ''}`;
  }

  // ---------- checklist ----------
  function tabChecklist(a) {
    const c = a.storeChecklist || {};
    const items = CHECK_ITEMS.map(([k, label, hint, mobileOnly]) => {
      const na = (mobileOnly && isWeb(a)) || (k === 'realAdIds' && a.ads?.status === 'n/a');
      return { k, label, hint, na, v: c[k] };
    });
    const counted = items.filter((i) => !i.na);
    const gates = [['auth', 'Login / auth'], ['paywall', 'Paywall'], ['ads', 'Ads']];
    const done = counted.filter((i) => i.v === true).length + gates.filter(([k]) => a[k]?.status === 'done' || a[k]?.status === 'n/a').length;
    const total = counted.length + gates.length;
    return `
      <div class="panel"><div class="panel-head"><div><h2>Launch readiness</h2><p class="muted">${done} of ${total} launch gates complete — click an item to toggle it</p></div>
        <div style="display:flex;align-items:center;gap:10px;min-width:240px"><div class="bar"><i style="width:${(done / total) * 100}%;background:${progressColor((done / total) * 100)}"></i></div><span class="mono" style="font-size:12px">${Math.round((done / total) * 100)}%</span></div></div>
        <div class="checklist">
          ${gates.map(([k, l]) => `<a class="ck" href="#/app/${esc(a.id)}/overview">${mark(a[k]?.status)}<span class="ckl"><b>${l}</b><small>${esc(a[k]?.status || '—')} · ${esc((a[k]?.provider || '').slice(0, 48))}</small></span></a>`).join('')}
          ${items.map((i) => i.na ? `<div class="ck static">${mark('n/a')}<span class="ckl"><b>${i.label}</b><small>Not applicable to ${typeLabel(a).toLowerCase()}</small></span></div>`
            : `<button class="ck" data-check="${i.k}:${i.v === true ? 0 : 1}">${boolMark(i.v)}<span class="ckl"><b>${i.label}</b><small>${i.hint}</small></span></button>`).join('')}
        </div></div>
      ${isWeb(a) ? '<div class="callout">This is a web app: launch on its own domain first (Vercel) with Razorpay. A store app would need a native shell with real native value and Apple/Google in-app billing for digital goods.</div>' : ''}`;
  }

  // ---------- activity ----------
  function tabActivity(a) {
    const f = state.activityFilter;
    const all = events(a).filter((e) => f === 'all' || e.kind === f).sort((x, y) => new Date(y.at) - new Date(x.at)).slice(0, 80);
    return `<div class="panel"><div class="panel-head"><div><h2>Activity</h2><p class="muted">Status changes (dashboard, CLI and agents) and git commits</p></div>
      <select class="input sm" data-activity-filter><option value="all" ${f === 'all' ? 'selected' : ''}>Everything</option><option value="status" ${f === 'status' ? 'selected' : ''}>Status changes</option><option value="git" ${f === 'git' ? 'selected' : ''}>Commits</option></select></div>
      <ul class="timeline">${all.map((e) => `<li class="${e.kind}"><time>${new Date(e.at).toLocaleString()} · ${e.kind === 'git' ? `commit ${esc(e.by)}` : esc(e.by || '')}</time>${esc(e.msg)}</li>`).join('') || '<li>No activity yet.</li>'}</ul></div>`;
  }

  // ======================================================================
  // MODALS
  // ======================================================================
  function openModal(html, onMount) {
    const m = $('#modal'); m.innerHTML = html; m.hidden = false;
    onMount && onMount(m);
    const first = m.querySelector('[autofocus]') || m.querySelector('input,textarea,select');
    first && first.focus();
  }
  function closeModal() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; }

  function taskModal(appId, taskId, defaults = {}) {
    const a = appById(appId) || state.apps[0];
    const t = taskId ? tasksOf(a).find((x) => x.id === taskId) : null;
    const v = t || { title: '', description: '', status: defaults.status || 'todo', priority: 'medium', category: 'feature', due: '' };
    const appPicker = !t && !defaults.lockApp;
    openModal(`<form class="modal" id="taskForm" autocomplete="off">
      <div class="modal-head"><h3>${t ? 'Edit task' : 'New task'}</h3>${t ? `<small>${esc(t.id)}</small>` : ''}</div>
      <div class="modal-body">
        ${appPicker ? `<div class="field"><label>App</label><select class="input" name="app">${state.apps.map((x) => `<option value="${esc(x.id)}" ${x.id === a.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>` : `<div class="modal-meta">${esc(a.name)}</div>`}
        <div class="field"><label>Title</label><input class="input title-input" name="title" required value="${esc(v.title)}" placeholder="What needs to be done?" autofocus /></div>
        <div class="row c4">
          <div class="field"><label>Status</label><select class="input" name="status">${COLS.map((c) => `<option value="${c.id}" ${v.status === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}</select></div>
          <div class="field"><label>Priority</label><select class="input" name="priority">${PRIOS.map((p) => `<option value="${p}" ${v.priority === p ? 'selected' : ''}>${p[0].toUpperCase() + p.slice(1)}</option>`).join('')}</select></div>
          <div class="field"><label>Category</label><select class="input" name="category">${CATS.map((c) => `<option value="${c}" ${v.category === c ? 'selected' : ''}>${c[0].toUpperCase() + c.slice(1)}</option>`).join('')}</select></div>
          <div class="field"><label>Due date</label><input class="input" type="date" name="due" value="${esc(v.due || '')}" /></div>
        </div>
        <div class="field"><label>Details</label><textarea class="input" name="description" rows="6" placeholder="Notes, acceptance criteria, file paths, commands…">${esc(v.description || '')}</textarea></div>
        ${t ? `<div class="modal-meta">Created ${rel(t.createdAt)} · updated ${rel(t.updatedAt)}${t.completedAt ? ` · completed ${rel(t.completedAt)}` : ''}${t.source ? ` · source: ${esc(t.source)}` : ''}</div>` : ''}
      </div>
      <div class="modal-foot">
        ${t ? `<button type="button" class="btn danger" data-modal-del>${ICON.trash}Delete</button>` : ''}
        <span class="spacer"></span><span class="modal-meta hide-sm">Ctrl+Enter to save</span>
        <button type="button" class="btn" data-modal-close>Cancel</button>
        <button type="submit" class="btn primary">${t ? 'Save changes' : 'Create task'}</button>
      </div></form>`, (m) => {
      const form = $('#taskForm', m);
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(form));
        const target = d.app || a.id; delete d.app;
        d.due = d.due || null;
        try {
          if (t) { await patchTask(a.id, t.id, d); toast('Task saved'); }
          else { await api('POST', `/api/apps/${target}/tasks`, d); toast(`Task added to ${appById(target)?.name}`); }
          closeModal();
        } catch (err) { toast(`Could not save: ${err.message}`); }
      });
      const del = $('[data-modal-del]', m);
      if (del) del.addEventListener('click', async () => {
        if (!confirm(`Delete "${t.title}"?`)) return;
        try { await api('DELETE', `/api/apps/${a.id}/tasks/${t.id}`); toast('Task deleted'); closeModal(); } catch (err) { toast(err.message); }
      });
    });
  }

  function appModal(a) {
    openModal(`<form class="modal" id="appForm" autocomplete="off" style="width:min(720px,100%)">
      <div class="modal-head"><h3>Edit app details</h3><small>${esc(a.id)}</small></div>
      <div class="modal-body">
        <div class="row c2">
          <div class="field"><label>Name</label><input class="input" name="name" value="${esc(a.name)}" /></div>
          <div class="field"><label>Version</label><input class="input" name="version" value="${esc(a.version || '')}" /></div>
        </div>
        <div class="field"><label>Description</label><textarea class="input" name="description" rows="2" style="min-height:60px">${esc(a.description || '')}</textarea></div>
        <div class="row c2">
          <div class="field"><label>Progress — <span id="pv">${a.progress || 0}</span>%</label><input type="range" name="progress" min="0" max="100" step="1" value="${a.progress || 0}" /></div>
          <div class="field"><label>Stage</label><select class="input" name="stage">${STAGES.map((s) => `<option value="${s.id}" ${stageOf(a) === s.id ? 'selected' : ''}>${s.label}</option>`).join('')}</select></div>
        </div>
        <label class="checkbox"><input type="checkbox" name="onlyAuthAndPaywallLeft" ${isReady(a) ? 'checked' : ''} />MVP is feature-complete — only login + paywall left (shows in "Ready for the App Store")</label>
        <div class="row c2">
          <div class="field"><label>Bundle ID / package</label><input class="input" name="bundleId" value="${esc(a.bundleId || '')}" /></div>
          <div class="field"><label>Last activity</label><input class="input" type="date" name="lastActivity" value="${esc(a.lastActivity || '')}" /></div>
        </div>
        <div class="field"><label>Payment strategy</label><textarea class="input" name="paymentStrategy" rows="2" style="min-height:60px">${esc(a.paymentStrategy || '')}</textarea></div>
        <div class="field"><label>Readiness assessment</label><textarea class="input" name="readinessVerdict" rows="5">${esc(a.readinessVerdict || '')}</textarea></div>
      </div>
      <div class="modal-foot"><span class="spacer"></span><button type="button" class="btn" data-modal-close>Cancel</button><button type="submit" class="btn primary">Save</button></div>
    </form>`, (m) => {
      const form = $('#appForm', m);
      $('[name=progress]', form).addEventListener('input', (e) => { $('#pv').textContent = e.target.value; });
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(form));
        d.onlyAuthAndPaywallLeft = !!form.onlyAuthAndPaywallLeft.checked;
        d.progress = Number(d.progress);
        d._note = 'edited app details';
        try { await patchApp(a.id, d); toast('App details saved'); closeModal(); } catch (err) { toast(err.message); }
      });
    });
  }

  // ======================================================================
  // EVENTS
  // ======================================================================
  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-act],[data-open-task],[data-href],[data-qadd],[data-advance],[data-del-task],[data-step],[data-check],[data-list-add],[data-list-rm],[data-modal-close],[data-spec],.kcard');
    if (!el) return;
    if (e.target.closest('[data-stop]') && !el.matches('[data-stop],a')) return;
    const r = state.route; const a = r.view === 'app' ? appById(r.id) : null;
    try {
      if (el.dataset.modalClose != null) return closeModal();
      if (el.dataset.act === 'new-task') return taskModal(a ? a.id : (state.tasks.app || state.apps[0]?.id), null, { lockApp: !!a });
      if (el.dataset.act === 'edit-app' && a) return appModal(a);
      if (el.dataset.act === 'toggle-done') { state.showAllDone = !state.showAllDone; return render(); }
      if (el.dataset.openTask) { const [aid, tid] = el.dataset.openTask.split(':'); return taskModal(aid, tid); }
      if (el.dataset.href) { location.hash = el.dataset.href; return; }
      if (el.dataset.qadd) { state.qadd = state.qadd === el.dataset.qadd ? null : el.dataset.qadd; return render(); }
      if (el.dataset.advance && a) {
        e.stopPropagation();
        const t = tasksOf(a).find((x) => x.id === el.dataset.advance);
        const next = { backlog: 'todo', todo: 'in-progress', 'in-progress': 'done', blocked: 'in-progress' }[t.status];
        await patchTask(a.id, t.id, { status: next }); return toast(`Moved to ${COL_LABEL[next]}`);
      }
      if (el.dataset.delTask && a) {
        e.stopPropagation();
        const t = tasksOf(a).find((x) => x.id === el.dataset.delTask);
        if (!confirm(`Delete "${t.title}"?`)) return;
        await api('DELETE', `/api/apps/${a.id}/tasks/${t.id}`); return toast('Task deleted');
      }
      if (el.dataset.spec && a) return openSpec(a.id, el.dataset.spec);
      if (el.dataset.step && a) { const [list, i, d] = el.dataset.step.split(':'); await api('PATCH', `/api/apps/${a.id}/steps`, { list, index: Number(i), done: d === '1' }); return toast(d === '1' ? 'Step completed' : 'Step reopened'); }
      if (el.dataset.check && a) { const [k, v] = el.dataset.check.split(':'); await patchApp(a.id, { storeChecklist: { [k]: v === '1' }, _note: `checklist: ${k} ${v === '1' ? 'done' : 'not done'}` }); return; }
      if (el.dataset.listAdd && a) return listAdd(a, el.dataset.listAdd);
      if (el.dataset.listRm && a) {
        const [key, i] = el.dataset.listRm.split(':'); const arr = [...(a[key] || [])]; const [removed] = arr.splice(Number(i), 1);
        await patchApp(a.id, { [key]: arr, _note: `removed from ${key}: ${removed}` }); return toast('Removed');
      }
      if (el.classList.contains('kcard') && a) return taskModal(a.id, el.dataset.task);
    } catch (err) { toast(`Error: ${err.message}`); }
  });

  async function listAdd(a, key) {
    const inp = $(`[data-list-input="${key}"]`); const v = inp.value.trim(); if (!v) return;
    inp.value = '';
    await patchApp(a.id, { [key]: [...(a[key] || []), v], _note: `added to ${key}: ${v}` });
    toast('Added');
  }

  document.addEventListener('change', async (e) => {
    const el = e.target; const r = state.route; const a = r.view === 'app' ? appById(r.id) : null;
    try {
      if (el.dataset.bfilter && el.tagName === 'SELECT') { state.board[el.dataset.bfilter] = el.value; return render(); }
      if (el.dataset.tfilter && el.tagName === 'SELECT') { state.tasks[el.dataset.tfilter] = el.value; return render(); }
      if (el.dataset.taskStatus) { const [aid, tid] = el.dataset.taskStatus.split(':'); await patchTask(aid, tid, { status: el.value }); return toast(`Moved to ${COL_LABEL[el.value]}`); }
      if (el.dataset.statusField && a) { await patchApp(a.id, { [el.dataset.statusField]: { status: el.value }, _note: `${el.dataset.statusField} → ${el.value}` }); return toast('Status updated'); }
      if (el.hasAttribute('data-activity-filter')) { state.activityFilter = el.value; return render(); }
      if (el.hasAttribute('data-spec-phase')) { state.specs.phase = el.value; state.specs.cur = null; return render(); }
      if (el.dataset.moduleStatus && a) { await api('PATCH', `/api/apps/${a.id}/modules/${encodeURIComponent(el.dataset.moduleStatus)}`, { status: el.value }); return toast('Module status updated'); }
    } catch (err) { toast(`Error: ${err.message}`); }
  });
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.dataset.bfilter === 'q') { state.board.q = el.value; render(); }
    if (el.dataset.tfilter === 'q') { state.tasks.q = el.value; render(); }
  });
  document.addEventListener('keydown', async (e) => {
    const el = e.target;
    if (e.key === 'Escape') { if (!$('#modal').hidden) return closeModal(); if (state.qadd) { state.qadd = null; return render(); } }
    if (el.dataset?.qaddInput && e.key === 'Enter') {
      e.preventDefault(); const v = el.value.trim(); if (!v) return;
      el.value = '';
      try { await api('POST', `/api/apps/${state.route.id}/tasks`, { title: v, status: el.dataset.qaddInput, top: true }); toast('Task added'); } catch (err) { toast(err.message); }
      return;
    }
    if (el.dataset?.listInput && e.key === 'Enter') { e.preventDefault(); const a = appById(state.route.id); if (a) listAdd(a, el.dataset.listInput); return; }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && el.closest('#taskForm')) { e.preventDefault(); $('#taskForm').requestSubmit(); return; }
    if (e.key === 'Enter' && el.classList?.contains('kcard')) { const a = appById(state.route.id); if (a) taskModal(a.id, el.dataset.task); return; }
    const typing = /INPUT|TEXTAREA|SELECT/.test(el.tagName);
    if (!STATIC && !typing && $('#modal').hidden && (e.key === 'n' || e.key === 'N') && !e.ctrlKey && !e.metaKey) {
      const a = state.route.view === 'app' ? appById(state.route.id) : null;
      e.preventDefault(); taskModal(a ? a.id : state.apps[0]?.id, null, { lockApp: !!a });
    }
  });
  $('#modal').addEventListener('mousedown', (e) => { if (e.target.id === 'modal') closeModal(); });

  // ---------- drag & drop ----------
  let ph = null;
  document.addEventListener('dragstart', (e) => {
    const card = e.target.closest?.('.kcard'); if (!card) return;
    state.drag = card.dataset.task; card.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', state.drag);
  });
  document.addEventListener('dragend', () => {
    $$('.kcard.dragging').forEach((c) => c.classList.remove('dragging'));
    $$('.col.drag-over').forEach((c) => c.classList.remove('drag-over'));
    ph?.remove(); ph = null; state.drag = null;
  });
  document.addEventListener('dragover', (e) => {
    const body = e.target.closest?.('[data-drop]'); if (!body || !state.drag) return;
    e.preventDefault(); e.dataTransfer.dropEffect = 'move';
    $$('.col.drag-over').forEach((c) => c !== body.parentElement && c.classList.remove('drag-over'));
    body.parentElement.classList.add('drag-over');
    if (!ph) { ph = document.createElement('div'); ph.className = 'drop-ph'; }
    const cards = $$('.kcard:not(.dragging)', body);
    const after = cards.find((c) => { const r = c.getBoundingClientRect(); return e.clientY < r.top + r.height / 2; });
    if (after) body.insertBefore(ph, after); else { const more = $('.col-more', body); body.insertBefore(ph, more || null); }
  });
  document.addEventListener('drop', async (e) => {
    const body = e.target.closest?.('[data-drop]'); if (!body || !state.drag) return;
    e.preventDefault();
    const a = appById(state.route.id); const tid = state.drag; const status = body.dataset.drop;
    const siblings = [...body.children].filter((c) => c.classList.contains('kcard') && !c.classList.contains('dragging') || c === ph);
    const idx = siblings.indexOf(ph);
    const ord = (el) => tasksOf(a).find((t) => t.id === el?.dataset?.task)?.order;
    const prev = ord(siblings[idx - 1]); const next = ord(siblings[idx + 1]);
    let order = prev != null && next != null ? (prev + next) / 2 : prev != null ? prev + 1 : next != null ? next - 1 : Date.now();
    ph?.remove(); ph = null;
    const t = tasksOf(a).find((x) => x.id === tid);
    if (!t) return;
    const moved = t.status !== status;
    Object.assign(t, { status, order }); render(); // optimistic
    try { await patchTask(a.id, tid, moved ? { status, order } : { order }); if (moved) toast(`Moved to ${COL_LABEL[status]}`); }
    catch (err) { toast(`Could not move: ${err.message}`); }
  });

  // ---------- chrome ----------
  function closeSidebar() { $('#sidebar').classList.remove('open'); $('#scrimSide').hidden = true; }
  $('#menu').addEventListener('click', () => { $('#sidebar').classList.add('open'); $('#scrimSide').hidden = false; });
  $('#scrimSide').addEventListener('click', closeSidebar);
  $('#theme').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('lc-theme', next); } catch { /* ignore */ }
  });
  $('#rescan').addEventListener('click', async (e) => {
    const b = e.currentTarget; b.classList.add('spin');
    try { const r = await fetch('/api/rescan', { method: 'POST' }); applySnapshot(await r.json()); toast('Rescanned all apps'); } catch { toast('Rescan failed'); } finally { b.classList.remove('spin'); }
  });
  let toastT;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2400); }

  // ---------- live data ----------
  function applySnapshot(snap) { state.apps = snap.apps || []; state.lastSync = Date.now(); render(); }
  function upsert(app, fromServer = true) {
    const i = state.apps.findIndex((a) => a.id === app.id);
    if (i >= 0) state.apps[i] = app; else state.apps.push(app);
    state.lastSync = Date.now();
    if (state.drag) return; // don't re-render mid-drag
    render();
    if (fromServer && Date.now() > state.selfUntil) toast(`${app.name} updated`);
  }
  function setLive(on) { const l = $('#live'); l.classList.toggle('on', on); l.classList.toggle('off', !on); }
  if (!STATIC) setInterval(() => { if (state.lastSync) $('#liveText').textContent = `Live · synced ${rel(state.lastSync)}`; }, 5000);
  async function loadStatic() {
    try {
      const r = await fetch(`${STATIC.base}data/snapshot.json`, { cache: 'no-cache' });
      if (!r.ok) throw new Error(r.statusText);
      applySnapshot(await r.json());
      setLive(true); $('#liveText').textContent = `Snapshot · published ${rel(STATIC.publishedAt)}`;
    } catch (e) { setLive(false); $('#liveText').textContent = 'Snapshot failed to load'; $('#view').innerHTML = `<div class="empty">The dashboard data failed to load (${esc(e.message)}). Refresh the page in a moment.</div>`; }
  }
  function connect() {
    if (STATIC) return loadStatic();
    const es = new EventSource('/api/events');
    es.addEventListener('snapshot', (e) => { applySnapshot(JSON.parse(e.data)); setLive(true); $('#liveText').textContent = 'Live · synced just now'; });
    es.addEventListener('app', (e) => upsert(JSON.parse(e.data), true));
    es.onerror = () => { setLive(false); $('#liveText').textContent = 'Reconnecting…'; };
    es.onopen = () => setLive(true);
  }
  state.route = parseRoute();
  connect();
})();
