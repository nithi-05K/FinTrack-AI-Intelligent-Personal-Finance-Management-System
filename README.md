# 💰 FinTrack AI – Intelligent Personal Finance Management System

\<p align="center">
&#x20; \<strong>Track your finances. Manage your budgets. Make smarter financial decisions with AI.\</strong>
\</p>

\<p align="center">
&#x20; \<img src="[https://img.shields.io/badge/React-19-blue?logo=react](https://img.shields.io/badge/React-19-blue?logo=react)" />
&#x20; \<img src="[https://img.shields.io/badge/Node.js-Backend-green?logo=node.js](https://img.shields.io/badge/Node.js-Backend-green?logo=node.js)" />
&#x20; \<img src="[https://img.shields.io/badge/Express.js-Framework-lightgrey?logo=express](https://img.shields.io/badge/Express.js-Framework-lightgrey?logo=express)" />
&#x20; \<img src="[https://img.shields.io/badge/MongoDB-Database-green?logo=mongodb](https://img.shields.io/badge/MongoDB-Database-green?logo=mongodb)" />
&#x20; \<img src="[https://img.shields.io/badge/Tailwind_CSS-Styling-38B2AC?logo=tailwindcss](https://img.shields.io/badge/Tailwind_CSS-Styling-38B2AC?logo=tailwindcss)" />
&#x20; \<img src="[https://img.shields.io/badge/AI-Gemini-blue?logo=google](https://img.shields.io/badge/AI-Gemini-blue?logo=google)" />
\</p>

---

## 🌐 Live Demo

- **Frontend Application:** [FinTrack AI – Live](https://fintrack-ai-nithitha.vercel.app)
- **Backend API:** [Render Backend Service](https://smart-expense-tracker-api-4yqz.onrender.com)
- **GitHub Repository:** [View Source Code](https://github.com/nithi-05/FinTrack-AI-Intelligent-Personal-Finance-Management-System)

---

## 📌 Project Overview

FinTrack AI is an intelligent personal finance management system designed to help users track their income and expenses, manage monthly budgets, monitor savings goals, and understand their financial habits.

The application provides a centralized dashboard for managing personal finances. It also includes an AI-powered Personal Spending Advisor that analyzes the authenticated user's transaction history, budgets, and savings goals to provide personalized financial insights and recommendations.

The system combines full-stack web development, secure user authentication, financial analytics, and Generative AI to support smarter financial decision-making.

---

## ✨ Key Features

### 1. User Authentication and Security

- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication using HttpOnly cookies.
- Protected routes and user-specific data access.
- CSRF and origin validation for state-changing requests.

### 2. Transaction Management

- Add, view, update, and delete transactions.
- Record income and expenses.
- Organize transactions by category.
- View transaction history.

### 3. Budget Management

- Create an overall monthly spending budget.
- Set category-wise monthly budgets.
- Edit or remove existing budgets.
- Monitor spending against budget limits.

### 4. Savings Goals

- Create personal savings goals.
- Set target amounts and track progress.
- Record contributions toward savings goals.
- Monitor the remaining amount required to achieve each goal.

### 5. AI-Powered Personal Spending Advisor

- Analyzes the authenticated user's financial information.
- Considers actual transactions, budgets, and savings goals.
- Provides personalized spending explanations.
- Generates recommendations to improve spending and saving habits.
- Uses Google's Gemini API for AI-generated insights.

### 6. Financial Analytics

- View monthly income, expenses, and net cash flow.
- Compare financial performance with previous months.
- Visualize six-month expense trends.
- Analyze category-wise spending.
- Monitor savings contributions and budget performance.

### 7. Monthly Reports

- Generate monthly financial summaries.
- View category-wise transaction statements.
- Review savings goal progress.
- Export financial reports in CSV and PDF formats.

---

## 📸 Application Screenshots

### 1. Login Page

### 2. Registration Page

### 3. Dashboard

### 4. Transaction Management

### 5. Budget Management

### 6. Savings Goals

### 7. AI Personal Spending Advisor

### 8. Financial Analytics

### 9. Monthly Reports

---

## 🏗️ System Architecture

FinTrack AI follows a client-server architecture.

```text
             User
              |
              v
      React Frontend
       (Vercel)
              |
         REST APIs
              |
              v
      Node.js + Express
        (Render)
              |
       ----------------
       |              |
       v              v
   MongoDB Atlas   Gemini API
   (Database)     (AI Advisor)
```

### Application Workflow

1. Users register and log in to the application.
2. The frontend communicates with the backend through REST APIs.
3. The backend authenticates users and processes requests.
4. User-specific financial information is stored in MongoDB Atlas.
5. The analytics module processes financial records and generates insights.
6. The AI Spending Advisor uses relevant financial data to generate personalized recommendations.

---

## 🛠️ Technology Stack

| Category            | Technologies           |
| ------------------- | ---------------------- |
| Frontend            | React 19, JavaScript   |
| Styling             | Tailwind CSS           |
| UI Icons            | React Icons            |
| API Communication   | Axios                  |
| Backend             | Node.js, Express.js    |
| Database            | MongoDB Atlas          |
| ODM                 | Mongoose               |
| Authentication      | JWT, bcrypt            |
| AI Integration      | Google Gemini API      |
| Report Generation   | jsPDF, jsPDF-AutoTable |
| Version Control     | Git, GitHub            |
| Frontend Deployment | Vercel                 |
| Backend Deployment  | Render                 |

### 5. Start the Backend

```bash
npm run dev
```

The backend will run locally on:

```text
http://localhost:5000
```

### 6. Install Frontend Dependencies

Open another terminal:

```bash
cd smart-expense-tracker-frontend
npm install
```

### 7. Configure Frontend Environment

Create a `.env` file inside the frontend directory:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 8. Start the Frontend

```bash
npm start
```

The frontend will run locally on:

```text
http://localhost:3000
```

---

## 🚀 Deployment

The application is deployed using the following services:

| Component  | Platform          |
| ---------- | ----------------- |
| Frontend   | Vercel            |
| Backend    | Render            |
| Database   | MongoDB Atlas     |
| AI Service | Google Gemini API |

The frontend communicates with the deployed backend through the configured API URL. The backend uses environment variables for database connectivity, authentication, AI integration, and allowed frontend origins.

---

## ⚠️ Limitations

- AI-generated recommendations depend on the accuracy and availability of the financial data provided.
- AI-generated insights are informational and should not be treated as professional financial advice.
- The application requires an internet connection to access its deployed services.
- Availability of AI recommendations depends on the configured Gemini API and its usage limits.

---

## 👩‍💻 Author

**Nithitha K**

---

\<p align="center">
&#x20; \<strong>FinTrack AI – Track Better. Save Smarter. Spend Wisely.\</strong>
\</p>
