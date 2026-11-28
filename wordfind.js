/* =========================================================
   숨은 단어 찾기
   ========================================================= */
(function () {
  'use strict';

  var SIZE = 8;
  var WORDS_PER_BOARD = 5;

  var THEMES = {
    '과일': ['사과', '배', '포도', '수박', '딸기', '참외', '감', '귤', '복숭아', '자두', '살구', '석류'],
    '나라': ['한국', '일본', '중국', '미국', '영국', '프랑스', '독일', '이탈리아', '스페인', '캐나다', '호주', '멕시코'],
    '동물': ['호랑이', '토끼', '사자', '기린', '코끼리', '판다', '여우', '곰', '다람쥐', '고래', '수달', '매'],
    '꽃': ['장미', '국화', '진달래', '개나리', '무궁화', '벚꽃', '튤립', '수선화', '동백꽃', '라일락', '제비꽃', '해바라기'],
    '음식': ['김치', '비빔밥', '불고기', '냉면', '만두', '떡볶이', '잡채', '삼겹살', '김밥', '국수', '전', '죽'],
    '채소': ['오이', '당근', '배추', '호박', '시금치', '무', '양파', '감자', '고구마', '상추', '버섯', '콩']
  };

  var FILL = ('가나다라마바사아자차카타파하거너더러머버서어저처커터퍼허고노도로모보소오조초코토포호' +
              '기니디리미비시이지치키티피히구누두루무부수우주추쿠투푸후금산물불돌길별달해강숲바다' +
              '새꽃잎풀나무집문손발눈비햇살구름바람겨울봄여름노을아침저녁').split('');

  var el = {
    chips: document.querySelectorAll('.chip'),
    grid: document.getElementById('wordGrid'),
    list: document.getElementById('wordList'),
    found: document.getElementById('wFound'),
    total: document.getElementById('wTotal'),
    time: document.getElementById('wTime'),
    hints: document.getElementById('wHints'),
    msg: document.getElementById('wFeedback'),
    banner: document.getElementById('wBanner'),
    newBtn: document.getElementById('wNew'),
    hintBtn: document.getElementById('wHint'),
    clearBtn: document.getElementById('wClear')
  };

  var state = {
    theme: '과일',
    letters: [],
    words: [],
    foundCount: 0,
    startIdx: null,
    hoverIdx: null,
    dragging: false,
    hints: 0,
    startTime: 0,
    timerId: null,
    done: false,
    cellEls: []
  };

  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function idx(r, c) { return r * SIZE + c; }
  function rowOf(i) { return Math.floor(i / SIZE); }
  function colOf(i) { return i % SIZE; }

  function tryPlace(letters, word) {
    var dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (var attempt = 0; attempt < 240; attempt++) {
      var d = dirs[Math.floor(Math.random() * dirs.length)];
      var len = word.length;
      var maxR = SIZE - 1 - (d[0] === 1 ? len - 1 : 0);
      var r = Math.floor(Math.random() * (maxR + 1));
      var minC = d[1] === -1 ? len - 1 : 0;
      var maxC = d[1] === 1 ? SIZE - len : SIZE - 1;
      var c = minC + Math.floor(Math.random() * (maxC - minC + 1));
      var cells = [];
      var ok = true;
      for (var k = 0; k < len; k++) {
        var rr = r + d[0] * k;
        var cc = c + d[1] * k;
        if (rr < 0 || rr >= SIZE || cc < 0 || cc >= SIZE) { ok = false; break; }
        var i = idx(rr, cc);
        if (letters[i] && letters[i] !== word.charAt(k)) { ok = false; break; }
        cells.push(i);
      }
      if (!ok) continue;
      for (var j = 0; j < len; j++) letters[cells[j]] = word.charAt(j);
      return cells;
    }
    return null;
  }

  function buildBoard(theme) {
    var pool = shuffle(THEMES[theme].slice());
    for (var outer = 0; outer < 40; outer++) {
      var chosen = [];
      var letters = new Array(SIZE * SIZE).fill('');
      var placed = [];
      for (var i = 0; i < pool.length && chosen.length < WORDS_PER_BOARD; i++) {
        var w = pool[(i + outer) % pool.length];
        if (w.length < 2) continue;
        if (chosen.indexOf(w) !== -1) continue;
        var cells = tryPlace(letters, w);
        if (cells) { chosen.push(w); placed.push({ word: w, cells: cells, found: false }); }
      }
      if (placed.length === WORDS_PER_BOARD) {
        for (var f = 0; f < letters.length; f++) {
          if (!letters[f]) letters[f] = FILL[Math.floor(Math.random() * FILL.length)];
        }
        state.letters = letters;
        state.words = placed;
        return true;
      }
    }
    return false;
  }

  function drawGrid() {
    el.grid.style.gridTemplateColumns = 'repeat(' + SIZE + ', minmax(0, 1fr))';
    el.grid.innerHTML = '';
    state.cellEls = [];
    for (var i = 0; i < SIZE * SIZE; i++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'wcell';
      b.textContent = state.letters[i];
      b.dataset.i = String(i);
      b.setAttribute('role', 'gridcell');
      b.setAttribute('aria-label', state.letters[i]);
      el.grid.appendChild(b);
      state.cellEls.push(b);
    }
  }

  function drawList() {
    el.list.innerHTML = '';
    state.words.forEach(function (w) {
      var li = document.createElement('li');
      li.textContent = w.word;
      if (w.found) li.classList.add('is-found');
      el.list.appendChild(li);
    });
  }

  function clearMarks() {
    state.cellEls.forEach(function (b) {
      b.classList.remove('is-pick', 'is-hint');
    });
  }

  function markFound(cells) {
    cells.forEach(function (i) {
      var b = state.cellEls[i];
      b.classList.add('is-found');
      b.classList.remove('is-pick');
    });
  }

  function startTimer() {
    if (state.timerId) return;
    state.startTime = Date.now();
    state.timerId = setInterval(function () {
      el.time.textContent = formatTime(Date.now() - state.startTime);
    }, 500);
  }

  function stopTimer() { if (state.timerId) { clearInterval(state.timerId); state.timerId = null; } }

  function formatTime(ms) {
    var s = Math.floor(ms / 1000);
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  function pathBetween(a, b) {
    if (a === b) return [a];
    var r1 = rowOf(a), c1 = colOf(a), r2 = rowOf(b), c2 = colOf(b);
    var dr = r2 - r1, dc = c2 - c1;
    if (dr !== 0 && dc !== 0 && Math.abs(dr) !== Math.abs(dc)) return null;
    var steps = Math.max(Math.abs(dr), Math.abs(dc));
    var sr = dr === 0 ? 0 : dr / Math.abs(dr);
    var sc = dc === 0 ? 0 : dc / Math.abs(dc);
    var out = [];
    for (var k = 0; k <= steps; k++) out.push(idx(r1 + sr * k, c1 + sc * k));
    return out;
  }

  function preview(b) {
    clearMarks();
    state.words.forEach(function (w) { if (w.found) markFound(w.cells); });
    var path = pathBetween(state.startIdx, b);
    var cellsToShow = path || [state.startIdx, b];
    cellsToShow.forEach(function (i) {
      if (!state.cellEls[i].classList.contains('is-found')) state.cellEls[i].classList.add('is-pick');
    });
  }

  function pickCell(i) {
    var b = state.cellEls[i];
    if (!b || b.classList.contains('is-found')) return;
    startTimer();
    state.startIdx = i;
    el.msg.className = 'feedback reveal';
    el.msg.textContent = '끝 글자를 눌러 주세요.';
    clearMarks();
    state.words.forEach(function (w) { if (w.found) markFound(w.cells); });
    b.classList.add('is-pick');
  }

  function commit(a, b) {
    if (a === null || b === null || a === b) { pickCell(b); return; }
    var path = pathBetween(a, b);
    if (!path || path.length < 2) {
      el.msg.className = 'feedback no';
      el.msg.textContent = '곧은 줄로 이어 주세요. 가로, 세로, 대각선이면 됩니다.';
      state.startIdx = null;
      clearMarks();
      state.words.forEach(function (w) { if (w.found) markFound(w.cells); });
      return;
    }
    var text = path.map(function (i) { return state.letters[i]; }).join('');
    var hit = null;
    for (var i = 0; i < state.words.length; i++) {
      var w = state.words[i];
      if (!w.found && w.word === text) { hit = w; break; }
    }
    if (hit) {
      hit.found = true;
      state.foundCount++;
      markFound(hit.cells);
      state.startIdx = null;
      el.found.textContent = state.foundCount;
      drawList();
      el.msg.className = 'feedback ok';
      el.msg.textContent = '「' + hit.word + '」를 찾았습니다.';
      if (state.foundCount === state.words.length) finish();
    } else {
      state.startIdx = null;
      clearMarks();
      state.words.forEach(function (w) { if (w.found) markFound(w.cells); });
      var isWord = state.words.some(function (w) { return w.word === text; });
      el.msg.className = 'feedback no';
      el.msg.textContent = isWord ? '그 단어는 이미 찾았습니다.' : '이 줄에는 단어가 없습니다. 다시 찾아보세요.';
    }
  }

  function finish() {
    state.done = true;
    stopTimer();
    var t = formatTime(Date.now() - state.startTime);
    el.banner.hidden = false;
    el.banner.className = 'result-banner';
    el.banner.innerHTML = '다섯 단어를 모두 찾았습니다!<span class="sub">걸린 시간 ' + t + (state.hints ? ' · 힌트 ' + state.hints + '번' : '') + '</span>' +
      '<br><button class="btn btn-primary" type="button" id="wAgain">새 판으로 한 번 더</button>';
    document.getElementById('wAgain').addEventListener('click', function () { newBoard(state.theme); });
    el.banner.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function newBoard(theme) {
    stopTimer();
    state.theme = theme;
    state.foundCount = 0;
    state.hints = 0;
    state.startIdx = null;
    state.dragging = false;
    state.done = false;
    el.time.textContent = '0:00';
    el.hints.textContent = '0';
    el.found.textContent = '0';
    el.msg.textContent = '';
    el.msg.className = 'feedback';
    el.banner.hidden = true;
    el.banner.innerHTML = '';
    el.chips.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-theme') === theme ? 'true' : 'false');
    });
    buildBoard(theme);
    el.total.textContent = state.words.length;
    drawGrid();
    drawList();
  }

  function cellIndexFromPoint(x, y) {
    var node = document.elementFromPoint(x, y);
    if (!node || !node.closest) return null;
    var cell = node.closest('.wcell');
    if (!cell) return null;
    return Number(cell.dataset.i);
  }

  el.grid.addEventListener('pointerdown', function (e) {
    if (state.done) return;
    var i = cellIndexFromPoint(e.clientX, e.clientY);
    if (i === null || state.cellEls[i].classList.contains('is-found')) return;
    e.preventDefault();
    startTimer();
    if (state.startIdx !== null && state.startIdx !== i) {
      // 두 번째 누름: 바로 이어서 확인
      state.dragging = true;
      state.hoverIdx = i;
      preview(i);
      return;
    }
    pickCell(i);
    state.dragging = true;
    state.hoverIdx = i;
    try { el.grid.setPointerCapture(e.pointerId); } catch (err) {}
  });

  el.grid.addEventListener('pointermove', function (e) {
    if (!state.dragging || state.startIdx === null) return;
    var i = cellIndexFromPoint(e.clientX, e.clientY);
    if (i === null || i === state.hoverIdx) return;
    state.hoverIdx = i;
    preview(i);
  });

  el.grid.addEventListener('pointerup', function (e) {
    if (!state.dragging) return;
    state.dragging = false;
    var i = cellIndexFromPoint(e.clientX, e.clientY);
    if (i === null) { i = state.hoverIdx; }
    if (i !== null && state.startIdx !== null && i !== state.startIdx) {
      commit(state.startIdx, i);
    } else if (i !== null && state.startIdx === i) {
      el.msg.className = 'feedback reveal';
      el.msg.textContent = '끝 글자를 눌러 주세요.';
    }
  });

  el.grid.addEventListener('pointercancel', function () {
    state.dragging = false;
  });

  el.hintBtn.addEventListener('click', function () {
    if (state.done) return;
    var target = null;
    for (var i = 0; i < state.words.length; i++) {
      if (!state.words[i].found) { target = state.words[i]; break; }
    }
    if (!target) return;
    state.hints++;
    el.hints.textContent = String(state.hints);
    clearMarks();
    state.words.forEach(function (w) { if (w.found) markFound(w.cells); });
    var first = target.cells[0];
    state.cellEls[first].classList.add('is-hint');
    el.msg.className = 'feedback reveal';
    el.msg.textContent = '「' + target.word + '」의 첫 글자를 표시했습니다.';
    setTimeout(function () {
      if (state.cellEls[first]) state.cellEls[first].classList.remove('is-hint');
    }, 2600);
  });

  el.clearBtn.addEventListener('click', function () {
    state.startIdx = null;
    clearMarks();
    state.words.forEach(function (w) { if (w.found) markFound(w.cells); });
    el.msg.className = 'feedback';
    el.msg.textContent = '';
  });

  el.newBtn.addEventListener('click', function () {
    var keys = Object.keys(THEMES);
    var next = keys[Math.floor(Math.random() * keys.length)];
    newBoard(next);
  });

  el.chips.forEach(function (b) {
    b.addEventListener('click', function () { newBoard(b.getAttribute('data-theme')); });
  });

  newBoard('과일');
})();
