/* THE SECRET BOOKSHOP: paste this whole file into Apps Script.
   1. Choose "setup" at the top and click Run. Your club code appears in the log.
   2. Deploy > New deployment > Web app > Execute as Me, access Anyone. */
function setup() {
  book_();
  Logger.log('Your club code is: ' + props_().getProperty('CODE'));
  Logger.log('Your Google Sheet: ' + book_().getUrl());
}
function props_() { return PropertiesService.getScriptProperties(); }
var BOOK_ = null;
function book_() {
  if (BOOK_) return BOOK_;
  var id = props_().getProperty('SHEET');
  if (id) return (BOOK_ = SpreadsheetApp.openById(id));
  var ss = SpreadsheetApp.create('The Secret Bookshop');
  Object.keys(TABS).forEach(function (t) {
    var sh = ss.insertSheet(t);
    sh.getRange(1, 1, 1, TABS[t].length).setValues([TABS[t]]).setFontWeight('bold');
    sh.setFrozenRows(1);
  });
  ss.deleteSheet(ss.getSheets()[0]);
  props_().setProperty('CODE', 'INK-' + (1000 + Math.floor(Math.random() * 9000)));
  props_().setProperty('SHEET', ss.getId());
  return (BOOK_ = ss);
}
function sheetStore_() {
  var cache = {};
  function sh(t) { return book_().getSheetByName(t); }
  // Plain text only: keeps titles like 11/22/63 intact and stops "=..." running as a formula.
  function cell(v) { v = String(v == null ? '' : v); return /^[=+\-@']/.test(v) ? ' ' + v : v; }
  function write(t, row, obj) { sh(t).getRange(row, 1, 1, TABS[t].length).setNumberFormat('@').setValues([TABS[t].map(function (c) { return cell(obj[c]); })]); }
  function all(t) {
    if (cache[t]) return cache[t];
    var v = sh(t).getDataRange().getValues(), h = v[0];
    return (cache[t] = v.slice(1).map(function (r, i) {
      var o = {}; h.forEach(function (c, j) { o[c] = String(r[j] == null ? '' : r[j]).trim(); });
      if (o.at) o.at = Number(o.at);
      return o;
    }));
  }
  return {
    all: all,
    add: function (t, o) { var a = all(t), c = {}; TABS[t].forEach(function (k) { c[k] = k === 'at' ? o[k] : String(o[k] == null ? '' : o[k]); }); a.push(c); write(t, a.length + 1, c); },
    set: function (t, id, ch) { all(t).forEach(function (r, i) { if (r.id === id) { for (var k in ch) r[k] = String(ch[k]); write(t, i + 2, r); } }); },
    del: function (t, fn) { var a = all(t); for (var i = a.length - 1; i >= 0; i--) if (fn(a[i])) { sh(t).deleteRow(i + 2); a.splice(i, 1); } }
  };
}
function env_() {
  var c = CacheService.getScriptCache();
  function k(n) { return 'f_' + Utilities.base64EncodeWebSafe(n, Utilities.Charset.UTF_8).slice(0, 200); }
  return {
    now: function () { return Date.now(); },
    id: function () { return Utilities.getUuid().replace(/-/g, '').slice(0, 20); },
    code: function () { return props_().getProperty('CODE'); },
    hash: function (s) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)); },
    fails: function (n) { return Number(c.get(k(n)) || 0); },
    fail: function (n) { c.put(k(n), String(Number(c.get(k(n)) || 0) + 1), 600); }
  };
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doGet() { return out_({ ok: true, shop: 'The Secret Bookshop is open' }); }
function doPost(e) {
  var lock = null;
  try {
    var q = JSON.parse(e.postData.contents);
    if (q.action !== 'state') { lock = LockService.getScriptLock(); lock.waitLock(20000); }
    book_();
    return out_(shopCore(sheetStore_(), env_())(String(q.action), q));
  } catch (err) {
    return out_({ ok: false, error: 'The shop is busy. Try again in a minute.', detail: String(err) });
  } finally { if (lock) { SpreadsheetApp.flush(); lock.releaseLock(); } }
}

/* Club rules. The same code runs in Google Apps Script and in practice mode. */
var TABS = {
  Members: ['id','realName','penName','character','ink','hand','persona','taste','keeper','salt','pinHash','token','joined'],
  Books: ['id','member','key','title','author','pages','page','status','rating','review','hidden','started','finished'],
  Log: ['id','member','bookId','date','hour','pages','at'],
  Notes: ['id','member','key','title','page','text','kind','to','private','at'],
  Replies: ['id','note','member','text','at'],
  Reactions: ['id','target','member','word'],
  Knocks: ['id','from','to','text','reply','at']
};
var WORDS = ['Same','Ha!','Ouch','Keep going','Tell me more'];

