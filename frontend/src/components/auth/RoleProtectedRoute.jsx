import { Navigate, useLocation } from "react-router-dom";

export default function RoleProtectedRoute({
  children,
  allowedRoles = []
}) {
  const location = useLocation();

  const token = localStorage.getItem("token");
  const userString = localStorage.getItem("user");

  // Not logged in
  if (!token) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  let user = null;

  try {
    user = userString
      ? JSON.parse(userString)
      : null;
  } catch (error) {
    console.error(
      "Invalid stored user:",
      error
    );

    localStorage.removeItem("user");
  }

  const role = user?.role;

  // User information is missing
  if (!role) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  // User doesn't have permission
  if (
    allowedRoles.length > 0 &&
    !allowedRoles.includes(role)
  ) {

    if (role === "MANAGER") {
      return (
        <Navigate
          to="/manager/dashboard"
          replace
        />
      );
    }

    if (role === "OWNER") {
      return (
        <Navigate
          to="/dashboard"
          replace
        />
      );
    }

    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  return children;
}