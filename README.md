<div align="center">

# 💰 FinTrack AI – Intelligent Personal Finance Management System

### Track Your Finances. Manage Your Budgets. Make Smarter Financial Decisions with AI.

A full-stack personal finance management web application built with React, Node.js, Express, MongoDB Atlas, and Google Gemini API to help users securely track income and expenses, manage monthly budgets, monitor savings goals, analyze financial trends, and receive personalized AI-powered spending insights.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?style=flat-square&logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google_Gemini-API-4285F4?style=flat-square&logo=google&logoColor=white)

🚀 **[Live Application](https://fintrack-ai-nithitha.vercel.app)** &nbsp;|&nbsp; ⚡ **[Backend API](https://smart-expense-tracker-api-4yqz.onrender.com)** &nbsp;|&nbsp; 📂 **[GitHub Repository](https://github.com/nithi-05K/FinTrack-AI-Intelligent-Personal-Finance-Management-System)**

</div>

---

## 🌐 Live Application

- **Frontend (Vercel):** [https://fintrack-ai-nithitha.vercel.app](https://fintrack-ai-nithitha.vercel.app)
- **Backend API (Render):** [https://smart-expense-tracker-api-4yqz.onrender.com](https://smart-expense-tracker-api-4yqz.onrender.com)
- **GitHub Repository:** [https://github.com/nithi-05K/FinTrack-AI-Intelligent-Personal-Finance-Management-System](https://github.com/nithi-05K/FinTrack-AI-Intelligent-Personal-Finance-Management-System)

---

## 📌 Project Overview

**FinTrack AI** is a secure, multi-user personal finance management platform designed to replace fragmented spreadsheets with a unified, real-time financial workspace. Every user's ledger is isolated at the database level using authenticated ownership checks and HttpOnly cookie-based JWT sessions.

Beyond tracking daily income and expenses, FinTrack AI enables users to define custom overall and category-wise monthly budgets, manage savings goals with contribution history, explore six-month financial analytics, export monthly CSV and PDF reports, and consult an **AI-Powered Personal Spending Advisor** backed by their actual MongoDB records.

---

## ✨ Key Features

### 1. User Authentication and Security
- Secure user registration and login with `bcryptjs` password hashing.
- JWT authentication stored in `HttpOnly` cookies for session persistence.
- Strict user-specific data isolation (`req.user._id`) across all API endpoints to prevent IDOR access.
- CSRF header validation (`X-Requested-With: XMLHttpRequest`), strict CORS origin checks, and `Cache-Control: no-store` on sensitive routes.

### 2. Transaction Management
- Add, view, edit, and delete income and expense transactions.
- Categorize transactions with dates, payment methods, and descriptions.
- Search, filter, and sort transaction history, plus export transactions to CSV.

### 3. Budget Management
- Create user-defined overall monthly spending limits and category-wise monthly budgets.
- Edit or remove budgets at any time and switch across current and previous months.
- Automatically calculate actual spending, remaining budget, and utilization percentage from real MongoDB expense records.
- Visual progress bars and threshold warnings for approaching (`80%`), fully used (`100%`), and exceeded (`>100%`) budgets.

### 4. Savings Goals
- Create custom savings goals with target amounts and optional target dates.
- Record savings contributions separately from ordinary expenses and view full contribution history.
- Track current saved amount, remaining target, completion percentage, and active vs. completed goal status.
- Edit or delete goals safely with MongoDB-backed balance updates.

### 5. AI-Powered Personal Spending Advisor
- Powered by the **Google Gemini API** through a dedicated backend endpoint (`POST /api/advisor/analyze`).
- Analyzes each authenticated user's actual transactions, monthly budgets, and savings goals for a selected month.
- Generates personalized financial explanations, spending alerts, budget status insights, and practical saving recommendations without exposing API keys or personal identifiers.
- *Note: The Personal Spending Advisor is the sole AI feature in FinTrack AI.*

### 6. Financial Analytics
- View monthly total income, expenses, net cash flow, and savings rate.
- Compare current-month spending against the previous month.
- Visualize six-month expense trends, income vs. expense comparisons, and category-wise spending breakdowns.

### 7. Monthly Reports
- Generate structured monthly financial summaries, category-wise expense statements, and savings goal progress tables.
- Export complete monthly reports directly as **CSV** or **PDF** files.

---

## 🖥️ Application Demonstration

### 1. Login Page
Secure authentication screen using HttpOnly cookie-based JWT sessions and CSRF-protected requests.

<p align="center">
  <img src="screenshots/login.png" alt="FinTrack AI Login Page" width="950" />
</p>

<p align="center"><em>FinTrack AI login interface for authenticated multi-user access</em></p>

---

### 2. Dashboard Overview
Central financial overview displaying total balance, income, expenses, net savings, category breakdown, and cash flow comparison.

<p align="center">
  <img src="screenshots/dashboard.png" alt="FinTrack AI Dashboard" width="950" />
</p>

<p align="center"><em>Real-time financial dashboard summarizing income, expenses, and net savings</em></p>

---

### 3. Transactions Management
Interactive transaction ledger supporting income/expense creation, editing, deletion, search, filtering, sorting, and CSV export.

<p align="center">
  <img src="screenshots/transactions.png" alt="FinTrack AI Transactions Page" width="950" />
</p>

<p align="center"><em>Complete transaction history with category, date, and payment method controls</em></p>

---

### 4. Monthly Budgets
User-defined overall and category-wise monthly budget tracking with real-time utilization bars and spending threshold alerts.

<p align="center">
  <img src="screenshots/budgets.png" alt="FinTrack AI Budgets Page" width="950" />
</p>

<p align="center"><em>Overall and category-wise monthly budget progress calculated from MongoDB transactions</em></p>

---

### 5. Savings Goals
Goal tracking workspace showing active and completed savings targets, contribution forms, and persisted contribution history.

<p align="center">
  <img src="screenshots/savings.png" alt="FinTrack AI Savings Goals Page" width="950" />
</p>

<p align="center"><em>Savings goals dashboard with target progress bars and contribution tracking</em></p>

---

### 6. AI-Powered Personal Spending Advisor
Slide-out AI advisor panel summarizing monthly cash flow, spending alerts, budget status, and personalized Gemini-generated financial tips.

<p align="center">
  <img src="screenshots/ai-advisor.png" alt="FinTrack AI Personal Spending Advisor" width="950" />
</p>

<p align="center"><em>AI-Powered Personal Spending Advisor panel analyzing real user financial data</em></p>

---

### 7. Financial Analytics
Dedicated analytics view presenting month-over-month comparisons, six-month expense trends, and category-wise spending visualizations.

<p align="center">
  <img src="screenshots/analytics.png" alt="FinTrack AI Financial Analytics" width="950" />
</p>

<p align="center"><em>Interactive analytics charts for income vs. expense trends and category spending</em></p>

---

### 8. Monthly Reports
Comprehensive monthly financial statement with category breakdowns, savings summaries, and one-click CSV and PDF export.

<p align="center">
  <img src="screenshots/reports.png" alt="FinTrack AI Monthly Reports" width="950" />
</p>

<p align="center"><em>Monthly financial report view with CSV and PDF export options</em></p>

---

## 🏗️ System Architecture

```text
+-------------------+        HTTPS / REST API         +---------------------------------+
|                   |  ---------------------------->  |                                 |
|   User Browser    |     (JWT HttpOnly Cookie +      |    React Frontend (Vercel)      |
|                   |      CSRF Header Validation)    |  Tailwind CSS • Axios • jsPDF   |
+-------------------+  <----------------------------  +---------------------------------+
                                                                       |
                                                                       | REST API (JSON)
                                                                       v
+-------------------+       Aggregated Summary        +---------------------------------+
|                   |  <----------------------------  |                                 |
| Google Gemini API |                                 |  Node.js / Express Backend      |
| (Spending Advisor)|  ---------------------------->  |          (Render)               |
+-------------------+       Structured AI Advice      +---------------------------------+
                                                                       |
                                                                       | Mongoose ODM
                                                                       v
                                                      +---------------------------------+
                                                      |         MongoDB Atlas           |
                                                      |  Users • Expenses • Budgets     |
                                                      |         SavingsGoals            |
                                                      +---------------------------------+
```

---

## 🔄 Application Workflow

1. **Authentication:** A user registers or signs in; the backend hashes/verifies credentials with `bcryptjs` and sets a signed JWT in an `HttpOnly` cookie.
2. **Data Entry:** The user records income, expenses, monthly budgets, and savings goals/contributions through the React frontend.
3. **Persistence & Isolation:** Express routes validate CSRF headers, authenticate the JWT cookie, and persist records in MongoDB Atlas scoped strictly to `req.user._id`.
4. **Aggregation & Analytics:** Backend controllers aggregate monthly expenses, budget utilization, savings progress, and six-month trends directly from MongoDB.
5. **AI Spending Advice:** When requested, the backend computes a minimized financial summary (excluding personal identifiers) and sends it to the Google Gemini API to return structured advice.
6. **Reporting:** Users review visual analytics or export formatted monthly statements to CSV or PDF.

---

## 🛠️ Technologies Used

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, JavaScript, Tailwind CSS, Axios, React Icons, jsPDF, jsPDF-AutoTable |
| **Backend** | Node.js, Express 5, Mongoose 9, JSON Web Token (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, `cors`, `dotenv` |
| **Database** | MongoDB Atlas |
| **AI Integration** | Google Gemini Developer API |
| **Deployment** | Vercel (Frontend), Render (Backend) |

---

## 🚀 Local Setup

### Prerequisites
- **Node.js** (v18 or higher recommended)
- **npm**
- **MongoDB Atlas** account and connection string
- **Google Gemini API key** (for the AI Personal Spending Advisor)

### 1. Clone the Repository
```bash
git clone https://github.com/nithi-05K/FinTrack-AI-Intelligent-Personal-Finance-Management-System.git
cd smart-expense-tracker-backend
```

### 2. Backend Setup
Install backend dependencies in the project root:
```bash
npm install
```
Create a `.env` file in the project root using the variables listed in the [Environment Variables](#-environment-variables) section, then start the backend server:
```bash
npm start
```
For local development with auto-reload:
```bash
npm run dev
```

### 3. Frontend Setup
Open a new terminal, navigate to the frontend directory, and install dependencies:
```bash
cd smart-expense-tracker-frontend
npm install
```
Start the React development server:
```bash
npm start
```
To create a production build:
```bash
npm run build
```

---

## 🔐 Environment Variables

Create a `.env` file in the backend root directory (never commit `.env` files to GitHub):

| Variable | Description | Example / Placeholder |
| :--- | :--- | :--- |
| `PORT` | Port for the Express server | `5000` |
| `MONGO_URI` | MongoDB Atlas connection string | `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<dbname>` |
| `JWT_SECRET` | Secret key used to sign JWT tokens | `<your_jwt_secret_key>` |
| `GEMINI_API_KEY` | Google Gemini Developer API key | `<your_gemini_api_key>` |
| `AI_MODEL` | Gemini model identifier used by the advisor controller | `<gemini_model_name>` |
| `FRONTEND_URL` | Allowed frontend origin for CORS validation | `http://localhost:3000` |
| `MONGODB_DNS_SERVERS` | Optional comma-separated DNS servers for local SRV resolution | `1.1.1.1,1.0.0.1` |

For the frontend (`smart-expense-tracker-frontend/.env`), optionally configure:

| Variable | Description | Example / Placeholder |
| :--- | :--- | :--- |
| `REACT_APP_API_URL` | Backend API base URL (defaults to `http://localhost:5000/api` locally) | `http://localhost:5000/api` |

---

## 🌍 Deployment

| Service | Platform | URL / Role |
| :--- | :--- | :--- |
| **Frontend** | Vercel | [https://fintrack-ai-nithitha.vercel.app](https://fintrack-ai-nithitha.vercel.app) |
| **Backend API** | Render | [https://smart-expense-tracker-api-4yqz.onrender.com](https://smart-expense-tracker-api-4yqz.onrender.com) |
| **Database** | MongoDB Atlas | Cloud-hosted NoSQL database storing users, expenses, budgets, and savings goals |
| **AI Service** | Google Gemini API | Generates personalized spending and savings insights via backend requests |

---

## 🔮 Future Enhancements

- Support for recurring bills and automated monthly transaction reminders.
- Multi-currency support and configurable currency formatting preferences.
- Custom date-range filtering across analytics and downloadable reports.
- Automated test suite coverage expansion for end-to-end user flows.

---

## ⚠️ Limitations

- The AI Personal Spending Advisor depends on Google Gemini API availability and free-tier rate/quota limits.
- Financial insights are informational only and do not constitute certified financial advice.
- Only one AI capability (Personal Spending Advisor) is included; automated receipt OCR, chatbots, and predictive forecasting are not part of the current release.

---

## 👩‍💻 Author Information

**Nithitha K**  
GitHub: [@nithi-05K](https://github.com/nithi-05K)  
Project Repository: [FinTrack AI – Intelligent Personal Finance Management System](https://github.com/nithi-05K/FinTrack-AI-Intelligent-Personal-Finance-Management-System)
