/* Analytics consent: GA4 loads only after explicit "Allow" (Basic Consent Mode).
   Adapted from canonical site-analytics-setup template for declaude.win. */
(function () {
  var GA_ID = 'G-3S7K4KQ8Y6';
  var KEY = 'dc-consent';
  var MAX_AGE = 180 * 24 * 3600 * 1000;
  var PROD = location.hostname === 'declaude.win';
  var privacySignal = navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  var loaded = false;
  var banner = document.querySelector('[data-consent-banner]');

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY));
      if (!v || (v.v !== 'granted' && v.v !== 'denied') || !isFinite(v.t) || Date.now() - v.t > MAX_AGE) return null;
      return v.v;
    } catch (e) { return null; }
  }
  function write(v) {
    try { localStorage.setItem(KEY, JSON.stringify({ v: v, t: Date.now() })); } catch (e) {}
  }
  function show(on) { if (banner) banner.hidden = !on; }

  function clearGaCookies() {
    var names = ['_ga', '_ga_' + GA_ID.replace(/^G-/, '')];
    var host = location.hostname;
    var domains = ['', host, '.' + host];
    names.forEach(function (n) {
      domains.forEach(function (d) {
        document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }

  function cleanReferrer() {
    try {
      if (!document.referrer) return '';
      var u = new URL(document.referrer);
      return u.hostname === location.hostname ? u.origin + u.pathname : u.origin + '/';
    } catch (e) { return ''; }
  }

  function loadGA() {
    if (!PROD || privacySignal || loaded) return;
    loaded = true;
    window['ga-disable-' + GA_ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    gtag('consent', 'update', { analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', GA_ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname,
      page_referrer: cleanReferrer()
    });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    s.onload = function () { if (read() !== 'granted') stopGA(); };
    document.head.appendChild(s);
  }

  function stopGA() {
    window['ga-disable-' + GA_ID] = true;
    if (window.gtag) window.gtag('consent', 'update', { analytics_storage: 'denied' });
    clearGaCookies();
  }

  function decide(v) {
    write(v);
    show(false);
    if (v === 'granted') loadGA(); else stopGA();
  }

  function notePrivacySignal() {
    var n = document.querySelector('[data-consent-note]');
    if (!n) return;
    var curLang = document.documentElement.lang === 'zh-CN' ? 'zh' : document.documentElement.lang;
    var dict = window.DC_I18N && window.DC_I18N[curLang];
    n.hidden = false;
    n.textContent = (dict && dict.dnt_note)
      ? dict.dnt_note
      : 'Your browser sends a privacy signal (Do Not Track or Global Privacy Control), so GA4 stays off.';
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-consent]');
    if (t) { decide(t.getAttribute('data-consent')); return; }
    if (e.target.closest && e.target.closest('[data-consent-open]')) {
      if (privacySignal) { notePrivacySignal(); return; }
      show(true);
    }
  });

  window.addEventListener('storage', function (e) {
    if (e.key !== KEY) return;
    var v = read();
    if (v === 'granted') loadGA(); else if (v === 'denied') stopGA();
    show(false);
  });

  if (!PROD || privacySignal) { show(false); return; }
  var current = read();
  if (current === 'granted') loadGA();
  else if (current === 'denied') stopGA();
  else show(true);
})();
