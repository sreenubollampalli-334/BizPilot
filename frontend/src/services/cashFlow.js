import axios from "axios";

const API_URL = "http://localhost:8080";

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


// ==========================================
// CUSTOM DATE RANGE
// ==========================================

export const getCashFlow = async (
  companyId,
  startDate,
  endDate
) => {

  const response =
    await axios.get(
      `${API_URL}/api/companies/${companyId}/cash-flow`,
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


// ==========================================
// CURRENT MONTH
// ==========================================

export const getCurrentMonthCashFlow =
  async (companyId) => {

    const response =
      await axios.get(
        `${API_URL}/api/companies/${companyId}/cash-flow/current-month`,
        {
          headers: getHeaders()
        }
      );

    return response.data;
  };


// ==========================================
// CURRENT YEAR
// ==========================================

export const getCurrentYearCashFlow =
  async (companyId) => {

    const response =
      await axios.get(
        `${API_URL}/api/companies/${companyId}/cash-flow/current-year`,
        {
          headers: getHeaders()
        }
      );

    return response.data;
  };