import React, { useContext, useEffect, useRef } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Context } from "../main";
import Hero from "../components/Hero";
import AppointmentForm from "../components/AppointmentForm";

const Appointment = () => {
  const { isAuthenticated, authChecked } = useContext(Context);
  const hasShownLoginToast = useRef(false);

  useEffect(() => {
    if (authChecked && !isAuthenticated && !hasShownLoginToast.current) {
      hasShownLoginToast.current = true;
      toast.error("Please login first to book an appointment!");
    }
  }, [authChecked, isAuthenticated]);

  if (!authChecked) {
    return null;
  }
  if (!isAuthenticated) {
    return <Navigate to={"/login"} />;
  }

  return (
    <>
      <Hero
        badge={"Book A Visit"}
        title={"Schedule Your Appointment | SmartCare AI"}
        description={
          "Fill out the form below with your details, preferred doctor, and department. Our team will review your request and confirm your appointment status shortly."
        }
        imageUrl={"/signin.png"}
      />
      <AppointmentForm/>
    </>
  );
};

export default Appointment;
