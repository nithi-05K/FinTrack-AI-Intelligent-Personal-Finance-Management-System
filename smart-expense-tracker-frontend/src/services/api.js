import axios from "axios";

// Determine the deployment-aware root API URL
const getApiRoot = () => {
  if (process.env.REACT_APP_API_URL && process.env.REACT_APP_API_URL.trim()) {
    return process.env.REACT_APP_API_URL.trim().replace(/\/+$/, "");
  }
  // Localhost development default: Express backend on port 5000
  if (
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1")
  ) {
    return "http://localhost:5000/api";
  }
  // Production relative path (routed through Vercel rewrites proxy)
  return "/api";
};

export const API_ROOT = getApiRoot();

// Axios instance with credentials (cookies) and CSRF security header
const api = axios.create({
  baseURL: getApiRoot(),
  timeout: 15000,
  withCredentials: true, // Enables HttpOnly cookie transmission
  headers: {
    "Content-Type": "application/json",
    "X-Requested-With": "XMLHttpRequest", // Enforces CSRF validation
  },
});

// Dynamic base URL updater – ensures the latest API root is used for every request
api.interceptors.request.use((config) => {
  config.baseURL = getApiRoot();
  config.withCredentials = true;
  // Preserve any existing headers and enforce X-Requested-With
  config.headers = {
    ...(config.headers || {}),
    "X-Requested-With": "XMLHttpRequest",
  };
  return config;
});

// Authentication API Services
export const authApi = {
  register: async (userData) => {
    const response = await api.post("/users/register", userData);
    return response.data;
  },
  login: async (credentials) => {
    const response = await api.post("/users/login", credentials);
    return response.data;
  },
  logout: async () => {
    const response = await api.post("/users/logout");
    return response.data;
  },
  getMe: async () => {
    const response = await api.get("/users/me");
    return response.data;
  },
};

// Expense API Services (Protected: user‑scoped)
export const expenseApi = {
  getAll: async () => {
    const response = await api.get("/expenses");
    return response.data;
  },
  create: async (transactionData) => {
    const response = await api.post("/expenses/add", transactionData);
    return response.data;
  },
  update: async (id, transactionData) => {
    const response = await api.put(`/expenses/${id}`, transactionData);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/expenses/${id}`);
    return response.data;
  },
  getApiRoot,
};

// Budget API Services
export const budgetApi = {
  getAll: async () => {
    const response = await api.get("/budgets");
    return response.data;
  },
  create: async (budgetData) => {
    const response = await api.post("/budgets", budgetData);
    return response.data;
  },
  update: async (id, budgetData) => {
    const response = await api.put(`/budgets/${id}`, budgetData);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/budgets/${id}`);
    return response.data;
  },
};

// Savings Goal API Services
export const savingsGoalApi = {
  getAll: async () => {
    const response = await api.get("/savings-goals");
    return response.data;
  },
  create: async (goalData) => {
    const response = await api.post("/savings-goals", goalData);
    return response.data;
  },
  update: async (id, goalData) => {
    const response = await api.put(`/savings-goals/${id}`, goalData);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/savings-goals/${id}`);
    return response.data;
  },
  addContribution: async (id, contributionData) => {
    const response = await api.post(`/savings-goals/${id}/contributions`, contributionData);
    return response.data;
  },
};

// AI Personal Spending Advisor API Service
export const advisorApi = {
  analyze: async (payload = {}) => {
    const response = await api.post("/advisor/analyze", payload, {
      timeout: 45000,
    });
    return response.data;
  },
};

// Phase 7 Analytics & Reports API Service
export const analyticsApi = {
  getSummary: async (month) => {
    const response = await api.get("/analytics/summary", {
      params: month ? { month } : {},
    });
    return response.data;
  },
};

export default expenseApi;
