window.ANALYTICS = window.ANALYTICS || {
  schema: 1,
  fire: function (event) {
    event.schema = 1;
    event.source = event.source || 'page';
    event.ts = new Date().toISOString();
    if (window.ANALYTICS_ENDPOINT) {
      try {
        var payload = JSON.stringify(event);
        if (navigator.sendBeacon) navigator.sendBeacon(window.ANALYTICS_ENDPOINT, new Blob([payload], { type: 'application/json' }));
        else { var x = new XMLHttpRequest(); x.open('POST', window.ANALYTICS_ENDPOINT, true); x.setRequestHeader('Content-Type', 'application/json'); x.send(payload); }
      } catch (e) {}
    }
    try {
      var q = JSON.parse(localStorage.getItem('max-analytics-queue') || '[]');
      q.push(event);
      if (q.length > 500) q.splice(0, q.length - 500);
      localStorage.setItem('max-analytics-queue', JSON.stringify(q));
    } catch (e) {}
  }
};
document.addEventListener('DOMContentLoaded', function () {
  window.ANALYTICS.fire({ source: 'page', action: 'view', page: location.pathname, configId: 'site' });
  document.querySelectorAll('a[data-cta-for-asin]').forEach(function (link) {
    link.addEventListener('click', function () {
      window.ANALYTICS.fire({ source: 'cta', action: 'cta-click', page: location.pathname, asin: link.getAttribute('data-cta-for-asin'), placementId: link.getAttribute('data-cta-placement') });
    });
  });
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

