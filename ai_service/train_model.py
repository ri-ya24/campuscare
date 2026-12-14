
from pathlib import Path
import pandas as pd
import joblib

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report

ROOT = Path(__file__).resolve().parent
DATASET = ROOT / "campuscare_grievances_dataset.csv"
MODEL_DIR = ROOT / "models"
MODEL_DIR.mkdir(exist_ok=True)

# Load existing dataset
df = pd.read_csv(DATASET)

required_columns = ["description", "category", "department", "priority"]
for column in required_columns:
    if column not in df.columns:
        raise ValueError(f"Missing dataset column: {column}")

df = df.dropna(subset=required_columns).copy()

# Map old categories to the final six categories
category_mapping = {
    "Student Welfare": "Other",
    "Administration": "Other",
    "IT / Network": "IT / Network",
    "Library": "Library",
    "Maintenance": "Maintenance"
}

# Keep every existing class label; only normalize legacy labels explicitly.
df["category"] = (
    df["category"].astype(str).str.strip()
      .map(lambda value: category_mapping.get(value, value))
)

# Additional synthetic examples for missing categories
extra_examples = {
    "Electrical": [
        "The classroom lights are not working.",
        "There is a power failure in the laboratory.",
        "The electrical switchboard is damaged.",
        "Fans in the lecture hall are not functioning.",
        "The classroom has exposed electrical wiring.",
        "The corridor lights are flickering.",
        "Power sockets in the computer lab are faulty.",
        "The electrical supply in the building is interrupted.",
        "The projector power connection is not working.",
        "The classroom needs electrical repair."
    ],
    "Sanitation": [
        "The washroom is not clean.",
        "There is garbage near the college building.",
        "The drinking water area needs cleaning.",
        "The classroom dustbins are overflowing.",
        "The campus washroom has a sanitation problem.",
        "There is a foul smell near the toilets.",
        "The college corridor needs cleaning.",
        "The washroom water supply is not working.",
        "Waste has not been collected from the campus.",
        "The common area requires proper cleaning."
    ],
    "Other": [
        "I have a general enquiry about college services.",
        "I need assistance with an issue not listed in the categories.",
        "I want to report a general campus concern.",
        "Please help me with an issue related to college facilities.",
        "I have a question about an administrative process."
    ]
}

synthetic_rows = []

for category, descriptions in extra_examples.items():
    for description in descriptions:
        synthetic_rows.append({
            "description": description,
            "category": category
        })

extra_df = pd.DataFrame(synthetic_rows)

category_df = pd.concat(
    [df[["description", "category"]], extra_df],
    ignore_index=True
)

category_df = category_df.dropna()
category_df = category_df[
    category_df["category"].isin([
        "Electrical",
        "Maintenance",
        "IT / Network",
        "Sanitation",
        "Library",
        "Other"
    ])
]

# Training function
def train_classifier(X, y, name):
    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        random_state=42,
        stratify=y
    )

    model = Pipeline([
        (
            "tfidf",
            TfidfVectorizer(
                ngram_range=(1, 2),
                min_df=1,
                sublinear_tf=True
            )
        ),
        (
            "classifier",
            LogisticRegression(
                max_iter=1000,
                class_weight="balanced"
            )
        )
    ])

    model.fit(X_train, y_train)

    predictions = model.predict(X_test)

    print(f"\n--- {name.upper()} MODEL ---")
    print(classification_report(
        y_test,
        predictions,
        zero_division=0
    ))

    return model

models = {}

# Department model
models["department"] = train_classifier(
    df["description"].astype(str),
    df["department"].astype(str),
    "Department"
)

# Priority model
models["priority"] = train_classifier(
    df["description"].astype(str),
    df["priority"].astype(str),
    "Priority"
)

# Category model
models["category"] = train_classifier(
    category_df["description"].astype(str),
    category_df["category"].astype(str),
    "Category"
)

# Preserve training-data provenance. This pack currently contains synthetic
# examples only; do not present them as original/live student submissions.
source_counts = (
    df["source"].fillna("unspecified").astype(str).value_counts().to_dict()
    if "source" in df.columns else {"unspecified": int(len(df))}
)
models["training_metadata"] = {
    "dataset_rows": int(len(df)),
    "source_counts": {str(k): int(v) for k, v in source_counts.items()},
    "original_rows": int(source_counts.get("original", 0)),
    "synthetic_rows": int(source_counts.get("synthetic", 0)),
    "warning": "Training dataset provenance is retained; synthetic examples are not live grievances."
}

models["category_labels"] = [
    "Electrical",
    "Maintenance",
    "IT / Network",
    "Sanitation",
    "Library",
    "Other"
]

# Save all models
MODEL_PATH = MODEL_DIR / "campuscare_models.joblib"
joblib.dump(models, MODEL_PATH)

print("\nAll models trained successfully.")
print(f"Saved model to: {MODEL_PATH}")
print("\nCategory training distribution:")
print(category_df["category"].value_counts())