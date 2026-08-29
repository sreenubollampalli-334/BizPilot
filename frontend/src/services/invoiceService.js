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

// GET INVOICES
export const getCompanyInvoices = async (companyId) => {
  const response = await axios.get(
    `${API_URL}/api/companies/${companyId}/invoices`,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// GET SINGLE INVOICE
export const getInvoice = async (
  companyId,
  invoiceId
) => {
  const response = await axios.get(
    `${API_URL}/api/companies/${companyId}/invoices/${invoiceId}`,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// CREATE INVOICE
export const createInvoice = async (
  companyId,
  invoiceData
) => {
  const response = await axios.post(
    `${API_URL}/api/companies/${companyId}/invoices`,
    invoiceData,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// ISSUE INVOICE
export const issueInvoice = async (
  companyId,
  invoiceId
) => {
  const response = await axios.post(
    `${API_URL}/api/companies/${companyId}/invoices/${invoiceId}/issue`,
    {},
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// CANCEL INVOICE
export const cancelInvoice = async (
  companyId,
  invoiceId
) => {
  const response = await axios.post(
    `${API_URL}/api/companies/${companyId}/invoices/${invoiceId}/cancel`,
    {},
    {
      headers: getHeaders()
    }
  );

  return response.data;
};