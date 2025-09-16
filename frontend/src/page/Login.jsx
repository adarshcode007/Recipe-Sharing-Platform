import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await login(email, password);
      navigate("/home");
    } catch (error) {
      console.log("Login Failed: ", error);
      setError(
        error.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="w-full max-w-md px-3 py-4 rounded-xl bg-white">
        <h2 className="text-2xl text-center mb-2">Login</h2>

        {error && (
          <p className="mb-4 text-red-600 text-center text-sm">{error}</p>
        )}

        <form onSubmit={handleSubmit}>
          <label className="block mb-1 text-sm font-medium">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            className="w-full border px-3 py-2 mb-4 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
          />
          <label className="block mb-1 text-sm font-medium">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="w-full border px-3 py-2 mb-4 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
          />

          <button
            type="submit"
            className={`mt-5 w-full py-2 text-white rounded-xl cursor-pointer transition-colors ${
              loading
                ? "bg-blue-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            } `}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
