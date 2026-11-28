/* =========================================================
   같은 그림 찾기 · 1~25 숫자 순서
   ========================================================= */
(function () {
  'use strict';

  var SYMBOLS = ['🍎', '🍇', '🍊', '🍓', '🍑', '🍋', '🍉', '🍒'];

  var el = {
    tabs: document.querySelectorAll('.tabs button'),
    panelCards: document.getElementById('panelCards'),
    panelNumbers: document.getElementById('panelNumbers'),
    sizeChips: document.querySelectorAll('.chip[data-size]'),
    board: document.getElementById('memBoard'),
    pairs: document.getElementById('mPairs'),
    pairsTotal: document.getElementById('mPairsTotal'),
    moves: document.getElementById('mMoves'),
    time: document.getElementById('mTime'),
    restart: document.getElementById('mRestart'),
    banner: document.getElementById('mBanner'),
    schulte: document.getElementById('schulte'),
    nNext: document.getElementById('nNext'),
    nTime: document.getElementById('nTime'),
    nBest: document.getElementById('nBest'),
    nMiss: document.getElementById('nMiss'),
    nFeedback: document.getElementById('nFeedback'),
    nRestart: document.getElementById('nRestart')
  };

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function fmt(ms) {
    var s = Math.floor(ms / 1000);
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
  }
  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  /* ===================== 카드 짝맞추기 ===================== */
  var cards = {
    size: 12,
    deck: [],
    first: null,
    second: null,
    lock: false,
    pairs: 0,
    moves: 0,
    start: 0,
    timer: null,
    started: false
  };

  function cardBuild(size) {
    clearInterval(cards.timer);
    cards.size = size;
    cards.deck = [];
    cards.first = null;
    cards.second = null;
    cards.lock = false;
    cards.pairs = 0;
    cards.moves = 0;
    cards.started = false;
    el.moves.textContent = '0';
    el.pairs.textContent = '0';
    el.time.textContent = '0:00';
    el.banner.hidden = true;
    el.banner.innerHTML = '';

    var pairCount = size / 2;
    var picks = SYMBOLS.slice(0, pairCount);
    var all = picks.concat(picks);
    shuffle(all);
    all.forEach(function (sym, i) {
      cards.deck.push({ symbol: sym, open: false, done: false, i: i });
    });

    el.pairsTotal.textContent = String(pairCount);
    el.board.className = 'memory-board ' + (size === 16 ? 'cols-4' : 'cols-4');
    el.board.innerHTML = '';
    cards.deck.forEach(function (c, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'mcard';
      b.dataset.i = String(i);
      b.setAttribute('aria-label', '카드 ' + (i + 1));
      var back = document.createElement('span');
      back.className = 'back';
      back.textContent = '?';
      var face = document.createElement('span');
      face.className = 'face';
      face.textContent = c.symbol;
      b.appendChild(back);
      b.appendChild(face);
      el.board.appendChild(b);
      c.el = b;
    });

    el.sizeChips.forEach(function (chip) {
      chip.setAttribute('aria-pressed', String(Number(chip.getAttribute('data-size')) === size));
    });
  }

  function cardTimer() {
    if (cards.started) return;
    cards.started = true;
    cards.start = Date.now();
    cards.timer = setInterval(function () {
      el.time.textContent = fmt(Date.now() - cards.start);
    }, 500);
  }

  function cardOpen(card) {
    card.open = true;
    card.el.classList.add('is-open');
  }

  function cardClose(card) {
    card.open = false;
    card.el.classList.remove('is-open');
  }

  function cardClick(card) {
    if (cards.lock || card.open || card.done) return;
    cardTimer();
    cardOpen(card);
    if (!cards.first) {
      cards.first = card;
      return;
    }
    cards.second = card;
    cards.moves += 1;
    el.moves.textContent = String(cards.moves);
    cards.lock = true;
    if (cards.first.symbol === card.symbol) {
      cards.first.done = true;
      card.done = true;
      cards.first.el.classList.add('is-done');
      card.el.classList.add('is-done');
      cards.pairs += 1;
      el.pairs.textContent = String(cards.pairs);
      cards.first = null;
      cards.second = null;
      cards.lock = false;
      if (cards.pairs === cards.size / 2) cardWin();
    } else {
      var a = cards.first, b = card;
      setTimeout(function () {
        cardClose(a);
        cardClose(b);
        cards.first = null;
        cards.second = null;
        cards.lock = false;
      }, 850);
    }
  }

  function cardWin() {
    clearInterval(cards.timer);
    var ms = Date.now() - cards.start;
    el.banner.hidden = false;
    el.banner.className = 'result-banner';
    el.banner.innerHTML = '짝을 모두 맞추었습니다!' +
      '<span class="sub">걸린 시간 ' + fmt(ms) + ' · 뒤집은 횟수 ' + cards.moves + '번</span>' +
      '<br><button class="btn btn-primary" type="button" id="mAgain">한 번 더</button>';
    document.getElementById('mAgain').addEventListener('click', function () { cardBuild(cards.size); });
  }

  el.board.addEventListener('click', function (e) {
    var b = e.target.closest('.mcard');
    if (!b) return;
    cardClick(cards.deck[Number(b.dataset.i)]);
  });

  el.sizeChips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      cardBuild(Number(chip.getAttribute('data-size')));
    });
  });
  el.restart.addEventListener('click', function () { cardBuild(cards.size); });

  /* ===================== 1~25 숫자 순서 ===================== */
  var nums = {
    expected: 1,
    miss: 0,
    start: 0,
    timer: null,
    started: false,
    buttons: []
  };

  function numBuild() {
    clearInterval(nums.timer);
    nums.expected = 1;
    nums.miss = 0;
    nums.started = false;
    el.nNext.textContent = '1';
    el.nTime.textContent = '0:00';
    el.nMiss.textContent = '0';
    el.nFeedback.className = 'feedback';
    el.nFeedback.textContent = '1부터 25까지 차례로 눌러 주세요. 1을 누르면 시간이 시작됩니다.';

    var values = [];
    for (var i = 1; i <= 25; i++) values.push(i);
    shuffle(values);

    el.schulte.innerHTML = '';
    nums.buttons = [];
    values.forEach(function (v) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = String(v);
      b.dataset.v = String(v);
      el.schulte.appendChild(b);
      nums.buttons.push(b);
    });
    highlightNext();
    showBest();
  }

  function highlightNext() {
    nums.buttons.forEach(function (b) {
      b.classList.toggle('is-next', Number(b.dataset.v) === nums.expected);
    });
  }

  function showBest() {
    var best = read('brainGames.schulte.best');
    if (best) {
      el.nBest.textContent = fmt(Number(best));
    } else {
      el.nBest.textContent = '-';
    }
  }

  function numClick(v) {
    if (v < nums.expected) return;
    if (!nums.started) {
      nums.started = true;
      nums.start = Date.now();
      nums.timer = setInterval(function () {
        el.nTime.textContent = fmt(Date.now() - nums.start);
      }, 300);
    }
    if (v === nums.expected) {
      var b = nums.buttons.filter(function (x) { return Number(x.dataset.v) === v; })[0];
      b.classList.add('is-done');
      b.classList.remove('is-next');
      b.disabled = true;
      nums.expected += 1;
      el.nNext.textContent = nums.expected > 25 ? '끝' : String(nums.expected);
      if (nums.expected > 25) {
        numWin();
        return;
      }
      highlightNext();
    } else {
      nums.miss += 1;
      el.nMiss.textContent = String(nums.miss);
      el.nFeedback.className = 'feedback no';
      el.nFeedback.textContent = '다음은 ' + nums.expected + '입니다. 차례대로 눌러 주세요.';
      setTimeout(function () {
        if (nums.expected <= 25) {
          el.nFeedback.className = 'feedback';
          el.nFeedback.textContent = '';
        }
      }, 1600);
    }
  }

  function numWin() {
    clearInterval(nums.timer);
    var ms = Date.now() - nums.start;
    highlightNext();
    el.nFeedback.className = 'feedback ok';
    var best = read('brainGames.schulte.best');
    var isBest = !best || ms < Number(best);
    if (isBest) store('brainGames.schulte.best', String(ms));
    showBest();
    el.nFeedback.innerHTML = '25까지 모두 누르셨습니다! 걸린 시간 <b>' + fmt(ms) + '</b>' +
      (isBest ? ' · 최고 기록을 세우셨습니다.' : ' · 최고 기록은 ' + fmt(Number(read('brainGames.schulte.best'))) + '입니다.');
    el.nFeedback.className = 'feedback ok';
  }

  el.schulte.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    numClick(Number(b.dataset.v));
  });
  el.nRestart.addEventListener('click', numBuild);

  /* ===================== 탭 ===================== */
  function setMode(mode) {
    el.tabs.forEach(function (t) {
      t.setAttribute('aria-selected', t.getAttribute('data-mode') === mode ? 'true' : 'false');
    });
    var isCards = mode === 'cards';
    el.panelCards.hidden = !isCards;
    el.panelNumbers.hidden = isCards;
    el.banner.hidden = true;
    el.banner.innerHTML = '';
    if (isCards) cardTimerGuard();
    else highlightNext();
  }

  function cardTimerGuard() {
    if (cards.started) {
      // 탭을 다녀와도 시간이 이어지도록 남은 시간만 다시 표시
      el.time.textContent = fmt(Date.now() - cards.start);
      if (!cards.timer) {
        cards.timer = setInterval(function () {
          el.time.textContent = fmt(Date.now() - cards.start);
        }, 500);
      }
    }
  }

  el.tabs.forEach(function (t) {
    t.addEventListener('click', function () { setMode(t.getAttribute('data-mode')); });
  });

  cardBuild(12);
  numBuild();
})();
