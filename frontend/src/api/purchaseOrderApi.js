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


// =====================================================
// GET ALL PURCHASE ORDERS
// =====================================================

export const getPurchaseOrders = async (companyId) => {

  const response = await axios.get(
    `${API_URL}/api/companies/${companyId}/purchase-orders`,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// =====================================================
// GET SINGLE PURCHASE ORDER
// =====================================================

export const getPurchaseOrder = async (
  companyId,
  purchaseOrderId
) => {

  const response = await axios.get(
    `${API_URL}/api/companies/${companyId}/purchase-orders/${purchaseOrderId}`,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// =====================================================
// CREATE PURCHASE ORDER
// =====================================================

export const createPurchaseOrder = async (
  companyId,
  data
) => {

  const response = await axios.post(
    `${API_URL}/api/companies/${companyId}/purchase-orders`,
    data,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// =====================================================
// CONFIRM PURCHASE ORDER
// =====================================================

export const confirmPurchaseOrder = async (
  companyId,
  purchaseOrderId
) => {

  const response = await axios.post(
    `${API_URL}/api/companies/${companyId}/purchase-orders/${purchaseOrderId}/confirm`,
    {},
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// =====================================================
// RECEIVE PURCHASE ORDER
// =====================================================

export const receivePurchaseOrder = async (
  companyId,
  purchaseOrderId
) => {

  const response = await axios.post(
    `${API_URL}/api/companies/${companyId}/purchase-orders/${purchaseOrderId}/receive`,
    {},
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// =====================================================
// CANCEL PURCHASE ORDER
// =====================================================

export const cancelPurchaseOrder = async (
  companyId,
  purchaseOrderId
) => {

  const response = await axios.post(
    `${API_URL}/api/companies/${companyId}/purchase-orders/${purchaseOrderId}/cancel`,
    {},
    {
      headers: getHeaders()
    }
  );

  return response.data;
};