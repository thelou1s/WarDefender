/* ===========================================================================
   Light Defender ENGINE — editor shell logic
   Classic script (file:// friendly). Data comes from i18n.js + data.js.
   =========================================================================== */
(function () {
  'use strict';

  const CAT = window.WD_I18N;
  const DATA = window.WD_DATA || {};
  const STORE = 'wd.engine.i18n.v1', GAME_BUNDLE = 'wardefender.i18n', GAME_LANG = 'wardefender.lang';
  const TARGET = 'zh-Hans';          // 默认目标语言
  const SOURCE = CAT.meta.source || 'en';

  /* ------------------------------------------------------------------ state */
  const S = {
    doc: null,            // working copy of the catalog
    lang: TARGET,
    sel: null,
    q: '',
    group: 'all',
    chips: new Set(),
    edits: {},            // { lang: { key: text } } — only deviations from the catalog
    added: [],            // languages created in the editor
    removed: [],          // language ids hidden by the user
    savedAt: 0,
    synced: null,         // last exported bundle signature
    opts: Object.assign({ padRing: 'auto', follow: 'hide', zoom: 1 }, DATA.optsDefaults || {}), // see src/04-opts.js
  };

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const wide = (s) => { let w = 0; for (const ch of String(s || '')) w += /[\u2e80-\u9fff\uff00-\uffef\u3000-\u303f]/.test(ch) ? 2 : 1; return w; };
  const tokens = (s) => (String(s || '').match(/\{[a-zA-Z0-9_]+\}/g) || []).sort().join('|');

  /* ------------------------------------------------------------- bootstrap */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function load() {
    S.doc = clone(CAT);
    // normalise: every key gets a `t` map
    S.doc.keys.forEach((k) => { k.t = k.t || {}; });
    const raw = localStorage.getItem(STORE);
    if (raw) {
      try {
        const saved = JSON.parse(raw);
        S.edits = saved.edits || {};
        S.added = saved.added || [];
        S.removed = saved.removed || [];
        S.lang = saved.lang || TARGET;
        S.synced = saved.synced || null;
        if (saved.opts && typeof saved.opts === 'object') Object.assign(S.opts, saved.opts);
        if (saved.groups) {
          const byId = Object.fromEntries(CAT.groups.map((g) => [g.id, g]));
          saved.groups.forEach((g) => { if (!byId[g.id]) S.doc.groups.push(g); });
        }
        if (saved.languages) {
          saved.languages.forEach((L) => {
            if (!S.doc.languages.find((x) => x.id === L.id)) S.doc.languages.push(L);
          });
        }
      } catch (e) { console.warn('bad saved state', e); }
    }
    applyEdits();
  }

  function applyEdits() {
    Object.keys(S.edits).forEach((lang) => {
      const map = S.edits[lang];
      Object.keys(map).forEach((key) => {
        const k = keyById(key);
        if (k) k.t[lang] = map[key];
      });
    });
  }

  function persist() {
    S.edits = {};
    S.doc.keys.forEach((k) => {
      const lang = S.lang === SOURCE ? null : S.lang;
      Object.keys(k.t).forEach((L) => {
        if (L === SOURCE) return;
        const orig = (CAT.keys.find((c) => c.k === k.k) || { t: {} }).t[L];
        if ((k.t[L] || '') !== (orig || '')) (S.edits[L] = S.edits[L] || {})[k.k] = k.t[L];
      });
    });
    // keep edits of languages that are not currently active too
    localStorage.setItem(STORE, JSON.stringify({
      v: 1, lang: S.lang, edits: S.edits, added: S.added, removed: S.removed,
      synced: S.synced, opts: S.opts, at: Date.now(),
    }));
    S.savedAt = Date.now();
    markSaved();
  }

  const keyById = (id) => S.doc.keys.find((k) => k.k === id);
  const keyByIdAll = () => { const m = new Map(); S.doc.keys.forEach((k) => m.set(k.k, k)); return m; };
  const langs = () => S.doc.languages.filter((L) => !S.removed.includes(L.id));
  const langMeta = (id) => S.doc.languages.find((L) => L.id === id) || { id, name: id, native: id };
  const groupName = (id) => (S.doc.groups.find((g) => g.id === id) || { name: id }).name;

  function val(id, lang) {
    const k = keyById(id);
    if (!k) return '';
    if (lang === SOURCE) return k.en;
    return k.t[lang] || '';
  }

  /* ------------------------------------------------------------ diagnostics */
  function diag(k, lang) {
    const v = lang === SOURCE ? k.en : (k.t[lang] || '');
    const out = { missing: false, long: false, token: false, same: false, w: 0 };
    if (!v.trim()) { out.missing = true; return out; }
    out.w = wide(v);
    if (k.max && out.w > k.max) out.long = true;
    if (lang !== SOURCE) {
      if (tokens(v) !== tokens(k.en)) out.token = true;
      if (/[a-zA-Z\u4e00-\u9fff]/.test(k.en) && v.trim() === k.en.trim()) out.same = true;
    }
    return out;
  }

  function coverage(lang) {
    let done = 0, tok = 0;
    S.doc.keys.forEach((k) => {
      const d = diag(k, lang);
      if (!d.missing) done++;
      if (d.token) tok++;
    });
    return { done, total: S.doc.keys.length, pct: Math.round((done / S.doc.keys.length) * 100), tok };
  }

  /* ------------------------------------------------------------------- rail */
  const TABS = [
    { id: 'lang', name: '语言', sub: 'Language', icon: 'lang', live: true },
    { id: 'numbers', name: '数值', sub: 'Numbers', icon: 'calc' },
    { id: 'assets', name: '资源', sub: 'Assets', icon: 'cube' },
    { id: 'models', name: '模型', sub: 'Models', icon: 'model' },
    { id: 'audio', name: '音频', sub: 'Audio', icon: 'wave' },
    { id: 'runtime', name: '运行', sub: 'Runtime', icon: 'play' },
  ];
  const ICONS = {
    lang: '<path d="M2 3h7M5.5 3v10M2 8h7c0 3-2 5-5 5"/><path d="M9 8c0 3 2 5 5 5"/>',
    calc: '<rect x="2.5" y="2" width="11" height="12" rx="1"/><path d="M4.5 5h7M4.5 8h2M8 8h3.5M4.5 11h2M8 11h3.5"/>',
    cube: '<path d="M8 2l5.5 3v6L8 14l-5.5-3V5z"/><path d="M2.5 5L8 8l5.5-3M8 8v6"/>',
    model: '<path d="M8 2l5.5 3v6L8 14l-5.5-3V5z"/><path d="M8 8v6M2.5 5L8 8l5.5-3"/><circle cx="8" cy="7" r="1.2"/>',
    wave: '<path d="M2 8h2l2-5 3 10 2-5h3"/>',
    play: '<circle cx="8" cy="8" r="6"/><path d="M6.5 5.5l4 2.5-4 2.5z"/>',
    tower: '<path d="M5 14V6h6v8z"/><path d="M4 6h8M6.5 6V3h3v3"/>',
    monster: '<path d="M4 12V7a4 4 0 118 0v5z"/><path d="M4 12l-1 2M12 12l1 2M6 8h.01M10 8h.01"/>',
    map: '<path d="M2 4l4-1.5L10 4l4-1.5v10L10 14l-4-1.5L2 14z"/><path d="M6 2.5v10M10 4v10"/>',
    card: '<rect x="2" y="3" width="12" height="10" rx="1"/><path d="M2 6h12M5 9h4"/>',
    flag: '<path d="M4 14V2M4 3h7l-1.5 2L11 7H4"/>',
    gear: '<circle cx="8" cy="8" r="2.2"/><path d="M8 2v1.6M8 12.4V14M2 8h1.6M12.4 8H14M3.8 3.8l1.1 1.1M11.1 11.1l1.1 1.1M12.2 3.8l-1.1 1.1M4.9 11.1l-1.1 1.1"/>',
    hint: '<circle cx="8" cy="8" r="6"/><path d="M8 7v4M8 5v.01"/>',
    skull: '<path d="M4 8a4 4 0 118 0c0 1.4-.8 2-1 3H5c-.2-1-1-1.6-1-3z"/><path d="M6 13h4"/>',
    crown: '<path d="M2.5 12L4 5l3 3 1-4 1 4 3-3 1.5 7z"/>',
    page: '<rect x="3" y="2" width="10" height="12" rx="1"/><path d="M5.5 5h5M5.5 8h5M5.5 11h3"/>',
  };
  const icon = (n, cls) => `<svg class="${cls || 'ico'}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ICONS.gear}</svg>`;

  function buildRail() {
    const rail = $('#rail');
    rail.innerHTML = '';
    TABS.forEach((t) => {
      const b = el('button', t.live ? '' : 'soon');
      b.dataset.tab = t.id;
      b.innerHTML = `${icon(t.icon)}<span>${t.name}<small>${t.sub}</small></span>`;
      b.onclick = () => showTab(t.id);
      rail.appendChild(b);
    });
    const sp = el('div', 'spacer'); rail.appendChild(sp);
    rail.appendChild(el('div', 'tip', '编辑结果自动存本机<br>“应用到游戏”写回 index.html'));
    showTab('lang');
  }

  function showTab(id) {
    $$('.rail button').forEach((b) => b.classList.toggle('on', b.dataset.tab === id));
    $$('.tab').forEach((s) => { s.hidden = s.dataset.tab !== id; });
    location.hash = id;
    if (id === 'numbers') { renderNumbers(); renderOpts(); }
    if (id === 'assets') { renderAssets(); renderOpts(); }
    if (id === 'models') renderModels();
    if (id === 'audio') renderAudio();
    if (id === 'runtime') renderRuntime();
    wrapSheets($('.pane'));
  }

  /* ------------------------------------------------------------- lang list */
  function renderLangs() {
    const list = $('#langList');
    list.innerHTML = '';
    langs().forEach((L) => {
      const cov = coverage(L.id);
      const li = el('li', L.id === S.lang ? 'on' : '');
      li.innerHTML =
        `<span class="nm">${esc(L.native || L.name)}</span>` +
        `<span class="cov">${cov.pct}%</span>` +
        `<span class="nt">${esc(L.id)}${L.role === 'source' ? ' · 源语言' : ''}</span>` +
        `<span class="bar"><i style="width:${cov.pct}%"></i></span>` +
        (L.role === 'source' ? '<span class="src-tag">SOURCE</span>' : '');
      li.onclick = () => {
        if (S.lang === L.id) return;
        S.lang = L.id;
        S.sel = null;
        persist();
        renderLangs(); renderTable(); renderInspector(); renderStats();
      };
      list.appendChild(li);
    });
  }

  /* ----------------------------------------------------------- key table UI */
  function rowPass(k) {
    const lane = S.lang === SOURCE ? SOURCE : S.lang;
    const d = diag(k, lane);
    if (S.chips.size) {
      let ok = false;
      if (S.chips.has('missing') && d.missing) ok = true;
      if (S.chips.has('long') && d.long) ok = true;
      if (S.chips.has('token') && d.token) ok = true;
      if (S.chips.has('same') && d.same) ok = true;
      if (!ok) return false;
    }
    if (S.group !== 'all' && k.g !== S.group) return false;
    if (S.q) {
      const q = S.q.toLowerCase();
      const hay = (k.k + ' ' + k.en + ' ' + (k.t[lane] || '') + ' ' + (k.where || '')).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  function renderTable() {
    const body = $('#keyRows');
    body.innerHTML = '';
    const lane = S.lang;
    const rows = S.doc.keys.filter(rowPass);
    if (!rows.length) {
      const tr = el('tr');
      tr.innerHTML = `<td colspan="5" class="empty-row">没有匹配的键${S.q ? '：' + esc(S.q) : ''}</td>`;
      body.appendChild(tr);
      updateChipCounts(); return;
    }
    const frag = document.createDocumentFragment();
    rows.forEach((k) => {
      const d = diag(k, lane);
      const tr = el('tr', (S.sel === k.k ? 'on ' : '') + (d.missing ? 'missing' : ''));
      tr.dataset.key = k.k;
      const dotCls = d.missing ? 'miss' : d.token ? 'bad' : d.long ? 'warn' : 'ok';
      const keyPath = k.k.split('.');
      tr.innerHTML =
        `<td class="c-st"><i class="dot ${dotCls}"></i></td>` +
        `<td class="c-key"><span class="k-key">${keyPath.slice(0, -1).map(esc).join('<i>.</i>')}<i>.</i><b>${esc(keyPath[keyPath.length - 1])}</b></span>` +
        `${d.same ? '<span class="tagpill fuzzy">=EN</span>' : ''}${d.token ? '<span class="tagpill tok">TOKEN</span>' : ''}</td>` +
        `<td class="c-en" title="${esc(k.en)}">${esc(k.en)}</td>` +
        `<td class="c-tgt"><div class="tgt-cell"><input data-key="${esc(k.k)}" value="${esc(d.missing ? '' : k.t[lane] || '')}" placeholder="${esc(k.en)}" spellcheck="false"></div></td>` +
        `<td class="c-len"><div class="len ${d.long ? 'bad' : d.w > (k.max || 99) * 0.8 ? 'warn' : ''}">` +
        `<span class="track"><i style="width:${Math.min(100, (d.w / (k.max || 40)) * 100)}%"></i></span>${d.w}</div></td>`;
      tr.onclick = (e) => {
        if (e.target.tagName === 'INPUT') { selectKey(k.k, false, true); return; }
        selectKey(k.k, false, true);
      };
      tr.ondblclick = () => focusRowEditor(k.k);
      frag.appendChild(tr);
    });
    body.appendChild(frag);
    updateChipCounts();
    syncStatus();
  }

  function focusRowEditor(id) {
    const inp = $(`#keyRows input[data-key="${CSS.escape(id)}"]`);
    if (inp) { inp.focus(); inp.select(); }
  }

  function cellOf(id) {
    const tr = $(`#keyRows tr[data-key="${CSS.escape(id)}"]`);
    if (!tr) return null;
    return {
      tr,
      dot: $('.dot', tr),
      len: $('.len', tr),
      input: $('input', tr),
    };
  }

  function repaintRow(k) {
    const c = cellOf(k.k);
    if (!c) return;
    const d = diag(k, S.lang);
    c.tr.classList.toggle('missing', d.missing);
    c.dot.className = 'dot ' + (d.missing ? 'miss' : d.token ? 'bad' : d.long ? 'warn' : 'ok');
    const keyCell = $('.c-key', c.tr);
    const pills = `${d.same ? '<span class="tagpill fuzzy">=EN</span>' : ''}${d.token ? '<span class="tagpill tok">TOKEN</span>' : ''}`;
    keyCell.innerHTML = keyPathHtml(k.k) + pills;
    c.len.className = 'len ' + (d.long ? 'bad' : d.w > (k.max || 99) * 0.8 ? 'warn' : '');
    c.len.innerHTML = `<span class="track"><i style="width:${Math.min(100, (d.w / (k.max || 40)) * 100)}%"></i></span>${d.w}`;
  }

  function keyPathHtml(k) {
    const p = k.split('.');
    return `<span class="k-key">${p.slice(0, -1).map(esc).join('<i>.</i>')}<i>.</i><b>${esc(p[p.length - 1])}</b></span>`;
  }

  function setValue(id, text, opts) {
    const k = keyById(id);
    if (!k) return;
    if (S.lang === SOURCE) { k.en = text; } else { k.t[S.lang] = text; }
    if (!opts || !opts.silent) { persist(); repaintRow(k); renderInspector(); updateChipCounts(); renderLangs(); renderStats(); syncStatus(); }
  }

  /* --------------------------------------------------------------- inspector */
  function selectKey(id, focus, fromUser) {
    S.sel = id;
    if (fromUser && typeof isMob === 'function' && isMob()) setMobPane('insp');   // phone: jump to the editor pane
    $$('#keyRows tr').forEach((tr) => tr.classList.toggle('on', tr.dataset.key === id));
    renderInspector();
    if (focus) focusRowEditor(id);
    const k = keyById(id);
    if (k) $('#stKey').textContent = k.k;
  }

  const SAMPLE = { n: 5, r: '7.4', d: '36', hp: '120', cost: '130', boss: 'Bone Giant', name: 'Skeleton', biome: 'Frostfall' };

  function preview(k) {
    const lane = S.lang;
    const txt = (id, vars) => subst(val(id, lane) || keyById(id).en, Object.assign({}, SAMPLE, vars));
    const g = k.g;
    if (g === 'menu' || g === 'towers') {
      const tw = k.k.startsWith('tower.') ? k.k.split('.')[1] : 'archer';
      const name = txt('tower.' + tw + '.name');
      const d1 = txt('tower.' + tw + '.desc1'), d2 = txt('tower.' + tw + '.desc2');
      return `<div class="pv-card"><div class="t">${esc(name)}</div><div class="d">${esc(k.k === 'menu.title' ? txt('menu.title') : d1 + ' ' + d2)}</div>` +
        `<div class="btns"><span class="pv-btn">${esc(txt('card.upgrade'))}</span><span class="pv-btn">${esc(txt('card.sell'))}</span></div></div>`;
    }
    if (g === 'hud' || g === 'flow' || g === 'tip') {
      const line = subst(val(k.k, lane) || k.en, Object.assign({}, SAMPLE, { name: 'Skeleton', boss: 'Bone Giant' }));
      const second = k.g === 'hud' ? txt('hud.onRoad') : k.g === 'tip' ? txt('mon.skel.tip') : txt('hud.wave');
      return `<div class="pv-plate"><div class="l1">${esc(line)}</div><div class="l2">${esc(second)}</div></div>`;
    }
    if (g === 'ui' || g === 'hint') {
      return `<div class="pv-card"><div class="d">${esc(txt('hint.desktop.build'))} · ${esc(txt('hint.desktop.pick'))}</div>` +
        `<div class="btns"><span class="pv-btn">${esc(txt('ui.pause'))}</span><span class="pv-btn">${esc(txt('ui.speed'))}</span><span class="pv-btn">${esc(txt(k.k))}</span></div></div>`;
    }
    if (g === 'biomes' || g === 'card') {
      const bio = k.k.startsWith('biome.') ? subst(val(k.k, lane), SAMPLE) : 'Frostfall';
      return `<div class="pv-card"><div class="t">${esc(txt('card.title'))}</div><div class="d">${esc(subst(val('card.flavor', lane) || keyById('card.flavor').en, { biome: bio }))}</div></div>`;
    }
    return `<div class="pv-card"><div class="d">${esc(subst(val(k.k, lane) || k.en, SAMPLE))}</div></div>`;
  }

  function subst(t, vars) {
    return String(t || '').replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] != null ? vars[k] : m));
  }

  function renderInspector() {
    const k = keyById(S.sel);
    const wrap = $('#inspMain'), empty = $('#inspEmpty');
    if (!k) { wrap.hidden = true; empty.hidden = false; $('#inspCount').textContent = ''; return; }
    wrap.hidden = false; empty.hidden = true;

    const lane = S.lang;
    const d = diag(k, lane);
    const src = k.en;
    const cur = lane === SOURCE ? '' : (k.t[lane] || '');
    const others = langs().filter((L) => L.id !== lane && L.id !== SOURCE);
    $('#inspCount').textContent = keyById(S.sel) ? `${S.doc.keys.filter(rowPass).length} / ${S.doc.keys.length}` : '';

    const checks = [];
    checks.push(`<div class="check ${d.missing ? 'fail' : 'pass'}"><span class="glyph">${d.missing ? '✕' : '✓'}</span><span>${d.missing ? '尚未翻译' : '已填写'}</span></div>`);
    checks.push(`<div class="check ${d.token ? 'fail' : 'pass'}"><span class="glyph">${d.token ? '✕' : '✓'}</span><span>占位符一致 · ${esc(tokens(src) ? tokens(src).split('|').join(' ') : '无')}</span></div>`);
    checks.push(`<div class="check ${d.long ? 'fail' : 'pass'}"><span class="glyph">${d.long ? '!' : '✓'}</span><span>长度 ${d.w}${k.max ? ' / 上限 ' + k.max : '（无上限）'}</span></div>`);
    if (d.same) checks.push(`<div class="check info"><span class="glyph">i</span><span>与英文相同，可能还没本地化</span></div>`);

    wrap.innerHTML = `
      <div class="ins-block">
        <div class="ins-label">键</div>
        <div class="ins-key"><span>${esc(k.k)}</span><button class="btn tiny ghost" data-act="copykey">复制</button></div>
      </div>
      <div class="ins-block">
        <div class="ins-label">上下文</div>
        <div class="ins-meta"><b>${esc(groupName(k.g))}</b> · ${esc(k.where || '')}<br>长度上限 <b>${k.max || '—'}</b> 字符</div>
      </div>
      <div class="ins-block">
        <div class="ins-label">英文（源）</div>
        <div class="src-box">${esc(src)}</div>
      </div>
      <div class="ins-block">
        <div class="ins-label">译文 · ${esc(langMeta(lane).native)}<span class="ins-count ${d.long ? 'bad' : ''}" id="insLen">${d.w}${k.max ? ' / ' + k.max : ''}</span></div>
        <textarea class="editor" id="insEditor" spellcheck="false" placeholder="填写 ${esc(langMeta(lane).native)} 译文…">${esc(cur)}</textarea>
        <div class="ins-row">
          <button class="btn tiny ghost" data-act="copyen">复制英文</button>
          <button class="btn tiny ghost" data-act="clear">清空</button>
          <button class="btn tiny ghost" data-act="restore">恢复仓库值</button>
        </div>
      </div>
      <div class="ins-block">
        <div class="ins-label">校验</div>
        <div class="checklist">${checks.join('')}</div>
      </div>
      <div class="ins-block">
        <div class="ins-label">游戏内预览</div>
        <div class="preview">${preview(k)}<div class="pv-note">样例行用假数据代入占位符，${lane === SOURCE ? '当前是源语言' : '用于判断换行与截断'}</div></div>
      </div>
      ${others.length ? `<div class="ins-block"><div class="ins-label">其他语言</div><div class="others">` +
        others.map((L) => {
          const v = val(k.k, L.id);
          return `<div class="other-lang"><span>${esc(L.native)}</span><em class="${v ? '' : 'none'}">${v ? esc(v) : '（未翻译）'}</em></div>`;
        }).join('') + '</div></div>' : ''}
    `;

    const ed = $('#insEditor');
    ed.addEventListener('input', () => {
      setValue(k.k, ed.value);
      const dd = diag(k, lane);
      const cnt = $('#insLen');
      cnt.textContent = dd.w + (k.max ? ' / ' + k.max : '');
      cnt.className = 'ins-count ' + (dd.long ? 'bad' : '');
      const inp = $(`#keyRows input[data-key="${CSS.escape(k.k)}"]`);
      if (inp && inp.value !== ed.value) inp.value = ed.value;
    });
    ed.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') ed.blur();
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); ed.blur(); }
    });

    $$('[data-act]', wrap).forEach((b) => {
      b.onclick = () => {
        const act = b.dataset.act;
        if (act === 'copykey') copyText(k.k);
        if (act === 'copyen') { setValue(k.k, src); renderInspector(); }
        if (act === 'clear') { setValue(k.k, ''); renderInspector(); }
        if (act === 'restore') {
          const orig = (CAT.keys.find((c) => c.k === k.k) || { t: {} }).t[lane] || '';
          setValue(k.k, orig); renderInspector();
        }
      };
    });
  }

  /* ------------------------------------------------------------------ stats */
  function renderStats() {
    const cov = coverage(S.lang);
    const missing = S.doc.keys.filter((k) => diag(k, S.lang).missing).length;
    const long = S.doc.keys.filter((k) => diag(k, S.lang).long).length;
    const tok = S.doc.keys.filter((k) => diag(k, S.lang).token).length;
    const dirty = localStorage.getItem(STORE) ? '待同步' : '未改动';
    $('#stats').innerHTML =
      `<div class="stat"><b>${S.doc.keys.length}</b><span>strings</span></div>` +
      `<div class="stat"><b>${langs().length}</b><span>languages</span></div>` +
      `<div class="stat ${cov.pct >= 100 ? 'good' : ''}"><b>${cov.pct}%</b><span>${esc(langMeta(S.lang).native)}</span></div>` +
      `<div class="stat ${missing ? 'dirty' : 'good'}"><b>${missing}</b><span>missing</span></div>` +
      `<div class="stat ${tok ? 'dirty' : ''}"><b>${tok}</b><span>token</span></div>` +
      `<div class="stat"><b>${long}</b><span>too long</span></div>`;
  }

  function updateChipCounts() {
    const lane = S.lang;
    const n = { missing: 0, long: 0, token: 0, same: 0 };
    S.doc.keys.forEach((k) => {
      const d = diag(k, lane);
      if (d.missing) n.missing++;
      if (d.long) n.long++;
      if (d.token) n.token++;
      if (d.same) n.same++;
    });
    $$('#chips .chip').forEach((c) => {
      const id = c.dataset.chip;
      const badge = $(`[data-n="${id}"]`, c);
      if (badge) badge.textContent = n[id] || 0;
      c.classList.toggle('on', S.chips.has(id));
    });
  }

  function syncStatus() {
    const cov = coverage(S.lang);
    $('#stLang').textContent = S.lang;
    $('#stKey').textContent = S.sel || '—';
    $('#stTarget').textContent = `${langMeta(S.lang).native} · ${cov.done}/${cov.total}`;
  }

  function markSaved() {
    const n = $('#stSave');
    n.textContent = '已保存 ' + new Date().toLocaleTimeString('zh-CN', { hour12: false });
  }

  /* ------------------------------------------------------------------- toasts */
  function toast(msg, kind, sub) {
    const t = el('div', 'toast ' + (kind || ''), esc(msg) + (sub ? `<small>${esc(sub)}</small>` : ''));
    $('#toasts').appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateY(4px)'; t.style.transition = 'all .25s'; }, 3200);
    setTimeout(() => t.remove(), 3600);
  }

  function copyText(t) {
    navigator.clipboard.writeText(t).then(() => toast('已复制到剪贴板', 'ok'), () => toast('复制失败', 'bad'));
  }

  /* -------------------------------------------------------------- bulk actions */
  function fillMissing() {
    let n = 0;
    S.doc.keys.forEach((k) => {
      if (diag(k, S.lang).missing) { if (S.lang !== SOURCE) { k.t[S.lang] = k.en; n++; } }
    });
    persist(); renderTable(); renderInspector(); updateChipCounts(); renderLangs(); renderStats();
    toast(`已用英文补全 ${n} 个缺失键`, 'ok', '记得再逐条本地化');
  }

  /* ------------------------------------------------------------------ export */
  function bundle() {
    // Same shape the game runtime reads (src/05-i18n.js) and catalog.py emits.
    const out = { version: 1, source: SOURCE, generated: new Date().toISOString(), languages: [], strings: {}, opts: Object.assign({}, S.opts) };
    langs().forEach((L) => {
      const map = {};
      S.doc.keys.forEach((k) => { const v = L.id === SOURCE ? k.en : (k.t[L.id] || ''); if (v) map[k.k] = v; });
      out.strings[L.id] = map;
      out.languages.push({ id: L.id, name: L.name, native: L.native, dir: L.dir || 'ltr', renderer: L.renderer || 'system', role: L.role || (L.id === SOURCE ? 'source' : 'target') });
    });
    return out;
  }

  function download(name, text, mime) {
    const blob = new Blob([text], { type: mime || 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  function exportModal() {
    const b = bundle();
    const json = JSON.stringify(b, null, 1);
    const js = '/* Light Defender strings — generated by tools/engine */\nwindow.WD_STRINGS = ' + JSON.stringify(b) + ';\n';
    modal('导出', `
      <h4>当前语言 · ${esc(langMeta(S.lang).native)}</h4>
      <p>${S.doc.keys.length} 个键，覆盖率 ${coverage(S.lang).pct}%。</p>
      <h4>导出选项</h4>
      <ul>
        <li><b>全部语言 JSON</b> — <code>wardefender.i18n.json</code>，可再导入</li>
        <li><b>游戏包</b> — <code>03-strings.js</code>：直接放进 <code>src/</code> 后重新构建 index.html</li>
        <li><b>单语言 JSON</b> — 便于交给译者</li>
      </ul>
      <pre>${esc(json.slice(0, 420))}…</pre>
    `, [
      { label: '单语言 JSON', act: () => { download(`strings.${S.lang}.json`, JSON.stringify({ lang: S.lang, strings: b.languages[S.lang] }, null, 1)); } },
      { label: '全部语言 JSON', act: () => { download('wardefender.i18n.json', json); S.synced = hash(json); persist(); } },
      { label: '游戏包 03-strings.js', kind: 'primary', act: () => { download('03-strings.js', js, 'text/javascript;charset=utf-8'); S.synced = hash(json); persist(); toast('已导出 03-strings.js', 'ok', '放进 src/ 再跑 python3 tools/build.py'); } },
    ]);
  }

  function hash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h); }

  /* ------------------------------------------------------------------- apply */
  // Where the game lives: /game when served by serve.py, ../index.html on file://
  // Params beat localStorage and the baked defaults, so this is the one path that always shows the
  // sliders exactly as they are — even when the engine page and the game live on different origins.
  function gameURL(lang) {
    // relative on purpose: works on file://, on serve.py and on Pages (/WarDefender/tools/engine/)
    const base = '../../index.html';
    const q = ['lang=' + encodeURIComponent(lang || S.lang)];
    const o = S.opts || {};
    if (o.padRing) q.push('padring=' + encodeURIComponent(o.padRing));
    if (o.follow) q.push('follow=' + encodeURIComponent(o.follow));
    if (o.camFollow) q.push('camfollow=' + encodeURIComponent(o.camFollow));
    if (o.zoom) q.push('zoom=' + encodeURIComponent(o.zoom));
    for (const k of ['volMusic', 'volAmb', 'volSfx']) {
      if (o[k] !== undefined) q.push(k.toLowerCase() + '=' + (+o[k]).toFixed(2).replace(/\.?0+$/, '') || '0');
    }
    return base + '?' + q.join('&');
  }

  function playGame() {
    // The point of this button is "see the strings I am editing right now", so the
    // bundle goes into localStorage first — that is the overlay the game reads.
    const b = bundle();
    try {
      localStorage.setItem(GAME_BUNDLE, JSON.stringify(b));
      localStorage.setItem(GAME_LANG, S.lang);
      localStorage.setItem('wardefender.opts', JSON.stringify(Object.assign({}, S.opts, { __v: DATA.version || '', __t: Date.now() })));
    } catch (e) {}
    S.synced = hash(JSON.stringify(b));
    persist();
    const url = gameURL(S.lang);
    const w = window.open(url, '_blank');
    if (w) { try { w.opener = null; } catch (e) {} }
    toast('已在新的标签页打开游戏', 'ok', `${langMeta(S.lang).native} · 音量/圆圈/镜头已写进链接，一定按当前设置开局`);
    if (!w) toast('新标签页被拦住了', 'bad', '允许弹窗，或手动打开 ' + url);
  }

  async function applyToGame() {
    const b = bundle();
    const json = JSON.stringify(b);
    localStorage.setItem('wardefender.i18n', json);
    localStorage.setItem('wardefender.lang', S.lang);
    pushOpts();
    S.synced = hash(json);
    persist();

    let wrote = false;
    try {
      const r = await fetch('http://127.0.0.1:8787/apply', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ bundle: b, lang: S.lang }),
      });
      wrote = r.ok;
    } catch (e) { wrote = false; }

    if (wrote) {
      toast('已写回 src/03-strings.js 并重建 index.html', 'ok', '刷新游戏页面即可看到新文案');
    } else {
      modal('已写入本机 · 需要写回源码时', `
        <p>译文已存进浏览器 localStorage（<code>wardefender.i18n</code>，当前语言 <code>${esc(S.lang)}</code>），
        <b>游戏启动时会读取它</b>，所以刷新 <code>index.html</code> 就能看到效果。</p>
        <h4>要把改动固化到源码（推荐）</h4>
        <pre>python3 tools/engine/serve.py          # 终端 1
open http://127.0.0.1:8787/            # 在这个页面里编辑</pre>
        <p>页面通过本地服务运行时，点“应用到游戏”会直接写 <code>src/03-strings.js</code> 并调用
        <code>tools/build.py</code> 重建 <code>index.html</code>，改动就进了仓库。</p>
        <h4>或者手动</h4>
        <pre>导出 → 游戏包 03-strings.js → 放进 src/ → python3 tools/build.py</pre>
      `, [{ label: '知道了', kind: 'primary', act: () => {} }]);
    }
    syncStatus(); renderStats();
  }

  /* ------------------------------------------------------------------ modal */
  function modal(title, body, actions) {
    const bg = el('div', 'modal-bg');
    const m = el('div', 'modal');
    m.innerHTML = `<h3>${esc(title)}</h3><div class="body">${body}</div>`;
    const foot = el('div', 'foot');
    (actions || []).forEach((a) => {
      const b = el('button', 'btn ' + (a.kind === 'primary' ? 'primary' : 'ghost'), esc(a.label));
      b.onclick = () => { a.act && a.act(); close(); };
      foot.appendChild(b);
    });
    m.appendChild(foot);
    bg.appendChild(m);
    bg.onclick = (e) => { if (e.target === bg) close(); };
    document.body.appendChild(bg);
    function close() { bg.remove(); }
    document.addEventListener('keydown', function esc2(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc2); } });
  }

  /* --------------------------------------------------------- other modules */
  function renderNumbers() {
    const T = DATA.towers || {}, M = DATA.monsters || {}, E = DATA.economy || {}, R = DATA.roster || {};
    const rows = (obj, cols, fmt) => Object.values(obj).map((r) => `<tr>${cols.map((c) => `<td class="${typeof r[c] === 'number' ? 'num' : 'name'}">${esc(fmt ? fmt(c, r[c]) : r[c])}</td>`).join('')}</tr>`).join('');
    $('#numbersBody').innerHTML = `
      <table class="sheet"><caption>塔 · 每级成本 / 射程 / 伤害 / 间隔</caption>
        <thead><tr><th>塔</th><th>成本</th><th>射程</th><th>伤害</th><th>间隔</th><th>特殊</th></tr></thead>
        <tbody>${Object.values(T).map((t) => `<tr>
          <td class="name">${esc(t.name)}<span class="dim"> · ${esc(t.id)}</span></td>
          <td class="num">${t.cost.join(' / ')}</td><td class="num">${t.range.join(' / ')}</td>
          <td class="num">${t.dmg.join(' / ')}</td><td class="num">${t.rate.join(' / ')}</td>
          <td class="dim">${[t.splash && 'splash ' + t.splash.join('/'), t.jumps && 'jumps ' + t.jumps.join('/'), t.slow && 'slow ' + t.slow.join('/'), t.n && 'footmen ' + t.n.join('/'), t.minRange && 'min ' + t.minRange, t.air ? 'air' : '', t.ground ? 'ground' : ''].filter(Boolean).join(' · ') || '—'}</td>
        </tr>`).join('')}</tbody></table>

      <table class="sheet"><caption>经济与波次（src/62-game.js）</caption>
        <thead><tr><th>常量</th><th>值</th><th>含义</th></tr></thead>
        <tbody>${Object.entries(E).map(([k, v]) => `<tr><td class="name">${esc(k)}</td><td class="num">${v}</td><td class="dim">${esc(ECON_NOTE[k] || '')}</td></tr>`).join('')}</tbody></table>

      <div class="grid2">
        <table class="sheet"><caption>波次权重（ROSTER · 每行 20 种怪物）</caption>
          <thead><tr><th>怪物</th><th>成本</th><th>数量</th><th>间隔</th><th>解锁波</th><th>权重</th></tr></thead>
          <tbody>${Object.entries(R).map(([id, r]) => `<tr><td class="name">${esc((M[id] || {}).name || id)}</td><td class="num">${r[0]}</td><td class="num">${r[1]}–${r[2]}</td><td class="num">${r[3]}</td><td class="num">${r[4]}</td><td class="num">${r[5]}</td></tr>`).join('')}</tbody></table>

        <table class="sheet"><caption>怪物（27 种）</caption>
          <thead><tr><th>怪物</th><th>生命</th><th>速度</th><th>赏金</th><th>漏怪</th><th>伤害</th></tr></thead>
          <tbody>${Object.values(M).map((m) => `<tr><td class="name">${m.boss ? '★ ' : ''}${esc(m.name)}<span class="dim"> · ${esc(m.id)}</span></td>
            <td class="num">${m.hp}</td><td class="num">${m.spd}</td><td class="num">${m.bounty}</td><td class="num">${m.lives}</td><td class="num">${m.dmg}</td></tr>`).join('')}</tbody></table>
      </div>

      <div class="roadmap">
        <div class="step on"><i>1</i><span><b>只读预览</b>（当前）— 引擎页实时解析源码，展示全部数值表。</span></div>
        <div class="step"><i>2</i><span>就地编辑 + 校验（成本递增、射程 ≥ 最小射程、Boss 必须 ≥ 普通怪血量）。</span></div>
        <div class="step"><i>3</i><span>写回 <code>src/60-towers.js</code> / <code>61-monsters.js</code> / <code>62-game.js</code> 并自动重建单文件。</span></div>
        <div class="step"><i>4</i><span>热重载预览：右侧开一个 <code>index.html</code> iframe，改完立刻试玩。</span></div>
      </div>`;
  }

  const ECON_NOTE = {
    startGold: '开局金币', startLives: '开局生命（漏怪扣到 0 就失败）', waveBaseBudget: '每层第 1 波预算',
    waveBudgetStep: '每波预算增量', hpPerWave: '同层每波血量增幅', hpPerLevel: '每层血量增幅',
    levelPerWaves: '每层波数', pressClear: '无损清层时压力倍率', pressWin: '漏怪后的压力回落',
    goldWaveBase: '清波基础金币', goldWaveStep: '清波金币增量', goldLevelStep: '清层金币加成',
    waveGap: '波次间隔秒', buildTime: '建塔动画秒', refund: '卖出返还比例',
  };

  const monName = (id) => { const m = (DATA.monsters || {})[id]; const t = keyById('mon.' + id + '.name'); return (t && t.t[S.lang]) || (m && m.name) || id; };

  const ZOOM_STEPS = () => (DATA.zoomSteps && DATA.zoomSteps.length ? DATA.zoomSteps : [1]);
  const OPT_LABEL = { padRing: '圆圈', follow: '「跟随战场」按钮', zoom: '视野档位', camFollow: '镜头跟随' };
  const OPT_NOTE = {
    hide: '只管这个按钮：不显示。拖走视角后仍可用 0 / F 键、双击或重新选中塔位回到跟随视角',
    show: '只管这个按钮：视角被拖离战场时，右下角出现「跟随战场」按钮',
    follow: '镜头自动飘向打得最凶的地方（原版手感）。这是镜头会不会动，和上面的按钮无关',
    fixed: '默认。镜头钉在原地不动，只有你自己拖动 / 缩放它才动；适合长时间盯一个点位',
  };
  const OPT_LABELS = {
    follow: { hide: '1 不显示（默认）', show: '2 显示按钮' },
    camFollow: { follow: '1 跟随战场', fixed: '2 固定不跟随（默认）' },
    padRing: { auto: '1 悬停才显示', always: '2 始终显示（默认）' },
  };
  function segHTML(key, vals, cur, num) {
    return vals.map((v) => {
      const label = (OPT_LABELS[key] || {})[v] || String(v);
      return `<button type="button" class="seg-btn${String(v) === String(cur) ? ' on' : ''}" data-opt="${key}" data-v="${esc(String(v))}"${num ? ' data-num="1"' : ''}>${esc(label)}</button>`;
    }).join('');
  }
  const VOL_ROWS = [
    ['volMusic', '背景音乐', '循环播放 media/happy1.mp3，以及它后面那层程序化和弦；0 = 不放。'],
    ['volAmb', '背景音效', '环境铺底：风声、火声、低鸣；0 = 全静音。'],
    ['volSfx', '音效', '打击、金币、钟声、界面点按；0 = 全静音。'],
  ];
  const pct = (v) => Math.round(Math.max(0, Math.min(1, +v || 0)) * 100);
  function optStatusHTML() {
    const file = location.protocol === 'file:';
    const baked = DATA.optsDefaults || {};
    const dirty = Object.keys(S.opts).some((k) => String(S.opts[k]) !== String(baked[k]));
    const live = file
      ? '<b class="warn">当前是 file:// —— 和游戏页不共享存储</b>，实时同步不生效，请点「应用到游戏」后刷新游戏页'
      : '同一 origin 下打开着的游戏页会<b>立刻</b>跟随（音量/圆圈/镜头都不用刷新）';
    return `<p class="opt-status">${live}　·　固化到源码默认值：<b class="${dirty ? 'warn' : 'ok'}">${dirty ? '有改动未应用' : '已与源码一致'}</b>　·　同步键 <code>wardefender.opts</code>（构建号 ${esc(DATA.version || '?')}）</p>`;
  }
  function sliderHTML(key, label, note) {
    const v = pct(S.opts[key]);
    return `<tr>
      <td class="name">${esc(label)}<br><span class="dim">${esc(key)}</span></td>
      <td class="slider-cell">
        <input type="range" class="slider" data-vol="${key}" min="0" max="100" step="1" value="${v}" aria-label="${esc(label)}">
        <span class="slider-val${v === 0 ? ' off' : ''}" data-volval="${key}">${v === 0 ? '关闭' : v + '%'}</span>
      </td>
      <td class="dim">${esc(note)}</td>
    </tr>`;
  }
  // Wide tables scroll sideways on a phone instead of being squeezed to nothing.
  function unwrapSheets(root) {
    (root || document).querySelectorAll('div.tw').forEach((d) => {
      while (d.firstChild) d.parentNode.insertBefore(d.firstChild, d);
      d.remove();
    });
  }
  function wrapSheets(root) {
    if (!isMob()) { unwrapSheets(root); return; }   // desktop shows the plain tables
    (root || document).querySelectorAll('table.sheet').forEach((t) => {
      if (t.parentElement && t.parentElement.classList.contains('tw')) return;
      const d = document.createElement('div'); d.className = 'tw';
      t.parentNode.insertBefore(d, t); d.appendChild(t);
    });
  }

  // Mobile: one pane of the language page at a time (语言 / 键表 / 检查器).
  const MOB = window.matchMedia('(max-width: 860px)');
  function setMobPane(which) {
    const g = $('#langGrid'); if (!g) return;
    g.dataset.mob = which;
    $$('#langGrid .mobsw, .mobsw').length; // no-op; keep selectors simple
    document.querySelectorAll('.mobsw-btn').forEach((b) => b.classList.toggle('on', b.dataset.mob === which));
  }
  function mobPane() { const g = $('#langGrid'); return g ? g.dataset.mob : 'keys'; }
  function isMob() { return MOB.matches; }

  function renderNumsOpts() {
    const host = $('#numsOpts'); if (!host) return;
    const steps = ZOOM_STEPS(), mid = steps[Math.min(steps.length - 1, Math.floor((steps.length - 1) / 2))];
    host.innerHTML = `
      <div class="sheet opts-sheet">
        <table>
          <caption>界面与相机</caption>
          <thead><tr><th style="width:26%">项目</th><th style="width:40%">选值</th><th>说明</th></tr></thead>
          <tbody>
            <tr>
              <td class="name">「跟随战场」按钮<br><span class="dim">a</span></td>
              <td><div class="seg" id="followSeg">${segHTML('follow', ['hide', 'show'], S.opts.follow)}</div></td>
              <td class="dim">${esc(OPT_NOTE[S.opts.follow] || '')}</td>
            </tr>
            <tr>
              <td class="name">视野放大缩小<br><span class="dim">b</span></td>
              <td><div class="seg" id="zoomSeg">${segHTML('zoom', steps, S.opts.zoom, true)}</div></td>
              <td class="dim">允许的 ${steps.length} 个档位，越大越近；<b>${mid}</b> 是中间档（默认）。+ / − 键、滚轮与底栏按钮都按档位跳。</td>
            </tr>
            <tr>
              <td class="name">镜头跟随<br><span class="dim">c</span></td>
              <td><div class="seg" id="camFollowSeg">${segHTML('camFollow', ['follow', 'fixed'], S.opts.camFollow)}</div></td>
              <td class="dim">${esc(OPT_NOTE[S.opts.camFollow] || '')}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="sheet opts-sheet">
        <table>
          <caption>音量</caption>
          <thead><tr><th style="width:26%">项目</th><th style="width:40%">音量</th><th>说明</th></tr></thead>
          <tbody>${VOL_ROWS.map(([k, label, note]) => sliderHTML(k, label, note)).join('')}</tbody>
        </table>
        ${optStatusHTML()}
      </div>`;
    renderOptButtons();
    wrapSheets($('#numsOpts'));   // keep the option cards scrollable on a phone after every re-render
  }
  function renderOptButtons() {
    $$('.seg-btn[data-opt]').forEach((b) => {
      const k = b.dataset.opt;
      b.classList.toggle('on', b.dataset.num ? +b.dataset.v === +S.opts[k] : b.dataset.v === String(S.opts[k]));
    });
  }

  const PAD_RING_NOTE = {
    auto: '只有悬停 / 选中塔位时才出现',
    always: '默认。每个塔位都常亮一圈（含已建好的塔），一眼看出哪些是我方可交互的',
  };
  function renderOpts() {
    renderNumsOpts(); renderOptButtons(); wrapSheets($('#numsOpts'));
    const seg = $('#padRingSeg');
    if (!seg) return;
    $$('.seg-btn', seg).forEach((b) => b.classList.toggle('on', b.dataset.v === S.opts.padRing));
    const note = $('#padRingNote');
    if (note) note.textContent = PAD_RING_NOTE[S.opts.padRing] || '';
  }
  // Write the option set where a running game tab will pick it up without a reload. Same origin
  // (both served by serve.py) shares localStorage, so the game's storage listener wakes up.
  function pushOpts() {
    try {
      // __v lets the game drop a stored copy that predates the build it is running
      localStorage.setItem('wardefender.opts', JSON.stringify(Object.assign({}, S.opts, { __v: DATA.version || '', __t: Date.now() })));
      return true;
    } catch (e) { return false; }
  }

  function setVol(k, v) {
    const val = Math.max(0, Math.min(1, Math.round(+v) / 100));
    S.opts[k] = val; persist(); pushOpts();
    const out = $('[data-volval="' + k + '"]'), p = pct(val);
    if (out) { out.textContent = p === 0 ? '关闭' : p + '%'; out.classList.toggle('off', p === 0); }
    document.querySelectorAll('[data-vol="' + k + '"]').forEach((el) => { if (+el.value !== p) el.value = p; });
  }

  function setOpt(k, v) {
    const val = k === 'zoom' ? +v : v;
    if (S.opts[k] === val) return;
    S.opts[k] = val;
    persist(); pushOpts(); renderOpts();
    toast('已把「' + (OPT_LABEL[k] || k) + '」改为「' + (k === 'padRing' ? (val === 'always' ? '始终显示' : '默认') : k === 'follow' ? (val === 'show' ? '显示' : '不显示') : k === 'camFollow' ? (val === 'fixed' ? '固定不跟随' : '跟随战场') : val) + '」', 'ok', '点「应用到游戏」写进游戏，或「测试游戏」立刻看效果');
  }

  /* ------------------------------------------------------------------ models */
  const MODEL_KINDS = {
    tower: ['塔', 'Towers'], monster: ['怪物', 'Monsters'], unit: ['单位', 'Units'],
    structure: ['建筑', 'Structures'], terrain: ['地形', 'Terrains'],
    prop: ['道具', 'Props'], item: ['投射物', 'Projectiles'],
  };
  let modelKind = 'all', modelQuery = '';
  function renderModels() {
    const body = $('#modelsBody');
    if (!body) return;
    const list = (window.WD_MODELS || []).slice().sort((a, b) => {
      const ka = Object.keys(MODEL_KINDS).indexOf(a.kind), kb = Object.keys(MODEL_KINDS).indexOf(b.kind);
      return (ka < 0 ? 99 : ka) - (kb < 0 ? 99 : kb);
    });
    if (!list.length) {
      body.innerHTML = '<p class="dim">还没有模型清单。在仓库根目录运行 <code>node tools/engine/gen-models.js</code>，会生成 <code>models.js</code>、<code>models/thumbs/</code> 与 <code>models/glb/</code>。</p>';
      return;
    }
    const zh = (S.lang || '').startsWith('zh');
    const kLabel = (k) => { const x = MODEL_KINDS[k] || [k, k]; return zh ? x[0] : x[1]; };
    const kinds = Object.keys(MODEL_KINDS).filter((k) => list.some((m) => m.kind === k));
    const rows = list.map((m) => {
      const tx = zh ? m.zh : m.en;
      const hay = (m.id + ' ' + m.slug + ' ' + m.zh.name + ' ' + m.zh.desc + ' ' + m.en.name + ' ' + m.en.desc + ' ' + m.kind).toLowerCase();
      const size = m.size ? `${m.size[0]}×${m.size[1]}×${m.size[2]}` : '';
      const sceneBtn = m.kind === 'terrain' && m.scene
        ? `<button type="button" class="btn tiny ghost mbtn mscene-btn" data-scene="${esc(m.key)}" title="${zh ? '查看该地形上的模型放置列表' : 'Show the models placed on this terrain'}">${zh ? '场景' : 'Scene'} · ${m.scene.count}</button>`
        : '';
      return `<div class="mrow" data-kind="${esc(m.kind)}" data-q="${esc(hay)}">
        <img class="mthumb" src="models/thumbs/${esc(m.slug)}.png" alt="${esc(tx.name)}" width="64" height="64">
        <div class="mmeta">
          <div class="mname">${esc(tx.name)}<span class="mkind">${esc(kLabel(m.kind))}</span><span class="mstat">${m.tris} tris${size ? ' · ' + size : ''}</span></div>
          <div class="mdesc">${esc(tx.desc)}</div>
        </div>
        ${sceneBtn}
        <a class="btn tiny ghost mbtn" href="models/glb/${esc(m.slug)}.glb" download="${esc(m.slug)}.glb" title="下载 ${esc(m.slug)}.glb">导出 GLB</a>
      </div>`;
    }).join('');
    body.innerHTML = `
      <div class="models-tools">
        <div class="search"><input id="modelSearch" type="search" placeholder="搜索模型名称 / 简介…" autocomplete="off" value="${esc(modelQuery)}"></div>
        <div class="mchips" id="modelChips">
          <button type="button" class="mchip" data-mk="all">${zh ? '全部' : 'All'} · ${list.length}</button>
          ${kinds.map((k) => `<button type="button" class="mchip" data-mk="${k}">${esc(kLabel(k))} · ${list.filter((m) => m.kind === k).length}</button>`).join('')}
        </div>
        <span class="dim" id="modelCount"></span>
      </div>
      <div class="mlist" id="modelList">${rows}</div>`;
    const sync = () => {
      let n = 0;
      $$('#modelList .mrow').forEach((r) => {
        const okK = modelKind === 'all' || r.dataset.kind === modelKind;
        const okQ = !modelQuery || r.dataset.q.includes(modelQuery.trim().toLowerCase());
        const show = okK && okQ; r.hidden = !show; if (show) n++;
      });
      $('#modelCount').textContent = (zh ? '显示 ' : 'Showing ') + n + ' / ' + list.length;
      $$('#modelChips .mchip').forEach((b) => b.classList.toggle('on', b.dataset.mk === modelKind));
    };
    $('#modelSearch').addEventListener('input', (e) => { modelQuery = e.target.value; sync(); });
    $$('#modelChips .mchip').forEach((b) => { b.onclick = () => { modelKind = b.dataset.mk; sync(); }; });
    $$('#modelList .mscene-btn').forEach((b) => { b.onclick = () => showTerrainScene(b.dataset.scene); });
    sync();
  }

  // 场景描述：一张地形上摆放了哪些独立模型（坐标以地形 GLB 为原点，1 单位 = 1 格）
  function showTerrainScene(key) {
    const list = window.WD_MODELS || [];
    const terrain = list.find((m) => m.kind === 'terrain' && m.key === key);
    if (!terrain || !terrain.scene) { toast('没有这张地形的场景描述', 'warn'); return; }
    const sc = terrain.scene, zh = (S.lang || '').startsWith('zh');
    const byId = new Map(list.map((m) => [m.id, m]));
    const ids = Object.keys(sc.byModel).sort((a, b) => sc.byModel[b].length - sc.byModel[a].length || a.localeCompare(b));
    const nameOf = (id) => { const m = byId.get(id); if (!m) return id; return zh ? m.zh.name : m.en.name; };
    const rows = ids.map((id) => {
      const m = byId.get(id), pts = sc.byModel[id];
      const thumb = m ? `<img class="mthumb" src="models/thumbs/${esc(m.slug)}.png" alt="" width="64" height="64">` : '<span class="mthumb"></span>';
      const detail = pts.map((p) => `<tr><td class="num">${p.x.toFixed(2)}</td><td class="num">${p.y.toFixed(2)}</td><td class="num">${p.z.toFixed(2)}</td><td class="num">${p.rx.toFixed(3)} / ${p.ry.toFixed(3)} / ${p.rz.toFixed(3)}</td><td class="num">${p.s}</td></tr>`).join('');
      return `<div class="scrow">
        ${thumb}
        <div class="mmeta">
          <div class="mname">${esc(nameOf(id))}<span class="mkind">${esc(id)}</span><span class="mstat">×${pts.length}</span></div>
          <details><summary>${zh ? '查看放置坐标' : 'Show placements'} (${pts.length})</summary>
            <table class="sheet"><thead><tr><th>X</th><th>Y</th><th>Z</th><th>RX / RY / RZ (rad)</th><th>Scale</th></tr></thead><tbody>${detail}</tbody></table>
          </details>
        </div>
      </div>`;
    }).join('');
    const body = `
      <p style="margin-top:0">${zh ? '地形模型只包含地形本体（地面、崖壁、地层，不含建筑、道具与塔）。下面是该地形上摆放的模型描述列表，可据此在编辑好的地形上放置模型。' : 'The terrain model contains only the ground itself — no structures, props or towers. Below is the placement list describing which models sit on this terrain, so an engine can rebuild the scene on top of the terrain.'}</p>
      <p><b>${esc(terrain.zh.name)}</b> · ${zh ? '共' : 'total'} ${sc.count} ${zh ? '个模型' : 'models'} · ${sc.models} ${zh ? '种' : 'kinds'} · seed ${sc.seed} · index ${sc.index}</p>
      <p class="dim">${zh ? '坐标为地形规范化后的模型空间：x/z 居中，最低点 y = 0；旋转为弧度，scale 为统一缩放。' : 'Coordinates are in the normalized terrain model space: x/z centred, lowest point y = 0; rotations in radians; uniform scale.'}</p>
      <div class="mlist scList">${rows}</div>`;
    const download = () => {
      const blob = new Blob([JSON.stringify({ id: terrain.id, name: zh ? terrain.zh.name : terrain.en.name, ...sc }, null, 1)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'scene-' + key + '.json';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    };
    modal((zh ? '场景 · ' : 'Scene · ') + (zh ? terrain.zh.name : terrain.en.name), body, [
      { label: zh ? '下载场景 JSON' : 'Download scene JSON', act: download },
      { label: zh ? '关闭' : 'Close', kind: 'primary' },
    ]);
  }

  function renderAssets() {
    const B = DATA.biomes || [];
    $('#assetsBody').innerHTML = `
      <p style="color:var(--mute);font-size:11.5px;margin:-4px 0 14px">地形是程序化生成的：下面每张卡片的色板与 strata 直接来自 <code>src/29-biome.js</code>，改动即改变整张地图的基调。</p>
      ${B.map((b) => `
        <table class="sheet"><caption>${esc(b.name)} · ${esc(b.key)}</caption>
          <tbody>
            <tr><td class="name" style="width:120px">色板</td><td>${Object.entries(b.palette || {}).map(([k, v]) => `<span title="${esc(k)} ${v}" style="display:inline-block;width:16px;height:16px;margin:2px;background:${v};border:1px solid #0006;vertical-align:middle"></span>`).join('')}</td></tr>
            <tr><td class="name">地层 strata</td><td>${(b.strata || []).map((v) => `<span style="display:inline-block;width:26px;height:12px;background:${v};border:1px solid #0006"></span>`).join('')}</td></tr>
            <tr><td class="name">体量</td><td class="dim">relief ${(b.relief || []).join('/')} · 水坑 ${b.puddles} · 水塘 ${b.ponds} · 岩石 ${b.rocks} · 草丛 ${b.tufts} · 蛛网 ${b.webs}</td></tr>
            <tr><td class="name">植被</td><td class="dim">${(b.trees || []).map((t) => { const a = t.split(','); return `${a[0]} ×${a[1]} <span style="opacity:.6">h ${a[2]}–${a[3]}</span>`; }).join(' · ') || '—'}</td></tr>
            <tr><td class="name">怪物倾向</td><td class="dim">${Object.entries(b.mobs || {}).map(([k, v]) => `${monName(k)} ${v === 0 ? '（禁）' : '×' + v}`).join(' · ')}<br>Boss: ${(b.boss || []).map(monName).join('、')} · 首现 ${Object.entries(b.early || {}).map(([k, v]) => `${monName(k)}@${v}波`).join(' ')}</td></tr>
          </tbody></table>`).join('')}
      <div class="roadmap">
        <div class="step on"><i>1</i><span><b>只读预览</b>（当前）— 色板、地层、体量、植被、怪物倾向。</span></div>
        <div class="step"><i>2</i><span>调色板编辑器（取色器 + 明暗派生），即时生成预览缩略图。</span></div>
        <div class="step"><i>3</i><span>模型配方：树/岩/旗帜/怪物部件的几何与材质参数。</span></div>
        <div class="step"><i>4</i><span>位图字库与 HUD 贴图替换（含中日文系统字体回退预览）。</span></div>
      </div>`;
  }

  // ── 试听：直接用游戏自己的合成器（index.html 里加载的 src/80-audio.js）──────────
  const AUD = {
    ok() { return typeof AU !== 'undefined' && typeof AU.play === 'function'; },
    unlocked() { return this.ok() && AU.ready; },
    unlock() {
      if (!this.ok()) return false;
      if (!AU.ready) AU.unlock();
      AU.setMuted(false);
      try { AU.setAmbience({ fire: 0, wind: 0, tension: 0 }); } catch (e) { }   // keep the audition dry
      this.pump();
      return AU.ready;
    },
    pump() {                                   // AU.update 驱动尾音回收与环境声，试听时也要跑
      if (this._raf) return;
      let last = performance.now();
      const step = (t) => {
        const dt = Math.min(0.05, (t - last) / 1000); last = t;
        try { AU.update(dt); } catch (e) { }
        this._raf = requestAnimationFrame(step);
      };
      this._raf = requestAnimationFrame(step);
    },
    play(id) {
      if (!this.unlock()) return false;
      AU.play(id, 0, 1, 0.5);
      return true;
    },
  };
  window.__aud = AUD;

  function auditionHTML(id) {
    return `<button type="button" class="mini-btn" data-snd="${esc(id)}" title="试听 ${esc(id)}">▶</button>`;
  }

  // one preview element for the music row; created lazily so nothing loads until asked
  let musicEl = null;
  function auditionMusic(btn) {
    const src = '../../media/happy1.mp3';
    if (!musicEl) {
      musicEl = new Audio(src);
      musicEl.loop = false;
      musicEl.volume = Math.min(1, +((S.opts && S.opts.volMusic) || 1));
      musicEl.addEventListener('ended', () => { if (btn) btn.classList.remove('on'); });
      window.__audMusic = musicEl;              // for the harness: pokes the same element the row plays
    }
    if (musicEl.paused) {
      musicEl.volume = Math.min(1, +((S.opts && S.opts.volMusic) || 1));
      const pr = musicEl.play();
      if (pr && pr.catch) pr.catch(() => toast('浏览器拦了自动播放：再点一次'));
      if (btn) btn.classList.add('on');
    } else {
      musicEl.pause(); musicEl.currentTime = 0;
      if (btn) btn.classList.remove('on');
    }
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-snd]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const id = b.dataset.snd;
    if (AUD.play(id)) {
      b.classList.add('on');
      setTimeout(() => b.classList.remove('on'), 220);
    } else {
      toast('音频没解锁：先点一次页面再试');
    }
  });

  function renderAudio() {
    const A = DATA.audio || [];
    const auOk = AUD.ok();
    $('#audioBody').innerHTML = `
      <table class="sheet"><caption>背景音乐（循环）</caption>
        <thead><tr><th style="width:52px">试听</th><th>文件</th><th>时长</th><th>音量</th><th>触发</th></tr></thead>
        <tbody><tr><td><button type="button" class="mini-btn" id="sndMusic" title="试听 media/happy1.mp3">▶</button></td>
          <td class="name">media/happy1.mp3</td><td class="num">14.9 s</td><td class="num">${pct((DATA.optsDefaults && DATA.optsDefaults.volMusic) || 0)}</td>
          <td class="dim">声音开关打开时开始，关掉即停；切到后台自动暂停。文件由 <code>&lt;audio&gt;</code> 流式播放，<code>file://</code> 双击也能响。</td></tr></tbody></table>
      <table class="sheet"><caption>合成音效（31 个，全部 WebAudio 现场合成）</caption>
        <thead><tr><th style="width:52px">试听</th><th>名称</th><th>冷却 s</th><th>尾音 s</th><th>增益</th><th>并发档</th></tr></thead>
        <tbody>${A.map((a) => `<tr><td>${auditionHTML(a.id)}</td><td class="name">${esc(a.id)}</td><td class="num">${a.cooldown}</td><td class="num">${a.tail}</td><td class="num">${a.gain}</td><td class="num">${a.cap}</td></tr>`).join('')}</tbody></table>
      ${auOk ? `<p class="dim" style="margin:8px 2px 0;font-size:11px">试听用的是游戏自己的 <code>src/80-audio.js</code>：13 ms 起振、带混响与并发上限，和游戏里听到的一致。</p>`
             : `<p class="dim" style="margin:8px 2px 0;font-size:11px">音频模块没加载（<code>src/80-audio.js</code> 取不到），试听不可用。</p>`}
      <div class="roadmap">
        <div class="step on"><i>1</i><span><b>实时试听</b>（当前）— 点 ▶ 直接调游戏合成器发声，冷却/尾音/增益/并发上限只读。</span></div>
        <div class="step"><i>2</i><span>波形与包络可视化：每个音的 ADSR、滤波扫频曲线画出来。</span></div>
        <div class="step"><i>3</i><span>参数编辑并回写 <code>src/80-audio.js</code> 的 DEF 表。</span></div>
      </div>`;
    const m = $('#sndMusic', $('#audioBody'));
    if (m) m.addEventListener('click', (e) => { e.stopPropagation(); auditionMusic(m); });
  }


  function renderRuntime() {
    $('#runtimeBody').innerHTML = `
      <table class="sheet"><caption>启动参数（URL query）</caption>
        <thead><tr><th>参数</th><th>取值</th><th>作用</th></tr></thead>
        <tbody>
          <tr><td class="name">seed</td><td class="num">整数</td><td class="dim">固定随机种子，复现同一局</td></tr>
          <tr><td class="name">biome</td><td class="num">ashen / frost / fen / ember / dunes</td><td class="dim">指定地形</td></tr>
          <tr><td class="name">level</td><td class="num">0…</td><td class="dim">难度层数（每层 5 波）</td></tr>
          <tr><td class="name">k</td><td class="num">1…5</td><td class="dim">从第几波开始</td></tr>
          <tr><td class="name">ff</td><td class="num">秒</td><td class="dim">快进模拟</td></tr>
          <tr><td class="name">phase</td><td class="num">play / clear / crumble / rise / defeat</td><td class="dim">直接进入某个阶段</td></tr>
          <tr><td class="name">manual</td><td class="num">0 / 1</td><td class="dim">是否由玩家指挥</td></tr>
          <tr><td class="name">lang</td><td class="num">zh-Hans / ja / en</td><td class="dim">界面语言（本次新增）</td></tr>
        </tbody></table>
      <table class="sheet"><caption>本机存档键（localStorage）</caption>
        <thead><tr><th>键</th><th>内容</th></tr></thead>
        <tbody>
          <tr><td class="name">wardefender.best</td><td class="dim">最佳波次</td></tr>
          <tr><td class="name">wardefender.seen</td><td class="dim">已见过的怪物（首次遇怪提示用）</td></tr>
          <tr><td class="name">wardefender.muted</td><td class="dim">静音状态</td></tr>
          <tr><td class="name">wardefender.lang</td><td class="dim">界面语言</td></tr>
          <tr><td class="name">wardefender.i18n</td><td class="dim">引擎页写入的文案包（覆盖内置字符串）</td></tr>
          <tr><td class="name">wd.engine.i18n.v1</td><td class="dim">引擎页自身的编辑草稿</td></tr>
        </tbody></table>
      <div class="roadmap">
        <div class="step on"><i>1</i><span><b>只读说明</b>（当前）</span></div>
        <div class="step"><i>2</i><span>画质档位、像素比、帧率上限的可视化调节 + 实时 FPS 曲线。</span></div>
        <div class="step"><i>3</i><span>存档查看/清空/导入导出，与一键复现（把当前参数拼成 URL）。</span></div>
      </div>`;
  }

  /* --------------------------------------------------------------- language ops */
  function addLang() {
    modal('新建语言', `
      <p>新建一个目标语言。语言代码用 BCP-47（如 <code>ko</code>、<code>pt-BR</code>、<code>zh-Hant</code>）。</p>
      <div style="display:grid;grid-template-columns:120px 1fr;gap:8px;margin:10px 0">
        <label style="align-self:center;font-size:11px;color:var(--mute)">代码</label>
        <input id="nlId" class="editor" style="min-height:0;padding:7px" placeholder="ko">
        <label style="align-self:center;font-size:11px;color:var(--mute)">名称</label>
        <input id="nlName" class="editor" style="min-height:0;padding:7px" placeholder="Korean">
        <label style="align-self:center;font-size:11px;color:var(--mute)">本地名</label>
        <input id="nlNative" class="editor" style="min-height:0;padding:7px" placeholder="한국어">
        <label style="align-self:center;font-size:11px;color:var(--mute)">基础</label>
        <select id="nlFrom" class="sel">${langs().map((L) => `<option value="${esc(L.id)}">${esc(L.native)}</option>`).join('')}<option value="">空白</option></select>
      </div>
    `, [{
      label: '创建', kind: 'primary', act: () => {
        const id = ($('#nlId') && $('#nlId').value.trim()) || 'xx';
        const L = {
          id, name: ($('#nlName') && $('#nlName').value.trim()) || id,
          native: ($('#nlNative') && $('#nlNative').value.trim()) || id,
          dir: 'ltr', renderer: 'system',
        };
        if (S.doc.languages.find((x) => x.id === id) && !S.removed.includes(id)) { toast('语言已存在', 'bad'); return; }
        const from = $('#nlFrom') && $('#nlFrom').value;
        S.doc.languages.push(L);
        S.removed = S.removed.filter((x) => x !== id);
        S.added.push(L);
        if (from) S.doc.keys.forEach((k) => { k.t[id] = from === SOURCE ? k.en : (k.t[from] || ''); });
        S.lang = id;
        S.sel = null;
        persist(); renderLangs(); renderTable(); renderInspector(); renderStats(); syncStatus();
        toast(`已新建 ${L.native}`, 'ok', from ? `自 ${langMeta(from).native} 复制一份草稿` : '从空白开始');
      },
    }]);
  }

  /* ------------------------------------------------------------------- events */
  function bind() {
    $('#search').addEventListener('input', (e) => {
      S.q = e.target.value.trim();
      clearTimeout(bind._t);
      bind._t = setTimeout(renderTable, 90);
    });
    $('#groupFilter').addEventListener('change', (e) => { S.group = e.target.value; renderTable(); });
    $$('#chips .chip').forEach((c) => {
      c.onclick = () => {
        const id = c.dataset.chip;
        S.chips.has(id) ? S.chips.delete(id) : S.chips.add(id);
        updateChipCounts(); renderTable();
      };
    });
    $('#btnFillEn').onclick = fillMissing;
    $('#btnImportLang').onclick = () => $('#fileLang').click();
    $('#fileLang').onchange = async (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!f) return;
      try {
        const raw = JSON.parse(await f.text());
        const table = raw && raw.strings ? (raw.strings[S.lang] || raw.strings[raw.source || 'en'] || null) : (raw && raw.languages && !Array.isArray(raw.languages) ? raw.languages[S.lang] : raw);
        if (!table || typeof table !== 'object') throw new Error('找不到该语言的键值表');
        let n = 0, skip = 0;
        const byId = keyByIdAll();
        Object.entries(table).forEach(([k, v]) => {
          if (typeof v !== 'string' || !v.length) { skip++; return; }
          if (!byId[k]) { skip++; return; }
          setValue(k, v); n++;
        });
        render();
        toast(`已导入 ${n} 条到 ${langMeta(S.lang).native}`, 'ok', skip ? `${skip} 条跳过（未知键或空值）` : `${f.name}`);
      } catch (err) {
        toast('导入失败', 'bad', String(err.message || err));
      }
    };
    $('#btnAddLang').onclick = addLang;
    $('#btnExport').onclick = exportModal;
    $('#btnPlay').onclick = playGame;
    $('#btnApply').onclick = applyToGame;
    $('#btnGuide').onclick = () => modal('使用说明', `
      <h4>这个页面是什么</h4>
      <p>Light Defender（守卫光之城）的参数与资源编辑台：一个标签对应一类游戏内容，改动直接对应 <code>src/</code> 里的定义。
      第一个标签是语言页面，用来替换和新增游戏内所有文案。</p>
      <h4>文案是怎么存进游戏的</h4>
      <ul>
        <li>游戏运行时读 <code>src/03-strings.js</code>（<code>window.WD_STRINGS</code>），再由 <code>src/05-i18n.js</code> 按
        <code>?lang=</code> → localStorage <code>wardefender.lang</code> → 浏览器语言 的顺序选语言。</li>
        <li>这个页面是编辑器：点<b>应用到游戏</b>会写回 <code>src/03-strings.js</code> 并重建 <code>index.html</code>
        （用 <code>python3 tools/engine/serve.py</code> 打开时才会写文件，直接开 file:// 只写 localStorage）。</li>
        <li>也可以<b>导出</b>成 JSON / <code>03-strings.js</code> 交给别人翻译，再用<b>导入</b>把译文并回当前语言。</li>
      </ul>
      <h4>语言页怎么用</h4>
      <ul>
        <li>左侧选语言（<b>en</b> 是源语言，其余可编辑；<code>+ 新建</code> 可加任意语言）。</li>
        <li>中间表格逐条编辑译文，圆点颜色：绿=通过，灰=未翻译，红=占位符缺失，黄=超长。</li>
        <li>右侧检查器给出上下文、占位符校验、长度上限、其他语言对照，以及<b>游戏内预览</b>。</li>
        <li><b>测试游戏</b>：把当前草稿写进本机，在新标签页按所选语言直接开一局，改完立刻能看效果。</li>
        <li><b>应用到游戏</b>：写入 localStorage 并（经本地服务时）写回 <code>src/03-strings.js</code>、重建 <code>index.html</code>。</li>
      </ul>
      <h4>快捷键</h4>
      <ul><li><code>⌘K</code> 搜索 · <code>↑ ↓</code> 切换键 · <code>Enter</code> 编辑 · <code>Esc</code> 退出 · <code>⌘S</code> 应用 · <code>⌘E</code> 导出 · <code>⌘G</code> 测试游戏</li></ul>
      <h4>占位符</h4>
      <p><code>{n}</code> <code>{cost}</code> 这类花括号标记会被游戏替换成数值，译文里必须原样保留，否则卡片会显示错值。</p>
    `, [{ label: '开始', kind: 'primary', act: () => {} }]);

    $('#btnRevert').onclick = () => modal('丢弃本地改动', `
      <p>清空本机草稿（<code>wd.engine.i18n.v1</code>），回到仓库里的文案。</p>
      <p style="color:var(--mute)">同时清掉游戏侧的覆盖包（<code>wardefender.i18n</code> / <code>wardefender.lang</code>），游戏回到仓库里的文案。</p>
      <p style="color:var(--mute)">注意：这只影响本机，不改变已经写进 <code>src/03-strings.js</code> 的内容。</p>
    `, [
      { label: '取消', act: () => {} },
      { label: '确认丢弃', kind: 'primary', act: () => { localStorage.removeItem(STORE); localStorage.removeItem(GAME_BUNDLE); localStorage.removeItem(GAME_LANG); localStorage.removeItem('wardefender.opts'); location.reload(); } },
    ]);

    document.addEventListener('keydown', (e) => {
      const meta = e.metaKey || e.ctrlKey;
      if (meta && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#search').focus(); $('#search').select(); return; }
      if (meta && e.key.toLowerCase() === 's') { e.preventDefault(); applyToGame(); return; }
      if (meta && e.key.toLowerCase() === 'e') { e.preventDefault(); exportModal(); return; }
      if (meta && e.key.toLowerCase() === 'g') { e.preventDefault(); playGame(); return; }
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const rows = $$('#keyRows tr[data-key]');
        if (!rows.length) return;
        const idx = rows.findIndex((r) => r.dataset.key === S.sel);
        const next = e.key === 'ArrowDown' ? Math.min(rows.length - 1, idx + 1) : Math.max(0, idx - 1);
        selectKey(rows[next].dataset.key, false);
        rows[next].scrollIntoView({ block: 'nearest' });
      }
      if (e.key === 'Enter' && S.sel) { e.preventDefault(); focusRowEditor(S.sel); }
    });

    // option switch (assets tab)
    document.addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('.seg-btn[data-opt]');
      if (b) { setOpt(b.dataset.opt, b.dataset.v); return; }
    });

    // mobile panes: 语言 / 键表 / 检查器
    document.addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('.mobsw-btn');
      if (b) { setMobPane(b.dataset.mob); return; }
    });
    setMobPane(isMob() ? 'keys' : 'keys');
    MOB.addEventListener('change', () => {
      if (!isMob()) { const g = $('#langGrid'); if (g) g.removeAttribute('data-mob'); } else setMobPane(mobPane());
      showTab(document.querySelector('.rail button.on').dataset.tab);   // re-lay the current tab for the new width
    });

    // volume sliders: live on drag, no re-render so the thumb keeps its grab
    document.addEventListener('input', (e) => {
      const r = e.target;
      if (r && r.matches && r.matches('input[data-vol]')) setVol(r.dataset.vol, r.value);
    });
    document.addEventListener('change', (e) => {
      const r = e.target;
      if (r && r.matches && r.matches('input[data-vol]')) {
        const p = pct(S.opts[r.dataset.vol]);
        toast('「' + (VOL_ROWS.find((x) => x[0] === r.dataset.vol) || [0, r.dataset.vol])[1] + '」= ' + (p === 0 ? '关闭' : p + '%'), 'ok', '打开着的游戏页会立刻跟着变；点「应用到游戏」写进源码默认值');
      }
    });

    // row input: delegate
    $('#keyRows').addEventListener('input', (e) => {
      const inp = e.target.closest('input');
      if (!inp) return;
      setValue(inp.dataset.key, inp.value);
    });
  }

  /* --------------------------------------------------------------------- boot */
  function boot() {
    load();
    const initialHash = location.hash.replace('#', '');   // buildRail() writes #lang, so read the deep link first
    buildRail();
    const gf = $('#groupFilter');
    gf.innerHTML = '<option value="all">全部分组</option>' + S.doc.groups.map((g) => `<option value="${esc(g.id)}">${esc(g.name)} · ${S.doc.keys.filter((k) => k.g === g.id).length}</option>`).join('');
    bind();
    renderLangs(); renderTable(); renderInspector(); renderStats(); syncStatus();
    markSaved();
    $('#stSave').textContent = '自动保存到本机';
    const first = S.doc.keys.filter(rowPass)[0];
    if (first) selectKey(first.k, false);
    if (['numbers', 'assets', 'models', 'audio', 'runtime'].includes(initialHash)) showTab(initialHash);
    console.log('[engine] ready', S.doc.keys.length, 'keys');
  }

  // scripting hooks (testing / automation)
  window.__eng = {
    S, diag, coverage, setValue, selectKey, bundle, applyToGame, exportModal,
    showTab: (id) => showTab(id), render: () => { renderTable(); renderInspector(); renderStats(); },
    renderOpts: () => renderOpts(), setOpt: (k, v) => setOpt(k, v), setVol: (k, v) => setVol(k, v), zoomSteps: () => ZOOM_STEPS(),
    gameURL: (lang) => gameURL(lang), pushOpts: () => pushOpts(),
    get val() { return val; },
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
