// Reads every hardware file listed in docs/data/index.json and shows the result
// for the selected Hardware / Model / Memory / OS / Backend.
// To add a machine: put its JSON in docs/data/ and add the file name to index.json.
(function () {
  'use strict';

  var THEME_KEY = 'asus-local-ai-theme';
  var hardware = [];
  var state = { hw: 0, memory: null, os: null, backend: null, model: 0 };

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

  function unique(list) {
    return list.filter(function (item, i) { return list.indexOf(item) === i; });
  }

  function number(value) {
    if (typeof value !== 'number') return '—';
    return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function statusKind(text) {
    if (/^(ok|pass|完成|通過)$/i.test(text || '')) return 'ok';
    if (/^(fail|failed|error|失敗|未完成)$/i.test(text || '')) return 'fail';
    return '';
  }

  function getJson(path) {
    return fetch(path + '?t=' + Date.now(), { cache: 'no-store' }).then(function (res) {
      if (!res.ok) throw new Error(path + ' (HTTP ' + res.status + ')');
      return res.json();
    });
  }

  // ---------- what the current selection points at ----------

  function hw() { return hardware[state.hw]; }
  function osOf(config) { return (config.environment && config.environment.os) || 'Unknown'; }

  function memories() {
    return unique(hw().configs.map(function (c) { return c.memory_gb; }))
      .sort(function (a, b) { return b - a; });
  }
  function systems() {
    return unique(hw().configs
      .filter(function (c) { return c.memory_gb === state.memory; })
      .map(osOf));
  }
  function config() {
    return hw().configs.filter(function (c) {
      return c.memory_gb === state.memory && osOf(c) === state.os;
    })[0];
  }
  function backends() {
    return unique(config().results.map(function (r) { return r.backend || 'Unknown'; }));
  }
  function results() {
    return config().results.filter(function (r) { return (r.backend || 'Unknown') === state.backend; });
  }
  function result() { return results()[state.model]; }

  // Keep each choice valid after the one before it changes.
  function settle() {
    if (memories().indexOf(state.memory) === -1) state.memory = memories()[0];
    if (systems().indexOf(state.os) === -1) state.os = systems()[0];
    if (backends().indexOf(state.backend) === -1) state.backend = backends()[0];
    if (!result()) state.model = 0;
  }

  // ---------- menus ----------

  function fill(select, options, value) {
    select.textContent = '';
    options.forEach(function (option) {
      select.appendChild(el('option', { value: String(option.value), text: option.text }));
    });
    select.value = String(value);
  }

  function fillMenus() {
    fill($('hardware'), hardware.map(function (h, i) { return { value: i, text: h.name }; }), state.hw);
    fill($('memory'), memories().map(function (m) { return { value: m, text: m + ' GB' }; }), state.memory);
    fill($('os'), systems().map(function (s) { return { value: s, text: s }; }), state.os);
    fill($('backend'), backends().map(function (b) { return { value: b, text: b }; }), state.backend);

    var list = results();
    fill($('model'), list.map(function (r, i) {
      var repeated = list.filter(function (other) { return other.model === r.model; }).length > 1;
      return { value: i, text: repeated ? r.model + ' (' + r.recipe + ')' : r.model };
    }), state.model);

    var box = $('memory-buttons');
    box.textContent = '';
    memories().forEach(function (m) {
      var button = el('button', { type: 'button', 'aria-pressed': String(m === state.memory), text: String(m) });
      button.addEventListener('click', function () { state.memory = m; state.model = 0; update(); });
      box.appendChild(button);
    });
  }

  // ---------- content ----------

  // One row of the Recipe details list. An empty value still shows its label.
  function detail(label, content, long) {
    var dd = el('dd', long ? { class: 'long' } : {});
    if (content) dd.appendChild(content);
    return el('div', {}, [el('dt', { text: label }), dd]);
  }
  function text(value) {
    if (value === undefined || value === null || value === '') return null;
    return document.createTextNode(String(value));
  }
  function code(value) {
    return value ? el('code', { text: String(value) }) : null;
  }
  function safeUrl(url) {
    return typeof url === 'string' && /^https?:\/\//i.test(url) ? url : '';
  }
  function link(item) {
    if (!item || !item.label) return null;
    var url = safeUrl(item.url);
    return url ? el('a', { href: url, target: '_blank', rel: 'noopener', text: item.label }) : text(item.label);
  }
  // Turns "[label](https://…)" into links; everything else stays plain text.
  function markdownLinks(source) {
    var box = document.createElement('span');
    var pattern = /\[([^\]]+)\]\(([^)\s]+)\)/g;
    var flat = String(source).replace(/\s*\n\s*/g, ' ');
    var last = 0;
    var match;
    while ((match = pattern.exec(flat))) {
      box.appendChild(document.createTextNode(flat.slice(last, match.index)));
      var url = safeUrl(match[2]);
      box.appendChild(url
        ? el('a', { href: url, target: '_blank', rel: 'noopener', text: match[1] })
        : document.createTextNode(match[1]));
      last = match.index + match[0].length;
    }
    box.appendChild(document.createTextNode(flat.slice(last)));
    return box;
  }

  function copyText(text, button) {
    function done() {
      button.textContent = 'Copied';
      setTimeout(function () { button.textContent = 'Copy'; }, 1500);
    }
    function fallback() {
      var area = el('textarea', {});
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try { document.execCommand('copy'); done(); } catch (e) { button.textContent = 'Copy failed'; }
      document.body.removeChild(area);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
  }

  function fillCommandBlocks(box, list) {
    box.textContent = '';
    (list || []).forEach(function (item) {
      var button = el('button', { type: 'button', class: 'copy', text: 'Copy' });
      button.addEventListener('click', function () { copyText(item.command, button); });
      var block = el('details', { class: 'cmd' }, [
        el('summary', { text: item.label }),
        el('div', { class: 'cmd-body' }, [
          item.instructions ? el('p', { class: 'cmd-text', text: item.instructions }) : null,
          el('div', { class: 'code' }, [el('pre', {}, [el('code', { text: item.command })]), button])
        ])
      ]);
      if (item.open) block.setAttribute('open', '');
      box.appendChild(block);
    });
  }

  function renderCommands(r, c) {
    fillCommandBlocks($('commands'), r.commands);
    fillCommandBlocks($('benchmark-commands'), r.benchmark_commands);

    var source = c.commands_source;
    var line = $('commands-source');
    line.textContent = '';
    line.hidden = !(source && (r.commands || []).length);
    if (line.hidden) return;
    line.appendChild(document.createTextNode('Commands from '));
    line.appendChild(el('a', { href: source.url, text: source.name }));
    line.appendChild(document.createTextNode(
      ' (' + [source.file, source.license, source.retrieved && 'retrieved ' + source.retrieved].filter(Boolean).join(', ') + '). ' +
      (source.note || '')
    ));
  }

  function render() {
    var c = config();
    var r = result();
    var env = c.environment || {};
    var bench = c.benchmarks || {};
    var count = c.results.length;

    var reference = hw().reference;
    var refLink = $('reference-link');
    refLink.hidden = !(reference && safeUrl(reference.url));
    if (!refLink.hidden) {
      refLink.href = reference.url;
      refLink.textContent = reference.label || 'Reference';
    }

    $('hw-name').textContent = hw().name;
    $('hw-count').textContent = count + (count === 1 ? ' model' : ' models') +
      ' available on this hardware at ' + c.memory_gb + ' GB.';

    $('m-decode').textContent = number(r.decode_tps);
    $('m-prefill').textContent = number(r.prefill_tps);
    $('m-e2e').textContent = number(r.e2e_s);
    $('b-decode').textContent = bench.decode || '';
    $('b-prefill').textContent = bench.prefill || '';
    $('b-e2e').textContent = bench.e2e || '';

    var det = r.details || {};
    var details = $('details');
    details.textContent = '';
    [
      detail('Execution', text(det.execution)),
      detail('Backend version', text(r.backend_version)),
      det.backend_min_version ? detail('Backend min version', text(det.backend_min_version)) : null,
      detail('Peak GPU Memory', text(typeof det.peak_gpu_memory_gb === 'number' ? det.peak_gpu_memory_gb + ' GB' : '')),
      detail('Checkpoint', link(det.checkpoint)),
      detail('Draft model', link(det.draft_model)),
      detail('Speculative Decoding', text(det.speculative_decoding)),
      detail('Concurrency', text(det.concurrency)),
      detail('Served model', code(det.served_model)),
      detail('Port', text(det.port)),
      det.notes ? detail('Notes', markdownLinks(det.notes), true) : null,
      detail('Recipe ID', code(det.recipe_id))
    ].forEach(function (node) { if (node) details.appendChild(node); });

    $('selected-title').textContent = [hw().name, env.os, r.backend, r.recipe].filter(Boolean).join(' · ');
    $('note').hidden = !r.note;
    $('note').textContent = r.note || '';

    renderCommands(r, c);

    $('measured').textContent = ['Measured ' + (c.measured || ''), hw().name].join(' · ');

    var perf = $('perf-rows');
    perf.textContent = '';
    [
      ['Decode Throughput', number(r.decode_tps) + ' tok/s', bench.decode],
      ['Prefill Throughput', number(r.prefill_tps) + ' tok/s', bench.prefill],
      ['E2E Completion Time', number(r.e2e_s) + ' s', bench.e2e]
    ].forEach(function (item) {
      perf.appendChild(el('tr', {}, [
        el('td', { text: item[0] }),
        el('td', { class: 'num', text: item[1] }),
        el('td', { text: item[2] || '' })
      ]));
    });

    var chips = $('env');
    chips.textContent = '';
    [
      env.platform && '1× ' + env.platform,
      c.memory_gb + ' GB',
      env.os,
      env.driver && 'Driver ' + env.driver,
      env.cuda && 'CUDA ' + env.cuda,
      r.backend && (r.backend + ' ' + (r.backend_version || '')).trim()
    ].forEach(function (text) { if (text) chips.appendChild(el('li', { text: text })); });

    $('all-title').textContent = hw().name + ' · ' + c.memory_gb + ' GB · all models';
    var body = $('rows');
    body.textContent = '';
    results().forEach(function (item, i) {
      var pick = el('button', { type: 'button', class: 'pick', text: item.model });
      pick.addEventListener('click', function () {
        state.model = i;
        update();
        $('main').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      var tr = el('tr', {}, [
        el('td', { class: 'num idx', text: String(i + 1) }),
        el('td', {}, [pick, el('div', { class: 'sub' }, [el('code', { text: item.recipe })])]),
        el('td', { text: ((item.backend || '') + ' ' + (item.backend_version || '')).trim() }),
        el('td', { class: 'num', text: number(item.decode_tps) }),
        el('td', { class: 'num', text: number(item.prefill_tps) }),
        el('td', { class: 'num', text: number(item.e2e_s) + (item.note ? ' †' : '') }),
        el('td', {}, [el('span', { class: 'status', 'data-kind': statusKind(item.status), text: item.status || '' })])
      ]);
      if (i === state.model) tr.setAttribute('aria-current', 'true');
      body.appendChild(tr);
    });

    var total = 0;
    hardware.forEach(function (h) {
      h.configs.forEach(function (cfg) { total += cfg.results.length; });
    });
    $('footer-count').textContent = hardware.length + (hardware.length === 1 ? ' system' : ' systems') +
      ' · ' + total + (total === 1 ? ' result' : ' results');
  }

  function update() {
    settle();
    fillMenus();
    render();
  }

  // ---------- events ----------

  $('hardware').addEventListener('change', function () {
    state.hw = Number(this.value); state.memory = null; state.os = null; state.backend = null; state.model = 0;
    update();
  });
  $('memory').addEventListener('change', function () { state.memory = Number(this.value); state.model = 0; update(); });
  $('os').addEventListener('change', function () { state.os = this.value; state.model = 0; update(); });
  $('backend').addEventListener('change', function () { state.backend = this.value; state.model = 0; update(); });
  $('model').addEventListener('change', function () { state.model = Number(this.value); update(); });

  (function theme() {
    var root = document.documentElement;
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) { /* follow the system setting */ }
    if (saved) root.setAttribute('data-theme', saved);
    $('theme-btn').addEventListener('click', function () {
      var current = root.getAttribute('data-theme');
      var dark = current ? current === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
      var next = dark ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* same */ }
    });
  })();

  // ---------- start ----------

  getJson('data/index.json').then(function (index) {
    return Promise.all((index.hardware || []).map(function (file) { return getJson('data/' + file); }));
  }).then(function (list) {
    hardware = list.filter(function (h) {
      return h && Array.isArray(h.configs) && h.configs.some(function (c) {
        return Array.isArray(c.results) && c.results.length;
      });
    });
    if (!hardware.length) throw new Error('no hardware data in docs/data/');
    hardware.forEach(function (h) {
      h.configs = h.configs.filter(function (c) { return Array.isArray(c.results) && c.results.length; });
    });
    update();
    $('message').hidden = true;
    $('content').hidden = false;
  }).catch(function (err) {
    $('message').textContent = location.protocol === 'file:'
      ? 'Data cannot be read when the file is opened directly. Open the GitHub Pages address, or run "python3 -m http.server" in the docs folder and open http://localhost:8000.'
      : 'Could not load data: ' + err.message;
  });
})();
