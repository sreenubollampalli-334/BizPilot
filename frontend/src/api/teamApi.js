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
// GET TEAM MEMBERS
// ==========================================

export const getTeamMembers = async (
  companyId
) => {

  const response =
    await axios.get(
      `${API_URL}/api/companies/${companyId}/team`,
      {
        headers: getHeaders()
      }
    );

  return response.data;
};


// ==========================================
// ADD TEAM MEMBER
// ==========================================

export const addTeamMember = async (
  companyId,
  memberData
) => {

  const response =
    await axios.post(
      `${API_URL}/api/companies/${companyId}/team`,
      memberData,
      {
        headers: getHeaders()
      }
    );

  return response.data;
};


// ==========================================
// UPDATE ROLE
// ==========================================

export const updateTeamMemberRole = async (
  companyId,
  memberId,
  role
) => {

  const response =
    await axios.put(
      `${API_URL}/api/companies/${companyId}/team/${memberId}/role`,
      {
        role
      },
      {
        headers: getHeaders()
      }
    );

  return response.data;
};


// ==========================================
// UPDATE STATUS
// ==========================================

export const updateTeamMemberStatus = async (
  companyId,
  memberId,
  status
) => {

  const response =
    await axios.put(
      `${API_URL}/api/companies/${companyId}/team/${memberId}/status?status=${status}`,
      {},
      {
        headers: getHeaders()
      }
    );

  return response.data;
};


// ==========================================
// DELETE TEAM MEMBER
// ==========================================

export const deleteTeamMember = async (
  companyId,
  memberId
) => {

  await axios.delete(
    `${API_URL}/api/companies/${companyId}/team/${memberId}`,
    {
      headers: getHeaders()
    }
  );
};