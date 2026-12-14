from pathlib import Path
import pandas as pd
import joblib

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report

ROOT = Path(__file__).resolve().parent
DATASET = ROOT / "university_complaints.csv"
MODEL_DIR = ROOT / "models"
MODEL_DIR.mkdir(exist_ok=True)

df = pd.read_csv(DATASET)

df = df.rename(columns={
    "Complaint_Description": "description",
    "Category": "category",
    "Primary_Department": "department",
    "Severity": "priority"
})

required = ["description", "category", "department", "priority"]
df = df.dropna(subset=required).copy()

for col in required:
    df[col] = df[col].astype(str).str.strip()

df = df[(df[required] != "").all(axis=1)]

def train_classifier(X, y, name):
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    model = Pipeline([
        ("tfidf", TfidfVectorizer(
            ngram_range=(1, 2), min_df=1, sublinear_tf=True
        )),
        ("classifier", LogisticRegression(
            max_iter=1000, class_weight="balanced"
        ))
    ])

    model.fit(X_train, y_train)
    predictions = model.predict(X_test)

    print(f"\n--- {name.upper()} MODEL ---")
    print(classification_report(y_test, predictions, zero_division=0))
    return model

models = {}

models["department"] = train_classifier(
    df["description"], df["department"], "Department"
)
models["priority"] = train_classifier(
    df["description"], df["priority"], "Severity"
)
models["category"] = train_classifier(
    df["description"], df["category"], "Category"
)

models["training_metadata"] = {
    "dataset_rows": len(df),
    "source_counts": {"public_dataset": len(df)},
    "original_rows": 0,
    "synthetic_rows": 0,
    "warning": "Public dataset; real-world provenance has not been independently verified."
}

models["category_labels"] = sorted(df["category"].unique().tolist())

MODEL_PATH = MODEL_DIR / "campuscare_models.joblib"
joblib.dump(models, MODEL_PATH)

print("\nAll models trained successfully.")
print(f"Training records: {len(df)}")
print(f"Saved model: {MODEL_PATH}")

