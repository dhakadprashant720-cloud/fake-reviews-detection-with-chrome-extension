
from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import re
from pathlib import Path

# Initialize Flask
app = Flask(__name__)
CORS(app)

# Project paths
BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = BASE_DIR / "model" / "best_model.pkl"
VECTORIZER_PATH = BASE_DIR / "model" / "tfidf_vectorizer.pkl"

# Load trained model and vectorizer
model = joblib.load(MODEL_PATH)
vectorizer = joblib.load(VECTORIZER_PATH)

print("Linear SVM model loaded successfully!")
print("TF-IDF vectorizer loaded successfully!")


# Same preprocessing used during model training
def clean_text(text):
    text = text.lower()
    text = re.sub(r"[^a-z\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


# Home route
@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "ReviewShield API is running!",
        "model": "Linear SVM"
    })


# Health check
@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "healthy",
        "model_loaded": True
    })


# Review prediction API
@app.route("/analyze_reviews", methods=["POST"])
def analyze_reviews():

    try:
        data = request.get_json(silent=True)

        if not data:
            return jsonify({"error": "Invalid JSON"}), 400

        reviews = data.get("reviews", [])

        if not isinstance(reviews, list) or not reviews:
            return jsonify({
                "error": "Please provide a list of reviews"
            }), 400

        if not all(isinstance(r, str) and r.strip() for r in reviews):
            return jsonify({
                "error": "Every review must be a non-empty string"
            }), 400

        # Preprocessing
        processed_reviews = [
            clean_text(review) for review in reviews
        ]

        # TF-IDF transformation
        X = vectorizer.transform(processed_reviews)

        # Model prediction
        predictions = model.predict(X)

        # Prepare results
        results = []

        for review, prediction in zip(reviews, predictions):

            label = "Fake" if int(prediction) == 1 else "Genuine"

            results.append({
                "review": review,
                "prediction": label
            })

        fake_count = sum(
            1 for p in predictions if int(p) == 1
        )

        total = len(reviews)

        return jsonify({
            "success": True,
            "model": "Linear SVM",
            "total": total,
            "fake": fake_count,
            "real": total - fake_count,
            "predictions": results
        })

    except Exception:
        app.logger.exception("Prediction failed")

        return jsonify({
            "error": "Internal prediction error"
        }), 500


# Run application
if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=5000,
        debug=False
    )
