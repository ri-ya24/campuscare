# CampusCare AI Grievance Intelligence

This folder contains a small local ML service for CampusCare.

## What it does
- Predicts a suggested department from a grievance description.
- Predicts a priority label (Low / Medium / High).
- Returns model confidence values and an advisory note.

## Dataset
`campuscare_grievances_dataset.csv` contains 360 synthetic labelled examples across five CampusCare departments.
It is generated for this academic project demonstration. It is not a real institutional complaint dataset and should be described as synthetic in the report.

Columns: description, category, department, priority, source.

## Run on Windows PowerShell
From this folder:

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python train_model.py
python app.py
```

The API runs at `http://127.0.0.1:8000` (set `HOST`/`PORT` to change; production uses gunicorn, see `Dockerfile`).
- `GET /health`
- `GET /dataset-metadata`
- `POST /predict` with JSON body: `{"description":"Campus Wi-Fi is not working in the computer lab"}`

The model uses TF-IDF text features and Logistic Regression. Predictions are advisory, not final decisions.


## Dataset provenance
The `source` column distinguishes `original` examples from `synthetic` examples.
The supplied dataset currently contains 360 rows labelled `synthetic` and zero
rows labelled `original`. These generated examples are training data only and
must not be represented as actual student grievances. Live grievance records
are stored separately in PostgreSQL with `dataset_source='live'`.
