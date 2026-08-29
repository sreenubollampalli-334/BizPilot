import axios from "axios";

const API_URL = "http://localhost:8080";


// =========================================================
// HEADERS
// =========================================================

const getHeaders = () => {

  const token =
    localStorage.getItem("token");

  if (!token) {
    throw new Error(
      "Authentication token not found"
    );
  }

  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    Accept: "application/json"
  };
};


// =========================================================
// GET FINANCIAL ANALYTICS
// =========================================================

export const getFinancialAnalytics = async (
  companyId,
  startDate,
  endDate
) => {

  const response = await axios.get(
    `${API_URL}/api/companies/${companyId}/financial-analytics`,
    {
      headers: getHeaders(),

      params: {
        startDate,
        endDate
      }
    }
  );

  return response.data;
};