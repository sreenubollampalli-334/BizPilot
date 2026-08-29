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

// GET CUSTOMERS
export const getCompanyCustomers = async (
  companyId,
  search = "",
  status = "",
  customerType = ""
) => {

  const params = {};

  if (search) {
    params.search = search;
  }

  if (status) {
    params.status = status;
  }

  if (customerType) {
    params.customerType = customerType;
  }

  const response = await axios.get(
    `${API_URL}/api/companies/${companyId}/customers`,
    {
      headers: getHeaders(),
      params
    }
  );

  return response.data;
};


// GET SINGLE CUSTOMER
export const getCustomer = async (
  companyId,
  customerId
) => {

  const response = await axios.get(
    `${API_URL}/api/companies/${companyId}/customers/${customerId}`,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// CREATE CUSTOMER
export const createCustomer = async (
  companyId,
  customerData
) => {

  const response = await axios.post(
    `${API_URL}/api/companies/${companyId}/customers`,
    customerData,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// UPDATE CUSTOMER
export const updateCustomer = async (
  companyId,
  customerId,
  customerData
) => {

  const response = await axios.put(
    `${API_URL}/api/companies/${companyId}/customers/${customerId}`,
    customerData,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// DEACTIVATE CUSTOMER
export const deactivateCustomer = async (
  companyId,
  customerId
) => {

  const response = await axios.patch(
    `${API_URL}/api/companies/${companyId}/customers/${customerId}/deactivate`,
    {},
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// REACTIVATE CUSTOMER
export const reactivateCustomer = async (
  companyId,
  customerId
) => {

  const response = await axios.patch(
    `${API_URL}/api/companies/${companyId}/customers/${customerId}/reactivate`,
    {},
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// GET INVOICES
export const getCompanyInvoices = async (
  companyId
) => {

  const response = await axios.get(
    `${API_URL}/api/companies/${companyId}/invoices`,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// GET PAYMENTS
export const getCompanyPayments = async (
  companyId
) => {

  const response = await axios.get(
    `${API_URL}/api/companies/${companyId}/payments`,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};
// =====================================================
// BUSINESS ALERTS
// =====================================================

export const getBusinessAlerts = async (
  companyId
) => {

  const response = await axios.get(
    `${API_URL}/api/companies/${companyId}/business-alerts`,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};
// =========================================================
// CREATE CUSTOMER LOGIN ACCOUNT
// =========================================================

export const createCustomerAccount = async (
  companyId,
  customerId,
  accountData
) => {

  if (!companyId) {
    throw new Error(
      "Company ID is required"
    );
  }


  if (!customerId) {
    throw new Error(
      "Customer ID is required"
    );
  }


  const token =
    localStorage.getItem("token");


  if (!token) {
    throw new Error(
      "Authentication token not found"
    );
  }


  const response =
    await axios.post(
      `${API_URL}/api/companies/${companyId}/customers/${customerId}/account`,
      accountData,
      {
        headers: {
          Authorization:
            `Bearer ${token}`,
          "Content-Type":
            "application/json",
          Accept:
            "application/json"
        }
      }
    );


  return response.data;
};