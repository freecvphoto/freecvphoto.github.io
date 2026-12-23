/* Feedback: non-blocking banner, honest delivery wording, duplicate cooldown.
   Posts to Google Forms with no-cors: delivery CANNOT be confirmed, and we say so. */
(function () {
  'use strict';
  window.FCP = window.FCP || {};
  // TODO(owner): replace with the real Google Form action + entry IDs.
  var FORM_ACTION = 'https://docs.google.com/forms/d/e/REPLACE_WITH_FORM_ID/formResponse';
  var ENTRY_TEXT = 'entry.1111111111';
  var ENTRY_EMAIL = 'entry.2222222222';
  var COOLDOWN_MS = 60000;
  var lastSentAt = 0;
  try { lastSentAt = Number(localStorage.getItem('fcp-feedback-at') || 0); } catch (e) {}

  function toast(m) { if (FCP.toast) FCP.toast(m); }

  FCP.sendFeedback = function (text, email) {
    text = (text || '').trim();
    email = (email || '').trim();
    if (!text) return Promise.reject(new Error('Please write your feedback first. / আগে আপনার মতামত লিখুন।'));
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return Promise.reject(new Error('That email address does not look valid. / ইমেইল ঠিকানা সঠিক মনে হচ্ছে না।'));
    }
    if (FORM_ACTION.indexOf('REPLACE_WITH_FORM_ID') !== -1) {
      return Promise.reject(new Error('মন্তব্য পাঠানো এখনো চালু হয়নি। শীঘ্রই চালু হবে। / Comments are not active yet.'));
    }
    var now = Date.now();
    if (now - lastSentAt < COOLDOWN_MS) {
      var secs = Math.ceil((COOLDOWN_MS - (now - lastSentAt)) / 1000);
      return Promise.reject(new Error('Please wait ' + secs + ' seconds before sending again. / আবার পাঠানোর আগে ' + secs + ' সেকেন্ড অপেক্ষা করুন।'));
    }
    var body = new URLSearchParams();
    body.set(ENTRY_TEXT, text);
    if (email) body.set(ENTRY_EMAIL, email);
    lastSentAt = now;
    try { localStorage.setItem('fcp-feedback-at', String(now)); } catch (e) {}
    return fetch(FORM_ACTION, { method: 'POST', mode: 'no-cors', body: body })
      .then(function () {
        // no-cors responses are opaque: we honestly cannot confirm delivery.
        return 'Feedback submission attempted. Your browser cannot confirm delivery — thank you for writing. / মতামত পাঠানোর চেষ্টা করা হয়েছে; পৌঁছেছে কিনা নিশ্চিত করা যায় না। ধন্যবাদ।';
      })
      .catch(function () {
        lastSentAt = 0;
        try { localStorage.removeItem('fcp-feedback-at'); } catch (e) {}
        throw new Error('Feedback could not be submitted (network error). Please try again later. / মতামত পাঠানো যায়নি, পরে আবার চেষ্টা করুন।');
      });
  };

  function openBanner() {
    closeBanner();
    var prevFocus = document.activeElement;
    var box = document.createElement('section');
    box.className = 'feedback-banner';
    box.id = 'fcp-feedback';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Send feedback');
    var h = document.createElement('h2'); h.textContent = '💬 Feedback / মতামত'; h.style.marginTop = '0';
    var label = document.createElement('label');
    label.htmlFor = 'fcp-feedback-text'; label.textContent = 'Your feedback';
    var ta = document.createElement('textarea');
    ta.id = 'fcp-feedback-text'; ta.maxLength = 2000;
    var emailLabel = document.createElement('label');
    emailLabel.htmlFor = 'fcp-feedback-email'; emailLabel.textContent = 'Email (optional)';
    var email = document.createElement('input');
    email.type = 'email'; email.id = 'fcp-feedback-email'; email.autocomplete = 'email';
    var status = document.createElement('p');
    status.className = 'status'; status.setAttribute('aria-live', 'polite');
    var row = document.createElement('div'); row.className = 'btn-row';
    var send = document.createElement('button');
    send.type = 'button'; send.className = 'btn btn-primary'; send.textContent = 'Send';
    var close = document.createElement('button');
    close.type = 'button'; close.className = 'btn'; close.textContent = 'Close ✕';
    close.setAttribute('aria-label', 'Close feedback');
    function dismiss() {
      closeBanner();
      if (prevFocus && prevFocus.focus) prevFocus.focus();
    }
    close.addEventListener('click', dismiss);
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.stopPropagation(); dismiss(); }
    });
    send.addEventListener('click', function () {
      send.disabled = true;
      status.className = 'status'; status.textContent = 'Sending…';
      FCP.sendFeedback(ta.value, email.value).then(function (msg) {
        status.textContent = msg;
        ta.value = ''; email.value = '';
        toast(msg);
      }).catch(function (err) {
        status.className = 'status error'; status.textContent = err.message;
      }).then(function () { send.disabled = false; });
    });
    row.appendChild(send); row.appendChild(close);
    [h, label, ta, emailLabel, email, status, row].forEach(function (n) { box.appendChild(n); });
    document.body.appendChild(box);
    ta.focus();
  }
  function closeBanner() {
    var old = document.getElementById('fcp-feedback');
    if (old) old.remove();
  }
  FCP.openFeedback = openBanner;
  FCP.closeFeedback = closeBanner;

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-feedback-open]').forEach(function (btn) {
      btn.addEventListener('click', openBanner);
    });
    /* Footer link on every page that loads feedback.js */
    var footNav = document.querySelector('footer nav');
    if (footNav && !footNav.querySelector('[data-feedback-open]')) {
      var a = document.createElement('a');
      a.href = '#'; a.textContent = '💬 সমস্যা জানান';
      a.setAttribute('data-feedback-open', '');
      a.addEventListener('click', function (e) { e.preventDefault(); openBanner(); });
      footNav.appendChild(a);
    }
  });
})();
