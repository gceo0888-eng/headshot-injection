(function () {
  'use strict';
  try {
    var $ = function (id) { return document.getElementById(id); };
    var page = $('dashboard'), overlay = $('overlay'), term = $('terminal');
    var bar = $('bar'), pct = $('pct'), result = $('result');
    var btn = $('injectBtn'), back = $('backBtn');
    var gameId = $('gameId'), version = $('gameVersion'), err = $('formError');
    var timers = [], running = false, pfx = null;

    // Hanya angka pada input ID
    if (gameId) gameId.addEventListener('input', function () {
      gameId.value = gameId.value.replace(/\D/g, '');
      if (err) err.textContent = '';
    });

    function activeFeatures() {
      var list = [];
      document.querySelectorAll('input[data-feature]:checked').forEach(function (c) { list.push(c.getAttribute('data-feature')); });
      return list;
    }

    function hex() { return '0x' + Math.floor(Math.random() * 0xFFFFFFF).toString(16).toUpperCase().padStart(7, '7'); }

    function buildLogs(id, ver, feats) {
      var logs = [
        '[SYSTEM] Initializing VANZ core v2.4...',
        '[SYSTEM] Target: ' + ver + ' | ID ' + id,
        '[SYSTEM] Bypassing Garena Security...',
        '[NETWORK] Handshake with remote node... OK',
        '[MEMORY] Scanning process heap...',
        '[MEMORY] Injecting 0x7FF' + hex().slice(2, 6) + ' address...',
        '[WARN] Integrity check detected. Patching...',
        '[MEMORY] Hooking render pipeline @ ' + hex()
      ];
      feats.forEach(function (f) { logs.push('[MODULE] Loading ' + f + '...'); });
      if (feats.indexOf('Unlock All Skins') > -1) logs.push('[INFO] Loading Skin Database...');
      if (feats.indexOf('Anti-Banned') > -1) logs.push('[SUCCESS] Anti-Banned Activated.');
      logs.push('[SYSTEM] Finalizing payload...', '[SUCCESS] Injection complete. Session secured.');
      return logs;
    }

    function clearTimers() { timers.forEach(function (t) { clearTimeout(t); clearInterval(t); }); timers = []; }

    function typeLine(text, done) {
      var line = document.createElement('div');
      line.className = 'cursor';
      term.appendChild(line);
      var i = 0;
      var iv = setInterval(function () {
        line.textContent = text.slice(0, ++i);
        term.scrollTop = term.scrollHeight;
        if (i >= text.length) { clearInterval(iv); line.className = ''; if (done) done(); }
      }, 14);
      timers.push(iv);
    }

    function start() {
      try {
        if (running) return;
        var id = gameId ? gameId.value.trim() : '';
        if (id.length < 5) { if (err) err.textContent = 'ID Game tidak valid. Masukkan minimal 5 angka.'; if (gameId) gameId.focus(); return; }
        var feats = activeFeatures();
        if (!feats.length) { if (err) err.textContent = 'Aktifkan minimal satu fitur.'; return; }

        running = true; btn.disabled = true;
        term.innerHTML = ''; bar.style.width = '0%'; pct.textContent = '0%'; result.classList.add('hidden');
        page.classList.add('dim');
        overlay.classList.add('show'); overlay.setAttribute('aria-hidden', 'false');
        startParticles();

        var logs = buildLogs(id, version.value, feats), idx = 0, DURATION = 6000;
        // Log muncul satu per satu
        (function next() {
          if (idx >= logs.length) return;
          typeLine(logs[idx++], function () {
            timers.push(setTimeout(next, 120 + Math.random() * 180));
          });
        })();

        // Progress 0 -> 100% selama 6 detik
        var t0 = Date.now();
        var pv = setInterval(function () {
          var p = Math.min(100, Math.round((Date.now() - t0) / DURATION * 100));
          bar.style.width = p + '%'; pct.textContent = p + '%';
          if (p >= 100) {
            clearInterval(pv);
            timers.push(setTimeout(function () { result.classList.remove('hidden'); }, 400));
          }
        }, 50);
        timers.push(pv);
      } catch (e) { console.error('start error', e); running = false; if (btn) btn.disabled = false; }
    }

    function stop() {
      try {
        clearTimers(); stopParticles();
        overlay.classList.remove('show'); overlay.setAttribute('aria-hidden', 'true');
        page.classList.remove('dim');
        running = false; btn.disabled = false;
      } catch (e) { console.error('stop error', e); }
    }

    // Partikel ringan (canvas)
    function startParticles() {
      try {
        var c = $('particles'); if (!c || !c.getContext) return;
        var ctx = c.getContext('2d');
        c.width = innerWidth; c.height = innerHeight;
        var pts = [];
        for (var i = 0; i < 45; i++) pts.push({ x: Math.random() * c.width, y: Math.random() * c.height, v: 0.4 + Math.random() * 1.2, ch: Math.random() > .5 ? '1' : '0' });
        ctx.font = '14px monospace';
        (function draw() {
          ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(0, 0, c.width, c.height);
          ctx.fillStyle = '#00ff41';
          pts.forEach(function (p) { ctx.fillText(p.ch, p.x, p.y); p.y += p.v; if (p.y > c.height) { p.y = -10; p.x = Math.random() * c.width; } });
          pfx = requestAnimationFrame(draw);
        })();
      } catch (e) { console.error('particles error', e); }
    }
    function stopParticles() { if (pfx) cancelAnimationFrame(pfx); pfx = null; }

    if (btn) btn.addEventListener('click', start);
    if (back) back.addEventListener('click', stop);
  } catch (e) { console.error('VANZ init error', e); }
})();
