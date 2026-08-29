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


// ==========================================
// GET ALL SUPPLIER PAYMENTS
// ==========================================

export const getSupplierPayments = async (companyId) => {

  const response = await axios.get(
    `${API_URL}/api/companies/${companyId}/supplier-payments`,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// ==========================================
// GET PAYMENTS FOR SUPPLIER
// ==========================================

export const getPaymentsBySupplier = async (
  companyId,
  supplierId
) => {

  const response = await axios.get(
    `${API_URL}/api/companies/${companyId}/suppliers/${supplierId}/payments`,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// ==========================================
// GET PAYMENTS FOR PURCHASE ORDER
// ==========================================

export const getPurchaseOrderPayments = async (
  companyId,
  purchaseOrderId
) => {

  const response = await axios.get(
    `${API_URL}/api/companies/${companyId}/purchase-orders/${purchaseOrderId}/payments`,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// ==========================================
// GET PURCHASE ORDER PAYMENT SUMMARY
// ==========================================

export const getSupplierPaymentSummary = async (
  companyId,
  purchaseOrderId
) => {

  const response = await axios.get(
    `${API_URL}/api/companies/${companyId}/purchase-orders/${purchaseOrderId}/payments/summary`,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// ==========================================
// GET TOTAL PAID
// ==========================================

export const getTotalSupplierPayments = async (
  companyId
) => {

  const response = await axios.get(
    `${API_URL}/api/companies/${companyId}/supplier-payments/total`,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// ==========================================
// CREATE SUPPLIER PAYMENT
// ==========================================

export const createSupplierPayment = async (
  companyId,
  purchaseOrderId,
  paymentData
) => {

  const response = await axios.post(
    `${API_URL}/api/companies/${companyId}/purchase-orders/${purchaseOrderId}/payments`,
    paymentData,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};