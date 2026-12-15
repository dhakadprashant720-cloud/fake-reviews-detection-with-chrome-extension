const $ = (id) => document.getElementById(id);
let activeTabId = null;

function status(kind, text) {
  $('statusDot').className = `dot ${kind}`;
  $('statusText').textContent = text;
}
function showMessage(text) {
  $('message').textContent = text;
  $('message').classList.add('show');
}
function clearMessage() {
  $('message').textContent = '';
  $('message').classList.remove('show');
}

function renderResults(data) {
  const predictions = data.predictions || [];
  const total = Number(data.total ?? predictions.length);
  const fake = Number(data.fake ?? predictions.filter(x => x.prediction === 'Fake').length);
  const real = Number(data.real ?? (total - fake));
  const rate = total ? Math.round(fake / total * 100) : 0;

  $('totalCount').textContent = total;
  $('fakeCount').textContent = fake;
  $('realCount').textContent = real;
  $('fakeRate').textContent = `${rate}%`;
  $('rateBar').style.width = `${rate}%`;
  $('verdict').textContent = rate < 20
    ? 'Lower suspicious-review share in the reviews analyzed.'
    : rate < 50
      ? 'Some reviews were flagged. Read individual reviews carefully.'
      : 'A high share of analyzed reviews was flagged as suspicious.';

  const list = $('reviewList');
  list.replaceChildren();
  predictions.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'review-item';
    const tag = document.createElement('span');
    const isFake = item.prediction === 'Fake';
    tag.className = `tag ${isFake ? '' : 'genuine'}`;
    tag.textContent = isFake ? 'FAKE' : 'GENUINE';
    const review = document.createElement('span');
    review.className = 'review-text';
    review.textContent = item.review || '';
    row.append(tag, review);
    list.append(row);
  });
  $('results').classList.remove('hidden');
  status('ok', `${total} reviews analyzed`);
}

async function analyze() {
  clearMessage();
  $('analyzeBtn').disabled = true;
  $('analyzeBtn').textContent = 'Analyzing…';
  status('busy', 'Reading reviews from this page…');
  try {
    const response = await chrome.tabs.sendMessage(activeTabId, { action: 'getReviews' });
    const reviews = (response?.reviews || []).slice(0, 50);
    if (!reviews.length) throw new Error('No reviews found. Open the product reviews section or the full reviews page, then try again.');

    status('busy', `Sending ${reviews.length} reviews to ReviewShield…`);
    const result = await chrome.runtime.sendMessage({ action: 'analyzeReviews', reviews });
    if (!result?.success) throw new Error(result?.error || 'Analysis request failed.');
    renderResults(result.data);
  } catch (error) {
    status('error', 'Could not analyze this page');
    showMessage(error.message || 'Something went wrong. Refresh the product page and try again.');
  } finally {
    $('analyzeBtn').disabled = false;
    $('analyzeBtn').textContent = 'Analyze loaded reviews';
  }
}

chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  const tab = tabs?.[0];
  activeTabId = tab?.id;
  const url = tab?.url || '';
  const supported = /^https:\/\/(www\.)?(amazon\.(in|com)|flipkart\.com)\//i.test(url);
  if (!supported) {
    status('error', 'Unsupported page');
    $('pageHint').textContent = 'Open an Amazon or Flipkart product page to use ReviewShield.';
    return;
  }
  const site = url.includes('flipkart.com') ? 'Flipkart' : 'Amazon';
  status('ok', `${site} page detected`);
  $('pageHint').textContent = `Ready to analyze currently loaded reviews on this ${site} page. Up to 50 reviews will be checked.`;
  $('analyzeBtn').disabled = false;
  $('analyzeBtn').addEventListener('click', analyze);
});
