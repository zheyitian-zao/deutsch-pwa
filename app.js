(function () {
  'use strict';

  /* ---------- 数据准备 ---------- */
  const bank = window.WORD_BANK || {};
  const order = (window.CATEGORY_ORDER || Object.keys(bank)).filter(function (key) {
    return bank[key] && Array.isArray(bank[key].words);
  });

  const catalog = [];
  order.forEach(function (key) {
    bank[key].words.forEach(function (word) {
      catalog.push(Object.assign({}, word, {
        category: key,
        categoryName: bank[key].name
      }));
    });
  });

  const KEYS = {
    memorized: 'deutschPwa.memorized.v1',
    recite: 'deutschPwa.recite.v1',
    quizCat: 'deutschPwa.quizCategory.v1',
    bankCat: 'deutschPwa.bankCategory.v1'
  };

  function load(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (err) {
      return fallback;
    }
  }

  function save(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      /* 隐私模式或存储空间不足时静默降级 */
    }
  }

  function validCategory(cat) {
    return cat === 'all' || order.indexOf(cat) !== -1;
  }

  let memorized = load(KEYS.memorized, {});
  if (!memorized || typeof memorized !== 'object' || Array.isArray(memorized)) memorized = {};

  const savedRecite = load(KEYS.recite, { category: 'all', index: 0 }) || {};
  const state = {
    recite: {
      category: validCategory(savedRecite.category) ? savedRecite.category : 'all',
      index: Number.isInteger(savedRecite.index) ? savedRecite.index : 0,
      list: []
    },
    quiz: {
      category: validCategory(load(KEYS.quizCat, 'all')) ? load(KEYS.quizCat, 'all') : 'all',
      current: null,
      lastId: null,
      answered: false,
      correct: 0,
      total: 0
    },
    bank: {
      category: validCategory(load(KEYS.bankCat, 'all')) ? load(KEYS.bankCat, 'all') : 'all',
      list: []
    }
  };

  const $ = function (id) { return document.getElementById(id); };
  const el = {
    installBtn: $('installBtn'),
    reciteCategories: $('reciteCategories'),
    reciteBadge: $('reciteBadge'),
    reciteProgress: $('reciteProgress'),
    reciteCategoryTag: $('reciteCategoryTag'),
    reciteWord: $('reciteWord'),
    reciteIpa: $('reciteIpa'),
    reciteMeaning: $('reciteMeaning'),
    reciteTip: $('reciteTip'),
    reciteCard: $('reciteCard'),
    reciteCounter: $('reciteCounter'),
    prevBtn: $('prevBtn'),
    nextBtn: $('nextBtn'),
    memorizeBtn: $('memorizeBtn'),
    speakBtn: $('speakBtn'),

    quizCategories: $('quizCategories'),
    quizBadge: $('quizBadge'),
    quizCategoryTag: $('quizCategoryTag'),
    quizWord: $('quizWord'),
    quizIpa: $('quizIpa'),
    quizInput: $('quizInput'),
    quizSpeakBtn: $('quizSpeakBtn'),
    hintBtn: $('hintBtn'),
    quizHint: $('quizHint'),
    submitBtn: $('submitBtn'),
    nextQuizBtn: $('nextQuizBtn'),
    resetQuizBtn: $('resetQuizBtn'),
    quizFeedback: $('quizFeedback'),
    feedbackTitle: $('feedbackTitle'),
    feedbackAnswer: $('feedbackAnswer'),
    feedbackTip: $('feedbackTip'),
    statCorrect: $('statCorrect'),
    statTotal: $('statTotal'),
    statRate: $('statRate'),

    bankCategories: $('bankCategories'),
    bankBadge: $('bankBadge'),
    bankSearch: $('bankSearch'),
    bankList: $('bankList'),
    bankEmpty: $('bankEmpty'),

    toast: $('toast')
  };

  let toastTimer = null;
  function toast(message) {
    el.toast.textContent = message;
    el.toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.toast.classList.remove('show');
    }, 2200);
  }

  function categoryOptions() {
    return [{ key: 'all', name: '全部' }].concat(order.map(function (key) {
      return { key: key, name: bank[key].name };
    }));
  }

  function wordsFor(category) {
    return category === 'all'
      ? catalog
      : catalog.filter(function (word) { return word.category === category; });
  }

  function setSegmented(container, current, onSelect) {
    container.textContent = '';
    categoryOptions().forEach(function (option) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'segment' + (option.key === current ? ' active' : '');
      button.textContent = option.name;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-selected', option.key === current ? 'true' : 'false');
      button.addEventListener('click', function () { onSelect(option.key); });
      container.appendChild(button);
    });
  }

  /* ---------- 背诵 ---------- */
  function persistRecite() {
    save(KEYS.recite, { category: state.recite.category, index: state.recite.index });
  }

  function renderRecite() {
    state.recite.list = wordsFor(state.recite.category);
    const list = state.recite.list;

    setSegmented(el.reciteCategories, state.recite.category, function (key) {
      state.recite.category = key;
      state.recite.index = 0;
      persistRecite();
      renderRecite();
    });

    if (!list.length) {
      el.reciteWord.textContent = '暂无单词';
      el.reciteIpa.textContent = '—';
      el.reciteMeaning.textContent = '去 data.js 添加吧';
      el.reciteTip.textContent = '';
      el.reciteBadge.textContent = '0 / 0';
      el.reciteProgress.style.width = '0%';
      el.reciteCounter.textContent = '第 0 / 0 个';
      return;
    }

    if (state.recite.index < 0 || state.recite.index >= list.length) state.recite.index = 0;
    const word = list[state.recite.index];
    const done = !!memorized[word.id];
    const doneCount = list.filter(function (item) { return !!memorized[item.id]; }).length;

    el.reciteWord.textContent = word.word;
    el.reciteIpa.textContent = word.ipa || '';
    el.reciteMeaning.textContent = word.meaning;
    el.reciteTip.textContent = word.tip ? '记忆提示：' + word.tip : '';
    el.reciteCategoryTag.textContent = word.categoryName;
    el.reciteCounter.textContent = '第 ' + (state.recite.index + 1) + ' / ' + list.length + ' 个';
    el.reciteBadge.textContent = doneCount + ' / ' + list.length;
    el.reciteProgress.style.width = (doneCount / list.length * 100) + '%';
    el.memorizeBtn.textContent = done ? '✓ 已记住' : '○ 已记住';
    el.memorizeBtn.classList.toggle('memorized', done);
    el.memorizeBtn.setAttribute('aria-pressed', done ? 'true' : 'false');
  }

  function changeRecite(step) {
    const list = state.recite.list;
    if (!list.length) return;
    state.recite.index = (state.recite.index + step + list.length) % list.length;
    persistRecite();
    renderRecite();
  }

  function toggleMemorized() {
    const word = state.recite.list[state.recite.index];
    if (!word) return;
    if (memorized[word.id]) {
      delete memorized[word.id];
      toast('已取消「已记住」');
    } else {
      memorized[word.id] = true;
      toast('已标记为已记住 ✓');
    }
    save(KEYS.memorized, memorized);
    renderRecite();
    renderBankList();
  }

  /* ---------- 朗读 ---------- */
  function speak(text) {
    if (!('speechSynthesis' in window)) {
      toast('当前浏览器不支持朗读');
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'de-DE';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      toast('朗读暂不可用');
    }
  }

  /* ---------- 自测 ---------- */
  function normalize(value) {
    return String(value === null || value === undefined ? '' : value)
      .toLowerCase()
      .replace(/[\s\u3000]/g, '')
      .replace(/[，。！？、,.!?；;：:“”‘’"'()（）\[\]【】\-—…·~～]/g, '');
  }

  function renderQuizStats() {
    const quiz = state.quiz;
    el.statCorrect.textContent = String(quiz.correct);
    el.statTotal.textContent = String(quiz.total);
    el.statRate.textContent = (quiz.total ? Math.round(quiz.correct / quiz.total * 100) : 0) + '%';
    el.quizBadge.textContent = quiz.correct + ' / ' + quiz.total;
  }

  function nextQuestion(focusInput) {
    const list = wordsFor(state.quiz.category);
    setSegmented(el.quizCategories, state.quiz.category, function (key) {
      state.quiz.category = key;
      save(KEYS.quizCat, key);
      nextQuestion(false);
    });

    if (!list.length) {
      state.quiz.current = null;
      el.quizWord.textContent = '暂无题目';
      el.quizIpa.textContent = '—';
      el.quizCategoryTag.textContent = '空词库';
      el.quizInput.value = '';
      el.quizInput.disabled = true;
      el.submitBtn.disabled = true;
      return;
    }

    let pool = list;
    if (list.length > 1 && state.quiz.lastId) {
      const others = list.filter(function (word) { return word.id !== state.quiz.lastId; });
      if (others.length) pool = others;
    }
    const word = pool[Math.floor(Math.random() * pool.length)];
    state.quiz.current = word;
    state.quiz.lastId = word.id;
    state.quiz.answered = false;

    el.quizWord.textContent = word.word;
    el.quizIpa.textContent = word.ipa || '';
    el.quizCategoryTag.textContent = state.quiz.category === 'all'
      ? '随机 · ' + word.categoryName
      : word.categoryName;
    el.quizInput.value = '';
    el.quizInput.disabled = false;
    el.quizHint.hidden = true;
    el.quizFeedback.hidden = true;
    el.hintBtn.disabled = false;
    el.submitBtn.disabled = false;
    el.submitBtn.textContent = '提交答案';
    el.nextQuizBtn.hidden = true;

    if (focusInput) {
      window.setTimeout(function () {
        try { el.quizInput.focus({ preventScroll: true }); } catch (err) { el.quizInput.focus(); }
      }, 80);
    }
  }

  function showHint() {
    const word = state.quiz.current;
    if (!word || state.quiz.answered) return;
    const primary = (word.accept && word.accept[0]) || word.meaning || '';
    const clean = primary.replace(/[\s\u3000，。！？、,.!?；;：:·…—\-]/g, '');
    el.quizHint.textContent = clean.length <= 1
      ? '提示：只有一个字，再想想～'
      : '提示：共 ' + clean.length + ' 个字，首字是「' + clean.charAt(0) + '」。';
    el.quizHint.hidden = false;
    el.hintBtn.disabled = true;
  }

  function submitAnswer() {
    const word = state.quiz.current;
    if (!word) return;
    if (state.quiz.answered) {
      nextQuestion(true);
      return;
    }

    const raw = el.quizInput.value.trim();
    if (!raw) {
      toast('先输入中文意思再提交哦');
      return;
    }

    const value = normalize(raw);
    const accepted = [word.meaning].concat(word.accept || []).map(normalize).filter(Boolean);
    const correct = accepted.some(function (answer) {
      return answer === value ||
        (value.length >= 2 && answer.indexOf(value) !== -1) ||
        (value.indexOf(answer) !== -1 && value.length <= answer.length + 2);
    });

    state.quiz.total += 1;
    if (correct) state.quiz.correct += 1;
    state.quiz.answered = true;

    el.quizInput.disabled = true;
    el.submitBtn.disabled = true;
    el.submitBtn.textContent = '已提交';
    el.hintBtn.disabled = true;
    el.quizHint.hidden = true;

    const alternatives = (word.accept || []).filter(function (answer) {
      return normalize(answer) !== normalize(word.meaning);
    });

    el.quizFeedback.className = 'feedback ' + (correct ? 'correct' : 'wrong');
    el.feedbackTitle.textContent = correct ? '✓ 答对了！' : '✗ 还差一点';
    el.feedbackAnswer.textContent = '正确答案：' + word.meaning +
      (alternatives.length ? '（也可：' + alternatives.join('、') + '）' : '');
    el.feedbackTip.textContent = word.tip ? '记忆提示：' + word.tip : '';
    el.quizFeedback.hidden = false;
    el.nextQuizBtn.hidden = false;
    renderQuizStats();
    toast(correct ? '答对啦，继续保持！' : '看看正确答案，记一下～');
  }

  /* ---------- 词库 ---------- */
  function renderBankList() {
    const query = el.bankSearch.value.trim().toLowerCase();
    const list = wordsFor(state.bank.category).filter(function (word) {
      if (!query) return true;
      return [word.word, word.ipa, word.meaning]
        .concat(word.accept || [])
        .some(function (field) { return String(field).toLowerCase().indexOf(query) !== -1; });
    });
    state.bank.list = list;
    el.bankBadge.textContent = list.length + ' 词';

    setSegmented(el.bankCategories, state.bank.category, function (key) {
      state.bank.category = key;
      save(KEYS.bankCat, key);
      renderBankList();
    });

    el.bankList.textContent = '';
    if (!list.length) {
      el.bankEmpty.hidden = false;
      return;
    }
    el.bankEmpty.hidden = true;

    list.forEach(function (word) {
      const done = !!memorized[word.id];
      const row = document.createElement('div');
      row.className = 'word-item' + (done ? ' done' : '');

      const check = document.createElement('button');
      check.type = 'button';
      check.className = 'check-btn' + (done ? ' checked' : '');
      check.textContent = done ? '✓' : '';
      check.setAttribute('aria-pressed', done ? 'true' : 'false');
      check.setAttribute('aria-label', done ? '取消已记住：' + word.word : '标记已记住：' + word.word);

      const info = document.createElement('div');
      info.className = 'word-info';
      const title = document.createElement('strong');
      title.textContent = word.word;
      const sub = document.createElement('small');
      sub.textContent = word.categoryName + ' · ' + (word.ipa || '');
      const meaning = document.createElement('p');
      meaning.className = 'word-meaning';
      meaning.textContent = word.meaning;
      info.appendChild(title);
      info.appendChild(sub);
      info.appendChild(meaning);

      check.addEventListener('click', function () {
        if (memorized[word.id]) delete memorized[word.id];
        else memorized[word.id] = true;
        save(KEYS.memorized, memorized);
        const nowDone = !!memorized[word.id];
        row.classList.toggle('done', nowDone);
        check.classList.toggle('checked', nowDone);
        check.textContent = nowDone ? '✓' : '';
        check.setAttribute('aria-pressed', nowDone ? 'true' : 'false');
        check.setAttribute('aria-label', nowDone ? '取消已记住：' + word.word : '标记已记住：' + word.word);
        renderRecite();
        toast(nowDone ? '已标记为已记住 ✓' : '已取消「已记住」');
      });

      row.appendChild(check);
      row.appendChild(info);
      el.bankList.appendChild(row);
    });
  }

  /* ---------- 导航 ---------- */
  function switchPage(page) {
    document.querySelectorAll('.page').forEach(function (section) {
      section.classList.toggle('active', section.id === 'page-' + page);
    });
    document.querySelectorAll('.nav-item').forEach(function (item) {
      const active = item.getAttribute('data-page') === page;
      item.classList.toggle('active', active);
      if (active) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    });
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (err) { window.scrollTo(0, 0); }
  }

  /* ---------- 事件绑定 ---------- */
  el.prevBtn.addEventListener('click', function () { changeRecite(-1); });
  el.nextBtn.addEventListener('click', function () { changeRecite(1); });
  el.memorizeBtn.addEventListener('click', toggleMemorized);
  el.speakBtn.addEventListener('click', function () {
    if (state.recite.list[state.recite.index]) speak(state.recite.list[state.recite.index].word);
  });
  el.quizSpeakBtn.addEventListener('click', function () {
    if (state.quiz.current) speak(state.quiz.current.word);
  });

  el.hintBtn.addEventListener('click', showHint);
  el.submitBtn.addEventListener('click', submitAnswer);
  el.nextQuizBtn.addEventListener('click', function () { nextQuestion(true); });
  el.resetQuizBtn.addEventListener('click', function () {
    state.quiz.correct = 0;
    state.quiz.total = 0;
    renderQuizStats();
    nextQuestion(false);
    toast('本次统计已重置');
  });
  el.quizInput.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      submitAnswer();
    }
  });

  el.bankSearch.addEventListener('input', renderBankList);

  document.querySelectorAll('.nav-item').forEach(function (item) {
    item.addEventListener('click', function () { switchPage(item.getAttribute('data-page')); });
  });

  document.addEventListener('keydown', function (event) {
    if (!document.getElementById('page-recite').classList.contains('active')) return;
    if (['INPUT', 'TEXTAREA'].indexOf(document.activeElement.tagName) !== -1) return;
    if (event.key === 'ArrowLeft') changeRecite(-1);
    if (event.key === 'ArrowRight') changeRecite(1);
  });

  let touchStartX = 0;
  let touchStartY = 0;
  el.reciteCard.addEventListener('touchstart', function (event) {
    touchStartX = event.changedTouches[0].clientX;
    touchStartY = event.changedTouches[0].clientY;
  }, { passive: true });
  el.reciteCard.addEventListener('touchend', function (event) {
    const dx = event.changedTouches[0].clientX - touchStartX;
    const dy = event.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      changeRecite(dx < 0 ? 1 : -1);
    }
  }, { passive: true });

  /* ---------- PWA 安装 ---------- */
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferredPrompt = event;
    el.installBtn.hidden = false;
  });
  el.installBtn.addEventListener('click', function () {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then(function (result) {
      deferredPrompt = null;
      el.installBtn.hidden = true;
      if (result.outcome === 'accepted') toast('安装成功，去桌面看看～');
    });
  });
  window.addEventListener('appinstalled', function () {
    el.installBtn.hidden = true;
    toast('已添加到主屏幕');
  });

  /* ---------- 初始化 ---------- */
  renderRecite();
  renderQuizStats();
  nextQuestion(false);
  renderBankList();

  if ('serviceWorker' in navigator &&
      (window.location.protocol === 'https:' ||
       window.location.hostname === 'localhost' ||
       window.location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js')
        .then(function (registration) {
          registration.addEventListener('updatefound', function () {
            const installing = registration.installing;
            if (!installing) return;
            installing.addEventListener('statechange', function () {
              if (installing.state === 'installed' && navigator.serviceWorker.controller) {
                toast('发现新版本，刷新页面后生效');
              }
            });
          });
        })
        .catch(function () { /* 离线能力降级，不影响主功能 */ });
    });
  }
})();
