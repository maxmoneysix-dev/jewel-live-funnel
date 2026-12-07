/* MAX Advisor - bilingual product advisor (client-side, free, no paid AI API). */
(function () {
  'use strict';
  const PRODUCTS = [
    { name: 'Mighty Patch Original (36ct)', asin: 'B074PVTPBW', category: 'Skincare', specs: 'Hydrocolloid spot patches, 36 count, no benzoyl peroxide or salicylic acid', pros: ['Pulls fluid from a red, swollen pimple while you sleep', 'No harsh actives, gentle on sensitive skin', 'Covers the spot so you stop picking'], use: ['acne','pimple','spot','blemish','skin','sensitive skin'], keywords: ['mighty patch','hydrocolloid','pimple patch','acne patch'] },
    { name: 'Owala FreeSip 24oz Insulated Stainless Steel Bottle', asin: 'B0BZYCJK89', category: 'Hydration', specs: 'FreeSip lid with straw sip and chug opening, insulated stainless, keeps drinks cold', pros: ['One lid: straw sip plus chug opening', 'Insulated stainless keeps ice longer', 'Loved by daily users'], use: ['water','bottle','drink','hydration','gym','work','travel','commute'], keywords: ['owala','freesip','water bottle','insulated bottle'] },
    { name: 'NeeDoh Nice Cube Sensory Squeeze Toy', asin: 'B0BQZFVJTB', category: 'Toys and Gifts', specs: 'Soft slow-rising sensory squeeze cube, collectible colors', pros: ['Satisfying squeeze and slow rise', 'Collectible colors', 'Great desk toy or small gift'], use: ['toy','gift','stress','sensory','squeeze','kids','desk'], keywords: ['needoh','nice cube','squeeze toy','sensory'] },
    { name: 'HydroJug Traveler 40oz Insulated Tumbler', asin: 'B0CQVWW5QK', category: 'Hydration', specs: 'Spill-resistant flat lid, soft straw, ice retention, dishwasher-safe', pros: ['Flat lid keeps dust out on the go', 'Soft straw comfortable for daily use', 'Ice lasts through a long day'], use: ['water','tumbler','drink','hydration','travel','commute','large capacity'], keywords: ['hydrojug','traveler','tumbler','40oz'] },
    { name: 'AquaSonic Black Series Electric Toothbrush', asin: 'B07R8DQHZK', category: 'Personal Care', specs: 'Four cleaning modes, two-minute timer, rechargeable, waterproof, travel case', pros: ['Multiple modes for different needs', 'Built-in timer supports full routine', 'Travel case for trips'], use: ['toothbrush','dental','oral care','travel','rechargeable'], keywords: ['aquasonic','electric toothbrush','toothbrush'] },
    { name: 'Ninja SLUSHi FS301 Professional Frozen Drink Maker', asin: 'B0D2LZYQ2M', category: 'Kitchen', specs: 'Turns sugary drinks into slushies, multiple presets, large batch vessel', pros: ['One machine: slushies, frappes, milkshakes, frozen juice', 'Large batches for family or gathering', 'Preset temps take guesswork out'], use: ['slushie','frozen drink','kitchen','party','family','summer'], keywords: ['ninja','slushi','frozen drink maker','slushie machine'] },
    { name: 'ZELUS Weighted Vest', asin: 'B07518RBH2', category: 'Fitness', specs: 'Weighted vest for walking and workouts, adjustable fit', pros: ['Adds resistance to daily walks', 'Helps engage core and upper body', 'Easy to add to existing routine'], use: ['fitness','workout','walking','exercise','weight','training'], keywords: ['zelus','weighted vest','workout vest'] },
    { name: 'Stanley Quencher H2.0 FlowState 40oz Tumbler', asin: 'B0CP9Z1S51', category: 'Hydration', specs: 'Insulated tumbler with handle, cup-holder fit, multiple lid positions', pros: ['Handle easy to carry', 'Fits most cup holders for commuting', 'Keeps drinks cold for hours'], use: ['water','tumbler','drink','hydration','commute','cup holder'], keywords: ['stanley','quencher','tumbler','flowstate'] },
    { name: 'Kodak PIXPRO FZ55 Digital Camera', asin: 'B09ZRN1N3Z', category: 'Electronics', specs: 'Compact digital camera with wide angle and optical zoom', pros: ['Pocket-size body for everyday carry', 'Wide angle for group shots', 'Retro look phone photos cannot fake'], use: ['camera','photo','photography','travel','retro','compact'], keywords: ['kodak','pixpro','fz55','digital camera','retro camera'] },
    { name: 'Apple AirPods Pro 3', asin: 'B0FQFB8FMG', category: 'Electronics', specs: 'Wireless earbuds with active noise cancellation, water resistance, and heart-rate sensing', pros: ['Improved fit with multiple ear tip sizes', 'Strong noise cancellation for travel and work', 'Useful health and location features'], use: ['earbuds','audio','music','noise cancellation','travel','workout','wireless'], keywords: ['airpods','airpods pro','earbuds','apple'] }
  ];
  function taggedUrl(asin) { return 'https://www.amazon.com/dp/' + encodeURIComponent(asin) + '/?tag=maxmoneysix-20'; }
  const ES_WORDS = ['hola','necesito','quiero','cuanto','cuánto','precio','gracias','por favor','para','comparar','mejor','ayuda','comprar','envio','envío','garantia','garantía','devolucion','devolución'];
  function detectLang(text) {
    const t = (text || '').toLowerCase();
    let score = 0;
    ES_WORDS.forEach(w => { if (t.indexOf(w) !== -1) score++; });
    if (/[áéíóúñ¿¡]/.test(t)) score += 2;
    return score >= 2 ? 'es' : 'en';
  }
  const T = {
    en: {
      welcome: "Hi! I'm MAX, your product specialist. Ask me about any product here, compare options, or tell me what you need and I'll help you choose. No prices on this site - I'll point you to Amazon for current pricing.",
      greeting2: "I can compare products, explain differences, and help you avoid overspending. What are you shopping for?",
      noMatch: "I don't have a specific answer for that yet. I've logged your question for further research. Try asking about a specific product name, category, or use (e.g., camping water bottle or compare Owala vs Stanley).",
      price: "Prices change often, so I don't quote them. Please check current price and availability directly on Amazon.",
      shipping: "Shipping options, speed, and cost depend on the listing and your location - check the Amazon listing for current shipping details.",
      returns: "Returns are handled by Amazon and the seller per their policy. Please review the return policy on the Amazon listing before buying.",
      warranty: "Warranty details vary by product and seller. Please verify warranty coverage on the Amazon listing and the manufacturer's site.",
      compareIntro: "Here's a quick comparison based on features and everyday use:",
      recommendIntro: "Based on what you described, here are suitable options:",
      linkNote: "I may earn a commission if you purchase through this link.",
      askMore: "Want me to compare two of these, or help with something else?",
      productIntro: "Here's what I know about",
      specs: "Specs", pros: "Key benefits", asin: "ASIN",
      viewOnAmazon: "Check Current Price on Amazon", logNote: "Logged for research."
    },
    es: {
      welcome: "Hola! Soy MAX, tu especialista en productos. Preguntame sobre cualquier producto aqui, compara opciones o dime que necesitas y te ayudo a elegir. No muestro precios; te envio a Amazon para el precio actual.",
      greeting2: "Puedo comparar productos, explicar diferencias y ayudarte a no gastar de mas. Que estas buscando?",
      noMatch: "Aun no tengo una respuesta especifica. Registre tu pregunta para investigarla. Pregunta por un producto, categoria o uso (ej., botella para camping o comparar Owala vs Stanley).",
      price: "Los precios cambian seguido, asi que no los cito. Consulta el precio y disponibilidad actual directamente en Amazon.",
      shipping: "El envio depende de la publicacion y tu ubicacion. Revisa los detalles de envio en la publicacion de Amazon.",
      returns: "Las devoluciones las maneja Amazon y el vendedor segun su politica. Revisa la politica de devoluciones en Amazon antes de comprar.",
      warranty: "La garantia varia por producto y vendedor. Verifica la cobertura en la publicacion de Amazon y el sitio del fabricante.",
      compareIntro: "Aqui una comparacion rapida por caracteristicas y uso diario:",
      recommendIntro: "Segun lo que describes, estas son opciones adecuadas:",
      linkNote: "Puedo ganar una comision si compras a traves de este enlace.",
      askMore: "Quieres que compare dos de estos o te ayude con algo mas?",
      productIntro: "Esto es lo que se sobre",
      specs: "Especificaciones", pros: "Beneficios clave", asin: "ASIN",
      viewOnAmazon: "Ver precio actual en Amazon", logNote: "Registrado para investigacion."
    }
  };
  function t(lang, key) { return (T[lang] && T[lang][key]) || T.en[key] || key; }
  function norm(s) { return (s || '').toLowerCase().replace(/[^a-z0-9áéíóúñ\s]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function findProducts(text) {
    const q = norm(text);
    const hits = [];
    PRODUCTS.forEach(p => {
      let score = 0;
      norm(p.name).split(' ').forEach(tok => { if (tok.length > 2 && q.indexOf(tok) !== -1) score += 2; });
      p.keywords.forEach(k => { if (q.indexOf(norm(k)) !== -1) score += 3; });
      p.use.forEach(u => { if (q.indexOf(norm(u)) !== -1) score += 1; });
      if (score > 0) hits.push({ p, score });
    });
    hits.sort((a, b) => b.score - a.score);
    return hits.map(h => h.p);
  }
  function logUnanswered(q, lang) {
    try {
      const key = 'max-unanswered-questions';
      const arr = JSON.parse(localStorage.getItem(key) || '[]');
      arr.push({ q: q, lang: lang, ts: new Date().toISOString(), page: location.pathname });
      if (arr.length > 200) arr.splice(0, arr.length - 200);
      localStorage.setItem(key, JSON.stringify(arr));
    } catch (e) {}
    try {
      if (window.ANALYTICS && typeof window.ANALYTICS.fire === 'function') {
        window.ANALYTICS.fire({ source: 'chat', action: 'chat-unanswered', page: location.pathname, configId: 'site', detail: { q: q, lang: lang } });
      }
    } catch (e) {}
  }
  function escapeHtml(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  function productCardHtml(p, lang) {
    const url = taggedUrl(p.asin);
    return '<div class="max-prod">' +
      '<div class="max-prod-name">' + escapeHtml(p.name) + '</div>' +
      '<div class="max-prod-specs">' + t(lang, 'specs') + ': ' + escapeHtml(p.specs) + '</div>' +
      '<ul class="max-prod-pros">' + p.pros.map(x => '<li>' + escapeHtml(x) + '</li>').join('') + '</ul>' +
      '<div class="max-prod-asin">' + t(lang, 'asin') + ': ' + p.asin + '</div>' +
      '<a class="max-cta" href="' + url + '" target="_blank" rel="nofollow sponsored noopener">' + t(lang, 'viewOnAmazon') + ' ↗</a>' +
      '<div class="max-linknote">' + t(lang, 'linkNote') + '</div>' +
      '</div>';
  }
  function respond(input) {
    const lang = detectLang(input);
    const q = norm(input);
    const tr = (k) => t(lang, k);
    if (/^(hi|hello|hey|hola|buenos|buenas|saludos|good morning|good afternoon)\b/.test(q) || q.length < 3) {
      if (q.length < 3) return tr('welcome') + ' ' + tr('greeting2');
      return tr('welcome');
    }
    if (q.indexOf('price') !== -1 || q.indexOf('precio') !== -1 || q.indexOf('cost') !== -1 || q.indexOf('costo') !== -1 || q.indexOf('cuanto') !== -1 || q.indexOf('cuánto') !== -1) {
      return tr('price') + ' ' + tr('askMore');
    }
    if (q.indexOf('ship') !== -1 || q.indexOf('envio') !== -1 || q.indexOf('envío') !== -1 || q.indexOf('delivery') !== -1 || q.indexOf('entrega') !== -1) {
      return tr('shipping') + ' ' + tr('askMore');
    }
    if (q.indexOf('return') !== -1 || q.indexOf('devolucion') !== -1 || q.indexOf('devolución') !== -1 || q.indexOf('refund') !== -1 || q.indexOf('reembolso') !== -1) {
      return tr('returns') + ' ' + tr('askMore');
    }
    if (q.indexOf('warranty') !== -1 || q.indexOf('garantia') !== -1 || q.indexOf('garantía') !== -1) {
      return tr('warranty') + ' ' + tr('askMore');
    }
    const isCompare = q.indexOf('compare') !== -1 || q.indexOf('compar') !== -1 || q.indexOf('vs') !== -1 || q.indexOf('versus') !== -1 || q.indexOf('difference') !== -1 || q.indexOf('diferencia') !== -1;
    const hits = findProducts(input);
    if (isCompare && hits.length >= 2) {
      const selected = hits.slice(0, 3);
      let html = tr('compareIntro') + '<br><br>';
      selected.forEach(p => { html += productCardHtml(p, lang) + '<br>'; });
      html += tr('askMore');
      return html;
    }
    const isRecommend = q.indexOf('best') !== -1 || q.indexOf('recommend') !== -1 || q.indexOf('mejor') !== -1 || q.indexOf('recomienda') !== -1 || q.indexOf('which') !== -1 || q.indexOf('cuál') !== -1 || q.indexOf('cual') !== -1 || q.indexOf('need') !== -1 || q.indexOf('necesito') !== -1 || q.indexOf('want') !== -1 || q.indexOf('quiero') !== -1;
    if (isRecommend && hits.length > 0) {
      const selected = hits.slice(0, 3);
      let html = tr('recommendIntro') + '<br><br>';
      selected.forEach(p => { html += productCardHtml(p, lang) + '<br>'; });
      html += tr('askMore');
      return html;
    }
    if (hits.length === 1) {
      const p = hits[0];
      return tr('productIntro') + ' ' + escapeHtml(p.name) + ':<br><br>' + productCardHtml(p, lang) + '<br>' + tr('askMore');
    }
    if (hits.length > 1 && hits.length <= 4) {
      let html = tr('recommendIntro') + '<br><br>';
      hits.forEach(p => { html += productCardHtml(p, lang) + '<br>'; });
      html += tr('askMore');
      return html;
    }
    logUnanswered(input, lang);
    return tr('noMatch') + ' (' + tr('logNote') + ')';
  }
  function injectStyles() {
    const css = '#max-fab{position:fixed;right:16px;bottom:16px;z-index:9999;width:60px;height:60px;border-radius:50%;background:#0f172a;color:#f59e0b;border:none;box-shadow:0 6px 20px rgba(0,0,0,.25);font-size:26px;cursor:pointer;display:flex;align-items:center;justify-content:center;}'
      + '#max-panel{position:fixed;right:16px;bottom:88px;z-index:9999;width:360px;max-width:calc(100vw - 32px);height:520px;max-height:calc(100vh - 120px);background:#fff;border:1px solid #e2e8f0;border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.2);display:none;flex-direction:column;overflow:hidden;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;}'
      + '#max-panel.open{display:flex;}'
      + '#max-head{background:#0f172a;color:#fff;padding:12px 14px;font-weight:700;display:flex;justify-content:space-between;align-items:center;}'
      + '#max-head button{background:transparent;border:none;color:#fff;font-size:20px;cursor:pointer;}'
      + '#max-msgs{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px;background:#f8fafc;}'
      + '.max-bubble{max-width:92%;padding:10px 12px;border-radius:12px;font-size:14px;line-height:1.45;white-space:pre-wrap;word-wrap:break-word;}'
      + '.max-bubble.bot{background:#fff;border:1px solid #e2e8f0;color:#1e293b;align-self:flex-start;}'
      + '.max-bubble.user{background:#f59e0b;color:#0f172a;align-self:flex-end;font-weight:600;}'
      + '.max-bubble.bot .max-prod{border:1px solid #e2e8f0;border-radius:10px;padding:10px;margin:8px 0;background:#fff;}'
      + '.max-bubble.bot .max-prod-name{font-weight:700;font-size:15px;margin-bottom:4px;color:#0f172a;}'
      + '.max-bubble.bot .max-prod-specs{font-size:12px;color:#64748b;margin-bottom:6px;}'
      + '.max-bubble.bot .max-prod-pros{margin:6px 0 6px 16px;font-size:13px;color:#334155;}'
      + '.max-bubble.bot .max-prod-asin{font-size:11px;color:#94a3b8;margin-bottom:6px;}'
      + '.max-bubble.bot .max-cta{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:8px 14px;background:#f59e0b;color:#0f172a;font-weight:800;border-radius:10px;text-decoration:none;margin-top:4px;}'
      + '.max-bubble.bot .max-linknote{font-size:11px;color:#64748b;margin-top:4px;}'
      + '#max-inputrow{display:flex;gap:6px;padding:10px;border-top:1px solid #e2e8f0;background:#fff;}'
      + '#max-input{flex:1;min-height:40px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;}'
      + '#max-send{min-height:40px;padding:8px 14px;background:#0f172a;color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;}'
      + '#max-quick{display:flex;flex-wrap:wrap;gap:6px;padding:8px 12px;background:#f8fafc;border-top:1px solid #e2e8f0;}'
      + '#max-quick button{font-size:12px;padding:6px 10px;min-height:32px;border:1px solid #cbd5e1;background:#fff;border-radius:8px;cursor:pointer;}'
      + '@media (max-width:480px){#max-panel{right:8px;left:8px;width:auto;bottom:80px;}}';
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
  }
  function buildUI() {
    const fab = document.createElement('button');
    fab.id = 'max-fab';
    fab.setAttribute('aria-label', 'Open MAX product advisor');
    fab.textContent = '💬';
    document.body.appendChild(fab);
    const panel = document.createElement('div');
    panel.id = 'max-panel';
    panel.innerHTML = '<div id="max-head"><span>MAX - Your Shopping Expert</span><button id="max-close" aria-label="Close">x</button></div>'
      + '<div id="max-msgs"></div>'
      + '<div id="max-quick"><button data-q="Compare Owala vs Stanley">Compare Owala vs Stanley</button><button data-q="Best bottle for commuting">Best for commuting</button><button data-q="I need a pimple patch">Pimple patch help</button></div>'
      + '<div id="max-inputrow"><input id="max-input" type="text" placeholder="Ask MAX anything..." /><button id="max-send">Send</button></div>';
    document.body.appendChild(panel);
    const msgs = panel.querySelector('#max-msgs');
    function addBubble(text, who) {
      const b = document.createElement('div');
      b.className = 'max-bubble ' + who;
      b.innerHTML = text;
      msgs.appendChild(b);
      msgs.scrollTop = msgs.scrollHeight;
    }
    const lang0 = (navigator.language || 'en').toLowerCase().startsWith('es') ? 'es' : 'en';
    addBubble(t(lang0, 'welcome') + '<br><br>' + t(lang0, 'greeting2'), 'bot');
    function handleSend() {
      const input = panel.querySelector('#max-input');
      const val = input.value.trim();
      if (!val) return;
      addBubble(escapeHtml(val), 'user');
      input.value = '';
      const reply = respond(val);
      setTimeout(() => addBubble(reply, 'bot'), 200);
    }
    panel.querySelector('#max-send').addEventListener('click', handleSend);
    panel.querySelector('#max-input').addEventListener('keydown', e => { if (e.key === 'Enter') handleSend(); });
    panel.querySelector('#max-close').addEventListener('click', () => panel.classList.remove('open'));
    fab.addEventListener('click', () => panel.classList.toggle('open'));
    panel.querySelectorAll('#max-quick button').forEach(b => {
      b.addEventListener('click', () => {
        panel.querySelector('#max-input').value = b.getAttribute('data-q');
        handleSend();
      });
    });
  }
  function init() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { injectStyles(); buildUI(); });
    } else {
      injectStyles(); buildUI();
    }
  }
  init();
})();
