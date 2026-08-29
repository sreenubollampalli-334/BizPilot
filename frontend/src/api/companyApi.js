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
// GET COMPANY
// ==========================================

export const getCompany = async (companyId) => {
  const response = await axios.get(
    `${API_URL}/api/companies/${companyId}`,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};


// ==========================================
// UPDATE COMPANY
// ==========================================

export const updateCompany = async (
  companyId,
  companyData
) => {
  const response = await axios.put(
    `${API_URL}/api/companies/${companyId}`,
    companyData,
    {
      headers: getHeaders()
    }
  );

  return response.data;
};