import React, { useContext, useState } from "react";
import { Context } from "../main";
import { Navigate, Link } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import {
  FaUserDoctor,
  FaTriangleExclamation,
  FaRobot,
  FaStethoscope,
  FaWandMagicSparkles,
  FaSpinner,
  FaPaperPlane,
  FaNotesMedical,
} from "react-icons/fa6";

const QUICK_SYMPTOMS = [
  "Fever and sore throat",
  "Persistent headache",
  "Stomach pain and nausea",
  "Skin rash and itching",
  "Chest tightness",
  "Joint pain",
];

const SymptomChecker = () => {
  const { isAuthenticated, authChecked } = useContext(Context);
  const [symptoms, setSymptoms] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!symptoms.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const { data } = await axios.post(
        "http://localhost:4000/api/v1/symptom-checker/ask",
        { symptoms },
        { withCredentials: true }
      );
      setResult(data);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!authChecked) {
    return null;
  }
  if (!isAuthenticated) {
    return <Navigate to={"/login"} />;
  }

  return (
    <section className="symptomChecker page">
      <div className="banner welcomeBanner aiWelcomeBanner">
        <div className="aiIconOrb">
          <FaRobot />
        </div>
        <div className="content">
          <p>AI Care Guide</p>
          <h5>Not sure which doctor to see?</h5>
          <p className="subtext">
            Describe how you're feeling in your own words, and we'll suggest
            a department and a doctor to consult.
          </p>
        </div>
      </div>

      <div className="banner symptomCheckerForm">
        <div className="symptomCheckerFormHeader">
          <FaNotesMedical />
          <h5>Describe your symptoms</h5>
        </div>
        <form onSubmit={handleSubmit}>
          <textarea
            rows={5}
            placeholder="e.g. I've had a sore throat and mild fever for two days..."
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
          />
          <div className="quickSymptoms">
            {QUICK_SYMPTOMS.map((s) => (
              <button
                type="button"
                key={s}
                className="quickSymptomChip"
                onClick={() => setSymptoms(s)}
              >
                {s}
              </button>
            ))}
          </div>
          <button
            type="submit"
            className="symptomSubmitBtn"
            disabled={loading || !symptoms.trim()}
          >
            {loading ? (
              <>
                <FaSpinner className="spinIcon" /> Thinking...
              </>
            ) : (
              <>
                <FaWandMagicSparkles /> Get Recommendation
              </>
            )}
          </button>
        </form>
      </div>

      {result && (
        <div className="banner symptomCheckerResult">
          <div className="resultHeader">
            <FaStethoscope />
            <h5>Your Recommendation</h5>
          </div>

          {result.department && (
            <p className="resultDepartment">
              Suggested Department: <span>{result.department}</span>
            </p>
          )}

          {result.explanation && (
            <p className="resultExplanation">{result.explanation}</p>
          )}

          {result.doctors && result.doctors.length > 0 && (
            <div className="recommendedDoctors">
              {result.doctors.map((doctor) => (
                <div className="doctorCard" key={doctor._id}>
                  <span className="doctorAvatar">
                    {doctor.docAvatar && doctor.docAvatar.url ? (
                      <img src={doctor.docAvatar.url} alt="Doctor" />
                    ) : (
                      <FaUserDoctor />
                    )}
                  </span>
                  <div>
                    <h5>{`${doctor.firstName} ${doctor.lastName}`}</h5>
                    <p>{doctor.doctorDepartment}</p>
                    {doctor.experience !== undefined &&
                      doctor.experience !== null && (
                        <p className="doctorExperience">
                          {doctor.experience} yrs experience
                        </p>
                      )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="resultDisclaimer">
            <FaTriangleExclamation />
            <p>{result.disclaimer}</p>
          </div>

          <Link to={"/appointment"} className="btn purple-btn">
            <FaPaperPlane /> Book Appointment
          </Link>
        </div>
      )}
    </section>
  );
};

export default SymptomChecker;
