import axios from "axios";

const API_URL = "http://localhost:8080";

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

export const getInvoicePayments = async (
  companyId,
  invoiceId
) => {
  const response = await axios.get(
    `${API_URL}/api/companies/${companyId}/invoices/${invoiceId}/payments`,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};

export const getPaymentSummary = async (
  companyId,
  invoiceId
) => {
  const response = await axios.get(
    `${API_URL}/api/companies/${companyId}/invoices/${invoiceId}/payments/summary`,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};
// ========================================
// GET PAYMENT REMINDERS
// ========================================

export const getPaymentReminders = async (
  companyId
) => {

  const token =
    localStorage.getItem("token");

  if (!token) {
    throw new Error(
      "Authentication token not found"
    );
  }

  const response = await axios.get(
    `${API_URL}/api/companies/${companyId}/payment-reminders`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json"
      }
    }
  );

  return response.data;
};