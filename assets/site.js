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
  }
};
document.addEventListener('DOMContentLoaded', function () {
  window.ANALYTICS.fire({ source: 'page', action: 'view', page: location.pathname, configId: 'site' });
  document.querySelectorAll('a[data-cta-for-asin]').forEach(function (link) {
    link.addEventListener('click', function () {
      window.ANALYTICS.fire({ source: 'cta', action: 'cta-click', page: location.pathname, asin: link.getAttribute('data-cta-for-asin'), placementId: link.getAttribute('data-cta-placement') });
    });
  });
});
