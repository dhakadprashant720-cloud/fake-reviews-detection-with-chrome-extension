// Extracts reviews currently rendered on supported product pages.
(() => {
  if (window.__reviewShieldContentReady) return;
  window.__reviewShieldContentReady = true;

  function collectReviews() {
    const host = location.hostname;
    const selectors = host.includes('amazon.')
      ? ['[data-hook="review-body"]', '[data-hook="review-collapsed"]']
      : ['div.ZmyHeo', 'div._6K-7Co', 'div.t-ZTKy', 'div._1AtVbE div._6K-7Co'];

    const found = [];
    for (const selector of selectors) {
      document.querySelectorAll(selector).forEach((node) => {
        const text = (node.innerText || node.textContent || '').replace(/\s+/g, ' ').trim();
        if (text.length >= 12 && !found.includes(text)) found.push(text);
      });
      if (found.length >= 5) break;
    }

    // Fallback for minor layout changes: inspect review-like blocks only.
    if (found.length === 0 && host.includes('flipkart.')) {
      document.querySelectorAll('[class*="review"], [class*="Review"]').forEach((node) => {
        const text = (node.innerText || '').replace(/\s+/g, ' ').trim();
        if (text.length >= 30 && text.length <= 1500 && !found.includes(text)) found.push(text);
      });
    }

    return found.slice(0, 50);
  }

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'getReviews') {
      sendResponse({ reviews: collectReviews(), site: location.hostname });
    }
  });
})();
