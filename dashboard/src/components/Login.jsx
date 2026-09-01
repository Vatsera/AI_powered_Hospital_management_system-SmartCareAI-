import React, { useContext, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Context } from "../main";
import axios from "axios";
import { FaEnvelope, FaLock, FaShieldHalved } from "react-icons/fa6";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const { isAuthenticated, setIsAuthenticated } = useContext(Context);

  const navigateTo = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await axios
        .post(
          "http://localhost:4000/api/v1/user/login",
          { email, password, confirmPassword, role: "Admin" },
          {
            withCredentials: true,
            headers: { "Content-Type": "application/json" },
          }
        )
        .then((res) => {
          toast.success(res.data.message);
          setIsAuthenticated(true);
          navigateTo("/");
          setEmail("");
          setPassword("");
          setConfirmPassword("");
        });
    } catch (error) {
      toast.error(error.response.data.message);
    }
  };

  if (isAuthenticated) {
    return <Navigate to={"/"} />;
  }

  return (
    <>
      <section className="adminLoginPage">
        <div className="adminLoginCard">
          <img src="/logo.png" alt="logo" className="logo" />
          <span className="adminLoginBadge">
            <FaShieldHalved /> Admin Access
          </span>
          <h1 className="form-title">Welcome to SmartCare AI</h1>
          <p>Only admins are allowed to access these resources.</p>
          <form onSubmit={handleLogin}>
            <div className="adminInputGroup">
              <FaEnvelope className="adminInputIcon" />
              <input
                type="text"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="adminInputGroup">
              <FaLock className="adminInputIcon" />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="adminInputGroup">
              <FaLock className="adminInputIcon" />
              <input
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="adminLoginBtn">
              Login
            </button>
          </form>
        </div>
      </section>
    </>
  );
};

export default Login;
