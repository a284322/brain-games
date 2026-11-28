/* =========================================================
   지뢰찾기
   ========================================================= */
(function () {
  'use strict';

  var LEVELS = {
    easy: { rows: 7, cols: 7, mines: 8, label: '초급 7×7' },
    normal: { rows: 9, cols: 9, mines: 15, label: '중급 9×9' }
  };

  var el = {
    chips: document.querySelectorAll('.chip[data-level]'),
    board: document.getElementById('mineBoard'),
    mines: document.getElementById('sMines'),
    time: document.getElementById('sTime'),
    open: document.getElementById('sOpen'),
    restart: document.getElementById('sRestart'),
    flagToggle: document.getElementById('flagToggle'),
    flagLabel: document.getElementById('flagLabel'),
    feedback: document.getElementById('sFeedback'),
    banner: document.getElementById('sBanner')
  };

  var S = {
    level: 'easy',
    rows: 7,
    cols: 7,
    mineCount: 8,
    cells: [],
    els: [],
    started: false,
    over: false,
    opened: 0,
    flags: 0,
    startTime: 0,
    timerId: null,
    flagMode: false,
    longPressTimer: null,
    longPressed: false
  };

  function fmt(ms) {
    var s = Math.floor(ms / 1000);
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  function neighbors(i) {
    var r = Math.floor(i / S.cols), c = i % S.cols, out = [];
    for (var dr = -1; dr <= 1; dr++) {
      for (var dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        var rr = r + dr, cc = c + dc;
        if (rr >= 0 && rr < S.rows && cc >= 0 && cc < S.cols) out.push(rr * S.cols + cc);
      }
    }
    return out;
  }

  function newGame(level) {
    S.level = level || S.level;
    var cfg = LEVELS[S.level];
    S.rows = cfg.rows;
    S.cols = cfg.cols;
    S.mineCount = cfg.mines;
    S.cells = [];
    S.els = [];
    S.started = false;
    S.over = false;
    S.opened = 0;
    S.flags = 0;
    S.flagMode = false;
    clearInterval(S.timerId);
    S.timerId = null;

    el.time.textContent = '0:00';
    el.open.textContent = '0';
    el.mines.textContent = String(S.mineCount);
    el.feedback.textContent = '';
    el.feedback.className = 'feedback';
    el.banner.hidden = true;
    el.banner.innerHTML = '';
    setFlagMode(false);

    el.chips.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-level') === S.level ? 'true' : 'false');
    });

    for (var i = 0; i < S.rows * S.cols; i++) {
      S.cells.push({ mine: false, open: false, flag: false, n: 0 });
    }

    el.board.innerHTML = '';
    el.board.style.gridTemplateColumns = 'repeat(' + S.cols + ', minmax(0, 1fr))';
    el.board.style.width = 'min(100%, ' + (S.cols * 54) + 'px)';

    for (var k = 0; k < S.cells.length; k++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'mcell';
      b.dataset.i = String(k);
      b.style.fontSize = Math.round(Math.min(26, 300 / S.cols)) + 'px';
      b.setAttribute('aria-label', '칸 ' + (k + 1));
      el.board.appendChild(b);
      S.els.push(b);
    }
  }

  function setFlagMode(on) {
    S.flagMode = on;
    el.flagToggle.setAttribute('aria-pressed', String(on));
    el.flagLabel.textContent = on ? '깃발 모드 켜짐 · 누르면 지뢰 표시' : '깃발 모드 꺼짐 · 누르면 칸이 열립니다';
  }

  function placeMines(safeIdx) {
    var forbidden = {};
    forbidden[safeIdx] = true;
    neighbors(safeIdx).forEach(function (n) { forbidden[n] = true; });
    var pool = [];
    for (var i = 0; i < S.cells.length; i++) if (!forbidden[i]) pool.push(i);
    // 안전 구역이 너무 좁으면(모든 칸이 금지) 첫 칸만 비켜 둔다
    if (pool.length < S.mineCount) {
      pool = [];
      for (var j = 0; j < S.cells.length; j++) if (j !== safeIdx) pool.push(j);
    }
    for (var m = pool.length - 1; m > 0; m--) {
      var rnd = Math.floor(Math.random() * (m + 1));
      var t = pool[m]; pool[m] = pool[rnd]; pool[rnd] = t;
    }
    for (var p = 0; p < S.mineCount && p < pool.length; p++) {
      S.cells[pool[p]].mine = true;
    }
    for (var q = 0; q < S.cells.length; q++) {
      if (S.cells[q].mine) continue;
      S.cells[q].n = neighbors(q).filter(function (n) { return S.cells[n].mine; }).length;
    }
  }

  function startTimer() {
    S.started = true;
    S.startTime = Date.now();
    S.timerId = setInterval(function () {
      el.time.textContent = fmt(Date.now() - S.startTime);
    }, 400);
  }

  function paint(i) {
    var c = S.cells[i], b = S.els[i];
    b.className = 'mcell';
    b.textContent = '';
    if (c.open) {
      b.classList.add('is-open');
      if (c.mine) {
        b.classList.add('is-mine');
        b.textContent = '💣';
      } else if (c.n > 0) {
        b.classList.add('n' + c.n);
        b.textContent = String(c.n);
      }
    } else if (c.flag) {
      b.classList.add('is-flag');
      b.textContent = '🚩';
    }
    b.setAttribute('aria-label', '칸 ' + (i + 1) + (c.open ? (c.mine ? ' 지뢰' : (c.n ? ' ' + c.n + '개' : ' 빈 칸')) : c.flag ? ' 깃발' : ' 닫힘'));
  }

  function openCell(i) {
    var c = S.cells[i];
    if (S.over || c.open || c.flag) return;
    if (!S.started) {
      placeMines(i);
      startTimer();
    }
    if (c.mine) {
      c.open = true;
      paint(i);
      lose(i);
      return;
    }
    // 빈 칸이면 이어진 빈 칸을 함께 연다
    var stack = [i];
    while (stack.length) {
      var k = stack.pop();
      var cc = S.cells[k];
      if (cc.open || cc.flag) continue;
      cc.open = true;
      S.opened += 1;
      paint(k);
      if (cc.n === 0) {
        neighbors(k).forEach(function (n) {
          if (!S.cells[n].open && !S.cells[n].mine) stack.push(n);
        });
      }
    }
    el.open.textContent = String(S.opened);
    if (S.opened === S.rows * S.cols - S.mineCount) win();
  }

  function toggleFlag(i) {
    var c = S.cells[i];
    if (S.over || c.open) return;
    c.flag = !c.flag;
    S.flags += c.flag ? 1 : -1;
    el.mines.textContent = String(S.mineCount - S.flags);
    paint(i);
  }

  function lose(hitIdx) {
    S.over = true;
    clearInterval(S.timerId);
    S.cells.forEach(function (c, i) {
      if (c.mine) { c.open = true; paint(i); }
      else if (c.flag) { S.els[i].classList.add('is-wrong'); S.els[i].textContent = '✕'; }
    });
    S.els[hitIdx].classList.add('is-mine');
    el.banner.hidden = false;
    el.banner.className = 'result-banner is-lose';
    el.banner.innerHTML = '지뢰를 밟았습니다.<span class="sub">걸린 시간 ' + fmt(Date.now() - S.startTime) + ' · 연 칸 ' + S.opened + '개</span>' +
      '<br><button class="btn btn-primary" type="button" id="sAgain">다시 도전</button>';
    document.getElementById('sAgain').addEventListener('click', function () { newGame(S.level); });
  }

  function win() {
    S.over = true;
    clearInterval(S.timerId);
    var ms = Date.now() - S.startTime;
    el.banner.hidden = false;
    el.banner.className = 'result-banner';
    el.banner.innerHTML = '축하합니다. 지뢰를 모두 피했습니다!' +
      '<span class="sub">걸린 시간 ' + fmt(ms) + ' · 연 칸 ' + S.opened + '개</span>' +
      '<br><button class="btn btn-primary" type="button" id="sAgain">한 번 더</button>';
    document.getElementById('sAgain').addEventListener('click', function () { newGame(S.level); });
  }

  el.board.addEventListener('click', function (e) {
    var b = e.target.closest('.mcell');
    if (!b) return;
    if (S.longPressed) { S.longPressed = false; return; }
    var i = Number(b.dataset.i);
    if (S.over) return;
    if (S.flagMode) toggleFlag(i);
    else openCell(i);
  });

  el.board.addEventListener('contextmenu', function (e) {
    var b = e.target.closest('.mcell');
    if (!b) return;
    e.preventDefault();
    toggleFlag(Number(b.dataset.i));
  });

  el.board.addEventListener('pointerdown', function (e) {
    var b = e.target.closest('.mcell');
    if (!b) return;
    S.longPressed = false;
    clearTimeout(S.longPressTimer);
    var i = Number(b.dataset.i);
    S.longPressTimer = setTimeout(function () {
      S.longPressed = true;
      toggleFlag(i);
      if (navigator.vibrate) { try { navigator.vibrate(30); } catch (err) {} }
    }, 450);
  });

  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) {
    el.board.addEventListener(ev, function () { clearTimeout(S.longPressTimer); });
  });

  el.flagToggle.addEventListener('click', function () { setFlagMode(!S.flagMode); });
  el.restart.addEventListener('click', function () { newGame(S.level); });
  el.chips.forEach(function (b) {
    b.addEventListener('click', function () { newGame(b.getAttribute('data-level')); });
  });

  newGame('easy');
})();
