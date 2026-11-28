/* =========================================================
   초성 퀴즈
   ========================================================= */
(function () {
  'use strict';

  var BANK = {
    '속담': [
      { q: '작은 것도 모으면 크게 된다는 뜻입니다.', a: '티끌 모아 태산' },
      { q: '넓은 세상을 모르는 사람을 이르는 말입니다.', a: '우물 안 개구리' },
      { q: '일을 시작하면 절반은 이룬 셈이라는 뜻입니다.', a: '시작이 반이다' },
      { q: '가까이 있는 것은 오히려 잘 모른다는 뜻입니다.', a: '등잔 밑이 어둡다' },
      { q: '둘이 힘을 합치면 쉬워진다는 뜻입니다.', a: '백지장도 맞들면 낫다' },
      { q: '어릴 때 든 버릇은 늙어서도 남는다는 뜻입니다.', a: '세 살 버릇 여든까지 간다' },
      { q: '소문은 걷잡을 수 없이 빨리 퍼진다는 뜻입니다.', a: '발 없는 말이 천 리 간다' },
      { q: '작은 하나로 전체를 짐작할 수 있다는 뜻입니다.', a: '하나를 보면 열을 안다' },
      { q: '남의 것이 더 좋아 보인다는 뜻입니다.', a: '남의 떡이 더 커 보인다' },
      { q: '정성을 다해 쌓으면 무너지지 않는다는 뜻입니다.', a: '공든 탑이 무너지랴' },
      { q: '아무리 잘하는 사람도 실수할 수 있다는 뜻입니다.', a: '원숭이도 나무에서 떨어진다' },
      { q: '이루기가 매우 어려운 일을 이르는 말입니다.', a: '하늘의 별 따기' },
      { q: '작은 잘못이 나중에 큰 잘못이 된다는 뜻입니다.', a: '바늘 도둑이 소 도둑 된다' },
      { q: '큰일도 작은 시작에서 비롯된다는 뜻입니다.', a: '천 리 길도 한 걸음부터' },
      { q: '어려운 사람에게도 좋은 날이 온다는 뜻입니다.', a: '쥐구멍에도 볕 들 날 있다' }
    ],
    '사자성어': [
      { q: '한 번에 두 가지 이익을 함께 얻는다는 뜻입니다.', a: '일석이조' },
      { q: '좋은 일과 나쁜 일은 미리 알 수 없다는 뜻입니다.', a: '새옹지마' },
      { q: '좋은 일에 더 좋은 일이 겹친다는 뜻입니다.', a: '금상첨화' },
      { q: '나쁜 일에 또 나쁜 일이 겹친다는 뜻입니다.', a: '설상가상' },
      { q: '조금 다를 뿐 크게 다르지 않다는 뜻입니다.', a: '오십보백보' },
      { q: '고생 끝에 즐거운 일이 온다는 뜻입니다.', a: '고진감래' },
      { q: '늙지 않고 오래 산다는 뜻입니다.', a: '불로장생' },
      { q: '건강하게 오래오래 사시라는 뜻입니다.', a: '만수무강' },
      { q: '많으면 많을수록 좋다는 뜻입니다.', a: '다다익선' },
      { q: '말을 하지 않아도 마음이 통한다는 뜻입니다.', a: '이심전심' },
      { q: '남을 깔보며 거리낌이 없다는 뜻입니다.', a: '안하무인' },
      { q: '스스로 잘했다고 칭찬한다는 뜻입니다.', a: '자화자찬' },
      { q: '눈을 비비고 다시 볼 만큼 크게 발전했다는 뜻입니다.', a: '괄목상대' },
      { q: '은혜를 잊고 오히려 해를 입힌다는 뜻입니다.', a: '배은망덕' },
      { q: '받은 은혜를 꼭 갚는다는 뜻입니다.', a: '결초보은' },
      { q: '팔짱을 끼고 가만히 보고만 있다는 뜻입니다.', a: '수수방관' },
      { q: '어려운 형편에서도 열심히 공부한다는 뜻입니다.', a: '형설지공' },
      { q: '일곱 번 넘어져도 여덟 번 일어난다는 뜻입니다.', a: '칠전팔기' },
      { q: '나날이 크게 발전한다는 뜻입니다.', a: '일취월장' },
      { q: '옛것을 익혀 새것을 안다는 뜻입니다.', a: '온고지신' },
      { q: '제자가 스승보다 더 뛰어나다는 뜻입니다.', a: '청출어람' },
      { q: '쏘는 대로 다 맞힌다는 뜻입니다.', a: '백발백중' },
      { q: '같은 처지끼리 서로 마음이 통한다는 뜻입니다.', a: '동병상련' },
      { q: '크게 늦게 이루어지는 사람을 이르는 말입니다.', a: '대기만성' },
      { q: '미리 대비하면 걱정이 없다는 뜻입니다.', a: '유비무환' },
      { q: '화가 오히려 복이 된다는 뜻입니다.', a: '전화위복' },
      { q: '어릴 때부터 함께 자란 친구를 이르는 말입니다.', a: '죽마고우' },
      { q: '금옷을 입고 고향으로 돌아온다는 뜻입니다.', a: '금의환향' },
      { q: '여러 가지 재주를 두루 갖추었다는 뜻입니다.', a: '다재다능' },
      { q: '보면 가지고 싶은 마음이 생긴다는 뜻입니다.', a: '견물생심' },
      { q: '막상 견주어 보니 서로 비슷하다는 뜻입니다.', a: '막상막하' },
      { q: '어리석은 사람도 꾸준히 하면 이룬다는 뜻입니다.', a: '우공이산' },
      { q: '자나 깨나 잊지 못한다는 뜻입니다.', a: '오매불망' },
      { q: '마음이 넓고 뜻이 큰 기운을 이르는 말입니다.', a: '호연지기' }
    ],
    '상식': [
      { q: '세종대왕이 만든 우리 글자입니다.', a: '한글' },
      { q: '지구에서 가장 넓은 바다입니다.', a: '태평양' },
      { q: '봄, 여름, 가을, 겨울을 함께 이르는 말입니다.', a: '사계절' },
      { q: '우리나라의 나라꽃입니다.', a: '무궁화' },
      { q: '우리나라의 국가입니다.', a: '애국가' },
      { q: '동해에 있는 우리 땅입니다.', a: '독도' },
      { q: '우리나라의 정식 이름입니다.', a: '대한민국' },
      { q: '한글의 옛 이름입니다.', a: '훈민정음' },
      { q: '훈민정음을 만든 임금입니다.', a: '세종대왕' },
      { q: '거북선을 이끌고 왜군을 물리친 장군입니다.', a: '이순신' },
      { q: '3월 1일 국경일입니다.', a: '삼일절' },
      { q: '8월 15일 국경일입니다.', a: '광복절' },
      { q: '10월 9일 국경일입니다.', a: '한글날' },
      { q: '10월 3일 국경일입니다.', a: '개천절' },
      { q: '한가위라고도 부르는 명절입니다.', a: '추석' },
      { q: '음력 1월 1일 명절입니다.', a: '설날' },
      { q: '한반도에서 가장 높은 산입니다.', a: '백두산' },
      { q: '제주도에 있는 가장 높은 산입니다.', a: '한라산' },
      { q: '편지를 보낼 때 봉투에 붙이는 것입니다.', a: '우표' },
      { q: '길을 건널 때 보는 불빛입니다.', a: '신호등' },
      { q: '불이 났을 때 부르는 곳입니다.', a: '소방서' },
      { q: '편지를 부치는 곳입니다.', a: '우체국' },
      { q: '종이로 만든 돈입니다.', a: '지폐' },
      { q: '음력 15일에 뜨는 둥근 달입니다.', a: '보름달' },
      { q: '비가 그친 뒤 하늘에 생기는 일곱 빛깔입니다.', a: '무지개' },
      { q: '겨울을 나기 위해 김치를 한꺼번에 담그는 일입니다.', a: '김장' },
      { q: '낮이 가장 긴 날입니다.', a: '하지' },
      { q: '밤이 가장 긴 날입니다.', a: '동지' }
    ],
    '음식': [
      { q: '잘 익은 김치와 돼지고기를 넣고 끓인 찌개입니다.', a: '김치찌개' },
      { q: '된장을 풀어 두부와 애호박을 넣고 끓인 찌개입니다.', a: '된장찌개' },
      { q: '부드러운 순두부를 넣고 얼큰하게 끓인 찌개입니다.', a: '순두부찌개' },
      { q: '밥에 나물과 고추장을 넣고 비벼 먹는 음식입니다.', a: '비빔밥' },
      { q: '간장 양념에 재운 고기를 구워 먹는 음식입니다.', a: '불고기' },
      { q: '당면과 채소를 볶아 만드는 음식입니다.', a: '잡채' },
      { q: '가래떡을 고추장 양념에 볶은 음식입니다.', a: '떡볶이' },
      { q: '돼지 뱃살을 두툼하게 썰어 구워 먹는 고기입니다.', a: '삼겹살' },
      { q: '메밀면을 차가운 육수에 말아 먹는 음식입니다.', a: '냉면' },
      { q: '밀가루 반죽을 칼로 썰어 넣고 끓인 국수입니다.', a: '칼국수' },
      { q: '밀가루 반죽을 손으로 뜯어 넣고 끓인 국입니다.', a: '수제비' },
      { q: '소갈비를 오래 끓여 만든 탕입니다.', a: '갈비탕' },
      { q: '소 머리와 사골을 오래 끓인 뽀얀 국입니다.', a: '설렁탕' },
      { q: '생일날 먹는 미역을 넣고 끓인 국입니다.', a: '미역국' },
      { q: '고기와 채소를 넣고 매콤하게 끓인 국입니다.', a: '육개장' },
      { q: '밥과 여러 재료를 김에 말아 썬 음식입니다.', a: '김밥' },
      { q: '밀가루 피에 고기와 채소를 넣어 빚은 음식입니다.', a: '만두' },
      { q: '멸치 육수에 국수를 말아 먹는 음식입니다.', a: '잔치국수' },
      { q: '밀가루 반죽에 채소를 넣고 기름에 부친 음식입니다.', a: '부침개' },
      { q: '엿기름으로 만든 달콤한 음료입니다.', a: '식혜' }
    ],
    '동물': [
      { q: '산속에 사는 줄무늬 맹수입니다.', a: '호랑이' },
      { q: '긴 코를 가진 아주 큰 동물입니다.', a: '코끼리' },
      { q: '목이 아주 긴 동물입니다.', a: '기린' },
      { q: '도토리를 모아 두는 작은 동물입니다.', a: '다람쥐' },
      { q: '야옹 하고 우는 동물입니다.', a: '고양이' },
      { q: '멍멍 하고 짖는 동물입니다.', a: '강아지' },
      { q: '짹짹거리며 다니는 작은 새입니다.', a: '참새' },
      { q: '검고 흰 깃털에 긴 꼬리를 가진 새입니다.', a: '까치' },
      { q: '봄에 찾아오는 제비는 이 새입니다.', a: '제비' },
      { q: '긴 다리로 서 있는 큰 새입니다.', a: '두루미' },
      { q: '등딱지가 있는 느린 동물입니다.', a: '거북이' },
      { q: '물속에서 뛰어오르는 똑똑한 동물입니다.', a: '돌고래' },
      { q: '물에서 사는 바다 동물입니다.', a: '물개' },
      { q: '남극에 사는 뒤뚱거리는 새입니다.', a: '펭귄' },
      { q: '날지 못하는 가장 큰 새입니다.', a: '타조' },
      { q: '여름에 맴맴 하고 우는 곤충입니다.', a: '매미' },
      { q: '줄지어 다니는 아주 작은 곤충입니다.', a: '개미' },
      { q: '꽃에서 꿀을 모으는 곤충입니다.', a: '꿀벌' },
      { q: '꽃밭에서 나는 날개가 예쁜 곤충입니다.', a: '나비' },
      { q: '가을 하늘을 가볍게 나는 곤충입니다.', a: '잠자리' }
    ]
  };

  var CHO = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];

  function toChosung(text) {
    var out = '';
    for (var i = 0; i < text.length; i++) {
      var code = text.charCodeAt(i);
      if (code >= 0xAC00 && code <= 0xD7A3) {
        out += CHO[Math.floor((code - 0xAC00) / 588)];
      } else if (text.charAt(i) === ' ') {
        out += ' ';
      }
    }
    return out;
  }

  function normalize(text) {
    return String(text).replace(/[\s.,·'"’‘?!~\-()]/g, '');
  }

  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  var el = {
    chips: document.querySelectorAll('.chip'),
    pos: document.getElementById('qPos'),
    total: document.getElementById('qTotal'),
    right: document.getElementById('qRight'),
    streak: document.getElementById('qStreak'),
    score: document.getElementById('qScore'),
    catLabel: document.getElementById('qCatLabel'),
    chosung: document.getElementById('qChosung'),
    hint: document.getElementById('qHint'),
    input: document.getElementById('qInput'),
    check: document.getElementById('qCheck'),
    feedback: document.getElementById('qFeedback'),
    hintBtn: document.getElementById('qHintBtn'),
    show: document.getElementById('qShow'),
    next: document.getElementById('qNext'),
    reset: document.getElementById('qReset')
  };

  var state = {
    cat: '속담',
    pool: [],
    pos: 0,
    right: 0,
    streak: 0,
    score: 0,
    hintLevel: 0,
    answered: false,
    finished: false
  };

  function current() {
    return state.pool[state.pos] || null;
  }

  function startGame(cat) {
    state.cat = cat;
    state.pool = shuffle(BANK[cat].slice());
    state.pos = 0;
    state.right = 0;
    state.streak = 0;
    state.score = 0;
    state.finished = false;
    el.chips.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-cat') === cat ? 'true' : 'false');
    });
    render();
  }

  function updateStats() {
    el.pos.textContent = Math.min(state.pos + 1, state.pool.length);
    el.total.textContent = state.pool.length;
    el.right.textContent = state.right;
    el.streak.textContent = state.streak;
    el.score.textContent = state.score;
  }

  function render() {
    var item = current();
    state.hintLevel = 0;
    state.answered = false;
    updateStats();
    if (!item) {
      el.catLabel.textContent = state.cat;
      el.chosung.textContent = '';
      el.hint.textContent = '문제를 모두 풀었습니다.';
      el.input.value = '';
      el.input.disabled = true;
      el.check.disabled = true;
      el.hintBtn.disabled = true;
      el.show.disabled = true;
      el.next.textContent = '다시 풀기';
      el.feedback.className = 'feedback reveal';
      el.feedback.innerHTML = '이 종류의 문제 <b>' + state.right + '개</b>를 맞히셨습니다. 점수 <b>' + state.score + '점</b>.';
      return;
    }
    el.catLabel.textContent = state.cat + ' · ' + item.a.replace(/\s/g, '').length + '글자';
    el.chosung.textContent = toChosung(item.draw || item.a);
    el.hint.textContent = item.q;
    el.input.value = '';
    el.input.disabled = false;
    el.check.disabled = false;
    el.hintBtn.disabled = false;
    el.show.disabled = false;
    el.hintBtn.textContent = '힌트 보기';
    el.next.textContent = '다음 문제';
    el.feedback.className = 'feedback';
    el.feedback.textContent = '';
    el.input.focus({ preventScroll: true });
  }

  function giveHint() {
    var item = current();
    if (!item || state.answered) return;
    var answer = (item.draw || item.a);
    state.hintLevel += 1;
    el.feedback.className = 'feedback reveal';
    if (state.hintLevel === 1) {
      el.feedback.textContent = '정답은 ' + answer.replace(/\s/g, '').length + '글자입니다. 첫 글자는 「' + answer.charAt(0) + '」로 시작합니다.';
      el.hintBtn.textContent = '힌트 한 번 더';
    } else if (state.hintLevel === 2) {
      var half = Math.max(1, Math.ceil(answer.length / 2));
      el.feedback.textContent = '앞부분은 「' + answer.slice(0, half) + '」입니다.';
      el.hintBtn.textContent = '힌트 다 봤어요';
      el.hintBtn.disabled = true;
    }
  }

  function checkAnswer() {
    var item = current();
    if (!item || state.answered || !item.a) return;
    var typed = normalize(el.input.value);
    if (!typed) {
      el.feedback.className = 'feedback no';
      el.feedback.textContent = '정답을 적어 주세요.';
      el.input.focus({ preventScroll: true });
      return;
    }
    if (typed === normalize(item.a)) {
      state.answered = true;
      state.streak += 1;
      state.right += 1;
      var gain = 10 + Math.min(state.streak - 1, 5) * 5;
      state.score += gain;
      el.feedback.className = 'feedback ok';
      el.feedback.innerHTML = '정답입니다! <b>' + item.a + '</b> · +' + gain + '점';
      if (state.streak >= 3) {
        el.feedback.innerHTML += '<br><span style="font-size:17px;color:var(--terra-dark)">' + state.streak + '문제 연속 정답입니다.</span>';
      }
      el.check.disabled = true;
      el.hintBtn.disabled = true;
      el.show.disabled = true;
      el.input.disabled = true;
      el.next.focus({ preventScroll: true });
      updateStats();
    } else {
      el.feedback.className = 'feedback no';
      el.feedback.textContent = '조금 다릅니다. 다시 한 번 생각해 보세요.';
      el.input.select();
    }
  }

  function revealAnswer() {
    var item = current();
    if (!item || state.answered || !item.a) return;
    state.answered = true;
    state.streak = 0;
    el.feedback.className = 'feedback reveal';
    el.feedback.innerHTML = '정답은 <b>' + item.a + '</b>입니다. 다음에 다시 만나면 기억하실 거예요.';
    el.check.disabled = true;
    el.hintBtn.disabled = true;
    el.show.disabled = true;
    el.input.disabled = true;
    updateStats();
    el.next.focus({ preventScroll: true });
  }

  function nextQuestion() {
    if (state.finished) {
      startGame(state.cat);
      return;
    }
    if (!state.answered) {
      el.feedback.className = 'feedback no';
      el.feedback.textContent = '정답을 확인하거나 정답 보기를 누른 뒤 넘어가 주세요.';
      return;
    }
    if (state.pos + 1 >= state.pool.length) {
      state.pos = state.pool.length;
      state.finished = true;
      render();
      return;
    }
    state.pos += 1;
    render();
  }

  el.chips.forEach(function (btn) {
    btn.addEventListener('click', function () {
      startGame(btn.getAttribute('data-cat'));
    });
  });
  el.check.addEventListener('click', checkAnswer);
  el.hintBtn.addEventListener('click', giveHint);
  el.show.addEventListener('click', revealAnswer);
  el.next.addEventListener('click', nextQuestion);
  el.reset.addEventListener('click', function () { startGame(state.cat); });
  el.input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (state.answered) nextQuestion();
      else checkAnswer();
    }
  });

  startGame('속담');
})();
