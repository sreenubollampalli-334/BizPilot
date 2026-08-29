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


// ========================================
// GET ALL SALES ORDERS
// ========================================

export const getSalesOrders = async (
  companyId
) => {

  const response = await axios.get(
    `${API_URL}/api/companies/${companyId}/sales-orders`,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// ========================================
// GET SINGLE SALES ORDER
// ========================================

export const getSalesOrder = async (
  companyId,
  orderId
) => {

  const response = await axios.get(
    `${API_URL}/api/companies/${companyId}/sales-orders/${orderId}`,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// ========================================
// CREATE SALES ORDER
// ========================================

export const createSalesOrder = async (
  companyId,
  orderData
) => {

  const response = await axios.post(
    `${API_URL}/api/companies/${companyId}/sales-orders`,
    orderData,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// ========================================
// UPDATE SALES ORDER
// ========================================

export const updateSalesOrder = async (
  companyId,
  orderId,
  orderData
) => {

  const response = await axios.put(
    `${API_URL}/api/companies/${companyId}/sales-orders/${orderId}`,
    orderData,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// ========================================
// CONFIRM SALES ORDER
// ========================================

export const confirmSalesOrder = async (
  companyId,
  orderId
) => {

  const response = await axios.post(
    `${API_URL}/api/companies/${companyId}/sales-orders/${orderId}/confirm`,
    {},
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// ========================================
// DELIVER SALES ORDER
// ========================================

export const deliverSalesOrder = async (
  companyId,
  orderId
) => {

  const response = await axios.post(
    `${API_URL}/api/companies/${companyId}/sales-orders/${orderId}/deliver`,
    {},
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// ========================================
// COMPLETE SALES ORDER
// ========================================

export const completeSalesOrder = async (
  companyId,
  orderId
) => {

  const response = await axios.post(
    `${API_URL}/api/companies/${companyId}/sales-orders/${orderId}/complete`,
    {},
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// ========================================
// CANCEL SALES ORDER
// ========================================

export const cancelSalesOrder = async (
  companyId,
  orderId
) => {

  const response = await axios.post(
    `${API_URL}/api/companies/${companyId}/sales-orders/${orderId}/cancel`,
    {},
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// ========================================
// GET CUSTOMER SALES ORDERS
// ========================================

export const getCustomerSalesOrders = async (
  companyId,
  customerId
) => {

  const response = await axios.get(
    `${API_URL}/api/companies/${companyId}/sales-orders/customer/${customerId}`,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};