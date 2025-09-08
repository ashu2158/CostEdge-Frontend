import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const Login = ({ setAuth }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        throw new Error("Invalid username or password");
      }

      const data = await response.json();
      console.log("Login Response:", data);

      // Save token, role, username
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role);
      localStorage.setItem("username", data.username);

      setAuth({
        token: data.token,
        role: data.role,
        username: data.username,
      });

      // Redirect based on role
      if (data.role.toUpperCase() === "MANAGER") {
        navigate("/managerui");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError(err.message);
      console.error("Login error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleLogin();
  };

  return (
    <div
      className="flex items-center justify-center min-h-screen relative"
      style={{
        backgroundImage: "url('https://www.motorbiscuit.com/wp-content/uploads/2023/03/Kia-logo-.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
    >
      {/* CostEdge Logo in top left */}
      <div className="absolute top-6 left-6">
        <h1 className="text-4xl font-bold text-white bg-black bg-opacity-30 px-4 py-2 rounded-lg backdrop-blur-sm">
          ᴄᴏsᴛᴇᴅɢᴇ
        </h1>
      </div>

      

      <form onSubmit={handleSubmit} className="p-8 w-full max-w-sm">
        <div className="mb-6 relative">
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full py-3 px-4 bg-transparent border border-white border-opacity-50 rounded text-white focus:outline-none focus:border-white focus:bg-black focus:bg-opacity-30 peer transition-all duration-300"
            required
          />
          <label 
            htmlFor="username"
            className={`absolute left-4 transition-all duration-300 pointer-events-none ${
              username 
                ? 'text-xs -top-2 bg-black bg-opacity-50 px-1 rounded text-white' 
                : 'text-white text-opacity-70 top-3 peer-focus:text-xs peer-focus:-top-2 peer-focus:bg-black peer-focus:bg-opacity-50 peer-focus:px-1 peer-focus:rounded peer-focus:text-white'
            }`}
          >
            Username
          </label>
        </div>
        
        <div className="mb-6 relative">
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full py-3 px-4 bg-transparent border border-white border-opacity-50 rounded text-white focus:outline-none focus:border-white focus:bg-black focus:bg-opacity-30 peer transition-all duration-300"
            required
          />
          <label 
            htmlFor="password"
            className={`absolute left-4 transition-all duration-300 pointer-events-none ${
              password 
                ? 'text-xs -top-2 bg-black bg-opacity-50 px-1 rounded text-white' 
                : 'text-white text-opacity-70 top-3 peer-focus:text-xs peer-focus:-top-2 peer-focus:bg-black peer-focus:bg-opacity-50 peer-focus:px-1 peer-focus:rounded peer-focus:text-white'
            }`}
          >
            Password
          </label>
        </div>
        
        <button 
          type="submit"
          disabled={loading}
          className="w-full py-3 px-4 bg-transparent border border-white border-opacity-50 rounded text-white hover:bg-white hover:bg-opacity-20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? "Logging in..." : "SIGN IN"}
        </button>
        
        {error && (
          <div className="mt-4 p-3 bg-red-500 bg-opacity-20 border border-red-500 border-opacity-50 rounded">
            <p className="text-red-200 text-sm text-center">{error}</p>
          </div>
        )}
        
        <div className="flex justify-between items-center mt-4 text-white text-opacity-70 text-sm">
          <label className="flex items-center cursor-pointer">
            <input type="checkbox" className="mr-2" />
            Remember Me
          </label>
   
        </div>
      </form>
    </div>
  );
};

export default Login;