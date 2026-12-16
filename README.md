# ReviewShield - Fake Review Detection

ReviewShield is an end-to-end Machine Learning project that detects fake and genuine product reviews using NLP and a Chrome Extension.

## Features
- Detects fake and genuine product reviews.
- Analyzes Amazon product reviews.
- Uses TF-IDF for text feature extraction.
- Linear SVM for classification.
- Flask REST API deployed on Render.
- Chrome Extension for easy review analysis.

## Tech Stack
- Python
- Machine Learning (Scikit-learn)
- NLP (TF-IDF)
- Flask
- HTML, CSS, JavaScript
- Chrome Extension
- Render

## Model Performance

| Model | Accuracy |
|---|---:|
| Linear SVM | 89.92% |
| Logistic Regression | 88.71% |
| Naive Bayes | 87.59% |
| Random Forest | 84.87% |

**Selected Model:** Linear SVM

## Live API

https://fake-reviews-detection-with-chrome.onrender.com

## Installation

```bash
git clone https://github.com/dhakadprashant720-cloud/fake-reviews-detection-with-chrome-extension.git

cd fake-reviews-detection-with-chrome-extension

pip install -r requirements.txt

python app.py
```

## Chrome Extension Setup

1. Open `chrome://extensions/`.
2. Enable Developer Mode.
3. Click **Load unpacked**.
4. Select the `extension` folder.
5. Open an Amazon product review page and analyze reviews.

## Author

**Prashant Dhakad**
**Anshima Singh Kushwah**

GitHub: https://github.com/dhakadprashant720-cloud
