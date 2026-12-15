const API_URL = 'https://fake-reviews-detection-with-chrome.onrender.com/analyze_reviews';

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action !== 'analyzeReviews') return;

  (async () => {
    try {
      const reviews = Array.isArray(message.reviews) ? message.reviews : [];
      if (reviews.length === 0) throw new Error('No reviews were provided.');

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reviews })
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || `API returned HTTP ${response.status}`);
      }
      if (data.success !== true || !Array.isArray(data.predictions)) {
        throw new Error(data.error || 'Unexpected response from ReviewShield API.');
      }
      sendResponse({ success: true, data });
    } catch (error) {
      sendResponse({ success: false, error: error.message || 'Could not contact ReviewShield API.' });
    }
  })();

  return true;
});
