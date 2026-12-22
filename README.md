# PhishGuard 🛡️
### AI-Based Phishing URL & Email Detection System

PhishGuard is an AI-powered security application that helps detect potentially harmful URLs and phishing emails.

It analyzes URLs and email content using Machine Learning techniques and provides a risk score with useful security information.

## Features

- **URL Detection:** Analyzes URLs to identify potential phishing threats.
- **Email Detection:** Checks email content for suspicious patterns.
- **AI & Machine Learning:** Uses trained ML models for threat detection.
- **Risk Score:** Provides a risk score to help understand the level of threat.
- **User Authentication:** Supports secure user registration and login.
- **Scan History:** Allows users to view their previous scans.
- **Admin Dashboard:** Provides administrative features and system information.
- **Feedback System:** Allows users to submit feedback.

## Technologies Used

**Frontend**
- React.js
- Vite
- Tailwind CSS
- Recharts

**Backend**
- Python
- FastAPI
- SQLAlchemy
- Pydantic

**Machine Learning**
- Scikit-learn
- Random Forest
- TF-IDF
- Logistic Regression

**Database**
- SQLite

## Project Structure

```text
PhishGuard/
│
├── backend/       # Backend API
├── frontend/      # React frontend
├── ml/            # Machine Learning code
├── models/        # Trained ML models
├── datasets/      # Training datasets
├── tests/         # Project tests
├── docs/          # Documentation
│
├── .env.example   # Environment configuration example
├── .gitignore
└── README.md
```

## Installation & Setup

### 1. Requirements

Make sure you have installed:

- Python 3.11 or above
- Node.js and npm
- Git

### 2. Clone the Repository

```bash
git clone https://github.com/Alveeza-Ilyas/PhishGuard.git
cd PhishGuard
```

### 3. Backend Setup

Create and activate a virtual environment:

```bash
python -m venv .venv
```

Windows:

```bash
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r backend/requirements.txt
```

Create your environment file:

```bash
copy .env.example .env
```

Update the required settings in `.env`, including your secret key and admin credentials.

Train the Machine Learning models:

```bash
python -m ml.train_url
python -m ml.train_email
```

Start the backend server:

```bash
python -m uvicorn backend.app.main:app --reload --port 8000
```

Backend API documentation:

http://127.0.0.1:8000/docs

### 4. Frontend Setup

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the application:

http://localhost:5173

## Testing

To run backend tests:

```bash
python -m pytest -q
```

To run frontend tests:

```bash
cd frontend
npm test
```

## Security

PhishGuard includes security features such as:

- Password hashing
- JWT-based authentication
- Role-based access control
- Input validation
- API rate limiting
- Protection against unauthorized scan access

**Note:** The Machine Learning models use synthetic training data. Their performance should not be considered proof of real-world phishing detection accuracy.

## Project Purpose

The main purpose of PhishGuard is to demonstrate how Artificial Intelligence and Machine Learning can be used to identify potential phishing threats and improve cybersecurity awareness.

## Developed With

React • Python • FastAPI • Machine Learning • SQLite

---

**Disclaimer:** PhishGuard is an educational project. Its predictions should not be treated as a guarantee that a URL or email is safe.
