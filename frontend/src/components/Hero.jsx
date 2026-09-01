import React from "react";
import { Link } from "react-router-dom";

const Hero = ({
  title,
  imageUrl,
  description,
  badge,
  showCtas = false,
  showStats = false,
}) => {
  return (
    <>
      <div className="hero container">
        <div className="banner">
          {badge && <span className="hero-badge">{badge}</span>}
          <h1>{title}</h1>
          <p>{description}</p>
          {showCtas && (
            <div className="hero-btns">
              <Link to={"/appointment"} className="btn purple-btn">
                Book Appointment
              </Link>
              <Link to={"/about"} className="btn white-btn hero-outline-btn">
                Learn More
              </Link>
            </div>
          )}
          {showStats && (
            <div className="hero-stats">
              <div>
                <h4>1500+</h4>
                <p>Happy Patients</p>
              </div>
              <div>
                <h4>10+</h4>
                <p>Expert Doctors</p>
              </div>
              <div>
                <h4>9+</h4>
                <p>Departments</p>
              </div>
            </div>
          )}
        </div>
        <div className="banner">
          <img src={imageUrl} alt="hero" className="animated-image" />
          <span>
            <img src="/Vector.png" alt="vector" />
          </span>
        </div>
      </div>
    </>
  );
};

export default Hero;
