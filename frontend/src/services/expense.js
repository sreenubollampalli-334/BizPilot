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
// GET EXPENSES
// ==========================================

export const getCompanyExpenses = async (
  companyId
) => {

  const response =
    await axios.get(
      `${API_URL}/api/companies/${companyId}/expenses`,
      {
        headers: getHeaders()
      }
    );

  return response.data;
};


// ==========================================
// GET SINGLE EXPENSE
// ==========================================

export const getExpense = async (
  companyId,
  expenseId
) => {

  const response =
    await axios.get(
      `${API_URL}/api/companies/${companyId}/expenses/${expenseId}`,
      {
        headers: getHeaders()
      }
    );

  return response.data;
};


// ==========================================
// CREATE EXPENSE
// ==========================================

export const createExpense = async (
  companyId,
  expenseData
) => {

  const response =
    await axios.post(
      `${API_URL}/api/companies/${companyId}/expenses`,
      expenseData,
      {
        headers: getHeaders()
      }
    );

  return response.data;
};


// ==========================================
// UPDATE EXPENSE
// ==========================================

export const updateExpense = async (
  companyId,
  expenseId,
  expenseData
) => {

  const response =
    await axios.put(
      `${API_URL}/api/companies/${companyId}/expenses/${expenseId}`,
      expenseData,
      {
        headers: getHeaders()
      }
    );

  return response.data;
};


// ==========================================
// DELETE EXPENSE
// ==========================================

export const deleteExpense = async (
  companyId,
  expenseId
) => {

  await axios.delete(
    `${API_URL}/api/companies/${companyId}/expenses/${expenseId}`,
    {
      headers: getHeaders()
    }
  );
};


// ==========================================
// TOTAL EXPENSES
// ==========================================

export const getTotalExpenses = async (
  companyId
) => {

  const response =
    await axios.get(
      `${API_URL}/api/companies/${companyId}/expenses/summary/total`,
      {
        headers: getHeaders()
      }
    );

  return response.data;
};


// ==========================================
// CURRENT MONTH EXPENSES
// ==========================================

export const getCurrentMonthExpenses = async (
  companyId
) => {

  const response =
    await axios.get(
      `${API_URL}/api/companies/${companyId}/expenses/summary/current-month`,
      {
        headers: getHeaders()
      }
    );

  return response.data;
};