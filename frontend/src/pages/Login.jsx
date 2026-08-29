import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:8080";

export default function Login() {

  const navigate = useNavigate();

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [error, setError] =
    useState("");

  const [loading, setLoading] =
    useState(false);


  const handleLogin = async (e) => {

    e.preventDefault();

    setError("");

    setLoading(true);


    try {

      const response =
        await axios.post(
          `${API_URL}/api/auth/login`,
          {
            email,
            password
          }
        );


      const data =
        response.data;


      console.log(
        "Login successful"
      );

      console.log(
        "User:",
        data.user
      );

      console.log(
        "Company ID:",
        data.user?.companyId
      );


      // ======================================
      // TOKEN
      // ======================================

      localStorage.setItem(
        "token",
        data.accessToken
      );


      // ======================================
      // USER
      // ======================================

      localStorage.setItem(
        "user",
        JSON.stringify(
          data.user
        )
      );


      // ======================================
      // COMPANY ID
      // ======================================

      if (
        data.user?.companyId
      ) {

        localStorage.setItem(
          "companyId",
          String(
            data.user.companyId
          )
        );

      }


      // ======================================
      // COMPANY NAME
      // ======================================

      if (
        data.user?.companyName
      ) {

        localStorage.setItem(
          "companyName",
          data.user.companyName
        );

      }


      // ======================================
      // TOKEN TYPE
      // ======================================

      localStorage.setItem(
        "tokenType",
        data.tokenType
      );



     // ======================================
// ROLE BASED NAVIGATION
// ======================================

const role = data.user?.role;

console.log("USER ROLE:", role);

if (role === "OWNER") {

  navigate("/dashboard");

} else if (role === "MANAGER") {

  navigate("/manager/dashboard");

} else {

  navigate("/customer/dashboard");
}


    } catch (error) {

      console.error(
        "Login failed:",
        error
      );


      console.error(
        "Response:",
        error.response?.data
      );


      setError(
        error.response?.data?.message ||
        "Invalid email or password"
      );


    } finally {

      setLoading(false);

    }
  };


  return (

    <div className="
      min-h-screen
      flex
      items-center
      justify-center
      bg-gray-50
    ">

      <div className="
        w-full
        max-w-md
        rounded-xl
        bg-white
        p-8
        shadow
      ">

        <h1 className="
          mb-2
          text-3xl
          font-bold
          text-blue-600
        ">

          Welcome Back

        </h1>


        <p className="
          mb-6
          text-gray-500
        ">

          Login to your BizPilot account

        </p>


        {error && (

          <div className="
            mb-4
            rounded-lg
            bg-red-100
            p-3
            text-red-700
          ">

            {error}

          </div>

        )}


        <form
          onSubmit={handleLogin}
          className="space-y-4"
        >


          {/* EMAIL */}

          <div>

            <label className="
              mb-1
              block
              font-medium
            ">

              Email

            </label>


            <input
              type="email"
              value={email}
              onChange={
                (e) =>
                  setEmail(
                    e.target.value
                  )
              }
              className="
                w-full
                rounded-lg
                border
                p-3
              "
              placeholder="you@example.com"
              required
            />

          </div>


          {/* PASSWORD */}

          <div>

            <label className="
              mb-1
              block
              font-medium
            ">

              Password

            </label>


            <input
              type="password"
              value={password}
              onChange={
                (e) =>
                  setPassword(
                    e.target.value
                  )
              }
              className="
                w-full
                rounded-lg
                border
                p-3
              "
              placeholder="••••••••"
              required
            />

          </div>


          {/* LOGIN */}

          <button
            type="submit"
            disabled={loading}
            className="
              w-full
              rounded-lg
              bg-blue-600
              p-3
              text-white
              hover:bg-blue-700
              disabled:opacity-50
            "
          >

            {
              loading
                ? "Logging in..."
                : "Login"
            }

          </button>

        </form>

      </div>

    </div>

  );
}