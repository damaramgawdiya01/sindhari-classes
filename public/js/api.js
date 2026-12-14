/* ============================================================
   SINDHARI CLASSES — API Client
   Talks to the Express + MySQL backend. Same-origin, so no
   base URL is needed when the backend serves this frontend.
   ============================================================ */

const API_BASE = ""; // same origin as the backend
const ADMIN_TOKEN_KEY = "sindhari_admin_token";

const ENTITY_MAP = {
  notes: "notes",
  books: "books",
  quizzes: "quizzes",
  mockTests: "mock-tests",
  pyq: "pyq",
  currentAffairs: "current-affairs",
  videos: "videos",
  articles: "articles",
  downloads: "downloads",
};

function getAdminToken() {
  return localStorage.getItem(ADMIN_TOKEN_KEY) || "";
}

async function apiGet(url) {
  const res = await fetch(API_BASE + url);
  if (!res.ok) throw new Error("Request failed: " + url);
  return res.json();
}

const Admin = {
  isLoggedIn() {
    return !!getAdminToken();
  },
  async login(password) {
    const res = await fetch(`${API_BASE}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
    return true;
  },
  async logout() {
    try {
      await fetch(`${API_BASE}/api/admin/logout`, {
        method: "POST",
        headers: { "x-admin-token": getAdminToken() },
      });
    } catch (e) {}
    localStorage.removeItem(ADMIN_TOKEN_KEY);
  },
};

const DB = {
  async get(type) {
    const endpoint = ENTITY_MAP[type] || type;
    try {
      return await apiGet(`/api/${endpoint}`);
    } catch (e) {
      console.error("DB.get failed for", type, e);
      return [];
    }
  },

  async add(type, item) {
    const endpoint = ENTITY_MAP[type] || type;
    const res = await fetch(`${API_BASE}/api/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
      body: JSON.stringify(item),
    });
    if (res.status === 401) throw new Error("UNAUTHORIZED");
    if (!res.ok) throw new Error("Failed to add " + type);
    return res.json();
  },

  async remove(type, id) {
    const endpoint = ENTITY_MAP[type] || type;
    const res = await fetch(`${API_BASE}/api/${endpoint}/${id}`, {
      method: "DELETE",
      headers: { "x-admin-token": getAdminToken() },
    });
    if (res.status === 401) throw new Error("UNAUTHORIZED");
    if (!res.ok) throw new Error("Failed to delete " + type);
    return res.json();
  },

  async getQuizQuestions(quizId) {
    try {
      return await apiGet(`/api/quizzes/${quizId}/questions`);
    } catch (e) {
      console.error("Failed to load questions for", quizId, e);
      return [];
    }
  },

  async addQuizQuestion(quizId, question) {
    const res = await fetch(`${API_BASE}/api/quizzes/${quizId}/questions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-token": getAdminToken() },
      body: JSON.stringify(question),
    });
    if (res.status === 401) throw new Error("UNAUTHORIZED");
    if (!res.ok) throw new Error("Failed to add question");
    return res.json();
  },

  async getAllQuestions() {
    try {
      return await apiGet(`/api/quiz-questions/all`);
    } catch (e) {
      console.error("Failed to load question bank", e);
      return [];
    }
  },

  async search(q) {
    try {
      return await apiGet(`/api/search?q=${encodeURIComponent(q)}`);
    } catch (e) {
      console.error("Search failed", e);
      return {};
    }
  },

  async counts() {
    try {
      return await apiGet(`/api/stats`);
    } catch (e) {
      console.error("Failed to load stats", e);
      return {};
    }
  },
};
