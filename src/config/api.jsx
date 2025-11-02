import axios from "axios";

export const APIInstance = axios.create({
  baseURL: process.env.REACT_APP_API_HOST || "http://localhost:8000", // fallback for local dev
  timeout: 300000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

export const API = {
  queries: {
    // GET — Fetch unanswered or filtered queries
    getUnanswered: (status = "pending", limit = 50, offset = 0) =>
      APIInstance.get("/unanswered-queries", {
        params: { status, limit, offset },
      }),

    // GET — Fetch overall query statistics
    getStats: () => APIInstance.get("/query-stats"),

    // PUT — Update a query’s status or add a human response
    updateQuery: (queryId, data) =>
      APIInstance.put(`/unanswered-queries/${queryId}`, data),

    // DELETE — Remove a query by ID
    deleteQuery: (queryId) =>
      APIInstance.delete(`/unanswered-queries/${queryId}`),
    
    // POST — Save approved answer for learning
    approveAnswer: (data) =>
      APIInstance.post("/approve-answer", data),
  },

  // ✅ Root health check (optional)
  system: {
    healthCheck: () => APIInstance.get("/"),
  },
};

export default API;