import React, { useContext, useEffect, useMemo, useState } from "react";
import { Context } from "../main";
import { Navigate } from "react-router-dom";
import axios from "axios";
import { GoCheckCircleFill } from "react-icons/go";
import { AiFillCloseCircle } from "react-icons/ai";
import {
  FaCalendarCheck,
  FaHourglassHalf,
  FaCircleCheck as FaCheckCircle,
  FaCircleXmark as FaTimesCircle,
  FaUserDoctor,
} from "react-icons/fa6";

const formatDate = (dateStr) => {
  const [year, month, day] = dateStr.substring(0, 10).split("-");
  return `${day}/${month}/${year}`;
};

const statusMeta = {
  Pending: { className: "value-pending", icon: <FaHourglassHalf /> },
  Accepted: { className: "value-accepted", icon: <FaCheckCircle /> },
  Rejected: { className: "value-rejected", icon: <FaTimesCircle /> },
};

const Dashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const { isAuthenticated, authChecked, user } = useContext(Context);

  useEffect(() => {
    const fetchMyAppointments = async () => {
      try {
        const { data } = await axios.get(
          "http://localhost:4000/api/v1/appointment/my",
          { withCredentials: true }
        );
        setAppointments(data.appointments);
      } catch (error) {
        setAppointments([]);
      }
    };
    const fetchDoctors = async () => {
      try {
        const { data } = await axios.get(
          "http://localhost:4000/api/v1/user/doctors",
          { withCredentials: true }
        );
        setDoctors(data.doctors);
      } catch (error) {
        setDoctors([]);
      }
    };
    fetchMyAppointments();
    fetchDoctors();
  }, []);

  const getDoctorAvatar = (appointment) => {
    const match = doctors.find(
      (doctor) =>
        doctor.firstName === appointment.doctor.firstName &&
        doctor.lastName === appointment.doctor.lastName &&
        doctor.doctorDepartment === appointment.department
    );
    return match && match.docAvatar && match.docAvatar.url
      ? match.docAvatar.url
      : null;
  };

  const stats = useMemo(() => {
    const counts = { Pending: 0, Accepted: 0, Rejected: 0 };
    appointments.forEach((appointment) => {
      if (counts[appointment.status] !== undefined) {
        counts[appointment.status]++;
      }
    });
    return { total: appointments.length, ...counts };
  }, [appointments]);

  if (!authChecked) {
    return null;
  }
  if (!isAuthenticated) {
    return <Navigate to={"/login"} />;
  }

  return (
    <>
      <section className="dashboard page">
        <div className="banner welcomeBanner">
          <div className="content">
            <p>Hello,</p>
            <h5>{user && `${user.firstName} ${user.lastName}`}</h5>
            <p className="subtext">
              Track the status of your appointments below. Once an admin
              reviews your request, its status will update here.
            </p>
          </div>
        </div>

        <div className="statRow">
          <div className="statTile statTile-total">
            <FaCalendarCheck className="statIcon" />
            <div>
              <h3>{stats.total}</h3>
              <p>Total Appointments</p>
            </div>
          </div>
          <div className="statTile statTile-pending">
            <FaHourglassHalf className="statIcon" />
            <div>
              <h3>{stats.Pending}</h3>
              <p>Pending</p>
            </div>
          </div>
          <div className="statTile statTile-accepted">
            <FaCheckCircle className="statIcon" />
            <div>
              <h3>{stats.Accepted}</h3>
              <p>Accepted</p>
            </div>
          </div>
          <div className="statTile statTile-rejected">
            <FaTimesCircle className="statIcon" />
            <div>
              <h3>{stats.Rejected}</h3>
              <p>Rejected</p>
            </div>
          </div>
        </div>

        <div className="banner">
          <h5>My Appointments</h5>
          <div className="tableWrapper">
            <table>
              <thead>
                <tr>
                  <th>Doctor</th>
                  <th>Department</th>
                  <th>Date</th>
                  <th>Time Slot</th>
                  <th>Status</th>
                  <th>Visited</th>
                </tr>
              </thead>
              <tbody>
                {appointments && appointments.length > 0 ? (
                  appointments.map((appointment) => {
                    const meta =
                      statusMeta[appointment.status] || statusMeta.Pending;
                    const avatarUrl = getDoctorAvatar(appointment);
                    return (
                      <tr key={appointment._id}>
                        <td>
                          <div className="doctorCell">
                            <span className="doctorAvatar">
                              {avatarUrl ? (
                                <img src={avatarUrl} alt="Doctor" />
                              ) : (
                                <FaUserDoctor />
                              )}
                            </span>
                            {`${appointment.doctor.firstName} ${appointment.doctor.lastName}`}
                          </div>
                        </td>
                        <td>{appointment.department}</td>
                        <td>{formatDate(appointment.appointment_date)}</td>
                        <td>{appointment.timeSlot || "N/A"}</td>
                        <td>
                          <span className={`statusPill ${meta.className}`}>
                            {meta.icon}
                            {appointment.status}
                          </span>
                        </td>
                        <td>
                          {appointment.hasVisited === true ? (
                            <GoCheckCircleFill className="green" />
                          ) : (
                            <AiFillCloseCircle className="red" />
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={6} className="emptyRow">
                      No Appointments Found!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
};

export default Dashboard;
