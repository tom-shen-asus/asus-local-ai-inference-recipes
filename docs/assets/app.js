// 讀 docs/data/index.json 列出的每一台硬體，依選到的硬體、記憶體、模型顯示結果。
// 要新增硬體：把新的 JSON 放進 docs/data/，再把檔名加進 index.json。
(function () {
  'use strict';

  var THEME_KEY = 'asus-local-ai-theme';
  var hardware = [];
  var state = { hw: 0, config: 0, model: 0 };

  function $(id) { return document.getElementById(id); }

  function el(tag, props, children) {
    var node = document.createElement(tag);
    Object.keys(props || {}).forEach(function (key) {
      if (key === 'text') node.textContent = props[key];
      else if (key === 'class') node.className = props[key];
      else node.setAttribute(key, props[key]);
    });
    (children || []).forEach(function (child) { if (child) node.appendChild(child); });
    return node;
  }

  function number(value) {
    if (typeof value !== 'number') return '—';
    return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function statusKind(text) {
    if (/^(完成|通過|pass|ok)$/i.test(text || '')) return 'ok';
    if (/^(失敗|未完成|fail|error)$/i.test(text || '')) return 'fail';
    return '';
  }

  function getJson(path) {
    return fetch(path + '?t=' + Date.now(), { cache: 'no-store' }).then(function (res) {
      if (!res.ok) throw new Error(path + ' 讀取失敗（HTTP ' + res.status + '）');
      return res.json();
    });
  }

  // ---------- 目前選到的資料 ----------

  function currentHw() { return hardware[state.hw]; }
  function currentConfig() { return currentHw().configs[state.config]; }
  function currentResult() { return currentConfig().results[state.model]; }

  // ---------- 畫面 ----------

  function fillHardware() {
    var select = $('hardware');
    select.textContent = '';
    hardware.forEach(function (hw, i) {
      select.appendChild(el('option', { value: String(i), text: hw.name }));
    });
    select.value = String(state.hw);
  }

  function fillMemory() {
    var box = $('memory');
    box.textContent = '';
    currentHw().configs.forEach(function (config, i) {
      var button = el('button', {
        type: 'button',
        'aria-pressed': String(i === state.config),
        text: config.memory_gb + ' GB'
      });
      button.addEventListener('click', function () {
        state.config = i;
        state.model = 0;
        fillMemory();
        fillModels();
        render();
      });
      box.appendChild(button);
    });
  }

  function fillModels() {
    var select = $('model');
    select.textContent = '';
    currentConfig().results.forEach(function (result, i) {
      select.appendChild(el('option', { value: String(i), text: result.model + '　' + result.recipe }));
    });
    select.value = String(state.model);
  }

  function renderResult() {
    var config = currentConfig();
    var result = currentResult();
    var bench = config.benchmarks || {};
    var env = config.environment || {};

    $('model-name').textContent = result.model;
    $('model-recipe').textContent = result.recipe;
    $('model-status').textContent = result.status || '';
    $('model-status').setAttribute('data-kind', statusKind(result.status));

    $('m-decode').textContent = number(result.decode_tps);
    $('m-prefill').textContent = number(result.prefill_tps);
    $('m-e2e').textContent = number(result.e2e_s);
    $('b-decode').textContent = bench.decode || '';
    $('b-prefill').textContent = bench.prefill || '';
    $('b-e2e').textContent = bench.e2e || '';

    $('model-note').hidden = !result.note;
    $('model-note').textContent = result.note || '';

    var chips = [
      currentHw().name,
      env.platform,
      config.memory_gb + ' GB',
      env.os,
      env.driver && '驅動 ' + env.driver,
      env.cuda && 'CUDA ' + env.cuda,
      result.backend && result.backend + ' ' + (result.backend_version || ''),
      config.measured && '量測 ' + config.measured
    ];
    var list = $('env');
    list.textContent = '';
    chips.forEach(function (text) { if (text) list.appendChild(el('li', { text: text.trim() })); });

    $('result').hidden = false;
  }

  function renderTable() {
    var config = currentConfig();
    $('table-title').textContent = currentHw().name + ' · ' + config.memory_gb + ' GB 的全部模型';

    var body = $('rows');
    body.textContent = '';
    config.results.forEach(function (result, i) {
      var pick = el('button', { type: 'button', class: 'pick', text: result.model });
      pick.addEventListener('click', function () {
        state.model = i;
        $('model').value = String(i);
        render();
        $('result').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
      var row = el('tr', {}, [
        el('td', { class: 'num idx', text: String(i + 1) }),
        el('td', {}, [pick, el('div', { class: 'sub' }, [el('code', { text: result.recipe })])]),
        el('td', { text: ((result.backend || '') + ' ' + (result.backend_version || '')).trim() }),
        el('td', { class: 'num', text: number(result.decode_tps) }),
        el('td', { class: 'num', text: number(result.prefill_tps) }),
        el('td', { class: 'num', text: number(result.e2e_s) + (result.note ? ' †' : '') }),
        el('td', {}, [el('span', { class: 'status', 'data-kind': statusKind(result.status), text: result.status || '' })])
      ]);
      if (i === state.model) row.setAttribute('aria-current', 'true');
      body.appendChild(row);
    });
    $('table-card').hidden = false;
  }

  function render() {
    var config = currentConfig();
    $('lead').textContent = currentHw().name + ' 在 ' + config.memory_gb + ' GB 下有 ' +
      config.results.length + ' 個模型的實測結果。';
    renderResult();
    renderTable();
  }

  // ---------- 事件 ----------

  $('hardware').addEventListener('change', function () {
    state.hw = Number(this.value);
    state.config = 0;
    state.model = 0;
    fillMemory();
    fillModels();
    render();
  });

  $('model').addEventListener('change', function () {
    state.model = Number(this.value);
    render();
  });

  (function theme() {
    var root = document.documentElement;
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) { /* 不能儲存就跟著系統 */ }
    if (saved) root.setAttribute('data-theme', saved);
    $('theme-btn').addEventListener('click', function () {
      var current = root.getAttribute('data-theme');
      var dark = current ? current === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
      var next = dark ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* 同上 */ }
    });
  })();

  // ---------- 啟動 ----------

  getJson('data/index.json').then(function (index) {
    return Promise.all((index.hardware || []).map(function (file) { return getJson('data/' + file); }));
  }).then(function (list) {
    hardware = list.filter(function (hw) {
      return hw && Array.isArray(hw.configs) && hw.configs.length;
    });
    if (!hardware.length) throw new Error('docs/data/ 裡還沒有任何硬體的資料');
    hardware.forEach(function (hw) {
      hw.configs.sort(function (a, b) { return b.memory_gb - a.memory_gb; });
    });
    fillHardware();
    fillMemory();
    fillModels();
    render();
  }).catch(function (err) {
    $('lead').textContent = location.protocol === 'file:'
      ? '直接用檔案開啟時讀不到資料。請從 GitHub Pages 的網址開啟，或在 docs 資料夾執行 python3 -m http.server 後開 http://localhost:8000。'
      : '資料讀取失敗：' + err.message;
  });
})();
