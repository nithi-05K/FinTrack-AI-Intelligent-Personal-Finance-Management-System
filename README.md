<div align="center">

# FinTrack AI – Intelligent Personal Finance Management System

**Track Your Finances. Manage Your Budgets. Make Smarter Financial Decisions with AI.**

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-AI_Advisor-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![Vercel](https://img.shields.io/badge/Frontend-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://fintrack-ai-nithitha.vercel.app)
[![Render](https://img.shields.io/badge/Backend-Render-46E3B7?style=for-the-badge&logo=render&logoColor=black)](https://smart-expense-tracker-api-4yqz.onrender.com)

**[Launch Live Application](https://fintrack-ai-nithitha.vercel.app)** &nbsp;|&nbsp; **[Backend API](https://smart-expense-tracker-api-4yqz.onrender.com)** &nbsp;|&nbsp; **[GitHub Repository](https://github.com/nithi-05K/FinTrack-AI-Intelligent-Personal-Finance-Management-System)**

</div>

---

## Live Application and Deployment Links

| Resource                   | URL                                                                                     | Platform |
| :------------------------- | :-------------------------------------------------------------------------------------- | :------- |
| **Live Web Application**   | https://fintrack-ai-nithitha.vercel.app                                                 | Vercel   |
| **Backend REST API**       | https://smart-expense-tracker-api-4yqz.onrender.com                                     | Render   |
| **Source Code Repository** | https://github.com/nithi-05K/FinTrack-AI-Intelligent-Personal-Finance-Management-System | GitHub   |

---

## Project Overview

**FinTrack AI – Intelligent Personal Finance Management System** is a full-stack MERN application built to help individuals track income and expenses, organize monthly budgets, monitor savings goals, analyze financial trends, and receive personalized spending insights.

The application combines a responsive React and Tailwind CSS interface with a Node.js and Express REST API backed by MongoDB Atlas. Security is enforced through bcrypt password hashing, JWT authentication stored in `HttpOnly` cookies, user-scoped database queries, and CSRF/origin validation. In addition to core financial tracking and reporting, FinTrack AI integrates the **Google Gemini API** on the backend to power a dedicated **Personal Spending Advisor** grounded strictly in each authenticated user's real financial records.

---

## Key Features

### 1. User Authentication and Security

- User registration and login with validation.
- Password hashing using `bcryptjs`.
- JWT authentication delivered exclusively via `HttpOnly` cookies.
- Protected backend routes with strict `userId` data isolation across all collections.
- CSRF protection using `Origin`/`Referer` allowlist checks and `X-Requested-With` header verification.

### 2. Transaction Management

- Add, view, update, and delete income and expense transactions.
- Category-wise organization across predefined expense and income categories.
- Searchable, filterable, and sortable transaction history with payment method tracking.

### 3. Budget Management

- User-defined overall monthly spending budget.
- User-defined category-wise monthly budgets.
- Edit and remove existing budgets.
- Real-time budget utilization monitoring with warning and over-budget indicators.

### Deployment

- Vercel
- Render

- Create custom savings goals with target amounts and optional target dates.
- Edit and delete goals.
- Record contributions toward active goals with contribution history.
- Track saved amounts, remaining balances, and completion percentages (tracked separately from ordinary expenses).

### 5. AI-Powered Personal Spending Advisor

- Powered by the **Google Gemini API** through a secure backend endpoint.
- Analyzes each authenticated user's actual MongoDB transactions, monthly budgets, and savings goal progress.
- Delivers concise, grounded insights covering a top spending alert, budget status, and a practical personalized recommendation inside a slide-out panel.
- _Note: The Personal Spending Advisor is the sole AI feature in FinTrack AI._

### 6. Financial Analytics

- Month-wise financial metrics showing monthly income, expenses, net cash flow, and savings contributions.
- Current month vs. previous month comparisons with exact percentage deltas.
- Six-month expense trend and Income vs. Expense comparison charts.
- Category-wise expense breakdown with interactive visualizations.

### 7. Monthly Reports

- Month-wise financial statement summaries.
- Category-wise income, expense, and net-impact tables.
- Savings goal progress summaries.
- One-click report exports in **CSV** and **PDF** formats.

---

## Application Screenshots

### 1. Login Page

Secure authentication screen supporting user sign-in and account creation.

![Login Page](screenshots/login.png)

### 2. Dashboard Overview

Centralized overview of total balance, income, expenses, net savings, category distribution, and recent transactions.

![Dashboard Overview](screenshots/dashboard.png)

### 3. Transaction Management

Complete transaction ledger with search, type/category filters, sorting, and add/edit/delete actions.

![Transaction Management](screenshots/transactions.png)

### 4. Budget Management

Monthly overall and category-wise budget tracking against real expense records.

![Budget Management](screenshots/budgets.png)

### 5. Savings Goals

Goal progress cards with target amounts, saved totals, and contribution tracking.

![Savings Goals](screenshots/savings.png)

### 6. AI Personal Spending Advisor

Slide-out AI advisor panel summarizing the user's top financial concern, budget remaining, savings progress, and a personalized tip.

![AI Personal Spending Advisor](screenshots/ai-advisor.png)

### 7. Financial Analytics

Month-over-month comparison cards, six-month expense trends, income vs. expense bars, and category breakdown charts.

![Financial Analytics](screenshots/analytics.png)

### 8. Monthly Reports

Monthly financial statement view with category tables, savings summaries, and CSV/PDF export buttons.

![Monthly Reports](screenshots/reports.png)

---

## System Architecture

```text
+------+     HTTPS      +------------------------+     REST API (JSON)     +-----------------------------+
| User | -------------> | React Frontend (Vercel)| ----------------------> | Node.js / Express (Render)  |
+------+                +------------------------+                         +--------------+--------------+
                                                                                          |
                                                                      +-------------------+-------------------+
                                                                      |                                       |
                                                                      v                                       v
                                                            +-------------------+                   +-------------------+
                                                            |   MongoDB Atlas   |                   | Google Gemini API |
                                                            | (User-Scoped Data)|                   |  (AI Advisor)     |
                                                            +-------------------+                   +-------------------+
```

### Application Workflow

1. The user signs in through the React frontend (`Vercel`), receiving an `HttpOnly` JWT session cookie from the Express backend (`Render`).
2. Authenticated requests include credentials and CSRF security headers when calling backend REST endpoints.
3. Express middleware (`protect` and `csrfProtection`) verifies the user's identity and enforces tenant isolation using `req.user._id`.
4. Transactions, budgets, and savings goals are persisted in and queried from **MongoDB Atlas** via Mongoose.
5. The analytics engine computes month-wise totals, trends, and report statements for the Analytics and Reports views.
6. When the user requests AI advice, the backend aggregates an anonymized summary of their MongoDB records and sends it to the **Google Gemini API**, returning validated insights to the Advisor panel.

---

## Technology Stack

| Layer                         | Technologies                                                          |
| :---------------------------- | :-------------------------------------------------------------------- |
| **Frontend**                  | React 19, JavaScript, Create React App                                |
| **Styling & Icons**           | Tailwind CSS 3, React Icons                                           |
| **HTTP Client**               | Axios (with credentials & CSRF headers)                               |
| **Report Exports**            | jsPDF, jsPDF-AutoTable, Browser CSV Export                            |
| **Backend**                   | Node.js, Express 5                                                    |
| **Database & ODM**            | MongoDB Atlas, Mongoose 9                                             |
| **Authentication & Security** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, `cors` |
| **AI Integration**            | Google Gemini Developer API                                           |
| **Deployment**                | Vercel (Frontend), Render (Backend)                                   |

---

## Installation and Setup

### Prerequisites

- **Node.js** (v18 or higher recommended) and **npm**
- **MongoDB Atlas** cluster (or MongoDB connection URI)
- **Google Gemini API key** (from Google AI Studio)

### 1. Clone the Repository

```bash
git clone https://github.com/nithi-05K/FinTrack-AI-Intelligent-Personal-Finance-Management-System.git
cd FinTrack-AI-Intelligent-Personal-Finance-Management-System
```

### 2. Backend Setup

Install backend dependencies from the project root:

```bash
npm install
```

Create a `.env` file in the backend root directory using placeholder values (never commit `.env`):

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_strong_jwt_secret
GEMINI_API_KEY=your_google_gemini_api_key
AI_MODEL=gemini-3.8-flash
FRONTEND_URL=http://localhost:3000
```

Start the backend server:

```bash
npm start
```

Or run with auto-reload during development:

```bash
npm run dev
```

The backend API will run locally at `http://localhost:5000`.

### 3. Frontend Setup

Open a second terminal, navigate to `smart-expense-tracker-frontend`, and install dependencies:

```bash
cd smart-expense-tracker-frontend
npm install
```

Optionally create `smart-expense-tracker-frontend/.env` to point to a custom API URL (in local development on `localhost`, it automatically defaults to `http://localhost:5000/api`):

```env
REACT_APP_API_URL=http://localhost:5000/api
```

Start the frontend development server:

```bash
npm start
```

The frontend application will open at `http://localhost:3000`.

---

## Environment Variables

### Backend (`.env`)

| Variable              | Required         | Description                                              | Example Placeholder                              |
| :-------------------- | :--------------- | :------------------------------------------------------- | :----------------------------------------------- |
| `PORT`                | No               | Express server port (defaults to `5000`)                 | `5000`                                           |
| `MONGO_URI`           | Yes              | MongoDB Atlas connection string                          | `mongodb+srv://<user>:<password>@<cluster>/<db>` |
| `JWT_SECRET`          | Yes              | Secret key used to sign JWT auth cookies                 | `replace_with_long_random_secret`                |
| `GEMINI_API_KEY`      | For AI Advisor   | Google Gemini Developer API key                          | `your_gemini_api_key`                            |
| `AI_MODEL`            | No               | Gemini model identifier (defaults to `gemini-3.8-flash`) | `gemini-3.8-flash`                               |
| `FRONTEND_URL`        | In Production    | Deployed frontend origin for CORS & CSRF checks          | `https://fintrack-ai-nithitha.vercel.app`        |
| `MONGODB_DNS_SERVERS` | Optional (Local) | Comma-separated DNS servers for local SRV lookup issues  | `1.1.1.1,1.0.0.1`                                |

### Frontend (`smart-expense-tracker-frontend/.env`)

| Variable            | Required | Description                                                                                                    | Example Placeholder                                       |
| :------------------ | :------- | :------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------- |
| `REACT_APP_API_URL` | Optional | Deployed backend API base URL (falls back to `http://localhost:5000/api` locally or `/api` via Vercel rewrite) | `https://smart-expense-tracker-api-4yqz.onrender.com/api` |

---

## Deployment Architecture

| Component      | Platform                                                       | Role                                                                                                              |
| :------------- | :------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------- |
| **Frontend**   | Vercel (`https://fintrack-ai-nithitha.vercel.app`)             | Serves the React production build and routes `/api` requests cleanly via `vercel.json` / `REACT_APP_API_URL`.     |
| **Backend**    | Render (`https://smart-expense-tracker-api-4yqz.onrender.com`) | Hosts the Express REST API, JWT cookie authentication, CSRF protection, analytics aggregations, and Gemini proxy. |
| **Database**   | MongoDB Atlas                                                  | Cloud-hosted database storing user accounts, transactions, monthly budgets, and savings goals.                    |
| **AI Service** | Google Gemini Developer API                                    | Generates personalized spending advice from anonymized server-side financial summaries.                           |

---

## Future Enhancements

- Multi-currency support with automatic exchange-rate conversion.
- Automated recurring transaction scheduling (subscriptions, rent, salary).
- Email or in-app notifications when budgets cross configurable thresholds.
- Multi-month custom date-range comparisons in Analytics and Reports.

---

## Limitations

- The AI Personal Spending Advisor depends on Google Gemini API availability and free-tier rate/quota limits.
- AI-generated insights are informational budgeting aids only and do not constitute certified financial advice.
- Financial figures are formatted in Indian Rupees (`INR`) by default.
- An active internet connection is required to reach MongoDB Atlas and the Gemini API.

---

## Author Information

**Nithitha K**  
GitHub: [@nithi-05K](https://github.com/nithi-05K)  
Repository: [FinTrack-AI-Intelligent-Personal-Finance-Management-System](https://github.com/nithi-05K/FinTrack-AI-Intelligent-Personal-Finance-Management-System)
