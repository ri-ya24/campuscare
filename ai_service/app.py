from pathlib import Path
from flask import Flask, request, jsonify
from flask_cors import CORS
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import joblib
import os

ROOT = Path(__file__).resolve().parent
MODEL_PATH = ROOT / "models" / "campuscare_models.joblib"

app = Flask(__name__)
# The Node backend calls this service server-to-server, so browser CORS is only
# needed for local debugging. Set CORS_ORIGINS (comma-separated) to enable it.
_origins = [o.strip() for o in os.environ.get("CORS_ORIGINS", "").split(",") if o.strip()]
if _origins:
    CORS(app, origins=_origins)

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

    descriptions = [description.strip()] + [
        item["description"].strip() for item in valid_records
    ]

    try:
        # Word-level similarity
        word_vectorizer = TfidfVectorizer(
            ngram_range=(1, 2),
            stop_words="english",
            sublinear_tf=True
        )

        word_vectors = word_vectorizer.fit_transform(descriptions)
        word_scores = cosine_similarity(
            word_vectors[0:1], word_vectors[1:]
        ).flatten()

        # Character-level similarity helps match different wording
        char_vectorizer = TfidfVectorizer(
            analyzer="char_wb",
            ngram_range=(3, 5),
            sublinear_tf=True
        )

        char_vectors = char_vectorizer.fit_transform(descriptions)
        char_scores = cosine_similarity(
            char_vectors[0:1], char_vectors[1:]
        ).flatten()

    except ValueError:
        return []

    matches = []

    for record, word_score, char_score in zip(
        valid_records, word_scores, char_scores
    ):
        similarity = float((word_score * 0.6) + (char_score * 0.4))

        if similarity >= 0.25:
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
    try:
        import pandas as pd

        loaded = load_models()
        info = loaded.get("training_metadata", {})

        df = pd.read_csv(ROOT / "university_complaints.csv")

        return jsonify({
            "success": True,
            "datasetName": "University Students Complaints Dataset",
            "totalRows": int(info.get("dataset_rows", len(df))),
            "sourceCounts": info.get("source_counts", {"public_dataset": len(df)}),
            "categoryCounts": df["Category"].value_counts().to_dict(),
            "severityCounts": df["Severity"].value_counts().to_dict(),
            "departmentCounts": df["Primary_Department"].value_counts().to_dict(),
            "warning": info.get(
                "warning",
                "Public dataset; real-world provenance has not been independently verified."
            )
        })

    except FileNotFoundError as exc:
        return jsonify({"success": False, "message": str(exc)}), 503
    except Exception:
        app.logger.exception("Dataset metadata failed")
        return jsonify({"success": False, "message": "Unable to load dataset metadata."}), 500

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
        host=os.environ.get("HOST", "127.0.0.1"),
        port=int(os.environ.get("PORT", "8000")),
        debug=False
    )

