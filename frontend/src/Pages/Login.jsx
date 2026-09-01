import axios from "axios";
import React, { useContext, useState } from "react";
import { toast } from "react-toastify";
import { Context } from "../main";
import { Link, useNavigate, Navigate } from "react-router-dom";
import { FaEnvelope, FaLock, FaHeartCircleCheck } from "react-icons/fa6";

const Login = () => {
  const { isAuthenticated, setIsAuthenticated } = useContext(Context);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const navigateTo = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await axios
        .post(
          "http://localhost:4000/api/v1/user/login",
          { email, password, confirmPassword, role: "Patient" },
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
      <section className="patientLoginPage">
        <div className="patientLoginCard">
          <img src="/logo.png" alt="logo" className="patientLoginLogo" />
          <span className="patientLoginBadge">
            <FaHeartCircleCheck /> Patient Access
          </span>
          <h2>Sign In</h2>
          <p className="patientLoginSubtitle">Please Login To Continue</p>
          <p className="patientLoginDescription">
            Log in to book appointments, track their approval status, and
            stay connected with your care team at SmartCare AI.
          </p>
          <form onSubmit={handleLogin}>
            <div className="patientInputGroup">
              <FaEnvelope className="patientInputIcon" />
              <input
                type="text"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="patientInputGroup">
              <FaLock className="patientInputIcon" />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="patientInputGroup">
              <FaLock className="patientInputIcon" />
              <input
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
            <div className="patientLoginRegisterRow">
              <p>Not Registered?</p>
              <Link to={"/register"}>Register Now</Link>
            </div>
            <button type="submit" className="patientLoginBtn">
              Login
            </button>
          </form>
        </div>
      </section>
    </>
  );
};

export default Login;
