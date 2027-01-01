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