function shopCore(store, env) {
  function fail(m) { throw new Error('SHOP:' + m); }
  function txt(v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, n); }
  function num(v, max) { var n = Math.floor(Number(v)); return n > 0 ? Math.min(n, max) : 0; }
  function key(t) { return txt(t, 160).toLowerCase().replace(/^(the|a|an)\s+/, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); }
  function find(tab, fn) { return store.all(tab).filter(fn)[0]; }
  function byId(tab, id) { return find(tab, function (r) { return r.id === String(id); }); }
  function who(token) {
    var t = String(token || '');
    var m = t.length > 20 && find('Members', function (r) { return r.token === t; });
    if (!m) fail('signin'); return m;
  }
  function mine(tab, id, me, col) {
    var r = byId(tab, id);
    if (!r || r[col || 'member'] !== me.id) fail('That isn\u2019t yours to change.');
    return r;
  }
  function add(tab, row) { row.id = env.id(); if (TABS[tab].indexOf('at') > -1) row.at = env.now(); store.add(tab, row); return row; }
  function hiddenKeys() {
    var h = {}; store.all('Books').forEach(function (b) { if (b.hidden === '1') h[b.member + '|' + b.key] = 1; }); return h;
  }
  function canSee(n, me, hidden) { return n.member === me.id || (n.private !== '1' && !hidden[n.member + '|' + n.key]); }
  function seeNote(id, me) {
    var n = byId('Notes', id);
    if (!n || !canSee(n, me, hiddenKeys())) fail('That note has been taken down.');
    return n;
  }
  function state(me) {
    var boss = me.keeper === '1', hid = hiddenKeys(), hidBooks = {}, seen = {};
    var books = store.all('Books').filter(function (b) {
      if (b.hidden === '1' && b.member !== me.id) { hidBooks[b.id] = 1; return false; } return true;
    });
    var notes = store.all('Notes').filter(function (n) { return canSee(n, me, hid) && (seen[n.id] = 1); });
    books.forEach(function (b) { seen[b.id] = 1; });
    return {
      me: me.id, keeper: boss, clubCode: boss ? env.code() : '', taste: me.taste || '',
      members: store.all('Members').map(function (m) {
        var o = { id: m.id, pen: m.penName, character: m.character, ink: m.ink, hand: m.hand, persona: m.persona, keeper: m.keeper === '1', joined: m.joined };
        if (boss || m.id === me.id) o.realName = m.realName;
        return o;
      }),
      books: books,
      log: store.all('Log').map(function (l) { return { member: l.member, bookId: hidBooks[l.bookId] ? '' : l.bookId, date: l.date, hour: l.hour, pages: l.pages }; }),
      notes: notes,
      replies: store.all('Replies').filter(function (r) { return seen[r.note]; }),
      reactions: store.all('Reactions').filter(function (r) { return seen[r.target]; }),
      knocks: store.all('Knocks').filter(function (k) { return k.to === me.id || k.from === me.id; })
    };
  }
  function pin(p) { p = String(p || ''); if (!/^\d{4,8}$/.test(p)) fail('Your PIN needs 4 to 8 numbers.'); return p; }
  function club(code) {
    if (env.fails('club') >= 40) fail('Too many wrong codes. Try again in 10 minutes.');
    if (txt(code, 40).toUpperCase() !== String(env.code()).toUpperCase()) { env.fail('club'); fail('That club code doesn\u2019t match. Check it with the shopkeeper.'); }
  }
  function same(a, b) { return txt(a, 60).toLowerCase() === txt(b, 60).toLowerCase(); }

  var A = {
    join: function (p) {
      club(p.code);
      var pen = txt(p.pen, 24), real = txt(p.real, 50), pw = pin(p.pin), all = store.all('Members');
      if (pen.length < 2) fail('Choose a pen name with at least 2 letters.');
      if (real.length < 2) fail('Add your real name. Only the shopkeeper sees it.');
      if (pen.toLowerCase().split(/\s+/).some(function (w) { return w.length > 2 && real.toLowerCase().split(/\s+/).indexOf(w) > -1; })) fail('That pen name gives you away. Try one without your real name in it.');
      if (all.some(function (m) { return same(m.penName, pen); })) fail('Someone already uses that pen name. Choose another, or sign in if it\u2019s yours.');
      if (all.length >= 40) fail('The club is full.');
      if (all.length < 12 && all.some(function (m) { return m.character === String(p.character); })) fail('Someone just took that character. Choose another.');
      var salt = env.id();
      var m = add('Members', { realName: real, penName: pen, character: txt(p.character, 20), ink: txt(p.ink, 10), hand: txt(p.hand, 10), persona: '', taste: '', keeper: all.length ? '' : '1', salt: salt, pinHash: env.hash(salt + pw), token: env.id() + env.id(), joined: env.now() });
      return { token: m.token, me: m };
    },
    enter: function (p) {
      club(p.code);
      var pen = txt(p.pen, 24).toLowerCase(), pw = pin(p.pin);
      if (env.fails(pen) >= 5) fail('Too many tries. Wait 10 minutes, then try again.');
      var m = find('Members', function (r) { return same(r.penName, pen); });
      if (m && !m.pinHash) { store.set('Members', m.id, { pinHash: env.hash(m.salt + pw) }); return { token: m.token, me: m }; }
      if (!m || m.pinHash !== env.hash(m.salt + pw)) { env.fail(pen); fail('That pen name and PIN don\u2019t match.'); }
      return { token: m.token, me: m };
    },
    taken: function (p) { club(p.code); return { raw: { taken: store.all('Members').map(function (m) { return m.character; }) } }; },
    state: function () {},
    me: function (p, me) {
      var c = {};
      if (p.ink) c.ink = txt(p.ink, 10);
      if (p.hand) c.hand = txt(p.hand, 10);
      if (p.persona) c.persona = txt(p.persona, 20);
      if (p.taste) { c.taste = JSON.stringify(p.taste); if (c.taste.length > 8000) fail('That\u2019s too much to save.'); }
      store.set('Members', me.id, c); for (var k in c) me[k] = c[k];
    },
    addBook: function (p, me) {
      var t = txt(p.title, 160), k = key(t);
      if (!k) fail('Add the book\u2019s title.');
      var old = find('Books', function (b) { return b.member === me.id && b.key === k; });
      var pages = num(p.pages, 9999), page = pages ? Math.min(num(p.page, 9999), pages) : num(p.page, 9999);
      var st = p.status === 'want' ? 'want' : 'reading';
      if (old) {
        if (old.status === 'want' && st === 'reading') { store.set('Books', old.id, { status: st, started: txt(p.date, 10), page: String(page || old.page || 0), pages: String(pages || old.pages || 0) }); return; }
        fail('That one is already on your shelf.');
      }
      add('Books', { member: me.id, key: k, title: t, author: txt(p.author, 100), pages: String(pages), page: String(page), status: st, rating: '', review: '', hidden: p.hidden ? '1' : '', started: st === 'want' ? '' : txt(p.date, 10), finished: '' });
    },
    book: function (p, me) {
      var b = mine('Books', p.id, me), c = {};
      if (p.status && ['reading','want','paused'].indexOf(p.status) > -1) { c.status = p.status; if (p.status === 'reading' && !b.started) c.started = txt(p.date, 10); }
      if (p.hidden != null) c.hidden = p.hidden ? '1' : '';
      if (p.pages != null) { c.pages = String(num(p.pages, 9999)); if (+c.pages && +b.page > +c.pages) fail('You\u2019re already on page ' + b.page + ', so the book needs at least that many.'); }
      store.set('Books', b.id, c);
    },
    dropBook: function (p, me) {
      var b = mine('Books', p.id, me); store.del('Books', function (r) { return r.id === b.id; });
      store.del('Reactions', function (r) { return r.target === b.id; });
    },
    read: function (p, me) {
      var b = mine('Books', p.id, me), d = txt(p.date, 10), to = num(p.page, 9999), from = +b.page || 0;
      if (!/^\d{4}-\d\d-\d\d$/.test(d) || Math.abs(Date.parse(d + 'T12:00:00Z') - env.now()) > 2 * 864e5) fail('Your phone\u2019s date looks wrong. Check it and try again.');
      if (!to) fail('Add the page you reached.');
      if (+b.pages && to > +b.pages) fail('This book has ' + b.pages + ' pages. Check the number.');
      var logs = store.all('Log').filter(function (l) { return l.bookId === b.id && l.date === d; }), diff = to - from;
      if (diff > 0) {
        if (logs[0]) store.set('Log', logs[0].id, { pages: String(+logs[0].pages + diff), hour: String(num(p.hour, 23)) });
        else add('Log', { member: me.id, bookId: b.id, date: d, hour: String(num(p.hour, 23)), pages: String(diff) });
      } else if (diff < 0 && logs[0]) {
        var left = +logs[0].pages + diff;
        if (left > 0) store.set('Log', logs[0].id, { pages: String(left) }); else store.del('Log', function (l) { return l.id === logs[0].id; });
      }
      var c = { page: String(to) };
      if (b.status !== 'finished') { c.status = 'reading'; if (!b.started) c.started = d; }
      store.set('Books', b.id, c);
    },
    finish: function (p, me) {
      var b = mine('Books', p.id, me);
      if (b.status !== 'finished' && +b.pages > +b.page) A.read({ id: b.id, page: b.pages, date: p.date, hour: p.hour }, me);
      store.set('Books', b.id, { status: 'finished', rating: String(Math.min(5, Math.max(1, num(p.rating, 5)))), review: txt(p.review, 280), finished: b.finished || txt(p.date, 10) });
    },
    note: function (p, me) {
      var t = txt(p.text, 600), k = key(p.title), to = '';
      if (!t) fail('Write something on the slip first.');
      if (!k) fail('Choose a book for this note.');
      if (p.to) { if (!byId('Members', p.to) || p.to === me.id) fail('Choose someone to ask.'); to = String(p.to); }
      var hid = hiddenKeys()[me.id + '|' + k];
      if (to && hid) fail('You\u2019ve hidden this book, so a question about it would give it away.');
      add('Notes', { member: me.id, key: k, title: txt(p.title, 160), page: String(num(p.page, 9999)), text: t, kind: to ? 'question' : 'note', to: to, private: !to && (p.private || hid) ? '1' : '' });
    },
    dropNote: function (p, me) {
      var n = mine('Notes', p.id, me);
      store.del('Notes', function (r) { return r.id === n.id; });
      store.del('Replies', function (r) { return r.note === n.id; });
      store.del('Reactions', function (r) { return r.target === n.id; });
    },
    reply: function (p, me) {
      var n = seeNote(p.note, me), t = txt(p.text, 400); if (!t) fail('Write your reply first.');
      add('Replies', { note: n.id, member: me.id, text: t });
    },
    dropReply: function (p, me) { var r = mine('Replies', p.id, me); store.del('Replies', function (x) { return x.id === r.id; }); },
    react: function (p, me) {
      if (WORDS.indexOf(p.word) < 0) fail('Choose one of the ink stamps.');
      var b = byId('Books', p.target);
      if (!(b && (b.hidden !== '1' || b.member === me.id))) seeNote(p.target, me);
      var hit = function (r) { return r.target === p.target && r.member === me.id && r.word === p.word; };
      if (find('Reactions', hit)) store.del('Reactions', hit); else add('Reactions', { target: p.target, member: me.id, word: p.word });
    },
    knock: function (p, me) {
      var m = byId('Members', p.to), t = txt(p.text, 200);
      if (!m || m.id === me.id) fail('Choose a friend to knock for.');
      if (!t) fail('Add a few words to your knock.');
      if (store.all('Knocks').filter(function (k) { return k.from === me.id && k.to === m.id && !k.reply && env.now() - k.at < 864e5; }).length >= 3) fail('You\u2019ve knocked three times today. Let them get to the door.');
      add('Knocks', { from: me.id, to: m.id, text: t, reply: '' });
    },
    answer: function (p, me) { var k = mine('Knocks', p.id, me, 'to'); store.set('Knocks', k.id, { reply: txt(p.text, 200) || 'Heard you.' }); },
    leave: function (p, me) {
      if (me.keeper === '1') fail('The shopkeeper can\u2019t leave. Delete the Google Sheet to close the shop.');
      var my = {}; store.all('Notes').forEach(function (n) { if (n.member === me.id) my[n.id] = 1; });
      store.all('Books').forEach(function (b) { if (b.member === me.id) my[b.id] = 1; });
      store.del('Replies', function (r) { return r.member === me.id || my[r.note]; });
      store.del('Reactions', function (r) { return r.member === me.id || my[r.target]; });
      store.del('Knocks', function (r) { return r.from === me.id || r.to === me.id; });
      ['Notes','Books','Log'].forEach(function (t) { store.del(t, function (r) { return r.member === me.id; }); });
      store.del('Members', function (r) { return r.id === me.id; });
      return { raw: { left: true } };
    }
  };
  return function (action, p) {
    try {
      if (!Object.prototype.hasOwnProperty.call(A, action)) fail('The shop doesn\u2019t know how to do that yet.');
      p = p || {};
      var open = action === 'join' || action === 'enter' || action === 'taken';
      var me = open ? null : who(p.token), r = A[action](p, me) || {};
      if (r.raw) return { ok: true, raw: r.raw };
      return { ok: true, token: r.token || '', state: state(r.me || me) };
    } catch (e) {
      var m = String(e && e.message || e);
      return m.indexOf('SHOP:') === 0 ? { ok: false, error: m.slice(5) } : { ok: false, error: 'The shop\u2019s ledger jammed. Try again in a minute.', detail: m };
    }
  };
}
