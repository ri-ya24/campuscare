# CampusCare – AI-Powered Campus Grievance Management System

## Project Overview

CampusCare is a web-based campus grievance management system designed to make the process of submitting, tracking, and managing student complaints easier and more organised.

The platform provides separate interfaces for students and administrators. Students can submit grievances and track their status, while administrators can manage complaints and monitor grievance-related activities.

The project also includes an AI service designed to support complaint categorisation, priority detection, and duplicate complaint identification.

## Project Links

- **Live Website:** https://campuscare-web-bq9a.onrender.com/
- **GitHub Repository:** https://github.com/ri-ya24/campuscare

## Key Features

### Student Module
- Student registration and login.
- Student dashboard.
- Grievance submission.
- Complaint tracking.
- View grievance status and updates.

### Admin Module
- Admin login and dashboard.
- View and manage submitted grievances.
- Complaint management.
- Monitor grievance information.

### AI Integration
- Complaint categorisation.
- Priority and severity detection.
- Duplicate complaint detection.
- AI service integration for grievance analysis.
- Dataset-based AI model support.

*Note: The AI dataset and related components are available in the project. The complete AI Insights dashboard analysis and visualisation functionality is still planned for further development.*

## Technology Stack

### Frontend
- React.js
- JavaScript
- HTML
- CSS
- Vite

### Backend
- Python
- Flask
- REST API

### Database
- PostgreSQL

### AI and Machine Learning
- Python
- Pandas
- NumPy
- Scikit-learn
- Natural Language Processing techniques

### Development and Deployment Tools
- Visual Studio Code
- Git and GitHub
- Render
- PostgreSQL

## Project Structure

The project is organised into separate frontend, backend, and AI service components.

```text
CampusCare/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── student/
│   │   │   └── admin/
│   │   └── config/
│   └── package.json
│
├── backend/
│   └── Backend application files
│
├── ai_service/
│   ├── app.py
│   ├── train_model.py
│   ├── requirements.txt
│   ├── campuscare_grievances_dataset.csv
│   └── models/
│
└── README.md
```

## Installation and Setup Guide

### Prerequisites

Install the following tools before setting up the project:

- Node.js and npm
- Python
- PostgreSQL
- Git
- Visual Studio Code

### Step 1: Clone the Repository

```bash
git clone https://github.com/ri-ya24/campuscare.git
```

Move into the project directory:

```bash
cd campuscare
```

### Step 2: Frontend Setup

Navigate to the frontend directory:

```bash
cd frontend
```

Install the required dependencies:

```bash
npm install
```

Configure the frontend environment variables according to the project's environment configuration.

Start the development server using the script defined in `package.json`.

### Step 3: Backend Setup

Navigate to the backend directory and create a Python virtual environment.

```bash
python -m venv venv
```

Activate the environment on Windows:

```bash
venv\Scripts\activate
```

Install the backend dependencies using its requirements file, if provided.

Configure the database connection and required environment variables before starting the backend application.

### Step 4: Database Setup

- Install and configure PostgreSQL.
- Create the required project database.
- Configure the database connection details.
- Ensure the backend can connect to PostgreSQL.

### Step 5: AI Service Setup

Navigate to the `ai_service` directory:

```bash
cd ai_service
```

Install the required Python libraries:

```bash
pip install -r requirements.txt
```

The AI service contains the dataset, model-training code, and API application required for AI-related functionality.

Configure the required environment variables and start the service using the project's application configuration.

## AI Features

CampusCare includes an AI integration component intended to make grievance management more efficient.

The planned AI capabilities include:

- **Complaint Categorisation:** Identifying the appropriate category for a submitted complaint.
- **Priority Detection:** Identifying the priority level of a grievance.
- **Duplicate Detection:** Identifying complaints that may describe similar issues.
- **AI Insights:** Analysing grievance data to generate useful administrative insights.

The AI dataset and supporting components are present in the project. However, the complete AI Insights analysis, data processing, and dashboard visualisation are not yet fully operational.

## Deployment

The project is deployed using Render.

The deployment is organised into separate services for the frontend, backend API, and AI service.

GitHub is used for source-code management and version control. Changes pushed to the repository can be used to update the deployed application through the configured deployment process.

## Phase II – Future Work

The following improvements are planned for the next phase of development:

### AI Insights Implementation
- Complete the working of the AI Insights dashboard.
- Connect the available grievance dataset with the analysis pipeline.
- Implement functional data processing and analysis.
- Display grievance statistics through charts and visualisations.
- Generate insights related to complaint categories, priority levels, and departments.
- Improve the use of AI-generated information for administrative decision-making.

### Other Improvements
- Testing and error correction.
- UI/UX improvement.
- Improvement of existing features.

## Team Members and Responsibilities

| Team Member | Work and Responsibilities |
|---|---|
| **Saumya Singh** | Project planning and coordination; Backend development |
| **Riya Singh** | PostgreSQL database management; Development of AI features; Complaint categorisation, priority and duplicate detection |
| **Khushi** | Frontend development; Student dashboard; Grievance submission and tracking |
| **Neha Rawat** | Admin dashboard; Complaint management; Website deployment and hosting |

## License
This project is developed for academic and educational purposes.
