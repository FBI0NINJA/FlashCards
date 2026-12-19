/* FlashCards - a small deck reviewer. */
(function (root) {
  'use strict';

  /* One card per line: "question = answer" (or "question | answer"). */
  function parseCards(text) {
    if (!text) return [];
    var cards = [];
    text.split(/\r?\n/).forEach(function (line) {
      var raw = line.trim();
      if (!raw) return;
      var at = raw.indexOf('=');
      if (at === -1) at = raw.indexOf('|');
      if (at === -1) {
        cards.push({ q: raw, a: '' });
        return;
      }
      var q = raw.slice(0, at).trim();
      var a = raw.slice(at + 1).trim();
      if (!q) return;
      cards.push({ q: q, a: a });
    });
    return cards;
  }

  function shuffle(list, random) {
    var rnd = random || Math.random;
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  /* Advance one card. "Again" sends the card to the end of the queue. */
  function advance(queue, pos, again) {
    var next = queue.slice();
    if (again) next.push(next[pos]);
    return { queue: next, pos: pos + 1, done: pos + 1 >= next.length };
  }

  function remaining(queue, pos) {
    return Math.max(0, queue.length - pos);
  }

  var Api = { parseCards: parseCards, shuffle: shuffle, advance: advance, remaining: remaining };
  root.FlashCards = Api;
  if (typeof module !== 'undefined' && module.exports) module.exports = Api;

  if (typeof document === 'undefined') return;
  document.addEventListener('DOMContentLoaded', function () {
    if (!document.getElementById('deck')) return;
    start();
  });

  var TEXT = {
    ar: {
      name: 'بطاقات', tag: 'مراجعة بالبطاقات', setupTitle: 'البطاقات',
      placeholder: 'سؤال = جواب',
      setupHint: 'بطاقة في كل سطر: السؤال ثم = ثم الجواب. يمكنك استخدام | بدل =.',
      start: 'ابدأ المراجعة', shuffle: 'خلط', known: 'أعرفها', again: 'أعيدها',
      tapHint: 'اضغط البطاقة لرؤية الجواب', exit: 'تعديل البطاقات',
      doneLabel: 'انتهت المجموعة', restart: 'إعادة المراجعة', edit: 'تعديل البطاقات',
      byline: 'إنشاء أحمد سيد', lang: 'EN', dir: 'rtl',
      emptyDeck: 'أضف بطاقة واحدة على الأقل', knownBand: 'بطاقة أتقنتها',
      none: 'لا توجد بطاقات بعد', noAnswer: 'لا يوجد جواب لهذه البطاقة'
    },
    en: {
      name: 'FlashCards', tag: 'Review with cards', setupTitle: 'Cards',
      placeholder: 'question = answer',
      setupHint: 'One card per line: the question, then =, then the answer. You can use | instead of =.',
      start: 'Start review', shuffle: 'Shuffle', known: 'I know it', again: 'Show again',
      tapHint: 'Tap the card to see the answer', exit: 'Edit cards',
      doneLabel: 'Deck finished', restart: 'Review again', edit: 'Edit cards',
      byline: 'Built by Ahmed Sayed', lang: 'ع', dir: 'ltr',
      emptyDeck: 'Add at least one card', knownBand: 'cards mastered',
      none: 'No cards yet', noAnswer: 'This card has no answer'
    }
  };

  var state = {
    lang: 'ar', raw: '', cards: [], queue: [], pos: 0, known: 0,
    flipped: false, screen: 'setup'
  };
  var STORE = 'flashcards.v1';

  function $(id) { return document.getElementById(id); }
  function t() { return TEXT[state.lang]; }

  function save() {
    try {
      localStorage.setItem(STORE, JSON.stringify({ lang: state.lang, raw: state.raw }));
    } catch (e) { /* private mode */ }
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORE);
      if (!raw) return;
      var saved = JSON.parse(raw);
      if (saved.lang === 'ar' || saved.lang === 'en') state.lang = saved.lang;
      if (typeof saved.raw === 'string') state.raw = saved.raw;
    } catch (e) { /* first run */ }
  }

  function start() {
    load();
    $('deck').value = state.raw;
    state.cards = parseCards(state.raw);
    bind();
    renderAll();
  }

  function bind() {
    $('langBtn').addEventListener('click', function () {
      state.lang = state.lang === 'ar' ? 'en' : 'ar';
      save(); renderAll();
    });
    $('deck').addEventListener('input', function () {
      state.raw = $('deck').value;
      state.cards = parseCards(state.raw);
      save(); renderSetup();
    });
    $('startBtn').addEventListener('click', function () { begin(false); });
    $('shuffleBtn').addEventListener('click', function () { begin(true); });
    $('flip').addEventListener('click', flip);
    $('flip').addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); flip(); }
    });
    $('knownBtn').addEventListener('click', function () { answer(true); });
    $('againBtn').addEventListener('click', function () { answer(false); });
    $('exitBtn').addEventListener('click', function () { show('setup'); });
    $('restartBtn').addEventListener('click', function () { begin(false); });
    $('editBtn').addEventListener('click', function () { show('setup'); });
  }

  function begin(withShuffle) {
    if (!state.cards.length) { toast(t().emptyDeck); return; }
    var order = state.cards.map(function (_, i) { return i; });
    state.queue = withShuffle ? shuffle(order) : order;
    state.pos = 0;
    state.known = 0;
    state.flipped = false;
    show('study');
  }

  function flip() {
    if (state.screen !== 'study') return;
    state.flipped = !state.flipped;
    $('flip').classList.toggle('is-flipped', state.flipped);
  }

  function answer(known) {
    if (state.screen !== 'study') return;
    var card = state.cards[state.queue[state.pos]];
    if (!state.flipped && card && card.a) {
      toast(t().tapHint);
      return;
    }
    if (known) state.known++;
    var next = advance(state.queue, state.pos, !known);
    state.queue = next.queue;
    state.pos = next.pos;
    state.flipped = false;
    $('flip').classList.remove('is-flipped');
    if (next.done) {
      renderDone();
      show('done');
      return;
    }
    renderStudy();
  }

  function show(screen) {
    state.screen = screen;
    $('app').setAttribute('data-screen', screen);
    $('setupScreen').hidden = screen !== 'setup';
    $('studyScreen').hidden = screen !== 'study';
    $('doneScreen').hidden = screen !== 'done';
    if (screen === 'study') renderStudy();
    if (screen === 'done') renderDone();
  }

  function renderAll() {
    var tr = t();
    document.documentElement.lang = state.lang;
    document.documentElement.dir = tr.dir;
    $('appName').textContent = tr.name;
    $('appTag').textContent = tr.tag;
    $('langBtn').textContent = tr.lang;
    $('setupTitle').textContent = tr.setupTitle;
    $('deck').placeholder = tr.placeholder;
    $('setupHint').textContent = tr.setupHint;
    $('startBtn').textContent = tr.start;
    $('shuffleBtn').textContent = tr.shuffle;
    $('knownBtn').textContent = tr.known;
    $('againBtn').textContent = tr.again;
    $('tapHint').textContent = tr.tapHint;
    $('exitBtn').textContent = tr.exit;
    $('doneLabel').textContent = tr.doneLabel;
    $('restartBtn').textContent = tr.restart;
    $('editBtn').textContent = tr.edit;
    $('byline').textContent = tr.byline;
    renderSetup();
    if (state.screen === 'study') renderStudy();
    if (state.screen === 'done') renderDone();
  }

  function renderSetup() {
    $('cardCount').textContent = String(state.cards.length);
  }

  function renderStudy() {
    var card = state.cards[state.queue[state.pos]];
    var total = state.queue.length;
    $('frontText').textContent = card ? card.q : t().none;
    $('backText').textContent = card ? (card.a || t().noAnswer) : '';
    $('counter').innerHTML = '<span dir="ltr">' + (state.pos + 1) + ' / ' + total + '</span>';
    var share = total ? (state.pos / total) * 100 : 0;
    $('barFill').style.width = share + '%';
    $('flip').classList.toggle('is-flipped', state.flipped);
  }

  function renderDone() {
    $('doneValue').textContent = String(state.known);
    $('doneBand').textContent = t().knownBand;
  }

  var toastTimer = null;
  function toast(message) {
    var el = $('toast');
    el.textContent = message;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 1600);
  }
})(typeof window !== 'undefined' ? window : this);
