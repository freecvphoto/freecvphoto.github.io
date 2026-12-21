/* Language selector: Google Translate widget applied IN PLACE.
   Never reloads the page, so form/photo state is preserved.
   Primary-language detection only (navigator.language); no timezone guessing. */
(function () {
  'use strict';
  var LANGS = [
    ['en', 'English'], ['bn', 'বাংলা (Bangla)'], ['hi', 'हिन्दी (Hindi)'],
    ['ur', 'اردو (Urdu)'], ['ar', 'العربية (Arabic)'], ['es', 'Español'],
    ['fr', 'Français'], ['de', 'Deutsch'], ['pt', 'Português'],
    ['ru', 'Русский'], ['zh-CN', '中文 (Chinese)'], ['ja', '日本語 (Japanese)'],
    ['ko', '한국어 (Korean)'], ['id', 'Bahasa Indonesia'], ['tr', 'Türkçe']
  ]; // 15 languages
  var KEY = 'fcp-lang';
  var scriptState = 'idle'; // idle | loading | ready | failed
  var waiters = [];

  function savedLang() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function primaryLang() {
    var nav = (navigator.language || 'en').toLowerCase();
    for (var i = 0; i < LANGS.length; i++) {
      if (LANGS[i][0].toLowerCase() === nav) return LANGS[i][0];
    }
    var primary = nav.split('-')[0];
    for (var j = 0; j < LANGS.length; j++) {
      if (LANGS[j][0].toLowerCase().split('-')[0] === primary) return LANGS[j][0];
    }
    return 'en';
  }
  function toast(msg) { if (window.FCP && FCP.toast) FCP.toast(msg); }

  function ensureWidgetHost() {
    var host = document.getElementById('google_translate_element');
    if (!host) {
      host = document.createElement('div');
      host.id = 'google_translate_element';
      host.className = 'sr-only';
      host.setAttribute('aria-hidden', 'true');
      document.body.appendChild(host);
    }
    return host;
  }

  window.__fcpTranslateInit = function () {
    try {
      /* global google */
      new google.translate.TranslateElement({
        pageLanguage: 'en',
        includedLanguages: LANGS.map(function (l) { return l[0]; }).join(','),
        autoDisplay: false
      }, 'google_translate_element');
      scriptState = 'ready';
    } catch (e) {
      scriptState = 'failed';
    }
    var pending = waiters; waiters = [];
    pending.forEach(function (fn) { fn(scriptState === 'ready'); });
  };

  function loadScript(cb) {
    if (scriptState === 'ready') { cb(true); return; }
    waiters.push(cb);
    if (scriptState === 'loading') return;
    scriptState = 'loading';
    ensureWidgetHost();
    var s = document.createElement('script');
    s.src = 'https://translate.google.com/translate_a/element.js?cb=__fcpTranslateInit';
    s.async = true;
    s.onerror = function () {
      scriptState = 'failed';
      var pending = waiters; waiters = [];
      pending.forEach(function (fn) { fn(false); });
    };
    document.head.appendChild(s);
    // Timeout guard: widget sometimes loads without firing the callback.
    setTimeout(function () {
      if (scriptState === 'loading') {
        scriptState = document.querySelector('.goog-te-combo') ? 'ready' : 'failed';
        var pending = waiters; waiters = [];
        pending.forEach(function (fn) { fn(scriptState === 'ready'); });
      }
    }, 12000);
  }

  /* Apply translation in place via the widget's own <select>; no reload. */
  function applyLang(code, selectEl) {
    if (code === 'en') {
      // Restore original: clear googtrans cookie and use widget reset if present.
      document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/';
      var combo0 = document.querySelector('.goog-te-combo');
      if (combo0) { combo0.value = ''; combo0.dispatchEvent(new Event('change')); }
      return;
    }
    loadScript(function (ok) {
      if (!ok) {
        toast('Translation could not load. Your work is safe — nothing was reloaded. / অনুবাদ লোড হয়নি, আপনার কাজ নিরাপদ আছে।');
        // Keep the user's chosen value visible; state is not lost.
        if (selectEl) selectEl.value = code;
        return;
      }
      var tries = 0;
      (function poll() {
        var combo = document.querySelector('.goog-te-combo');
        if (combo) {
          combo.value = code;
          combo.dispatchEvent(new Event('change'));
        } else if (++tries < 40) {
          setTimeout(poll, 250);
        } else {
          toast('Translation is not ready yet. Please try again. / অনুবাদ এখনো প্রস্তুত নয়।');
        }
      })();
    });
  }

  function inject() {
    var nav = document.querySelector('.header-tools') || document.querySelector('nav.main-nav');
    if (!nav || document.getElementById('fcp-lang-select')) return;
    var wrap = document.createElement('span');
    wrap.className = 'lang-wrap notranslate';
    wrap.setAttribute('translate', 'no');
    var label = document.createElement('label');
    label.htmlFor = 'fcp-lang-select';
    label.textContent = '🌐 Language';
    var select = document.createElement('select');
    select.id = 'fcp-lang-select';
    select.setAttribute('aria-label', 'Choose language / ভাষা বেছে নিন');
    LANGS.forEach(function (l) {
      var o = document.createElement('option');
      o.value = l[0]; o.textContent = l[1];
      select.appendChild(o);
    });
    var initial = savedLang() || primaryLang();
    select.value = initial;
    select.addEventListener('change', function () {
      var code = select.value;
      try { localStorage.setItem(KEY, code); } catch (e) {}
      applyLang(code, select); // in place, never location.reload()
    });
    wrap.appendChild(label);
    wrap.appendChild(select);
    nav.appendChild(wrap);
    // Re-apply a saved non-English choice in place (no reload).
    if (initial && initial !== 'en') applyLang(initial, select);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject);
  else inject();
  window.FCP = window.FCP || {};
  window.FCP.LANGUAGES = LANGS;
})();
