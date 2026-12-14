# CampusCare â€“ AI-Powered Campus Grievance Management System

CampusCare is a web-based campus grievance management system designed to simplify and improve the process of submitting, tracking, managing, and resolving student complaints. It integrates Artificial Intelligence to provide intelligent grievance classification, priority prediction, and duplicate complaint detection.

The system provides separate interfaces for students, administrators, and department staff, helping educational institutions manage campus-related issues more efficiently and transparently.

## ðŸš€ Key Features

### 1. Student Portal

- Secure student authentication and login.
- Submit campus grievances through an online form.
- Receive AI-powered category and department suggestions.
- View and track submitted grievances.
- Check grievance status and administrative responses.

### 2. AI-Powered Grievance Analysis

- Automatic grievance department prediction.
- AI-based category classification.
- Priority prediction (High, Medium, Low).
- Confidence scores for AI predictions.
- Live AI suggestions while students write grievance descriptions.

### 3. Duplicate Grievance Detection

- Identifies potentially similar complaints.
- Uses TF-IDF vectorization and cosine similarity.
- Compares new complaints against existing database grievances.
- Displays matching grievance descriptions and similarity scores.

### 4. Admin Dashboard

- View and manage submitted grievances.
- Monitor grievance statistics.
- Access AI-powered insights.
- Review AI predictions.
- Verify AI-suggested categories and possible duplicate matches.
- Monitor pending and verified grievances.

### 5. Department Management

- Department-wise grievance management.
- View assigned complaints.
- Track grievance progress.
- Update complaint status and responses.

### 6. Dataset Analytics

- View grievance dataset statistics.
- Monitor category and department distributions.
- Distinguish between original, synthetic training, and live grievance data.
- Maintain data provenance for AI analysis.

## ðŸ§  AI Integration

CampusCare integrates a Python-based Machine Learning service with the Node.js backend.

The AI service performs:

- Department classification.
- Category prediction.
- Priority prediction.
- Prediction confidence calculation.
- Duplicate grievance detection using TF-IDF and cosine similarity.

The trained machine learning models are stored in the `ai_service/models/` directory.

The Flask API provides prediction services to the main application through HTTP requests.

## ðŸ› ï¸ Technologies Used

| **Category** | **Technologies** |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| AI / Machine Learning | Python, Scikit-learn |
| AI API | Flask |
| Data Processing | Pandas, NumPy |
| NLP | TF-IDF, Cosine Similarity |
| API Communication | REST API |
| Version Control | Git, GitHub |

## ðŸ“ Project Structure

```text
campuscare/
â”‚
â”œâ”€â”€ ai_service/
â”‚   â”œâ”€â”€ models/
â”‚   â”‚   â””â”€â”€ campuscare_models.joblib
â”‚   â”œâ”€â”€ app.py
â”‚   â”œâ”€â”€ train_model.py
â”‚   â”œâ”€â”€ requirements.txt
â”‚   â”œâ”€â”€ campuscare_grievances_dataset.csv
â”‚   â””â”€â”€ README.md
â”‚
â”œâ”€â”€ backend/
â”‚   â”œâ”€â”€ config/
â”‚   â”œâ”€â”€ controllers/
â”‚   â”œâ”€â”€ database/
â”‚   â”‚   â””â”€â”€ migrations/
â”‚   â”œâ”€â”€ middleware/
â”‚   â”œâ”€â”€ routes/
â”‚   â”œâ”€â”€ seed.js
â”‚   â”œâ”€â”€ seed_ai_demo.js
â”‚   â”œâ”€â”€ server.js
â”‚   â””â”€â”€ package.json
â”‚
â”œâ”€â”€ public/
â”‚
â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ assets/
â”‚   â”œâ”€â”€ components/
â”‚   â”œâ”€â”€ context/
â”‚   â”œâ”€â”€ pages/
â”‚   â”œâ”€â”€ App.jsx
â”‚   â””â”€â”€ main.jsx
â”‚
â”œâ”€â”€ .gitignore
â”œâ”€â”€ package.json
â”œâ”€â”€ vite.config.js
â””â”€â”€ README.md
```

## âš™ï¸ Installation and Setup

### Prerequisites

Install the following before running the project:

- Node.js and npm
- Python 3.x
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/ri-ya24/campuscare.git
cd campuscare
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

Configure the backend environment variables using the provided `.env.example` file. Add your local PostgreSQL connection details and other required configuration values.

### 4. Configure PostgreSQL

Create a PostgreSQL database named:

```sql
CREATE DATABASE campuscare_db;
```

Configure your database connection in the backend environment file.

Run the required database schema and AI migration files using PostgreSQL.

### 5. Setup Python AI Service

Open another terminal:

```bash
cd ai_service
python -m venv .venv
```

Activate the virtual environment.

**Windows:**

```bash
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the AI service:

```bash
python app.py
```

The AI service runs at:

```text
http://127.0.0.1:8000
```

### 6. Run the Backend

Open another terminal:

```bash
cd backend
npm start
```

The backend runs at:

```text
http://localhost:5000
```

### 7. Run the Frontend

Open another terminal from the project root:

```bash
npm run dev
```

Open the local development URL displayed by Vite, usually:

```text
http://localhost:5173
```

## ðŸ”„ System Workflow

1. A student logs into the CampusCare application.
2. The student enters a grievance description.
3. The frontend sends the description to the backend.
4. The backend communicates with the Python AI service.
5. The AI service predicts the grievance category, department, and priority.
6. The duplicate detection module compares the complaint with existing grievances.
7. The grievance and relevant AI results are stored in PostgreSQL.
8. Administrators review, manage, and verify AI-generated suggestions.
9. Department staff handle assigned grievances and update their progress.

## ðŸ“Š Dataset and Data Provenance

CampusCare maintains separate data sources for model training, testing, and actual application usage.

- **Training Dataset:** Used for training and developing the machine learning models.
- **Synthetic Demo Data:** Sample complaints used to demonstrate and test system functionality.
- **Live Grievance Data:** Complaints submitted through the actual student application.

Synthetic demo records are maintained separately from live student grievances to avoid mixing test data with actual application records.

## ðŸ” Security and Configuration

- Environment variables are used for sensitive configuration.
- Database credentials are not included in the repository.
- Authentication and protected routes help restrict access.
- Administrative verification supports human review of AI suggestions.

## ðŸŽ¯ Project Objectives

- Digitize the campus grievance submission process.
- Reduce manual grievance classification.
- Improve complaint prioritization.
- Identify potentially duplicate complaints.
- Provide transparent grievance tracking.
- Help administrators make informed decisions using AI insights.

## ðŸ”® Future Scope

- Email and notification integration.
- Advanced multilingual grievance processing.
- Improved NLP-based semantic similarity detection.
- Real-time grievance status notifications.
- Advanced reporting and analytics.
- Deployment on cloud infrastructure.

## ðŸ‘©â€ðŸ’» Development Team

| **Member** | **Role** |
|---|---|
| **Saumya Singh** | Backend Developer |
| **Riya Singh** | Database & AI Developer |
| **Khushi** | Frontend Developer |
| **Neha** | Testing & Documentation |

### Project Guide
**Guide:** Er. Namita Srivastava
**Department:** Department of Computer Applications
**Institution:** Faculty of Engineering and Technology, University of Lucknow, Lucknow
**Academic Session:** 2026â€“27
---
## ðŸ“œ License
This project is developed for academic purposes at the University of Lucknow. All rights reserved by the project team unless stated otherwise.
