import axios from "axios";

const API_URL = "http://localhost:8080";

// =========================================================
// HEADERS
// =========================================================

const getHeaders = () => {

  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Authentication token not found");
  }

  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    Accept: "application/json"
  };
};


// =========================================================
// GET ALL ACTIVITY
// =========================================================

export const getCompanyAuditLogs = async (
  companyId
) => {

  const response = await axios.get(
    `${API_URL}/api/companies/${companyId}/audit-logs`,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// =========================================================
// GET RECENT ACTIVITY
// =========================================================

export const getRecentAuditLogs = async (
  companyId,
  limit = 10
) => {

  const response = await axios.get(
    `${API_URL}/api/companies/${companyId}/audit-logs/recent`,
    {
      headers: getHeaders(),
      params: {
        limit
      }
    }
  );

  return response.data;
};