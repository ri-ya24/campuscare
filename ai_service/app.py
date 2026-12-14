
from pathlib import Path
from flask import Flask, request, jsonify
from flask_cors import CORS
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import joblib
import pandas as pd

ROOT = Path(__file__).resolve().parent
MODEL_PATH = ROOT / "models" / "campuscare_models.joblib"

app = Flask(__name__)
CORS(app)

models = None

def load_models():
    global models

    if models is None:
        if not MODEL_PATH.exists():
            raise FileNotFoundError("Model not found. Run train_model.py first.")

        models = joblib.load(MODEL_PATH)

    return models


def predict_with_confidence(model, description):
    prediction = model.predict([description])[0]
    probabilities = model.predict_proba([description])[0]
    confidence = float(max(probabilities))

    return prediction, round(confidence, 3)


def find_duplicates(description, existing_grievances):
    if not isinstance(existing_grievances, list) or not existing_grievances:
        return []

    valid_records = [
        item for item in existing_grievances
        if isinstance(item, dict)
        and isinstance(item.get("description"), str)
        and item["description"].strip()
    ]

    if not valid_records:
        return []

    descriptions = [description] + [
        item["description"].strip() for item in valid_records
    ]

    vectorizer = TfidfVectorizer(
        ngram_range=(1, 2),
        stop_words="english"
    )

    try:
        vectors = vectorizer.fit_transform(descriptions)
        scores = cosine_similarity(vectors[0:1], vectors[1:]).flatten()
    except ValueError:
        return []

    matches = []

    for record, score in zip(valid_records, scores):
        similarity = float(score)

        if similarity >= 0.40:
            matches.append({
                "grievanceId": record.get("id"),
                "similarity": round(similarity, 3),
                "description": record["description"][:250]
            })

    matches.sort(
        key=lambda item: item["similarity"],
        reverse=True
    )

    return matches[:5]


@app.get("/health")
def health():
    return jsonify({
        "success": True,
        "service": "CampusCare AI",
        "model_ready": MODEL_PATH.exists()
    })




@app.get("/dataset-metadata")
def dataset_metadata():
    """Metadata for the synthetic training dataset; separate from live grievances."""
    dataset_path = ROOT / "campuscare_grievances_dataset.csv"
    try:
        df = pd.read_csv(dataset_path)
        required = ["description", "category", "department", "priority", "source"]
        missing = [column for column in required if column not in df.columns]
        if missing:
            return jsonify({"success": False, "message": "Dataset columns missing: " + ", ".join(missing)}), 500

        return jsonify({
            "success": True,
            "datasetName": "CampusCare Synthetic Grievance Dataset",
            "totalRows": int(len(df)),
            "sourceCounts": df["source"].fillna("synthetic").value_counts().to_dict(),
            "categoryCounts": df["category"].fillna("Other").value_counts().to_dict(),
            "severityCounts": df["priority"].fillna("Unclassified").value_counts().to_dict(),
            "departmentCounts": df["department"].fillna("Unassigned").value_counts().to_dict(),
            "warning": "Synthetic demonstration data only; these are not real student complaints."
        })
    except Exception as exc:
        app.logger.exception("Dataset metadata failed")
        return jsonify({"success": False, "message": "Unable to read synthetic training dataset."}), 500

@app.post("/predict")
def predict():
    body = request.get_json(silent=True) or {}

    description = str(body.get("description", "")).strip()

    if len(description) < 12:
        return jsonify({
            "success": False,
            "message": "Please enter a more detailed grievance description."
        }), 400

    try:
        loaded = load_models()

        department, department_confidence = predict_with_confidence(
            loaded["department"], description
        )

        priority, priority_confidence = predict_with_confidence(
            loaded["priority"], description
        )

        category, category_confidence = predict_with_confidence(
            loaded["category"], description
        )

        existing_grievances = body.get("existingGrievances", [])

        duplicates = find_duplicates(
            description,
            existing_grievances
        )

        return jsonify({
            "success": True,

            "suggestedDepartment": department,
            "departmentConfidence": department_confidence,

            "suggestedCategory": category,
            "categoryConfidence": category_confidence,

            "priority": priority,
            "priorityConfidence": priority_confidence,

            "duplicateDetected": len(duplicates) > 0,
            "duplicateCount": len(duplicates),
            "possibleDuplicates": duplicates,

            "note": (
                "AI suggestions are advisory. "
                "An administrator should verify category, "
                "department, priority and possible duplicates."
            )
        })

    except FileNotFoundError as exc:
        return jsonify({
            "success": False,
            "message": str(exc)
        }), 503

    except Exception:
        app.logger.exception("Prediction failed")

        return jsonify({
            "success": False,
            "message": "AI prediction failed."
        }), 500


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=8000,
        debug=False
    )
