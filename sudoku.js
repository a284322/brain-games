/* =========================================================
   스도쿠
   ========================================================= */
(function () {
  'use strict';

  var DIFF = {
    easy: { givens: 40, label: '초급' },
    normal: { givens: 33, label: '중급' },
    hard: { givens: 27, label: '고급' }
  };

  var el = {
    board: document.getElementById('sudokuBoard'),
    pad: document.getElementById('pad'),
    chips: document.querySelectorAll('.chip[data-diff]'),
    newBtn: document.getElementById('sNew'),
    left: document.getElementById('sLeft'),
    err: document.getElementById('sErr'),
    time: document.getElementById('sTime'),
    hints: document.getElementById('sHints'),
    notes: document.getElementById('tNotes'),
    erase: document.getElementById('tErase'),
    hint: document.getElementById('tHint'),
    check: document.getElementById('tCheck'),
    feedback: document.getElementById('sFeedback'),
    banner: document.getElementById('sBanner')
  };

  var S = {
    diff: 'easy',
    solution: [],
    puzzle: [],
    values: [],
    notes: [],
    given: [],
    selected: null,
    notesMode: false,
    hints: 0,
    startTime: 0,
    timerId: null,
    started: false,
    solved: false,
    cellEls: []
  };

  /* ---------- 문제 만들기 ---------- */
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function rowOf(i) { return Math.floor(i / 9); }
  function colOf(i) { return i % 9; }
  function boxOf(i) { return Math.floor(rowOf(i) / 3) * 3 + Math.floor(colOf(i) / 3); }

  function usedMask(g, i) {
    var mask = 0;
    var r = rowOf(i), c = colOf(i);
    var br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
    for (var k = 0; k < 9; k++) {
      var v1 = g[r * 9 + k];
      if (v1) mask |= 1 << v1;
      var v2 = g[k * 9 + c];
      if (v2) mask |= 1 << v2;
      var v3 = g[(br + Math.floor(k / 3)) * 9 + (bc + (k % 3))];
      if (v3) mask |= 1 << v3;
    }
    return mask;
  }

  function candidateList(g, i) {
    var mask = usedMask(g, i);
    var out = [];
    for (var v = 1; v <= 9; v++) if (!(mask & (1 << v))) out.push(v);
    return out;
  }

  function pickEmpty(g) {
    var best = -1, bestCount = 10, bestCands = null;
    for (var i = 0; i < 81; i++) {
      if (g[i]) continue;
      var cands = candidateList(g, i);
      if (cands.length < bestCount) {
        best = i; bestCount = cands.length; bestCands = cands;
        if (bestCount === 0) break;
      }
    }
    if (best === -1) return null;
    return { index: best, cands: bestCands };
  }

  function fillGrid(g) {
    var pick = pickEmpty(g);
    if (!pick) return true;
    var cands = shuffle(pick.cands);
    for (var k = 0; k < cands.length; k++) {
      g[pick.index] = cands[k];
      if (fillGrid(g)) return true;
      g[pick.index] = 0;
    }
    return false;
  }

  function countSolutions(g, limit) {
    var pick = pickEmpty(g);
    if (!pick) return 1;
    if (pick.cands.length === 0) return 0;
    var total = 0;
    for (var k = 0; k < pick.cands.length; k++) {
      g[pick.index] = pick.cands[k];
      total += countSolutions(g, limit - total);
      g[pick.index] = 0;
      if (total >= limit) break;
    }
    return total;
  }

  function makePuzzle(givensTarget) {
    var solution = new Array(81).fill(0);
    fillGrid(solution);
    var puzzle = solution.slice();
    var order = shuffle(Array.from({ length: 81 }, function (_, i) { return i; }));
    var givens = 81;
    for (var k = 0; k < order.length; k++) {
      if (givens <= givensTarget) break;
      var i = order[k];
      var backup = puzzle[i];
      if (!backup) continue;
      puzzle[i] = 0;
      var test = puzzle.slice();
      if (countSolutions(test, 2) !== 1) {
        puzzle[i] = backup;
      } else {
        givens -= 1;
      }
    }
    return { puzzle: puzzle, solution: solution };
  }

  /* ---------- 그리기 ---------- */
  function buildBoard() {
    el.board.innerHTML = '';
    S.cellEls = [];
    for (var i = 0; i < 81; i++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'scell';
      b.dataset.i = String(i);
      b.setAttribute('role', 'gridcell');
      if (colOf(i) === 2 || colOf(i) === 5) b.classList.add('th-b');
      if (rowOf(i) === 2 || rowOf(i) === 5) b.classList.add('th-r');
      el.board.appendChild(b);
      S.cellEls.push(b);
    }
  }

  function buildPad() {
    el.pad.innerHTML = '';
    for (var v = 1; v <= 9; v++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.dataset.v = String(v);
      b.textContent = String(v);
      b.setAttribute('aria-label', v + ' 넣기');
      el.pad.appendChild(b);
    }
  }

  function fmt(ms) {
    var s = Math.floor(ms / 1000);
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  function findConflicts() {
    var bad = {};
    var units = [];
    for (var u = 0; u < 9; u++) {
      var row = [], col = [], box = [];
      for (var k = 0; k < 9; k++) {
        row.push(u * 9 + k);
        col.push(k * 9 + u);
        var br = Math.floor(u / 3) * 3, bc = (u % 3) * 3;
        box.push((br + Math.floor(k / 3)) * 9 + (bc + (k % 3)));
      }
      units.push(row, col, box);
    }
    units.forEach(function (unit) {
      var seen = {};
      unit.forEach(function (i) {
        var v = S.values[i];
        if (!v) return;
        if (seen[v] !== undefined) { bad[seen[v]] = true; bad[i] = true; }
        else seen[v] = i;
      });
    });
    return bad;
  }

  function render() {
    var conflicts = findConflicts();
    var sel = S.selected;
    var selVal = sel !== null ? S.values[sel] : 0;
    var selRow = sel !== null ? rowOf(sel) : -1;
    var selCol = sel !== null ? colOf(sel) : -1;
    var selBox = sel !== null ? boxOf(sel) : -1;

    for (var i = 0; i < 81; i++) {
      var b = S.cellEls[i];
      var v = S.values[i];
      var classes = 'scell';
      if (S.given[i]) classes += ' is-given';
      if (colOf(i) === 2 || colOf(i) === 5) classes += ' th-b';
      if (rowOf(i) === 2 || rowOf(i) === 5) classes += ' th-r';
      if (sel !== null) {
        if (rowOf(i) === selRow || colOf(i) === selCol || boxOf(i) === selBox) classes += ' is-peer';
        if (i === sel) classes += ' is-selected';
        if (selVal && v === selVal && i !== sel) classes += ' is-same';
      }
      if (conflicts[i]) classes += ' is-error';
      if (b.dataset.hint === '1') classes += ' is-hint';
      b.className = classes;
      if (v) {
        b.textContent = String(v);
      } else if (S.notes[i] && S.notes[i].length) {
        var html = '<span class="snotes">';
        for (var n = 1; n <= 9; n++) {
          html += '<span>' + (S.notes[i].indexOf(n) !== -1 ? n : '') + '</span>';
        }
        html += '</span>';
        b.innerHTML = html;
      } else {
        b.textContent = '';
      }
    }

    var left = 0;
    for (var j = 0; j < 81; j++) if (!S.values[j]) left += 1;
    el.left.textContent = String(left);
    el.err.textContent = String(Object.keys(conflicts).length);
  }

  function josa(n) {
    return [2, 4, 5, 9].indexOf(n) !== -1 ? '를' : '을';
  }

  function startTimer() {
    if (S.started) return;
    S.started = true;
    S.startTime = Date.now();
    S.timerId = setInterval(function () {
      el.time.textContent = fmt(Date.now() - S.startTime);
    }, 500);
  }

  function startGame(diff) {
    S.diff = diff || S.diff;
    clearInterval(S.timerId);
    S.timerId = null;
    S.started = false;
    S.solved = false;
    S.hints = 0;
    S.selected = null;
    S.notesMode = false;
    el.notes.setAttribute('aria-pressed', 'false');
    el.time.textContent = '0:00';
    el.hints.textContent = '0';
    el.err.textContent = '0';
    el.banner.hidden = true;
    el.banner.innerHTML = '';
    el.feedback.className = 'feedback reveal';
    el.feedback.textContent = '문제를 만드는 중입니다. 잠시만 기다려 주세요.';
    el.chips.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-diff') === S.diff ? 'true' : 'false');
    });

    setTimeout(function () {
      var made = makePuzzle(DIFF[S.diff].givens);
      S.solution = made.solution;
      S.puzzle = made.puzzle;
      S.values = made.puzzle.slice();
      S.given = made.puzzle.map(function (v) { return v !== 0; });
      S.notes = Array.from({ length: 81 }, function () { return []; });
      buildBoard();
      render();
      el.feedback.className = 'feedback';
      el.feedback.textContent = DIFF[S.diff].label + ' 문제입니다. 빈칸을 눌러 숫자를 넣어 보세요.';
    }, 40);
  }

  /* ---------- 입력 ---------- */
  function selectCell(i) {
    if (S.given[i]) { S.selected = i; render(); return; }
    S.selected = i;
    render();
  }

  function enterNumber(v) {
    if (S.solved || S.selected === null) {
      if (S.selected === null) {
        el.feedback.className = 'feedback reveal';
        el.feedback.textContent = '먼저 숫자를 넣을 칸을 눌러 주세요.';
      }
      return;
    }
    if (S.given[S.selected]) {
      el.feedback.className = 'feedback reveal';
      el.feedback.textContent = '처음부터 주어진 숫자는 바꿀 수 없습니다.';
      return;
    }
    startTimer();
    var i = S.selected;
    el.feedback.className = 'feedback';
    el.feedback.textContent = '';
    if (S.notesMode && !S.values[i]) {
      var arr = S.notes[i];
      var at = arr.indexOf(v);
      if (at === -1) arr.push(v); else arr.splice(at, 1);
      arr.sort();
    } else {
      S.values[i] = S.values[i] === v ? 0 : v;
      S.notes[i] = [];
      if (S.cellEls[i]) S.cellEls[i].dataset.hint = '';
    }
    render();
    checkSolved();
  }

  function eraseCell() {
    if (S.selected === null) {
      el.feedback.className = 'feedback reveal';
      el.feedback.textContent = '먼저 지울 칸을 눌러 주세요.';
      return;
    }
    var i = S.selected;
    if (S.given[i]) {
      el.feedback.className = 'feedback reveal';
      el.feedback.textContent = '주어진 숫자는 지울 수 없습니다.';
      return;
    }
    S.values[i] = 0;
    S.notes[i] = [];
    S.cellEls[i].dataset.hint = '';
    render();
  }

  function giveHint() {
    if (S.solved) return;
    var i = S.selected;
    if (i === null || S.given[i]) {
      for (var k = 0; k < 81; k++) {
        if (!S.given[k] && S.values[k] !== S.solution[k]) { i = k; break; }
      }
    }
    if (i === null || i === undefined) {
      el.feedback.className = 'feedback reveal';
      el.feedback.textContent = '채울 칸이 남아 있지 않습니다.';
      return;
    }
    if (S.given[i]) return;
    startTimer();
    S.selected = i;
    S.values[i] = S.solution[i];
    S.notes[i] = [];
    S.cellEls[i].dataset.hint = '1';
    S.hints += 1;
    el.hints.textContent = String(S.hints);
    el.feedback.className = 'feedback reveal';
    el.feedback.textContent = '힌트로 ' + S.solution[i] + josa(S.solution[i]) + ' 채웠습니다.';
    render();
    checkSolved();
  }

  function reportErrors() {
    var conflicts = findConflicts();
    var n = Object.keys(conflicts).length;
    el.feedback.className = n ? 'feedback no' : 'feedback ok';
    el.feedback.textContent = n
      ? '같은 줄에 같은 숫자가 ' + n + '칸 겹쳐 있습니다. 빨간 칸을 살펴보세요.'
      : '지금은 같은 줄에 겹친 숫자가 없습니다.';
  }

  function checkSolved() {
    var full = S.values.every(function (v) { return v !== 0; });
    if (!full) return;
    var wrong = 0;
    for (var i = 0; i < 81; i++) if (S.values[i] !== S.solution[i]) wrong += 1;
    if (wrong > 0) {
      el.feedback.className = 'feedback no';
      el.feedback.textContent = '칸은 모두 채웠지만 ' + wrong + '칸이 정답과 다릅니다. 겹친 숫자를 살펴보세요.';
      return;
    }
    S.solved = true;
    clearInterval(S.timerId);
    var ms = Date.now() - S.startTime;
    el.banner.hidden = false;
    el.banner.className = 'result-banner';
    el.banner.innerHTML = '스도쿠를 모두 풀었습니다!' +
      '<span class="sub">' + DIFF[S.diff].label + ' · 걸린 시간 ' + fmt(ms) + ' · 힌트 ' + S.hints + '번</span>' +
      '<br><button class="btn btn-primary" type="button" id="sAgain">새 문제 풀기</button>';
    document.getElementById('sAgain').addEventListener('click', function () { startGame(S.diff); });
    el.feedback.className = 'feedback ok';
    el.feedback.textContent = '축하합니다. 모든 칸이 정답입니다.';
  }

  /* ---------- 이벤트 ---------- */
  el.board.addEventListener('click', function (e) {
    var b = e.target.closest('.scell');
    if (!b) return;
    selectCell(Number(b.dataset.i));
  });

  el.pad.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    enterNumber(Number(b.dataset.v));
  });

  document.addEventListener('keydown', function (e) {
    if (e.key >= '1' && e.key <= '9') {
      if (S.selected !== null && document.activeElement && document.activeElement.classList.contains('scell')) {
        enterNumber(Number(e.key));
      }
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      if (S.selected !== null) eraseCell();
    } else if (e.key === 'ArrowLeft' && S.selected !== null) {
      S.selected = (S.selected + 80) % 81; render();
    } else if (e.key === 'ArrowRight' && S.selected !== null) {
      S.selected = (S.selected + 1) % 81; render();
    } else if (e.key === 'ArrowUp' && S.selected !== null) {
      S.selected = (S.selected + 72) % 81; render();
    } else if (e.key === 'ArrowDown' && S.selected !== null) {
      S.selected = (S.selected + 9) % 81; render();
    }
  });

  el.notes.addEventListener('click', function () {
    S.notesMode = !S.notesMode;
    el.notes.setAttribute('aria-pressed', String(S.notesMode));
    el.feedback.className = 'feedback reveal';
    el.feedback.textContent = S.notesMode ? '메모 쓰기가 켜졌습니다. 작은 후보 숫자를 적을 수 있습니다.' : '메모 쓰기가 꺼졌습니다.';
  });

  el.erase.addEventListener('click', eraseCell);
  el.hint.addEventListener('click', giveHint);
  el.check.addEventListener('click', reportErrors);
  el.newBtn.addEventListener('click', function () { startGame(S.diff); });
  el.chips.forEach(function (b) {
    b.addEventListener('click', function () { startGame(b.getAttribute('data-diff')); });
  });

  buildPad();
  startGame('easy');
})();
