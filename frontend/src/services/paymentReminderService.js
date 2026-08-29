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