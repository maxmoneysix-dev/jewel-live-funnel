const JEWEL_COLLECTOR_URL = 'https://affiliate-analytics.maxmmoney78.workers.dev/api/events';
const analyticsEndpoint = ['localhost', '127.0.0.1'].includes(location.hostname)
  ? window.JEWEL_TEST_COLLECTOR || JEWEL_COLLECTOR_URL
  : JEWEL_COLLECTOR_URL;
const preferenceKey = 'jewel-analytics-preference';
const liveEventTypes = new Map([
  ['view', 'page_view'],
  ['cta-click', 'outbound_click'],
  ['quiz-filter', 'quiz_filter'],
  ['advisor-open', 'advisor_open'],
  ['chat-unanswered', 'advisor_unanswered']
]);
let analyticsPreference = null;
let livePageViewSent = false;

function currentAnalyticsPreference() {
  try {
    return localStorage.getItem(preferenceKey);
  } catch (error) {
    return analyticsPreference;
  }
}
analyticsPreference = currentAnalyticsPreference();

function sendLiveEvent(event) {
  const type = liveEventTypes.get(event.action);
  if (!analyticsEndpoint || currentAnalyticsPreference() !== 'allow' || !type || !crypto.randomUUID) return;
  if (type === 'page_view' && livePageViewSent) return;

  const payload = { id: crypto.randomUUID(), site: 'jewel', type, path: location.pathname };
  if (type === 'outbound_click') {
    if (!/^[A-Z0-9]{10}$/.test(event.asin) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(event.placementId)) return;
    payload.asin = event.asin;
    payload.placement = event.placementId;
  }
  if (type === 'page_view') livePageViewSent = true;

  fetch(analyticsEndpoint, {
    method: 'POST',
    body: JSON.stringify(payload),
    credentials: 'omit',
    keepalive: true,
    referrerPolicy: 'no-referrer'
  }).catch(() => {});
}

function addAnalyticsControls() {
  const banner = document.createElement('section');
  banner.className = 'px-4 py-3 border-b bg-white text-sm text-slate-900';
  banner.setAttribute('aria-label', 'Optional site analytics');
  banner.innerHTML = '<p class="mb-2">Allow optional analytics? JEWEL counts page views, shopping-link clicks, quiz activity, and advisor use. The collector keeps activity for up to seven days. It saves neither chat text nor visitor IDs.</p>'
    + '<button type="button" data-analytics-allow class="px-3 py-2 font-semibold underline">Allow analytics</button>'
    + '<button type="button" data-analytics-skip class="px-3 py-2 underline">Skip analytics</button>';
  const header = document.querySelector('header');
  if (header) header.after(banner);
  else document.body.prepend(banner);

  const preference = document.createElement('p');
  preference.innerHTML = '<button type="button" data-analytics-turn-off class="mt-2 px-3 py-2 underline">Turn off analytics</button>'
    + '<button type="button" data-analytics-settings class="mt-2 px-3 py-2 underline">Analytics settings</button>';
  const footer = document.querySelector('footer') || document.body;
  footer.append(preference);

  const turnOff = preference.querySelector('[data-analytics-turn-off]');
  const settings = preference.querySelector('[data-analytics-settings]');
  function refreshVisibility() {
    banner.hidden = analyticsPreference === 'allow' || analyticsPreference === 'skip';
    turnOff.hidden = analyticsPreference !== 'allow';
    settings.hidden = analyticsPreference === 'allow';
  }
  function choose(value) {
    analyticsPreference = value;
    try {
      localStorage.setItem(preferenceKey, value);
    } catch (error) {}
    refreshVisibility();
    if (value === 'allow') sendLiveEvent({ action: 'view' });
  }
  banner.querySelector('[data-analytics-allow]').addEventListener('click', () => choose('allow'));
  banner.querySelector('[data-analytics-skip]').addEventListener('click', () => choose('skip'));
  turnOff.addEventListener('click', () => choose('skip'));
  settings.addEventListener('click', () => {
    banner.hidden = false;
    banner.querySelector('[data-analytics-allow]').focus();
  });
  window.addEventListener('storage', event => {
    if (event.key === preferenceKey || event.key === null) {
      analyticsPreference = currentAnalyticsPreference();
      refreshVisibility();
    }
  });
  refreshVisibility();
}

function minimizeAnalyticsEvent(event) {
  if (event.source === 'chat' && event.action === 'chat-unanswered') {
    var lang = event.detail && event.detail.lang;
    return { ...event, detail: { lang: lang === 'es' ? 'es' : 'en' } };
  }
  return event;
}

window.ANALYTICS = window.ANALYTICS || {
  schema: 1,
  fire: function (data) {
    var event = minimizeAnalyticsEvent(data);
    event.schema = 1;
    event.source = event.source || 'page';
    event.ts = new Date().toISOString();
    sendLiveEvent(event);
    try {
      var stored = JSON.parse(localStorage.getItem('max-analytics-queue') || '[]');
      var q = Array.isArray(stored) ? stored.filter(Boolean).map(minimizeAnalyticsEvent) : [];
      q.push(event);
      if (q.length > 500) q.splice(0, q.length - 500);
      localStorage.setItem('max-analytics-queue', JSON.stringify(q));
    } catch (e) {}
  }
};
document.addEventListener('DOMContentLoaded', function () {
  if (analyticsEndpoint) addAnalyticsControls();
  window.ANALYTICS.fire({ source: 'page', action: 'view', page: location.pathname, configId: window.CONFIG_ID || 'site' });
  document.addEventListener('click', function (event) {
    if (!(event.target instanceof Element)) return;
    var link = event.target.closest('a[data-cta-for-asin]');
    if (!link) return;
    window.ANALYTICS.fire({
      source: 'cta',
      action: 'cta-click',
      page: location.pathname,
      asin: link.getAttribute('data-cta-for-asin'),
      placementId: link.getAttribute('data-cta-placement'),
      configId: link.getAttribute('data-config-id') || window.CONFIG_ID || 'site'
    });
  });
  if (window.CONFIG_ID) return;
  try {
    fetch('/jewel-live-funnel/api/overlay.json', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (doc) {
        var ov = doc && doc.overlay;
        if (!ov || typeof ov !== 'object') return;
        if (ov.hero && ov.hero.headline) { var h = document.getElementById('hero-headline'); if (h) h.textContent = ov.hero.headline; }
        if (ov.hero && ov.hero.subheadline) { var s = document.getElementById('hero-subheadline'); if (s) s.textContent = ov.hero.subheadline; }
        if (ov.quiz && ov.quiz.question) { var q = document.getElementById('quiz-question'); if (q) q.textContent = ov.quiz.question; }
      }).catch(function () {});
  } catch (e) {}
});

